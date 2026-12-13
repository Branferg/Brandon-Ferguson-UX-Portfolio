/* =========================================================
   SECTOR EDGE PROTOTYPE — shared sample data
   Everything here is invented for this portfolio. No live market
   data, no proprietary scores, no real methodology.

   One table drives every screen: the homepage preview, rankings,
   signup card, dashboard, watchlist, alerts and tool views. Ranks
   and rank changes are always computed from the scores, so a
   sector can never say one thing on one screen and another on
   the next.

   Row: name, group, score now, score 1 week ago, 1 month ago,
        3 months ago, trading volume vs. average (1W, 1M, 3M)
   ========================================================= */
(function () {
  'use strict';

  var ROWS = [
    ['Semiconductors', 'Technology', 96, 95, 90, 82, 0.6, 1.1, 0.9],
    ['Banks', 'Financials', 91, 88, 77, 66, 0.9, 1.5, 0.9],
    ['Insurance', 'Financials', 87, 89, 81, 72, 1.3, 1.8, 1.0],
    ['Software', 'Technology', 82, 83, 93, 92, 0.7, 1.1, 1.2],
    ['Utilities', 'Energy and utilities', 76, 78, 86, 88, 1.5, 1.5, 1.1],
    ['Aerospace', 'Industrials', 74, 70, 62, 85, 0.6, 1.2, 1.1],
    ['Telecom', 'Real estate and media', 72, 69, 74, 79, 0.9, 2.0, 0.9],
    ['Machinery', 'Industrials', 70, 67, 73, 57, 2.3, 0.8, 1.7],
    ['Capital Markets', 'Financials', 69, 68, 56, 46, 2.1, 0.7, 0.9],
    ['Medical Devices', 'Health care', 67, 63, 58, 84, 0.8, 1.1, 0.8],
    ['IT Services', 'Technology', 66, 71, 69, 65, 2.6, 1.1, 0.9],
    ['Building Products', 'Industrials', 65, 66, 70, 74, 1.4, 0.8, 1.1],
    ['Biotech', 'Health care', 63, 61, 53, 80, 1.2, 0.9, 1.0],
    ['Electrical Equipment', 'Industrials', 62, 60, 72, 83, 1.7, 0.7, 0.8],
    ['Pharmaceuticals', 'Health care', 60, 64, 63, 56, 1.0, 1.1, 1.8],
    ['Networking Gear', 'Technology', 58, 58, 46, 81, 1.1, 1.0, 0.9],
    ['Health Insurers', 'Health care', 57, 62, 64, 61, 1.3, 0.8, 0.9],
    ['Household Goods', 'Consumer', 56, 59, 51, 33, 0.6, 1.8, 1.1],
    ['Waste Services', 'Industrials', 54, 55, 45, 55, 1.2, 1.3, 1.6],
    ['Restaurants', 'Consumer', 53, 50, 57, 54, 0.9, 1.1, 1.0],
    ['Entertainment', 'Real estate and media', 52, 54, 60, 35, 2.6, 0.9, 0.8],
    ['Food and Beverage', 'Consumer', 49, 51, 48, 60, 2.6, 1.2, 0.8],
    ['Hardware', 'Technology', 48, 49, 38, 62, 0.6, 0.9, 1.1],
    ['Rail and Freight', 'Industrials', 47, 47, 34, 58, 1.4, 1.6, 0.9],
    ['Water Utilities', 'Energy and utilities', 45, 42, 49, 68, 1.6, 1.1, 1.1],
    ['Specialty Retail', 'Consumer', 44, 41, 47, 38, 1.4, 0.7, 1.1],
    ['Consumer Lending', 'Financials', 43, 46, 52, 20, 1.4, 1.4, 1.8],
    ['Packaging', 'Materials', 41, 40, 50, 23, 2.0, 0.9, 1.2],
    ['Data Centers', 'Real estate and media', 39, 39, 41, 50, 1.0, 0.9, 0.9],
    ['Online Retail', 'Consumer', 38, 35, 54, 53, 2.7, 2.1, 0.9],
    ['Industrial Gases', 'Materials', 36, 37, 24, 13, 2.2, 1.5, 0.8],
    ['Travel and Leisure', 'Consumer', 35, 32, 35, 49, 1.3, 0.8, 1.2],
    ['Homebuilders', 'Consumer', 34, 33, 44, 36, 1.1, 0.8, 0.8],
    ['Advertising', 'Real estate and media', 32, 28, 43, 15, 0.8, 1.7, 1.2],
    ['Chemicals', 'Materials', 31, 36, 36, 25, 1.4, 1.2, 1.0],
    ['Natural Gas', 'Energy and utilities', 29, 26, 30, 32, 1.8, 0.9, 1.5],
    ['Airlines', 'Industrials', 27, 29, 29, 34, 0.6, 1.2, 0.9],
    ['Apparel', 'Consumer', 26, 24, 22, 37, 0.8, 1.4, 1.0],
    ['Office Real Estate', 'Real estate and media', 25, 27, 21, 29, 1.5, 2.1, 1.5],
    ['Steel', 'Materials', 23, 25, 31, 6, 2.0, 1.2, 1.0],
    ['Autos', 'Consumer', 22, 20, 28, 39, 0.9, 0.8, 0.8],
    ['Solar', 'Energy and utilities', 21, 23, 20, 12, 1.6, 2.5, 0.8],
    ['Oil Services', 'Energy and utilities', 18, 16, 27, 11, 2.3, 1.0, 1.2],
    ['Gold Miners', 'Materials', 17, 15, 23, 7, 2.5, 1.1, 0.8],
    ['Coal', 'Energy and utilities', 16, 13, 11, 5, 0.8, 0.7, 1.2]
  ];

  // Trading days back for each timeframe, and which column holds that score.
  var TF = {
    '1W': { days: 5,  step: 1, col: 3, vol: 6, word: 'this week' },
    '1M': { days: 20, step: 2, col: 4, vol: 7, word: 'this month' },
    '3M': { days: 60, step: 5, col: 5, vol: 8, word: 'in 3 months' }
  };

  function ranksOf(col) {
    return ROWS.map(function (r) {
      return 1 + ROWS.filter(function (o) { return o[col] > r[col]; }).length;
    });
  }
  var ranks = { now: ranksOf(2), '1W': ranksOf(3), '1M': ranksOf(4), '3M': ranksOf(5) };

  // Small repeatable wobble, so a chart looks the same on every visit.
  function wobble(seed, n) {
    var x = Math.sin(seed * 91.7 + n * 47.3) * 10000;
    return (x - Math.floor(x)) - 0.5;
  }

  // Score on a given trading day. Passes exactly through the four table
  // values, so chart end points always match the rankings.
  function scoreAt(i, daysAgo) {
    var r = ROWS[i];
    var a = [[60, r[5]], [20, r[4]], [5, r[3]], [0, r[2]]];
    for (var k = 0; k < 3; k++) {
      var from = a[k], to = a[k + 1];
      if (daysAgo <= from[0] && daysAgo >= to[0]) {
        var t = (from[0] - daysAgo) / (from[0] - to[0]);
        var edge = Math.sin(Math.PI * t);            // no wobble at the anchors
        var v = from[1] + (to[1] - from[1]) * t + wobble(i + 1, daysAgo) * 7 * edge;
        return Math.max(1, Math.min(99, Math.round(v)));
      }
    }
    return r[2];
  }

  function dayLabel(d) {
    if (d === 0) return 'Today';
    if (d % 5 === 0) return d / 5 === 1 ? '1 week ago' : (d / 5) + ' weeks ago';
    return d === 1 ? '1 day ago' : d + ' trading days ago';
  }

  var sectors = ROWS.map(function (r, i) {
    return { id: r[0].toLowerCase().replace(/[^a-z]+/g, '-'), i: i, name: r[0], group: r[1], score: r[2], rank: ranks.now[i] };
  });
  var byId = {};
  sectors.forEach(function (s) { byId[s.id] = s; });

  window.SectorEdgeData = {
    TF: TF,
    sectors: sectors,
    groups: sectors.reduce(function (a, s) { if (a.indexOf(s.group) < 0) a.push(s.group); return a; }, []).sort(),
    get: function (id) { return byId[id]; },
    prevRank: function (s, tf) { return ranks[tf][s.i]; },
    // Positive = climbed that many places.
    move: function (s, tf) { return ranks[tf][s.i] - s.rank; },
    scoreChange: function (s, tf) { return s.score - ROWS[s.i][TF[tf].col]; },
    volume: function (s, tf) { return ROWS[s.i][TF[tf].vol]; },
    series: function (s, tf) {
      var out = [];
      for (var d = TF[tf].days; d >= 0; d -= TF[tf].step) out.push({ v: scoreAt(s.i, d), label: dayLabel(d) });
      return out;
    },

    // Sample index levels. Change is computed from the first and last point.
    markets: [
      { name: 'S&P 500',   pts: [5980, 5986, 5979, 5991, 5998, 5993, 6004, 6001, 6012, 6016] },
      { name: 'Nasdaq',    pts: [19400, 19436, 19421, 19470, 19462, 19508, 19540, 19525, 19561, 19594] },
      { name: 'Dow Jones', pts: [43900, 43918, 43882, 43860, 43871, 43840, 43852, 43826, 43838, 43812] }
    ],

    research: [
      { id: 'strength', topic: 'Sector strength', mins: 4, title: 'What a strength score can and can’t tell you',
        body: ['A strength score compares one sector with the rest of the market. It shows where money has been moving. It doesn’t say why, or what happens next.', 'Use it to narrow a long list, then look at the sector itself: how steady the move has been, and how many of its companies are taking part.'] },
      { id: 'rotation', topic: 'Market trends', mins: 6, title: 'How to spot a sector rotation early',
        body: ['Rotation means investors are moving from one part of the market to another. In the rankings, it looks like several related sectors climbing together while others slip.', 'One sector jumping for a week is common. A group climbing for a month is worth a closer look.'] },
      { id: 'breadth', topic: 'Market breadth', mins: 3, title: 'Market breadth in plain language',
        body: ['Breadth asks a simple question: how many are taking part? A market led by a few sectors can look healthy from a distance.', 'When most sectors sit in the upper half of the scale, strength is shared. When only a few do, it’s concentrated.'] },
      { id: 'watchlist', topic: 'Getting started', mins: 2, title: 'Building a watchlist you’ll actually use',
        body: ['Start with three to five sectors you already have a reason to follow. A short list is easier to check and easier to act on.', 'Review it once a month. Remove anything you’ve stopped opening.'] }
    ]
  };
})();
