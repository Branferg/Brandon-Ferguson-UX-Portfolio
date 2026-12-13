/* =========================================================
   ASK RAMSEY — story interactions (v5).
   Reveals, count-ups and the lightbox come from ask-ramsey.js;
   progress, chapter rail, tabs and [data-cs-once] from
   case-shell.js; the product itself from ask-ramsey-demo.js.
   This file adds the later-stage revenue line, the problem
   constellation, the notes in 04, the three prototype stages
   (hero, 03, 05) and the impact bubble field.
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var C = window.AR_CONFIG || {};
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function restart(node, cls) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); }
  function onView(node, fn, threshold) {
    if (!node) return;
    if (!hasIO) { fn(); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { fn(); io.disconnect(); } });
    }, { threshold: threshold || 0.35 });
    io.observe(node);
  }

  /* ---------- Config: later-stage revenue ---------- */
  function initConfig() {
    var rev = $('arsRev');
    if (rev && C.showRevenue && C.revenue) {
      rev.children[0].textContent = C.revenue.value;
      rev.children[1].textContent = C.revenue.label;
      rev.hidden = false;
    }
  }

  /* ---------- Problem constellation ---------- */
  function initConstellation() {
    var con = $('arsCon'), g = $('arsConLines'), say = $('arsConSay');
    if (!con) return;
    var nodes = [].slice.call(con.querySelectorAll('.ars-src'));
    var NS = 'http://www.w3.org/2000/svg';
    var lines = [];
    // Viewbox is 100 × 70; node --x/--y are percentages of the box.
    nodes.forEach(function (n, i) {
      var x = parseFloat(n.style.getPropertyValue('--x')), y = parseFloat(n.style.getPropertyValue('--y')) * 0.7;
      var p = document.createElementNS(NS, 'path');
      var cx = 50 + (x - 50) * 0.35 + (i % 2 ? 6 : -6), cy = 35 + (y - 35) * 0.35;
      p.setAttribute('d', 'M50 35 Q' + cx + ' ' + cy + ' ' + x + ' ' + y);
      p.setAttribute('class', 'ars-con__ln');
      p.style.setProperty('--i', i);
      g.appendChild(p);
      lines.push(p);
    });
    // The tangle: sources pointing at each other, the way one search leads to the next.
    [[0, 2], [1, 3], [2, 4], [3, 5], [5, 0], [4, 6], [6, 1]].forEach(function (pair, k) {
      var a = nodes[pair[0]], b = nodes[pair[1]];
      var ax = parseFloat(a.style.getPropertyValue('--x')), ay = parseFloat(a.style.getPropertyValue('--y')) * 0.7;
      var bx = parseFloat(b.style.getPropertyValue('--x')), by = parseFloat(b.style.getPropertyValue('--y')) * 0.7;
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', 'M' + ax + ' ' + ay + ' Q' + (100 - (ax + bx) / 2) + ' ' + (70 - (ay + by) / 2) + ' ' + bx + ' ' + by);
      p.setAttribute('class', 'ars-con__ln ars-con__ln--x');
      p.style.setProperty('--i', 7 + k);
      g.appendChild(p);
    });
    var active = -1;
    nodes.forEach(function (n, i) {
      n.addEventListener('click', function () {
        active = active === i ? -1 : i;
        nodes.forEach(function (m, j) { m.setAttribute('aria-pressed', j === active ? 'true' : 'false'); });
        lines.forEach(function (l, j) { l.classList.toggle('is-on', j === active); });
        con.classList.toggle('has-active', active !== -1);
        say.textContent = active === -1 ? 'Select a place people looked to see what got in the way.' : n.querySelector('b').textContent + ': ' + n.getAttribute('data-b');
        restart(say, 'is-anim');
      });
    });
  }

  /* ---------- Opportunity: pause the waveform off screen ---------- */
  function initAir() {
    var air = $('arsAir');
    if (!air || !hasIO) return;
    new IntersectionObserver(function (es) {
      es.forEach(function (en) { air.classList.toggle('is-paused', !en.isIntersecting); });
    }).observe(air);
  }

  /* ---------- Hero: the working prototype + three beats ---------- */
  function press(list, attr, val, state) {
    list.forEach(function (b) {
      var on = b.getAttribute(attr) === val;
      if (state === 'aria-current') { if (on) b.setAttribute(state, 'step'); else b.removeAttribute(state); }
      else b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function all(root, q) { return [].slice.call(root.querySelectorAll(q)); }
  function initHero(D) {
    var root = $('arHero');
    if (!root) return;
    var beats = all(root, '[data-beat]');
    var MAP = { home: 'start', gather: 'gather', answer: 'continue' };
    var d = D.create($('arHeroScr'), { on: function (t) { if (MAP[t]) press(beats, 'data-beat', MAP[t], 'aria-current'); } });
    beats.forEach(function (b) { b.addEventListener('click', function () { d.auto = 0; d.show(b.getAttribute('data-beat')); }); });
    $('arHeroPlay').addEventListener('click', function () { d.play(); $('arHeroPlay').querySelector('span').textContent = 'Play it again'; });
    $('arHeroReset').addEventListener('click', function () { d.auto = 0; d.home(); });
  }

  /* ---------- 03: the first experience, in three steps ---------- */
  function initFirst(D) {
    var root = $('arFirst');
    if (!root) return;
    var steps = all(root, '[data-step]');
    function mark(n) { press(steps, 'data-step', String(Math.min(n, 3)), 'aria-current'); }
    var d = D.create($('arFirstScr'), { early: true, on: function (t, x) {
      if (t === 'home') mark(1);
      if (t === 'ask') mark(x.n + 1);
    } });
    steps.forEach(function (b) { b.addEventListener('click', function () { var n = +b.getAttribute('data-step'); d.step(n); mark(n); }); });
    onView($('arFirstScr'), function () { if (!d.n && d.v === 'home' && !d.ta.value) d.step(1); }, 0.5);
  }

  /* ---------- 05: three iterations, one phone ---------- */
  var CAPS = {
    blank: 'Nothing but an open question.',
    start: 'Pick a topic to see its questions.',
    turns: 'Each detail takes its own exchange.',
    gather: 'The same details, together. Go ahead and answer.',
    'continue': 'Pick a follow-up to keep going.'
  };
  function initIterate(D) {
    var root = $('arIt');
    if (!root) return;
    var now = ['start', 'gather', 'continue'], i = 0, n = 0, fill = $('arItFill');
    function count(v) { n = v; $('arItN').textContent = v; $('arItL').textContent = (v === 1 ? 'message' : 'messages') + ' sent by the customer'; }
    var d = D.create($('arItScr'), { on: function (t) {
      if (t === 'cmp' || t === 'home') count(0);
      if (t === 'sent' || t === 'shared') count(n + 1);
      if (t === 'gather') fill.disabled = false;
      if (t === 'shared' || t === 'cmp' || t === 'home') fill.disabled = true;
    } });
    function run() {
      var st = now[i];
      $('arItCap').textContent = CAPS[st];
      root.setAttribute('data-n', i);
      d.auto = 0;
      if (i === 1) { fill.hidden = st === 'turns'; d.compare(st); } else d.show(st);
    }
    root.addEventListener('cs:tab', function (e) { if (e.detail.index !== i) { i = e.detail.index; run(); } });
    [['data-start', 0], ['data-cmp', 1]].forEach(function (p) {
      var btns = all(root, '[' + p[0] + ']');
      btns.forEach(function (b, k) {
        b.addEventListener('click', function () {
          now[p[1]] = b.getAttribute(p[0]); press(btns, p[0], now[p[1]]);
          b.parentNode.setAttribute('data-i', k); run();
        });
      });
    });
    $('arItAgain').addEventListener('click', run);
    fill.addEventListener('click', function () { d.fill(); });
    $('arItCap').textContent = CAPS.start;
  }

  /* ---------- 04: notes on the fictional conversation ---------- */
  function initReview() {
    var r = $('arRev');
    if (r) r.addEventListener('cs:tab', function (e) { r.setAttribute('data-n', e.detail.index); });
  }

  /* ---------- Impact: 300 bubbles ≈ 3,000 conversations ---------- */
  function initField() {
    var f = $('arsField');
    if (!f) return;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 300; i++) {
      var b = document.createElement('i');
      b.style.setProperty('--d', Math.round(Math.random() * 900 + (i / 300) * 500) + 'ms');
      frag.appendChild(b);
    }
    f.appendChild(frag);
    if (reduce || !hasIO) return;
    f.classList.add('is-pre');
    onView(f, function () { f.classList.add('is-go'); f.classList.remove('is-pre'); }, 0.3);
  }

  function init() {
    initConfig();
    initConstellation();
    initAir();
    initReview();
    if (window.AskRamseyDemo) { initHero(window.AskRamseyDemo); initFirst(window.AskRamseyDemo); initIterate(window.AskRamseyDemo); }
    initField();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
