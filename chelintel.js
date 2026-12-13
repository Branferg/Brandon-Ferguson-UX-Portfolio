/* =========================================================
   CHEL INTEL — case study interactions
   Flow comparison tabs, challenge accordion, and the scroll-
   linked phone in the solution section. Reveals and the
   screenshot lightbox come from ask-ramsey.js.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Before / With Chel Intel tabs (WAI-ARIA tabs) ---------- */
  function initFlow() {
    var flow = document.getElementById('ciFlow');
    if (!flow) return;
    var tabs = [].slice.call(flow.querySelectorAll('[role="tab"]'));

    function select(i, focus) {
      tabs.forEach(function (tab, j) {
        var on = i === j;
        var panel = document.getElementById(tab.getAttribute('aria-controls'));
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        panel.hidden = !on;
        panel.classList.remove('is-anim');
        if (on) {
          void panel.offsetWidth; // restart the entrance animation
          panel.classList.add('is-anim');
        }
      });
      flow.classList.toggle('is-after', i === 1);
      if (focus) tabs[i].focus();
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
  }

  /* ---------- Challenge accordion (independent sections) ---------- */
  function initAccordion() {
    [].slice.call(document.querySelectorAll('.ci-acc__btn')).forEach(function (btn) {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        panel.hidden = !open;
        panel.classList.toggle('is-open', open);
      });
    });
  }

  /* ---------- Solution: phone follows the step in view (desktop) ---------- */
  function initStory() {
    var story = document.getElementById('ciStory');
    if (!story || !('IntersectionObserver' in window)) return;
    var steps = [].slice.call(story.querySelectorAll('.ci-story__step'));
    var shots = [].slice.call(story.querySelectorAll('.ci-phone__screen--stack > *'));
    var dots = [].slice.call(story.querySelectorAll('.ci-story__dots li'));

    function setActive(i) {
      [steps, shots, dots].forEach(function (set) {
        set.forEach(function (el, j) { el.classList.toggle('is-active', i === j); });
      });
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) setActive(+e.target.getAttribute('data-step'));
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { io.observe(s); });
  }

  function init() {
    initFlow();
    initAccordion();
    initStory();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
