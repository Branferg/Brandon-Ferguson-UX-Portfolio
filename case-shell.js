/* =========================================================
   CASE STUDY SHELL — shared behaviour for every case study.
     · reads the page accent (--mint on .ar) for chrome outside it
     · reading progress bar
     · chapter rail, built from the hero + each .ar-sec[id]
       (label: data-rail, else the .ar-num text)
     · WAI-ARIA tabs for any [data-cs-tabs] root (one panel per tab,
       or one shared panel that page JS fills via the cs:tab event)
         data-cs-tone → copies the tab's data-tone onto the root
         data-cs-flip → toggles .is-after (ci-seg thumb) on the root
     · [data-cs-once] roots get .is-on the first time they're in view
   All optional: without JS every page reads complete.
   ========================================================= */
(function () {
  'use strict';

  var hasIO = 'IntersectionObserver' in window;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function accent() {
    var ar = document.querySelector('.ar');
    if (!ar) return;
    var c = getComputedStyle(ar).getPropertyValue('--mint').trim();
    if (c) document.body.style.setProperty('--cs-acc', c);
  }

  function initProgress() {
    var wrap = document.createElement('div');
    wrap.className = 'cs-progress';
    wrap.setAttribute('aria-hidden', 'true');
    var bar = document.createElement('i');
    wrap.appendChild(bar);
    document.body.insertBefore(wrap, document.body.firstChild);
    var ticking = false;
    function update() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(Math.max(window.scrollY / h, 0), 1) : 0;
      bar.style.setProperty('--p', p.toFixed(4));
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  function initRail() {
    var main = document.querySelector('main.ar');
    if (!main) return;
    var hero = main.querySelector('.ar-hero[id]');
    var secs = [].slice.call(main.querySelectorAll('.ar-sec[id]'));
    var targets = (hero ? [hero] : []).concat(secs);
    if (targets.length < 3) return;

    var nav = document.createElement('nav');
    nav.className = 'cs-rail';
    nav.setAttribute('aria-label', 'Case study chapters');
    var ol = document.createElement('ol');
    var links = [];

    targets.forEach(function (el, idx) {
      var num = el.querySelector('.ar-num i');
      var n = num ? num.textContent.trim() : (idx === 0 ? '00' : String(idx).padStart(2, '0'));
      var label = el.getAttribute('data-rail');
      if (!label) {
        var numEl = el.querySelector('.ar-num');
        label = numEl ? numEl.textContent.replace(num ? num.textContent : '', '').trim() : 'Overview';
      }
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + el.id;
      a.innerHTML = '<i></i><span></span>';
      a.querySelector('i').appendChild(document.createTextNode(n));
      a.querySelector('span').textContent = label;
      li.appendChild(a);
      ol.appendChild(li);
      links.push({ a: a, el: el });
    });
    nav.appendChild(ol);
    document.body.insertBefore(nav, main);

    if (!hasIO) return;
    function setActive(el) {
      links.forEach(function (l) {
        var on = l.el === el;
        l.a.classList.toggle('is-active', on);
        if (on) l.a.setAttribute('aria-current', 'location'); else l.a.removeAttribute('aria-current');
      });
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) setActive(e.target); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  }

  function initTabs() {
    [].slice.call(document.querySelectorAll('[data-cs-tabs]')).forEach(function (root) {
      var tabs = [].slice.call(root.querySelectorAll('[role="tab"]'));
      var bumpTimer = null;
      // Several tabs may drive one shared panel (content swapped by page JS).
      var shared = tabs.length > 1 && tabs.every(function (t) { return t.getAttribute('aria-controls') === tabs[0].getAttribute('aria-controls'); });

      function select(i, focus) {
        tabs.forEach(function (tab, j) {
          var on = i === j;
          var panel = document.getElementById(tab.getAttribute('aria-controls'));
          tab.setAttribute('aria-selected', on ? 'true' : 'false');
          tab.tabIndex = on ? 0 : -1;
          if (!panel || (shared && !on)) return;
          if (shared) { panel.setAttribute('aria-labelledby', tab.id); return; }
          panel.hidden = !on;
          panel.classList.remove('is-anim');
          if (on) { void panel.offsetWidth; panel.classList.add('is-anim'); }
        });
        if (root.hasAttribute('data-cs-tone')) {
          root.setAttribute('data-tone', tabs[i].getAttribute('data-tone') || i);
          root.classList.remove('is-bump');
          void root.offsetWidth;
          root.classList.add('is-bump');
          clearTimeout(bumpTimer);
          bumpTimer = setTimeout(function () { root.classList.remove('is-bump'); }, 500);
        }
        if (root.hasAttribute('data-cs-flip')) root.classList.toggle('is-after', i === 1);
        if (focus) {
          tabs[i].focus();
          if (tabs[i].scrollIntoView) tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
        root.dispatchEvent(new CustomEvent('cs:tab', { detail: { index: i } }));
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
    });
  }

  function initOnce() {
    var els = [].slice.call(document.querySelectorAll('[data-cs-once]'));
    if (!els.length) return;
    if (reduceMotion || !hasIO) { els.forEach(function (el) { el.classList.add('is-on'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-on'); io.unobserve(e.target); }
      });
    }, { threshold: 0.35 });
    els.forEach(function (el) { io.observe(el); });
  }

  function init() {
    if (!document.body.classList.contains('cs')) return;
    accent();
    initProgress();
    initRail();
    initTabs();
    initOnce();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
