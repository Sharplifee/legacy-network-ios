/* Legacy Network · Boomers (50+) app.
   Its own app: a calm, large-print assistant. Built from Connor's Dec 2025 demographic memo:
   "They don't know they need to post, so they don't know how, when or what to post."
   "I can make that post for you. Which of the following do you want to share today?"
   "Like walking your grandma or grandpa by the arm at a buffet." And from the Dec 2025 Legacy
   meeting: huge, familiar, easy to read; health, family and security first; no social media.
   No tab bar of icons: a home screen of big labelled buttons, one question per screen,
   a Home and Help button on every page, and plain words everywhere. */
(function () {
  window.LNG = window.LNG || {};
  var A, W = { step: 1, sel: null, name: '', contact: '', how: 'sms', note: '', alt: 0, more: false, last: null };
  function L() { return A || (A = window.LNA); }
  function esc(s) { return L().esc(s); }
  var IC = {
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v12H8l-4 4z"/><path d="M8 9h8M8 12h5"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5c-2.2 4.6-9.2 9-9.2 9z"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4.5" width="19" height="15" rx="3"/><path d="m10 9 5 3-5 3z"/></svg>',
    people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17.5" cy="9.5" r="2.5"/><path d="M16 14.6c2.8.2 4.6 1.9 5.3 4.9"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M9.3 9a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.4-2.7 4"/><path d="M12 17.5h.01"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
    text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5A8.5 8.5 0 1 1 21 12z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="17" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>'
  };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var NOTES = [
    'Hi {f}, I hope you are doing well. I have been learning about {w} and it made me think of you. There is a short video here when you have a quiet moment. No rush at all.',
    'Hello {f}, it was so good to think of you today. I wanted to share something that has helped me: {w}. Take a look whenever it suits you, and let me know what you think.',
    'Dear {f}, I came across {w} and thought you might enjoy it as much as I did. Here is the link. I would love to hear how you are doing.'
  ];
  function curated() { return [552, 541, 512, 502, 516, 515].map(function (id) { return L().item(id); }); }
  function plainCat(c) { return { bfun: 'About the business', pfun: 'About a product', live: 'A recorded call', binfo: 'About the business', pinfo: 'Health information', test: 'Member stories' }[c] || ''; }
  function noteFor(name, it, alt) { return NOTES[alt % NOTES.length].replace(/\{f\}/g, name || 'there').replace(/\{w\}/g, it ? it.t : 'this') + '\n\n' + L().inviteUrl('preview') + '\n\nWarmly,\n' + L().ME.first; }
  function checkedIn() { return L().S.ehcLast === L().dayKey(); }
  function sharedToday() { var t = L().today(); return L().S.shares.some(function (s) { return s.date === t; }); }
  function replied() { var rows = L().S.shares.filter(function (s) { return (s.stage || 0) > 0; }); return rows[0] || { name: 'Linda', date: L().SAMPLE_INVITES[0].date, sample: 1 }; }

  /* ---------- shell: big Home and Help, no icon tab bar ---------- */
  function shell(active, title, body, opt) {
    opt = opt || {}; var home = active === 'home';
    return '<div class="bs"><header class="bt">' +
      (home ? '<a class="bt-logo" href="/today" data-go aria-label="Legacy Network home"><img src="/img/logo-blue.png" alt="Legacy Network"></a>' :
        '<a class="bt-home" href="' + (opt.back || '/today') + '" data-go>' + IC.back + '<span>' + (opt.back && opt.back !== '/today' ? 'Back' : 'Home') + '</span></a>') +
      '<span class="bt-t">' + esc(home ? '' : title || '') + '</span>' +
      '<a class="bt-help" href="/help" data-go>' + IC.help + '<span>Help</span></a></header>' +
      '<main id="main" class="bm">' + body + '</main>' +
      (home ? '' : '<nav class="bb" aria-label="Quick links"><a href="/today" data-go>' + IC.home + '<span>Home</span></a><a href="/help" data-go>' + IC.phone + '<span>Call for help</span></a></nav>') + '</div>';
  }
  function H(h, p) { return '<div class="bh"><h1>' + h + '</h1>' + (p ? '<p>' + p + '</p>' : '') + '</div>'; }

  /* ---------- screens ---------- */
  function vHome() {
    var me = L().ME, d = new Date(), hr = d.getHours(), greet = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
    var ehc = L().ehcCur(), r = replied(), s1 = sharedToday(), s2 = checkedIn(), left = (s1 ? 0 : 1) + (s2 ? 0 : 1);
    var todo = '<section class="b-card b-today"><h2>' + (left ? 'Today you have ' + (left === 1 ? 'one simple thing' : 'two simple things') + ' to do' : 'You have done everything for today. Well done!') + '</h2><ol class="b-todo">' +
      '<li class="' + (s1 ? 'done' : '') + '"><span class="b-tick">' + (s1 ? IC.check : '1') + '</span><div><b>Share something helpful with one person</b><p>Choose what to share and who to send it to. I will write the note for you.</p>' + (s1 ? '<p class="b-ok">Done. Thank you!</p>' : '<a class="b-btn" href="/share" data-go>Start</a>') + '</div></li>' +
      '<li class="' + (s2 ? 'done' : '') + '"><span class="b-tick">' + (s2 ? IC.check : '2') + '</span><div><b>Day ' + ehc + ' of your 21-day health challenge</b><p>Did you take your products today?</p>' + (s2 ? '<p class="b-ok">Done. See you tomorrow.</p>' : '<button class="b-btn green" data-y="checkin">Yes, I did</button>') + '</div></li>' +
      '</ol></section>';
    var reply = '<section class="b-card b-reply"><span class="b-ico">' + IC.people + '</span><div><b>' + esc(r.name) + ' opened your note' + (r.sample ? '' : '') + '.</b><p>Would you like to send a kind reply? I can write it for you.</p><button class="b-btn line" data-y="reply" data-k="' + esc(r.name) + '">Write a reply for me</button>' + (r.sample ? '<small class="b-fine">This is an example until you share with someone.</small>' : '') + '</div></section>';
    var tiles = [['/share', 'Share with someone', IC.share], ['/health', 'My health challenge', IC.heart], ['/lessons', 'Watch a lesson', IC.play], ['/people', 'My people', IC.people], ['/order', 'Order products', IC.box], ['/help', 'Get help', IC.help]];
    var grid = '<section class="b-tiles">' + tiles.map(function (t) { return '<a class="b-tile" href="' + t[0] + '" data-go><span>' + t[2] + '</span><b>' + t[1] + '</b></a>'; }).join('') + '</section>';
    var ev = L().EVENTS[0];
    var next = '<section class="b-card b-ev"><span class="b-ico">' + IC.cal + '</span><div><b>Next live call</b><p>' + esc(ev.t) + '<br>' + esc(ev.d) + ' at ' + esc(ev.at) + '</p><button class="b-btn line" data-y="cal">Add to my calendar</button></div></section>';
    var foot = '<div class="b-foot"><a href="/me" data-go>' + IC.gear + 'Settings and text size</a><button data-act="logout">Sign out</button></div>';
    return shell('home', '', '<div class="b-hello"><p class="b-date">' + DAYS[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate() + '</p><h1>' + greet + ', ' + esc(me.first) + '.</h1></div>' + todo + grid + reply + next + foot);
  }
  function vShare() {
    var st = W.step, it = W.sel ? L().item(W.sel) : null, prog = '<p class="b-prog">Step ' + Math.min(st, 4) + ' of 4</p><div class="b-progbar"><i style="width:' + (Math.min(st, 4) * 25) + '%"></i></div>';
    var body = '';
    if (st === 1) {
      var list = W.more ? L().LIB : curated();
      body = prog + H('What would you like to share today?', 'Choose one. Each has a short video your friend can watch.') +
        '<div class="b-choices">' + list.map(function (x) { return '<button class="b-choice' + (W.sel === x.id ? ' on' : '') + '" data-y="pick" data-k="' + x.id + '"><span class="b-ph' + (L().isShot(x.img) ? ' shot' : '') + '"><img src="' + x.img + '" alt=""></span><span class="b-ch-t"><b>' + esc(x.t) + '</b><span>' + plainCat(x.c) + '</span></span>' + IC.chev + '</button>'; }).join('') + '</div>' +
        (W.more ? '' : '<button class="b-btn line wide" data-y="more">Show me more choices</button>');
    } else if (st === 2) {
      body = prog + H('Who would you like to send it to?', 'Just their first name and how to reach them.') +
        '<label class="b-field"><span>Their first name</span><input id="b-name" value="' + esc(W.name) + '" autocomplete="off" placeholder="For example, Linda"></label>' +
        '<p class="b-lbl">How should we send it?</p><div class="b-two"><button class="b-opt" data-y="how" data-k="sms" aria-pressed="' + (W.how === 'sms') + '">' + IC.text + '<b>Text message</b></button><button class="b-opt" data-y="how" data-k="email" aria-pressed="' + (W.how === 'email') + '">' + IC.mail + '<b>Email</b></button></div>' +
        '<label class="b-field"><span>' + (W.how === 'email' ? 'Their email address' : 'Their mobile phone number') + '</span><input id="b-contact" value="' + esc(W.contact) + '" autocomplete="off" inputmode="' + (W.how === 'email' ? 'email' : 'tel') + '" placeholder="' + (W.how === 'email' ? 'name@example.com' : '(801) 555-0100') + '"></label>' +
        '<div class="b-nav"><button class="b-btn line" data-y="step" data-k="1">Back</button><button class="b-btn" data-y="to3">Next</button></div>';
    } else if (st === 3) {
      if (!W.note) W.note = noteFor(W.name, it, W.alt);
      body = prog + H('Here is the note I wrote for you.', 'Read it over. You can change any of the words.') +
        '<div class="b-about"><span class="b-ph sm' + (L().isShot(it.img) ? ' shot' : '') + '"><img src="' + it.img + '" alt=""></span><span>Sharing: <b>' + esc(it.t) + '</b></span></div>' +
        '<label class="b-field"><span>Your note to ' + esc(W.name) + '</span><textarea id="b-note" rows="9">' + esc(W.note) + '</textarea></label>' +
        '<button class="b-btn line wide" data-y="rewrite">Write it a different way</button>' +
        '<div class="b-nav"><button class="b-btn line" data-y="step" data-k="2">Back</button><button class="b-btn" data-y="to4">This looks good</button></div>';
    } else if (st === 4) {
      body = prog + H('Ready to send?') +
        '<div class="b-card b-sum"><p>We will send <b>' + esc(W.name) + '</b> ' + (W.how === 'email' ? 'an email' : 'a text message') + ' at <b>' + esc(W.contact) + '</b> with your note and the video about <b>' + esc(it.t) + '</b>.</p><p class="b-fine">Nothing is posted online. Only ' + esc(W.name) + ' will see it.</p></div>' +
        '<button class="b-btn green big" data-y="send">Send it now</button><div class="b-nav single"><button class="b-btn line" data-y="step" data-k="3">Go back and change something</button></div><p class="b-fine center">Demo: nothing is actually sent.</p>';
    } else {
      body = '<div class="b-done"><span class="b-big-ok">' + IC.check + '</span><h1>Sent. Nicely done, ' + esc(L().ME.first) + '.</h1><p>We will let you know when ' + esc(W.last || 'they') + ' opens it. You do not need to do anything else.</p>' +
        '<a class="b-btn big" href="/today" data-go data-y="reset">Back to Home</a><button class="b-btn line big" data-y="again">Share with someone else</button></div>';
    }
    return shell('share', 'Share', body, { back: st > 1 && st < 5 ? '/today' : '/today' });
  }
  function vHealth() {
    var ehc = L().ehcCur(), ok = checkedIn(), cells = '';
    for (var i = 1; i <= 21; i++) { var d = i < ehc || (i === ehc && ok); cells += '<span class="' + (d ? 'on' : i === ehc ? 'now' : '') + '">' + (d ? IC.check : i) + '</span>'; }
    var msg = L().EHC[0]; L().EHC.forEach(function (m) { var n = m.match(/Day (\d+):/); if (n && +n[1] <= ehc) msg = m; });
    return shell('health', 'Health', H('Your 21-day health challenge', 'One small step each day. Here is how you are doing.') +
      '<section class="b-card b-big"><p class="b-day">Day <b>' + ehc + '</b> of 21</p><div class="b-progbar lg"><i style="width:' + Math.round(ehc / 21 * 100) + '%"></i></div>' +
      (ok ? '<p class="b-ok big">' + IC.check + 'You checked in today. Well done.</p>' : '<button class="b-btn green big" data-y="checkin">I took my products today</button>') + '</section>' +
      '<section class="b-card"><h2>Today’s message</h2><p class="b-msg">' + esc(msg.replace(/[🎉💙]/g, '').trim()) + '</p></section>' +
      '<section class="b-card"><h2>Your 21 days</h2><div class="b-days">' + cells + '</div></section>' +
      '<p class="b-fine">The products come with a 120-day guarantee.</p>');
  }
  function vLessons() {
    var S = L().S, SS = L().SESSIONS, next = null;
    for (var i = 0; i < SS.length && !next; i++) for (var j = 0; j < SS[i].lessons.length; j++) if (!S.done[i + '.' + j] && !SS[i].tier) { next = [i, j]; break; }
    var cont = next ? '<a class="b-card b-cont" href="/learn/' + next[0] + '" data-go><span class="b-ph lg"><img src="' + SS[next[0]].img + '" alt=""><i>' + IC.play + '</i></span><div><p class="b-lbl">Continue where you left off</p><b>' + esc(SS[next[0]].t) + '</b><p>' + esc(SS[next[0]].lessons[next[1]][0]) + ' · about ' + SS[next[0]].lessons[next[1]][1] + ' minutes</p><span class="b-btn">Play</span></div></a>' : '';
    return shell('learn', 'Lessons', H('Lessons', 'Short videos you can pause and watch again whenever you like.') + cont +
      '<div class="b-rows">' + SS.map(function (s, i) {
        var n = s.lessons.length, d = s.lessons.filter(function (_, j) { return S.done[i + '.' + j]; }).length;
        return '<a class="b-row" href="/learn/' + i + '" data-go><span class="b-num">' + (d === n ? IC.check : i + 1) + '</span><span class="b-row-t"><b>' + esc(s.t) + '</b><span>' + n + ' short video' + (n > 1 ? 's' : '') + ' · ' + s.min + ' minutes' + (s.tier ? ' · included with ' + s.tier : '') + (d ? ' · ' + d + ' watched' : '') + '</span></span>' + IC.chev + '</a>'; }).join('') + '</div>');
  }
  function vPeople() {
    var rows = L().S.shares.map(function (s) { return { name: s.name, date: s.date, stage: s.stage || 0 }; }).concat(L().SAMPLE_INVITES.map(function (s) { return { name: s.name.replace('Sample Contact ', 'Example: Friend '), date: s.date, stage: s.stage, sample: 1 }; }));
    var said = ['Has not opened it yet', 'Opened your note', 'Watched the video', 'Joined or ordered'];
    return shell('people', 'My people', H('My people', 'The people you have shared with, and how they are doing.') +
      '<div class="b-rows">' + rows.map(function (r) {
        return '<div class="b-person"><span class="b-av">' + esc(r.name.replace('Example: ', '').charAt(0)) + '</span><div class="b-pp"><b>' + esc(r.name) + '</b><p>' + said[r.stage] + ' · sent ' + esc(r.date) + '</p>' +
          '<button class="b-btn line" data-y="reply" data-k="' + esc(r.sample ? '' : r.name) + '">' + (r.stage ? 'Send a kind reply' : 'Send a gentle reminder') + '</button></div></div>'; }).join('') + '</div>' +
      '<a class="b-btn big wide" href="/share" data-go>Share with someone new</a>');
  }
  function vOrder() {
    var S = L().S, usual = [L().prod(1), L().prod(9), L().prod(6)], last = S.orders[0];
    return shell('order', 'Order', H('Order products', 'Your usual products are below. Ordering again takes one tap.') +
      (last ? '<section class="b-card"><p class="b-lbl">Your last order</p><p>Order ' + esc(last.no) + ' · $' + (last.total || 0).toFixed(2) + '</p></section>' : '') +
      '<div class="b-rows">' + usual.map(function (p) { return '<div class="b-prod"><span class="b-ph shot"><img src="' + p.img + '" alt=""></span><div><b>' + esc(p.n) + '</b><p>$' + p.p.toFixed(2) + '</p><button class="b-btn" data-y="add" data-k="' + p.id + '">Add to my order</button></div></div>'; }).join('') + '</div>' +
      '<div class="b-two" style="margin-top:1.2rem"><a class="b-btn line" href="/shop" data-go>See all products</a><a class="b-btn" href="/cart" data-go>Review my order (' + L().cartCount() + ')</a></div>');
  }
  function vHelp() {
    var Q = [['Do I need to be good with technology?', 'No. Everything in this app is one simple step at a time, and your mentor will gladly show you.'], ['Do I have to use Facebook or social media?', 'No. You share by text message or email with people you already know.'], ['What does it cost?', 'It is free to start. Full access is $39.99 a month, and you can cancel any time.'], ['Is there a guarantee?', 'Yes. The products come with a 120-day guarantee.']];
    return shell('help', 'Help', H('We are here to help', 'Talk to a real person, or find a quick answer below.') +
      '<section class="b-card b-mentor"><img src="/img/logo-blue.png" alt=""><div><b>Your mentor and the Legacy team</b><p>Friendly people who will answer any question, at your pace.</p></div></section>' +
      '<div class="b-two"><button class="b-btn big" data-y="call">' + IC.phone + 'Call my mentor</button><button class="b-btn big line" data-y="textm">' + IC.text + 'Send a text</button></div>' +
      '<a class="b-btn line wide" href="/contact">Leave a message for the Legacy team</a>' +
      '<section class="b-faq"><h2>Common questions</h2>' + Q.map(function (q, i) { return '<details' + (i ? '' : ' open') + '><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</section>');
  }
  function vSettings() {
    var lg = L().root.classList.contains('text-lg');
    return shell('me', 'Settings', H('Settings') +
      '<section class="b-card"><h2>Text size</h2><div class="b-two"><button class="b-opt" data-y="size" data-k="md" aria-pressed="' + !lg + '"><b style="font-size:1.1rem">Large</b></button><button class="b-opt" data-y="size" data-k="lg" aria-pressed="' + lg + '"><b style="font-size:1.35rem">Extra large</b></button></div></section>' +
      '<section class="b-card"><h2>App version</h2><div class="b-rows tight">' + L().GENS.map(function (g) { return '<button class="b-opt row" role="radio" aria-checked="' + (g.k === 'boomers') + '" data-act="gen" data-k="' + g.k + '"><span class="b-radio"></span><span><b>' + g.n + '</b><small>' + g.d + '</small></span></button>'; }).join('') + '</div></section>' +
      '<section class="b-card"><h2>Your account</h2><p>' + esc(L().ME.name) + '<br>' + esc(L().ME.email) + '</p><div class="b-two" style="margin-top:1rem"><a class="b-btn line" href="/me/plan" data-go>My plan</a><a class="b-btn line" href="/shop/orders" data-go>My orders</a></div></section>' +
      '<button class="b-btn line big wide" data-act="logout">Sign out</button>');
  }

  /* ---------- actions ---------- */
  document.addEventListener('click', function (e) {
    if (!L() || L().gen() !== 'boomers') return;
    var b = e.target.closest('[data-y]'); if (!b) return;
    var y = b.getAttribute('data-y'), k = b.getAttribute('data-k'), S = L().S;
    function read() { var n = document.getElementById('b-name'), c = document.getElementById('b-contact'), t = document.getElementById('b-note'); if (n) W.name = n.value.trim(); if (c) W.contact = c.value.trim(); if (t) W.note = t.value; }
    function step(n) { W.step = n; L().render(); window.scrollTo(0, 0); }
    if (y === 'pick') { W.sel = +k; W.note = ''; step(2); }
    else if (y === 'more') { W.more = true; L().render(); }
    else if (y === 'how') { read(); W.how = k; W.contact = ''; L().render(); }
    else if (y === 'step') { read(); step(+k); }
    else if (y === 'to3') { read(); if (!W.name) return L().toast('Please type their first name.'); if (W.how === 'email' ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(W.contact) : W.contact.replace(/\D/g, '').length < 10) return L().toast(W.how === 'email' ? 'Please type their email address.' : 'Please type their 10-digit phone number.'); W.note = ''; step(3); }
    else if (y === 'rewrite') { W.alt++; W.note = noteFor(W.name, L().item(W.sel), W.alt); L().render(); }
    else if (y === 'to4') { read(); step(4); }
    else if (y === 'send') {
      var it = L().item(W.sel);
      L().busy(2, 'Sending your note…', 'Just a moment', 900, function () {
        L().recordShare({ name: W.name, contact: W.contact, platforms: [W.how], captions: (function () { var c = {}; c[W.how] = W.note; return c; })(), items: [it.id], message: W.note, aud: 'older' });
        W.last = W.name; step(5);
      });
    }
    else if (y === 'again') { W = { step: 1, sel: null, name: '', contact: '', how: 'sms', note: '', alt: 0, more: false, last: null }; L().render(); window.scrollTo(0, 0); }
    else if (y === 'reset') { W = { step: 1, sel: null, name: '', contact: '', how: 'sms', note: '', alt: 0, more: false, last: null }; }
    else if (y === 'reply') { W = { step: k ? 1 : 1, sel: null, name: k || '', contact: '', how: 'sms', note: '', alt: 0, more: false, last: null }; L().go('/share'); }
    else if (y === 'checkin') { if (!checkedIn()) { S.ehcDay = L().ehcCur(); S.ehcLast = L().dayKey(); L().save(); L().render(); L().toast('Wonderful. Day ' + S.ehcDay + ' is checked off.'); } }
    else if (y === 'cal') { L().toast('Demo: the call would be added to your calendar.'); }
    else if (y === 'call') { L().toast('Demo: this would call your mentor.'); }
    else if (y === 'textm') { L().toast('Demo: this would open a text to your mentor.'); }
    else if (y === 'add') { L().addToCart(+k); L().save(); L().render(); L().toast(L().prod(+k).n + ' added to your order.'); }
    else if (y === 'size') { var on = k === 'lg'; L().root.classList.toggle('text-lg', on); try { localStorage.setItem('lnv11-text', on ? 'lg' : 'md'); } catch (x) {} L().render(); }
  });

  window.LNG.boomers = {
    shell: shell,
    route: function (p) {
      if (p === '/today') return vHome();
      if (p === '/share') return vShare();
      if (p === '/health') return vHealth();
      if (p === '/lessons' || p === '/learn') return vLessons();
      if (p === '/people' || p === '/grow') return vPeople();
      if (p === '/order') return vOrder();
      if (p === '/help') return vHelp();
      if (p === '/me') return vSettings();
      return '';
    },
    title: function (p) { var t = { '/today': 'Home', '/share': 'Share', '/health': 'Health challenge', '/lessons': 'Lessons', '/learn': 'Lessons', '/people': 'My people', '/grow': 'My people', '/order': 'Order', '/help': 'Help', '/me': 'Settings' }[p]; return t ? t + ' · ' : ''; },
    after: function () {}
  };
})();
