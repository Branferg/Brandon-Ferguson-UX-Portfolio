/* =========================================================
   VISITOR COUNTS (GoatCounter: no cookies, no personal data).

   CODE  the first part of your GoatCounter address. For
         https://example.goatcounter.com it is 'example'.
         Empty means nothing loads and nothing is counted.

   Leave yourself out: open the site once with ?me=1 in each
   browser you use. ?me=0 counts that browser again.
   Local previews are never counted.
   ========================================================= */
(function () {
  var CODE = 'brandonferguson';

  var me = /[?&]me=([01])(?:&|$)/.exec(location.search);
  if (me) {
    var off = me[1] === '1', saved = true;
    try {
      if (off) localStorage.setItem('skipgc', 't'); else localStorage.removeItem('skipgc');
    } catch (e) { saved = false; }
    var toast = document.getElementById('toast');
    if (toast) {
      toast.textContent = !saved ? 'This browser blocked the setting' : off ? 'Your visits won’t be counted in this browser' : 'Visits from this browser are counted';
      toast.classList.add('is-visible');
      setTimeout(function () { toast.classList.remove('is-visible'); }, 5000);
    }
  }
  if (!CODE) return;

  /* /ask-ramsey and /ask-ramsey.html are the same page */
  var page = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/';
  window.goatcounter = { path: page };
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', 'https://' + CODE + '.goatcounter.com/count');
  document.body.appendChild(s);

  function event(name, title) {
    if (window.goatcounter.count) window.goatcounter.count({ path: name, title: title + ' (from ' + page + ')', event: true });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('a, button');
    if (!t) return;
    var href = t.getAttribute('href') || '';
    if (/Resume\.pdf$/.test(href)) event('resume-open', 'Resume opened or downloaded');
    else if (/linkedin\.com/.test(href)) event('linkedin-click', 'LinkedIn clicked');
    else if (/^copyEmail/.test(t.id)) event('email-copy', 'Email copied');
  });
})();
