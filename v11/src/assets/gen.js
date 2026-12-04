/* Legacy Network V11 · three versions of the same site, chosen in Settings.
   Original: the standard site. Boomers (50+): larger print, calm pace, plain words, guided steps,
   health and family first, no social-media talk. Millennials: bold and visual, the app and the
   ready-made content library first, transparent pricing and a straight-answers FAQ.
   The facts (products, prices, guarantee, sessions) are identical in every version; only the
   look, the order, the words and the emphasis change. */
(() => {
  const d = document, root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const GENS = [
    { k: 'original', n: 'Original', d: 'The standard Legacy Network site.' },
    { k: 'boomers', n: 'Boomers · 50+', d: 'Larger print, a calm pace, plain words and guided steps.' },
    { k: 'millennials', n: 'Millennials', d: 'Bold and visual. Straight to the app, the content and the pricing.' }
  ];
  const gen = GENS.some(g => g.k === root.dataset.gen) ? root.dataset.gen : 'original';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const set = (sel, html, ctx) => { const el = $(sel, ctx); if (el) el.innerHTML = html; return el; };
  const setAll = (sel, html) => $$(sel).forEach(el => { el.innerHTML = html; });
  const isHome = !!$('.hero[data-chapter="00"]'), isContact = !!$('.ct-hero');

  /* ---------- Settings: gear in the header, version chooser + text size ---------- */
  const gear = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
  const act = $('.top-act');
  if (act) act.insertAdjacentHTML('afterbegin', `<button class="gear" type="button" popovertarget="settings" aria-label="Settings">${gear}<span class="gear-l">Settings</span></button>`);
  const lg = () => root.classList.contains('text-lg');
  d.body.insertAdjacentHTML('beforeend', `
<div id="settings" class="settings" popover>
  <div class="st-head"><p class="st-t">Settings</p><button class="st-x" type="button" popovertarget="settings" popovertargetaction="hide" aria-label="Close settings">×</button></div>
  <p class="st-l" id="st-v">Site version</p>
  <div class="st-opts" role="radiogroup" aria-labelledby="st-v">
    ${GENS.map(g => `<button type="button" role="radio" class="st-opt" data-gen-pick="${g.k}" aria-checked="${g.k === gen}"><span class="st-dot" aria-hidden="true"></span><span><b>${g.n}</b><span>${g.d}</span></span></button>`).join('')}
  </div>
  <p class="st-l">Text size</p>
  <button type="button" class="st-opt st-text" data-st-text aria-pressed="${lg()}"><span class="st-sw" aria-hidden="true"><i></i></span><span><b>Larger text</b><span>Easier to read on every page</span></span></button>
  <p class="st-note">Your choice is saved on this device. Same facts, prices and products in every version.</p>
</div>`);
  $$('[data-gen-pick]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.genPick; if (k === gen) return;
    try { localStorage.setItem('ln-gen', k); } catch (e) {}
    const u = new URL(location.href); u.searchParams.delete('v'); u.hash = '';
    location.replace(u.pathname + (u.search || ''));
  }));
  const tb = $('[data-st-text]');
  tb && tb.addEventListener('click', () => {
    const on = root.classList.toggle('text-lg');
    try { localStorage.setItem('ln-text', on ? 'lg' : 'md'); } catch (e) {}
    tb.setAttribute('aria-pressed', String(on));
    const aa = $('[data-text-toggle]'); aa && aa.setAttribute('aria-pressed', String(on));
    window.ScrollTrigger && setTimeout(() => ScrollTrigger.refresh(), 60);
  });
  const menuNav = $('#menu nav');
  if (menuNav) menuNav.insertAdjacentHTML('beforeend', `<button type="button" class="menu-set" popovertarget="settings"><i>⚙</i>Settings · ${esc(GENS.find(g => g.k === gen).n)}</button>`);

  if (gen === 'original') return;

  /* ---------- Shared header, menu and footer wording ---------- */
  const NAV = {
    boomers: [['#who', 'About us'], ['#why', 'Our story'], ['#how', 'How it works'], ['#plans', 'Prices']],
    millennials: [['#how', 'The app'], ['#library', 'Library'], ['#plans', 'Pricing'], ['#faq', 'Real talk']]
  }[gen];
  const base = isHome ? '' : '/';
  const topNav = $('.top-nav');
  if (topNav) topNav.innerHTML = NAV.map(([h, t]) => `<a href="${base}${h}">${t}</a>`).join('');
  const talk = gen === 'boomers' ? 'Talk with a person' : 'Talk to us';
  $$('.top-act a[href="/contact"]').forEach(a => { a.textContent = talk; });
  const lead = d.querySelector('meta[name="description"]');
  if (lead && gen === 'boomers') lead.content = 'Legacy Network is a friendly, trusted community that helps people feel their best, add a steady income and leave something good for their families, one simple step at a time.';
  if (lead && gen === 'millennials') lead.content = 'Health and side income, built for your phone. Ready-made content to share, an app that plans your day, and transparent pricing. Start free.';

  /* ---------- Contact page ---------- */
  if (isContact) {
    if (gen === 'boomers') {
      set('.ct-hero .eyebrow', 'We are here to help');
      set('.ct-hero h1', 'Talk with a real person. <em>We would be glad to help.</em>');
      set('.ct-hero .lead', 'Have a question, or want someone to walk you through it? Leave your name and how to reach you, and a friendly person from Legacy Network will get back to you. No pressure, ever.');
      set('.ct-steps li:nth-child(1) div', '<b>You leave your details</b><span>Your name, email and phone, and how you would like us to contact you.</span>');
      set('.ct-steps li:nth-child(2) div', '<b>A real person calls or writes</b><span>Someone from Legacy answers your questions in plain words, at your pace.</span>');
      set('.ct-steps li:nth-child(3) div', '<b>You decide what is right for you</b><span>Better health, a steady extra income, or both. Take all the time you need.</span>');
      set('.ct-form h2', 'Send us a note');
      set('.ct-form > p', 'Only your email is needed. Text messages are optional, and you can reply STOP at any time to stop them.');
    } else {
      set('.ct-hero .eyebrow', 'Talk to us');
      set('.ct-hero h1', 'Got questions? <em>Ask us anything.</em>');
      set('.ct-hero .lead', 'Drop your details and a real person on the team gets back to you. No bots, no pressure, no endless sequence.');
      set('.ct-steps li:nth-child(3) div', '<b>You call the shots</b><span>Health, side income, or both. Your pace, your call.</span>');
    }
    const rows = $$('.ct-link');
    if (rows.length === 4 && gen === 'millennials') { rows[0].firstChild.textContent = 'Try the free 21-day challenge '; rows[1].firstChild.textContent = 'See the app '; rows[2].firstChild.textContent = 'Pricing, no surprises '; }
    if (rows.length === 4 && gen === 'boomers') { rows[1].firstChild.textContent = 'How it works, step by step '; rows[2].firstChild.textContent = 'Prices '; }
    return;
  }
  if (!isHome) return;

  /* ---------- Home page copy ---------- */
  const H1 = (a, b) => `<span class="m"><span class="hin" style="--d:1">${a}</span></span> <span class="m"><em class="hin" style="--d:2">${b}</em></span>`;
  const FIN = (a, b) => `<span class="m"><span data-fr>${a}</span></span> <span class="m"><em data-fr>${b}</em></span>`;
  const arrow = ' <span class="arr" aria-hidden="true">→</span>';

  const COPY = {
    boomers: {
      '.hero .eyebrow': 'Welcome. We are glad you are here.',
      '.hero h1': H1('Feel your best.', 'Secure what matters most.'),
      '.hero .lead': 'Legacy Network is a friendly, trusted community of people who help each other stay healthy, add a steady income, and leave something good for their families. You will never have to figure it out alone. We walk with you every step of the way.',
      '.hero .row .btn-sky': 'Talk with a real person' + arrow,
      '.hero .row .btn-ghost': 'See how it works',
      '.hero .cap': '<span class="live" aria-hidden="true"></span>A 4-minute welcome · tap the sound button to listen',
      '#who h2': 'Good people. Good values. <em>A place where you belong.</em>',
      '#who .lead': 'Here you will find people who share your values, believe in you, and genuinely want to see you do well. Nobody gets left behind.',
      '#home h2': 'In a fast-changing world, <em>it helps to have good people beside you.</em>',
      '#home .copy p:nth-of-type(2)': 'Prices keep going up. Retirement can feel less certain. Families live farther apart than they used to. We cannot control all of it, <strong class="fill" data-fill>but we can choose the people who walk beside us.</strong>',
      '#home .copy p:nth-of-type(3)': 'Legacy is built on old-fashioned values: hard work, honesty, generosity and keeping your word. We value:',
      '#values h2': 'More than a business. <em>A circle of friends.</em>',
      '#why h2': 'Good health. Peace of mind. <em>Something to pass on.</em>',
      '#why .three li[data-t="0"]': '<b>Better health</b><span>Feel stronger and keep doing the things you love, for years to come.</span>',
      '#why .three li[data-t="1"]': '<b>Peace of mind</b><span>Add a steady extra income to help with retirement, bills and the things that matter.</span>',
      '#why .three li[data-t="2"]': '<b>A lasting legacy</b><span>Help your children, your grandchildren and your community.</span>',
      '#why .play span': '<i aria-hidden="true"></i>Watch: why our founder built Legacy',
      '#thrive h2': 'You will never be left <em>to figure it out alone.</em>',
      '#thrive .thrive-text p:first-child': 'Every member has experienced <mark data-ul>mentors</mark> who have walked this road before. We offer <mark data-ul>friendly guidance</mark>, <mark data-ul>simple tools</mark> that do the hard parts for you, and <mark data-ul>real people</mark> to talk to when you have a question.',
      '#thrive .you': 'Bring your life experience and your willingness to learn. <strong>We will take care of the rest, one step at a time.</strong>',
      '#how h2': 'Simple, guided, <em>and done with you.</em>',
      '#how .sub': 'The Legacy app works like a helpful assistant. Each day it shows you one or two simple things to do, writes your messages for you, and lets you know when a friend has a question.',
      '#how .how-card:nth-of-type(1) .ph-top b': 'Day 6',
      '#how .how-card:nth-of-type(1) .ph-h': 'Good morning, William. Here is your simple list.',
      '#how .how-card:nth-of-type(1) .ph-bar': '<span>Your progress</span><span>71%</span><i><s style="width:71%"></s></i>',
      '#how .how-card:nth-of-type(1) h3': 'A short, simple list each day',
      '#how .how-card:nth-of-type(1) > p': 'Two or three things to do, explained in plain words. Check them off at your own pace.',
      '#how .how-card:nth-of-type(2) h3': 'We write the message for you',
      '#how .how-card:nth-of-type(2) > p': 'Choose a friend or family member and what they care about. We write a kind, personal note you can send by text or email. Nothing to post online.',
      '#how .how-card:nth-of-type(3) .ph-top b': '2 questions',
      '#how .how-card:nth-of-type(3) .ph-alert b': 'Jessica has a question',
      '#how .how-card:nth-of-type(3) h3': 'Know when a friend has a question',
      '#how .how-card:nth-of-type(3) > p': 'When someone you shared with wants to know more, you get a gentle reminder with a kind reply ready to send. No pressure, and no cold calls.',
      '#how .how-note': 'Have a question at any time? Ask Legacy in plain English, or talk with your mentor.',
      '#start h2': 'Where would you <em>like to begin?</em>',
      '[data-pick="health"]': 'Feel better',
      '[data-pick="income"]': 'Add income for retirement',
      '[data-panel="health"] p': 'One small, simple step each day for 21 days, with a short daily check-in. By week three you will know how you feel. It is free to start, and the products come with a 120-day guarantee.',
      '[data-panel="health"] .btn': 'Start the free health challenge' + arrow,
      '[data-panel="income"] h3': 'Learn how it works first, at no cost',
      '[data-panel="income"] p': 'Start with two short videos, Welcome &amp; Overview and Business Foundation. About 16 minutes, completely free. You will understand exactly how it works before you spend a penny, and a mentor can go through it with you.',
      '[data-panel="income"] .btn': 'See the lessons' + arrow,
      '[data-panel="member"] p': 'Your simple list for today is ready, the people who replied to you are right at the top, and your lessons are saved exactly where you stopped.',
      '#learn h2': 'Easy lessons, <em>at your own pace.</em>',
      '#stories p:not(.eyebrow)': 'Hear from a member, in their own words.',
      '#plans h2': 'Simple, honest prices. <em>No surprises.</em>',
      '#plans .plan-note': 'Cancel any time. Not sure which is right for you? <a href="/contact">Talk with a person first.</a>',
      '#way h2': 'Our promise to you: <em>clear, honest and helpful.</em>',
      '#way li[data-w="0"]': '<span class="w-n">01</span><b>Simple</b><span>Plain steps and no jargon</span>',
      '#way li[data-w="1"]': '<span class="w-n">02</span><b>Honest</b><span>People before profits</span>',
      '#way li[data-w="2"]': '<span class="w-n">03</span><b>Helpful</b><span>Tools that do the hard parts</span>',
      '#way li[data-w="3"]': '<span class="w-n">04</span><b>Generous</b><span>We help each other succeed</span>',
      '#legacy .finale-h': FIN('Legacy is not only what you leave behind.', 'It is what you build into the people you love.'),
      '#legacy .sign': 'Feel your best. Secure your family. Help others do the same.',
      '#legacy .row': '<a class="btn btn-sky btn-lg" href="/contact">Talk with a real person' + arrow + '</a><a class="btn btn-ghost btn-lg" href="#start">Start the free health challenge</a><a class="btn btn-ghost btn-lg" href="/login">Member login</a>'
    },
    millennials: {
      '.hero .eyebrow': 'Health + side income · built for your phone',
      '.hero h1': H1('Build it your way.', 'We already made the content.'),
      '.hero .lead': 'Feel better, build income from your phone, and never start from a blank screen. Every video, post and message is ready to grab and send. No cold calls, no awkward pitches. Your people, your pace.',
      '.hero .row .btn-sky': 'Start free' + arrow,
      '.hero .row .btn-ghost': 'See the app',
      '.hero .cap': '<span class="live" aria-hidden="true"></span>The 4-minute overview',
      '#who h2': 'Success hits different <em>with the right people.</em>',
      '#who .lead': 'Build alongside people who actually want you to win, not people trying to sell you something.',
      '#home h2': 'The world is unpredictable. <em>Your circle does not have to be.</em>',
      '#home .copy p:nth-of-type(2)': 'Jobs shift, prices climb, and everyone is more disconnected than they want to be. You cannot control all of it, <strong class="fill" data-fill>but you can choose who you build with.</strong>',
      '#home .copy p:nth-of-type(3)': 'We keep it real: work hard, be honest, give back, help each other win. What we are about:',
      '#values h2': 'Not a sales floor. <em>A community.</em>',
      '#why h2': 'Health, freedom, impact. <em>Pick all three.</em>',
      '#why .three li[data-t="0"]': '<b>Feel better</b><span>More energy for the life you are actually living.</span>',
      '#why .three li[data-t="1"]': '<b>More options</b><span>Income that flexes around your job, your kids and your plans.</span>',
      '#why .three li[data-t="2"]': '<b>Real impact</b><span>Use what you build to lift your family and your community.</span>',
      '#why .play span': '<i aria-hidden="true"></i>Watch: why Legacy exists',
      '#thrive h2': 'You bring the drive. <em>We bring everything else.</em>',
      '#thrive .thrive-text p:first-child': '<mark data-ul>Mentors</mark> who have done it, a <mark data-ul>content library</mark> that is always stocked, <mark data-ul>smart tools</mark> that do the busywork, and a <mark data-ul>team</mark> that has your back.',
      '#thrive .you': 'No guessing and no blank screens. <strong>Here is everything you need, and you have full access.</strong>',
      '#how h2': 'Your whole business. <em>One app.</em>',
      '#how .sub': 'A daily game plan built from your numbers, a library of ready-made content, and a heads-up the moment someone is interested. Open it when it suits you. It never locks you out until you post.',
      '#how .how-card:nth-of-type(1) h3': 'A game plan, not a guilt trip',
      '#how .how-card:nth-of-type(1) > p': 'Three moves picked from your real numbers. Hit them and watch your rank climb. Skip a day and nothing breaks.',
      '#how .how-card:nth-of-type(2) h3': 'Grab it, tweak it, send it',
      '#how .how-card:nth-of-type(2) > p': 'Pick who it is for and what they are into. The message is written in your voice, with a page made just for them.',
      '#how .how-card:nth-of-type(3) h3': 'Know who is actually interested',
      '#how .how-card:nth-of-type(3) > p': 'Get a heads-up when someone watches, clicks or asks. Your reply is already drafted.',
      '#how .how-note': 'Plus: Ask Legacy anything, a live team view, and a shop that gets what people are looking for.',
      '#start h2': 'What are you <em>here for?</em>',
      '[data-pick="health"]': 'More energy',
      '[data-pick="income"]': 'Side income',
      '[data-pick="member"]': 'Already a member',
      '[data-panel="health"] p': 'One small step a day and a quick check-in. See how you feel by week three. Free to start, with a 120-day guarantee on the products.',
      '[data-panel="income"] h3': 'See the whole model first',
      '[data-panel="income"] p': 'Two free sessions, about 16 minutes total. You will know exactly how it works before you spend a dollar.',
      '[data-panel="member"] p': 'Your game plan is ready, your people are sorted by who is interested, and your training picks up right where you left off.',
      '#learn h2': 'Bite-size sessions. <em>Finish them on a lunch break.</em>',
      '#plans h2': 'Transparent pricing. <em>Upgrade only if you want to.</em>',
      '#plans .plan-note': 'Month to month. Cancel any time.',
      '#way h2': 'How we roll: <em>simple, real, smart, generous.</em>',
      '#way li[data-w="0"]': '<span class="w-n">01</span><b>Simple</b><span>No fluff, clear next steps</span>',
      '#way li[data-w="1"]': '<span class="w-n">02</span><b>Real</b><span>People over pitches</span>',
      '#way li[data-w="2"]': '<span class="w-n">03</span><b>Smart</b><span>Tools that do the busywork</span>',
      '#way li[data-w="3"]': '<span class="w-n">04</span><b>Generous</b><span>Your win is our win</span>',
      '#legacy .finale-h': FIN('Legacy is not just what you leave behind.', 'It is who you bring with you.'),
      '#legacy .sign': 'Build your life your way. Bring your people with you.',
      '#legacy .row': '<a class="btn btn-sky btn-lg" href="#start">Start free' + arrow + '</a><a class="btn btn-ghost btn-lg" href="#library">Browse the library</a><a class="btn btn-ghost btn-lg" href="/login">Member login</a>'
    }
  }[gen];
  Object.keys(COPY).forEach(k => set(k, COPY[k]));
  const hb = $('.hero .row .btn-sky'), hg = $('.hero .row .btn-ghost');
  if (gen === 'millennials') { hb && (hb.href = '#start'); hg && (hg.href = '#how'); }
  if (gen === 'boomers') { hg && (hg.href = '#steps'); }

  /* ---------- New sections ---------- */
  const main = $('#main');
  const add = html => { const t = d.createElement('template'); t.innerHTML = html.trim(); const el = t.content.firstElementChild; main.appendChild(el); return el; };
  const faq = (cls, items) => `<section class="sec ${cls} faq" id="faq" data-chapter="x" data-name="FAQ"><div class="wrap faq-in"><div class="faq-head"><p class="eyebrow" data-r><i>00</i> FAQ</p><h2 data-r>${items.h}</h2>${items.p ? `<p class="sub" data-r>${items.p}</p>` : ''}</div><div class="faq-list" data-r>${items.q.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>`;

  if (gen === 'boomers') {
    add(`<section class="sec steps" id="steps" data-chapter="x" data-name="Steps"><div class="wrap">
      <p class="eyebrow" data-r><i>00</i> Getting started</p>
      <h2 data-r>Getting started is easy. <em>Here is exactly what happens.</em></h2>
      <ol class="step3" data-r>
        <li><span class="s-n">1</span><div><b>Talk with a real person</b><p>Leave your name and how to reach you. A friendly member of our team answers your questions in plain words. There is no obligation.</p></div></li>
        <li><span class="s-n">2</span><div><b>Try the free 21-day health challenge</b><p>One small step each day and a short check-in. You see how you feel, and it costs nothing to start.</p></div></li>
        <li><span class="s-n">3</span><div><b>Learn at your own pace, with a mentor beside you</b><p>Short videos you can pause and rewatch. Your mentor shows you each step until it feels easy.</p></div></li>
      </ol>
      <div class="row" data-r><a class="btn btn-blue btn-lg" href="/contact">Talk with a real person${arrow}</a><a class="btn btn-line btn-lg" href="#start">Start the health challenge</a></div>
    </div></section>`);
    add(faq('tint', { h: 'Common questions, <em>plain answers.</em>', p: 'The things people ask us most. If your question is not here, we are happy to talk it through with you.', q: [
      ['Do I need to be good with technology?', 'No. The app is simple, and your mentor will help you set it up and show you each step until it feels comfortable. Many of our members had never used anything like it before.'],
      ['Do I have to use Facebook or social media?', 'No. You can share by text message or email with people you already know. Posting online is completely optional.'],
      ['Do I have to sell to my friends and family?', 'Never with pressure. You share what has helped you, only with people you choose, using a kind note we help you write. If they are not interested, that is perfectly fine.'],
      ['What does it cost?', 'It is free to start. Full access is $39.99 a month, and you can cancel any time. Builder is $50 and Pro is $75 a month if you later want the extra business sessions.'],
      ['Is there a guarantee on the products?', 'Yes. The products come with a 120-day guarantee, so you can try them without worry.'],
      ['Can I talk to a real person?', 'Yes. Use the contact page and someone from Legacy will get back to you, and once you join, your mentor is there to help.']
    ] }));
  } else {
    add(`<section class="sec library" id="library" data-chapter="x" data-name="Library"><div class="wrap">
      <div class="lib-head"><p class="eyebrow" data-r><i>00</i> Content library</p>
      <h2 data-r>We already made it. <em>You just hit send.</em></h2>
      <p class="sub" data-r>Sharing can feel awkward, so we did the hard part. Videos, graphics, stories and product breakdowns, ready for text, Instagram, TikTok, Facebook, WhatsApp and email. Pick one, make it yours, send.</p></div>
      <div class="lib-grid" data-r>
        ${[['/img/p/e9.webp', 'Energy', 'Product video', 1], ['/img/p/proargi-9.webp', 'Heart health', 'Product video', 1], ['/img/l/summit.webp', 'Business overview', 'Business', 0], ['/img/p/biome-shake.webp', 'Microbiome', 'Product video', 1], ['/img/l/group.webp', 'Member stories', 'Stories', 0], ['/img/p/purify-150.webp', 'Elite Health Challenge', '21-day challenge', 1]]
          .map(([src, t, k, shot]) => `<figure class="lib-t${shot ? ' shot' : ''}"><img src="${src}" alt="" loading="lazy"><figcaption><span class="lib-k">${k}</span><b>${t}</b><span class="lib-p" aria-label="Ready for text, Instagram, TikTok and email"><i>Text</i><i>IG</i><i>TikTok</i><i>Email</i></span></figcaption></figure>`).join('')}
      </div>
      <div class="row" data-r><a class="btn btn-blue btn-lg" href="/login">Open the library${arrow}</a><span class="lib-n">Fresh content added by the Legacy team. You never start from scratch.</span></div>
    </div></section>`);
    add(faq('tint', { h: 'Real talk. <em>Straight answers.</em>', p: 'The questions people actually ask before they join.', q: [
      ['Is this one of those network marketing things?', 'It is a team-based business built around Synergy WorldWide products, so yes, you can earn by sharing and by helping others do the same. The difference is how it works here: a ready-made content library and an app that handles the busywork, so you share with people who are actually interested instead of pitching everyone you know.'],
      ['Do I have to recruit my friends?', 'No. Plenty of people just use the products and share what works for them. Building a team is your call, not a requirement.'],
      ['Do I have to make my own content?', 'No. The library is stocked with videos, graphics and posts. Pick one, personalize it, send it.'],
      ['How much time does it take?', 'As much as you give it. The daily game plan takes a few minutes, and the training sessions are short enough for a lunch break.'],
      ['What does it cost?', 'Free to start. Full access is $39.99 a month, Builder $50, Pro $75. Month to month, cancel any time.'],
      ['Will the app nag me until I post?', 'No. It suggests a few moves a day and flags who is interested. It never locks the app or forces you to post.']
    ] }));
  }

  /* ---------- Order, numbering, names ---------- */
  const ORDER = {
    boomers: ['who', 'why', 'home', 'values', 'thrive', 'start', 'steps', 'how', 'learn', 'stories', 'plans', 'faq', 'way', 'legacy'],
    millennials: ['how', 'library', 'start', 'plans', 'faq', 'learn', 'stories', 'who', 'home', 'values', 'why', 'thrive', 'way', 'legacy']
  }[gen];
  const NAMES = {
    boomers: { who: 'About us', why: 'Why Legacy began', home: 'A trusted community', values: 'What we believe', thrive: 'You are never alone', start: 'Where to begin', steps: 'Getting started is easy', how: 'How it works', learn: 'Easy lessons', stories: 'A member’s story', plans: 'Prices', faq: 'Common questions', way: 'Our promise', legacy: 'A legacy for your family' },
    millennials: { how: 'The app', library: 'Content library', start: 'Pick your path', plans: 'Pricing', faq: 'Real talk', learn: 'Training', stories: 'Member story', who: 'Who we are', home: 'Your people', values: 'What we stand for', why: 'Why Legacy', thrive: 'What you get', way: 'How we roll', legacy: 'Your legacy' }
  }[gen];
  ORDER.forEach(id => { const s = d.getElementById(id); s && main.appendChild(s); });
  const total = ORDER.length, pad = n => String(n).padStart(2, '0');
  ORDER.forEach((id, i) => {
    const s = d.getElementById(id); if (!s) return;
    s.dataset.chapter = pad(i + 1); s.dataset.name = NAMES[id];
    const eb = $('.eyebrow', s);
    if (eb) eb.innerHTML = ($('i', eb) ? `<i>${pad(i + 1)}</i> ` : '') + esc(NAMES[id]);
  });
  const sep = $('.chap-sep'); if (sep) sep.textContent = '/ ' + total;
  const chapOl = $('#chapters ol');
  if (chapOl) chapOl.innerHTML = ORDER.map((id, i) => `<li><a href="#${id}"><i>${pad(i + 1)}</i>${esc(NAMES[id])}</a></li>`).join('');
  if (menuNav) {
    const pickIds = gen === 'boomers' ? ['who', 'why', 'start', 'steps', 'how', 'plans', 'faq'] : ['how', 'library', 'start', 'plans', 'faq', 'stories', 'who'];
    menuNav.innerHTML = pickIds.map(id => `<a href="#${id}"><i>${pad(ORDER.indexOf(id) + 1)}</i>${esc(NAMES[id])}</a>`).join('') +
      `<a href="/contact"><i>→</i>${talk}</a><button type="button" class="menu-set" popovertarget="settings"><i>⚙</i>Settings · ${esc(GENS.find(g => g.k === gen).n)}</button>`;
  }
  if (gen === 'boomers') {
    const dock = $('[data-dock]');
    if (dock) dock.insertAdjacentHTML('afterbegin', '<a class="btn btn-sky dock-talk" href="/contact">Talk with a person</a><a class="dock-top" href="#main">Back to top</a>');
    const intro = $('#intro'); intro && intro.remove();
  }
})();
