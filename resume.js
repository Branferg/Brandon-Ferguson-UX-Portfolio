/* Resume section: scroll-filled timeline, metric highlights, download feedback. */
(function () {
  var root = document.getElementById('resume');
  if (!root) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Download: confirm, then reset ---------- */
  var btn = document.getElementById('rzDownload');
  var status = document.getElementById('rzStatus');
  var sheet = root.querySelector('.rz-sheet');
  var timer;
  btn.addEventListener('click', function () {
    btn.classList.add('is-done');
    status.textContent = 'Resume download started';
    sheet.classList.remove('is-sent');
    void sheet.offsetWidth;
    sheet.classList.add('is-sent');
    clearTimeout(timer);
    timer = setTimeout(function () {
      btn.classList.remove('is-done');
      status.textContent = '';
    }, 2600);
  });

  if (reduce || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('rz-js');

  /* ---------- Metrics: one highlighter stroke, once ---------- */
  root.querySelectorAll('.rz-job li').forEach(function (li) {
    li.querySelectorAll('mark').forEach(function (m, i) { m.style.setProperty('--m', i); });
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-on');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -18% 0px' });
  root.querySelectorAll('mark').forEach(function (m) { io.observe(m); });

  /* ---------- Timeline: fills to the reading line ---------- */
  var list = root.querySelector('.rz__track');
  var jobs = [].slice.call(root.querySelectorAll('.rz-job'));
  var ticking = false;
  function draw() {
    ticking = false;
    var line = window.innerHeight * 0.6;
    var r = list.getBoundingClientRect();
    var p = Math.max(0, Math.min(1, (line - r.top - 10) / (r.height - 10)));
    list.style.setProperty('--rz-p', p.toFixed(4));
    jobs.forEach(function (j) { j.classList.toggle('is-on', j.getBoundingClientRect().top + 14 <= line); });
  }
  function ask() { if (!ticking) { ticking = true; requestAnimationFrame(draw); } }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  draw();
})();
