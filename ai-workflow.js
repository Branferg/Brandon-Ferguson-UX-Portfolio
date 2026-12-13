/* How I work with AI: five activities, one shared detail area.
   Content comes from ai-approach-config.js.
   Wide screens: tabs over a shared panel, joined by a map that shows the
   way forward and the way back. Narrow screens: a vertical stepper, with
   the same detail area moved under whichever step is open. */
(function () {
  var root = document.getElementById('ai-workflow');
  var cfg = window.AI_APPROACH;
  if (!root || !cfg) return;
  var map = root.querySelector('.ap__map');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var narrow = window.matchMedia('(max-width: 900px)');
  var steps = cfg.steps, keys = Object.keys(cfg.tools);
  var NS = 'http://www.w3.org/2000/svg';
  var current = 0, open = true, entered = false;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  /* ---------- Illustrations (120 x 84) ----------
     Drawn in their finished state. `.is-play` runs each one from its
     messy start, so reduced motion and no animation both look complete. */
  var ART = {
    frame: function () {
      var from = [[-30, -8], [-22, 20], [14, -22], [36, 6], [26, 22], [-8, 26], [-40, 4], [8, -14]], s = '';
      for (var i = 0; i < 8; i++) {
        var a = (i / 8) * Math.PI * 2 + 0.39;
        s += '<circle class="f-dot" style="--dx:' + from[i][0] + 'px;--dy:' + from[i][1] + 'px;--k:' + i + '" cx="' + (60 + 28 * Math.cos(a)).toFixed(1) + '" cy="' + (42 + 28 * Math.sin(a)).toFixed(1) + '" r="2.6"/>';
      }
      return s + '<circle class="ln f-ring" cx="60" cy="42" r="14"/><circle class="f-core" cx="60" cy="42" r="5"/>';
    },
    clarify: function () {
      var p = [
        ['M12 18 C40 92 92 -14 58 30 C28 66 88 84 90 44 C92 12 48 6 102 42', 'M12 18 C26 18 34 22 42 30 C50 38 54 42 64 42 C76 42 90 42 102 42'],
        ['M12 42 C60 4 20 88 66 62 C104 38 60 10 40 34 C26 56 84 74 102 42', 'M12 42 C22 42 32 42 42 42 C50 42 56 42 64 42 C76 42 90 42 102 42'],
        ['M12 66 C34 -6 70 90 82 24 C88 2 30 22 46 56 C60 82 96 60 102 42', 'M12 66 C26 66 34 62 42 54 C50 46 54 42 64 42 C76 42 90 42 102 42']
      ];
      return p.map(function (d, i) {
        return '<path class="ln' + (i === 1 ? '' : ' dim') + '" d="' + d[1] + '"><animate attributeName="d" begin="indefinite" dur="1.5s" calcMode="spline" keyTimes="0;0.22;1" keySplines="0 0 1 1;0.6 0 0.15 1" values="' + d[0] + ';' + d[0] + ';' + d[1] + '"/></path>';
      }).join('') + '<path class="ln c-head" d="M96 34 L105 42 L96 50"/>';
    },
    prototype: function () {
      return '<rect class="ln p-win" x="27" y="12" width="66" height="60" rx="7"/>' +
        '<rect class="fl mid p-bit" style="--dx:-26px;--dy:-10px;--r:-14deg;--k:0" x="34" y="19" width="24" height="5" rx="2.5"/>' +
        '<rect class="fl low p-bit" style="--dx:24px;--dy:-16px;--r:12deg;--k:1" x="34" y="29" width="22" height="20" rx="4"/>' +
        '<rect class="fl mid p-bit" style="--dx:30px;--dy:6px;--r:16deg;--k:2" x="62" y="31" width="24" height="4" rx="2"/>' +
        '<rect class="fl low p-bit" style="--dx:22px;--dy:18px;--r:-10deg;--k:3" x="62" y="40" width="17" height="4" rx="2"/>' +
        '<g class="p-bit" style="--dx:-28px;--dy:14px;--r:10deg;--k:4"><rect class="fl p-btn" x="34" y="55" width="52" height="10" rx="5"/></g>';
    },
    slice: function () {
      var s = '<rect class="ln s-rest" x="18" y="8" width="84" height="68" rx="7"/>';
      [26, 50, 74].forEach(function (x, c) {
        [16, 36, 56].forEach(function (y) {
          s += c === 1 ? '<rect class="fl s-on" x="50" y="' + y + '" width="20" height="12" rx="3"/>' : '<rect class="fl s-rest" x="' + x + '" y="' + y + '" width="20" height="12" rx="3"/>';
        });
      });
      return s + '<path class="ln s-on s-link" d="M60 28 V36 M60 48 V56"/><rect class="ln s-cut" x="44" y="4" width="32" height="76" rx="7"/>';
    },
    iterate: function () {
      return '<g class="i-turn"><path class="ln" d="M60 8 A34 34 0 1 1 30.6 25"/><path class="ln" d="M21.2 28.4 L30.6 25 L32.3 34.9"/></g>' +
        '<g class="i-v1"><rect class="ln" x="45" y="27" width="30" height="30" rx="5"/><rect class="fl low" x="51" y="35" width="18" height="3.5" rx="1.75"/><rect class="fl low" x="51" y="42" width="18" height="3.5" rx="1.75"/></g>' +
        '<g class="i-v2"><rect class="fl" x="45" y="27" width="30" height="30" rx="7"/><path class="i-tick" d="M53 42.5 L58 47.5 L67.5 37.5"/></g>';
    }
  };
  function play(i) {
    var svg = items[i].svg;
    svg.classList.remove('is-play');
    if (reduce.matches) return;
    void svg.getBoundingClientRect();
    svg.classList.add('is-play');
    svg.querySelectorAll('animate').forEach(function (a) { if (a.beginElement) a.beginElement(); });
  }

  /* ---------- Build: steps ---------- */
  var list = el('div', 'ap__steps');
  var items = steps.map(function (s, i) {
    var item = el('div', 'ap-step');
    var btn = el('button', 'ap-step__btn');
    btn.type = 'button';
    btn.id = 'ap-' + s.id;
    btn.setAttribute('aria-controls', 'ap-detail');
    var tile = el('span', 'ap-step__tile');
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 120 84');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'ap-art ap-art--' + s.art);
    svg.innerHTML = ART[s.art]();
    tile.appendChild(svg);
    var copy = el('span', 'ap-step__copy');
    var name = el('span', 'ap-step__name');
    name.appendChild(el('span', 'ap-step__n', '0' + (i + 1)));
    name.appendChild(document.createTextNode(' '));
    name.appendChild(el('span', 'ap-step__t', s.title));
    copy.appendChild(name);
    copy.appendChild(document.createTextNode(' '));
    copy.appendChild(el('span', 'ap-step__line', s.line));
    btn.appendChild(tile);
    btn.appendChild(copy);
    item.appendChild(btn);
    list.appendChild(item);
    return { el: item, btn: btn, tile: tile, svg: svg };
  });

  /* ---------- Build: shared detail ---------- */
  var detail = el('div', 'ap__detail');
  detail.id = 'ap-detail';
  function cell(cls, label, field) {
    var c = el('div', 'ap-cell ' + cls);
    c.appendChild(el('p', 'aiw__k', label));
    var stack = el('div', 'ap-stack');
    steps.forEach(function (s) { stack.appendChild(el('p', '', s[field])); });
    c.appendChild(stack);
    detail.appendChild(c);
    return c;
  }
  cell('ap-cell--q', 'Key question', 'question');
  cell('ap-cell--me', 'My approach', 'approach');
  var aiCell = cell('ap-cell--ai', 'How AI helps', 'ai');

  var tray = el('div', 'ap-tools');
  tray.setAttribute('role', 'group');
  tray.setAttribute('aria-label', 'Tools I use here');
  var tip = el('div', 'ap-tip');
  tip.id = 'ap-tip';
  tip.setAttribute('role', 'tooltip');
  var tools = keys.map(function (k) {
    var t = cfg.tools[k];
    var b = el('button', 'ap-tool');
    b.type = 'button';
    var ic = el('span', 'ap-tool__tile' + (t.canvas ? ' ap-tool__tile--canvas' : ''));
    ic.style.setProperty('--tile', t.tile);
    ic.style.setProperty('--logo', t.scale * 100 + '%');
    var img = el('img');
    img.src = 'assets/tools/' + t.icon;
    img.alt = '';
    img.width = img.height = 32;
    ic.appendChild(img);
    b.appendChild(ic);
    b.appendChild(el('span', 'ap-tool__name', t.name));
    tray.appendChild(b);
    return { key: k, btn: b, at: 0 };
  });
  tray.appendChild(tip);
  aiCell.appendChild(tray);

  /* ---------- Build: the map's lines ---------- */
  var lines = document.createElementNS(NS, 'svg');
  lines.setAttribute('class', 'ap__lines');
  lines.setAttribute('aria-hidden', 'true');
  var note = root.querySelector('.ap__back');
  map.textContent = '';
  map.appendChild(lines);
  map.appendChild(list);
  map.appendChild(detail);
  map.appendChild(note);

  var geo = [], RAIL = 34;
  function route(a, b) {
    var p = geo[a], q = geo[b];
    if (b > a) return 'M' + p.cx + ' ' + p.cy + ' H' + q.cx;
    return 'M' + p.cx + ' ' + p.top + ' V' + (RAIL + 12) + ' Q' + p.cx + ' ' + RAIL + ' ' + (p.cx - 12) + ' ' + RAIL + ' H' + (q.cx + 12) + ' Q' + q.cx + ' ' + RAIL + ' ' + q.cx + ' ' + (RAIL + 12) + ' V' + (q.top - 5);
  }
  function drawMap() {
    if (narrow.matches) { lines.textContent = ''; placeTools(); return; }
    var m = map.getBoundingClientRect();
    geo = items.map(function (it) {
      /* Offsets, not rects, so a hovered or entering tile can't skew it */
      var x = it.el.offsetLeft, w = it.tile.offsetWidth, y = list.offsetTop;
      return { l: x, r: x + w, cx: Math.round(x + w / 2), cy: Math.round(y + it.tile.offsetHeight / 2), top: y };
    });
    lines.setAttribute('viewBox', '0 0 ' + m.width + ' ' + 260);
    lines.setAttribute('width', m.width);
    lines.setAttribute('height', 260);
    var h = '', n = geo.length;
    for (var i = 0; i < n - 1; i++) {
      h += '<path class="go" d="M' + (geo[i].r + 10) + ' ' + geo[i].cy + ' H' + (geo[i + 1].l - 10) + '"/>';
      h += '<path class="tip" d="M' + (geo[i].cx - 4) + ' ' + (geo[i].top - 10) + ' l4 5 l4 -5"/>';
      if (i) h += '<path class="back" d="M' + geo[i].cx + ' ' + (RAIL + 4) + ' V' + (geo[i].top - 6) + '"/>';
    }
    h += '<path class="back" d="' + route(n - 1, 0) + '"/><path class="streak" pathLength="1" d="M0 0"/>';
    lines.innerHTML = h;
    note.style.setProperty('--from', geo[0].cx + 14 + 'px');
    mark();
    placeTools();
  }
  function mark() {
    if (narrow.matches || !geo.length) return;
    var s = items[current].el;
    detail.style.setProperty('--mx', s.offsetLeft + 'px');
    detail.style.setProperty('--mw', s.offsetWidth + 'px');
  }
  function travel(a, b) {
    if (a === b || narrow.matches || reduce.matches) return;
    var s = lines.querySelector('.streak');
    if (!s || !s.animate) return;
    s.setAttribute('d', route(a, b));
    s.animate([{ strokeDashoffset: 0.3, opacity: 1 }, { strokeDashoffset: -0.9, opacity: 1, offset: 0.92 }, { strokeDashoffset: -1, opacity: 0 }], { duration: 420 + Math.abs(a - b) * 90, easing: 'cubic-bezier(0.5, 0, 0.2, 1)' });
  }

  /* ---------- Tools: shared ones stay, others fade or slide in ---------- */
  function placeTools() {
    var w = tray.clientWidth;
    if (!w) return;
    var use = steps[current].tools, size = Math.min(96, w / 3), n = 0;
    tray.style.setProperty('--slot', size + 'px');
    tools.forEach(function (t) {
      var on = use.indexOf(t.key) > -1;
      if (on) {
        t.at = n++ * size;
        t.btn.style.setProperty('--x', t.at + 'px');
      }
      t.btn.classList.toggle('is-on', on);
    });
  }
  var tipFor = null;
  function showTip(t) {
    if (!t.btn.classList.contains('is-on')) return;
    if (tipFor) tipFor.btn.removeAttribute('aria-describedby');
    tipFor = t;
    tip.textContent = cfg.tools[t.key].use;
    tip.style.setProperty('--ax', t.at + 22 + 'px');
    t.btn.setAttribute('aria-describedby', 'ap-tip');
    tip.classList.add('is-on');
  }
  function hideTip() {
    if (tipFor) tipFor.btn.removeAttribute('aria-describedby');
    tipFor = null;
    tip.classList.remove('is-on');
  }
  tools.forEach(function (t) {
    var was = false;
    t.btn.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') showTip(t); });
    t.btn.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hideTip(); });
    t.btn.addEventListener('pointerdown', function (e) { was = e.pointerType !== 'mouse' && tipFor === t; });
    t.btn.addEventListener('focus', function () { showTip(t); });
    t.btn.addEventListener('blur', hideTip);
    t.btn.addEventListener('click', function () { if (was) hideTip(); else showTip(t); was = false; });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideTip(); });
  document.addEventListener('pointerdown', function (e) { if (tipFor && !tray.contains(e.target)) hideTip(); });

  /* ---------- State ---------- */
  function render() {
    var v = narrow.matches;
    items.forEach(function (it, n) {
      var on = n === current && (open || !v);
      it.el.classList.toggle('is-on', on);
      if (v) {
        it.btn.removeAttribute('role');
        it.btn.removeAttribute('aria-selected');
        it.btn.removeAttribute('tabindex');
        it.btn.setAttribute('aria-expanded', String(on));
      } else {
        it.btn.setAttribute('role', 'tab');
        it.btn.removeAttribute('aria-expanded');
        it.btn.setAttribute('aria-selected', String(on));
        it.btn.tabIndex = on ? 0 : -1;
      }
    });
    detail.querySelectorAll('.ap-stack').forEach(function (s) {
      [].forEach.call(s.children, function (p, n) { p.classList.toggle('is-on', n === current); });
    });
    detail.setAttribute('aria-labelledby', items[current].btn.id);
    detail.setAttribute('role', v ? 'region' : 'tabpanel');
    detail.hidden = v && !open;
    if (v) list.removeAttribute('role'); else { list.setAttribute('role', 'tablist'); list.setAttribute('aria-label', 'My process'); }
    items.forEach(function (it) { if (v) it.el.removeAttribute('role'); else it.el.setAttribute('role', 'presentation'); });
    var home = v ? items[current].el : map;
    if (detail.parentNode !== home) {
      if (v) home.appendChild(detail); else map.insertBefore(detail, note);
    }
    hideTip();
    placeTools();
    mark();
  }
  function choose(i, focus) {
    var was = current, btn = items[i].btn;
    if (narrow.matches) {
      open = i === current ? !open : true;
      current = i;
      var y = btn.getBoundingClientRect().top;
      render();
      /* Keep the tapped step where the finger is when an earlier one closes */
      window.scrollBy({ top: btn.getBoundingClientRect().top - y, behavior: 'instant' });
      if (open) play(i);
      return;
    }
    current = i;
    render();
    travel(was, i);
    play(i);
    if (focus) btn.focus();
  }
  items.forEach(function (it, i) { it.btn.addEventListener('click', function () { choose(i); }); });
  list.addEventListener('keydown', function (e) {
    if (narrow.matches || e.metaKey || e.ctrlKey || e.altKey) return;
    var n = items.length, to = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    choose((to + n) % n, true);
  });

  function layout() { open = true; render(); drawMap(); }
  layout();
  if (narrow.addEventListener) narrow.addEventListener('change', layout);
  window.addEventListener('resize', drawMap);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawMap);

  /* ---------- Entrance, once ---------- */
  if (reduce.matches || !('IntersectionObserver' in window)) return;
  root.classList.add('is-wait');
  var io = new IntersectionObserver(function (entries) {
    if (!entries.some(function (e) { return e.isIntersecting; })) return;
    io.disconnect();
    root.classList.remove('is-wait');
    root.classList.add('is-in');
    play(current);
  }, { rootMargin: '0px 0px -25% 0px' });
  io.observe(map);
})();
