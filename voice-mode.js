/*
  Voice Mode. Vanilla JS narrated walkthrough for case studies.
  No frameworks, no build step, no network calls of its own.

  Usage:
    <link rel="stylesheet" href="voice-mode.css">
    <script src="voice-mode.js" defer></script>
    <script>
      var narrationSegments = [
        {
          id: "intro",
          title: "Overview",
          sectionAnchor: "#overview",
          text: "Ask Ramsey was the company's first public facing AI product.",
          audioSrc: null
        }
      ];
      document.addEventListener("DOMContentLoaded", function () {
        VoiceMode.init({
          segments: narrationSegments,
          trigger: "#voiceModeTrigger"
        });
      });
    </script>

  Add an audioSrc to any segment later and that segment plays the audio file
  through a real analyser driven orb instead of the Web Speech fallback.
  No other code changes are required.
*/
(function (global) {
  'use strict';

  var DEFAULT_TOKENS = {
    navy: '#16233f',
    amber: '#ffb648',
    ink: '#0b0f1a',
    paper: '#f5f3ee'
  };

  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (key) {
      if (key === 'class') node.className = attrs[key];
      else if (key === 'html') node.innerHTML = attrs[key];
      else if (key === 'text') node.textContent = attrs[key];
      else node.setAttribute(key, attrs[key]);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }

  function prefersReducedMotion() {
    return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* ---------------------------------------------------------------------
     Color helpers. Resolve any CSS color string (hex, rgb, hsl, named) to
     an [r, g, b] triple using the browser itself, so the orb can build
     rgba() strings and blends without guessing at color formats.
  --------------------------------------------------------------------- */

  function resolveColor(str) {
    var probe = document.createElement('span');
    probe.style.color = str;
    probe.style.display = 'none';
    document.body.appendChild(probe);
    var computed = getComputedStyle(probe).color;
    document.body.removeChild(probe);
    var m = computed.match(/[\d.]+/g);
    if (!m) return [22, 35, 63];
    return [parseFloat(m[0]), parseFloat(m[1]), parseFloat(m[2])];
  }

  function mixRgb(a, b, t) {
    return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  }

  function rgba(triple, alpha) {
    return 'rgba(' + Math.round(triple[0]) + ',' + Math.round(triple[1]) + ',' + Math.round(triple[2]) + ',' + alpha + ')';
  }

  /* ---------------------------------------------------------------------
     Speech helpers. Used only by the Web Speech fallback path, to make
     speechSynthesis sound less like a single flat, robotic utterance.
  --------------------------------------------------------------------- */

  // Break narration text into sentences, each tagged with how long a pause
  // should follow it. Deliberately avoids regex lookbehind so this keeps
  // working on older WebKit engines that do not support it.
  function splitIntoSentences(text) {
    var parts = [];
    var buffer = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      buffer += ch;
      if (ch === '.' || ch === '!' || ch === '?') {
        var rest = text.slice(i + 1);
        if (!rest || /^\s/.test(rest)) {
          parts.push(buffer.trim());
          buffer = '';
        }
      }
    }
    if (buffer.trim()) parts.push(buffer.trim());
    if (!parts.length) parts = [text];

    return parts.map(function (sentence) {
      var pauseAfter = 90;
      if (/[!?]$/.test(sentence)) pauseAfter = 260;
      else if (/\.$/.test(sentence)) pauseAfter = 220;
      else if (/,$/.test(sentence)) pauseAfter = 140;
      return { text: sentence, pauseAfter: pauseAfter };
    });
  }

  // Prefer the most natural sounding installed voice. Browsers and operating
  // systems expose their higher quality voices under different names, so
  // this scores by name hints plus a preference for local, English voices
  // rather than hardcoding one voice that may not exist on every machine.
  var VOICE_QUALITY_HINTS = [
    'natural', 'neural', 'premium', 'enhanced', 'studio',
    'siri', 'google us english', 'google uk english',
    'aria', 'jenny', 'guy', 'samantha', 'ava', 'nova', 'zoe'
  ];

  function pickBestVoice(voices) {
    if (!voices || !voices.length) return null;
    var english = voices.filter(function (v) { return /^en/i.test(v.lang); });
    var pool = english.length ? english : voices;

    function score(v) {
      var name = v.name.toLowerCase();
      var s = 0;
      VOICE_QUALITY_HINTS.forEach(function (hint) { if (name.indexOf(hint) !== -1) s += 3; });
      if (v.localService) s += 2;
      if (/^en-us/i.test(v.lang)) s += 1;
      return s;
    }

    var sorted = pool.slice().sort(function (a, b) { return score(b) - score(a); });
    return sorted[0] || null;
  }

  /* ---------------------------------------------------------------------
     Narrator. The swappable playback abstraction.

     play(segment, callbacks) starts narration for one segment and returns
     a small controller object with pause, resume and stop. If the segment
     has an audioSrc, playback goes through an HTMLAudioElement routed into
     a Web Audio AnalyserNode so the orb can react to real frequency data.
     Otherwise playback falls back to speechSynthesis, and the orb is fed a
     procedurally smoothed amplitude, pulsed on each word boundary.

     callbacks:
       onEnd()               fired when the segment finishes naturally
       onError()              fired if audio playback fails
       onTime(current, dur)  fired on audio timeupdate, unused by speech
       onBoundary()           fired on each speech word boundary
  --------------------------------------------------------------------- */

  function Narrator() {
    this.audioEl = null;
    this.audioCtx = null;
    this.analyser = null;
    this.freqData = null;
    this.rate = 1;
    this.muted = false;
    this.onAmplitude = null;
    this._raf = null;
    this._ampPaused = false;
    this._ampSource = null;
    this._voices = [];
    // Points at the currently active play() call's own stop function, so the
    // top level stop() always cancels exactly what is actually in flight,
    // including any pending inter-sentence pause timer in the speech path.
    this._activeStop = null;
    this._loadVoices();
  }

  Narrator.prototype._loadVoices = function () {
    var self = this;
    if (!('speechSynthesis' in global)) return;
    function grab() { self._voices = global.speechSynthesis.getVoices() || []; }
    grab();
    // Safari and some Chrome builds populate the voice list asynchronously.
    if ('onvoiceschanged' in global.speechSynthesis) {
      global.speechSynthesis.addEventListener('voiceschanged', grab);
    }
  };

  Narrator.prototype.setRate = function (rate) {
    this.rate = rate;
    if (this.audioEl) this.audioEl.playbackRate = rate;
  };

  Narrator.prototype.setMuted = function (muted) {
    this.muted = muted;
    if (this.audioEl) this.audioEl.muted = muted;
  };

  Narrator.prototype.play = function (segment, callbacks) {
    this.stop();
    callbacks = callbacks || {};
    if (segment.audioSrc) return this._playAudioFile(segment, callbacks);
    return this._playSpeech(segment, callbacks);
  };

  Narrator.prototype._ensureGraph = function (mediaEl) {
    var Ctx = global.AudioContext || global.webkitAudioContext;
    if (!Ctx) return false;
    if (!this.audioCtx) this.audioCtx = new Ctx();
    if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
    var source = this.audioCtx.createMediaElementSource(mediaEl);
    var analyser = this.audioCtx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.8;
    source.connect(analyser);
    analyser.connect(this.audioCtx.destination);
    this.analyser = analyser;
    this.freqData = new Uint8Array(analyser.frequencyBinCount);
    return true;
  };

  Narrator.prototype._playAudioFile = function (segment, callbacks) {
    var self = this;
    var audioEl = document.createElement('audio');
    audioEl.src = segment.audioSrc;
    audioEl.preload = 'auto';
    audioEl.playbackRate = this.rate;
    audioEl.muted = this.muted;
    this.audioEl = audioEl;

    var hasGraph = false;
    try { hasGraph = this._ensureGraph(audioEl); } catch (e) { hasGraph = false; }

    var finished = false;
    function done(cb) { if (finished) return; finished = true; self._activeStop = null; self._stopAmpLoop(); if (cb) cb(); }

    audioEl.addEventListener('timeupdate', function () {
      if (callbacks.onTime) callbacks.onTime(audioEl.currentTime, audioEl.duration || 0);
      if (segment.cues && segment.cues.length && callbacks.onCue) {
        var active = null;
        for (var i = 0; i < segment.cues.length; i++) {
          if (audioEl.currentTime >= segment.cues[i].time) active = segment.cues[i];
        }
        if (active) callbacks.onCue(active);
      }
    });
    audioEl.addEventListener('ended', function () { done(callbacks.onEnd); });
    audioEl.addEventListener('error', function () { done(callbacks.onError || callbacks.onEnd); });

    audioEl.play().catch(function () { done(callbacks.onError || callbacks.onEnd); });

    this._startAmpLoop(function () {
      if (!hasGraph || !self.analyser) return 0.14 + Math.sin(Date.now() / 220) * 0.04;
      self.analyser.getByteFrequencyData(self.freqData);
      var sum = 0;
      for (var i = 0; i < self.freqData.length; i++) sum += self.freqData[i];
      return (sum / self.freqData.length) / 255;
    });

    var controller = {
      pause: function () { audioEl.pause(); self._ampPaused = true; },
      resume: function () { audioEl.play(); self._ampPaused = false; },
      stop: function () {
        finished = true;
        self._activeStop = null;
        try { audioEl.pause(); } catch (e) {}
        if (self.audioEl === audioEl) self.audioEl = null;
        self._stopAmpLoop();
      }
    };
    this._activeStop = controller.stop;
    return controller;
  };

  Narrator.prototype._playSpeech = function (segment, callbacks) {
    var self = this;

    if (!('speechSynthesis' in global)) {
      // No speech support at all. Time the segment so the walkthrough still
      // advances, and drive the orb with the same procedural loop.
      var fallbackMs = clamp(segment.text.length * 55, 1800, 14000) / this.rate;
      var remaining = fallbackMs;
      var last = Date.now();
      var timer = setTimeout(function () { self._activeStop = null; if (callbacks.onEnd) callbacks.onEnd(); }, remaining);
      this._startAmpLoop(proceduralAmplitude(this));
      var fallbackController = {
        pause: function () { clearTimeout(timer); remaining -= (Date.now() - last); self._ampPaused = true; },
        resume: function () { last = Date.now(); self._ampPaused = false; timer = setTimeout(function () { self._activeStop = null; if (callbacks.onEnd) callbacks.onEnd(); }, Math.max(200, remaining)); },
        stop: function () { clearTimeout(timer); self._activeStop = null; self._stopAmpLoop(); }
      };
      this._activeStop = fallbackController.stop;
      return fallbackController;
    }

    // Speaking the whole segment as one utterance is what makes Web Speech
    // sound flat and robotic. Splitting on sentence boundaries and chaining
    // them with small, punctuation aware pauses gives the voice somewhere
    // to breathe. Small per sentence rate and pitch jitter avoids the dead
    // flat monotone of a single utterance, closer to natural speech prosody.
    var synth = global.speechSynthesis;
    var sentences = splitIntoSentences(segment.text);
    var voice = pickBestVoice(this._voices);
    var stopped = false;
    var settled = false;
    var sentenceIndex = 0;
    var pauseTimer = null;
    var pulse = { target: 0.16, current: 0.16 };

    function finish(cb) { if (settled) return; settled = true; self._activeStop = null; self._stopAmpLoop(); if (cb) cb(); }

    function speakNext() {
      if (stopped) return;
      if (sentenceIndex >= sentences.length) { finish(callbacks.onEnd); return; }

      var sentence = sentences[sentenceIndex];
      var isQuestion = /\?$/.test(sentence.text);
      var isExclaim = /!$/.test(sentence.text);

      var utter = new SpeechSynthesisUtterance(sentence.text);
      // Small randomized jitter per sentence, human speech is never
      // perfectly metronomic. Kept subtle so it reads as natural, not erratic.
      utter.rate = self.rate * (0.96 + Math.random() * 0.07);
      utter.pitch = (isQuestion ? 1.09 : isExclaim ? 1.05 : 0.98) * (0.98 + Math.random() * 0.05);
      utter.volume = self.muted ? 0 : 1;
      if (voice) utter.voice = voice;

      utter.onboundary = function () {
        pulse.target = 0.5 + Math.random() * 0.4;
        if (callbacks.onBoundary) callbacks.onBoundary();
      };
      utter.onend = function () {
        if (stopped) return;
        sentenceIndex += 1;
        var gap = sentence.pauseAfter / self.rate;
        pauseTimer = setTimeout(speakNext, gap);
      };
      utter.onerror = function () {
        if (stopped) return;
        sentenceIndex += 1;
        speakNext();
      };

      try { synth.speak(utter); } catch (e) { finish(callbacks.onEnd); }
    }

    // Safari can drop an utterance queued in the same tick as a prior cancel.
    setTimeout(speakNext, 30);

    this._startAmpLoop(function () {
      pulse.target = lerp(pulse.target, 0.2, 0.015);
      pulse.current = lerp(pulse.current, pulse.target, 0.16);
      return pulse.current;
    });

    var controller = {
      pause: function () { synth.pause(); self._ampPaused = true; },
      resume: function () { synth.resume(); self._ampPaused = false; },
      stop: function () {
        stopped = true;
        settled = true;
        self._activeStop = null;
        clearTimeout(pauseTimer);
        try { synth.cancel(); } catch (e) {}
        self._stopAmpLoop();
      }
    };
    this._activeStop = controller.stop;
    return controller;
  };

  function proceduralAmplitude() {
    var value = 0.18;
    var target = 0.18;
    var nextShift = Date.now() + 400;
    return function () {
      var now = Date.now();
      if (now > nextShift) { target = 0.15 + Math.random() * 0.3; nextShift = now + 300 + Math.random() * 500; }
      value = lerp(value, target, 0.08);
      return value;
    };
  }

  Narrator.prototype._startAmpLoop = function (source) {
    var self = this;
    this._ampPaused = false;
    function loop() {
      if (!self._ampPaused && self.onAmplitude) self.onAmplitude(clamp(source(), 0, 1));
      self._raf = requestAnimationFrame(loop);
    }
    loop();
  };
  Narrator.prototype._stopAmpLoop = function () {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = null;
  };
  Narrator.prototype.stop = function () {
    // Delegate to whichever play() call is actually in flight. This is what
    // correctly cancels a pending inter-sentence pause timer in the chained
    // speech path, not just the current utterance, so next/prev/close can
    // never let a stale sentence resume after a new segment has started.
    if (this._activeStop) {
      var fn = this._activeStop;
      this._activeStop = null;
      fn();
      return;
    }
    if (this.audioEl) { try { this.audioEl.pause(); } catch (e) {} this.audioEl = null; }
    if ('speechSynthesis' in global) { try { global.speechSynthesis.cancel(); } catch (e) {} }
    this._stopAmpLoop();
  };

  /* ---------------------------------------------------------------------
     Orb. A compact canvas visual, navy core with amber energy, driven by
     an amplitude value fed from the Narrator. Idle breathes slowly, speaking
     reacts to amplitude, paused freezes mid breath and dims.
  --------------------------------------------------------------------- */

  function Orb(canvas, tokens) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.dpr = Math.min(global.devicePixelRatio || 1, 2);
    this.amp = 0;
    this.target = 0;
    this.state = 'idle';
    this.t = 0;
    this.reduced = prefersReducedMotion();
    this.navy = resolveColor(tokens.navy);
    this.amber = resolveColor(tokens.amber);
    this.navyLight = mixRgb(this.navy, [255, 255, 255], 0.32);
    this.navyDark = mixRgb(this.navy, [0, 0, 0], 0.22);
    this._raf = null;
    this._resize();
    var self = this;
    global.addEventListener('resize', function () { self._resize(); });
  }

  Orb.prototype._resize = function () {
    var rect = this.canvas.getBoundingClientRect();
    var w = Math.max(rect.width, 1);
    var h = Math.max(rect.height, 1);
    this.canvas.width = w * this.dpr;
    this.canvas.height = h * this.dpr;
  };

  Orb.prototype.setAmplitude = function (a) { this.target = a; };
  Orb.prototype.setState = function (s) { this.state = s; };
  // A brief, decaying energy boost used once on open so the orb feels like
  // it switches on, rather than just appearing.
  Orb.prototype.ignite = function () {
    this._igniteAt = Date.now();
  };

  Orb.prototype.start = function () {
    if (this._raf) return;
    var self = this;
    (function loop() {
      self._draw();
      self._raf = requestAnimationFrame(loop);
    })();
  };
  Orb.prototype.stop = function () {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = null;
  };

  Orb.prototype._draw = function () {
    var ctx = this.ctx;
    var w = this.canvas.width, h = this.canvas.height;
    if (!w || !h) return;
    var cx = w / 2, cy = h / 2;
    var base = Math.min(w, h) * 0.27;

    ctx.clearRect(0, 0, w, h);

    this.t += this.reduced ? 0.005 : 0.017;
    var idleBreath = Math.sin(this.t * 1.3) * 0.5 + 0.5;

    var smoothing = this.reduced ? 1 : 0.15;
    this.amp = lerp(this.amp, this.target, smoothing);

    var energy;
    if (this.state === 'speaking') energy = this.amp;
    else if (this.state === 'paused') energy = 0.12;
    else energy = idleBreath * 0.22;

    if (this._igniteAt) {
      var igniteElapsed = Date.now() - this._igniteAt;
      var igniteWindow = this.reduced ? 1 : 550;
      if (igniteElapsed < igniteWindow) {
        var igniteT = 1 - igniteElapsed / igniteWindow;
        energy += igniteT * igniteT * 0.9;
      } else {
        this._igniteAt = null;
      }
    }

    var radius = base * (1 + energy * 0.6);
    var wobble = this.reduced ? 0 : Math.sin(this.t * 2.6) * energy * base * 0.1;

    // outer glow
    var glowR = radius * 1.9 + wobble;
    var glow = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, Math.max(glowR, 1));
    glow.addColorStop(0, rgba(this.amber, 0.32 + energy * 0.32));
    glow.addColorStop(1, rgba(this.amber, 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(glowR, 1), 0, Math.PI * 2);
    ctx.fill();

    // swirling rings, skipped for reduced motion beyond a static ring
    var ringAlpha = this.state === 'paused' ? 0.5 : 1;
    var ringCount = this.reduced ? 1 : 3;
    for (var i = 0; i < ringCount; i++) {
      var ringR = radius * (0.55 + i * 0.17);
      if (!this.reduced) ringR += Math.sin(this.t * (1.1 + i * 0.35) + i) * energy * base * 0.06;
      ctx.beginPath();
      ctx.strokeStyle = rgba(this.amber, (0.2 - i * 0.045 + energy * 0.14) * ringAlpha);
      ctx.lineWidth = Math.max(1, base * 0.028);
      var start = this.reduced ? 0 : this.t * (0.5 + i * 0.25);
      ctx.arc(cx, cy, Math.max(ringR, 1), start, start + Math.PI * 1.35);
      ctx.stroke();
    }

    // core
    var core = ctx.createRadialGradient(cx - radius * 0.22, cy - radius * 0.26, radius * 0.05, cx, cy, Math.max(radius, 1));
    core.addColorStop(0, rgba(this.navyLight, 1));
    core.addColorStop(0.55, rgba(this.navy, 1));
    core.addColorStop(1, rgba(this.navyDark, 1));
    ctx.beginPath();
    ctx.fillStyle = core;
    ctx.arc(cx, cy, Math.max(radius, 1), 0, Math.PI * 2);
    ctx.fill();

    if (this.state === 'paused') {
      ctx.fillStyle = rgba([0, 0, 0], 0.28);
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(radius, 1), 0, Math.PI * 2);
      ctx.fill();
    }

    // amber flecks orbiting the core
    var fleckCount = this.reduced ? 3 : 5;
    for (var j = 0; j < fleckCount; j++) {
      var ang = (this.reduced ? 0 : this.t * (0.45 + j * 0.18)) + j * ((Math.PI * 2) / fleckCount);
      var fr = radius * (0.32 + energy * 0.32);
      var fx = cx + Math.cos(ang) * fr;
      var fy = cy + Math.sin(ang) * fr;
      ctx.beginPath();
      ctx.fillStyle = rgba(this.amber, (0.45 + energy * 0.45) * ringAlpha);
      ctx.arc(fx, fy, Math.max(1, base * 0.045 * (0.6 + energy)), 0, Math.PI * 2);
      ctx.fill();
    }
  };

  /* ---------------------------------------------------------------------
     Icons. Small inline SVGs, no external requests.
  --------------------------------------------------------------------- */

  var ICONS = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
    replay: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 6h2v12H6zM20 6l-9 6 9 6z"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 6h2v12h-2zM4 6l9 6-9 6z"/></svg>',
    mute: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9v6h4l5 5V4L8 9z"/></svg>',
    unmute: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9v6h4l5 5V4L8 9zM15.5 12a3.5 3.5 0 0 0-2-3.16v6.32A3.5 3.5 0 0 0 15.5 12z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'
  };

  /* ---------------------------------------------------------------------
     VoiceMode. Ties the narrator, the orb and the DOM together.
  --------------------------------------------------------------------- */

  function VoiceMode(config) {
    this.segments = (config.segments || []).filter(function (s) { return s && s.text; });
    this.tokens = Object.assign({}, DEFAULT_TOKENS, config.tokens || {});
    this.index = 0;
    this.state = 'closed'; // closed | playing | paused | finished
    this.rate = 1;
    this.muted = false;
    this.followMode = true;
    this.reduced = prefersReducedMotion();
    this.narrator = new Narrator();
    this._activeController = null;
    this._programmaticScroll = false;
    this._scrollFlagTimer = null;
    this._playToken = 0;
    this._built = false;
    this._sectionEls = this._collectSections();
    this._buildDom();
    this._bindTrigger(config.trigger);
    this._bindGlobalScroll();
  }

  VoiceMode.SPEEDS = [0.75, 1, 1.25];

  VoiceMode.prototype._collectSections = function () {
    var seen = [];
    this.segments.forEach(function (seg) {
      if (!seg.sectionAnchor) return;
      var found = qs(seg.sectionAnchor);
      if (found && seen.indexOf(found) === -1) seen.push(found);
    });
    return seen;
  };

  VoiceMode.prototype._bindTrigger = function (triggerSelector) {
    var self = this;
    var triggers = triggerSelector ? qsa(triggerSelector) : [];
    triggers.forEach(function (t) {
      t.addEventListener('click', function () { self.open(); });
    });
  };

  VoiceMode.prototype._bindGlobalScroll = function () {
    var self = this;
    global.addEventListener('scroll', function () {
      if (self.state !== 'playing' && self.state !== 'paused') return;
      if (self._programmaticScroll) return;
      self.followMode = false;
      self._showFollowPill();
    }, { passive: true });

    document.addEventListener('keydown', function (e) {
      if (self.state === 'closed') return;
      if (e.key === 'Escape') { self.close(); }
    });
  };

  VoiceMode.prototype._buildDom = function () {
    var self = this;

    this.root = el('div', { class: 'vm-root', 'aria-hidden': 'true' });
    if (this.reduced) this.root.classList.add('vm-reduced');

    this.scrim = el('div', { class: 'vm-scrim' });
    this.scrim.addEventListener('click', function () { self.close(); });

    this.orbCanvas = el('canvas', { class: 'vm-orb' });
    var orbBtn = el('button', {
      class: 'vm-orb-btn',
      type: 'button',
      'aria-label': 'Play narration'
    }, [this.orbCanvas]);
    orbBtn.addEventListener('click', function () { self.toggle(); });
    this.orbBtn = orbBtn;

    this.caption = el('div', { class: 'vm-caption', 'aria-live': 'polite' });

    this.prevBtn = this._iconButton('prev', 'Previous section', function () { self.prev(); });
    this.playBtn = this._iconButton('play', 'Play', function () { self.toggle(); });
    this.playBtn.classList.add('vm-playpause');
    this.nextBtn = this._iconButton('next', 'Next section', function () { self.next(); });
    this.muteBtn = this._iconButton('unmute', 'Mute', function () { self.toggleMute(); });

    this.dots = el('div', { class: 'vm-dots', role: 'group', 'aria-label': 'Section progress' });
    this.segments.forEach(function (seg, i) {
      var dot = el('button', {
        class: 'vm-dot',
        type: 'button',
        'aria-label': 'Go to ' + (seg.title || 'section ' + (i + 1))
      });
      dot.addEventListener('click', function () { self.goTo(i); });
      self.dots.appendChild(dot);
    });

    this.speedBtn = el('button', { class: 'vm-btn vm-speed', type: 'button', 'aria-label': 'Playback speed, currently 1x', text: '1x' });
    this.speedBtn.addEventListener('click', function () { self.cycleSpeed(); });

    this.transcriptBtn = el('button', { class: 'vm-btn vm-transcript', type: 'button', 'aria-label': 'Show transcript', 'aria-expanded': 'false', text: 'Transcript' });
    this.transcriptBtn.addEventListener('click', function () { self.toggleTranscript(); });

    this.closeBtn = this._iconButton('close', 'Close voice mode', function () { self.close(); });

    var controls = el('div', { class: 'vm-controls' }, [
      this.prevBtn, this.playBtn, this.nextBtn,
      this.dots,
      el('span', { class: 'vm-spacer' }),
      this.muteBtn, this.speedBtn, this.transcriptBtn, this.closeBtn
    ]);

    var main = el('div', { class: 'vm-main' }, [this.caption, controls]);

    this.bar = el('div', {
      class: 'vm-bar',
      role: 'region',
      'aria-label': 'Case study voice narration'
    }, [orbBtn, main]);

    this.followPill = el('div', { class: 'vm-follow-pill' }, [
      el('span', { text: 'You scrolled away' }),
      (function () {
        var b = el('button', { type: 'button', text: 'Resume follow' });
        b.addEventListener('click', function () { self._resumeFollow(); });
        return b;
      })()
    ]);

    this.transcriptPanel = el('div', { class: 'vm-transcript-panel', role: 'dialog', 'aria-label': 'Transcript' });
    var tHeading = el('h3', { text: 'Transcript' });
    this.transcriptList = el('ol', { class: 'vm-transcript-list' });
    this.segments.forEach(function (seg, i) {
      var item = el('li', {}, [(function () {
        var b = el('button', { class: 'vm-transcript-item', type: 'button' });
        b.appendChild(el('span', { class: 'vm-transcript-item__label', text: seg.title || ('Section ' + (i + 1)) }));
        b.appendChild(el('span', { text: seg.text }));
        b.addEventListener('click', function () { self.goTo(i); });
        return b;
      })()]);
      self.transcriptList.appendChild(item);
    });
    var tClose = el('button', { class: 'vm-transcript-close', type: 'button', text: 'Close transcript' });
    tClose.addEventListener('click', function () { self.toggleTranscript(false); });
    this.transcriptPanel.appendChild(tHeading);
    this.transcriptPanel.appendChild(this.transcriptList);
    this.transcriptPanel.appendChild(tClose);

    this.root.appendChild(this.scrim);
    this.root.appendChild(this.bar);
    this.root.appendChild(this.followPill);
    this.root.appendChild(this.transcriptPanel);
    document.body.appendChild(this.root);

    this.orb = new Orb(this.orbCanvas, this.tokens);
    this.narrator.onAmplitude = this.orb.setAmplitude.bind(this.orb);

    this._syncDots();
  };

  VoiceMode.prototype._iconButton = function (icon, label, handler) {
    var b = el('button', { class: 'vm-btn', type: 'button', 'aria-label': label, html: ICONS[icon] });
    b.addEventListener('click', handler);
    return b;
  };

  /* ---------------- Open / close ---------------- */

  VoiceMode.prototype.open = function () {
    if (this.segments.length === 0) return;
    this.root.classList.add('is-open');
    this.root.setAttribute('aria-hidden', 'false');
    this.orb.start();
    this.orb.ignite();
    this._playCurrent();
  };

  VoiceMode.prototype.close = function () {
    this._playToken += 1;
    this.narrator.stop();
    this._activeController = null;
    this.state = 'closed';
    this.index = 0;
    this.root.classList.remove('is-open');
    this.root.setAttribute('aria-hidden', 'true');
    this.orb.setState('idle');
    this.orb.stop();
    this._clearSectionFocus();
    this._hideFollowPill();
    this.toggleTranscript(false);
  };

  /* ---------------- Playback ---------------- */

  VoiceMode.prototype._playCurrent = function () {
    var self = this;
    var segment = this.segments[this.index];
    if (!segment) return this._finish();

    this._playToken += 1;
    var token = this._playToken;

    this.followMode = true;
    this._focusSection(segment);
    this.caption.textContent = segment.text;
    this._syncDots();
    this._syncTranscript();

    this._activeController = this.narrator.play(segment, {
      onEnd: function () {
        // Guard against a stale callback firing after next/prev/goTo already
        // cancelled this segment and moved on. Some browsers still fire the
        // old utterance's end or error event asynchronously after cancel().
        if (token !== self._playToken) return;
        if (self.index < self.segments.length - 1) {
          self.index += 1;
          self._playCurrent();
        } else {
          self._finish();
        }
      },
      onBoundary: function () {}
    });

    this.state = 'playing';
    this.orb.setState('speaking');
    this._setPlayIcon('pause', 'Pause');
  };

  VoiceMode.prototype._finish = function () {
    this.narrator.stop();
    this._activeController = null;
    this.state = 'finished';
    this.orb.setState('idle');
    this._clearSectionFocus();
    this._setPlayIcon('replay', 'Replay');
  };

  VoiceMode.prototype.toggle = function () {
    if (this.state === 'playing') return this.pause();
    if (this.state === 'paused') return this.resume();
    if (this.state === 'finished' || this.state === 'closed') {
      if (this.state === 'closed') this.open();
      else { this.index = 0; this._playCurrent(); }
      return;
    }
  };

  VoiceMode.prototype.pause = function () {
    if (this.state !== 'playing' || !this._activeController) return;
    this._activeController.pause();
    this.state = 'paused';
    this.orb.setState('paused');
    this._setPlayIcon('play', 'Resume');
  };

  VoiceMode.prototype.resume = function () {
    if (this.state !== 'paused' || !this._activeController) return;
    this._activeController.resume();
    this.state = 'playing';
    this.orb.setState('speaking');
    this._setPlayIcon('pause', 'Pause');
  };

  VoiceMode.prototype.next = function () {
    if (this.index >= this.segments.length - 1) return;
    this.narrator.stop();
    this.index += 1;
    this._playCurrent();
  };

  VoiceMode.prototype.prev = function () {
    if (this.index <= 0) return;
    this.narrator.stop();
    this.index -= 1;
    this._playCurrent();
  };

  VoiceMode.prototype.goTo = function (i) {
    if (i < 0 || i >= this.segments.length || i === this.index && this.state === 'playing') return;
    this.narrator.stop();
    this.index = i;
    if (this.state === 'closed') this.open();
    else this._playCurrent();
  };

  VoiceMode.prototype._setPlayIcon = function (icon, label) {
    this.playBtn.innerHTML = ICONS[icon];
    this.playBtn.setAttribute('aria-label', label);
    this.orbBtn.setAttribute('aria-label', label);
  };

  /* ---------------- Speed / mute ---------------- */

  VoiceMode.prototype.cycleSpeed = function () {
    var speeds = VoiceMode.SPEEDS;
    var idx = speeds.indexOf(this.rate);
    var next = speeds[(idx + 1) % speeds.length];
    this.rate = next;
    this.narrator.setRate(next);
    this.speedBtn.textContent = next + 'x';
    this.speedBtn.setAttribute('aria-label', 'Playback speed, currently ' + next + 'x');
    // Speech synthesis cannot change rate mid utterance, so restart the
    // current segment at the new rate if we are actively speaking it.
    if (this.state === 'playing' && this.narrator.audioEl === null) {
      this._playCurrent();
    }
  };

  VoiceMode.prototype.toggleMute = function () {
    this.muted = !this.muted;
    this.narrator.setMuted(this.muted);
    this.muteBtn.innerHTML = ICONS[this.muted ? 'mute' : 'unmute'];
    this.muteBtn.setAttribute('aria-label', this.muted ? 'Unmute' : 'Mute');
    // Live volume changes are not supported mid utterance by speechSynthesis,
    // so restart the current segment silently or audibly as needed.
    if (this.state === 'playing' && this.narrator.audioEl === null) {
      this._playCurrent();
    }
  };

  /* ---------------- Transcript ---------------- */

  VoiceMode.prototype.toggleTranscript = function (force) {
    var open = typeof force === 'boolean' ? force : !this.transcriptPanel.classList.contains('is-open');
    this.transcriptPanel.classList.toggle('is-open', open);
    this.transcriptBtn.setAttribute('aria-expanded', String(open));
    if (open) this._syncTranscript();
  };

  VoiceMode.prototype._syncTranscript = function () {
    var items = qsa('.vm-transcript-item', this.transcriptList);
    items.forEach(function (item, i) {
      item.setAttribute('aria-current', String(i === this.index));
    }, this);
  };

  /* ---------------- Dots ---------------- */

  VoiceMode.prototype._syncDots = function () {
    var dots = qsa('.vm-dot', this.dots);
    dots.forEach(function (d, i) { d.setAttribute('aria-current', String(i === this.index)); }, this);
  };

  /* ---------------- Section focus + scroll ---------------- */

  VoiceMode.prototype._focusSection = function (segment) {
    var target = segment.sectionAnchor ? qs(segment.sectionAnchor) : null;
    this._sectionEls.forEach(function (elm) {
      if (elm === target) { elm.classList.add('vm-active-section'); elm.classList.remove('vm-dimmed'); }
      else { elm.classList.remove('vm-active-section'); elm.classList.add('vm-dimmed'); }
    });
    if (!target) return;
    this._programmaticScroll = true;
    target.scrollIntoView({ behavior: this.reduced ? 'auto' : 'smooth', block: 'center' });
    clearTimeout(this._scrollFlagTimer);
    this._scrollFlagTimer = setTimeout((function () { this._programmaticScroll = false; }).bind(this), 900);
    this.followMode = true;
    this._hideFollowPill();
  };

  VoiceMode.prototype._clearSectionFocus = function () {
    this._sectionEls.forEach(function (elm) {
      elm.classList.remove('vm-active-section');
      elm.classList.remove('vm-dimmed');
    });
  };

  VoiceMode.prototype._showFollowPill = function () {
    this.followPill.classList.add('is-visible');
  };
  VoiceMode.prototype._hideFollowPill = function () {
    this.followPill.classList.remove('is-visible');
  };
  VoiceMode.prototype._resumeFollow = function () {
    var segment = this.segments[this.index];
    this._focusSection(segment);
  };

  /* ---------------- Public API ---------------- */

  global.VoiceMode = {
    init: function (config) {
      return new VoiceMode(config || {});
    }
  };
})(window);
