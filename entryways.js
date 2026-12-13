/* =========================================================
   ENTRYWAYS — case study interactions (strategy-first, v5)
   Reveals, count-ups and the mobile menu come from script.js /
   ask-ramsey.js; progress, chapter rail, tabs and [data-cs-once]
   from case-shell.js. This file adds:
     · 02 the feed moment (scroll eases to the hook, once in view)
     · 04 the six-stage journey (perspective toggle, play-through)
     · 06 Think / Believe / Act highlights on the live results page
     · 09 the scroll-linked reframe
     · 10 brief-to-build workflow, shared-components demo, dev slots
     · hero loops idle while off screen
   Everything degrades to a readable, finished state without JS.
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  function $(id) { return document.getElementById(id); }
  function restart(n, c) { n.classList.remove(c); void n.offsetWidth; n.classList.add(c); }
  function onView(node, fn, threshold) {
    if (!node) return;
    if (!hasIO) { fn(); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { fn(); io.disconnect(); } });
    }, { threshold: threshold || 0.4 });
    io.observe(node);
  }

  /* ---------- 02: the feed moment ---------- */
  function initFeed() {
    var root = $('ewFeed'), track = $('ewFeedTrack'), hook = $('ewHook'), btn = $('ewFeedReplay');
    if (!root) return;
    var beats = [].slice.call(root.querySelectorAll('.ew-feedx__beats li'));
    var timers = [];
    function target() {
      var phone = track.parentElement;
      return Math.max(0, hook.offsetTop - (phone.clientHeight - hook.offsetHeight) / 2);
    }
    function finish() {
      track.style.transition = 'none';
      track.style.transform = 'translateY(' + -target() + 'px)';
      root.classList.add('is-focus');
      root.classList.remove('is-play');
    }
    function play() {
      timers.forEach(clearTimeout); timers = [];
      if (reduceMotion) { finish(); return; }
      root.classList.remove('is-focus');
      root.classList.add('is-play');
      beats.forEach(function (b) { b.classList.remove('is-on'); });
      track.style.transition = 'none';
      track.style.transform = 'translateY(0)';
      void track.offsetWidth;
      // Easing that starts quick and settles: the scroll slows as the hook arrives.
      track.style.transition = 'transform 2.6s cubic-bezier(0.22, 0.61, 0.18, 1)';
      track.style.transform = 'translateY(' + -target() + 'px)';
      beats.forEach(function (b, i) { timers.push(setTimeout(function () { b.classList.add('is-on'); }, 250 + i * 700)); });
      timers.push(setTimeout(function () { root.classList.add('is-focus'); }, 2300));
      timers.push(setTimeout(function () { root.classList.remove('is-play'); }, 3400));
    }
    finish(); // readable end state until it's seen
    btn.addEventListener('click', play);
    onView(root, play, 0.45);
    window.addEventListener('resize', function () { if (!root.classList.contains('is-play')) finish(); });
  }

  /* ---------- 04: the journey ----------
     Six stages × two perspectives. Stage 1 shows an HTML feed; stages
     2–6 show live Time Debt Owns screens (variants where useful). */
  var JOURNEY = [
    { feed: true,
      think: '“I’m just scrolling.”',
      customer: [['What they do', 'Come across relevant financial content in their feed.'], ['What they want', 'Entertainment, discovery, casual interest.']],
      design: [['Responsibility', 'Create a chance for relevant content to reach them. <b>Content teams own this step;</b> my work starts where the clip points.'], ['Principles', '<span class="ew-jr__tags"><i>Relevance</i><i>Attention</i></span>']] },
    { src: 'ew-time-intro', alt: 'Time Debt Owns intro: How much time does your debt own? Part of every paycheck is already spoken for. Let’s Find Out, About 30 seconds, Free, No sign-up',
      think: '“Wait. What about me?”',
      customer: [['What they do', 'A question turns the content toward their own life: <b>how much time does my debt own?</b>'], ['What they want', 'Self-discovery, comparison, a little validation.']],
      design: [['Responsibility', 'A clear, personally relevant promise. “About 30 seconds · Free · No sign-up” removes the three reasons to bounce.'], ['Principles', '<span class="ew-jr__tags"><i>Curiosity gap</i><i>Self-relevance</i><i>Information seeking</i></span>']] },
    { src: 'ew-time-q1-pay', alt: 'Step 1 of 3: What’s your monthly take-home pay? A rough number is fine, with quick picks',
      variants: [
        { label: 'Pay', src: 'ew-time-q1-pay', alt: 'Step 1 of 3: What’s your monthly take-home pay? A rough number is fine. $5,000 entered with quick picks from $4,000 to $8,000' },
        { label: 'Debts', src: 'ew-time-q2-debts', alt: 'Step 2 of 4: Which debts do you pay on each month? We’ll only ask about the ones you pick. Credit cards and Car payment selected' },
        { label: 'Payments', src: 'ew-time-q3-payment', alt: 'Step 3 of 4: What’s your monthly payment on credit cards? What you pay, not just the minimum. Monthly payments only, not the balance' }
      ],
      think: '“Let’s find out.”',
      customer: [['What they do', 'Answer a few straightforward questions, mostly with taps.'], ['What they want', 'To get to their result.']],
      design: [['Responsibility', 'Just enough information for a meaningful result. “A rough number is fine,” quick picks, and “we’ll only ask about the ones you pick” (the step count grows from 3 to 4 only when needed).'], ['Principles', '<span class="ew-jr__tags"><i>Cognitive load</i><i>Progressive disclosure</i><i>Perceived effort</i><i>Goal progression</i></span>']] },
    { src: 'ew-time-result', alt: 'Result: You work 3 days a month just to make your debt payments. 21 hours, shown on a calendar',
      variants: [
        { label: 'Result', src: 'ew-time-result', alt: 'Result: You work 3 days a month just to make your debt payments. That means 21 hours of your month goes to your debt, on a calendar' },
        { label: 'The math', src: 'ew-time-math', alt: 'Here’s the Math: $600 of $5,000 is 12%; 12% of 173 hours is 21 hours; 12% of 21.7 workdays is 3 days' }
      ],
      think: '“Now I know where I stand.”',
      customer: [['What they do', 'Get a personal result that fulfills the original promise.'], ['What they want', 'To understand their situation, with less uncertainty.']],
      design: [['Responsibility', 'Immediately understandable, relevant, and credible: a big “3 days,” a calendar to feel it, and the math one tap away.'], ['Principles', '<span class="ew-jr__tags"><i>Uncertainty reduction</i><i>Expectation fulfillment</i><i>Cognitive fluency</i></span>']] },
    { src: 'ew-time-next', alt: 'Debt is still a thief. Zero days is within reach. Explore Your Next Step: three suggested questions and an ask-your-own field',
      think: '“What does this mean for me?”',
      customer: [['What they do', 'The result raises new questions: how do I get to zero? Where do I start? Is this realistic?'], ['What they want', 'Understanding, control, confidence, improvement.']],
      design: [['Responsibility', 'Help them read the result as an opportunity (“Zero days is within reach”) and offer next questions written from it.'], ['Principles', '<span class="ew-jr__tags"><i>Self-efficacy</i><i>Curiosity</i><i>Personal relevance</i><i>Perceived control</i></span>']] },
    { src: 'ew-time-chat', alt: 'Ask Ramsey with the first message written from the result, and a reply that breaks the time down by debt',
      think: '“Help me figure out my next step.”',
      customer: [['What they do', 'Choose to keep exploring in Ask Ramsey.'], ['What they want', 'Personal guidance and an actionable next step.']],
      design: [['Responsibility', 'Say what happens next and keep continuity: the first message is <b>already written from their result</b>, and the reply starts from their numbers. Live today.'], ['Principles', '<span class="ew-jr__tags"><i>Contextual continuity</i><i>Expectation management</i><i>Less effort</i></span>']] }
  ];
  function initJourney() {
    var root = $('ewJourney');
    if (!root) return;
    var tabs = [].slice.call(root.querySelectorAll('#jrSteps [role="tab"]'));
    var steps = $('jrSteps'), img = $('jrImg'), feed = $('jrFeed'), screen = $('jrScreen');
    var variant = $('jrVariant'), note = $('jrNote'), k = $('jrK'), think = $('jrThink'), dl = $('jrDl');
    var viewBtns = [].slice.call(root.querySelectorAll('.ew-jr__view button'));
    var NAMES = ['Discover', 'Capture', 'Personalize', 'Deliver', 'Deepen', 'Continue'];
    var view = 'customer', stage = 0, playT = null;

    JOURNEY.forEach(function (s) { (s.variants || (s.src ? [s] : [])).forEach(function (v) { var i = new Image(); i.src = 'assets/' + v.src + '.png'; }); });

    function showImg(v) {
      feed.hidden = true; img.hidden = false;
      var go = function () { img.src = 'assets/' + v.src + '.png'; img.alt = v.alt; screen.scrollTop = 0; img.classList.remove('is-swap'); };
      if (reduceMotion) { go(); return; }
      img.classList.add('is-swap'); setTimeout(go, 150);
    }
    function renderNote() {
      var s = JOURNEY[stage];
      k.textContent = 'Stage 0' + (stage + 1) + ' · ' + NAMES[stage] + (view === 'design' ? ' · design strategy' : '');
      think.textContent = s.think;
      dl.innerHTML = '';
      (view === 'customer' ? s.customer : s.design).forEach(function (row) {
        var d = document.createElement('div');
        var dt = document.createElement('dt'); dt.textContent = row[0];
        var dd = document.createElement('dd'); dd.innerHTML = row[1];
        d.appendChild(dt); d.appendChild(dd); dl.appendChild(d);
      });
      restart(note, 'is-anim');
    }
    function render(i) {
      stage = i;
      steps.style.setProperty('--jp', (i / 5).toFixed(3));
      var s = JOURNEY[i];
      variant.innerHTML = '';
      variant.hidden = !s.variants;
      if (s.feed) { img.hidden = true; feed.hidden = false; }
      else if (s.variants) {
        variant.style.gridTemplateColumns = 'repeat(' + s.variants.length + ', 1fr)';
        s.variants.forEach(function (v, j) {
          var b = document.createElement('button');
          b.type = 'button'; b.textContent = v.label;
          b.setAttribute('aria-pressed', j === 0 ? 'true' : 'false');
          b.addEventListener('click', function () {
            stopPlay();
            [].forEach.call(variant.children, function (x, n) { x.setAttribute('aria-pressed', n === j ? 'true' : 'false'); });
            showImg(v);
          });
          variant.appendChild(b);
        });
        showImg(s.variants[0]);
      } else showImg(s);
      renderNote();
    }
    function setView(v) {
      view = v;
      root.setAttribute('data-view', v);
      viewBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-view') === v ? 'true' : 'false'); });
      renderNote();
    }
    function stopPlay() { if (playT) { clearInterval(playT); playT = null; $('jrReplay').innerHTML = '<span aria-hidden="true">▶</span> Play the journey'; } }
    function play() {
      if (playT) { stopPlay(); return; }
      var i = 0;
      tabs[0].click();
      $('jrReplay').innerHTML = '<span aria-hidden="true">■</span> Stop';
      playT = setInterval(function () {
        i += 1;
        if (i > 5) { stopPlay(); return; }
        tabs[i].dispatchEvent(new MouseEvent('click', { bubbles: true }));
      }, 2600);
    }
    root.addEventListener('cs:tab', function (e) { render(e.detail.index); });
    tabs.forEach(function (t) { t.addEventListener('pointerdown', stopPlay); t.addEventListener('keydown', stopPlay); });
    viewBtns.forEach(function (b) { b.addEventListener('click', function () { setView(b.getAttribute('data-view')); }); });
    $('jrReplay').addEventListener('click', play);
    render(0);
  }

  /* ---------- 06: Think / Believe / Act on the live page ----------
     Regions measured on the captured page, as % of image height. */
  var TBA = [
    { t: 4.3, h: 43.6, k: 'Think · deliver the promise', q: '“What do I understand about my situation?”',
      li: ['<b>The promised answer, first:</b> “You work 3 days a month just to make your debt payments.”', '<b>Made tangible:</b> 21 hours, and three crossed-off days on a calendar.', '<b>Credible:</b> “Show Me The Math” opens the full calculation on demand.'] },
    { t: 49.2, h: 9.8, k: 'Believe · make change feel possible', q: '“What do I believe is possible?”',
      li: ['<b>Honest, not shaming:</b> “Debt is still a thief. Even a small payment means part of every month belongs to someone else.”', '<b>Hope with a target:</b> “Zero days is within reach.”', 'It names what they can influence: the days come back as payments go away.'] },
    { t: 59.4, h: 39.8, k: 'Act · give a reason to continue', q: '“What can I do next?”',
      li: ['<b>Next questions written from the result:</b> “How to get my 3 days to 0?”', '<b>Expectations set:</b> “Get personalized answers … based on your results” and “Free · AI-powered guidance from Ramsey.”', '<b>One clear action:</b> “Take Back My 3 Days,” named for the outcome, not the product.'] }
  ];
  function initTba() {
    var root = $('ewTba');
    if (!root) return;
    var hl = $('tbHl'), screen = $('tbScreen'), note = $('tbNote'), k = $('tbK'), h = $('tbH'), list = $('tbList');
    function render(i) {
      var s = TBA[i];
      root.setAttribute('data-stage', i);
      hl.style.setProperty('--t', s.t); hl.style.setProperty('--h', s.h);
      k.textContent = s.k; h.textContent = s.q;
      list.innerHTML = s.li.map(function (x) { return '<li>' + x + '</li>'; }).join('');
      restart(note, 'is-anim');
      var imgH = screen.scrollHeight;
      var y = imgH * s.t / 100 - 12;
      var fit = imgH * s.h / 100 < screen.clientHeight;
      if (fit) y = imgH * (s.t + s.h / 2) / 100 - screen.clientHeight / 2;
      screen.scrollTo({ top: Math.max(0, y), behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    root.addEventListener('cs:tab', function (e) { render(e.detail.index); });
    var img = screen.querySelector('img');
    if (img.complete) render(0); else img.addEventListener('load', function () { render(0); });
  }

  /* ---------- 09: reframe plays once it reaches mid-screen ---------- */
  function initReframe() {
    var el = $('ewReframe');
    if (!el || reduceMotion || !hasIO) return; // finished state by default
    el.classList.add('is-armed');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { el.classList.add('is-turned'); io.disconnect(); }
      });
    }, { rootMargin: '0px 0px -40% 0px', threshold: 0.6 });
    io.observe(el);
  }

  /* ---------- Hero loops idle while off screen ---------- */
  function initTrio() {
    var trio = $('ewTrio');
    if (!trio) return;
    if (!hasIO) { trio.classList.add('is-live'); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { trio.classList.toggle('is-live', e.isIntersecting); });
    }, { threshold: 0.15 }).observe(trio);
  }


  /* ---------- 10A: brief to build ----------
     Six activities × two perspectives; each swaps the centre artifact. */
  var WF = [
    { art: 'brief-top', q: 'What are we trying to learn?',
      me: ['Read the content brief and pull out the customer problem: a balance feels too scary to look at, or too small to worry about.', 'Name the motivation: social comparison.', 'Set the desired behavior: start a conversation with Ask Ramsey about their own debt.', 'Define the success metric: the share who see their result and continue.'],
      ai: ['Challenge the brief’s assumptions.', 'Surface unanswered questions before anything is built.', 'Explore alternative hypotheses.'],
      out: 'A focused product hypothesis' },
    { art: 'brief-concept', q: 'What would make someone care enough to continue?',
      me: ['Split the motivation by feeling: scared people need reassurance, unworried people need a challenge.', 'Set the value exchange: a few answers for a personal comparison.', 'Choose the nudge into Ask Ramsey for each branch: control and agency, or loss aversion.'],
      ai: ['Pressure-test behavioral principles against the scenario.', 'Generate alternative customer situations.', 'Look for friction we hadn’t named.'],
      out: 'A behavioral experience strategy' },
    { art: 'logic', q: 'What do we need to know to deliver real value?',
      me: ['Pick the minimum questions (debt types, rough balances, how they feel) and justify each one.', 'Only ask about balances for the debt types they pick.', 'Branch the result and the invitation on feeling, never the math.', 'Connect each result to a relevant next question.'],
      ai: ['Find edge cases, like someone with no consumer debt.', 'Generate test scenarios across the branches.', 'Flag logic that contradicts itself.'],
      out: 'A connected journey and results framework' },
    { art: 'build', q: 'How should this look, feel, and behave?',
      me: ['Creative direction and visual hierarchy.', 'Interaction decisions: tappable icon tiles, quick picks, a pinned primary button.', 'Component choices from the shared system.', 'Responsive, mobile-first behavior.'],
      ai: ['Implement working screens with Claude: dynamic content, calculations, conditional states, animation.', 'I direct and review every change.'],
      out: 'A functional, interactive entryway' },
    { art: 'refine', q: 'Does the experience deliver what we promised?',
      me: ['Click through scenarios end to end, like less versus more debt than most.', 'Tune the tone: encouraging without excusing, honest without shaming.', 'Check the hierarchy and that each next step is relevant.', 'Review with product, engineering, and QA.'],
      ai: ['Make implementation changes faster.', 'Spot inconsistencies between screens and states.', 'Generate more scenarios to test.'],
      out: 'A refined experience, ready for team review' },
    { art: 'learn', q: 'Did it create the intended behavior?',
      me: ['Read the conversion data against the success metric.', 'Review customer feedback for expectation gaps.', 'Prioritize what to improve next.', 'Note patterns worth reusing in the next entryway.'],
      ai: ['Help synthesize feedback.', 'Explore possible explanations for what we observe.'],
      out: 'New hypotheses and improvements' }
  ];
  function initWorkflow() {
    var root = $('ewWf');
    if (!root) return;
    var arts = [].slice.call(root.querySelectorAll('.ew-wf__art'));
    var k = $('wfK'), q = $('wfQ'), list = $('wfList'), out = $('wfOut'), note = $('wfNote');
    var viewBtns = [].slice.call(root.querySelectorAll('.ew-wf__view button'));
    var view = 'me', step = 0;
    function renderNote() {
      var s = WF[step];
      k.textContent = '0' + (step + 1) + ' · ' + (view === 'me' ? 'My thinking' : 'AI collaboration');
      q.textContent = s.q;
      list.innerHTML = '';
      s[view].forEach(function (t) { var li = document.createElement('li'); li.textContent = t; list.appendChild(li); });
      out.innerHTML = view === 'me' ? 'Output: <b>' + s.out + '</b>' : 'I decide what ships. AI speeds up the doing.';
      restart(note, 'is-anim');
    }
    function render(i) {
      step = i;
      arts.forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('data-art') === WF[i].art); });
      renderNote();
    }
    root.addEventListener('cs:tab', function (e) { render(e.detail.index); });
    viewBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        view = b.getAttribute('data-view');
        root.setAttribute('data-view', view);
        viewBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        renderNote();
      });
    });
    render(0);
  }

  /* ---------- 10C: one foundation, different experiences ----------
     Boxes are % of each image's height, measured on the real screens.
     s: 1 = shared component, 0 = built for this entryway. */
  var DS = {
    time: [
      { src: 'ew-time-q2-debts', w: 780, h: 1688, alt: 'Time Debt Owns: multi-select debt types with icon tiles', box: [['Progress & nav', 8.8, 3.6, 1], ['Question layout', 14.5, 18, 1], ['Multi-select tiles', 34, 26.5, 1], ['Pinned action', 90.5, 8, 1]] },
      { src: 'ew-time-q1-pay', w: 780, h: 1688, alt: 'Time Debt Owns: take-home pay currency input with quick picks', box: [['Progress & nav', 8.8, 3.6, 1], ['Question layout', 14.5, 22, 1], ['Currency input', 38.5, 9, 1], ['Quick picks', 48.5, 6, 1], ['Pinned action', 90.5, 8, 1]] },
      { src: 'ew-time-result', w: 780, h: 1688, alt: 'Time Debt Owns result: 3 days a month on a calendar', box: [['Result hero', 11.5, 27, 1], ['Calendar visualization', 39, 42, 0], ['Show the math', 82, 4.6, 1], ['Pinned action', 90.5, 8, 1]] }
    ],
    debt: [
      { src: 'ew-debt-q1-selected', w: 390, h: 844, alt: 'Consumer Debt Comparison: multi-select debt types with icon tiles', box: [['Progress & nav', 8.4, 3.4, 1], ['Question layout', 14.5, 13, 1], ['Multi-select tiles', 29.5, 30.5, 1], ['“No debt” exit', 62.5, 8, 0], ['Pinned action', 90.5, 8, 1]] },
      { src: 'ew-debt-q2-amount', w: 390, h: 844, alt: 'Consumer Debt Comparison: credit card balance currency input with quick picks', box: [['Progress & nav', 8.4, 3.4, 1], ['Question layout', 14.5, 16, 1], ['Currency input', 32.5, 9, 1], ['Quick picks', 43.5, 6, 1], ['Pinned action', 90.5, 8, 1]] },
      { src: 'ew-debt-result-more', w: 390, h: 1834, alt: 'Consumer Debt Comparison result: more debt than 89% of Americans, then a comparison against the typical American', box: [['Result hero', 3, 23, 1], ['Comparison bars', 27, 18, 0]] }
    ]
  };
  function initDs() {
    var root = $('ewDs');
    if (!root) return;
    var figs = [].slice.call(root.querySelectorAll('.ew-ds__fig'));
    var pick = [].slice.call(root.querySelectorAll('.ew-ds__pick button'));
    var view = [].slice.call(root.querySelectorAll('.ew-ds__view button'));
    function build(key, swap) {
      DS[key].forEach(function (scr, i) {
        var screen = figs[i].querySelector('.ew-ds__scr');
        var html = '<div class="ew-ds__img"><img src="assets/' + scr.src + '.png" width="' + scr.w + '" height="' + scr.h + '" loading="lazy" decoding="async" alt="' + scr.alt + '"><span class="ew-ds__boxes" aria-hidden="true">' +
          scr.box.map(function (b, n) { return '<span class="ew-ds__box' + (b[3] ? '' : ' is-flex') + '" style="--t:' + b[1] + ';--h:' + b[2] + ';--i:' + n + '"><span>' + b[0] + '</span></span>'; }).join('') +
          '</span></div>';
        if (swap && !reduceMotion) {
          var cur = screen.querySelector('.ew-ds__img');
          if (cur) cur.classList.add('is-swap');
          setTimeout(function () { screen.innerHTML = html; }, 220);
        } else screen.innerHTML = html;
      });
      root.setAttribute('data-ew', key);
    }
    pick.forEach(function (b) {
      b.addEventListener('click', function () {
        pick.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        build(b.getAttribute('data-ew'), true);
      });
    });
    view.forEach(function (b) {
      b.addEventListener('click', function () {
        view.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        root.setAttribute('data-show', b.getAttribute('data-show'));
      });
    });
    build('time', false);
  }

  /* Author-only placeholders: visible with ?dev=1 */
  function initDev() {
    if (!/[?&]dev=1\b/.test(location.search)) return;
    [].forEach.call(document.querySelectorAll('[data-dev-only]'), function (n) { n.hidden = false; });
  }

  function init() {
    initFeed();
    initJourney();
    initTba();
    initReframe();
    initTrio();
    initWorkflow();
    initDs();
    initDev();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
