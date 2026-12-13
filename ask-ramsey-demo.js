/* =========================================================
   ASK RAMSEY — interactive portfolio prototype (the product).
   One engine, mounted three times by ask-ramsey-story.js: hero,
   the first experience (03) and the three iterations (05).

     var d = AskRamseyDemo.create(hostEl, { on: function (type, data) {} });
     d.home()                 homepage, fresh
     d.show('blank'|'start'|'gather'|'continue')      jump to a state
     d.step(1|2|3)            section 03; needs { early: true }, which
                              drops topics, context card and follow-ups
     d.play()                 plays the debt scenario start to finish
     d.compare('turns'|'gather')                      section 05
     d.fill()                 sample answers into the open context card

   HONESTY RULES
   · Every reply is scripted below. Nothing is stored or sent; there is
     no AI service, microphone, upload or network request.
   · The homepage and conversation follow the launched (Labs) mobile
     screens. The context card follows a later product screenshot. Topic
     chips, Chat Takeaways and the wording of every reply are reconstructed.
   · "Completed steps" lists user-facing actions only.
   ========================================================= */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var uid = 0;

  /* ---------- Icons (24px grid, stroke) ---------- */
  function svg(d, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + d + '</svg>'; }
  var I = {
    plus: svg('<path d="M12 2v20M2 12h20"/>'),
    menu: svg('<path d="M1 4h22M1 12h22M1 20h22"/>'),
    up: svg('<path d="M12 21V3M5 10l7-7 7 7"/>'),
    chevR: svg('<path d="m8 3 9 9-9 9"/>'),
    chevL: svg('<path d="m16 3-9 9 9 9"/>'),
    down: svg('<path d="m3 8 9 9 9-9"/>'),
    x: svg('<path d="M4 4l16 16M20 4 4 20"/>'),
    copy: svg('<path d="M3 3h12v12H3zM15 9h6v12H9v-6" stroke-linejoin="miter"/>'),
    good: svg('<path d="M2 10h5v11H2zM7 11l4-9c2 0 3 1 3 3v4h7l-1.500 10.500c-.1 1-.9 1.500-1.900 1.500H7"/>'),
    bad: svg('<path d="M22 14h-5V3h5zM17 13l-4 9c-2 0-3-1-3-3v-4H3L4.500 4.500C4.600 3.500 5.400 3 6.400 3H17"/>'),
    pencil: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="m3 17.200 11-11L17.800 10l-11 11H3zM15.400 4.800l1.700-1.700a1.500 1.500 0 0 1 2.100 0l1.700 1.700a1.500 1.500 0 0 1 0 2.100l-1.700 1.700z"/></svg>',
    list: svg('<path d="M9 5h12M9 12h12M9 19h12M3 5h.01M3 12h.01M3 19h.01"/>'),
    check: svg('<path d="m4 12 6 6L20 6"/>', 2.4),
    search: svg('<circle cx="10" cy="10" r="7"/><path d="m15.5 15.5 6 6"/>', 3),
    debt: svg('<path d="M2 5h20v14H2zM2 10h20M6 15h4"/>'),
    budget: svg('<path d="M5 2h14v20H5zM9 7h6M9 12h6M9 17h3"/>'),
    home: svg('<path d="m2 11 10-8 10 8M5 9v12h14V9M10 21v-7h4v7"/>'),
    invest: svg('<path d="m2 18 7-7 4 4 9-9M15 6h7v7"/>'),
    save: svg('<circle cx="12" cy="12" r="10"/><path d="M15.500 8.500c-.8-1-2-1.500-3.500-1.500-2 0-3.300 1-3.300 2.400 0 3.400 6.900 1.700 6.900 5.200 0 1.500-1.500 2.400-3.600 2.400-1.600 0-3-.6-3.700-1.700M12 5v14"/>'),
    labs: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M6 1h12v2.5h-2V11l5 9.5c.6 1.3-.2 2.5-1.600 2.5H4.600C3.200 23 2.400 21.800 3 20.500L8 11V3.5H6zm4.500 2.5v8L8 16.5h8l-2.5-5v-8z"/></svg>'
  };

  /* ---------- Helpers ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function btn(cls, html, label) { var b = el('button', cls, html); b.type = 'button'; if (label) b.setAttribute('aria-label', label); return b; }
  function usd(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  // A value the customer shared, so the page can show where it lands.
  function c(s) { return '<mark class="arp-ctx">' + s + '</mark>'; }
  function months(n) { var r = n < 10 ? Math.round(n * 10) / 10 : Math.round(n); return r < 1 ? 'less than a month' : 'about ' + r + (r === 1 ? ' month' : ' months'); }

  /* ---------- Scripted content ----------
     A reply is an array of blocks: a string is a paragraph, an array is
     a numbered list. Context answers arrive as { key: value | null }. */
  var CURRENT = ['Yes', 'No', 'Not sure'];
  var T = {
    debt: {
      label: 'Debt',
      match: /debt|owe|loan|credit card|minimum payment|collections?\b/i,
      qs: [
        ['How do I start paying off debt?', 'Wanting to start is a big step, and you don’t have to fix everything at once.'],
        ['Should I save or pay off debt first?', 'A little of both, in order. Save a $1,000 starter emergency fund first. Then put everything extra toward debt.'],
        ['How can I become debt-free faster?', 'Focus is what speeds it up. Attack one balance at a time while you pay the minimums on the rest.']
      ],
      open: 'That sounds heavy, and I’m glad you said something. A lot of people feel stuck here. You can make progress, one step at a time.',
      gather: [
        { k: 'debt', t: 'money', q: 'Approximately how much debt do you have?', s: 'Total debt', eg: 18000 },
        { k: 'pay', t: 'money', q: 'What’s your monthly take-home pay?', s: 'Take-home pay', eg: 4500 },
        { k: 'now', t: 'pick', q: 'Are you current on your minimum payments?', s: 'Current on minimums', o: CURRENT, eg: 'Yes' }
      ],
      personal: function (a) {
        var out = [];
        if (a.now === 'No') out.push('Thank you for being honest about that. Since you’re ' + c('not current on your payments') + ', we’ll protect the basics before anything else.');
        else if (a.now === 'Yes') out.push('You’re ' + c('current on your minimum payments') + '. Even when it’s tight, that’s a real strength to build on.');
        else out.push('Start by finding out where each account stands: the balance, the minimum payment and the due date.');
        if (a.debt && a.pay) out.push(c(usd(a.debt)) + ' of debt is ' + months(a.debt / a.pay) + ' of your ' + c(usd(a.pay)) + ' take-home pay. ' + (a.debt / a.pay > 24 ? 'It will take time. You can still do it one balance at a time.' : 'That’s a number you can work on.'));
        out.push('Here’s where I’d start:');
        if (a.now === 'No') {
          out.push(['Cover your Four Walls first: food, utilities, shelter and transportation.', 'Call each lender. Tell them what you can pay and ask about hardship options.', 'Once you’re current, list your debts from smallest to largest and begin there.']);
        } else {
          out.push(['Set aside a $1,000 starter emergency fund.', 'Keep paying the minimum on every debt.', 'Put everything extra on the smallest balance. When it’s gone, roll that payment into the next one.']);
          if (a.pay) out.push('Finding an extra 10% of your pay, ' + c(usd(a.pay * 0.1)) + ' a month, would put ' + usd(a.pay * 1.2) + ' toward debt in a year.');
        }
        return out;
      },
      follow: [
        ['How do I make a debt payoff plan?', ['List every debt except your house, smallest balance to largest. Ignore the interest rates for now.', ['Pay minimums on everything.', 'Send every extra dollar to the smallest.', 'When it’s paid off, add that payment to the next one.'], 'Each win frees up more money for the next. That’s the debt snowball.']],
        ['What if I can’t cover everything?', ['Then the order matters. Pay for your Four Walls first: food, utilities, shelter and transportation.', 'Next, call your lenders before you miss a payment. It’s a hard call to make, and they can tell you what options they have.']],
        ['How much should I save first?', ['Start with $1,000. It’s there so a flat tire doesn’t go on a credit card.', 'After your debt is gone, build that up to three to six months of expenses.']]
      ],
      take: ['Save a $1,000 starter emergency fund.', 'Pay minimums on every debt.', 'Put everything extra on the smallest balance.'],
      src: ['The debt snowball method', 'The 7 Baby Steps']
    },
    budget: {
      label: 'Budgeting',
      match: /budget|grocer|spend|run(ning)? out of money|paycheck/i,
      qs: [
        ['How do I create my first budget?', 'Good news: your first budget can take one sitting. Give every dollar a job before the month begins.'],
        ['Why do I keep running out of money?', 'That’s frustrating, and it usually isn’t about how hard you work. Money without a plan tends to disappear.'],
        ['How much should I spend on groceries?', 'It depends on who you’re feeding and what you earn. Your last two months of receipts are the best place to start.']
      ],
      open: 'It’s hard to feel in control when you can’t see where the money goes. A simple plan for the month can change that.',
      gather: [
        { k: 'pay', t: 'money', q: 'What’s your monthly take-home pay?', s: 'Take-home pay', eg: 4500 },
        { k: 'hard', t: 'pick', q: 'What throws your month off the most?', s: 'Hardest part', o: ['Food', 'Surprise expenses', 'Uneven income'], eg: 'Food' },
        { k: 'tried', t: 'pick', q: 'Have you used a budget before?', s: 'Budgeted before', o: ['Yes', 'No', 'It didn’t stick'], eg: 'It didn’t stick' }
      ],
      personal: function (a) {
        var out = [];
        if (a.tried === 'It didn’t stick') out.push('A budget that ' + c('didn’t stick') + ' still taught you something. Most people need a few months to get it right.');
        else out.push('Let’s make this month’s plan a simple one.');
        out.push([(a.pay ? 'Write ' + c(usd(a.pay)) + ' at the top. That’s what you have to work with.' : 'Write your take-home pay at the top.'), 'List your Four Walls, then everything else.', 'Subtract until you reach zero, so every dollar has a job.']);
        if (a.hard === 'Food') out.push('Since ' + c('food') + ' is the tricky part, set one number for groceries and one for eating out. Check both once a week.');
        if (a.hard === 'Surprise expenses') out.push('Since ' + c('surprise expenses') + ' knock you off track, give them their own line. Even $50 a month helps.');
        if (a.hard === 'Uneven income') out.push('With ' + c('uneven income') + ', plan around your lowest recent month. Anything above that is extra.');
        return out;
      },
      follow: [
        ['What should I do if I go over?', ['Adjust it the same day. Move money from another line so you’re still at zero.', 'Going over isn’t failing. It’s information for next month.']],
        ['How do I budget with my spouse?', ['Pick a time each month and make the plan together before the month starts.', 'Each of you gets a vote, and each of you gets some money to spend with no questions asked.']],
        ['Where can I find extra money?', ['Look at the last 60 days. Subscriptions, eating out and insurance rates are good places to begin.', 'Choose two to change this month, and give that money a job right away.']]
      ],
      take: ['Start with your take-home pay.', 'Cover your Four Walls first.', 'Give every dollar a job.'],
      src: ['How to make a zero-based budget', 'The Four Walls']
    },
    home: {
      label: 'Buying a home',
      match: /house|\bhome\b|rent\b|mortgage|down payment/i,
      qs: [
        ['How much house can I afford?', 'A good rule: keep the payment at or below 25% of your take-home pay, on a 15-year fixed-rate mortgage.'],
        ['Should I rent or buy?', 'Renting isn’t wasting money. It can buy you the time to get ready, so the house is a blessing and not a burden.'],
        ['How much should I save for a down payment?', 'Aim for 20% so you can avoid private mortgage insurance. First-time buyers can start with 5–10%.']
      ],
      open: 'Buying a home is exciting, and it’s a big decision. Let’s make sure the house fits your life and your budget.',
      gather: [
        { k: 'pay', t: 'money', q: 'What’s your monthly take-home pay?', s: 'Take-home pay', eg: 6000 },
        { k: 'saved', t: 'money', q: 'How much have you saved for a down payment?', s: 'Down payment saved', eg: 15000 },
        { k: 'owes', t: 'pick', q: 'Do you have any debt right now?', s: 'Has debt', o: ['Yes', 'No'], eg: 'No' }
      ],
      personal: function (a) {
        var out = [];
        if (a.pay) out.push('With ' + c(usd(a.pay)) + ' in take-home pay, aim for a house payment of ' + usd(a.pay * 0.25) + ' a month or less. Include taxes and insurance.');
        else out.push('Keep your house payment at or below 25% of your take-home pay, including taxes and insurance.');
        if (a.owes === 'Yes') out.push('Since you ' + c('have debt') + ', pay that off first. A home is much easier to enjoy when your paycheck is yours.');
        if (a.owes === 'No') out.push('Being ' + c('debt-free') + ' puts you in a strong place to do this well.');
        if (a.saved) out.push('Your ' + c(usd(a.saved)) + ' would be 10% down on a ' + usd(a.saved * 10) + ' home, or 20% down on a ' + usd(a.saved * 5) + ' home.');
        out.push(['Keep three to six months of expenses separate from your down payment.', 'Get preapproved for a 15-year fixed-rate loan.', 'Shop below your limit, not up to it.']);
        return out;
      },
      follow: [
        ['What other costs should I plan for?', ['Plan for closing costs, moving, and repairs in the first year. Keep these apart from your down payment.']],
        ['Why a 15-year mortgage?', ['You pay it off in half the time and pay far less interest. The payment is higher, which helps keep you from buying too much house.']],
        ['What if I’m not ready yet?', ['Then you’ve learned that before signing anything, and that’s a win.', 'Get out of debt, build your emergency fund, then save for the down payment.']]
      ],
      take: ['Keep the payment at or below 25% of take-home pay.', 'Be debt-free with an emergency fund first.', 'Choose a 15-year fixed-rate loan.'],
      src: ['How much house can I afford?', 'Saving for a down payment']
    },
    invest: {
      label: 'Investing',
      match: /invest|retire|401|\bira\b|stock|mutual fund/i,
      qs: [
        ['How do I start investing?', 'Begin once you’re out of debt and have an emergency fund. Then invest 15% of your income for retirement.'],
        ['How much should I invest each month?', 'Aim for 15% of your household income once your debt is paid off and your emergency fund is full.'],
        ['Am I on track for retirement?', 'That depends on your age, your savings and your income. What you do consistently from here matters most.']
      ],
      open: 'Thinking about your future is a great sign. The order you do things in matters as much as the amount.',
      gather: [
        { k: 'owes', t: 'pick', q: 'Do you have any debt besides a house?', s: 'Has debt', o: ['Yes', 'No'], eg: 'No' },
        { k: 'fund', t: 'pick', q: 'Do you have three to six months of expenses saved?', s: 'Emergency fund', o: ['Yes', 'Not yet'], eg: 'Yes' },
        { k: 'inc', t: 'money', q: 'What’s your monthly household income before taxes?', s: 'Monthly income', eg: 7000 }
      ],
      personal: function (a) {
        var out = [], wait = a.owes === 'Yes' || a.fund === 'Not yet';
        if (a.owes === 'Yes') out.push('Because you ' + c('still have debt') + ', pay that off before you invest. You’ll free up the income you need to do it well.');
        else if (a.fund === 'Not yet') out.push('Finish your ' + c('emergency fund') + ' first. It keeps you from pulling money out of retirement when life happens.');
        else if (a.owes && a.fund) out.push(c('No debt') + ' and a ' + c('full emergency fund') + ' mean you’re ready for this step.');
        else out.push('Make sure you’re out of debt with a full emergency fund before you begin.');
        if (a.inc) out.push((wait ? 'When you’re ready, 15%' : 'Fifteen percent') + ' of ' + c(usd(a.inc)) + ' is ' + usd(a.inc * 0.15) + ' a month.');
        out.push(['Invest enough to get your full employer match.', 'Put the next dollars in a Roth IRA, if you’re eligible.', 'Still under 15%? Go back to your workplace plan.']);
        return out;
      },
      follow: [
        ['What is an employer match?', ['It’s money your employer adds to your retirement plan when you contribute. Many plans match up to a set share of your pay.']],
        ['Should I invest while I have debt?', ['The Ramsey approach is to pause investing until your debt is gone, not counting the house. Focus gets you there sooner.']],
        ['Who can help me choose?', ['Talk with an investment professional who will teach you, not talk down to you. Never invest in something you don’t understand.']]
      ],
      take: ['Get out of debt first.', 'Finish your emergency fund.', 'Then invest 15% of your income.'],
      src: ['How to invest 15% for retirement', 'The 7 Baby Steps']
    },
    save: {
      label: 'Saving money',
      match: /sav(e|ing)|emergency|cut back/i,
      qs: [
        ['How much should I have in savings?', 'If you have debt, start with $1,000. Once you’re debt-free, aim for three to six months of expenses.'],
        ['How do I build an emergency fund?', 'Pick a number, give it a line in your budget, and keep it somewhere separate from your spending money.'],
        ['Where can I cut back?', 'Start with what you won’t miss: unused subscriptions, meals out, and insurance you haven’t shopped in a while.']
      ],
      open: 'Having a cushion changes how money feels. Even a small one helps.',
      gather: [
        { k: 'saved', t: 'money', q: 'About how much do you have saved today?', s: 'Saved today', eg: 600 },
        { k: 'exp', t: 'money', q: 'What do you spend in a typical month?', s: 'Monthly expenses', eg: 3500 },
        { k: 'owes', t: 'pick', q: 'Do you have any debt besides a house?', s: 'Has debt', o: ['Yes', 'No'], eg: 'Yes' }
      ],
      personal: function (a) {
        var out = [], s = a.saved;
        if (a.owes === 'Yes') {
          out.push(s != null && s < 1000 ? 'You have ' + c(usd(s)) + ' saved, so you’re ' + usd(1000 - s) + ' away from a $1,000 starter fund.' : s ? 'Your ' + c(usd(s)) + ' already covers a $1,000 starter fund. Nice work.' : 'Aim for a $1,000 starter fund first.');
          out.push('Since you ' + c('have debt') + ', put everything extra there once you reach $1,000.');
        } else if (a.exp) {
          out.push('At ' + c(usd(a.exp)) + ' a month, three to six months of expenses is ' + usd(a.exp * 3) + ' to ' + usd(a.exp * 6) + '.');
          if (s != null) out.push(s >= a.exp * 3 ? 'With ' + c(usd(s)) + ' saved, you’re already in that range.' : 'You have ' + c(usd(s)) + ' so far. Keep going until you reach the first number.');
        } else out.push('Start with $1,000 if you have debt. If you don’t, build three to six months of expenses.');
        out.push(['Open a savings account that’s separate from your checking.', 'Set up a transfer for the day you’re paid.', 'Use it only for true emergencies.']);
        return out;
      },
      follow: [
        ['What counts as an emergency?', ['Ask three things. Is it unexpected? Is it necessary? Is it urgent? If it’s yes to all three, use the fund.']],
        ['Where should I keep it?', ['Somewhere easy to reach but out of sight, like a separate savings or money market account.']],
        ['How do I save on a tight income?', ['Start small and start now. Sell something, pick up one extra shift, or pause one bill you don’t need.', 'The first $1,000 is the hardest, and it can come together faster than you’d think.']]
      ],
      take: ['Start with $1,000 if you have debt.', 'Build to three to six months once you’re debt-free.', 'Keep it separate from your spending money.'],
      src: ['How to build an emergency fund', 'The 7 Baby Steps']
    }
  };
  var ORDER = ['debt', 'budget', 'home', 'invest', 'save'];
  var DEMO_Q = 'I don’t know what to do about my debt. It’s difficult to keep up.';
  var CMP_Q = 'I’m struggling to keep up with my debt. Where do I start?';
  var LEAD = 'Let’s understand your situation a little better. A few details will help me personalize your next steps.';

  /* ---------- The prototype ---------- */
  function Demo(host, opts) {
    this.o = opts || {};
    this.early = !!this.o.early;
    this.id = 'arp' + (++uid);
    this.host = host;
    this.run = 0;       // bumping this cancels whatever is in flight
    this.auto = 0;
    this.build();
    this.home();
  }
  var P = Demo.prototype;

  P.emit = function (type, data) { if (this.o.on) this.o.on(type, data || {}); };

  P.build = function () {
    var s = this, root = el('div', 'arp' + (this.early ? ' is-early' : '')), id = this.id;
    root.setAttribute('role', 'group');
    root.setAttribute('aria-label', 'Ask Ramsey, interactive portfolio demo with scripted replies');
    root.innerHTML =
      '<div class="arp__nav"><button type="button" class="arp__logo" data-a="home" aria-label="Ask Ramsey home"></button><button type="button" class="arp__ib" data-a="new" aria-label="New conversation">' + I.plus + '</button><button type="button" class="arp__ib arp__burger" data-a="menu" aria-label="Menu" aria-expanded="false" aria-controls="' + id + '-menu">' + I.menu + '</button></div>' +
      '<div class="arp__home">' +
        '<div class="arp__top"><button type="button" class="arp__ib" data-a="menu" aria-label="Menu" aria-expanded="false" aria-controls="' + id + '-menu">' + I.menu + '</button><span class="arp__wm" role="img" aria-label="Ramsey"></span><span class="arp__labs">' + I.labs + 'Labs</span><i class="arp__av" aria-hidden="true"></i></div>' +
        '<p class="arp__h">Ask Ramsey,<br>get <span>advice.</span></p>' +
        '<div class="arp__slot"></div>' +
        '<div class="arp__sug"><div class="arp__topics" role="group" aria-label="Question topics">' + ORDER.map(function (k) { return '<button type="button" data-t="' + k + '" aria-expanded="false" aria-controls="' + id + '-qs">' + I[k] + T[k].label + '</button>'; }).join('') + '</div><div class="arp__qs" id="' + id + '-qs" aria-label="Suggested questions" role="group" hidden></div></div>' +
      '</div>' +
      '<div class="arp__chat"><div class="arp__log" role="log" tabindex="0" aria-label="Conversation"></div></div>' +
      '<div class="arp__dock"><button type="button" class="arp__take" data-a="take" aria-expanded="false" aria-controls="' + id + '-take">' + I.list + 'Chat Takeaways</button><div class="arp__slot"></div><p class="arp__fine">' + I.labs + 'Labs&nbsp; Ramsey AI can make mistakes.</p></div>' +
      '<div class="arp__sheet arp__sheet--menu" id="' + id + '-menu" role="dialog" aria-label="Menu" hidden><div class="arp__sh"><b>Menu</b><button type="button" class="arp__ib" data-a="close" aria-label="Close menu">' + I.x + '</button></div><button type="button" class="arp__mi" data-a="new">' + I.plus + 'New conversation</button><p class="arp__mk">Topics</p>' + ORDER.map(function (k) { return '<button type="button" class="arp__mi" data-mt="' + k + '">' + T[k].label + '</button>'; }).join('') + '<p class="arp__mn">This is a portfolio demo with scripted replies. Nothing you type is saved or sent.</p></div>' +
      '<div class="arp__sheet arp__sheet--take" id="' + id + '-take" role="dialog" aria-label="Chat Takeaways" hidden><div class="arp__sh"><b>Chat Takeaways</b><button type="button" class="arp__ib" data-a="close" aria-label="Close takeaways">' + I.x + '</button></div><div class="arp__tb"></div></div>' +
      '<p class="arp__toast" role="status"></p>';
    this.root = root;
    this.$ = function (q) { return root.querySelector(q); };
    this.log = this.$('.arp__log');
    this.log.addEventListener('blur', function () { s.log.classList.remove('is-quiet'); });
    this.composer();
    this.host.innerHTML = '';
    this.host.appendChild(root);

    root.addEventListener('click', function (e) {
      if (e.isTrusted) s.auto = 0;
      var t = e.target.closest('button');
      if (!t || !root.contains(t)) return;
      var a = t.getAttribute('data-a');
      if (t.hasAttribute('data-t')) { s.topic(t.getAttribute('aria-expanded') === 'true' ? null : t.getAttribute('data-t')); s.emit('topic'); }
      else if (t.hasAttribute('data-q')) s.ask(t.textContent, s.cur, +t.getAttribute('data-q'));
      else if (t.hasAttribute('data-mt')) { s.home(); s.topic(t.getAttribute('data-mt')); s.ta.focus({ preventScroll: true }); s.emit('topic'); }
      else if (a === 'new' || a === 'home') { s.home(); s.ta.focus({ preventScroll: true }); s.emit('new'); }
      else if (a === 'menu') s.sheet('menu');
      else if (a === 'take') { s.sheet('take'); s.emit('take'); }
      else if (a === 'close') s.sheet(null);
    });
    root.addEventListener('keydown', function (e) { if (e.isTrusted) s.auto = 0; if (e.key === 'Escape' && s.open) { e.stopPropagation(); e.preventDefault(); s.sheet(null); } });
  };

  /* One composer, moved between the homepage and the dock. */
  P.composer = function () {
    var s = this, f = el('form', 'arp__comp');
    f.innerHTML = '<textarea rows="1" maxlength="400" aria-label="Your question"></textarea><button type="submit" class="arp__send" aria-label="Send" disabled>' + I.up + '</button>';
    this.comp = f; this.ta = f.querySelector('textarea'); this.send = f.querySelector('.arp__send');
    this.ta.addEventListener('input', function () { s.grow(); });
    this.ta.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); s.submit(); }
    });
    f.addEventListener('submit', function (e) { e.preventDefault(); s.submit(); });
  };
  P.grow = function () {
    var t = this.ta;
    t.style.height = 'auto';
    if (t.value) t.style.height = t.scrollHeight + 'px'; else t.style.height = '';
    this.comp.classList.toggle('is-tall', !!t.value && t.scrollHeight > parseFloat(getComputedStyle(t).lineHeight) * 1.6);
    if (!this.busy) this.send.disabled = !t.value.trim();
  };
  P.submit = function () {
    if (this.busy) { this.finish(); return; }
    var v = this.ta.value.trim();
    if (v) this.ask(v);
  };
  P.toast = function (msg) {
    var t = this.$('.arp__toast'), s = this;
    t.textContent = msg; t.classList.add('is-on');
    clearTimeout(this.tt);
    this.tt = setTimeout(function () { t.classList.remove('is-on'); s.tt = 0; }, 2200);
  };
  P.sheet = function (name) {
    var s = this, back = this.open && this.back;
    ['menu', 'take'].forEach(function (k) {
      var on = k === name && s.open !== k;
      s.$('.arp__sheet--' + k).hidden = !on;
      [].forEach.call(s.root.querySelectorAll('[data-a="' + k + '"]'), function (b) { b.setAttribute('aria-expanded', on ? 'true' : 'false'); });
    });
    if (name && this.open !== name) {
      if (name === 'take') this.takeaways();
      this.back = this.$((this.v === 'home' ? '.arp__home ' : name === 'menu' ? '.arp__nav ' : '') + '[data-a="' + name + '"]');
      this.open = name;
      this.$('.arp__sheet--' + name + ' [data-a="close"]').focus({ preventScroll: true });
    } else {
      this.open = null;
      if (back && root_has(this.root, document.activeElement)) back.focus({ preventScroll: true });
    }
    this.root.classList.toggle('has-sheet', !!this.open);
  };
  function root_has(r, n) { return n && r.contains(n); }

  /* ---------- Views ---------- */
  P.view = function (v) {
    this.v = v;
    this.root.setAttribute('data-view', v);
    this.$('.arp__home').inert = v !== 'home';
    this.$('.arp__nav').inert = v === 'home';
    this.$('.arp__chat').inert = v !== 'chat';
    this.$('.arp__dock').inert = v !== 'chat';
    (v === 'home' ? this.$('.arp__home .arp__slot') : this.$('.arp__dock .arp__slot')).appendChild(this.comp);
    this.ta.placeholder = v === 'home' ? 'Hi there, how can we help?' : 'Ask a question';
  };
  P.cancel = function () { this.run++; this.busy = false; this.fast = false; if (this.wake) { var w = this.wake; this.wake = null; w(); } };
  P.clear = function () {
    this.cancel();
    this.log.innerHTML = '';
    this.g = null; this.cur = this.cur || 'debt'; this.first = ''; this.used = []; this.n = 0;
    this.root.classList.remove('has-take', 'is-busy', 'is-blank');
    this.ta.value = ''; this.grow();
    this.sheet(null);
  };
  P.home = function () { this.cur = 'debt'; this.clear(); this.view('home'); this.topic(null); this.emit('home'); };
  // Topics sit loose under the input. Choosing one opens the question
  // container; choosing it again (topic(null)) closes it.
  P.topic = function (k) {
    var q = this.$('.arp__qs');
    [].forEach.call(this.$('.arp__topics').children, function (b) { b.setAttribute('aria-expanded', b.getAttribute('data-t') === k ? 'true' : 'false'); });
    q.innerHTML = ''; q.hidden = !k; q.classList.remove('is-in');
    if (!k) return;
    this.cur = k;
    T[k].qs.forEach(function (x, i) { var b = btn('arp__row', I.search + '<span>' + x[0] + '</span>'); b.setAttribute('data-q', i); b.style.setProperty('--i', i); q.appendChild(b); });
    if (!reduce) { void q.offsetWidth; q.classList.add('is-in'); }
  };

  /* ---------- Conversation ---------- */
  P.wait = function (ms) {
    var s = this;
    if (this.fast || reduce) return Promise.resolve();
    return new Promise(function (ok) { var t = setTimeout(done, ms); function done() { clearTimeout(t); if (s.wake === done) s.wake = null; ok(); } s.wake = done; });
  };
  P.finish = function () { this.fast = true; if (this.wake) this.wake(); };
  P.setBusy = function (on) {
    this.busy = on;
    this.root.classList.toggle('is-busy', on);
    this.send.classList.toggle('is-stop', on);
    this.send.innerHTML = on ? '<i></i>' : I.up;
    this.send.setAttribute('aria-label', on ? 'Show the full reply now' : 'Send');
    this.send.disabled = on ? false : !this.ta.value.trim();
    this.log.setAttribute('aria-busy', on ? 'true' : 'false');
    if (!on) this.fast = false;
  };
  P.add = function (node, quiet) { if (!quiet && !this.fast && !reduce) node.classList.add('is-in'); this.log.appendChild(node); return node; };
  // Scrolls the conversation only, never the page. 'end' keeps the newest
  // item in view; otherwise the latest customer message sits at the top.
  P.scroll = function (mode) {
    var l = this.log, a = this.anchor, inst = this.fast || reduce;
    var max = l.scrollHeight - l.clientHeight, to = max;
    if (mode !== 'end' && a && a.isConnected) to = Math.min(max, a.offsetTop - parseFloat(getComputedStyle(l).paddingTop));
    if (inst) l.scrollTop = Math.max(0, to);
    else l.scrollTo({ top: Math.max(0, to), behavior: 'smooth' });
  };
  P.say = function (text) {
    var u = el('p', 'arp-u'); u.textContent = text;
    u.insertAdjacentHTML('afterbegin', '<span class="arp-sr">You: </span>');
    this.anchor = this.add(u);
    this.emit('sent');
    this.scroll();
    return u;
  };

  P.reply = async function (blocks, x) {
    x = x || {};
    var s = this, run = this.run, m = el('div', 'arp-ai');
    m.innerHTML = '<span class="arp-sr">Ask Ramsey: </span>';
    this.setBusy(true);
    this.add(m, true);
    if (x.steps) {
      var th = el('p', 'arp-think', 'Thinking<i></i><i></i><i></i>');
      m.appendChild(th); this.scroll();
      await this.wait(1100); if (run !== this.run) return false;
      th.remove();
      var d = el('details', 'arp-steps');
      d.innerHTML = '<summary>Completed ' + x.steps.length + ' steps' + I.down + '</summary><ul>' + x.steps.map(function (t) { return '<li>' + I.check + t + '</li>'; }).join('') + '</ul>';
      m.appendChild(d);
    } else { await this.wait(500); if (run !== this.run) return false; }
    for (var i = 0; i < blocks.length; i++) {
      var b = blocks[i], n = Array.isArray(b) ? el('ol', '', b.map(function (t) { return '<li>' + t + '</li>'; }).join('')) : el('p', '', b);
      if (!this.fast && !reduce) n.classList.add('is-in');
      m.appendChild(n);
      this.scroll(x.end ? 'end' : '');
      await this.wait(Array.isArray(b) ? 750 : 420); if (run !== this.run) return false;
    }
    if (x.gather) { this.card(m, x.gather); }
    if (x.src) m.appendChild(this.tools(x.src));
    if (x.follow) this.follow(m, x.follow);
    this.scroll(x.gather || x.end ? 'end' : '');
    if (x.src) this.root.classList.add('has-take');
    this.setBusy(false);
    return m;
  };

  P.tools = function (src) {
    var s = this, w = el('div', 'arp-tools'), id = this.id + '-s' + (++uid);
    w.innerHTML = '<button type="button" aria-label="Copy reply">' + I.copy + '</button><button type="button" aria-label="Good response" aria-pressed="false">' + I.good + '</button><button type="button" aria-label="Bad response" aria-pressed="false">' + I.bad + '</button><button type="button" class="arp-src" aria-expanded="false" aria-controls="' + id + '">Sources' + I.down + '</button><div id="' + id + '" hidden><p>Sample sources for this demo</p><ul>' + src.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div>';
    var b = w.querySelectorAll('button');
    b[0].addEventListener('click', function () {
      var text = [].map.call(w.parentNode.querySelectorAll(':scope > p, :scope > ol > li'), function (n) { return n.textContent; }).join('\n');
      var ok = function () { s.toast('Reply copied'); }, no = function () { s.toast('Couldn’t copy in this browser'); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, no); else no();
    });
    [1, 2].forEach(function (i) {
      b[i].addEventListener('click', function () {
        var on = b[i].getAttribute('aria-pressed') !== 'true';
        b[3 - i].setAttribute('aria-pressed', 'false'); b[i].setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) s.toast('Thanks for the feedback');
      });
    });
    b[3].addEventListener('click', function () {
      var p = w.lastChild; p.hidden = !p.hidden; b[3].setAttribute('aria-expanded', p.hidden ? 'false' : 'true');
    });
    return w;
  };

  P.follow = function (m, k) {
    var s = this, w = el('div', 'arp-follow'), left = T[k].follow.map(function (f, i) { return i; }).filter(function (i) { return s.used.indexOf(k + i) < 0; });
    if (left.length) {
      w.innerHTML = '<p>Keep going</p>';
      left.forEach(function (i, j) {
        var b = btn('arp__q', T[k].follow[i][0]); b.style.setProperty('--i', j);
        b.addEventListener('click', function () {
          if (s.busy) return;
          s.used.push(k + i);
          s.dropFollow(); s.emit('follow');
          s.say(T[k].follow[i][0]); s.focusLog();
          s.reply(T[k].follow[i][1], { steps: ['Read your question', 'Found related Ramsey guidance'], src: T[k].src, follow: k });
        });
        w.appendChild(b);
      });
    } else {
      w.innerHTML = '<p>That’s the end of this demo conversation.</p>';
      var n = btn('arp__q', 'Start a new conversation'); n.setAttribute('data-a', 'new'); w.appendChild(n);
    }
    if (!this.fast && !reduce) w.classList.add('is-in');
    m.appendChild(w);
  };
  P.dropFollow = function () { [].forEach.call(this.log.querySelectorAll('.arp-follow'), function (n) { n.remove(); }); };
  P.focusLog = function () { if (root_has(this.root, document.activeElement) || document.activeElement === document.body) { this.log.classList.add('is-quiet'); this.log.focus({ preventScroll: true }); } };

  P.ask = function (text, k, qi) {
    if (this.busy) return;
    var opened = this.g && !this.g.done, lead;
    this.ta.value = ''; this.grow();
    if (this.v === 'home') { this.log.innerHTML = ''; this.view('chat'); }
    this.dropFollow();
    if (!this.first) this.first = text;
    this.n++; this.say(text); this.focusLog(); this.emit('ask', { n: this.n });
    if (!k) {
      ORDER.some(function (t) { return T[t].qs.some(function (q, i) { if (q[0].toLowerCase() === text.toLowerCase()) { k = t; qi = i; return true; } }); });
      if (!k) ORDER.some(function (t) { if (T[t].match.test(text)) { k = t; return true; } });
    }
    if (/suicid|kill myself|end my life|hurt myself/i.test(text)) {
      return this.reply(['I’m a scripted portfolio demo, so I can’t help with this, and you deserve a real person. If you’re in the U.S., call or text 988 any time. If you’re somewhere else, please reach out to local emergency services or someone you trust.']);
    }
    if (this.early) return this.plain(text, k, qi);
    if (!k) return this.fallback();
    if (opened) this.g.card.replaceWith(el('p', 'arp-sum arp-sum--skip', 'Details skipped'));
    this.cur = k;
    lead = qi != null ? T[k].qs[qi][1] : T[k].open;
    return this.reply([lead, LEAD], { steps: ['Read your question', 'Found Ramsey guidance on ' + T[k].label.toLowerCase(), 'Checked what else would help'], gather: k, src: T[k].src });
  };
  // Section 03: the first version answers right away, and people keep typing.
  P.plain = function (text, k, qi) {
    var f = null, said = this.used.indexOf(k) >= 0;
    ORDER.forEach(function (t) { T[t].follow.forEach(function (x) { if (x[0].toLowerCase() === text.toLowerCase()) f = [t, x[1]]; }); });
    if (f) return this.reply(f[1], { src: T[f[0]].src });
    if (!k || said) return this.fallback();
    this.used.push(k); this.cur = k;
    return this.reply([qi != null ? T[k].qs[qi][1] : T[k].open].concat(T[k].personal({})), { src: T[k].src });
  };
  P.step = async function (i) {
    var s = this, run, q = T.debt.qs[0][0];
    this.auto = 0;
    if (i === 1) {
      this.home(); run = this.run;
      for (var n = reduce ? q.length : 1; n <= q.length; n++) {
        this.ta.value = q.slice(0, n); this.grow();
        await this.wait(32); if (run !== this.run || this.ta.value !== q.slice(0, n)) return;
      }
      return;
    }
    if (i === 2 || this.n !== 1 || this.used[0] !== 'debt' || this.busy) {
      this.home(); run = this.run;
      this.fast = i === 3;
      if (!await this.ask(q, 'debt', 0) || run !== this.run || i === 2) return;
    }
    return s.ask(T.debt.follow[1][0], 'debt');
  };
  P.fallback = function () {
    var s = this;
    this.reply(['That’s a good question, but this is a portfolio demo with scripted replies, so I don’t have an answer ready. Here are some I can walk through:'], { end: true }).then(function (m) {
      if (!m) return;
      var w = el('div', 'arp-follow is-in');
      [['debt', 0], ['budget', 1], ['save', 1]].forEach(function (p, j) {
        var b = btn('arp__q', T[p[0]].qs[p[1]][0]); b.style.setProperty('--i', j);
        b.addEventListener('click', function () { s.ask(T[p[0]].qs[p[1]][0], p[0], p[1]); });
        w.appendChild(b);
      });
      m.appendChild(w); s.scroll('end');
    });
  };

  /* ---------- Context gatherer ---------- */
  P.card = function (m, k) {
    var g = { k: k, i: 0, a: {}, done: false };
    T[k].gather.forEach(function (q) { g.a[q.k] = null; });
    this.g = g;
    g.card = el('section', 'arp-card'); g.card.setAttribute('aria-label', 'Tell us about your situation');
    if (!this.fast && !reduce) g.card.classList.add('is-in');
    m.appendChild(g.card);
    this.drawCard();
    this.emit('gather');
  };
  P.drawCard = function (focus) {
    var s = this, g = this.g, qs = T[g.k].gather, q = qs[g.i], n = qs.length, id = this.id + '-g' + (++uid), v = g.a[q.k];
    g.card.className = 'arp-card' + (g.card.classList.contains('is-in') ? ' is-in' : '');
    g.card.innerHTML = '<div class="arp-card__top"><button type="button" class="arp__ib" data-g="prev" aria-label="Previous question"' + (g.i ? '' : ' disabled') + '>' + I.chevL + '</button><span aria-live="polite">' + (g.i + 1) + ' of ' + n + '</span><button type="button" class="arp__ib" data-g="next" aria-label="Next question"' + (g.i < n - 1 ? '' : ' disabled') + '>' + I.chevR + '</button><button type="button" class="arp__ib arp-card__x" data-g="skip" aria-label="Skip these questions for now">' + I.x + '</button></div>' +
      '<p class="arp-card__q" id="' + id + '">' + q.q + '</p>' +
      (q.t === 'money'
        ? '<div class="arp-card__in"><i>' + I.pencil + '</i><span aria-hidden="true">$</span><input type="text" inputmode="numeric" autocomplete="off" maxlength="11" placeholder="Type your answer…" aria-labelledby="' + id + '"></div>'
        : '<div class="arp-card__opts" role="radiogroup" aria-labelledby="' + id + '">' + q.o.map(function (o) { return '<label><input type="radio" name="' + id + '"><i></i><span>' + o + '</span></label>'; }).join('') + '</div>') +
      '<div class="arp-card__ft"><button type="button" class="arp-card__go" data-g="go"></button></div>';
    var go = g.card.querySelector('[data-g="go"]');
    function label() { var has = g.a[q.k] != null; go.textContent = has ? 'Continue' : 'Skip'; go.classList.toggle('is-on', has); }
    function step(i) { g.i = i; s.drawCard(true); s.scroll('end'); }
    if (q.t === 'money') {
      var inp = g.card.querySelector('input'), box = inp.parentNode;
      if (v != null) inp.value = v.toLocaleString('en-US');
      box.classList.toggle('has-v', v != null);
      inp.addEventListener('input', function () {
        var d = inp.value.replace(/[^\d]/g, '').slice(0, 8);
        g.a[q.k] = d === '' ? null : +d; inp.value = d === '' ? '' : (+d).toLocaleString('en-US');
        box.classList.toggle('has-v', d !== ''); label();
      });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go.click(); } });
      if (focus) inp.focus({ preventScroll: true });
    } else {
      var rs = [].slice.call(g.card.querySelectorAll('input'));
      rs.forEach(function (r, i) {
        r.checked = v === q.o[i];
        r.addEventListener('change', function () { g.a[q.k] = q.o[i]; label(); });
        r.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go.click(); } });
      });
      if (focus) (rs.filter(function (r) { return r.checked; })[0] || rs[0]).focus({ preventScroll: true });
    }
    g.card.querySelector('[data-g="prev"]').onclick = function () { step(g.i - 1); };
    g.card.querySelector('[data-g="next"]').onclick = function () { step(g.i + 1); };
    g.card.querySelector('[data-g="skip"]').onclick = function () { s.submitCard(true); };
    go.onclick = function () { if (g.a[q.k] != null) s.emit('know', { k: q.k, v: s.fmt(q, g.a[q.k]) }); if (g.i < n - 1) step(g.i + 1); else s.submitCard(); };
    label();
  };
  P.fmt = function (q, v) { return v == null ? 'Skipped' : q.t === 'money' ? usd(v) : v; };
  P.submitCard = function (skip) {
    if (this.busy) return;
    var s = this, g = this.g, qs = T[g.k].gather, m = g.card.parentNode;
    if (skip) qs.forEach(function (q) { g.a[q.k] = null; });
    var none = qs.every(function (q) { return g.a[q.k] == null; });
    g.done = true;
    var sum = el('div', 'arp-sum');
    sum.innerHTML = '<div><b>' + (none ? 'No details shared' : 'What you shared') + '</b><button type="button">' + (none ? 'Add details' : 'Edit') + '</button></div>' + (none ? '' : '<dl>' + qs.map(function (q) { return '<div><dt>' + q.s + '</dt><dd>' + s.fmt(q, g.a[q.k]) + '</dd></div>'; }).join('') + '</dl>');
    if (!this.fast && !reduce) sum.classList.add('is-in');
    g.card.replaceWith(sum);
    sum.querySelector('button').addEventListener('click', function () {
      s.cancel(); s.setBusy(false);
      while (m.nextSibling) m.nextSibling.remove();
      g.i = 0; g.done = false; s.g = g;
      sum.replaceWith(g.card); s.drawCard(true); s.scroll('end');
      s.emit('gather');
    });
    this.anchor = sum; this.focusLog();
    this.emit('shared', { none: none });
    return this.reply(T[g.k].personal(g.a), { steps: none ? ['Found Ramsey guidance', 'Chose a place to start'] : ['Reviewed what you shared', 'Matched it to Ramsey guidance', 'Chose a place to start'], src: T[g.k].src, follow: g.k })
      .then(function (r) { if (r) s.emit('answer', { none: none }); return r; });
  };
  P.fill = function () {
    var g = this.g; if (!g || g.done || this.busy) return false;
    T[g.k].gather.forEach(function (q) { g.a[q.k] = q.eg; });
    g.i = T[g.k].gather.length - 1; this.drawCard(); this.scroll('end');
    var s = this; T[g.k].gather.forEach(function (q) { s.emit('know', { k: q.k, v: s.fmt(q, q.eg) }); });
    return true;
  };

  P.takeaways = function () {
    var k = this.cur, g = this.g, b = this.$('.arp__tb'), s = this, t = T[k];
    var got = g ? t.gather && g.k === k ? t.gather.filter(function (q) { return g.done && g.a[q.k] != null; }) : [] : [];
    b.innerHTML = '<p class="arp__mk">You asked</p><p>' + esc(this.first) + '</p>' +
      (got.length ? '<p class="arp__mk">You shared</p><p>' + got.map(function (q) { return q.s + ': <b>' + s.fmt(q, g.a[q.k]) + '</b>'; }).join('<br>') + '</p>' : '') +
      '<p class="arp__mk">Your next steps</p><ol>' + t.take.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>';
  };

  /* ---------- States the case study can jump to ---------- */
  P.start = function (q) { this.clear(); this.cur = 'debt'; this.first = q; this.view('chat'); };
  P.show = async function (st) {
    if (st === 'start') { this.home(); return; }
    if (st === 'blank') { this.home(); this.root.classList.add('is-blank'); return; }
    this.start(DEMO_Q);
    this.log.setAttribute('aria-live', 'off');
    this.fast = true;
    this.say(DEMO_Q);
    var ok = await this.reply([T.debt.open, LEAD], { steps: ['Read your question', 'Found Ramsey guidance on debt', 'Checked what else would help'], gather: 'debt', src: T.debt.src });
    if (ok && st === 'continue') {
      var g = this.g; T.debt.gather.forEach(function (q) { g.a[q.k] = q.eg; });
      this.fast = true;
      ok = await this.submitCard();
      if (ok) { this.fast = true; this.scroll('end'); this.fast = false; }
    }
    this.log.removeAttribute('aria-live');
  };
  P.play = async function () {
    var id = this.auto = ++uid, s = this, go = function () { return s.auto === id; };
    function nap(ms) { return new Promise(function (ok) { setTimeout(ok, reduce ? 0 : ms); }); }
    this.home();
    await nap(700); if (!go()) return;
    var tp = this.$('[data-t="debt"]'); tp.classList.add('is-tap'); await nap(450); tp.classList.remove('is-tap'); if (!go()) return;
    this.topic('debt'); await nap(1100); if (!go()) return;
    var b = this.$('.arp__row'); b.classList.add('is-tap'); await nap(600); if (!go()) return;
    if (!await this.ask(T.debt.qs[0][0], 'debt', 0) || !go()) return;
    await nap(900);
    for (var i = 0; i < 3; i++) {
      if (!go()) return;
      var q = T.debt.gather[i]; this.g.a[q.k] = q.eg; this.g.i = i; this.drawCard(); this.scroll('end');
      await nap(1000);
    }
    if (go()) this.submitCard();
  };
  P.compare = async function (mode) {
    var s = this, run;
    this.start(CMP_Q); run = this.run; this.emit('cmp');
    this.say(CMP_Q);
    if (mode === 'gather') return this.reply([LEAD], { gather: 'debt' });
    var turns = [['About how much debt do you have?', '$18,000.', 'debt', '$18,000'], ['What’s your monthly take-home pay?', '$4,500.', 'pay', '$4,500'], ['Are you current on your minimum payments?', 'Yes, but it’s getting difficult.', 'now', 'Yes']];
    for (var i = 0; i < turns.length; i++) {
      if (!await this.reply([turns[i][0]], { end: true }) || run !== this.run) return;
      await this.wait(1000); if (run !== this.run) return;
      this.say(turns[i][1]); this.scroll('end');
      this.emit('know', { k: turns[i][2], v: turns[i][3] });
      await this.wait(500); if (run !== this.run) return;
    }
    var ok = await this.reply(T.debt.personal({ debt: 18000, pay: 4500, now: 'Yes' }), { src: T.debt.src, follow: 'debt' });
    if (ok) this.emit('answer', {});
  };

  window.AskRamseyDemo = { create: function (host, opts) { return new Demo(host, opts); } };
})();
