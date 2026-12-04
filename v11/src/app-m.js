/* Legacy Network · Millennials app.
   Its own app: dark, social, gamified. Built from Connor's Dec 2025 demographic memo:
   "Don't worry, we've got you covered. Here's all the content." Effortless empowerment,
   the content library front and centre, grab-and-send, never hijacks the screen.
   Home is stories + level/XP + daily quests + drop of the day + squad. Drops is a reels feed.
   Create is a 3-tap composer with vibes. Quests is a skill tree, streaks and badges.
   Same Legacy brand (globe, Legacy blue) and the same real content, products and state. */
(function () {
  window.LNG = window.LNG || {};
  var A, M = { sel: null, plats: ['sms'], vibe: 'chill', name: '', contact: '', reel: 'all', qtab: 'daily', story: null };
  function L() { return A || (A = window.LNA); }
  function esc(s) { return L().esc(s); }
  var IC = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    drops: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2.5" width="14" height="19" rx="3"/><path d="m10 9 5 3-5 3z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    quest: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 4 6v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V6z"/><path d="m9 12 2 2 4-4"/></svg>',
    squad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17.5" cy="9.5" r="2.5"/><path d="M16 14.6c2.8.2 4.6 1.9 5.3 4.9"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 3.2 4.8 5.3 4.8 10.2A4.8 4.8 0 0 1 12 17a4.8 4.8 0 0 1-4.8-4.8c0-1.9.9-3.3 1.9-4.4.2 1.6 1 2.7 2.1 3.2C11 8 11.4 4.9 12 2zm0 20a7 7 0 0 1-7-7c0-.6.1-1.2.2-1.8.8 3 3.6 5.3 6.8 5.3s6-2.3 6.8-5.3c.1.6.2 1.2.2 1.8a7 7 0 0 1-7 7z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/></svg>',
    save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>',
    shop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>'
  };
  var PLAT = [['sms', 'Text', '#34C759'], ['whatsapp', 'WhatsApp', '#25D366'], ['instagram', 'IG', '#E1306C'], ['tiktok', 'TikTok', '#ffffff'], ['facebook', 'FB', '#1877F2'], ['email', 'Email', '#7aa7ff']];
  var VIBES = [['chill', 'Chill'], ['hype', 'Hype'], ['real', 'Real talk'], ['short', 'Short']];
  var PEERS = [['Ava M.', 1240], ['Jordan K.', 980], ['Priya S.', 860], ['Marcus T.', 610], ['Lena R.', 420]];

  /* ---------- game math (all derived from real app state) ---------- */
  function todayStr() { return L().today(); }
  function sharesToday() { var S = L().S, t = todayStr(); return S.shares.filter(function (s) { return s.date === t; }).length; }
  function lessonsDone() { var S = L().S, n = 0; for (var k in S.done) if (S.done[k]) n++; return n; }
  function checkedIn() { return L().S.ehcLast === L().dayKey(); }
  function learnedToday() { var S = L().S, dk = L().dayKey(); S.mBase = S.mBase || {}; if (S.mBase.day !== dk) { S.mBase = { day: dk, n: lessonsDone() }; L().save(); } return lessonsDone() > S.mBase.n; }
  function quests() {
    var ehc = L().ehcCur(), nx = nextLesson();
    return [
      { k: 'send', t: 'Send a drop', s: 'Anything from the library, to anyone', xp: 50, done: sharesToday() > 0, href: '/share' },
      { k: 'checkin', t: 'Day ' + ehc + ' check-in', s: '21-day Elite Health Challenge', xp: 10, done: checkedIn(), x: 'checkin' },
      { k: 'learn', t: 'Finish a lesson', s: nx ? L().SESSIONS[nx[0]].t + ' · ' + nx[2] + ' min' : 'All lessons done', xp: 20, done: learnedToday(), href: nx ? '/learn/' + nx[0] : '/quests' }
    ];
  }
  function nextLesson() { var S = L().S, SS = L().SESSIONS; for (var i = 0; i < SS.length; i++) for (var j = 0; j < SS[i].lessons.length; j++) if (!S.done[i + '.' + j]) return [i, j, SS[i].lessons[j][1]]; return null; }
  function xp() { var S = L().S; return 340 + S.shares.length * 50 + lessonsDone() * 20 + Math.max(0, (L().ehcCur() - 1)) * 10; }
  var LV = [0, 200, 500, 900, 1400, 2000, 2800, 3800, 5000, 6500, 8500, 11000];
  var LVN = ['Rookie', 'Starter', 'Mover', 'Connector', 'Builder', 'Influencer', 'Leader', 'Icon', 'Legend', 'Mentor', 'Visionary', 'Legacy'];
  function level() { var x = xp(), i = 0; while (i + 1 < LV.length && x >= LV[i + 1]) i++; var nxt = LV[i + 1] || LV[i] + 3000; return { n: i + 1, name: LVN[i], x: x, from: LV[i], to: nxt, pct: Math.round((x - LV[i]) / (nxt - LV[i]) * 100) }; }
  function streak() { return 6 + (sharesToday() || checkedIn() ? 1 : 0); }
  function badges() {
    var S = L().S, n = S.shares.length;
    return [
      ['First drop', 'Sent your first share', n > 0, '🚀'], ['On fire', '7-day streak', streak() >= 7, '🔥'], ['Scholar', 'Finished Session 0', !!(S.done['0.0'] && S.done['0.1']), '🎓'],
      ['Health hero', 'Day 7 of the challenge', L().ehcCur() >= 7, '💙'], ['Connector', '5 drops sent', n >= 5, '🔗'], ['Squad up', 'Someone opened your link', S.shares.some(function (s) { return (s.stage || 0) > 0; }), '🤝'],
      ['Builder', 'Reach level 5', level().n >= 5, '🏗️'], ['Legacy', 'Reach Bronze rank', false, '🏆']
    ];
  }
  function drops(f) {
    var LIB = L().LIB; if (!f || f === 'all') return LIB.slice(2).concat(LIB.slice(0, 2));
    var map = { products: ['pfun', 'pinfo'], business: ['bfun', 'binfo'], stories: ['test'], live: ['live'] };
    return LIB.filter(function (it) { return (map[f] || []).indexOf(it.c) > -1; });
  }
  function dropOfDay() { var pool = [552, 511, 541, 501, 512, 515, 516]; return L().item(pool[new Date().getDate() % pool.length]); }
  function img(it, cls) { return '<span class="' + (cls || 'mi') + (L().isShot(it.img) ? ' shot' : '') + '"><img src="' + it.img + '" alt="" loading="lazy"></span>'; }
  function blurb(it) {
    var c = it.c;
    if (c === 'pfun' || c === 'pinfo') return it.t + ': the 2-minute breakdown. Worth a look 👀';
    if (c === 'bfun' || c === 'binfo') return 'How I’m building something on the side. ' + it.t + ', in a few minutes.';
    if (c === 'test') return 'Real people, real results. Hear it straight from them.';
    return 'The replay is up. Catch ' + it.t + ' when you’ve got a minute.';
  }
  function cap(it, plat, vibe, name) {
    var hi = name ? 'Hey ' + name.split(' ')[0] + '! ' : '', link = L().inviteUrl('preview'), social = plat === 'instagram' || plat === 'tiktok' || plat === 'facebook';
    var b = blurb(it), tags = social ? ' #LegacyNetwork' : '';
    if (vibe === 'hype') b = 'Okay this is actually 🔥 ' + b;
    else if (vibe === 'real') b = 'Not gonna lie, I was skeptical at first. ' + b + ' No pressure either way.';
    else if (vibe === 'short') return (social ? it.t + ' 👇' + tags : hi + it.t + ' 👇') + (plat === 'instagram' ? '\n🔗 link in bio' : '\n' + link);
    return (social ? b + tags : hi + b) + (plat === 'instagram' ? '\n🔗 link in bio' : '\n' + link);
  }

  /* ---------- shell ---------- */
  function nav(active) {
    function t(href, k, label, ic) { return '<a href="' + href + '" data-go class="mn-t' + (active === k ? ' on' : '') + '"' + (active === k ? ' aria-current="page"' : '') + '>' + ic + '<span>' + label + '</span></a>'; }
    return '<nav class="mn" aria-label="Main">' + t('/today', 'home', 'Home', IC.home) + t('/drops', 'drops', 'Drops', IC.drops) +
      '<a href="/share" data-go class="mn-plus" aria-label="Create and send">' + IC.plus + '</a>' + t('/quests', 'quests', 'Quests', IC.quest) + t('/squad', 'squad', 'Squad', IC.squad) + '</nav>';
  }
  function top(title, opt) {
    opt = opt || {}; var S = L().S;
    return '<header class="mt">' + (opt.back ? '<a class="mt-back" href="' + opt.back + '" data-go aria-label="Back">' + IC.back + '</a>' : '<a class="mt-brand" href="/today" data-go aria-label="Legacy home">' + (window.LXL ? '<span class="mt-globe">' + LXL.svg(1, 30) + '</span>' : '') + '<b>LEGACY</b></a>') +
      (title ? '<span class="mt-title">' + esc(title) + '</span>' : '<span class="mt-title"></span>') +
      '<span class="mt-streak" title="Day streak">' + IC.flame + streak() + '</span>' +
      '<a class="mt-ico" href="/notifications" data-go aria-label="Notifications">' + IC.bell + (S.seen.notifs ? '' : '<i></i>') + '</a>' +
      '<a class="mt-me" href="/me" data-go aria-label="Your profile"><span class="ring" style="--p:' + level().pct + '"><img src="' + L().ME.photo + '" alt=""></span></a></header>';
  }
  function shell(active, title, body, opt) {
    var map = { today: 'home', learn: 'quests', share: 'create', grow: 'squad', shop: 'none' };
    return '<div class="ms' + (opt && opt.full ? ' full' : '') + '">' + top(title, opt) + '<main id="main" class="mm">' + body + '</main>' + nav(map[active] || active) + '</div>';
  }

  /* ---------- screens ---------- */
  function vHome() {
    var me = L().ME, lv = level(), q = quests(), done = q.filter(function (x) { return x.done; }).length, d = dropOfDay(), S = L().S;
    var h = new Date().getHours(), greet = h < 12 ? 'Morning' : h < 18 ? 'Afternoon' : 'Evening';
    var stories = [{ k: 'drop', t: 'Today’s drop', it: d, me: 1 }].concat([511, 512, 513, 514, 552, 502].map(function (id) { return { k: 'it', t: L().item(id).t, it: L().item(id) }; }));
    var seen = S.mSeen || {};
    var storyRow = '<div class="m-stories" role="list">' + stories.map(function (s, i) {
      return '<button role="listitem" class="m-story' + (seen[s.it.id] ? ' seen' : '') + '" data-x="story" data-k="' + i + '"><span class="m-story-r">' + img(s.it, 'm-story-i') + (s.me ? '<b class="m-story-new">NEW</b>' : '') + '</span><span class="m-story-t">' + esc(s.t) + '</span></button>';
    }).join('') + '</div>';
    M.stories = stories;
    var hot = S.shares.filter(function (s) { return (s.stage || 0) > 0; }).length + 2;
    var lvCard = '<section class="m-lv"><div class="m-lv-top"><div><span class="m-k">' + greet + ', ' + esc(me.first) + '</span><h1>Level ' + lv.n + ' <em>' + lv.name + '</em></h1></div>' +
      '<div class="m-ring" style="--p:' + Math.round(done / 3 * 100) + '"><b>' + done + '<small>/3</small></b><span>quests</span></div></div>' +
      '<div class="m-xp"><div class="m-xp-h"><span>' + IC.bolt + lv.x.toLocaleString() + ' XP</span><span>' + (lv.to - lv.x).toLocaleString() + ' to Level ' + (lv.n + 1) + '</span></div><div class="m-bar"><i style="width:' + lv.pct + '%"></i></div></div>' +
      '<div class="m-chips"><span class="m-chip fire">' + IC.flame + streak() + '-day streak</span><span class="m-chip">Rank: Training</span><span class="m-chip">Day ' + L().ehcCur() + '/21</span></div></section>';
    var questList = '<section class="m-sec"><div class="m-sh"><h2>Daily quests</h2><a href="/quests" data-go>All quests</a></div><div class="m-quests">' + q.map(questRow).join('') + '</div></section>';
    var drop = '<section class="m-sec"><div class="m-sh"><h2>Drop of the day</h2><span class="m-live"><i></i>Trending in your squad</span></div>' +
      '<article class="m-dod">' + img(d, 'm-dod-i') + '<div class="m-dod-tx"><span class="m-tag">' + esc(L().cat(d.c).n) + '</span><h3>' + esc(d.t) + '</h3><p>' + esc(blurb(d)) + '</p>' +
      '<div class="m-dod-b"><button class="m-btn" data-x="sendit" data-k="' + d.id + '">' + IC.send + 'Send it <small>+50 XP</small></button><button class="m-btn ghost" data-x="save" data-k="' + d.id + '" aria-label="Save">' + IC.save + '</button></div></div></article></section>';
    var me2 = { name: 'You', x: weekXp(), me: 1 }, board = PEERS.map(function (p) { return { name: p[0], x: p[1] }; }).concat([me2]).sort(function (a, b) { return b.x - a.x; }).slice(0, 4);
    if (board.indexOf(me2) < 0) board[3] = me2;
    var squad = '<section class="m-sec"><div class="m-sh"><h2>Squad this week</h2><a href="/squad" data-go>Leaderboard</a></div><div class="m-board">' + board.map(function (b, i) {
      return '<div class="m-row' + (b.me ? ' me' : '') + '"><span class="m-pos">' + (i + 1) + '</span><span class="m-av">' + (b.me ? '<img src="' + me.photo + '" alt="">' : esc(b.name.charAt(0))) + '</span><b>' + esc(b.name) + '</b><span class="m-x">' + b.x.toLocaleString() + ' XP</span></div>'; }).join('') +
      '</div><p class="m-fine">Squad names are samples until your team is connected.</p></section>';
    var pulse = '<a class="m-pulse" href="/squad" data-go><i></i><span><b>' + hot + ' people</b> are checking out your links right now</span>' + IC.back.replace('m15 18-6-6 6-6', 'm9 6 6 6-6 6') + '</a>';
    return shell('home', '', storyRow + lvCard + pulse + '<div class="m-cols"><div>' + questList + drop + '</div><div>' + squad + library() + '</div></div>');
  }
  function weekXp() { return 180 + sharesToday() * 50 + (L().S.shares.length * 25) + (checkedIn() ? 10 : 0); }
  function questRow(x) {
    var right = x.done ? '<span class="m-q-done">' + IC.check + '</span>' : x.x ? '<button class="m-btn sm" data-x="' + x.x + '">Go</button>' : '<a class="m-btn sm" href="' + x.href + '" data-go>Go</a>';
    return '<div class="m-q' + (x.done ? ' done' : '') + '"><span class="m-q-xp">+' + x.xp + '<small>XP</small></span><span class="m-q-tx"><b>' + esc(x.t) + '</b><span>' + esc(x.s) + '</span></span>' + right + '</div>';
  }
  function library() {
    return '<section class="m-sec"><div class="m-sh"><h2>Fresh drops</h2><a href="/drops" data-go>See all</a></div><div class="m-grid">' + drops('all').slice(0, 6).map(function (it) {
      return '<button class="m-card" data-x="sendit" data-k="' + it.id + '">' + img(it, 'm-card-i') + '<span class="m-card-t"><span class="m-tag sm">' + esc(L().cat(it.c).n.replace(' Funnels', '').replace(' Info', ' info')) + '</span><b>' + esc(it.t) + '</b></span><span class="m-card-s">' + IC.send + '</span></button>'; }).join('') + '</div></section>';
  }
  function vDrops() {
    var f = M.reel, list = drops(f), S = L().S, saved = S.mSaved || {};
    var filt = '<div class="m-filt" role="group" aria-label="Filter drops">' + [['all', 'For you'], ['products', 'Products'], ['business', 'Business'], ['stories', 'Stories'], ['live', 'Live']].map(function (o) {
      return '<button class="m-fc" data-x="reel" data-k="' + o[0] + '" aria-pressed="' + (f === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>';
    var reels = '<div class="m-reels">' + list.map(function (it, i) {
      return '<article class="m-reel">' + img(it, 'm-reel-i') + '<div class="m-reel-tx"><span class="m-tag">' + esc(L().cat(it.c).n) + '</span><h2>' + esc(it.t) + '</h2><p>' + esc(blurb(it)) + '</p><span class="m-reel-n">' + (i + 1) + ' / ' + list.length + ' · ready for Text, IG, TikTok, WhatsApp, Email</span></div>' +
        '<div class="m-rail"><button data-x="sendit" data-k="' + it.id + '" aria-label="Send">' + IC.send + '<span>Send</span></button><button data-x="save" data-k="' + it.id + '" aria-pressed="' + !!saved[it.id] + '" aria-label="Save">' + IC.save + '<span>' + (saved[it.id] ? 'Saved' : 'Save') + '</span></button><button data-x="copy" data-k="' + it.id + '" aria-label="Copy link">' + IC.link + '<span>Link</span></button></div></article>';
    }).join('') + '</div>';
    return shell('drops', '', filt + reels, { full: 1 });
  }
  function vCreate() {
    var it = M.sel ? L().item(M.sel) : null;
    if (!it) {
      return shell('create', 'Create', '<div class="m-head"><span class="m-k">Step 1 of 2</span><h1>Pick a <em>drop.</em></h1><p>Everything is already made. Choose one and make it yours.</p></div><div class="m-grid big">' + drops('all').map(function (x) {
        return '<button class="m-card" data-x="pick" data-k="' + x.id + '">' + img(x, 'm-card-i') + '<span class="m-card-t"><span class="m-tag sm">' + esc(L().cat(x.c).n) + '</span><b>' + esc(x.t) + '</b></span></button>'; }).join('') + '</div>');
    }
    var p = M.plats[0] || 'sms', dm = M.plats.some(function (x) { return x === 'sms' || x === 'whatsapp' || x === 'email'; });
    var text = cap(it, p, M.vibe, M.name);
    var body = '<div class="m-head"><span class="m-k">Step 2 of 2</span><h1>Make it <em>yours.</em></h1></div>' +
      '<div class="m-compose"><div class="m-cp-l">' +
      '<div class="m-picked">' + img(it, 'm-picked-i') + '<div><span class="m-tag sm">' + esc(L().cat(it.c).n) + '</span><b>' + esc(it.t) + '</b><button class="m-link" data-x="unpick">Change</button></div></div>' +
      '<p class="m-lbl">Where’s it going?</p><div class="m-plats">' + PLAT.map(function (x) { var on = M.plats.indexOf(x[0]) > -1; return '<button class="m-plat" data-x="plat" data-k="' + x[0] + '" aria-pressed="' + on + '"><i style="background:' + x[2] + '"></i>' + x[1] + '</button>'; }).join('') + '</div>' +
      '<p class="m-lbl">Vibe</p><div class="m-plats">' + VIBES.map(function (v) { return '<button class="m-plat vibe" data-x="vibe" data-k="' + v[0] + '" aria-pressed="' + (M.vibe === v[0]) + '">' + v[1] + '</button>'; }).join('') + '</div>' +
      (dm ? '<div class="m-two"><label class="m-in"><span>Their name</span><input id="m-name" value="' + esc(M.name) + '" placeholder="Alex" autocomplete="off"></label><label class="m-in"><span>' + (M.plats.indexOf('email') > -1 && M.plats.length === 1 ? 'Email' : 'Phone or email') + '</span><input id="m-contact" value="' + esc(M.contact) + '" placeholder="000 000 0000" autocomplete="off"></label></div>' : '') +
      '</div><div class="m-cp-r"><p class="m-lbl">Preview · ' + esc(L().PN[p]) + '</p><div class="m-phone"><div class="m-ph-top"><span class="m-av sm">' + (M.name ? esc(M.name.charAt(0)) : 'A') + '</span><b>' + esc(M.name || (p === 'instagram' || p === 'tiktok' || p === 'facebook' ? 'Your feed' : 'Alex')) + '</b></div>' +
      '<div class="m-ph-media">' + img(it, 'm-ph-i') + '</div><div class="m-bubble">' + esc(text).replace(/\n/g, '<br>') + '</div></div></div></div>' +
      '<div class="m-foot"><button class="m-btn big" data-x="send">' + IC.send + 'Send it · +50 XP</button><p class="m-fine">Demo: nothing is actually sent or posted.</p></div>';
    return shell('create', 'Create', body);
  }
  function vQuests() {
    var lv = level(), q = quests(), tab = M.qtab, S = L().S, SS = L().SESSIONS;
    var days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'], dow = (new Date().getDay() + 6) % 7, st = streak();
    var cal = '<div class="m-week">' + days.map(function (dd, i) { var on = i <= dow && i > dow - st; return '<span class="' + (on ? 'on' : '') + (i === dow ? ' now' : '') + '">' + (on ? IC.flame : '') + '<small>' + dd + '</small></span>'; }).join('') + '</div>';
    var head = '<section class="m-lv sm"><div class="m-lv-top"><div><span class="m-k">Level ' + lv.n + ' · ' + lv.name + '</span><h1>' + lv.x.toLocaleString() + ' <em>XP</em></h1></div><div class="m-badge-big">' + IC.flame + '<b>' + st + '</b><span>day streak</span></div></div><div class="m-bar"><i style="width:' + lv.pct + '%"></i></div>' + cal + '</section>';
    var tabs = '<div class="m-filt in" role="group" aria-label="Quest views">' + [['daily', 'Daily'], ['weekly', 'Weekly'], ['skills', 'Skill tree'], ['badges', 'Badges']].map(function (o) { return '<button class="m-fc" data-x="qtab" data-k="' + o[0] + '" aria-pressed="' + (tab === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>';
    var body = '';
    if (tab === 'daily') body = '<div class="m-quests">' + q.map(questRow).join('') + '</div><p class="m-fine">Quests reset at midnight. Miss one and nothing breaks.</p>';
    else if (tab === 'weekly') {
      var sent = S.shares.length, opened = S.shares.filter(function (s) { return (s.stage || 0) > 0; }).length;
      body = '<div class="m-quests">' + [['Send 5 drops this week', Math.min(sent, 5), 5, 200], ['Get 3 people to open your link', Math.min(opened, 3), 3, 300], ['Finish Session 1', Math.min(['1.0', '1.1', '1.2'].filter(function (k) { return S.done[k]; }).length, 3), 3, 150], ['Check in 7 days straight', Math.min(L().ehcCur(), 7), 7, 250]].map(function (w) {
        var pct = Math.round(w[1] / w[2] * 100); return '<div class="m-q' + (pct >= 100 ? ' done' : '') + '"><span class="m-q-xp">+' + w[3] + '<small>XP</small></span><span class="m-q-tx"><b>' + w[0] + '</b><span class="m-mini"><i style="width:' + pct + '%"></i></span><span>' + w[1] + ' of ' + w[2] + '</span></span>' + (pct >= 100 ? '<span class="m-q-done">' + IC.check + '</span>' : '') + '</div>'; }).join('') + '</div>';
    } else if (tab === 'skills') {
      body = '<div class="m-tree">' + SS.map(function (s, i) {
        var n = s.lessons.length, d = s.lessons.filter(function (_, j) { return S.done[i + '.' + j]; }).length, cur = !d || d < n, lock = !!s.tier;
        var state = lock ? 'lock' : d === n ? 'done' : d > 0 || i === 0 || isOpen(i) ? 'open' : 'next';
        return '<a class="m-node ' + state + (i % 2 ? ' r' : '') + '" href="/learn/' + i + '" data-go><span class="m-node-c" style="--p:' + Math.round(d / n * 100) + '">' + (lock ? IC.lock : d === n ? IC.check : '<b>' + i + '</b>') + '</span><span class="m-node-t"><b>' + esc(s.t) + '</b><span>' + (lock ? s.tier + ' plan' : d + '/' + n + ' · ' + s.min + ' min · +' + n * 20 + ' XP') + '</span></span></a>'; }).join('') + '</div>';
    } else {
      body = '<div class="m-badges">' + badges().map(function (b) { return '<div class="m-bd' + (b[2] ? ' on' : '') + '"><span>' + (b[2] ? b[3] : IC.lock) + '</span><b>' + esc(b[0]) + '</b><small>' + esc(b[1]) + '</small></div>'; }).join('') + '</div>';
    }
    return shell('quests', 'Quests', head + tabs + body);
  }
  function isOpen(i) { var S = L().S; if (i === 0) return true; var p = L().SESSIONS[i - 1]; return p.lessons.every(function (_, j) { return S.done[(i - 1) + '.' + j]; }); }
  function vSquad() {
    var S = L().S, me = L().ME, STG = ['Sent', 'Opened', 'Watched', 'Joined'];
    var rows = S.shares.map(function (s) { return { name: s.name, date: s.date, stage: s.stage || 0, hash: s.hash, real: 1 }; }).concat(L().SAMPLE_INVITES.map(function (s) { return { name: s.name.replace('Sample Contact ', 'Sample '), date: s.date, stage: s.stage }; }));
    var me2 = { name: 'You', x: weekXp(), me: 1 }, board = PEERS.map(function (p) { return { name: p[0], x: p[1] }; }).concat([me2]).sort(function (a, b) { return b.x - a.x; });
    var podium = board.slice(0, 3);
    var body = '<div class="m-head"><span class="m-k">This week</span><h1>Your <em>squad.</em></h1></div>' +
      '<div class="m-podium">' + [1, 0, 2].map(function (i) { var b = podium[i]; return '<div class="m-pd p' + (i + 1) + (b.me ? ' me' : '') + '"><span class="m-av lg">' + (b.me ? '<img src="' + me.photo + '" alt="">' : esc(b.name.charAt(0))) + '</span><b>' + esc(b.name) + '</b><span>' + b.x.toLocaleString() + ' XP</span><i>' + (i + 1) + '</i></div>'; }).join('') + '</div>' +
      '<div class="m-board">' + board.slice(3).map(function (b, i) { return '<div class="m-row' + (b.me ? ' me' : '') + '"><span class="m-pos">' + (i + 4) + '</span><span class="m-av">' + (b.me ? '<img src="' + me.photo + '" alt="">' : esc(b.name.charAt(0))) + '</span><b>' + esc(b.name) + '</b><span class="m-x">' + b.x.toLocaleString() + ' XP</span></div>'; }).join('') + '</div><p class="m-fine">Squad names are samples until your team is connected.</p>' +
      '<section class="m-sec"><div class="m-sh"><h2>Your people</h2><span class="m-fine">' + rows.length + ' invited</span></div><div class="m-people">' + rows.map(function (r) {
        return '<div class="m-pp"><span class="m-av">' + esc(r.name.charAt(0)) + '</span><div class="m-pp-tx"><b>' + esc(r.name) + '</b><div class="m-steps">' + STG.map(function (t, i) { return '<i class="' + (i <= r.stage ? 'on' : '') + '">' + t + '</i>'; }).join('') + '</div><small>' + esc(r.date) + (r.real ? '' : ' · sample') + '</small></div><button class="m-btn sm ghost" data-x="nudge" data-k="' + esc(r.name) + '">Nudge</button></div>'; }).join('') + '</div></section>' +
      '<section class="m-sec"><div class="m-sh"><h2>Rank path</h2><a href="/grow/levels" data-go>Details</a></div><div class="m-ranks">' + L().LEVELS.map(function (l, i) { return '<span class="m-rk' + (i === 0 ? ' now' : '') + '"><i>' + (i === 0 ? '★' : i) + '</i>' + esc(l) + '</span>'; }).join('') + '</div></section>';
    return shell('squad', 'Squad', body);
  }
  function vMe() {
    var me = L().ME, lv = level(), S = L().S, b = badges().filter(function (x) { return x[2]; }).length;
    var body = '<section class="m-prof"><span class="ring xl" style="--p:' + lv.pct + '"><img src="' + me.photo + '" alt=""></span><h1>' + esc(me.name) + '</h1><p>Level ' + lv.n + ' · ' + lv.name + ' · Rank: Training</p>' +
      '<div class="m-stats"><div><b>' + S.shares.length + '</b><span>Drops sent</span></div><div><b>' + streak() + '</b><span>Day streak</span></div><div><b>' + b + '</b><span>Badges</span></div><div><b>$57.25</b><span>Earned</span></div></div>' +
      '<button class="m-btn" data-x="profcard">' + IC.link + 'Share my profile card</button></section>' +
      '<section class="m-sec"><div class="m-list">' + [['/shop', 'Shop', 'Products and packs', IC.shop], ['/shop/orders', 'Orders', 'History and receipts', IC.save], ['/me/plan', 'Plan', 'Free, Full Access, Builder, Pro', IC.bolt], ['/learn/events', 'Live events', 'Calls and presentations', IC.drops], ['/grow/levels', 'Ranks', 'All 13 levels', IC.trophy]].map(function (r) {
        return '<a class="m-li" href="' + r[0] + '" data-go><span class="m-li-i">' + r[3] + '</span><span><b>' + r[1] + '</b><small>' + r[2] + '</small></span>' + IC.back.replace('m15 18-6-6 6-6', 'm9 6 6 6-6 6') + '</a>'; }).join('') + '</div></section>' +
      '<section class="m-sec"><div class="m-sh"><h2>App version</h2></div><div class="m-list">' + L().GENS.map(function (g) { return '<button class="m-li" role="radio" aria-checked="' + (g.k === 'millennials') + '" data-act="gen" data-k="' + g.k + '"><span class="m-dot"></span><span><b>' + g.n + '</b><small>' + g.d + '</small></span></button>'; }).join('') + '</div></section>' +
      '<button class="m-btn ghost wide" data-act="logout">Sign out</button>';
    return shell('me', 'Profile', body);
  }

  /* ---------- stories overlay ---------- */
  var stT = null;
  function openStory(i) {
    closeStory(); var s = M.stories[i]; if (!s) return; var S = L().S; S.mSeen = S.mSeen || {}; S.mSeen[s.it.id] = 1; L().save();
    var o = document.createElement('div'); o.className = 'm-st'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', s.t);
    o.innerHTML = '<div class="m-st-bars">' + M.stories.map(function (_, j) { return '<i class="' + (j < i ? 'done' : j === i ? 'run' : '') + '"><b></b></i>'; }).join('') + '</div>' +
      '<div class="m-st-h"><span class="m-av sm"><img src="/img/logo.png" alt=""></span><b>Legacy</b><span>' + esc(L().cat(s.it.c).n) + '</span><button data-x="stclose" aria-label="Close">' + IC.x + '</button></div>' +
      img(s.it, 'm-st-i') + '<div class="m-st-tx"><h2>' + esc(s.it.t) + '</h2><p>' + esc(blurb(s.it)) + '</p><button class="m-btn" data-x="sendit" data-k="' + s.it.id + '">' + IC.send + 'Send this</button></div>' +
      '<button class="m-st-prev" data-x="story" data-k="' + (i - 1) + '" aria-label="Previous"></button><button class="m-st-next" data-x="story" data-k="' + (i + 1) + '" aria-label="Next"></button>';
    document.body.appendChild(o);
    stT = setTimeout(function () { if (i + 1 < M.stories.length) openStory(i + 1); else closeStory(); }, 5000);
  }
  function closeStory() { clearTimeout(stT); var o = document.querySelector('.m-st'); if (o) o.remove(); }

  /* ---------- confetti ---------- */
  function confetti() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var c = document.createElement('canvas'), ctx = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight, ps = [];
    c.className = 'm-confetti'; document.body.appendChild(c);
    var cols = ['#3171CC', '#6b9bff', '#ffd9a8', '#7ce3c4', '#b9a6ff', '#ffffff'];
    for (var i = 0; i < 140; i++) ps.push({ x: W / 2, y: H * .62, vx: (Math.random() - .5) * 14, vy: -Math.random() * 15 - 6, s: Math.random() * 7 + 4, c: cols[i % cols.length], r: Math.random() * 6, vr: (Math.random() - .5) * .4 });
    var t0 = performance.now();
    (function f(t) { ctx.clearRect(0, 0, W, H); ps.forEach(function (p) { p.vy += .45; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); }); if (t - t0 < 1800) requestAnimationFrame(f); else c.remove(); })(t0);
  }
  function xpToast(n, msg) { var d = document.createElement('div'); d.className = 'm-xpt'; d.innerHTML = '<b>+' + n + ' XP</b><span>' + esc(msg) + '</span>'; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2400); }

  /* ---------- actions ---------- */
  document.addEventListener('click', function (e) {
    if (!L() || L().gen() !== 'millennials') return;
    var b = e.target.closest('[data-x]'); if (!b) return;
    var x = b.getAttribute('data-x'), k = b.getAttribute('data-k'), S = L().S;
    function read() { var n = document.getElementById('m-name'), c = document.getElementById('m-contact'); if (n) M.name = n.value.trim(); if (c) M.contact = c.value.trim(); }
    if (x === 'story') { var i = +k; if (i < 0) i = 0; if (i >= M.stories.length) return closeStory(); openStory(i); }
    else if (x === 'stclose') closeStory();
    else if (x === 'sendit' || x === 'pick') { closeStory(); M.sel = +k; M.plats = M.plats.length ? M.plats : ['sms']; L().go('/share'); }
    else if (x === 'unpick') { M.sel = null; L().render(); }
    else if (x === 'plat') { read(); var ix = M.plats.indexOf(k); if (ix > -1) { if (M.plats.length > 1) M.plats.splice(ix, 1); } else M.plats.push(k); L().render(); }
    else if (x === 'vibe') { read(); M.vibe = k; L().render(); }
    else if (x === 'reel') { M.reel = k; L().render(); }
    else if (x === 'qtab') { M.qtab = k; L().render(); }
    else if (x === 'save') { S.mSaved = S.mSaved || {}; S.mSaved[k] = !S.mSaved[k]; L().save(); if (L().gen() && location.pathname === '/drops') L().render(); L().toast(S.mSaved[k] ? 'Saved to your drops' : 'Removed from saved'); }
    else if (x === 'copy') { var u = L().inviteUrl(L().rid(10)), done = function () { L().toast('Link copied'); }; if (navigator.clipboard) navigator.clipboard.writeText(u).then(done, done); else done(); }
    else if (x === 'checkin') { if (!checkedIn()) { S.ehcDay = L().ehcCur(); S.ehcLast = L().dayKey(); L().save(); L().render(); confetti(); xpToast(10, 'Day ' + S.ehcDay + ' checked in'); } }
    else if (x === 'nudge') { M.sel = M.sel || dropOfDay().id; M.name = k.indexOf('Sample') === 0 ? '' : k; M.vibe = 'chill'; L().go('/share'); }
    else if (x === 'profcard') { L().toast('Demo: your profile card is ready to share.'); }
    else if (x === 'send') {
      read(); var it = L().item(M.sel); if (!it) return;
      var dm = M.plats.filter(function (p) { return p === 'sms' || p === 'whatsapp' || p === 'email'; });
      if (dm.length && !M.name) return L().toast('Add their name.');
      if (dm.length && M.contact.replace(/\D/g, '').length < 10 && !/@/.test(M.contact)) return L().toast('Add a phone number or email.');
      var caps = {}; M.plats.forEach(function (p) { caps[p] = cap(it, p, M.vibe, M.name); });
      L().busy(2, 'Sending…', 'Making a version for each app', 800, function () {
        L().recordShare({ name: M.name || 'Your feed', contact: M.contact, platforms: M.plats.slice(), captions: caps, items: [it.id], aud: 'younger' });
        M.sel = null; M.name = ''; M.contact = ''; L().go('/today'); confetti(); xpToast(50, 'Drop sent · quest complete');
      });
    }
  });

  window.LNG.millennials = {
    shell: shell,
    route: function (p) {
      if (p === '/today') return vHome();
      if (p === '/drops') return vDrops();
      if (p === '/share') return vCreate();
      if (p === '/quests' || p === '/learn') return vQuests();
      if (p === '/squad' || p === '/grow') return vSquad();
      if (p === '/me') return vMe();
      return '';
    },
    title: function (p) { var t = { '/today': 'Home', '/drops': 'Drops', '/share': 'Create', '/quests': 'Quests', '/learn': 'Quests', '/squad': 'Squad', '/grow': 'Squad', '/me': 'Profile' }[p]; return t ? t + ' · ' : ''; },
    after: function () { closeStory(); }
  };
})();
