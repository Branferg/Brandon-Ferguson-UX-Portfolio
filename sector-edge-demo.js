/* =========================================================
   SECTOR EDGE PROTOTYPE — interactive product demo
   Four connected screens: homepage, sector rankings, signup,
   member dashboard. Used by the walkthrough in
   true-market-insiders.html, full screen, and (as still frames)
   by the before/after section.

     SectorEdgeDemo.create(host, options) → controller

   · Renders inside a Shadow DOM, so portfolio CSS and product CSS
     never touch. Styles live in sector-edge-demo.css.
   · All numbers come from sector-edge-data.js.
   · Nothing leaves the page: no requests, no storage, no accounts.
     The signup fields are never read beyond a format check, have no
     name attributes, and are emptied on submit.
   ========================================================= */
(function () {
  'use strict';

  var D = window.SectorEdgeData;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CSS_URL = (function () {
    var s = document.currentScript && document.currentScript.getAttribute('data-css');
    return s || 'sector-edge-demo.css';
  })();
  var uid = 0;

  /* ---------------------------------------------------------
     Small helpers
     --------------------------------------------------------- */
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function cls() { return [].filter.call(arguments, Boolean).join(' '); }
  function places(n) { n = Math.abs(n); return n + (n === 1 ? ' place' : ' places'); }
  function signed(n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n); }
  function num(n) { return n.toLocaleString('en-US'); }

  var ICONS = {
    chev: '<path d="m6 9 6 6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', check: '<path d="M20 6 9 17l-5-5"/>', plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    up: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>', down: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>', pause: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
    menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>', search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M10.7 5.1A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.2"/><path d="M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="m2 2 20 20"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    overview: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
    research: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="m19 9-5 5-4-4-3 3"/>',
    library: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    rank: '<path d="M3 5h18"/><path d="M3 12h12"/><path d="M3 19h7"/>', spike: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    trend: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    breadth: '<path d="M4 20v-5"/><path d="M9 20V10"/><path d="M14 20V4"/><path d="M19 20v-8"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    sliders: '<path d="M21 4h-7"/><path d="M10 4H3"/><path d="M21 12h-9"/><path d="M8 12H3"/><path d="M21 20h-5"/><path d="M12 20H3"/><path d="M14 2v4"/><path d="M8 10v4"/><path d="M16 18v4"/>',
    compare: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M12 3v18"/>', chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    folder: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    calc: '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M8 6h8"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>', cap: '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>', filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5L22 3z"/>'
  };
  function Icon(n, c) { return '<svg class="' + cls('i', c) + '" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + '</svg>'; }

  // The approved logo, read from the page's own sprite.
  function Logo() {
    function part(id, fill) {
      var p = document.getElementById(id);
      return p ? '<path fill-rule="evenodd" clip-rule="evenodd" fill="' + fill + '" d="' + p.getAttribute('d') + '"/>' : '';
    }
    return '<svg class="logo" viewBox="0 0 168 32" role="img" aria-label="Sector Edge">' + part('seP-sector', 'currentColor') + part('seP-edge', '#0290FC') + part('seP-mark', 'currentColor') + '</svg>';
  }

  /* ---------------------------------------------------------
     Proposed information architecture (by intent, not by brand)
     --------------------------------------------------------- */
  var TOOLS = [
    { k: 'Discover', items: [
      { id: 'rankings', icon: 'rank', name: 'Sector rankings', d: 'See which sectors lead' },
      { id: 'overview', icon: 'overview', name: 'Market overview', d: 'Today at a glance' },
      { id: 'breadth', icon: 'breadth', name: 'Market breadth', d: 'See how widely strength is shared' },
      { id: 'x-compare', icon: 'compare', name: 'Compare sectors', d: 'Put two side by side', more: 1 }
    ] },
    { k: 'Research', items: [
      { id: 'trends', icon: 'trend', name: 'Trend tracker', d: 'Find what’s building or fading' },
      { id: 'spikes', icon: 'spike', name: 'Spike scanner', d: 'Spot unusual activity' },
      { id: 'library', icon: 'library', name: 'Research library', d: 'Short, practical reads' },
      { id: 'x-options', icon: 'filter', name: 'Options screener', d: 'Narrow by risk and date', more: 1 },
      { id: 'x-courses', icon: 'cap', name: 'Courses', d: 'Learn at your own pace', more: 1 }
    ] },
    { k: 'Monitor', items: [
      { id: 'watchlist', icon: 'star', name: 'Watchlist', d: 'Follow the sectors you pick' },
      { id: 'alerts', icon: 'bell', name: 'Alerts', d: 'Know when something moves' },
      { id: 'x-portfolio', icon: 'folder', name: 'Portfolio tools', d: 'Review what you hold' },
      { id: 'x-size', icon: 'calc', name: 'Position calculator', d: 'Work out a position size', more: 1 },
      { id: 'x-check', icon: 'flag', name: 'Price checkpoints', d: 'Set levels to review', more: 1 }
    ] }
  ];
  var TOOL_COUNT = TOOLS.reduce(function (n, g) { return n + g.items.length; }, 0);

  /* ---------------------------------------------------------
     Design decisions shown in "Explore my decisions"
     at: data-n hook in the interface
     --------------------------------------------------------- */
  var NOTES = {
    discover: [
      { at: 'hero', t: 'Say what it does first', f: 'Understanding the product could take a lot of reading, watching and investigating.', d: 'One sentence about the outcome, before any product name.', b: 'Cognitive fluency. Plain words take less effort to process, so the value lands sooner.', o: 'People can tell within seconds whether this is for them.' },
      { at: 'preview', t: 'Show the product, not a promise', f: 'Visitors saw few product previews before being asked to commit.', d: 'A working piece of the rankings sits in the hero, marked as sample data.', b: 'Information scent. A real preview signals what’s behind the click.', o: 'People judge the tool by using it.' },
      { at: 'tools', t: 'Organize by goal', f: 'The menu listed services by brand name, so people had to know the names to choose.', d: 'Tools are grouped under Discover, Research and Monitor, each with a short description.', b: 'Recognition over recall. People pick the job they came to do.', o: 'Less searching before starting.' },
      { at: 'cta', t: 'Make the first step small', f: 'Learning more could mean a webinar or a call with sales.', d: 'The main action opens the sample. The overview is optional, and no account is needed.', b: 'Reduced perceived effort. A small first step is easier to take.', o: 'More people reach the product itself.' }
    ],
    explore: [
      { at: 'table', t: 'Let people try the real thing', f: 'It was hard to know if a research tool would be useful before buying access.', d: 'The full ranking is open: sort it, filter it, change the timeframe.', b: 'Experiential learning. Using a tool explains it better than reading about it.', o: 'People decide for themselves whether it’s relevant.' },
      { at: 'insight', t: 'Lead with the takeaway', f: 'Customers were already interpreting a lot of complex financial information.', d: 'The plain-language change comes first. The chart is there to back it up.', b: 'Progressive disclosure. The answer is visible, and the detail is there when wanted.', o: 'The reading makes sense without a glossary.' },
      { at: 'save', t: 'Ask for nothing until it’s useful', f: 'Signing up came before there was a reason to.', d: 'Saving is the first action that needs an account, and the page says so up front.', b: 'Progressive engagement and autonomy. Commitment grows with interest.', o: 'People sign up because they want to keep something.' }
    ],
    save: [
      { at: 'context', t: 'Keep their goal in view', f: 'A generic “register” page breaks the connection to what someone was doing.', d: 'The sector they picked carries into the headline, preview and button.', b: 'Goal continuity. The form reads as the next step, not a detour.', o: 'Signing up feels like finishing the task.' },
      { at: 'form', t: 'Ask for the minimum', f: 'Each extra field adds effort and doubt.', d: 'Two fields, and the cost question is answered above them.', b: 'Reduced uncertainty. People know what happens next and what it costs.', o: 'Fewer reasons to stop.' },
      { at: 'alt', t: 'Keep help optional', f: 'Some details were only available by contacting sales.', d: 'Membership options and a person to talk to are both here. Neither is required.', b: 'User autonomy. Self-directed investors choose how they evaluate.', o: 'People can continue alone or ask for help.' }
    ],
    'return': [
      { at: 'watch', t: 'Start with what they saved', f: 'A new account often opens on an empty page.', d: 'The saved sector is already in the watchlist.', b: 'Perceived value. The account is useful from the first visit.', o: 'People have a reason to come back.' },
      { at: 'nav', px: 1, py: 0.66, t: 'One frame for every tool', f: 'Moving between services meant learning a new layout each time.', d: 'One sidebar, one search and one header, with three tools pinned and the rest a click away.', b: 'Mental models and consistency. The map stays the same.', o: 'More attention goes to research.' },
      { at: 'strength', t: 'Reuse what they already learned', f: 'What people learned in one tool didn’t always carry into the next.', d: 'The same table, timeframes and detail view from the preview. Try Spike scanner or Trend tracker: same controls, new question.', b: 'Transfer of learning. Familiar patterns lower cognitive load.', o: 'A second tool feels familiar on the first visit.' },
      { at: 'custom', t: 'Let people set the depth', f: 'Dense dashboards gave everything equal weight.', d: 'A short default view, with sections people can turn on or off.', b: 'Progressive disclosure. Start simple and add detail when ready.', o: 'The page fits how each person works.' }
    ]
  };

  var STAGES = ['discover', 'explore', 'save', 'return'];
  var PAGE_OF = { discover: 'home', explore: 'rankings', save: 'signup', 'return': 'member' };

  function freshState() {
    return {
      page: 'home', view: 'overview', sector: 'banks', tf: '1M', sort: 'rank', dir: 1, group: '', all: false,
      dashTf: '1M', watch: [], signed: false, read: false, want: 'compare', cmp: ['semiconductors', 'utilities'],
      show: { market: true, strength: true, watch: true, alerts: true, research: true }, alertF: 'all', detail: null
    };
  }

  /* =========================================================
     Controller
     ========================================================= */
  function create(host, opts) {
    opts = opts || {};
    var id = ++uid;
    var still = !!opts.still;
    var S = freshState();
    var root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    root.innerHTML = '<link rel="stylesheet" href="' + CSS_URL + '"><div class="' + cls('sx', still && 'is-still') + '"' + (still ? ' inert' : '') + '><div class="app"></div><div class="layers"></div><div class="notes" aria-hidden="true"></div><div class="toasts" role="status" aria-live="polite"></div></div>';
    var sx = root.querySelector('.sx'), app = root.querySelector('.app'), layers = root.querySelector('.layers');
    var notesEl = root.querySelector('.notes'), toasts = root.querySelector('.toasts');
    sx.style.visibility = 'hidden';
    var link = root.querySelector('link');
    function ready() { sx.style.visibility = ''; placeNotes(); }
    link.addEventListener('load', ready); link.addEventListener('error', ready);

    var $ = function (s) { return root.querySelector(s); };
    var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
    var notesOn = false, noteIdx = 0, charts = {}, layer = null, opener = null, timers = [], busy = false;

    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
    function cur() { return D.get(S.sector); }
    function stage() { return STAGES.filter(function (k) { return PAGE_OF[k] === S.page; })[0]; }

    /* ---------- Shared components ---------- */
    function Sample(t) { return '<span class="sample">' + (t || 'Sample data') + '</span>'; }

    function Move(n, long) {
      if (!n) return '<span class="mv"><span aria-hidden="true">–</span><span class="sr">No change</span></span>';
      return '<span class="' + cls('mv', n > 0 ? 'up' : 'dn') + '">' + Icon(n > 0 ? 'up' : 'down') + '<span class="sr">' + (n > 0 ? 'Up ' : 'Down ') + '</span>' + Math.abs(n) + (long ? ' ' + (Math.abs(n) === 1 ? 'place' : 'places') : '') + '</span>';
    }

    function Spark(pts, up, w, h) {
      w = w || 96; h = h || 28;
      var lo = Math.min.apply(0, pts), hi = Math.max.apply(0, pts), r = hi - lo || 1;
      var d = pts.map(function (v, i) { return (i ? 'L' : 'M') + (i / (pts.length - 1) * w).toFixed(1) + ' ' + (h - 3 - (v - lo) / r * (h - 6)).toFixed(1); }).join('');
      return '<svg class="' + cls('spark', up > 0 ? 'up' : up < 0 ? 'dn' : '') + '" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '"/></svg>';
    }
    function SectorSpark(s, tf, w, h) { return Spark(D.series(s, tf).map(function (p) { return p.v; }), D.scoreChange(s, tf), w, h); }

    function Seg(name, opts2, val, label) {
      return '<div class="seg" role="group" aria-label="' + label + '">' + opts2.map(function (o) {
        var v = o[0] || o, t = o[1] && typeof o !== 'string' ? o[1] : o;
        return '<button type="button" data-act="' + name + '" data-v="' + v + '" data-k="' + name + v + '" aria-pressed="' + (v === val) + '">' + t + '</button>';
      }).join('') + '</div>';
    }
    var TFS = ['1W', '1M', '3M'].map(function (t) { return [t, t]; });

    function Star(s) {
      var on = S.watch.indexOf(s.id) > -1;
      return '<button type="button" class="' + cls('star', on && 'on') + '" data-act="star" data-id="' + s.id + '" data-k="star' + s.id + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove ' : 'Add ') + esc(s.name) + (on ? ' from' : ' to') + ' watchlist">' + Icon('star') + '</button>';
    }

    function insight(s, tf) {
      var m = D.move(s, tf), w = D.TF[tf].word;
      if (!m) return { h: 'No change in rank ' + w + '.', p: s.name + ' held at #' + s.rank + '.' };
      return { h: (m > 0 ? 'Up ' : 'Down ') + places(m) + ' ' + w + '.', p: s.name + ' moved from #' + D.prevRank(s, tf) + ' to #' + s.rank + '.' };
    }

    /* ---------- SectorStrengthTable: one table, three tools ---------- */
    var METRICS = {
      rankings: { title: 'Sector rankings', sub: 'Compare relative strength across 45 sectors.', col: 'Strength', col2: 'Rank change',
        val: function (s) { return s.score; }, pct: function (s) { return s.score; }, txt: function (s) { return s.score; },
        chg: function (s, tf) { return D.move(s, tf); }, cell: function (s, tf) { return Move(D.move(s, tf)); } },
      trends: { title: 'Trend tracker', sub: 'See which sectors are building strength, and which are fading.', col: 'Score change', col2: 'Direction',
        val: function (s, tf) { return D.scoreChange(s, tf); }, pct: function (s, tf) { return Math.min(100, Math.abs(D.scoreChange(s, tf)) * 3.2); }, txt: function (s, tf) { return signed(D.scoreChange(s, tf)); },
        neg: function (s, tf) { return D.scoreChange(s, tf) < 0; },
        chg: function (s, tf) { return D.scoreChange(s, tf); },
        cell: function (s, tf) { var c = D.scoreChange(s, tf); return '<span class="' + cls('chip', c > 2 ? 'up' : c < -2 ? 'dn' : '') + '">' + (c > 2 ? 'Building' : c < -2 ? 'Fading' : 'Steady') + '</span>'; } },
      spikes: { title: 'Spike scanner', sub: 'Find sectors trading more than usual.', col: 'Volume vs. average', col2: 'Reading',
        val: function (s, tf) { return D.volume(s, tf); }, pct: function (s, tf) { return D.volume(s, tf) / 3.2 * 100; }, txt: function (s, tf) { return D.volume(s, tf).toFixed(1) + '×'; },
        chg: function (s, tf) { return D.volume(s, tf); },
        cell: function (s, tf) { var v = D.volume(s, tf); return '<span class="' + cls('chip', v >= 1.8 && 'hot') + '">' + (v >= 1.8 ? 'Unusual' : 'Normal') + '</span>'; } }
    };
    function rows(metric, tf, limit) {
      var M = METRICS[metric], list = D.sectors.filter(function (s) { return !S.group || s.group === S.group; });
      var key = { rank: function (s) { return s.rank; }, name: function (s) { return s.name; }, val: function (s) { return -M.val(s, tf); }, chg: function (s) { return -M.chg(s, tf); } }[S.sort];
      list.sort(function (a, b) { var x = key(a), y = key(b); return (x < y ? -1 : x > y ? 1 : a.rank - b.rank) * S.dir; });
      return { total: list.length, list: limit ? list.slice(0, limit) : list };
    }
    function SortTh(k, label, c) {
      var on = S.sort === k;
      return '<th scope="col" class="' + (c || '') + '" aria-sort="' + (on ? (S.dir > 0 ? (k === 'rank' || k === 'name' ? 'ascending' : 'descending') : (k === 'rank' || k === 'name' ? 'descending' : 'ascending')) : 'none') + '"><button type="button" data-act="sort" data-v="' + k + '" data-k="sort' + k + '">' + label + Icon('chev', on ? (S.dir > 0 ? 'on' : 'on flip') : '') + '</button></th>';
    }
    function StrengthTable(metric, o) {
      var M = METRICS[metric], r = rows(metric, o.tf, o.limit);
      return '<table class="' + cls('tbl', o.star && 'has-star', o.spark && 'has-spark') + '"><caption class="sr">' + M.title + ', ' + o.tf + ', sample data</caption><thead><tr>' +
        SortTh('rank', 'Rank', 'c-rank') + SortTh('name', 'Sector', 'c-name') + SortTh('val', M.col, 'c-val') + SortTh('chg', o.spark ? 'Change' : M.col2, 'c-chg') +
        (o.spark ? '<th scope="col" class="c-spark">Trend</th>' : '') + (o.star ? '<th scope="col" class="c-star"><span class="sr">Watchlist</span></th>' : '') + '</tr></thead><tbody>' +
        r.list.map(function (s) {
          var sel = o.select && s.id === S.sector;
          return '<tr data-row="' + s.id + '" data-act="' + (o.act || 'select') + '" data-id="' + s.id + '" class="' + (sel ? 'sel' : '') + '">' +
            '<td class="c-rank">' + s.rank + '</td>' +
            '<th scope="row" class="c-name"><button type="button" data-act="' + (o.act || 'select') + '" data-id="' + s.id + '" data-k="row' + s.id + '"' + (o.select ? ' aria-pressed="' + sel + '"' : '') + '>' + esc(s.name) + '</button></th>' +
            '<td class="c-val"><span class="barw"><span class="bar" aria-hidden="true"><i class="' + (M.neg && M.neg(s, o.tf) ? 'neg' : '') + '" style="--v:' + (M.pct(s, o.tf) / 100).toFixed(3) + '"></i></span><b>' + M.txt(s, o.tf) + '</b></span></td>' +
            '<td class="c-chg">' + M.cell(s, o.tf) + '</td>' +
            (o.spark ? '<td class="c-spark">' + SectorSpark(s, o.tf) + '</td>' : '') +
            (o.star ? '<td class="c-star">' + Star(s) + '</td>' : '') + '</tr>';
        }).join('') + '</tbody></table>';
    }

    /* ---------- SectorChart ---------- */
    function ChartShell(key) {
      return '<div class="chart" data-chart="' + key + '" tabindex="0" role="slider" aria-label="Strength score over time" aria-orientation="horizontal">' +
        '<div class="chart-y"></div><div class="chart-plot"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="g"/><path class="area"/><path class="line"/></svg><i class="cross"></i><i class="pt"></i><i class="end"></i><span class="tip"></span></div><div class="chart-x"></div></div>';
    }
    function drawChart(key, s, tf, animate) {
      var el = $('[data-chart="' + key + '"]');
      if (!el) return;
      var data = D.series(s, tf), vals = data.map(function (p) { return p.v; });
      var lo = Math.max(0, Math.floor((Math.min.apply(0, vals) - 4) / 10) * 10), hi = Math.min(100, Math.ceil((Math.max.apply(0, vals) + 4) / 10) * 10);
      if (hi - lo < 20) { if (lo >= 10) lo -= 10; else hi += 10; }
      var c = charts[key];
      if (!c || c.el !== el) { c = charts[key] = { el: el, y: null, idx: -1 }; bindChart(c); }
      c.data = data; c.lo = lo; c.hi = hi; c.name = s.name;
      var target = vals.map(function (v) { return 100 - (v - lo) / (hi - lo) * 100; });
      el.querySelector('.chart-y').innerHTML = [hi, (hi + lo) / 2, lo].map(function (v) { return '<span>' + v + '</span>'; }).join('');
      el.querySelector('.chart-x').innerHTML = '<span>' + data[0].label + '</span><span>Today</span>';
      el.querySelector('.g').setAttribute('d', 'M0 0H100M0 50H100M0 100H100');
      el.setAttribute('aria-valuemin', 0); el.setAttribute('aria-valuemax', data.length - 1);
      var from = c.y;
      if (from && from.length !== target.length) from = target.map(function (_, i) { var x = i / (target.length - 1) * (from.length - 1), a = Math.floor(x), b = Math.min(from.length - 1, a + 1); return c.y[a] + (c.y[b] - c.y[a]) * (x - a); });
      cancelAnimationFrame(c.raf);
      function paint(y) {
        c.y = y;
        var d = y.map(function (v, i) { return (i ? 'L' : 'M') + (i / (y.length - 1) * 100).toFixed(2) + ' ' + v.toFixed(2); }).join('');
        el.querySelector('.line').setAttribute('d', d);
        el.querySelector('.area').setAttribute('d', d + 'L100 100L0 100Z');
        el.querySelector('.end').style.top = y[y.length - 1] + '%';
      }
      point(c, -1);
      if (!animate || reduce || still || !from) paint(target);
      else {
        var t0 = performance.now();
        (function step(t) {
          var k = Math.min(1, (t - t0) / 320), e = 1 - Math.pow(1 - k, 3);
          paint(target.map(function (v, i) { return from[i] + (v - from[i]) * e; }));
          if (k < 1) c.raf = requestAnimationFrame(step);
        })(t0);
      }
    }
    function point(c, i) {
      c.idx = i;
      var n = c.data.length, d = c.data[i < 0 ? n - 1 : i], plot = c.el.querySelector('.chart-plot');
      c.el.classList.toggle('is-pt', i >= 0);
      c.el.setAttribute('aria-valuenow', i < 0 ? n - 1 : i);
      c.el.setAttribute('aria-valuetext', d.label + ', strength ' + d.v);
      if (i < 0) return;
      var x = i / (n - 1) * 100;
      plot.style.setProperty('--x', x + '%');
      plot.style.setProperty('--y', (100 - (d.v - c.lo) / (c.hi - c.lo) * 100) + '%');
      var tip = c.el.querySelector('.tip');
      tip.innerHTML = '<b>' + d.v + '</b> ' + d.label;
      tip.className = cls('tip', x > 70 && 'r', x < 30 && 'l');
    }
    function bindChart(c) {
      var plot = c.el.querySelector('.chart-plot');
      function at(e) { var r = plot.getBoundingClientRect(); point(c, Math.max(0, Math.min(c.data.length - 1, Math.round((e.clientX - r.left) / r.width * (c.data.length - 1))))); }
      c.el.addEventListener('pointermove', at);
      c.el.addEventListener('pointerdown', at);
      c.el.addEventListener('pointerleave', function () { point(c, -1); });
      c.el.addEventListener('focus', function () { if (c.idx < 0) point(c, c.data.length - 1); });
      c.el.addEventListener('blur', function () { point(c, -1); });
      c.el.addEventListener('keydown', function (e) {
        var i = c.idx < 0 ? c.data.length - 1 : c.idx, m = { ArrowLeft: i - 1, ArrowDown: i - 1, ArrowRight: i + 1, ArrowUp: i + 1, Home: 0, End: c.data.length - 1 }[e.key];
        if (m === undefined) return;
        e.preventDefault(); point(c, Math.max(0, Math.min(c.data.length - 1, m)));
      });
    }

    /* ---------- SectorDetailPanel ---------- */
    function DetailText(s, tf, metric) {
      var t = insight(s, tf);
      return '<div class="dt-head"><div><h3>' + esc(s.name) + '</h3><p>Ranked ' + s.rank + ' of 45</p></div><div class="dt-score"><b>' + s.score + '</b><span>strength</span></div></div>' +
        (metric === 'spikes' ? '<p class="dt-x">Trading at <b>' + D.volume(s, tf).toFixed(1) + '×</b> its average volume ' + D.TF[tf].word + '.</p>' : '') +
        (metric === 'trends' ? '<p class="dt-x">Score changed by <b>' + signed(D.scoreChange(s, tf)) + '</b> ' + D.TF[tf].word + '.</p>' : '');
    }
    function DetailInsight(s, tf) { var t = insight(s, tf), m = D.move(s, tf); return '<div class="' + cls('ins', m > 0 ? 'up' : m < 0 ? 'dn' : '') + '"><b>' + t.h + '</b><span>' + t.p + '</span></div>'; }
    function SaveBtn(s) {
      var on = S.watch.indexOf(s.id) > -1;
      if (S.signed) return '<button type="button" class="' + cls('btn', on ? 'btn-2' : 'btn-1', 'btn-w') + '" data-act="star" data-id="' + s.id + '" data-k="save">' + Icon(on ? 'check' : 'star') + (on ? 'On your watchlist' : 'Save to watchlist') + '</button>';
      return '<button type="button" class="btn btn-1 btn-w" data-act="save" data-k="save" data-n="save">' + Icon('star') + 'Save to watchlist</button><p class="fine">Free account required to save.</p>';
    }
    function DetailPanel(key, s, tf, metric) {
      return '<section class="card dt" aria-label="Selected sector"><div class="dt-t" data-r="dt-text">' + DetailText(s, tf, metric) + '</div>' + ChartShell(key) +
        '<div data-r="dt-ins" data-n="insight" aria-live="polite">' + DetailInsight(s, tf) + '</div><div data-r="dt-save">' + SaveBtn(s) + '</div></section>';
    }

    var HOW = '<details class="how"><summary>How is strength calculated?' + Icon('chev') + '</summary><div><p>In this sample, every sector gets a score from 0 to 100. A higher score means it’s been stronger than most other sectors. Three things feed it:</p><ul><li><b>Performance.</b> How its price moved compared with the wider market.</li><li><b>Participation.</b> How many of its companies are rising, not only the largest.</li><li><b>Steadiness.</b> Whether the move has held or jumped around.</li></ul><p>The timeframe compares today’s rank with the rank at the start of that period. This is a simplified example made for the demo, not a real scoring method or investment advice.</p></div></details>';

    /* ---------- SectorEdgeHeader (public) ---------- */
    function ToolsMenu() {
      return '<div class="menu" id="sx-menu-' + id + '" data-r="menu" hidden><div class="menu-in">' + TOOLS.map(function (g) {
        return '<div><h3>' + g.k + '</h3><ul>' + g.items.filter(function (t) { return !t.more; }).map(function (t) {
          return '<li><button type="button" data-act="tool" data-id="' + t.id + '">' + Icon(t.icon) + '<span><b>' + t.name + '</b><small>' + t.d + '</small></span></button></li>';
        }).join('') + '</ul></div>';
      }).join('') + '</div></div>';
    }
    function Header() {
      return '<header class="hd"><div class="hd-in"><button type="button" class="hd-logo" data-act="home" aria-label="Sector Edge home">' + Logo() + '</button>' +
        '<nav class="hd-nav" aria-label="Product"><button type="button" data-act="menu" data-k="menu" data-n="tools" aria-expanded="false" aria-controls="sx-menu-' + id + '">Tools' + Icon('chev') + '</button><button type="button" data-act="nav-research">Research</button><button type="button" data-act="layer" data-v="membership" data-k="mem">Membership</button></nav>' +
        '<div class="hd-r">' + (S.signed
          ? '<button type="button" class="btn btn-1 btn-s" data-act="dash">Open dashboard</button>'
          : '<button type="button" class="btn btn-t btn-s hd-login" data-act="layer" data-v="login" data-k="login">Log in</button><button type="button" class="btn btn-1 btn-s" data-act="join">Join free</button>') +
        '<button type="button" class="icb hd-burger" data-act="layer" data-v="mobile" data-k="burger" aria-label="Open menu">' + Icon('menu') + '</button></div></div>' + ToolsMenu() + '</header>';
    }
    function Foot() { return '<footer class="ft"><span>' + Logo() + '</span><p>Portfolio concept with sample data. Not a live service, and not investment advice.</p></footer>'; }

    /* ---------- Screen 01: homepage ---------- */
    function PreviewInsight() { var s = cur(), t = insight(s, '1M'); return '<p class="' + cls('pv-i', D.move(s, '1M') > 0 ? 'up' : D.move(s, '1M') < 0 ? 'dn' : '') + '">' + Icon(D.move(s, '1M') < 0 ? 'down' : 'up') + '<span><b>' + t.p.replace(/\.$/, '') + '</b> this month.</span></p>'; }
    function ResearchPreview(list) {
      return '<div class="rs">' + list.map(function (a, i) {
        return '<button type="button" class="rs-c" data-act="article" data-id="' + a.id + '" data-k="art' + a.id + '">' + ArtGfx(a.id) + '<span class="rs-k">' + a.topic + ' · ' + a.mins + ' min</span><b>' + a.title + '</b></button>';
      }).join('') + '</div>';
    }
    // Simple supporting graphics, drawn from the same sample data.
    function ArtGfx(k) {
      var g = '';
      if (k === 'strength') g = [96, 82, 60, 41, 18].map(function (v, i) { return '<rect x="24" y="' + (18 + i * 14) + '" width="' + v * 1.5 + '" height="7" rx="3.5" opacity="' + (1 - i * 0.17) + '"/>'; }).join('');
      if (k === 'rotation') g = '<path d="M20 74C70 74 90 24 180 22" /><path d="M20 24C80 24 100 72 180 74" opacity=".35"/><circle cx="180" cy="22" r="5"/><circle cx="180" cy="74" r="5" opacity=".35"/>';
      if (k === 'breadth') g = [1, 3, 5, 6, 4, 2].map(function (n, c) { var o = ''; for (var i = 0; i < n; i++) o += '<rect x="' + (34 + c * 23) + '" y="' + (78 - i * 11) + '" width="19" height="8" rx="2" opacity="' + (0.35 + c * 0.13) + '"/>'; return o; }).join('');
      if (k === 'watchlist') g = [0, 1, 2].map(function (i) { return '<circle cx="32" cy="' + (24 + i * 25) + '" r="6"/><rect x="50" y="' + (20 + i * 25) + '" width="' + (110 - i * 22) + '" height="8" rx="4" opacity=".35"/>'; }).join('');
      return '<svg class="' + cls('gfx', k === 'rotation' && 'ln') + '" viewBox="0 0 200 96" aria-hidden="true">' + g + '</svg>';
    }
    function movers(tf, n) {
      var a = D.sectors.slice().sort(function (x, y) { return D.move(y, tf) - D.move(x, tf) || x.rank - y.rank; });
      return { up: a.slice(0, n), dn: a.slice(-n).reverse() };
    }
    function Want() {
      if (S.want === 'compare') {
        var a = D.get(S.cmp[0]), b = D.get(S.cmp[1]);
        var pick = function (i, s) { return '<label><span class="sr">Sector ' + (i + 1) + '</span><select data-ch="cmp" data-i="' + i + '" data-k="cmp' + i + '">' + D.sectors.map(function (o) { return '<option value="' + o.id + '"' + (o.id === s.id ? ' selected' : '') + '>' + esc(o.name) + '</option>'; }).join('') + '</select></label>'; };
        var side = function (i, s) { return '<div class="cm">' + pick(i, s) + '<div class="cm-s"><b>' + s.score + '</b><span>Ranked ' + s.rank + ' of 45</span></div><span class="bar"><i style="--v:' + s.score / 100 + '"></i></span><p>' + insight(s, '1M').h + '</p></div>'; };
        var diff = a.score - b.score;
        return '<div class="cms">' + side(0, a) + side(1, b) + '</div><p class="wt-sum">' + (diff === 0 ? 'You’re comparing the same sector. Pick another to see the gap.' : '<b>' + esc((diff > 0 ? a : b).name) + '</b> is stronger by ' + Math.abs(diff) + (Math.abs(diff) === 1 ? ' point' : ' points') + ' right now.') + '</p>';
      }
      if (S.want === 'track') {
        var m = movers('1M', 3), li = function (s) { return '<li><button type="button" data-act="open" data-id="' + s.id + '" data-k="mv' + s.id + '"><span>' + esc(s.name) + '</span>' + SectorSpark(s, '1M', 80, 24) + Move(D.move(s, '1M'), 1) + '</button></li>'; };
        return '<div class="cms"><div><h3>Climbing this month</h3><ul class="mvs">' + m.up.map(li).join('') + '</ul></div><div><h3>Slipping this month</h3><ul class="mvs">' + m.dn.map(li).join('') + '</ul></div></div>';
      }
      return ResearchPreview(D.research.slice(0, 3));
    }
    function Home() {
      var opt = [['compare', 'compare', 'Compare sectors', 'Put two side by side'], ['track', 'trend', 'Track changes', 'See what moved this month'], ['research', 'library', 'Explore research', 'Read short explainers']];
      return Header() + '<main class="pg"><section class="hero"><div class="hero-c" data-n="hero"><p class="eyb">Sector research</p><h1 tabindex="-1">See which sectors are gaining ground.</h1><p class="lead">Compare 45 sectors, explore what changed, and save the ones you want to follow.</p>' +
        '<div class="hero-b" data-n="cta"><button type="button" class="btn btn-1 btn-l" data-act="go" data-v="explore">Explore sample rankings</button><button type="button" class="btn btn-2 btn-l" data-act="layer" data-v="overview" data-k="ov">' + Icon('play', 'fill') + 'Watch overview</button></div><p class="fine">No account needed to explore.</p></div>' +
        '<section class="card pv" data-n="preview" aria-label="Sector rankings preview"><div class="pv-h"><h2>Sector rankings</h2>' + Sample() + '</div><div class="pv-cols" aria-hidden="true"><span>Sector</span><span>Strength</span><span>1M</span></div><ul class="pv-l">' +
        D.sectors.slice(0, 5).map(function (s, i) {
          return '<li><button type="button" data-act="open" data-id="' + s.id + '" data-hov="' + s.id + '" class="' + (s.id === S.sector ? 'sel' : '') + '" style="--i:' + i + '"><span class="pv-n"><i>' + s.rank + '</i>' + esc(s.name) + '</span><span class="barw"><span class="bar"><i style="--v:' + s.score / 100 + '"></i></span><b>' + s.score + '</b></span>' + Move(D.move(s, '1M')) + Icon('right', 'go') + '</button></li>';
        }).join('') + '</ul><div data-r="pv-i">' + PreviewInsight() + '</div></section></section>' +
        '<section class="want" data-r="want-sec"><h2>What do you want to do?</h2><div class="wt" role="group" aria-label="What do you want to do?">' + opt.map(function (o) {
          return '<button type="button" data-act="want" data-v="' + o[0] + '" aria-pressed="' + (S.want === o[0]) + '">' + Icon(o[1]) + '<span><b>' + o[2] + '</b><small>' + o[3] + '</small></span></button>';
        }).join('') + '</div><div class="card wt-p" data-r="want" aria-live="polite">' + Want() + '</div></section></main>' + Foot();
    }

    /* ---------- Screen 02: rankings (public) and ToolView (member) ---------- */
    function Controls(tf, o) {
      return '<div class="ctl"><label class="pick"><span class="sr">Filter by group</span>' + Icon('filter') + '<select data-ch="group" data-k="group"><option value="">All sectors</option>' + D.groups.map(function (g) { return '<option' + (g === S.group ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select></label>' + Seg('tf', TFS, tf, 'Timeframe') + '</div>';
    }
    function TableCard(metric) {
      var lim = S.all ? 0 : 10, r = rows(metric, S.tf, lim);
      return StrengthTable(metric, { tf: S.tf, limit: lim, select: true, star: S.signed }) +
        (r.total > 10 ? '<button type="button" class="more" data-act="all" data-k="all">' + (S.all ? 'Show top 10' : 'Show all ' + r.total + ' sectors') + '</button>' : '');
    }
    function Rankings() {
      return Header() + '<main class="pg"><nav class="crumb" aria-label="Breadcrumb"><button type="button" data-act="menu">Tools</button><span>/</span><b>Sector rankings</b></nav>' +
        '<div class="pg-h"><div><h1 tabindex="-1">Sector rankings</h1><p>Compare relative strength across 45 sectors.</p></div>' + Sample() + '</div>' +
        '<div class="two"><div><section class="card tc" data-n="table" aria-label="Rankings">' + Controls(S.tf) + '<div data-r="table">' + TableCard('rankings') + '</div></section>' + HOW + '</div>' + DetailPanel('main', cur(), S.tf, 'rankings') + '</div></main>' + Foot();
    }

    /* ---------- Screen 03: ContextualSignup ---------- */
    function Contours() {
      var o = '';
      for (var i = 0; i < 11; i++) { var y = 300 + i * 34, a = 70 - i * 4; o += '<path d="M-20 ' + y + 'C120 ' + (y - a) + ' 210 ' + (y + a * 0.7) + ' 330 ' + (y - a * 0.5) + 'S520 ' + (y - a * 1.5) + ' 680 ' + (y - a * 0.4) + '" opacity="' + (0.5 - i * 0.04).toFixed(2) + '"/>'; }
      return '<svg class="cont" viewBox="0 0 640 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + o + '</svg>';
    }
    function Signup() {
      var s = cur(), n = esc(s.name);
      return Header() + '<main class="su"><section class="su-l" data-n="context">' + Contours() + '<div class="su-c"><span class="su-i">' + Icon('star') + '</span><h1 tabindex="-1">Keep ' + n + ' on your radar.</h1><p>Create a free account to save ' + n + ' and come back to your watchlist.</p>' +
        '<div class="su-w"><div class="su-wh"><b>Your watchlist</b>' + Sample() + '</div><div class="su-r"><span><b>' + n + '</b><small>Ranked ' + s.rank + ' of 45</small></span>' + SectorSpark(s, '1M', 110, 34) + Move(D.move(s, '1M')) + '</div></div></div></section>' +
        '<section class="su-f"><form novalidate autocomplete="off" data-n="form"><h2>Create your free account</h2><p class="su-s">No credit card required.</p>' +
        '<p class="demo">' + Icon('help') + '<span>This is a demo. Nothing you type is saved or sent, so please don’t use a real password. <button type="button" data-act="skip">Skip to demo</button></span></p>' +
        '<div class="fld"><label for="sx-em-' + id + '">Email</label><input id="sx-em-' + id + '" data-f="email" type="email" inputmode="email" autocomplete="off" autocapitalize="off" spellcheck="false" data-lpignore="true" data-1p-ignore placeholder="you@example.com" aria-describedby="sx-eme-' + id + '"><p class="err" id="sx-eme-' + id + '"></p></div>' +
        '<div class="fld"><label for="sx-pw-' + id + '">Password</label><div class="pw"><input id="sx-pw-' + id + '" data-f="pw" type="password" autocomplete="off" data-lpignore="true" data-1p-ignore aria-describedby="sx-pwe-' + id + '"><button type="button" data-act="peek" aria-pressed="false" aria-label="Show password">' + Icon('eye') + '</button></div><p class="err" id="sx-pwe-' + id + '"><span>At least 8 characters</span></p></div>' +
        '<button type="submit" class="btn btn-1 btn-l btn-w" data-k="submit"><span>Create account &amp; save ' + n + '</span></button>' +
        '<button type="button" class="lnk su-fill" data-act="fill">Fill with demo details</button></form>' +
        '<div class="su-alt" data-n="alt"><p>Already a member? <button type="button" class="lnk" data-act="layer" data-v="login" data-k="login2">Log in</button></p><button type="button" class="lnk" data-act="layer" data-v="membership" data-k="mem2">Compare membership options</button><button type="button" class="lnk" data-act="layer" data-v="contact" data-k="contact">Questions? Talk to our team</button></div></section></main>';
    }

    /* ---------- Screen 04: member shell ---------- */
    var NAV = [['overview', 'overview', 'Overview'], ['market', 'research', 'Market research'], ['watchlist', 'star', 'Watchlist'], ['alerts', 'bell', 'Alerts'], ['library', 'library', 'Library']];
    var PINS = [['rankings', 'rank', 'Sector rankings'], ['spikes', 'spike', 'Spike scanner'], ['trends', 'trend', 'Trend tracker']];
    function SideNav() {
      var b = function (n) { var on = S.view === n[0]; return '<button type="button" class="' + (on ? 'on' : '') + '" data-act="view" data-v="' + n[0] + '" data-k="nav' + n[0] + '"' + (on ? ' aria-current="page"' : '') + ' title="' + n[2] + '">' + Icon(n[1]) + '<span>' + n[2] + '</span>' + (n[0] === 'watchlist' && S.watch.length ? '<em>' + S.watch.length + '</em>' : '') + '</button>'; };
      return '<nav aria-label="Main">' + NAV.map(b).join('') + '</nav><nav aria-label="Pinned tools"><h3>Pinned tools</h3>' + PINS.map(b).join('') + '</nav>' +
        '<nav class="sd-b" aria-label="More"><button type="button" data-act="layer" data-v="tools" data-k="alltools" title="All tools">' + Icon('grid') + '<span>All tools</span><em>' + TOOL_COUNT + '</em></button><button type="button" data-act="layer" data-v="help" data-k="help" title="Help">' + Icon('help') + '<span>Help</span></button><button type="button" data-act="layer" data-v="customize" data-k="settings" title="Settings">' + Icon('sliders') + '<span>Settings</span></button></nav>';
    }
    function TopBar() {
      return '<div class="tb"><button type="button" class="icb tb-burger" data-act="layer" data-v="side" data-k="side" aria-label="Open navigation">' + Icon('menu') + '</button>' +
        '<button type="button" class="tb-s" data-act="layer" data-v="search" data-k="search">' + Icon('search') + '<span>Search sectors, tools, research</span><kbd>⌘K</kbd></button>' +
        '<button type="button" class="icb" data-act="layer" data-v="notifs" data-k="bell" aria-label="Notifications' + (S.read ? '' : ', 3 new') + '">' + Icon('bell') + (S.read ? '' : '<i class="ping"></i>') + '</button><button type="button" class="ava" data-act="layer" data-v="account" data-k="ava" aria-label="Account menu">AL</button></div>';
    }
    function alertsData() {
      var out = [], seen = {}, add = function (s, tf, w) { if (seen[s.id] || !D.move(s, tf)) return; seen[s.id] = 1; out.push({ s: s, tf: tf, mine: w }); };
      S.watch.forEach(function (i) { add(D.get(i), '1M', true); });
      var m = movers('1W', 3); m.up.concat(m.dn).forEach(function (s) { add(s, '1W', false); });
      return out;
    }
    function AlertRow(a) {
      var m = D.move(a.s, a.tf);
      return '<li><button type="button" data-act="detail" data-id="' + a.s.id + '" data-k="al' + a.s.id + '"><span class="' + cls('al-i', m > 0 ? 'up' : 'dn') + '">' + Icon(m > 0 ? 'up' : 'down') + '</span><span><b>' + esc(a.s.name) + (m > 0 ? ' climbed ' : ' slipped ') + places(m) + '</b><small>#' + D.prevRank(a.s, a.tf) + ' to #' + a.s.rank + ' ' + D.TF[a.tf].word + (a.mine ? ' · On your watchlist' : '') + '</small></span></button></li>';
    }
    function WatchRow(i, full, idx) {
      var s = D.get(i), n = esc(s.name);
      return '<li data-row="w-' + i + '"><button type="button" class="wl-m" data-act="detail" data-id="' + i + '" data-k="wl' + i + '"><span><b>' + n + '</b><small>Ranked ' + s.rank + ' of 45</small></span>' + SectorSpark(s, S.dashTf, 80, 26) + Move(D.move(s, S.dashTf)) + '</button>' +
        (full ? '<span class="wl-o"><button type="button" class="icb" data-act="mvw" data-id="' + i + '" data-v="-1" data-k="up' + i + '" aria-label="Move ' + n + ' up"' + (idx === 0 ? ' disabled' : '') + '>' + Icon('up') + '</button><button type="button" class="icb" data-act="mvw" data-id="' + i + '" data-v="1" data-k="dn' + i + '" aria-label="Move ' + n + ' down"' + (idx === S.watch.length - 1 ? ' disabled' : '') + '>' + Icon('down') + '</button></span>' : '') + Star(s) + '</li>';
    }
    function Suggest() {
      var sug = D.sectors.filter(function (s) { return S.watch.indexOf(s.id) < 0; }).slice(0, 3);
      return '<div class="sug"><span>Add a sector</span>' + sug.map(function (s) { return '<button type="button" class="pill" data-act="star" data-id="' + s.id + '" data-k="sug' + s.id + '">' + Icon('plus') + esc(s.name) + '</button>'; }).join('') + '<button type="button" class="pill" data-act="layer" data-v="search" data-k="sugmore">' + Icon('search') + 'Find another</button></div>';
    }
    function Watchlist(full) {
      if (!S.watch.length) return '<div class="empty">' + Icon('star') + '<b>Nothing saved yet</b><p>Add a sector and its changes will show up here.</p>' + Suggest() + '</div>';
      return '<ul class="wl">' + S.watch.map(function (i, x) { return WatchRow(i, full, x); }).join('') + '</ul>' + (full || S.watch.length < 3 ? Suggest() : '');
    }
    function MarketSummary() {
      return '<section class="ms" aria-label="Market summary">' + D.markets.map(function (m) {
        var a = m.pts[0], z = m.pts[m.pts.length - 1], d = z - a, p = (d / a * 100);
        return '<div class="card"><span>' + m.name + '</span><b>' + num(z) + '</b><em class="' + (d > 0 ? 'up' : 'dn') + '">' + signed(d) + ' (' + (d < 0 ? '−' : '+') + Math.abs(p).toFixed(2) + '%)</em>' + Spark(m.pts, d, 110, 36) + '</div>';
      }).join('') + '</section>';
    }
    function StrengthCard() {
      return '<section class="card tc" data-n="strength"><div class="cd-h"><h2>Sector strength</h2>' + Seg('dtf', TFS, S.dashTf, 'Timeframe') + '</div><div data-r="dtable">' + StrengthTable('rankings', { tf: S.dashTf, limit: 6, act: 'detail', star: true, spark: true }) + '</div><button type="button" class="more" data-act="view" data-v="rankings">View all sectors ' + Icon('arrow') + '</button></section>';
    }
    function Overview() {
      var w = S.show;
      var right = (w.watch ? '<section class="card" data-n="watch"><div class="cd-h"><h2>My watchlist</h2><button type="button" class="lnk" data-act="view" data-v="watchlist">Manage</button></div><div data-r="dwatch">' + Watchlist() + '</div></section>' : '') +
        (w.alerts ? '<section class="card"><div class="cd-h"><h2>Recent alerts</h2><button type="button" class="lnk" data-act="view" data-v="alerts">View all</button></div><ul class="al" data-r="dalerts">' + alertsData().slice(0, 3).map(AlertRow).join('') + '</ul></section>' : '');
      var none = !w.market && !w.strength && !right && !w.research;
      return '<div class="pg-h"><div><h1 tabindex="-1">Market overview</h1><p>What changed, and what you’re following.</p></div><div class="pg-a">' + Sample() + '<button type="button" class="btn btn-2 btn-s" data-act="layer" data-v="customize" data-k="custom" data-n="custom">' + Icon('sliders') + 'Customize</button></div></div>' +
        (w.market ? MarketSummary() : '') + (w.strength || right ? '<div class="' + cls('dash', !(w.strength && right) && 'one') + '">' + (w.strength ? StrengthCard() : '') + (right ? '<div class="dash-r">' + right + '</div>' : '') + '</div>' : '') +
        (w.research ? '<section class="card"><div class="cd-h"><h2>Latest research</h2><button type="button" class="lnk" data-act="view" data-v="library">Open library</button></div>' + ResearchPreview(D.research.slice(0, 3)) + '</section>' : '') +
        (none ? '<div class="card empty">' + Icon('sliders') + '<b>Every section is hidden</b><p>Turn a few back on to rebuild your overview.</p><button type="button" class="btn btn-1 btn-s" data-act="layer" data-v="customize">Customize</button></div>' : '');
    }
    function ToolView(metric) {
      var M = METRICS[metric];
      return '<div class="pg-h"><div><h1 tabindex="-1">' + M.title + '</h1><p>' + M.sub + '</p></div>' + Sample() + '</div><div class="two"><section class="card tc">' + Controls(S.tf) + '<div data-r="table">' + TableCard(metric) + '</div></section>' + DetailPanel('main', cur(), S.tf, metric) + '</div>';
    }
    function Breadth() {
      var bands = [[0, 20], [20, 40], [40, 60], [60, 80], [80, 101]], names = ['Weakest', 'Weak', 'Middle', 'Strong', 'Strongest'];
      var hi = D.sectors.filter(function (s) { return s.score >= 60; }).length;
      return '<section class="card"><div class="cd-h"><div><h2>Market breadth</h2><p class="cd-p"><b>' + hi + ' of 45</b> sectors score 60 or higher. Select one to open it.</p></div></div><div class="br">' + bands.map(function (b, i) {
        var l = D.sectors.filter(function (s) { return s.score >= b[0] && s.score < b[1]; });
        return '<div class="br-c" style="--b:' + i + '"><ul>' + l.map(function (s) { return '<li><button type="button" data-act="detail" data-id="' + s.id + '" data-k="br' + s.id + '" aria-label="' + esc(s.name) + ', strength ' + s.score + '">' + esc(s.name) + '</button></li>'; }).join('') + '</ul><p><b>' + names[i] + '</b>' + b[0] + ' to ' + (b[1] === 101 ? 100 : b[1] - 1) + '</p></div>';
      }).join('') + '</div></section>';
    }
    function MarketResearch() {
      return '<div class="pg-h"><div><h1 tabindex="-1">Market research</h1><p>Start with the question you have.</p></div>' + Sample() + '</div><div class="qs">' +
        [['rankings', 'rank', 'Which sectors are strongest?'], ['trends', 'trend', 'What’s building or fading?'], ['spikes', 'spike', 'Where is activity unusual?']].map(function (q) { return '<button type="button" class="card" data-act="view" data-v="' + q[0] + '">' + Icon(q[1]) + '<b>' + q[2] + '</b><span>' + METRICS[q[0]].title + Icon('arrow') + '</span></button>'; }).join('') + '</div>' + Breadth();
    }
    function WatchView() { return '<div class="pg-h"><div><h1 tabindex="-1">Watchlist</h1><p>Reorder it, open a sector, or remove what you’ve stopped following.</p></div>' + Sample() + '</div><section class="card nar" data-r="vwatch">' + Watchlist(true) + '</section>'; }
    function AlertsList() {
      var l = alertsData().filter(function (a) { return S.alertF === 'all' || a.mine; });
      return l.length ? '<ul class="al">' + l.map(AlertRow).join('') + '</ul>' : '<div class="empty">' + Icon('bell') + '<b>No alerts for your watchlist</b><p>Save a sector and its changes will show up here.</p></div>';
    }
    function AlertsView() { return '<div class="pg-h"><div><h1 tabindex="-1">Alerts</h1><p>Changes in rank, in plain language.</p></div>' + Sample() + '</div><section class="card nar"><div class="cd-h"><h2 class="sr">Alerts</h2>' + Seg('alf', [['all', 'All changes'], ['mine', 'My watchlist']], S.alertF, 'Filter alerts') + '</div><div data-r="valerts">' + AlertsList() + '</div></section>'; }
    function LibraryView() { return '<div class="pg-h"><div><h1 tabindex="-1">Library</h1><p>Short reads that explain what the tools show.</p></div>' + Sample('Sample articles') + '</div><section class="card">' + ResearchPreview(D.research) + '</section>'; }

    var VIEWS = { overview: Overview, market: MarketResearch, watchlist: WatchView, alerts: AlertsView, library: LibraryView };
    function ViewHTML() { return METRICS[S.view] ? ToolView(S.view) : VIEWS[S.view](); }
    function Member() {
      return '<div class="mb"><aside class="sd" data-n="nav"><button type="button" class="hd-logo" data-act="view" data-v="overview" aria-label="Sector Edge, go to overview">' + Logo() + '</button><div class="sd-in" data-r="side">' + SideNav() + '</div></aside><div class="mb-m">' + TopBar() + '<main class="mb-s scroll"><div class="mb-p" data-r="view">' + ViewHTML() + '</div></main></div></div>';
    }

    /* ---------- Overlays ---------- */
    function Panel(kind, title, body, sub) {
      return '<div class="' + cls('lay', 'lay-' + kind) + '"><div class="scrim" data-act="close"></div><div class="pan" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="pan-h"><div><h2 tabindex="-1">' + title + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div><button type="button" class="icb" data-act="close" aria-label="Close">' + Icon('x') + '</button></div><div class="pan-b">' + body + '</div></div></div>';
    }
    var OV = [
      ['Start with one question', 'Which sectors are gaining ground? The rankings answer that first.', function () { return '<div class="ov-b">' + D.sectors.slice(0, 5).map(function (s, i) { return '<div style="--i:' + i + '"><span>' + s.name + '</span><span class="bar"><i style="--v:' + s.score / 100 + '"></i></span><b>' + s.score + '</b></div>'; }).join('') + '</div>'; }],
      ['See what changed', 'Pick a sector to see how far it moved, and over what period.', function () { var s = D.get('banks'); return '<div class="ov-c"><b>Banks</b>' + SectorSpark(s, '1M', 300, 110) + DetailInsight(s, '1M') + '</div>'; }],
      ['Keep what matters to you', 'Save a sector and it’ll be waiting in your watchlist.', function () { return '<div class="ov-w">' + ['banks', 'semiconductors', 'insurance'].map(function (i, x) { var s = D.get(i); return '<div style="--i:' + x + '">' + Icon('star', 'fill') + '<b>' + s.name + '</b>' + Move(D.move(s, '1M')) + '</div>'; }).join('') + '</div>'; }],
      ['Use the next tool the same way', 'Every tool shares one layout, one search and one set of controls.', function () { return '<div class="ov-g">' + PINS.map(function (p, x) { return '<div style="--i:' + x + '">' + Icon(p[1]) + '<b>' + p[2] + '</b><i></i><i></i><i></i></div>'; }).join('') + '</div>'; }]
    ];
    var ov = { i: 0, play: false, t: null };
    function OvSlide() {
      var s = OV[ov.i], last = ov.i === OV.length - 1;
      return '<div class="ov-s">' + s[2]() + '</div><div class="ov-t" aria-live="polite"><h3>' + s[0] + '</h3><p>' + s[1] + '</p></div><div class="ov-f"><button type="button" class="icb" data-act="ovplay" data-k="ovplay" aria-label="' + (ov.play ? 'Pause' : 'Play') + '">' + Icon(ov.play ? 'pause' : 'play') + '</button><div class="ov-d">' + OV.map(function (_, i) { return '<button type="button" data-act="ovgo" data-v="' + i + '" data-k="ovd' + i + '" aria-label="Part ' + (i + 1) + ' of 4"' + (i === ov.i ? ' aria-current="true"' : '') + ' class="' + (i < ov.i ? 'done' : '') + '"><i></i></button>'; }).join('') + '</div>' +
        (last ? '<button type="button" class="btn btn-1 btn-s" data-act="go" data-v="explore" data-k="ovnext">Try it yourself</button>' : '<button type="button" class="btn btn-2 btn-s" data-act="ovgo" data-v="' + (ov.i + 1) + '" data-k="ovnext">Next</button>') + '</div>';
    }
    function ovTick() {
      clearTimeout(ov.t);
      if (ov.play) ov.t = later(function () {
        if (layer !== 'overview') return;
        if (ov.i < OV.length - 1) ov.i++;
        if (ov.i === OV.length - 1) ov.play = false;
        patch('ov', OvSlide()); ovTick();
      }, 4500);
    }
    function SearchResults(q) {
      q = (q || '').trim().toLowerCase();
      var hit = function (t) { return t.toLowerCase().indexOf(q) > -1; };
      var sec = D.sectors.filter(function (s) { return q ? hit(s.name) || hit(s.group) : s.rank <= 4; }).slice(0, 6);
      var tls = [].concat.apply([], TOOLS.map(function (g) { return g.items; })).filter(function (t) { return t.id.indexOf('x-') && (q ? hit(t.name) || hit(t.d) : PINS.some(function (p) { return p[0] === t.id; })); }).slice(0, 4);
      var art = q ? D.research.filter(function (a) { return hit(a.title) || hit(a.topic); }).slice(0, 3) : [];
      var grp = function (k, l) { return l.length ? '<h3>' + k + '</h3><ul>' + l.join('') + '</ul>' : ''; };
      var opt = function (act, i, ic, n, r) { return '<li><button type="button" role="option" data-act="' + act + '" data-id="' + i + '">' + Icon(ic) + '<span>' + esc(n) + '</span><small>' + r + '</small></button></li>'; };
      var h = grp(q ? 'Sectors' : 'Strongest sectors', sec.map(function (s) { return opt('pick', s.id, 'breadth', s.name, '#' + s.rank + ' · Strength ' + s.score); })) +
        grp('Tools', tls.map(function (t) { return opt('tool', t.id, t.icon, t.name, t.d); })) + grp('Research', art.map(function (a) { return opt('article', a.id, 'library', a.title, a.mins + ' min'); }));
      return h || '<div class="empty">' + Icon('search') + '<b>No matches for “' + esc(q) + '”</b><p>Try a sector, such as “banks”, or a tool.</p></div>';
    }
    var LAYERS = {
      mobile: function () {
        return Panel('drawer', 'Menu', TOOLS.map(function (g) { return '<h3 class="lk">' + g.k + '</h3><ul class="lm">' + g.items.filter(function (t) { return !t.more; }).map(function (t) { return '<li><button type="button" data-act="tool" data-id="' + t.id + '">' + Icon(t.icon) + '<span><b>' + t.name + '</b><small>' + t.d + '</small></span></button></li>'; }).join('') + '</ul>'; }).join('') + '<div class="lb"><button type="button" class="btn btn-2 btn-w" data-act="layer" data-v="membership">Membership</button><button type="button" class="btn btn-2 btn-w" data-act="layer" data-v="login">Log in</button></div>');
      },
      side: function () { return Panel('side', 'Navigation', '<div class="sd-in">' + SideNav() + '</div>'); },
      tools: function () {
        return Panel('modal wide', 'All tools', '<div class="td">' + TOOLS.map(function (g) { return '<div><h3 class="lk">' + g.k + '</h3><ul class="lm">' + g.items.map(function (t) { return '<li><button type="button" data-act="tool" data-id="' + t.id + '">' + Icon(t.icon) + '<span><b>' + t.name + '</b><small>' + t.d + '</small></span></button></li>'; }).join('') + '</ul></div>'; }).join('') + '</div><p class="fine">Proposed names and grouping, made for this concept.</p>', TOOL_COUNT + ' tools, grouped by what you’re trying to do.');
      },
      membership: function () {
        var r = [['Explore sample rankings', 1, 1], ['Save a watchlist', 1, 1], ['Daily updates', 0, 1], ['All ' + TOOL_COUNT + ' tools', 0, 1], ['Alerts on saved sectors', 0, 1]];
        var c = function (v) { return v ? Icon('check', 'ok') + '<span class="sr">Included</span>' : '<span class="no" aria-hidden="true">–</span><span class="sr">Not included</span>'; };
        return Panel('modal', 'Compare membership options', '<table class="mt"><thead><tr><th scope="col"><span class="sr">Feature</span></th><th scope="col">Free</th><th scope="col">Member</th></tr></thead><tbody>' + r.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + c(x[1]) + '</td><td>' + c(x[2]) + '</td></tr>'; }).join('') + '</tbody></table>' + (S.signed ? '' : '<button type="button" class="btn btn-1 btn-w" data-act="join">Start with a free account</button>') + '<p class="fine">A proposed way to present options. Plans are illustrative, and no pricing is shown.</p>', 'Start free. Decide later.');
      },
      contact: function () { return Panel('modal', 'Talk to our team', '<ul class="ct"><li>' + Icon('chat') + '<span><b>Send a message</b><small>Ask about tools or membership</small></span></li><li>' + Icon('bell') + '<span><b>Request a call</b><small>Pick a time that suits you</small></span></li></ul><p class="note">In the demo, nobody is contacted. In the concept, talking to someone is always available and never required.</p><button type="button" class="btn btn-2 btn-w" data-act="close">Back</button>', 'Help for when you want it.'); },
      login: function () { return Panel('modal', 'Log in', '<p class="note">There’s no real login in this demo. Continue to see the member dashboard with ' + esc(cur().name) + ' saved.</p><button type="button" class="btn btn-1 btn-w" data-act="skip">Continue to the demo dashboard</button>'); },
      overview: function () { return Panel('modal wide', 'Sector Edge in four steps', '<div data-r="ov" class="ov">' + OvSlide() + '</div>'); },
      help: function () { return Panel('modal', 'Help', HOW.replace('<details', '<details open') + '<p class="note">Press <kbd>⌘K</kbd> or <kbd>Ctrl K</kbd> inside the demo to search from any screen. Select any sector to open its details.</p>'); },
      customize: function () {
        var l = [['market', 'Market summary'], ['strength', 'Sector strength'], ['watch', 'My watchlist'], ['alerts', 'Recent alerts'], ['research', 'Latest research']];
        return Panel('drawer', 'Customize overview', '<ul class="cz">' + l.map(function (x) { return '<li><label><span>' + x[1] + '</span><input type="checkbox" role="switch" data-ch="show" data-i="' + x[0] + '"' + (S.show[x[0]] ? ' checked' : '') + '><i></i></label></li>'; }).join('') + '</ul><button type="button" class="btn btn-2 btn-w" data-act="reset-show">Show everything</button>', 'Choose what you see first.');
      },
      notifs: function () { return Panel('pop', 'Notifications', '<ul class="al">' + alertsData().slice(0, 4).map(AlertRow).join('') + '</ul><button type="button" class="btn btn-2 btn-w btn-s" data-act="view" data-v="alerts">View all alerts</button>'); },
      account: function () { return Panel('pop sm', 'Demo account', '<ul class="lm"><li><button type="button" data-act="layer" data-v="customize">' + Icon('sliders') + '<span><b>Customize overview</b></span></button></li><li><button type="button" data-act="logout">' + Icon('arrow') + '<span><b>Log out of the demo</b></span></button></li></ul>'); },
      search: function () { return '<div class="lay lay-cmd"><div class="scrim" data-act="close"></div><div class="pan" role="dialog" aria-modal="true" aria-label="Search"><div class="cmd-i">' + Icon('search') + '<input type="text" data-ch="q" placeholder="Search sectors, tools, research" aria-label="Search sectors, tools, research" autocomplete="off"><button type="button" class="icb" data-act="close" aria-label="Close search">' + Icon('x') + '</button></div><div class="cmd-r" data-r="cmd">' + SearchResults('') + '</div></div></div>'; },
      article: function () {
        var a = D.research.filter(function (x) { return x.id === S.article; })[0];
        return Panel('drawer wide', a.title, ArtGfx(a.id) + '<div class="art">' + a.body.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div><p class="fine">Sample article written for this demo. Not investment advice.</p>', a.topic + ' · ' + a.mins + ' min read');
      },
      detail: function () { var s = cur(); return Panel('drawer wide', 'Sector details', '<div class="ctl">' + Seg('tf', TFS, S.tf, 'Timeframe') + Sample() + '</div>' + DetailPanel('lay', s, S.tf) + '<button type="button" class="lnk" data-act="view" data-v="rankings">Open in Sector rankings ' + Icon('arrow') + '</button>'); }
    };
    function openLayer(k, from) {
      if (!layer) opener = from || (root.activeElement && root.activeElement.getAttribute('data-k')) || null;
      closeMenu();
      layer = k;
      layers.innerHTML = LAYERS[k]();
      app.inert = true;
      if (k === 'detail') drawChart('lay', cur(), S.tf);
      if (k === 'overview') { ov.i = 0; ov.play = !reduce; patch('ov', OvSlide()); ovTick(); }
      if (k === 'notifs' && !S.read) { S.read = true; var b = $('.tb .ping'); if (b) b.remove(); }
      var f = layers.querySelector('input') || layers.querySelector('h2') || layers.querySelector('button');
      if (k === 'customize') f = layers.querySelector('h2');
      if (f) f.focus({ preventScroll: true });
      emit();
    }
    function closeLayer(refocus) {
      if (!layer) return;
      layer = null; clearTimeout(ov.t); ov.play = false;
      app.inert = false;
      var l = layers.firstElementChild;
      if (l) { l.classList.add('out'); l.inert = true; setTimeout(function () { if (l.parentNode) l.remove(); }, reduce ? 0 : 200); }
      if (refocus !== false && opener) { var o = root.querySelector('.app [data-k="' + opener + '"]'); if (o) o.focus({ preventScroll: true }); }
      opener = null;
      placeNotes();
    }

    /* ---------- Rendering ---------- */
    // Swap one region, keeping keyboard focus where it was.
    function patch(name, html) {
      $$('[data-r="' + name + '"]').forEach(function (el) {
        var a = root.activeElement, k = a && el.contains(a) && a.getAttribute('data-k');
        el.innerHTML = html;
        if (k) { var n = el.querySelector('[data-k="' + k + '"]'); if (n) n.focus({ preventScroll: true }); }
      });
    }
    // Re-render rows and let them slide from their old positions.
    function flip(name, html) {
      var before = {};
      $$('[data-r="' + name + '"] [data-row]').forEach(function (r) { before[r.getAttribute('data-row')] = r.getBoundingClientRect().top; });
      patch(name, html);
      if (reduce || still) return;
      $$('[data-r="' + name + '"]').forEach(function (b) { b.classList.add('settled'); });
      $$('[data-r="' + name + '"] [data-row]').forEach(function (r) {
        var o = before[r.getAttribute('data-row')], n = r.getBoundingClientRect().top;
        if (!r.animate) return;
        if (o === undefined) r.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
        else if (Math.abs(o - n) > 1) r.animate([{ transform: 'translateY(' + (o - n) + 'px)' }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' });
      });
    }
    function render(focus) {
      charts = {};
      app.innerHTML = S.page === 'member' ? Member() : '<div class="scroll pub">' + (S.page === 'home' ? Home() : S.page === 'rankings' ? Rankings() : Signup()) + '</div>';
      sx.setAttribute('data-page', S.page);
      drawChart('main', cur(), S.tf);
      var sc = $('.scroll'); if (sc) sc.addEventListener('scroll', placeNotes, { passive: true });
      var sd = $('.sd'); if (sd) sd.addEventListener('scroll', placeNotes, { passive: true });
      if (focus) { var h = $('.app h1'); if (h) h.focus({ preventScroll: true }); }
      placeNotes();
    }
    function metric() { return S.page === 'member' && METRICS[S.view] ? S.view : 'rankings'; }
    function refreshTable() { flip('table', TableCard(metric())); }
    function refreshDetail() {
      var s = cur();
      patch('dt-text', DetailText(s, S.tf, metric())); patch('dt-ins', DetailInsight(s, S.tf)); patch('dt-save', SaveBtn(s));
      drawChart('main', s, S.tf, true); drawChart('lay', s, S.tf, true);
    }
    function refreshWatch() {
      patch('side', SideNav());
      flip('dwatch', Watchlist()); flip('vwatch', Watchlist(true));
      patch('dalerts', alertsData().slice(0, 3).map(AlertRow).join('')); patch('valerts', AlertsList());
      $$('.star[data-id]').forEach(function (b) {
        var on = S.watch.indexOf(b.getAttribute('data-id')) > -1, n = D.get(b.getAttribute('data-id')).name;
        if (on !== b.classList.contains('on')) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', (on ? 'Remove ' : 'Add ') + n + (on ? ' from' : ' to') + ' watchlist'); if (on) b.classList.add('pop'); }
      });
      patch('dt-save', SaveBtn(cur()));
      placeNotes();
    }
    function toast(text, act, label) {
      var t = document.createElement('div');
      t.className = 'toast';
      t.innerHTML = Icon('check') + '<span>' + esc(text) + '</span>' + (act ? '<button type="button" data-act="' + act[0] + '" data-id="' + (act[1] || '') + '">' + label + '</button>' : '');
      toasts.innerHTML = ''; toasts.appendChild(t);
      later(function () { t.classList.add('out'); later(function () { if (t.parentNode) t.remove(); }, 250); }, 4200);
    }
    function setPage(p, focus) {
      closeLayer(false); closeMenu();
      var was = stage();
      S.page = p;
      if (p === 'member' && !S.signed) { S.signed = true; if (S.watch.indexOf(S.sector) < 0) S.watch.unshift(S.sector); }
      busy = false;
      render(focus);
      if (!reduce && !still) { app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter'); }
      if (was !== stage()) noteIdx = 0;
      emit();
    }
    function setView(v) {
      closeLayer(false);
      if (S.page !== 'member') { S.view = v; setPage('member', true); return; }
      if (METRICS[v] && v !== S.view) { S.sort = v === 'rankings' ? 'rank' : 'val'; S.dir = 1; }
      S.view = v;
      charts = {};
      patch('side', SideNav()); patch('view', ViewHTML());
      var sc = $('.mb-s'); sc.scrollTop = 0;
      var p = $('.mb-p'); if (!reduce) { p.classList.remove('enter'); void p.offsetWidth; p.classList.add('enter'); }
      drawChart('main', cur(), S.tf);
      var h = $('.mb-p h1'); if (h) h.focus({ preventScroll: true });
      placeNotes(); emit();
    }
    function select(sid) {
      S.sector = sid;
      $$('.two tr[data-row]').forEach(function (r) { var on = r.getAttribute('data-row') === sid; r.classList.toggle('sel', on); var b = r.querySelector('.c-name button'); if (b) b.setAttribute('aria-pressed', on); });
      refreshDetail();
    }
    function toggleStar(sid) {
      var i = S.watch.indexOf(sid), n = D.get(sid).name;
      if (i > -1) { S.watch.splice(i, 1); S.undo = { id: sid, at: i }; toast(n + ' removed from your watchlist', ['undo', sid], 'Undo'); }
      else { S.watch.push(sid); toast(n + ' added to your watchlist'); }
      refreshWatch();
    }
    function emit() { if (opts.onChange) opts.onChange({ stage: stage(), page: S.page, view: S.view, sector: S.sector, layer: layer, note: noteIdx }); }

    /* ---------- Tools menu ---------- */
    function menuBtn() { return $('.hd-nav [data-act="menu"]'); }
    function closeMenu() { var m = $('[data-r="menu"]'); if (m && !m.hidden) { m.hidden = true; menuBtn().setAttribute('aria-expanded', 'false'); } }
    function toggleMenu() {
      var m = $('[data-r="menu"]'); if (!m) return;
      if (!menuBtn().offsetWidth) { openLayer('mobile'); return; }
      m.hidden = !m.hidden; menuBtn().setAttribute('aria-expanded', String(!m.hidden));
      if (!m.hidden && !still) { var sc = $('.scroll'); if (sc) sc.scrollTop = 0; }
    }

    /* ---------- Signup (simulated) ---------- */
    function validate(which) {
      var e = $('[data-f="email"]'), p = $('[data-f="pw"]'), ok = true;
      function set(inp, msg, hint) {
        var er = root.getElementById(inp.getAttribute('aria-describedby'));
        inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
        er.innerHTML = msg ? Icon('help') + '<b>' + msg + '</b>' : hint || '';
        if (msg) ok = false;
      }
      if (!which || which === 'email') set(e, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.value) ? '' : e.value ? 'Enter an email like name@example.com' : 'Enter your email');
      if (!which || which === 'pw') set(p, p.value.length >= 8 ? '' : 'Use at least 8 characters', '<span>At least 8 characters</span>');
      return ok;
    }
    function submit() {
      if (busy) return;
      if (!validate()) { var bad = $('[aria-invalid="true"]'); if (bad) bad.focus(); return; }
      busy = true;
      // Demo only: empty the fields right away. Nothing is kept or sent.
      $('[data-f="email"]').value = ''; $('[data-f="pw"]').value = '';
      var b = $('[data-k="submit"]'), s = cur();
      b.classList.add('load'); b.setAttribute('aria-disabled', 'true'); b.innerHTML = '<i class="spin"></i><span>Creating your account…</span>';
      later(function () {
        if (S.page !== 'signup') return;
        b.classList.remove('load'); b.classList.add('done'); b.innerHTML = Icon('check') + '<span>' + esc(s.name) + ' saved</span>';
        later(function () { if (S.page === 'signup') finish(); }, reduce ? 500 : 850);
      }, reduce ? 300 : 950);
    }
    function finish() {
      var n = cur().name;
      if (S.signed && S.watch.indexOf(S.sector) < 0) S.watch.unshift(S.sector);
      S.view = 'overview'; S.dashTf = '1M';
      setPage('member', true);
      toast('Welcome. ' + n + ' is on your watchlist.', ['detail', S.sector], 'View');
    }

    /* ---------- Annotations ---------- */
    function placeNotes() {
      if (!notesOn || still) { notesEl.innerHTML = ''; return; }
      var list = NOTES[stage()], b = sx.getBoundingClientRect(), h = '';
      if (!notesEl.children.length || notesEl.getAttribute('data-s') !== stage()) {
        notesEl.setAttribute('data-s', stage());
        notesEl.innerHTML = '<i class="ring"></i>' + list.map(function (n, i) { return '<button type="button" tabindex="-1" class="dot" data-act="note" data-v="' + i + '"><span>' + (i + 1) + '</span></button>'; }).join('');
      }
      list.forEach(function (n, i) {
        var dot = notesEl.querySelector('.dot[data-v="' + i + '"]'), a = anchor(n), on = i === noteIdx;
        var r = a && a.getBoundingClientRect(), vis = !!r && r.width > 0 && !layer;
        var ring = notesEl.querySelector('.ring');
        if (vis) {
          // Visible region for this block: below the sticky header if it scrolls.
          var sc = a.closest('.scroll'), pinned = a.closest('.hd, .sd, .tb'), top = sc && !pinned ? sc.getBoundingClientRect().top - b.top + ($('.hd') ? $('.hd').offsetHeight : 0) : 0;
          var x = Math.max(18, Math.min(b.width - 18, r.left - b.left + (n.px ? n.px * r.width : r.width > 300 ? -4 : -10))), y = r.top - b.top + (n.py ? n.py * r.height : 4);
          if (y < top + 20 && r.bottom - b.top > top + 60) y = top + 20;   // keep the number in view on tall blocks
          vis = y >= top + 4 && y < b.height;
          dot.style.transform = 'translate(' + x + 'px,' + y + 'px)';
          if (on) { ring.style.cssText = 'left:' + (r.left - b.left - 4) + 'px;top:' + (r.top - b.top - 4) + 'px;width:' + (r.width + 8) + 'px;height:' + (r.height + 8) + 'px'; }
        }
        dot.hidden = !vis; dot.classList.toggle('on', on);
        if (on) ring.hidden = !vis;
      });
    }
    function anchor(n) {
      return $$('.app [data-n="' + n.at + '"]').filter(function (e) { return e.offsetWidth; })[0] || (n.at === 'tools' ? $('.hd-burger') : n.at === 'nav' ? $('.tb-burger') : null);
    }
    function showNote(i, silent) {
      var list = NOTES[stage()];
      noteIdx = (i + list.length) % list.length;
      if (layer) closeLayer(false);
      if (S.page === 'member' && S.view !== 'overview') setView('overview');
      var a = anchor(list[noteIdx]), sc = $('.scroll');
      if (a && sc && sc.contains(a) && !a.closest('.hd')) {
        var r = a.getBoundingClientRect(), b = sc.getBoundingClientRect(), hd = $('.hd') ? 72 : 12;
        if (r.top < b.top + hd || (r.bottom > b.bottom && r.top > b.top + hd + 24)) sc.scrollTop += r.top - b.top - hd - 12;
      }
      placeNotes();
      if (!silent) emit();
    }

    /* ---------- Events ---------- */
    var ACT = {
      home: function () { setPage('home', true); },
      go: function (e) { setPage(PAGE_OF[e.getAttribute('data-v')], true); },
      dash: function () { setPage('member', true); },
      join: function () { setPage('signup', true); },
      save: function () { setPage('signup', true); },
      skip: function () { finish(); },
      open: function (e) { S.sector = e.getAttribute('data-id'); S.all = D.get(S.sector).rank > 10; S.group = ''; S.sort = 'rank'; S.dir = 1; S.tf = '1M'; setPage('rankings', true); },
      menu: toggleMenu,
      tool: function (e) {
        var t = e.getAttribute('data-id');
        if (t.indexOf('x-') === 0) { toast('Not built in this demo. It would open in this same layout.'); return; }
        if (t === 'breadth') t = 'market';
        if (S.page === 'member') { setView(t); return; }
        if (t === 'rankings') { setPage('rankings', true); return; }
        if (t === 'library') { goResearch(); return; }
        // Member tools stay open to visitors in the demo.
        S.view = t; if (METRICS[t]) { S.sort = 'val'; S.dir = 1; } setPage('member', true);
        toast('Opened with a demo account.');
      },
      'nav-research': function () { goResearch(); },
      want: function (e) { S.want = e.getAttribute('data-v'); $$('.wt button').forEach(function (b) { b.setAttribute('aria-pressed', b === e); }); patch('want', Want()); },
      select: function (e) { select(e.getAttribute('data-id')); },
      tf: function (e) { S.tf = e.getAttribute('data-v'); press('tf', S.tf); refreshTable(); refreshDetail(); },
      dtf: function (e) { S.dashTf = e.getAttribute('data-v'); press('dtf', S.dashTf); dashTable(); patch('dwatch', Watchlist()); },
      alf: function (e) { S.alertF = e.getAttribute('data-v'); press('alf', S.alertF); patch('valerts', AlertsList()); },
      sort: function (e) { var k = e.getAttribute('data-v'); if (S.sort === k) S.dir = -S.dir; else { S.sort = k; S.dir = 1; } if ($('[data-r="dtable"]')) dashTable(); else refreshTable(); },
      all: function () { S.all = !S.all; refreshTable(); placeNotes(); },
      view: function (e) { setView(e.getAttribute('data-v')); },
      layer: function (e) { openLayer(e.getAttribute('data-v'), e.getAttribute('data-k')); },
      close: function () { closeLayer(); emit(); },
      detail: function (e) { S.sector = e.getAttribute('data-id'); if (S.page === 'member') S.tf = S.view === 'overview' ? S.dashTf : S.tf; openLayer('detail', e.getAttribute('data-k')); },
      pick: function (e) { var s = e.getAttribute('data-id'); S.sector = s; if (METRICS[S.view]) { closeLayer(false); if (D.get(s).rank > 10) S.all = true; S.group = ''; setView(S.view); } else openLayer('detail'); },
      article: function (e) { S.article = e.getAttribute('data-id'); openLayer('article', e.getAttribute('data-k')); },
      star: function (e) { toggleStar(e.getAttribute('data-id')); },
      undo: function () { if (S.undo && S.watch.indexOf(S.undo.id) < 0) { S.watch.splice(S.undo.at, 0, S.undo.id); refreshWatch(); } toasts.innerHTML = ''; },
      mvw: function (e) { var i = S.watch.indexOf(e.getAttribute('data-id')), j = i + +e.getAttribute('data-v'); if (j < 0 || j >= S.watch.length) return; S.watch.splice(j, 0, S.watch.splice(i, 1)[0]); flip('vwatch', Watchlist(true)); },
      peek: function (e) { var p = $('[data-f="pw"]'), on = p.type === 'password'; p.type = on ? 'text' : 'password'; e.setAttribute('aria-pressed', on); e.setAttribute('aria-label', on ? 'Hide password' : 'Show password'); e.innerHTML = Icon(on ? 'eyeoff' : 'eye'); },
      fill: function () { if (busy) return; $('[data-f="email"]').value = 'alex@example.com'; $('[data-f="pw"]').value = 'demo-only'; validate(); $('[data-k="submit"]').focus(); },
      ovplay: function () { ov.play = !ov.play; if (ov.play && ov.i === OV.length - 1) ov.i = 0; patch('ov', OvSlide()); ovTick(); },
      ovgo: function (e) { ov.i = +e.getAttribute('data-v'); ov.play = false; patch('ov', OvSlide()); ovTick(); },
      'reset-show': function () { Object.keys(S.show).forEach(function (k) { S.show[k] = true; }); $$('.cz input').forEach(function (i) { i.checked = true; }); refreshOverview(); },
      logout: function () { restart(); },
      note: function (e) { showNote(+e.getAttribute('data-v')); }
    };
    function press(act, v) { $$('[data-act="' + act + '"]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === v); }); }
    function dashTable() { flip('dtable', StrengthTable('rankings', { tf: S.dashTf, limit: 6, act: 'detail', star: true, spark: true })); }
    function refreshOverview() { if (S.page === 'member' && S.view === 'overview') { patch('view', ViewHTML()); placeNotes(); } }
    function goResearch() {
      S.want = 'research';
      if (S.page !== 'home') setPage('home', true); else { closeLayer(false); closeMenu(); patch('want', Want()); $$('.wt button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === 'research'); }); }
      var w = $('[data-r="want-sec"]'), sc = $('.scroll'); sc.scrollTo({ top: w.offsetTop - 80, behavior: reduce ? 'auto' : 'smooth' });
      var t = $('.wt [data-v="research"]'); if (t) t.focus({ preventScroll: true });
    }
    function restart() {
      timers.forEach(clearTimeout); timers = []; toasts.innerHTML = ''; layers.innerHTML = ''; layer = null; app.inert = false; opener = null;
      S = freshState(); noteIdx = 0; setPage('home', false);
    }

    if (!still) {
      sx.addEventListener('click', function (e) {
        var t = e.target.closest('[data-act]');
        if (!t || !e.target.closest('[data-act="menu"], .menu')) closeMenu();
        if (!t || t.disabled) return;
        ACT[t.getAttribute('data-act')](t);
      });
      sx.addEventListener('change', function (e) {
        var t = e.target, c = t.getAttribute('data-ch');
        if (c === 'group') { S.group = t.value; refreshTable(); }
        if (c === 'cmp') { S.cmp[+t.getAttribute('data-i')] = t.value; patch('want', Want()); }
        if (c === 'show') { S.show[t.getAttribute('data-i')] = t.checked; refreshOverview(); }
      });
      sx.addEventListener('input', function (e) {
        if (e.target.getAttribute('data-ch') === 'q') patch('cmd', SearchResults(e.target.value));
        var f = e.target.getAttribute('data-f'); if (f && e.target.getAttribute('aria-invalid') === 'true') validate(f);
      });
      sx.addEventListener('submit', function (e) { e.preventDefault(); submit(); });
      // Hovering or focusing a preview row updates the insight; clicking opens it.
      var hov = function (e) {
        var t = e.target.closest && e.target.closest('[data-hov]');
        if (!t || t.getAttribute('data-hov') === S.sector) return;
        S.sector = t.getAttribute('data-hov');
        $$('.pv-l button').forEach(function (b) { b.classList.toggle('sel', b === t); });
        patch('pv-i', PreviewInsight());
      };
      sx.addEventListener('pointerover', hov); sx.addEventListener('focusin', hov);
      sx.addEventListener('keydown', function (e) {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && S.page === 'member') { e.preventDefault(); if (layer !== 'search') openLayer('search'); return; }
        if (e.key === 'Escape') {
          var m = $('[data-r="menu"]');
          if (layer) { e.preventDefault(); e.stopPropagation(); closeLayer(); emit(); }
          else if (m && !m.hidden) { e.preventDefault(); e.stopPropagation(); closeMenu(); menuBtn().focus(); }
        }
        if (layer === 'search') {
          var o = $$('.cmd-r [role="option"]'), i = o.indexOf(root.activeElement);
          if (e.key === 'ArrowDown' && o.length) { e.preventDefault(); o[Math.min(o.length - 1, i + 1)].focus(); }
          if (e.key === 'ArrowUp' && o.length) { e.preventDefault(); if (i <= 0) $('.cmd-i input').focus(); else o[i - 1].focus(); }
          if (e.key === 'Enter' && i < 0 && o.length && e.target.matches('input')) { e.preventDefault(); o[0].click(); }
        }
        if (layer && e.key === 'Tab') {
          var f = [].slice.call(layers.querySelectorAll('button:not([disabled]),input,select,summary,[tabindex="0"]')).filter(function (x) { return x.offsetWidth; });
          if (!f.length) return;
          var a = root.activeElement;
          if (e.shiftKey && (a === f[0] || f.indexOf(a) < 0)) { e.preventDefault(); f[f.length - 1].focus(); }
          else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
        }
      });
      if ('ResizeObserver' in window) new ResizeObserver(function () { placeNotes(); }).observe(sx);
    }

    if (opts.state) Object.keys(opts.state).forEach(function (k) { S[k] = opts.state[k]; });
    S.page = PAGE_OF[opts.stage || 'discover'];
    if (S.page === 'member') { S.signed = true; if (!S.watch.length) S.watch = [S.sector]; }
    render(false);
    if (opts.menu) { var mm = $('[data-r="menu"]'); mm.hidden = false; menuBtn().setAttribute('aria-expanded', 'true'); }
    if (opts.layer) openLayer(opts.layer);

    return {
      root: root,
      go: function (k) { if (stage() === k && !layer) return; if (stage() === k) { closeLayer(false); return; } if (k === 'return') S.view = 'overview'; setPage(PAGE_OF[k], false); },
      stage: stage,
      restart: restart,
      notes: function (on) { notesOn = on; sx.classList.toggle('is-notes', on); if (on) { notesEl.innerHTML = ''; showNote(noteIdx, true); } else placeNotes(); },
      note: function (i) { showNote(i); },
      noteIndex: function () { return noteIdx; },
      refresh: placeNotes,
      // Lets a surrounding dialog send Escape here first.
      closeTop: function () { if (!layer) return false; closeLayer(); emit(); return true; },
      scroll: function (y) { var s = $('.scroll'); if (!s) return 0; if (y !== undefined) s.scrollTop = y; return s.scrollTop; }
    };
  }

  window.SectorEdgeDemo = { create: create, NOTES: NOTES, STAGES: STAGES };
})();
