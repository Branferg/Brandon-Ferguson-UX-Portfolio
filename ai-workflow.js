/* =========================================================
   HOW I WORK WITH AI — stage tabs
   Tabs follow the WAI-ARIA pattern (arrow keys, Home/End,
   automatic activation). Panels crossfade in CSS.
   ========================================================= */
(function () {
  'use strict';

  var root = document.getElementById('ai-workflow');
  if (!root) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tabs = [].slice.call(root.querySelectorAll('[role="tab"]'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
  var tablist = root.querySelector('[role="tablist"]');
  var progressN = root.querySelector('.aiw__progress-n');
  var replay = root.querySelector('.aiw__replay');

  var current = 0;
  var started = false;
  var runTimer = null;
  var resetTimers = [];

  root.classList.add('aiw--ready');
  if (reduce && replay) replay.hidden = true; // demos sit in their end state

  /* ---------- Play / reset a stage's demo ---------- */
  function run(i) {
    var panel = panels[i];
    clearTimeout(runTimer);
    if (reduce) { panel.classList.add('is-run'); return; }
    panel.classList.remove('is-run');
    void panel.offsetWidth; // commit the reset before replaying
    runTimer = setTimeout(function () { panel.classList.add('is-run'); }, 380);
  }

  if (!reduce) panels.forEach(function (p) { p.classList.remove('is-run'); });

  /* ---------- Tabs ---------- */
  function select(i, focus) {
    if (i === current && !focus) return;
    tabs.forEach(function (tab, j) {
      var on = i === j;
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
      panels[j].classList.toggle('is-active', on);
      clearTimeout(resetTimers[j]);
      // Reset a stage only once it has faded out, so it never visibly snaps back.
      if (!on && !reduce) {
        resetTimers[j] = setTimeout(function () { panels[j].classList.remove('is-run'); }, 400);
      }
    });
    current = i;
    if (progressN) progressN.textContent = '0' + (i + 1);
    root.style.setProperty('--aiw-step', i + 1);
    if (started || reduce) run(i);
    if (focus) tabs[i].focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { started = true; select(i); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % tabs.length;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = tabs.length - 1;
      if (next !== null) { e.preventDefault(); started = true; select(next, true); }
    });
  });

  if (replay) replay.addEventListener('click', function () { started = true; run(current); });

  // The list is vertical beside the demo, a horizontal segmented control on small screens.
  var narrow = window.matchMedia('(max-width: 900px)');
  function setOrientation() { tablist.setAttribute('aria-orientation', narrow.matches ? 'horizontal' : 'vertical'); }
  setOrientation();
  if (narrow.addEventListener) narrow.addEventListener('change', setOrientation);

  /* ---------- Reveal + first play when scrolled into view ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('aiw-js');
    new IntersectionObserver(function (entries, io) {
      if (!entries[0].isIntersecting) return;
      root.classList.add('is-in');
      io.disconnect();
    }, { rootMargin: '0px 0px -12% 0px' }).observe(root);

    var journey = root.querySelector('.aiw__journey');
    new IntersectionObserver(function (entries, io) {
      if (!entries[0].isIntersecting) return;
      if (!started) { started = true; run(current); }
      io.disconnect();
    }, { rootMargin: '0px 0px -40% 0px' }).observe(journey); // top crosses 60% of the viewport
  } else {
    started = true;
    panels.forEach(function (p) { p.classList.add('is-run'); });
  }
})();
