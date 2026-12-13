/* =========================================================
   ASK RAMSEY — case study interactions
   Metric count-ups, the artifact lightbox, and the collaboration hub.
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Metric count-ups ---------- */
  function initCounts() {
    var els = [].slice.call(document.querySelectorAll('[data-count]'));
    if (!els.length) return;

    function format(el, n) {
      var s = String(n);
      if (el.dataset.comma) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return (el.dataset.prefix || '') + s + (el.dataset.suffix || '');
    }

    function run(el) {
      var target = parseFloat(el.dataset.count);
      if (reduceMotion) { el.textContent = format(el, target); return; }
      var dur = 1400, start = null;
      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = format(el, Math.round(target * eased));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window)) { els.forEach(run); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { run(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* =========================================================
     Artifact lightbox
     Deep-layer artifacts (journey map, product screens) are dense.
     Enlarging them is the last step of the disclosure ladder.
     ========================================================= */
  function initLightbox() {
    var box   = document.getElementById('arBox');
    var img   = document.getElementById('arBoxImg');
    var close = document.getElementById('arBoxClose');
    if (!box || !img) return;

    var lastFocus = null;

    function open(src, alt) {
      lastFocus = document.activeElement;
      img.src = src;
      img.alt = alt || '';
      box.hidden = false;
      document.body.style.overflow = 'hidden';
      if (close) close.focus();
    }

    function shut() {
      box.hidden = true;
      img.src = '';
      document.body.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    document.querySelectorAll('.ar-fig--zoom img').forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        open(thumb.currentSrc || thumb.src, thumb.alt);
      });
    });

    if (close) close.addEventListener('click', shut);
    box.addEventListener('click', function (e) {
      if (e.target === box || e.target === img) shut();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !box.hidden) shut();
    });
  }

  /* =========================================================
     Scroll reveal
     Fade + rise elements into view once, then leave them. Additive
     only (unobserve after triggering) so a resized <details> can
     never cause already-revealed content to disappear again.
     ========================================================= */
  function initReveal() {
    var els = [].slice.call(document.querySelectorAll('.reveal'));
    if (!els.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      return; // elements are already visible by default; nothing to do
    }

    // Only now — with JS confirmed running and about to drive it — do
    // elements actually get hidden pending reveal.
    document.documentElement.classList.add('js-reveal');

    var parents = [];
    els.forEach(function (el) {
      var p = el.parentElement;
      var idx = parents.indexOf(p);
      if (idx === -1) { parents.push(p); idx = parents.length - 1; }
      var siblingIndex = Array.prototype.indexOf.call(p.children, el);
      el.style.setProperty('--reveal-delay', Math.min(siblingIndex * 60, 240) + 'ms');
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

    els.forEach(function (el) { io.observe(el); });
  }

  /* =========================================================
     PROCESS FLOW
     Slow walk: Understand → Experiment → Learn → Decide → one
     outcome (rotating) → loop back. Runs only while on screen;
     hovering or focusing a stage/outcome takes over until the
     pointer leaves. Under reduced motion everything stays lit.
     ========================================================= */
  function initFlow() {
    var flow = document.getElementById('arFlow');
    if (!flow) return;
    var stages = [].slice.call(flow.querySelectorAll('.ar-flow__stage'));
    var outs = [].slice.call(flow.querySelectorAll('.ar-flow__out'));
    if (reduceMotion) return;

    var STEP = 2000;
    var tick = 0, outcome = 0, timer = null, visible = false, held = false;

    function light(stageIdx, outIdx, looping) {
      stages.forEach(function (el, i) { el.classList.toggle('is-on', i === stageIdx); });
      outs.forEach(function (el, i) { el.classList.toggle('is-on', i === outIdx); });
      flow.classList.toggle('is-looping', !!looping);
    }

    // 0-3 stages, 4 = outcome, 5 = loop back
    function advance() {
      if (tick < 4) light(tick, -1, false);
      else if (tick === 4) light(3, outcome, false);
      else { light(-1, outcome, true); outcome = (outcome + 1) % outs.length; }
      tick = (tick + 1) % 6;
    }
    function start() {
      if (timer || held || !visible) return;
      advance();
      timer = setInterval(advance, STEP);
    }
    function stop() { clearInterval(timer); timer = null; }

    stages.forEach(function (el, i) {
      function take() { held = true; stop(); light(i, -1, false); tick = i; }
      el.addEventListener('mouseenter', take);
      el.addEventListener('focus', take);
    });
    outs.forEach(function (el, i) {
      function take() { held = true; stop(); light(3, i, false); tick = 5; outcome = i; }
      el.addEventListener('mouseenter', take);
      el.addEventListener('focus', take);
    });
    function release() { held = false; stop(); start(); }
    flow.addEventListener('mouseleave', release);
    flow.addEventListener('focusout', function (e) {
      if (!flow.contains(e.relatedTarget)) release();
    });

    if (!('IntersectionObserver' in window)) { visible = true; start(); return; }
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) start(); else stop();
    }, { threshold: 0.35 }).observe(flow);
  }

  /* =========================================================
     Before vs. With Ask Ramsey journey
     The toggle (or any step in the quieter row) brings a journey
     into focus. Steps open one at a time per journey, each to its
     need / opportunity / evidence panel.
     ========================================================= */
  function initJourney() {
    var root = document.getElementById('arxJourney');
    if (!root) return;
    var btns = [].slice.call(root.querySelectorAll('.arx-j__seg [data-view]'));
    var rows = [].slice.call(root.querySelectorAll('.arx-j__row'));

    function setView(view) {
      root.classList.toggle('is-with', view === 'with');
      btns.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-view') === view ? 'true' : 'false');
      });
      rows.forEach(function (row) {
        var on = row.getAttribute('data-row') === view;
        if (on === row.classList.contains('is-focus')) return;
        row.classList.toggle('is-focus', on);
        row.classList.remove('is-anim');
        if (on && !reduceMotion) {
          void row.offsetWidth; // restart the play-in
          row.classList.add('is-anim');
        }
      });
    }

    btns.forEach(function (b) {
      b.addEventListener('click', function () { setView(b.getAttribute('data-view')); });
    });

    rows.forEach(function (row) {
      var nodes = [].slice.call(row.querySelectorAll('.arx-j__node'));
      nodes.forEach(function (node) {
        node.addEventListener('click', function () {
          setView(row.getAttribute('data-row'));
          var open = node.getAttribute('aria-expanded') !== 'true';
          nodes.forEach(function (n) {
            var on = open && n === node;
            var panel = document.getElementById(n.getAttribute('aria-controls'));
            n.setAttribute('aria-expanded', on ? 'true' : 'false');
            panel.hidden = !on;
            panel.classList.toggle('is-open', on);
          });
        });
      });
    });
  }

  /* =========================================================
     Pick-one groups ([data-arx-select]): the design layers beside
     the chat, and the collaboration steps. One item is always open,
     so the content reads without interaction. A layer's
     data-target lights the matching [data-part] in its group.
     ========================================================= */
  function initSelect() {
    [].slice.call(document.querySelectorAll('[data-arx-select]')).forEach(function (group) {
      var items = [].slice.call(group.querySelectorAll('[data-arx-item]'));
      var parts = [].slice.call(group.querySelectorAll('[data-part]'));

      function pick(item, animate) {
        items.forEach(function (b) {
          var on = b === item;
          var panel = document.getElementById(b.getAttribute('aria-controls'));
          b.setAttribute('aria-expanded', on ? 'true' : 'false');
          if (!panel) return;
          panel.hidden = !on;
          panel.classList.toggle('is-open', on && animate && !reduceMotion);
        });
        var target = item.getAttribute('data-target');
        parts.forEach(function (el) {
          el.classList.toggle('is-lit', !!target && el.getAttribute('data-part').split(' ').indexOf(target) > -1);
        });
      }

      items.forEach(function (b) {
        b.addEventListener('click', function () { pick(b, true); });
      });
      var start = items.filter(function (b) { return b.getAttribute('aria-expanded') === 'true'; })[0] || items[0];
      if (start) pick(start, false);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initSelect();
    initCounts();
    initLightbox();
    initReveal();
    initFlow();
    initJourney();
  });
})();
