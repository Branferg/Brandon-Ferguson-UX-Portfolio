/* =========================================================
   SECTOR EDGE (True Market Insiders) — case study interactions
   Shared behavior comes from the portfolio system:
     ask-ramsey.js  reveals, [data-count] counters, lightbox
     chelintel.js   accordions
     case-shell.js  progress, chapter rail, [data-cs-tabs], [data-cs-once]
   This file adds only what the Sector Edge story needs:
     · .se-seg segmented controls → data-state + [data-for] copy
     · concept-screen clones (hero, decisions, before/after)
     · hero: tools cycle inside one frame
     · 01: annotated recreation (friction mode, service readout)
     · 03: journey in the Entryways ew-dc / ew-jr component
     · 03: lifecycle comparison (existing / proposed)
     · 06: prototype walkthrough, annotations, full screen
     · 07: five-screen explorer + design-thinking view
     · 08: logo replay, swatch copy
     · 09: still frames of the prototype beside recreated originals
   The prototype itself lives in sector-edge-demo.js.
   Without JS every chapter still reads complete.
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); };
  var handlers = {};

  function showFor(target, value) {
    $$('[data-for]', target).forEach(function (el) {
      if (el.closest('[data-se-state]') !== target) return;
      el.classList.toggle('is-on', el.getAttribute('data-for') === value);
    });
  }

  /* ---------- Segmented controls ---------- */
  function initSegs() {
    $$('[data-se-seg]').forEach(function (seg) {
      var name = seg.getAttribute('data-se-seg');
      var btns = $$('button', seg);
      var thumb = $('.se-seg__thumb', seg);
      var current = Math.max(0, btns.findIndex(function (b) { return b.getAttribute('aria-pressed') === 'true'; }));

      function place() {
        var b = btns[current];
        if (!thumb || !b || !b.offsetWidth) return;
        seg.style.setProperty('--x', b.offsetLeft + 'px');
        seg.style.setProperty('--y', b.offsetTop + 'px');
        seg.style.setProperty('--w', b.offsetWidth + 'px');
        seg.style.setProperty('--h', b.offsetHeight + 'px');
      }
      function select(i, focus) {
        current = i;
        var v = btns[i].getAttribute('data-v');
        btns.forEach(function (b, j) {
          b.setAttribute('aria-pressed', i === j ? 'true' : 'false');
          b.tabIndex = i === j ? 0 : -1;
        });
        place();
        $$('[data-se-state="' + name + '"]').forEach(function (t) { t.setAttribute('data-state', v); showFor(t, v); });
        if (focus) btns[i].focus();
        if (handlers[name]) handlers[name](v);
      }
      seg._seSelect = function (v) {
        var i = btns.findIndex(function (b) { return b.getAttribute('data-v') === v; });
        if (i > -1 && i !== current) select(i);
      };
      btns.forEach(function (b, i) {
        b.tabIndex = i === current ? 0 : -1;
        b.addEventListener('click', function () { select(i); });
        b.addEventListener('keydown', function (e) {
          var n = null;
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % btns.length;
          if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + btns.length) % btns.length;
          if (e.key === 'Home') n = 0;
          if (e.key === 'End') n = btns.length - 1;
          if (n !== null) { e.preventDefault(); select(n, true); }
        });
      });
      $$('[data-se-state="' + name + '"]').forEach(function (t) { showFor(t, btns[current].getAttribute('data-v')); });
      seg.classList.add('is-ready');
      if ('ResizeObserver' in window) new ResizeObserver(place).observe(seg);
      window.addEventListener('resize', place);
      place();
    });
  }

  /* ---------- Concept clones ---------- */
  function showScreen(host, key) {
    $$('.tma-screen[data-screen]', host).forEach(function (s) { s.classList.toggle('is-active', s.getAttribute('data-screen') === key); });
    $$('.tma-nav[data-screen]', host).forEach(function (n) { n.classList.toggle('is-active', n.getAttribute('data-screen') === key); });
  }
  function cloneShell() {
    var src = $('#tmiX .tma');
    if (!src) return null;
    var c = src.cloneNode(true);
    c.removeAttribute('id');
    return c;
  }
  function initClones() {
    $$('.se-clone[data-clone]').forEach(function (host) {
      var c = cloneShell();
      if (!c) return;
      host.appendChild(c);
      showScreen(host, host.getAttribute('data-clone'));
    });
  }

  /* ---------- Hero: tools cycle, the frame stays ---------- */
  function initShow() {
    var root = document.getElementById('seShow');
    var screen = root && $('.ci-mac__screen', root);
    if (!screen) return;
    var c = cloneShell();
    if (!c) return;
    var old = $('.tma', screen);
    if (old) screen.replaceChild(c, old); else screen.appendChild(c);
    var keys = ['dash', 'stock', 'sector', 'learn'];
    var chips = $$('.se-show__tools i', root);
    var pause = document.getElementById('seShowPause');
    var i = 0, timer = null, visible = false, paused = reduce, hover = false;

    function go(k) {
      showScreen(screen, keys[k]);
      var on = $('.tma-screen.is-active', screen);
      if (on && !reduce) { on.classList.remove('is-in'); void on.offsetWidth; on.classList.add('is-in'); }
      chips.forEach(function (ch) { ch.classList.toggle('is-on', ch.getAttribute('data-k') === keys[k]); });
    }
    function tick() { i = (i + 1) % keys.length; go(i); }
    function sync() {
      var run = visible && !paused && !hover;
      if (run && !timer) timer = setInterval(tick, 3400);
      if (!run && timer) { clearInterval(timer); timer = null; }
    }
    go(0);
    if (reduce) return;
    root.addEventListener('mouseenter', function () { hover = true; sync(); });
    root.addEventListener('mouseleave', function () { hover = false; sync(); });
    if (pause) pause.addEventListener('click', function () {
      paused = !paused;
      pause.setAttribute('aria-pressed', paused ? 'true' : 'false');
      pause.innerHTML = paused ? '<span aria-hidden="true">▶</span> Play' : '<span aria-hidden="true">❚❚</span> Pause';
      sync();
    });
    if (hasIO) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; sync(); }, { threshold: 0.3 }).observe(root);
    else { visible = true; sync(); }
  }

  /* ---------- 01: annotated recreation ---------- */
  var NOTES = {
    1: ['Annotation 01 · The scale of the ecosystem', '14 services under one umbrella.',
        'Customers could reach a broad collection of financial tools and educational offerings from the same platform. The experience had to support that breadth while staying understandable.',
        'Information architecture and discoverability'],
    2: ['Annotation 02 · Fragmented product identities', 'A collection of individual identities.',
        'Each offering had its own recognizable name and visual identity, an opportunity to build a stronger relationship between the individual services and the overarching brand.',
        'Brand architecture and visual consistency'],
    3: ['Annotation 03 · Information complexity', 'Complex information competing for attention.',
        'Customers were already interpreting sophisticated financial information. Navigating the interface should add as little extra effort as possible.',
        'Information hierarchy and cognitive load'],
    4: ['Annotation 04 · Multiple customer workflows', 'Different tasks within one ecosystem.',
        'Customers moved between research, alerts, educational content, and specialized tools, and needed to keep track of where they were.',
        'Predictability and cross-product navigation']
  };
  function initOrig() {
    var root = document.getElementById('seOrig');
    if (!root) return;
    var note = document.getElementById('seOrigNote');
    var dots = $$('.se-orig__dot', root);
    var picks = $$('.se-orig__picks button', root);
    var read = document.getElementById('seSvcRead');
    var readDefault = read ? read.textContent : '';

    function pickA(a) {
      root.setAttribute('data-a', a);
      dots.concat(picks).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-a') === String(a) ? 'true' : 'false'); });
      var n = NOTES[a];
      if (!n || !note) return;
      note.innerHTML = '<div><span class="k"></span><h4></h4><p></p></div><aside><span>Design consideration</span><b></b></aside>';
      $('.k', note).textContent = n[0];
      $('h4', note).textContent = n[1];
      $('p', note).textContent = n[2];
      $('aside b', note).textContent = n[3];
      note.classList.remove('is-anim'); void note.offsetWidth; note.classList.add('is-anim');
    }
    handlers.orig = function (v) {
      if (v === 'fric') pickA(root.getAttribute('data-a') !== '0' ? root.getAttribute('data-a') : 1);
    };
    dots.concat(picks).forEach(function (b) {
      b.addEventListener('click', function () {
        var seg = $('[data-se-seg="orig"]', root);
        if (root.getAttribute('data-state') !== 'fric' && seg && seg._seSelect) seg._seSelect('fric');
        pickA(b.getAttribute('data-a'));
      });
    });

    // Service readout: hover, focus or tap a service to name it.
    var pinned = null;
    $$('.tmo-svc[data-n]', root).forEach(function (s) {
      var label = $('span', s).textContent + ' · ' + s.getAttribute('data-n') + ' of 14';
      function on() { $$('.tmo-svc.is-on', root).forEach(function (x) { if (x !== pinned) x.classList.remove('is-on'); }); s.classList.add('is-on'); if (read) read.textContent = label; }
      function off() { if (s !== pinned) s.classList.remove('is-on'); if (read) read.textContent = pinned ? $('span', pinned).textContent + ' · ' + pinned.getAttribute('data-n') + ' of 14' : readDefault; }
      s.setAttribute('aria-pressed', 'false');
      s.addEventListener('mouseenter', on);
      s.addEventListener('focus', on);
      s.addEventListener('mouseleave', off);
      s.addEventListener('blur', off);
      s.addEventListener('click', function () {
        if (pinned && pinned !== s) { pinned.classList.remove('is-on'); pinned.setAttribute('aria-pressed', 'false'); }
        pinned = pinned === s ? null : s;
        s.setAttribute('aria-pressed', pinned === s ? 'true' : 'false');
        if (pinned) on(); else off();
      });
    });
  }

  /* ---------- 03: journey (Entryways component) ---------- */
  var JOURNEY = {
    orig: [
      ['Enter a tool', 0, 12, '“I want to research the market.”', 'Open one service, Sector Edge, with a specific goal.'],
      ['Learn the interface', 0, 95, '“Where do I find what I need?”', 'Work out this tool’s navigation, layout, and controls.'],
      ['Complete a task', 0, 140, '“Okay, I’ve got this.”', 'Familiarity builds and the research gets done.'],
      ['Switch tools', 1, 153, '“Let me check another tool.”', 'Move to Shadow Spike Scanner for a different signal.'],
      ['Reorient', 1, 185, '“Why does this work differently?”', 'A different layout and set of controls. Familiarity drops back toward zero.'],
      ['Learn again', 1, 265, '“This is taking more effort than I expected.”', 'The learning curve starts over, and repeats with CheckPoint Trader and Dark Money Indicator.']
    ],
    prop: [
      ['Learn the platform', 0, 120, '“I want to research the market.”', 'Learn the shared navigation, layout, and controls once, in any tool.'],
      ['Switch tools', 1, 205, '“Let me check another tool.”', 'Open Shadow Spike Scanner inside the same frame.'],
      ['Apply familiar patterns', 2, 365, '“I already know how this works.”', 'Same sidebar, header, and controls. Only the content is new.'],
      ['Continue the task', 3, 575, '“Now I can focus on the research.”', 'Familiarity carries forward across every tool.']
    ]
  };
  function pointAtX(path, x) {
    var len = path.getTotalLength(), lo = 0, hi = len, p = path.getPointAtLength(0);
    for (var k = 0; k < 24; k++) {
      var mid = (lo + hi) / 2; p = path.getPointAtLength(mid);
      if (p.x < x) lo = mid; else hi = mid;
    }
    return p;
  }
  function initJourney() {
    var root = document.getElementById('seJourney');
    if (!root) return;
    var stepsEl = document.getElementById('seJrSteps');
    var modeBtns = $$('.ew-jr__view [data-mode]', root);
    var rect = document.getElementById('seCurveRect');
    var dot = document.getElementById('seCurveDot');
    var tools = $$('.se-curve__tools [data-t]', root);
    var play = document.getElementById('seJrPlay');
    var mode = 'orig', idx = 0, timer = null, tabs = [];

    function setStep(i, focus) {
      idx = i;
      var s = JOURNEY[mode][i];
      tabs.forEach(function (t, j) { t.setAttribute('aria-selected', j === i ? 'true' : 'false'); t.tabIndex = j === i ? 0 : -1; });
      stepsEl.style.setProperty('--jp', JOURNEY[mode].length > 1 ? i / (JOURNEY[mode].length - 1) : 0);
      document.getElementById('se-jr-p').setAttribute('aria-labelledby', 'sejr-t' + i);
      $('#seJrK').textContent = 'Stage ' + String(i + 1).padStart(2, '0') + ' · ' + s[0];
      $('#seJrThink').textContent = s[3];
      $('#seJrDo').textContent = s[4];
      var note = document.getElementById('seJrNote');
      note.classList.remove('is-anim'); void note.offsetWidth; note.classList.add('is-anim');
      tools.forEach(function (t) { t.classList.toggle('is-on', +t.getAttribute('data-t') === s[1]); });
      rect.setAttribute('width', s[2] + 8);
      var path = $('.se-curve__line--' + mode, root);
      if (path && path.getTotalLength) {
        var p = pointAtX(path, s[2]);
        dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
      }
      if (focus) tabs[i].focus();
    }
    function render() {
      stepsEl.innerHTML = '';
      tabs = JOURNEY[mode].map(function (s, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'sejr-t' + i;
        b.setAttribute('aria-controls', 'se-jr-p');
        b.innerHTML = '<i></i><b></b><span></span>';
        b.querySelector('i').textContent = String(i + 1).padStart(2, '0');
        b.querySelector('b').textContent = s[0];
        b.querySelector('span').textContent = s[3];
        b.addEventListener('click', function () { stop(); setStep(i); });
        b.addEventListener('keydown', function (e) {
          var n = null, L = tabs.length;
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (i + 1) % L;
          if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (i - 1 + L) % L;
          if (e.key === 'Home') n = 0;
          if (e.key === 'End') n = L - 1;
          if (n !== null) { e.preventDefault(); stop(); setStep(n, true); }
        });
        stepsEl.appendChild(b);
        return b;
      });
      setStep(0);
    }
    function setMode(m) {
      mode = m;
      root.setAttribute('data-mode', m);
      modeBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === m ? 'true' : 'false'); });
      stop(); render();
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    modeBtns.forEach(function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); }); });
    if (play) play.addEventListener('click', function () {
      stop(); setStep(0);
      timer = setInterval(function () {
        if (idx >= JOURNEY[mode].length - 1) { stop(); return; }
        setStep(idx + 1);
      }, reduce ? 1400 : 1900);
    });
    render();
  }

  /* ---------- 07: explorer tabs + full screen ---------- */
  function initExplore() {
    var root = document.getElementById('tmiX');
    if (!root) return;
    var tabs = $$('[role="tab"]', root);
    var screens = $$('.tma-screen[data-screen]', root);
    var navs = $$('.tma-nav[data-screen]', root);
    function select(i, focus) {
      var key = tabs[i].getAttribute('data-screen');
      tabs.forEach(function (tab, j) {
        var on = i === j;
        var panel = document.getElementById(tab.getAttribute('aria-controls'));
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        panel.hidden = !on;
        panel.classList.remove('is-anim');
        if (on) { void panel.offsetWidth; panel.classList.add('is-anim'); }
      });
      [screens, navs].forEach(function (set) {
        set.forEach(function (el) { el.classList.toggle('is-active', el.getAttribute('data-screen') === key); });
      });
      if (focus) { tabs[i].focus(); tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(i); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') next = 0;
        if (e.key === 'End') next = tabs.length - 1;
        if (next !== null) { e.preventDefault(); select(next, true); }
      });
    });
    var full = document.getElementById('seFull');
    if (full) {
      if (!root.requestFullscreen) { full.hidden = true; }
      else {
        full.addEventListener('click', function () {
          if (document.fullscreenElement) document.exitFullscreen();
          else root.requestFullscreen().catch(function () {});
        });
        document.addEventListener('fullscreenchange', function () {
          full.lastChild.textContent = document.fullscreenElement === root ? 'Exit full screen' : 'Full screen';
        });
      }
    }
  }

  /* ---------- 09: before / after lens ---------- */
  handlers.ba = function (v) {
    var c = $('#seBa .se-clone');
    if (c) c.setAttribute('data-focus', 'ba-' + v);
  };

  /* ---------- 08: logo replay + swatches ---------- */
  function initBrand() {
    var anat = $('.se-anat');
    var replay = document.getElementById('seLogoReplay');
    if (anat && replay) replay.addEventListener('click', function () {
      anat.classList.remove('is-on'); void anat.offsetWidth; anat.classList.add('is-on');
    });
    var status = document.getElementById('seCopyStatus');
    $$('.se-sw').forEach(function (sw) {
      var label = $('.se-sw__copy', sw);
      sw.setAttribute('aria-label', $('b', sw).textContent + ' ' + sw.getAttribute('data-hex') + ', ' + $('small', sw).textContent + '. Copy hex value');
      sw.addEventListener('click', function () {
        var hex = sw.getAttribute('data-hex');
        function done() {
          sw.classList.add('is-copied');
          label.lastChild.textContent = 'Copied';
          if (status) status.textContent = hex + ' copied';
          setTimeout(function () { sw.classList.remove('is-copied'); label.lastChild.textContent = 'Copy'; }, 1600);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(hex).then(done, done);
        else done();
      });
    });
  }

  /* ---------- 03: lifecycle, before and after signup ---------- */
  // e = effort, 0–100. Conceptual: my reading of each step, not a metric.
  var LIFE = {
    was: [['Discover the company.', 30], ['Navigate multiple branded services.', 64], ['Read promotional material or watch a webinar.', 80], ['Contact sales for additional information when required.', 88], ['Evaluate membership.', 72], ['Learn individual research tools.', 84, 1], ['Reorient when switching between experiences.', 80]],
    'new': [['Discover the product.', 26], ['Understand its value.', 22], ['Explore a working product preview.', 34, 1], ['Save something personally relevant.', 18], ['Create an account.', 38], ['Continue into a familiar dashboard.', 24], ['Explore additional tools using consistent interactions.', 20]]
  };
  function initLife() {
    var line = document.getElementById('seLifeLine'), area = document.getElementById('seLifeArea'), list = document.getElementById('seLifeSteps');
    if (!line || !list) return;
    var ys = null, raf = 0;
    function draw(v) {
      ys = v;
      var p = v.map(function (e, i) { return [50 + i * 100, 132 - e * 1.2]; });
      var d = 'M' + p[0].join(' ');
      for (var i = 1; i < p.length; i++) d += 'C' + (p[i - 1][0] + 45) + ' ' + p[i - 1][1] + ' ' + (p[i][0] - 45) + ' ' + p[i][1] + ' ' + p[i].join(' ');
      line.setAttribute('d', d); area.setAttribute('d', d + 'L650 140L50 140Z');
    }
    function set(k, animate) {
      list.innerHTML = LIFE[k].map(function (s, i) {
        return '<li style="--i:' + i + ';--e:' + s[1] + '"><i>0' + (i + 1) + '</i><b>' + s[0] + '</b><small>' + (s[1] > 60 ? 'High effort' : s[1] > 29 ? 'Some effort' : 'Low effort') + '</small>' + (s[2] ? '<em>First hands-on moment</em>' : '') + '</li>';
      }).join('');
      var to = LIFE[k].map(function (s) { return s[1]; });
      cancelAnimationFrame(raf);
      if (!animate || reduce) { draw(to); return; }
      list.classList.remove('is-anim'); void list.offsetWidth; list.classList.add('is-anim');
      var from = ys, t0 = performance.now();
      (function step(t) {
        var q = Math.max(0, Math.min(1, (t - t0) / 520)), e = 1 - Math.pow(1 - q, 3);
        draw(to.map(function (v, i) { return from[i] + (v - from[i]) * e; }));
        if (q < 1) raf = requestAnimationFrame(step);
      })(t0);
    }
    handlers.life = function (v) { set(v, true); };
    set('was');
  }

  /* ---------- 06: prototype walkthrough ---------- */
  var HINTS = {
    discover: 'Hover over a sector, open Tools, or choose “Explore sample rankings.”',
    explore: 'Change the timeframe, sort the table, then save a sector.',
    save: 'Choose “Fill with demo details,” then create the account.',
    'return': 'Star a sector, open Spike scanner, or customize the page.'
  };
  var URLS = { home: 'home', rankings: 'tools / sector-rankings', signup: 'join', member: 'app' };
  function initWalk() {
    var wk = document.getElementById('seWk'), Demo = window.SectorEdgeDemo;
    if (!wk || !Demo || !wk.attachShadow) return;
    var slot = document.getElementById('seWkSlot'), dlg = document.getElementById('seWkDlg'), host = document.getElementById('seWkScreen');
    var notes = document.getElementById('seWkNotes'), hint = document.getElementById('seWkHint'), url = document.getElementById('seWkUrl');
    var prev = document.getElementById('seWkPrev'), next = document.getElementById('seWkNext');
    var stageSeg = $('[data-se-seg="wstage"]', wk), modeSeg = $('[data-se-seg="wmode"]', wk);
    var ORDER = Demo.STAGES, NAME = { discover: 'Discover', explore: 'Explore', save: 'Save', 'return': 'Return' };
    var mode = 'try', drawn = '', from = null, demo = null;

    function drawNotes(i) {
      var st = demo.stage(), list = Demo.NOTES[st], n = list[i];
      if (drawn !== st) {
        drawn = st;
        notes.innerHTML = '<div class="se-wk__picks" role="group" aria-label="Design decisions">' + list.map(function (x, j) { return '<button type="button" data-i="' + j + '"><i>' + (j + 1) + '</i><span></span></button>'; }).join('') + '</div><div class="se-wk__note" aria-live="polite"></div>';
        $$('.se-wk__picks button', notes).forEach(function (b, j) { $('span', b).textContent = list[j].t; b.addEventListener('click', function () { demo.note(j); }); });
      }
      $$('.se-wk__picks button', notes).forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      var el = $('.se-wk__note', notes);
      el.innerHTML = '<h3></h3><dl><div><dt>Customer friction</dt><dd></dd></div><div class="is-key"><dt>Design decision</dt><dd></dd></div><div><dt>Behavioral reasoning</dt><dd></dd></div><div><dt>Intended outcome</dt><dd></dd></div></dl>';
      $('h3', el).textContent = n.t;
      $$('dd', el).forEach(function (d, j) { d.textContent = [n.f, n.d, n.b, n.o][j]; });
      el.classList.remove('is-anim'); void el.offsetWidth; el.classList.add('is-anim');
    }
    var lastNote = '';
    function sync(s) {
      if (!demo) return;
      var i = ORDER.indexOf(s.stage);
      stageSeg._seSelect(s.stage);
      prev.disabled = i === 0;
      $('span', prev).textContent = i ? NAME[ORDER[i - 1]] : 'Back';
      next.disabled = i === ORDER.length - 1;
      $('span', next).textContent = i < ORDER.length - 1 ? NAME[ORDER[i + 1]] : 'Done';
      hint.textContent = mode === 'try' ? HINTS[s.stage] : 'Select a number to see the reasoning behind it.';
      url.textContent = 'sector-edge / ' + URLS[s.page] + (s.page === 'member' ? ' / ' + s.view : '');
      var k = s.stage + s.note;
      if (mode === 'why' && k !== lastNote) { lastNote = k; drawNotes(s.note); }
    }
    demo = Demo.create(host, { onChange: sync });
    handlers.wstage = function (v) { demo.go(v); };
    handlers.wmode = function (v) {
      mode = v; wk.setAttribute('data-mode', v); lastNote = '';
      notes.hidden = v !== 'why';
      demo.notes(v === 'why');
      if (v === 'why') { demo.note(demo.noteIndex()); setTimeout(function () { if (mode === 'why') demo.note(demo.noteIndex()); }, 430); }
      hint.textContent = v === 'try' ? HINTS[demo.stage()] : 'Select a number to see the reasoning behind it.';
    };
    prev.addEventListener('click', function () { demo.go(ORDER[Math.max(0, ORDER.indexOf(demo.stage()) - 1)]); });
    next.addEventListener('click', function () { demo.go(ORDER[Math.min(ORDER.length - 1, ORDER.indexOf(demo.stage()) + 1)]); });
    document.getElementById('seWkRestart').addEventListener('click', function () { demo.restart(); modeSeg._seSelect('try'); });

    // Full screen: move the live walkthrough into a dialog, and back.
    function open(trigger) {
      from = trigger;
      var y = demo.scroll();
      slot.style.height = slot.offsetHeight + 'px';
      dlg.appendChild(wk);
      document.documentElement.classList.add('se-lock');
      dlg.showModal();
      demo.scroll(y); demo.refresh();
    }
    function restore() {
      var y = demo.scroll();
      slot.appendChild(wk); slot.style.height = '';
      document.documentElement.classList.remove('se-lock');
      demo.scroll(y); demo.refresh();
      if (from) from.focus({ preventScroll: true });
    }
    if (dlg && dlg.showModal) {
      $$('[data-se-open]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); if (!dlg.open) open(b); }); });
      dlg.addEventListener('cancel', function (e) { if (demo.closeTop()) e.preventDefault(); });
      dlg.addEventListener('close', restore);
      document.getElementById('seWkClose').addEventListener('click', function () { dlg.close(); });
    } else document.getElementById('seWkFull').hidden = true;
    sync({ stage: 'discover', page: 'home', view: 'overview', note: 0 });
  }

  /* ---------- 09: still frames of the prototype ---------- */
  function initSnaps() {
    var Demo = window.SectorEdgeDemo;
    if (!Demo || !('ResizeObserver' in window)) return;
    $$('.se-snap').forEach(function (box) {
      var key = box.getAttribute('data-snap').split('-'), made = 0, inner = null;
      new ResizeObserver(function () {
        var w = box.clientWidth, h = box.clientHeight;
        if (!w) return;
        var W = window.innerWidth <= 560 ? 390 : 1080;
        if (W !== made) {
          made = W; box.innerHTML = '';
          inner = document.createElement('div'); inner.className = 'se-snap__in';
          box.appendChild(inner);
          Demo.create(inner, { still: true, stage: key[0], menu: key[1] === 'menu' && W > 800, layer: key[1] === 'menu' && W <= 800 ? 'mobile' : null });
        }
        inner.style.width = W + 'px'; inner.style.height = (h / w * W) + 'px';
        inner.style.transform = 'scale(' + (w / W) + ')';
      }).observe(box);
    });
  }

  function init() {
    initLife();
    initSnaps();
    initClones();
    initShow();
    initSegs();
    initWalk();   // needs the segmented controls
    initOrig();
    initJourney();
    initExplore();
    initBrand();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
