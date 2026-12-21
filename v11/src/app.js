/* Legacy Network V11 member app. Demo only: nothing is sent, posted or charged; data lives in this browser. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement, app = document.getElementById('app');

  /* ---------- state ---------- */
  var KEY = 'lnv11';
  var S = { done: {}, shares: [], cart: [], orders: [], bd: {}, mode: 'dist', seen: {}, prism: false };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || '{}'); for (var k in saved) S[k] = saved[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function authed() { try { return sessionStorage.getItem('lnv11-auth') === '1'; } catch (e) { return !!window.__a; } }
  function setAuthed(v) { try { v ? sessionStorage.setItem('lnv11-auth', '1') : sessionStorage.removeItem('lnv11-auth'); } catch (e) { window.__a = v; } }
  window.addEventListener('storage', function (e) { if (e.key === KEY) { try { var d = JSON.parse(e.newValue || '{}'); for (var k in d) S[k] = d[k]; } catch (x) {} render(); } });

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(n) { return '$' + (Math.round(n * 100) / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function rid(n) { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789', o = '', b; try { b = crypto.getRandomValues(new Uint8Array(n)); } catch (e) { b = []; for (var i = 0; i < n; i++) b.push(Math.floor(Math.random() * 256)); } for (var j = 0; j < n; j++) o += a[b[j] % a.length]; return o; }
  function today() { var d = new Date(); return (d.getMonth() + 1) + '/' + d.getDate() + '/' + String(d.getFullYear()).slice(-2); }
  function clock(d) { d = d || new Date(); var h = d.getHours(); return ((h % 12) || 12) + ':' + ('0' + d.getMinutes()).slice(-2) + ' ' + (h < 12 ? 'AM' : 'PM'); }
  function toast(m) { $$('.toast').forEach(function (t) { t.remove(); }); var d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = m; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600); }
  function busy(v, t, s, ms, fn) { var d = document.createElement('div'); d.className = 'busy'; d.setAttribute('role', 'status'); d.innerHTML = window.LXL ? LXL.row(v, t, s, 48) : t; document.body.appendChild(d); setTimeout(function () { d.remove(); fn && fn(); }, ms || 900); }
  var SV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">';
  /* Legacy icon set: one line weight, one soft fill layer (.a), one gold spark (.s) in every tab icon. */
  var I = {
    learn: SV + '<circle class="a" cx="12" cy="12" r="8.8"/><path d="M12 3.2a8.8 8.8 0 1 1-7.9 4.9"/><path d="M10.3 8.9v6.2l5.1-3.1z" fill="currentColor"/><circle class="s" cx="6.3" cy="5.3" r="1.5"/></svg>',
    home: SV + '<circle class="a" cx="12" cy="12" r="8.5"/><path d="M13.48 3.63a8.5 8.5 0 0 1 6.51 11.28M18.51 17.46a8.5 8.5 0 0 1-13.02 0"/><path class="s2" d="M4.01 14.91a8.5 8.5 0 0 1 6.51-11.28"/><path d="m8.9 12.3 2.2 2.2 4.1-4.6"/></svg>',
    prism: SV + '<path class="a" d="M11 3.5 3.5 18.5h15z"/><path d="M11 3.5 3.5 18.5h15z"/><path d="M12.6 12.4 21 9.6M13.3 13.8 21 13.2M13.7 15.2 21 16.6"/><circle class="s" cx="5" cy="7" r="1.4"/></svg>',
    share: SV + '<path class="a" d="M20.6 3.4 3.6 9.9l6.3 3 3 6.3z"/><path d="M20.6 3.4 3.6 9.9l6.3 3 3 6.3z"/><path d="m9.9 12.9 4.4-4.4"/><circle class="s" cx="5.4" cy="18.6" r="1.5"/></svg>',
    grow: SV + '<path class="a" d="M12 5.4 5.6 17.6h12.8z"/><path d="M10.8 7.6l-4 7.7M13.2 7.6l4 7.7M8.2 17.6h7.5"/><circle cx="12" cy="5.4" r="2.5"/><circle cx="5.6" cy="17.6" r="2.5"/><circle class="s" cx="18.4" cy="17.6" r="2.6"/></svg>',
    shop: SV + '<path class="a" d="M5 8.6h14l-.9 10.2a2.4 2.4 0 0 1-2.4 2.2H8.3a2.4 2.4 0 0 1-2.4-2.2z"/><path d="M5 8.6h14l-.9 10.2a2.4 2.4 0 0 1-2.4 2.2H8.3a2.4 2.4 0 0 1-2.4-2.2z"/><path d="M8.8 8.6V7a3.2 3.2 0 0 1 6.4 0v1.6"/><circle class="s" cx="12" cy="14.6" r="1.5"/></svg>',
    cart: SV + '<path class="a" d="M5 8.6h14l-.9 10.2a2.4 2.4 0 0 1-2.4 2.2H8.3a2.4 2.4 0 0 1-2.4-2.2z"/><path d="M5 8.6h14l-.9 10.2a2.4 2.4 0 0 1-2.4 2.2H8.3a2.4 2.4 0 0 1-2.4-2.2z"/><path d="M8.8 8.6V7a3.2 3.2 0 0 1 6.4 0v1.6"/></svg>',
    bell: SV + '<path class="a" d="M6 16.4V11a6 6 0 0 1 12 0v5.4l1.6 2.1H4.4z"/><path d="M6 16.4V11a6 6 0 0 1 12 0v5.4l1.6 2.1H4.4z"/><path d="M10 21a2.1 2.1 0 0 0 4 0"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8.5 5.6v12.8a.8.8 0 0 0 1.2.7l10.4-6.4a.8.8 0 0 0 0-1.4L9.7 4.9a.8.8 0 0 0-1.2.7z"/></svg>',
    funnel: SV + '<path class="a" d="M3.6 4.6h16.8l-6.6 7.6v5.6l-3.6 1.8v-7.4z"/><path d="M3.6 4.6h16.8l-6.6 7.6v5.6l-3.6 1.8v-7.4z"/></svg>',
    info: SV + '<circle class="a" cx="12" cy="12" r="8.8"/><circle cx="12" cy="12" r="8.8"/><path d="M12 11.2v5.4"/><circle cx="12" cy="7.8" r=".6" fill="currentColor"/></svg>',
    quote: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 7h4v4H8.5c0 2 1 3 2.5 3.5V17c-3-.5-5-2.8-5-6.5zm8 0h4v4h-2.5c0 2 1 3 2.5 3.5V17c-3-.5-5-2.8-5-6.5z"/></svg>',
    cal: SV + '<rect class="a" x="3.4" y="9.6" width="17.2" height="11" rx="2.6"/><rect x="3.4" y="4.8" width="17.2" height="15.8" rx="3.4"/><path d="M3.4 9.6h17.2M8 2.8v3.6M16 2.8v3.6"/><circle class="s" cx="8.4" cy="14.6" r="1.4"/></svg>',
    trophy: SV + '<path class="a" d="M7 3.6h10v5.6a5 5 0 0 1-10 0z"/><path d="M7 3.6h10v5.6a5 5 0 0 1-10 0z"/><path d="M7 5.6H4v1.2A3.2 3.2 0 0 0 7.2 10M17 5.6h3v1.2A3.2 3.2 0 0 1 16.8 10M12 14.2v3.6M8.2 20.6h7.6"/></svg>',
    money: SV + '<circle class="a" cx="12" cy="12" r="8.8"/><circle cx="12" cy="12" r="8.8"/><path d="M14.6 9.3c-.5-.8-1.4-1.3-2.6-1.3-1.5 0-2.6.8-2.6 2s1.1 1.6 2.6 2 2.6.9 2.6 2.1-1.1 2-2.6 2c-1.2 0-2.2-.5-2.7-1.3M12 6.4v11.2"/></svg>',
    mail: SV + '<path class="a" d="m3.2 7.4 8.8 6.2 8.8-6.2v9a2.6 2.6 0 0 1-2.6 2.6H5.8a2.6 2.6 0 0 1-2.6-2.6z"/><rect x="3.2" y="5" width="17.6" height="14" rx="3"/><path d="m4.2 7.2 7.8 5.6 7.8-5.6"/></svg>',
    sms: SV + '<path class="a" d="M4 6.6A2.6 2.6 0 0 1 6.6 4h10.8A2.6 2.6 0 0 1 20 6.6v7.2a2.6 2.6 0 0 1-2.6 2.6H9.2L4 20z"/><path d="M4 6.6A2.6 2.6 0 0 1 6.6 4h10.8A2.6 2.6 0 0 1 20 6.6v7.2a2.6 2.6 0 0 1-2.6 2.6H9.2L4 20z"/><path d="M8.4 9h7.2M8.4 12.2h4.4"/></svg>',
    user: SV + '<circle class="a" cx="12" cy="8" r="4"/><circle cx="12" cy="8" r="4"/><path d="M4.4 20.4c1.2-3.7 4.1-5.6 7.6-5.6s6.4 1.9 7.6 5.6"/></svg>',
    gear: SV + '<path d="M4 7.4h8.6M17.4 7.4H20M4 16.6h2.6M11.4 16.6H20"/><circle class="a" cx="15" cy="7.4" r="2.4"/><circle cx="15" cy="7.4" r="2.4"/><circle class="a" cx="9" cy="16.6" r="2.4"/><circle cx="9" cy="16.6" r="2.4"/></svg>',
    lock: SV + '<rect class="a" x="5" y="10.4" width="14" height="10.2" rx="3"/><rect x="5" y="10.4" width="14" height="10.2" rx="3"/><path d="M8.2 10.4V8a3.8 3.8 0 0 1 7.6 0v2.4"/></svg>',
    heart: SV + '<path class="a" d="M12 20s-7.4-4.4-9-9.4A4.9 4.9 0 0 1 12 7a4.9 4.9 0 0 1 9 3.6c-1.6 5-9 9.4-9 9.4z"/><path d="M12 20s-7.4-4.4-9-9.4A4.9 4.9 0 0 1 12 7a4.9 4.9 0 0 1 9 3.6c-1.6 5-9 9.4-9 9.4z"/><path d="M7 12h2.4l1.4-2.6 2.2 4.6 1.2-2H17"/></svg>',
    doc: SV + '<path class="a" d="M6.5 3.4h7.4l3.6 3.6v11.6a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V5.4a2 2 0 0 1 2-2z"/><path d="M6.5 3.4h7.4l3.6 3.6v11.6a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V5.4a2 2 0 0 1 2-2z"/><path d="M8.2 12h6M8.2 15.8h4"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5.5v13M5.5 12h13"/></svg>'
  };
  /* ---------- real content (from the live Legacy Network app) ---------- */
  var ME = { name: 'Lorin Leavitt', first: 'Lorin', email: 'lorin@legacynetwork.com', photo: '/img/lorin.jpg' };
  var SESSIONS = [
    { t: 'Welcome & Overview', m: 2, min: 8, intro: 'Welcome to Legacy Network! We are so happy to have you on our Team. The very first step in starting your new business is to learn.', lessons: [['Welcome', 2], ['What is Legacy Network?', 6]] },
    { t: 'Business Foundation', m: 3, min: 8 },
    { t: 'My Health & Income Path', m: 7, min: 23 },
    { t: 'Inviting & Follow-Up', m: 6, min: 54 },
    { t: 'The Legacy App', m: 14, min: 13 },
    { t: 'My Launch', m: 2, min: 5 },
    { t: 'My Legacy', m: 2, min: 4 },
    { t: 'Business Accelerator', m: 3, min: 3, tier: 'Builder' },
    { t: 'Automation Mastery', m: 4, min: 4, tier: 'Pro' }
  ];
  var SIMG = ['/img/t/s0.webp','/img/t/s1.webp','/img/t/s2.webp','/img/t/s3.webp','/img/t/s4.webp','/img/t/s5.webp','/img/t/s6.webp','/img/t/s7.webp','/img/t/s8.webp'];
  SESSIONS.forEach(function (s, i) {
    s.img = SIMG[i];
    if (!s.lessons) { s.lessons = []; var each = Math.max(1, Math.round(s.min / s.m)); for (var j = 0; j < s.m; j++) s.lessons.push(['Lesson ' + (j + 1), each]); }
    s.label = i === 0 ? s.t : 'Session ' + i + ': ' + s.t;
  });
  /* Unlisted YouTube ids for training videos (from mapping.json). Keys:
     '<session>.<lesson>' = Learn track lesson (lesson index within its session, 0-based),
     'learnlib:<n>' = row n (0-based, in page order) on /learn/library,
     'lib:<id>' = Share library item id. '' = not uploaded yet -> player shows "Coming soon". */
  var VIDEO_IDS = {
    '0.0': 'VpjTZdKCRtw', '1.0': 'S8Q421Tc0GQ', '2.3': 'lfQGMHW26ZU', '2.5': 'qzjQIfFrlF4', '3.2': 'ZfE-4u0MhYs', '3.3': 'mWfRNu_byuk',
    'learnlib:1': 'TIC3VhP2aF4', 'learnlib:2': 'RRJX_FZhYiM', 'learnlib:5': 'CkdYyYM7F7w', 'learnlib:7': 'OBR3Imn1xSw',
    'lib:522': 'g6Re2Xir9_k', 'lib:541': 'YSNNRLwqRBY', 'lib:551': '7NxsqNGFJuQ', 'lib:552': 'tVU634FOEtI'
  };
  function videoId(key) { var v = String(VIDEO_IDS[key] || '').trim(); return /^[A-Za-z0-9_-]{11}$/.test(v) ? v : ''; }
  SESSIONS.forEach(function (s, i) { s.lessons.forEach(function (l, j) { l.videoId = videoId(i + '.' + j); }); });
  var EVENTS = [
    { img: '/img/p/lamara-signature-collection.webp', t: 'Product Power Call: L’amara', d: 'Tue, Mar 3, 2026', at: '6:00 PM MT', x: 'Microbiome and digestive health, and how targeted products support purification, balance and long-term gut vitality.' },
    { img: '/img/l/summit.webp', t: 'Business Presentation', d: 'Thu, Feb 19, 2026', at: '7:00 PM MT', x: 'Invite your guests and team members to learn about the Legacy business and the products that fuel the income model.' },
    { img: '/img/l/table.webp', t: 'Training: Automate Your Business', d: 'Tue, Feb 17, 2026', at: '7:00 PM MT', x: 'Learn how automation is about to make building your business simple.' }
  ];
  var LEVELS = ['Training', 'Star', 'Bronze', 'Silver', 'Gold', 'Team Leader', 'Team Manager', 'Team Director', 'Team Elite', 'Pearl Executive', 'Emerald Executive', 'Diamond Executive', 'Presidential Executive'];
  var LEVEL_REQ = ['Complete your Entrepreneurship Training.', 'Sponsor at least two team members, one on each side.', 'Accumulate 1,500 CV weak leg volume.', 'Accumulate 3,000 CV weak leg volume.', 'Accumulate 4,500 CV weak leg volume.', 'Accumulate 6,000 CV weak leg volume.', 'Accumulate 14,000 CV weak leg volume.', 'Accumulate 30,000 CV weak leg volume.', 'Accumulate 60,000 CV weak leg volume.', 'Accumulate 100,000 CV weak leg volume.', 'Accumulate 200,000 CV weak leg volume.', 'Accumulate 300,000 CV weak leg volume.', 'Accumulate 400,000 CV weak leg volume.'];
  var PRODUCTS = [
    { id: 1, img: '/img/p/proargi-9.webp', n: 'Heart Health', d: 'Are these numbers real? Yes, and we can prove it.', p: 89.95, pri: 1, c: 'pack' },
    { id: 2, img: '/img/l/table.webp', life: 1, n: 'Women’s Health', d: 'Balance. Confidence. Feeling good again.', p: 79.95, pri: 1, c: 'pack' },
    { img: '/img/p/beauty-essentials.webp', id: 3, n: 'Beauty Essentials', d: 'Daily beauty nutrition for hair, skin and nails.', p: 49.95, c: 'prod' },
    { img: '/img/p/biome-actives.webp', id: 4, n: 'Biome Actives', d: 'Daily capsules from the Biome gut-health line.', p: 59.95, c: 'prod' },
    { img: '/img/p/biome-dtx.webp', id: 5, n: 'Biome DTX', d: 'The cleanse drink from the Biome line.', p: 54.95, c: 'prod' },
    { img: '/img/p/biome-shake.webp', id: 6, n: 'Biome Shake', d: 'A protein shake from the Biome line.', p: 64.95, c: 'prod' },
    { img: '/img/p/vitapak.webp', id: 7, n: 'Core Nutrition 150', d: 'The daily nutrition pack, 150 CV size.', p: 119.95, c: 'prod' },
    { img: '/img/p/vitapak.webp', id: 8, n: 'Core Nutrition 200', d: 'The daily nutrition pack, 200 CV size.', p: 159.95, c: 'prod' },
    { img: '/img/p/e9.webp', id: 9, n: 'Energy 120', d: 'The e9 energy drink mix, 120 CV pack.', p: 44.95, c: 'prod' },
    { img: '/img/p/proargi-9.webp', id: 10, n: 'Heart Health 140', d: 'ProArgi-9+ heart health pack, 140 CV.', p: 69.95, c: 'prod' },
    { img: '/img/p/proargi-9-proguard.webp', id: 11, n: 'Immune 115', d: 'ProArgi-9+ with ProGuard, 115 CV pack.', p: 39.95, c: 'prod' },
    { img: '/img/p/proargi-9-proguard.webp', id: 12, n: 'Immune 200', d: 'ProArgi-9+ with ProGuard, 200 CV pack.', p: 54.95, c: 'prod' }
  ];
  function prod(id) { for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === +id) return PRODUCTS[i]; return null; }
  var CATS = [
    { k: 'bfun', n: 'Business Funnels', ic: 'funnel', d: 'Guided pages that introduce the business for you.' }, { k: 'pfun', n: 'Product Funnels', ic: 'funnel', d: 'Guided pages built around one health goal.' }, { k: 'live', n: 'Live Broadcast', ic: 'play', d: 'Invite someone to watch live or catch the replay.' },
    { k: 'binfo', n: 'Business Info', ic: 'info', d: 'Quick reads and videos about the opportunity.' }, { k: 'pinfo', n: 'Product Info', ic: 'info', d: 'Quick reads and videos about the products.' }, { k: 'test', n: 'Testimonials', ic: 'quote', d: 'Real people sharing what changed for them.' }
  ];
  function cat(k) { for (var i = 0; i < CATS.length; i++) if (CATS[i].k === k) return CATS[i]; return CATS[0]; }
  var LIBIMG = {501:'/img/l/group.webp',502:'/img/l/summit.webp',511:'/img/p/e9.webp',512:'/img/p/proargi-9.webp',513:'/img/p/proargi-9-proguard.webp',514:'/img/p/lamara-signature-collection.webp',515:'/img/p/biome-shake.webp',516:'/img/p/proargi-9.webp',517:'/img/l/sunset.webp',518:'/img/p/proargi-9-active.webp',521:'/img/l/founder.webp',522:'/img/l/table.webp',531:'/img/l/globe.webp',532:'/img/l/table.webp',541:'/img/p/purify-150.webp',542:'/img/p/vitapak.webp',543:'/img/p/proargi-9.webp',551:'/img/l/panels.webp',552:'/img/l/group.webp'};
  /* One plain line under every share tile: what the other person gets when they open it. */
  var LIBD = {
    501: 'A short, friendly first look at Legacy Network and who it is for.', 502: 'How the business works, step by step, in a few minutes.',
    511: 'A guided page about everyday energy and the e9 drink.', 512: 'A guided page about heart health and ProArgi-9+.', 513: 'A guided page about immune support and ProGuard.', 514: 'A guided page about the L’amara skin care line.',
    515: 'A guided page about gut health and the Biome line.', 516: 'The story behind ProArgi-9+ and how people use it.', 517: 'A private, respectful page on sexual health support.', 518: 'A guided page for active people and athletes.',
    521: 'The weekly live call with Legacy leaders. Great for a first visit.', 522: 'A recording of the full business presentation to watch any time.',
    531: 'Why Legacy partners with Synergy, in plain words.', 532: 'Simple questions that help you start the conversation.',
    541: 'What the 21-day challenge is and what to expect each week.', 542: 'Why daily nutrition matters, explained simply.', 543: 'Where ProArgi-9+ came from and why it is known worldwide.',
    551: 'Real check-ins from people partway through the challenge.', 552: 'Short stories from members in their own words.'
  };
  var LIB = [
    [501, 'bfun', 'Business Introduction'], [502, 'bfun', 'Business Overview'],
    [511, 'pfun', 'Energy'], [512, 'pfun', 'Heart'], [513, 'pfun', 'Immune'], [514, 'pfun', 'L’amara'], [515, 'pfun', 'Microbiome'], [516, 'pfun', 'ProArgi-9+'], [517, 'pfun', 'Sexual Health'], [518, 'pfun', 'Sports Performance'],
    [521, 'live', 'Leadership Live'], [522, 'live', 'Business Presentation Replay'],
    [531, 'binfo', 'Why Synergy'], [532, 'binfo', 'Transition Questions & Storyline'],
    [541, 'pinfo', 'The Elite Health Challenge'], [542, 'pinfo', 'The Importance of Supplementation'], [543, 'pinfo', 'History of ProArgi-9+'],
    [551, 'test', 'Elite Health Challenge Check-In'], [552, 'test', 'Member Stories']
  ].map(function (a) { return { id: a[0], c: a[1], t: a[2], img: LIBIMG[a[0]], d: LIBD[a[0]] || '', videoId: videoId('lib:' + a[0]) }; });
  function item(id) { for (var i = 0; i < LIB.length; i++) if (LIB[i].id === +id) return LIB[i]; return null; }
  var EHC = ['Welcome to the Elite Health Challenge!', '🎉 Day 1: Today is YOUR Day!', 'Day 2: How Are You Feeling Today? 💙', 'Day 3: Find What Works For YOU', 'Day 4: Make It Easy To Succeed', 'Day 5: Look At What You Are Already Doing! 💙', 'Day 6: Trust the Process 💙', 'Day 7: One Full Week! 🎉', 'Day 8: Welcome to Phase 2! 🎉', 'Day 15: Look How Far You’ve Come! 🎉', 'Day 21: YOU DID IT! 🎉'];
  var EHC_DAY = [1, 2, 3, 4, 5, 6, 7, 8, 9, 17, 23];
  var PLANS = [{ n: 'Free', p: 0, d: 'Limited access to parts of the app.' }, { n: 'Full Access', p: 39.99, d: 'Everything in the app.' }, { n: 'Builder', p: 50, d: 'Full Access plus Session 7: Business Accelerator.' }, { n: 'Pro', p: 75, d: 'Builder plus Session 8: Automation Mastery.' }];
  var STAGES = ['Sent', 'Opened invite', 'Opened a funnel', 'Joined or shopped'];
  var SAMPLE_INVITES = [
    { name: 'Maya Torres', contact: 'maya.torres@example.com', date: '11/18/26', stage: 3 },
    { name: 'Derek Olsen', contact: '+1 (555) 010-0142', date: '11/12/26', stage: 2 },
    { name: 'Priya Nair', contact: '+1 (555) 010-0177', date: '11/03/26', stage: 1 },
    { name: 'Hannah Brooks', contact: 'hannah.brooks@example.com', date: '10/28/26', stage: 1 }
  ];

  /* ---------- sharing ---------- */
  var DM = [{ k: 'sms', n: 'Text', c: '#34C759' }, { k: 'whatsapp', n: 'WhatsApp', c: '#25D366' }, { k: 'line', n: 'LINE', c: '#06C755' }, { k: 'email', n: 'Email', c: '#3171CC' }];
  var SOC = [{ k: 'instagram', n: 'Instagram', c: '#D62976' }, { k: 'facebook', n: 'Facebook', c: '#1877F2' }, { k: 'tiktok', n: 'TikTok', c: '#111' }];
  var PN = { sms: 'Text', whatsapp: 'WhatsApp', line: 'LINE', email: 'Email', instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok' };
  var D = { step: 0, aud: 'older', cult: 'us', name: '', contact: '', method: 'sms', social: [], sel: [], tab: 'bfun', msg: '', video: '', cap: {}, pvTab: null, when: 'now', date: '', time: 540, hash: null };
  function resetDraft() { D = { step: 0, aud: 'older', cult: 'us', name: '', contact: '', method: 'sms', social: [], sel: [], tab: 'bfun', msg: '', video: '', cap: {}, pvTab: null, when: 'now', date: '', time: 540, hash: null }; }
  function ytId(u) { var m = String(u || '').trim().match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#].*)?$/); return m ? m[1] : ''; }
  function shareByHash(h) { for (var i = 0; i < S.shares.length; i++) if (S.shares[i].hash === h) return S.shares[i]; return null; }
  function advance(h, st) { var s = shareByHash(h); if (s && (s.stage || 0) < st) { s.stage = st; save(); } }
  function inviteUrl(h) { return location.origin + '/i/' + h; }
  /* audience: age group + culture/language, in market order (US, UK, Sweden, Denmark, Japan, Spanish-speaking US) */
  var AUD = [{ k: 'older', n: 'Older', d: 'Calm, plain, no pressure' }, { k: 'younger', n: 'Younger', d: 'Quick, upbeat, social' }];
  var CULT = [
    { k: 'us', n: 'United States', l: 'English' }, { k: 'uk', n: 'United Kingdom', l: 'English (UK)' },
    { k: 'se', n: 'Sweden', l: 'Svenska' }, { k: 'dk', n: 'Denmark', l: 'Dansk' },
    { k: 'jp', n: 'Japan', l: '日本語' }, { k: 'es', n: 'Spanish-speaking US', l: 'Español' }
  ];
  var TPL = {
    us: { older: ['Hi {f}, I came across this and thought of you. When you have a quiet minute, take a look at {w}. No pressure at all.', 'Feeling better starts with one small step. {w}'],
          younger: ['Hey {f}! Saw this and thought of you 👀 Check out {w}, it takes two minutes.', '{w} changed my routine 🙌'] },
    uk: { older: ['Hello {f}, I came across this and thought of you. Have a look at {w} when you have a spare moment. No pressure at all.', 'Feeling better starts with one small step. {w}'],
          younger: ['Hiya {f}! Saw this and thought of you. Have a look at {w}, it only takes a couple of minutes.', '{w} has changed my routine 🙌'] },
    se: { older: ['Hej {f}! Jag såg det här och tänkte på dig. Ta en titt på {w} när du har en lugn stund. Ingen press alls.', 'Att må bättre börjar med ett litet steg. {w}'],
          younger: ['Hej {f}! Såg det här och kom att tänka på dig 👀 Kolla in {w}, det tar bara två minuter.', '{w} har förändrat min vardag 🙌'] },
    dk: { older: ['Hej {f}! Jeg så det her og tænkte på dig. Tag et kig på {w}, når du har et roligt øjeblik. Helt uden pres.', 'At få det bedre starter med ét lille skridt. {w}'],
          younger: ['Hej {f}! Så det her og tænkte på dig 👀 Tjek {w} ud, det tager kun to minutter.', '{w} har ændret min hverdag 🙌'] },
    jp: { older: ['{f}さん、こんにちは。これを見て{f}さんのことを思い出しました。お時間のあるときに「{w}」をご覧ください。', '体調を整える第一歩は、ほんの小さなことから。「{w}」'],
          younger: ['{f}さん、これ見て思い出したよ！👀「{w}」チェックしてみて。2分で見られるよ。', '「{w}」で毎日が変わった🙌'] },
    es: { older: ['Hola {f}, vi esto y pensé en ti. Cuando tengas un momento tranquilo, échale un vistazo a {w}. Sin ningún compromiso.', 'Sentirse mejor empieza con un pequeño paso. {w}'],
          younger: ['¡Hola {f}! Vi esto y pensé en ti 👀 Mira {w}, solo toma dos minutos.', '{w} cambió mi rutina 🙌'] }
  };
  function defaultCap(p) {
    var first = (D.name || '').split(' ')[0] || (D.cult === 'jp' ? '' : 'there'), ts = D.sel.map(function (id) { return item(id).t; });
    var what = ts.length > 1 ? ts.slice(0, -1).join(', ') + ' and ' + ts[ts.length - 1] : ts[0], link = inviteUrl(D.hash);
    var t = (TPL[D.cult] || TPL.us)[D.aud === 'younger' ? 'younger' : 'older'];
    var fill = function (x) { return x.replace(/\{f\}/g, first).replace(/\{w\}/g, what); };
    var note = D.msg || fill(t[0]), post = fill(t[1]), young = D.aud === 'younger';
    if (p === 'email') return note + '\n\n' + link + '\n\n— ' + ME.name;
    if (p === 'instagram') return post + (young ? ' #LegacyNetwork #EliteHealth' : '') + '\n🔗 link in bio';
    if (p === 'facebook') return post + '\n' + link;
    if (p === 'tiktok') return post + ' #LegacyNetwork' + (young ? ' #EliteHealth' : '');
    return note + '\n' + link;
  }

  /* ---------- cart ---------- */
  function cartCount() { return S.cart.reduce(function (n, l) { return n + l.q; }, 0); }
  function cartLines() { return S.cart.map(function (l) { var p = prod(l.id); return p ? { id: p.id, n: p.n, p: p.p, q: l.q } : null; }).filter(Boolean); }
  function totals(lines) { var sub = lines.reduce(function (s, l) { return s + l.p * l.q; }, 0), ship = !sub ? 0 : sub >= 150 ? 0 : 9.95, tax = Math.round(sub * 0.0725 * 100) / 100; return { sub: sub, ship: ship, tax: tax, total: sub + ship + tax }; }
  function sumHtml(t) { return '<div class="sum"><div><span>Subtotal</span><span>' + money(t.sub) + '</span></div><div><span>Shipping</span><span>' + (t.ship ? money(t.ship) : 'Free') + '</span></div><div><span>Estimated tax</span><span>' + money(t.tax) + '</span></div><div class="tot"><span>Total</span><span>' + money(t.total) + '</span></div></div>'; }
  function addToCart(id) { var l = S.cart.filter(function (x) { return x.id === id; })[0]; if (l) l.q++; else S.cart.push({ id: id, q: 1 }); save(); }

  /* ---------- shell ---------- */
  /* A preview opened as a single file has no real addresses, so it keeps the page in the part after #. */
  var HASH = !!window.__LNV11_FILE;
  var path = function () { var p = HASH ? (location.hash.slice(1) || '/') : location.pathname; return p.replace(/\/+$/, '') || '/'; };
  function go(p, replace) {
    if (HASH) { if (path() === p) { render(); } else if (replace) location.replace('#' + p); else location.hash = p; window.scrollTo(0, 0); return; }
    if (replace) history.replaceState({}, '', p); else history.pushState({}, '', p); render(); window.scrollTo(0, 0);
  }
  window.addEventListener(HASH ? 'hashchange' : 'popstate', function () { render(); if (HASH) window.scrollTo(0, 0); });
  var TABS = {
    dist: [['/learn', 'learn', 'Learn', 'learn'], ['/today', 'today', 'Today', 'home'], ['/share', 'share', 'Share', 'share'], ['/grow', 'grow', 'Team', 'grow'], ['/shop', 'shop', 'Shop', 'shop']],
    admin: [['/learn', 'learn', 'Learn', 'learn'], ['/today', 'today', 'Today', 'home'], ['/admin/campaigns', 'campaigns', 'Campaigns', 'mail'], ['/grow', 'grow', 'Team', 'grow'], ['/me', 'me', 'Me', 'user']]
  };
  var lastI = 0;
  /* Glass tab bar: five equal tabs and one lens that slides to the tab you are on. */
  var PRISM_TAB = ['/share', 'share', 'Prism', 'prism'];
  function tabSet(set) {
    if (!S.prism) return TABS[set];
    if (set === 'admin') return [TABS.admin[0], TABS.admin[1], PRISM_TAB, TABS.admin[2], TABS.admin[3]];
    return TABS.dist.map(function (t) { return t[1] === 'share' ? PRISM_TAB : t; });
  }
  function tabs(active) {
    var set = S.mode === 'admin' ? 'admin' : 'dist', ix = -1;
    var h = tabSet(set).map(function (t, i) { if (t[1] === active) ix = i; return '<a href="' + t[0] + '" data-go' + (t[1] === active ? ' aria-current="page"' : '') + '>' + I[t[3]] + '<span>' + t[2] + '</span></a>'; }).join('');
    if (ix > -1) lastI = ix;
    return '<nav class="tabs" aria-label="Main" data-set="' + set + (S.prism ? '-pz' : '') + '" data-i="' + ix + '"' + (ix < 0 ? ' data-none' : '') + ' style="--i:' + lastI + '"><i class="lens" aria-hidden="true"></i>' + h + '</nav>';
  }
  function top(title, opt) {
    opt = opt || {};
    var n = cartCount();
    return '<header class="top">' + (opt.back ? '<a class="back" href="' + opt.back + '" data-go>' + I.back + (opt.backLabel || 'Back') + '</a><span class="t"></span>' : '<span class="t"><a class="t-home" href="/learn" data-go aria-label="Legacy Network home"><img class="t-logo" src="/img/logo-blue.png" alt="Legacy Network"></a><span class="sr">' + esc(title) + '</span></span>') +
      (opt.cta ? '<a class="top-cta" href="' + opt.cta[0] + '" data-go><span>' + opt.cta[1] + '</span></a>' : '') +
      (opt.cart ? '<a class="ico-btn" href="/cart" data-go aria-label="Cart, ' + n + ' items">' + I.cart + (n ? '<b>' + n + '</b>' : '') + '</a>' : '') +
      '<a class="ico-btn" href="/notifications" data-go aria-label="Notifications">' + I.bell + (S.seen.notifs ? '' : '<b class="dot"></b>') + '</a>' +
      '<a href="/me" data-go aria-label="Your account"><img class="avatar" src="' + ME.photo + '" alt=""></a></header>';
  }
  function shell(active, title, body, opt) { return '<div class="shell"><a class="rail-logo" href="/learn" data-go aria-label="Legacy Network home"><img src="/img/logo-blue.png" alt="Legacy Network"></a>' + top(title, opt) + '<main id="main">' + body + '<a class="foot-logo" href="/learn" data-go aria-label="Legacy Network home"><img src="/img/logo-blue.png" alt="Legacy Network" loading="lazy"></a></main>' + tabs(active) + '</div>'; }
  function pageH(eyebrow, h, p) { return '<div class="page-h">' + (eyebrow ? '<span class="eyebrow">' + eyebrow + '</span>' : '') + '<h1>' + h + '</h1>' + (p ? '<p>' + p + '</p>' : '') + '</div>'; }
  /* Section heading. A number in the first slot is ignored; the old numbered labels are gone. */
  function ch(n, label, more) { return '<div class="sec"><h2>' + (/^\d+$/.test(n) ? label : n) + '</h2>' + (more || '') + '</div>'; }
  var LVL = 1, CV = 1140, CV_GOAL = 1500;

  /* ---------- views: gate ---------- */
  function vLogin() {
    var seen = false; try { seen = sessionStorage.getItem('lnIntro') === '1'; } catch (e) {}
    return '<div class="gate' + (seen ? ' shown' : ' intro') + '"><video class="gate-intro" muted playsinline preload="auto" aria-hidden="true" tabindex="-1" poster="' + (seen ? '/img/intro-last.jpg' : '/img/intro-first.jpg') + '" data-src="/img/intro.mp4"' + (seen ? ' data-seen="1"' : '') + '></video>' +
      '<a class="btn clear sm gate-back" href="/">' + I.back + 'Home</a><form class="gate-card" data-form="login" novalidate>' +
      '<img class="gate-logo" src="/img/logo.png" alt="Legacy Network">' +
      '<div class="seg" role="group" aria-label="Account type"><button type="button" aria-pressed="true" data-act="seg">Distributor</button><button type="button" aria-pressed="false" data-act="seg">Customer</button></div>' +
      '<label class="gate-field"><span class="sr">Email</span><input type="email" placeholder="Email" autocomplete="username"></label>' +
      '<label class="gate-field"><span class="sr">Password</span><input type="password" placeholder="Password" autocomplete="current-password"></label>' +
      '<button class="btn white" type="submit">Log In</button><p class="gate-note">Demo app — tap Log In, nothing needs entering.</p></form></div>';
  }

  /* Login intro: the globe draws in, turns to dust, then the sign-in fades in over the final blue. Plays once per visit. */
  function gateIntro() {
    var g = $('.gate'), v = g && g.querySelector('.gate-intro'); if (!v || v.getAttribute('data-ready')) return;
    v.setAttribute('data-ready', '1');
    var shown = false, show = function () { if (shown) return; shown = true; g.classList.add('shown'); g.classList.remove('intro'); try { sessionStorage.setItem('lnIntro', '1'); } catch (e) {} };
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var src = v.getAttribute('data-src');
    // The phone app packs the video into the page; WebKit plays it most reliably as a blob.
    if (src.indexOf('data:') === 0) { try { var b = atob(src.split(',')[1]), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); src = URL.createObjectURL(new Blob([u], { type: 'video/mp4' })); } catch (e) { show(); return; } }
    if (v.getAttribute('data-seen') || reduce) { show(); v.poster = v.poster.replace('intro-first', 'intro-last'); return; }
    v.src = src; v.muted = true;
    v.addEventListener('timeupdate', function () { if (v.currentTime >= 1.6) show(); });
    v.addEventListener('ended', show); v.addEventListener('error', show);
    setTimeout(show, 4500);
    var pl = v.play(); if (pl && pl.catch) pl.catch(show);
  }

  /* ---------- views: today ---------- */
  function nextSession() { for (var i = 0; i < SESSIONS.length; i++) { var s = SESSIONS[i], d = doneCount(i); if (d < s.lessons.length) return i; } return SESSIONS.length - 1; }
  function doneCount(i) { return SESSIONS[i].lessons.filter(function (l, j) { return S.done[i + '.' + j]; }).length; }
  function dayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  var askI = -1;
  var ASKS = [
    ['How close am I to Bronze?', 'You’re at 1,140 of 1,500 CV, so 360 to go. One customer on a monthly pack usually covers most of that. Your warmest person right now is at the top of “Ready for you.”'],
    ['What should I do first today?', 'Start with move one: it takes about {m} minutes and unlocks the next session. Then reply to the person who just opened your invite while it’s fresh.'],
    ['What do I send someone who wants more energy?', 'Send the Energy product video from the library with a short personal line, like “You mentioned being wiped out by 3. This is what helped me.” Share builds it for you.']
  ];
  function ehcCur() { var d = S.ehcDay || 9; if (S.ehcLast && S.ehcLast !== dayKey()) d = Math.min(21, d + 1); return d; }
  function ehcNext(d) {
    for (var i = 1; i < EHC.length; i++) { var m = EHC[i].match(/Day (\d+):\s*(.*)/); if (m && +m[1] > d) return 'Next milestone: Day ' + m[1] + ', ' + m[2].replace(/[^\x20-\x7E\u2019]/g, '').trim(); }
    return 'You finished the challenge.';
  }
  function vToday() {
    var h = new Date().getHours(), greet = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    var ni = nextSession(), s = SESSIONS[ni], dc = doneCount(ni);
    var inv = S.shares.length, opened = S.shares.filter(function (x) { return (x.stage || 0) >= 1; }).length;
    var people = S.shares.filter(function (x) { return (x.stage || 0) >= 1; }).map(function (x) { return { name: x.name, stage: x.stage, date: x.date, real: 1 }; })
      .concat(SAMPLE_INVITES).sort(function (a, b) { return b.stage - a.stage; }).slice(0, 4);
    var hot = people[0];
    var mv = (S.moves && S.moves[dayKey()]) || {};
    var MOVES = [
      { k: 'learn', tag: s.min + ' min', t: (dc ? 'Finish ' : 'Start ') + s.t, href: '/learn/' + ni, th: '<img src="' + s.img + '" alt="">' },
      { k: 'follow', tag: STAGES[hot.stage] + ' · ready now', t: 'Follow up with ' + hot.name, href: '/grow', th: '<span class="td-av">' + esc(hot.name.charAt(0)) + '</span>' },
      { k: 'share', tag: '2 min · we write the message', t: 'Invite one new person', href: '/share', th: '<span class="td-ic">' + I.share + '</span>' }
    ];
    var done = MOVES.filter(function (m) { return mv[m.k]; }).length, C = 2 * Math.PI * 52, off = C * (1 - done / 3);
    var cvp = Math.round(CV / CV_GOAL * 100), streak = S.streak || 6, lessons = 0; SESSIONS.forEach(function (x, i) { lessons += doneCount(i); });
    var openedN = people.filter(function (p) { return p.stage >= 1; }).length;
    var ehc = ehcCur(), ehcToday = S.ehcLast === dayKey();
    var spark = [12, 18, 9, 26, 22, 31, 38], mx = Math.max.apply(null, spark);
    var pts = spark.map(function (v, i) { return (i * (120 / (spark.length - 1))).toFixed(1) + ',' + (34 - v / mx * 30).toFixed(1); }).join(' ');
    var ans = askI > -1 ? ASKS[askI][1].replace('{m}', s.min) : '';

    var hero = '<section class="td-hero">' + (window.LXL ? '<span class="td-globe" aria-hidden="true">' + LXL.svg(1, 260) + '</span>' : '') +
      '<div class="td-hero-tx"><span class="eyebrow light">' + greet + ', ' + esc(ME.first) + '</span>' +
      '<h1>' + (done === 3 ? 'All done. <em>Nice work.</em>' : (3 - done) + (3 - done === 1 ? ' move' : ' moves') + ' <em>left today.</em>') + '</h1><p class="td-sub">' + (done === 3 ? 'You showed up today. That is how it gets built.' : done ? 'Nice start. One more keeps your ' + streak + '-day streak going.' : 'Start small. The first one takes ' + s.min + ' minutes.') + '</p></div>' +
      '<div class="td-ring" role="img" aria-label="' + done + ' of 3 moves done today"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="tr-base"/><circle cx="60" cy="60" r="52" class="tr-val" style="stroke-dasharray:' + C.toFixed(1) + ';stroke-dashoffset:' + off.toFixed(1) + '"/></svg><span><b>' + done + '<i>/3</i></b></span></div></section>';

    var moves = '<section class="chapter">' + ch('01', 'Your moves') + '<div class="td-moves">' + MOVES.map(function (m) {
      var d = !!mv[m.k];
      return '<div class="td-move' + (d ? ' done' : '') + '"><a class="td-move-a" href="' + m.href + '" data-go><span class="td-th">' + m.th + '</span><span class="td-move-tx"><b>' + esc(m.t) + '</b><span>' + esc(m.tag) + '</span></span></a>' +
        '<button class="td-check" data-act="move" data-k="' + m.k + '" aria-pressed="' + d + '" aria-label="Mark done: ' + esc(m.t) + '">' + I.check + '</button></div>';
    }).join('') + '</div></section>';

    var ready = '<section class="chapter">' + ch('02', 'Ready for you') + '<div class="td-people">' + people.map(function (p) {
      var heat = [0, 34, 67, 100][p.stage] || 10, ini = p.name.charAt(0);
      return '<a class="td-person" href="/grow" data-go><span class="td-av">' + esc(ini) + '</span><b>' + esc(p.name) + '</b><span>' + esc(STAGES[p.stage]) + '</span>' +
        '<span class="td-heat" aria-label="Interest ' + heat + '%"><i style="width:' + heat + '%"></i></span></a>';
    }).join('') + '</div></section>';

    var wins = '<section class="chapter">' + ch('02', 'Going well') + '<div class="td-wins">' +
      '<div class="td-win w1"><span>' + I.trophy + '</span><b>' + streak + ' days</b><small>in a row</small></div>' +
      '<div class="td-win w2"><span>' + I.grow + '</span><b>' + openedN + ' people</b><small>opened your invite</small></div>' +
      '<div class="td-win w3"><span>' + I.learn + '</span><b>' + (lessons ? lessons + ' lesson' + (lessons > 1 ? 's' : '') : '2 min') + '</b><small>' + (lessons ? 'finished' : 'to your first lesson') + '</small></div></div></section>';
    var seg = ''; for (var i = 1; i <= 21; i++) seg += '<i class="' + (i < ehc || (i === ehc && ehcToday) ? 'on' : i === ehc ? 'now' : '') + '"></i>';
    var health = '<section class="chapter">' + ch('03', 'Health challenge') + '<div class="td-ehc"><div class="td-ehc-h"><b>Day ' + ehc + '<small> of 21</small></b>' +
      '<button class="btn sm ' + (ehcToday ? 'ok' : 'blue') + '" data-act="ehc"' + (ehcToday ? ' disabled' : '') + '>' + (ehcToday ? 'Checked in' : 'Check in') + '</button></div><div class="td-seg" aria-hidden="true">' + seg + '</div></div></section>';

    var nums = '<section class="chapter">' + ch('04', 'This month') + '<div class="td-kpis">' +
      '<div class="td-kpi big"><small>Earned</small><b>$57.25</b><em class="td-up">+$18.40 vs last month</em><svg class="td-spark" viewBox="0 0 120 36" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + pts + '"/></svg></div>' +
      '<a class="td-kpi rank" href="/grow/levels" data-go><small>' + LEVELS[LVL] + ' to ' + LEVELS[LVL + 1] + '</small><b>' + (CV_GOAL - CV).toLocaleString() + '<i> CV to go</i></b><span class="td-rank-bar"><i style="width:' + cvp + '%"></i></span><span class="td-hint">One customer on a monthly pack covers most of it.</span></a>' +
      '<div class="td-kpi"><small>Invited</small><b>' + (inv + SAMPLE_INVITES.length) + '</b></div><div class="td-kpi"><small>Opened</small><b>' + (opened + SAMPLE_INVITES.length) + '</b></div></div></section>';
    var up = '<section class="chapter">' + ch('06', 'Coming up') + '<div class="list"><a class="li" href="/learn/events" data-go><span class="pthumb"><img src="' + EVENTS[0].img + '" alt=""></span><span class="tx"><b>' + esc(EVENTS[0].t) + '</b><span>' + EVENTS[0].d + ' · ' + EVENTS[0].at + '</span></span>' + I.chev + '</a></div></section>';

    var ask = '<section class="chapter">' + ch('05', 'Ask Legacy') + '<div class="td-ask"><div class="td-ask-chips">' + ASKS.map(function (a, i) {
      return '<button class="pill" data-act="ask" data-k="' + i + '" aria-pressed="' + (askI === i) + '">' + esc(a[0]) + '</button>'; }).join('') + '</div>' +
      (ans ? '<div class="td-ans"><p>' + esc(ans) + '</p></div>' : '') + '</div></section>';

    var body = '<div class="td">' + hero + '<div class="td-grid"><div class="td-col">' + moves + wins + ready + '</div><div class="td-col">' + nums + health + ask + up + '</div></div></div>';
    return shell('today', 'Today', body);
  }

  /* ---------- views: learn ---------- */
  function vLearn() {
    var ni = nextSession(), s = SESSIONS[ni], total = 0, doneAll = 0;
    SESSIONS.forEach(function (x, i) { total += x.lessons.length; doneAll += doneCount(i); });
    var li = 0; while (li < s.lessons.length - 1 && S.done[ni + '.' + li]) li++;
    var les = s.lessons[li], pct = Math.round(doneAll / total * 100), C = 2 * Math.PI * 30;
    var ehc = ehcCur(), ehcToday = S.ehcLast === dayKey(), hot = S.shares.filter(function (x) { return (x.stage || 0) >= 1; }).length || 2;
    var hero = '<section class="lh">' + (window.LXL ? '<span class="lh-globe" aria-hidden="true">' + LXL.svg(1, 300) + '</span>' : '') +
      '<div class="lh-top"><span class="lh-k"><i></i>' + (doneAll ? 'Up next' : 'Start here') + '</span>' +
      '<span class="lh-ring" role="img" aria-label="' + pct + '% of training complete"><svg viewBox="0 0 68 68"><circle cx="34" cy="34" r="30" class="r0"/><circle cx="34" cy="34" r="30" class="r1" style="stroke-dasharray:' + C.toFixed(1) + ';stroke-dashoffset:' + (C * (1 - pct / 100)).toFixed(1) + '"/></svg><b>' + pct + '<small>%</small></b></span></div>' +
      '<h1>' + esc(s.t) + '</h1>' +
      '<a class="lh-play" href="/learn/' + ni + '" data-go><span class="lh-art"><img src="' + s.img + '" alt=""><i>' + I.play + '</i></span><span class="lh-ptx"><b>' + esc(les[0]) + '</b><small>Lesson ' + (li + 1) + ' of ' + s.lessons.length + ' · ' + les[1] + ' min</small></span><span class="lh-go">' + (doneAll ? 'Continue' : 'Begin') + '</span></a></section>';
    var quick = '<section class="chapter">' + ch('01', 'Next for you') + '<div class="lq">' +
      '<a class="lq-c c1" href="/share" data-go><span class="lq-i">' + I.share + '</span><b>Share with someone</b><span>2 min</span></a>' +
      '<a class="lq-c c2" href="/grow" data-go><span class="lq-i">' + I.grow + '</span><b>' + hot + ' to follow up</b><span>Opened your invite</span></a>' +
      '<a class="lq-c c3" href="/today" data-go><span class="lq-i">' + I.heart + '</span><b>Day ' + ehc + ' of 21</b><span>' + (ehcToday ? 'Checked in' : 'Check in today') + '</span></a></div></section>';
    var path = '<section class="chapter">' + ch('02', 'Your training', '<span>' + doneAll + ' of ' + total + '</span>') + '<div class="list jl">' +
      SESSIONS.map(function (x, i) {
        var dc = doneCount(i), n = x.lessons.length, all = dc === n, cur = i === ni && !all, p = Math.round(dc / n * 100);
        return '<a class="li jr' + (all ? ' done' : cur ? ' cur' : '') + '" href="/learn/' + i + '" data-go><span class="jr-ring" style="--p:' + p + '"><span class="sthumb"><img src="' + x.img + '" alt="">' + (all ? '<i>' + I.check + '</i>' : '') + '</span></span>' +
          '<span class="tx"><b>' + esc(x.t) + '</b><span>' + (i === 0 ? 'Start here' : 'Session ' + i) + ' · ' + x.min + ' min' + (x.tier ? ' · ' + x.tier : '') + '</span></span>' + (cur ? '<em class="jr-now">Now</em>' : I.chev) + '</a>';
      }).join('') + '</div></section>' +
      '<section class="chapter">' + ch('03', 'More') + '<div class="lm">' +
      '<a class="lm-c" href="/learn/events" data-go><img src="' + EVENTS[0].img + '" alt=""><span><b>Events</b><em>Live calls</em></span></a>' +
      '<a class="lm-c" href="/learn/library" data-go><img src="/img/l/globe.webp" alt=""><span><b>Library</b><em>On demand</em></span></a></div></section>';
    return shell('learn', 'Learn', '<div class="lw">' + hero + quick + path + '</div>', { cta: ['/learn/' + ni, doneAll ? 'Continue' : 'Begin'] });
  }
  function vSession(i) {
    var s = SESSIONS[i]; if (!s) return vLearn();
    var body = '<header class="sh"><img src="' + s.img + '" alt=""><div class="sh-tx"><span class="eyebrow light">' + (i === 0 ? 'Start here' : 'Session ' + i) + (s.tier ? ' · ' + s.tier + ' plan' : '') + '</span><h1>' + esc(s.t) + '</h1><span>' + s.lessons.length + ' lessons · ' + s.min + ' min</span></div></header>' +
      (s.intro ? '<p class="lede">' + esc(s.intro) + '</p>' : '') +
      '<div class="list ls">' + s.lessons.map(function (l, j) {
        var d = S.done[i + '.' + j];
        return '<button class="li" data-act="play" data-k="lesson:' + i + '.' + j + '" data-video="' + esc(l.videoId || '') + '"><span class="num' + (d ? ' done' : '') + '">' + (d ? I.check.replace('<svg', '<svg width="18" height="18"') : j + 1) + '</span><span class="tx"><b>' + esc(l[0]) + '</b><span>' + l[1] + ' min</span></span><span class="pl' + (d ? ' done' : '') + '">' + (d ? 'Done' : I.play) + '</span></button>';
      }).join('') + '</div>' +
      (i + 1 < SESSIONS.length ? '<div class="foot-bar"><a class="btn ghost" href="/learn/' + (i + 1) + '" data-go>Next session</a></div>' : '');
    return shell('learn', '', body, { back: '/learn', backLabel: 'Learn' });
  }
  function vEvents() {
    return shell('learn', '', pageH('', 'Live <em>events.</em>') + '<div class="evs">' + EVENTS.map(function (e) {
      return '<article class="ev"><img src="' + e.img + '" alt=""><div class="ev-tx"><span class="ev-d">' + e.d + ' · ' + e.at + '</span><b>' + esc(e.t) + '</b><p>' + esc(e.x) + '</p></div></article>';
    }).join('') + '</div>', { back: '/learn', backLabel: 'Learn' });
  }
  function vLibrary() {
    var rows = [['The Importance of Supplementation', 'Product Power Education', '/img/p/vitapak.webp'], ['Why Synergy', 'Product Power Education', '/img/l/globe.webp'], ['Ingredient Q&A', 'Product Power Education', '/img/p/biome-actives.webp'], ['Vitalift and Energy', 'Product Power Education', '/img/p/e9.webp'], ['Women’s Health', 'Product Power Education', '/img/l/table.webp'], ['History of ProArgi-9+', 'Product Training', '/img/p/proargi-9.webp'], ['Purify — The Elite Health Challenge', 'Product Training', '/img/p/purify-150.webp'], ['Cardiovascular Health', 'Product Usage', '/img/p/proargi-9.webp'], ['Core Nutrition', 'Product Usage', '/img/p/vitapak.webp'], ['Gut Health / Microbiome', 'Product Usage', '/img/p/biome-shake.webp'], ['Immune', 'Product Usage', '/img/p/proargi-9-proguard.webp'], ['Transition Questions and Storyline Training', 'Support document', '/img/l/table.webp']];
    var g = {}, order = [];
    rows.forEach(function (r, n) { r.n = n; if (!g[r[1]]) { g[r[1]] = []; order.push(r[1]); } g[r[1]].push(r); });
    return shell('learn', '', pageH('', 'The <em>library.</em>') + order.map(function (k, n) {
      return '<section class="chapter"' + (n ? '' : ' style="margin-top:0"') + '>' + ch(esc(k), '') + '<div class="list">' + g[k].map(function (r) { return '<button class="li" data-act="play" data-k="learnlib:' + r.n + '" data-video="' + esc(videoId('learnlib:' + r.n)) + '"><span class="pthumb' + (isShot(r[2]) ? ' shot' : '') + '"><img src="' + r[2] + '" alt=""></span><span class="tx"><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></span><span class="pl">' + I.play + '</span></button>'; }).join('') + '</div></section>';
    }).join(''), { back: '/learn', backLabel: 'Learn' });
  }

  /* ---------- views: share ---------- */
  function isShot(src) { return /^\/img\/p\/|;shot=1;/.test(src || ''); }
  function thumbHtml(it, cls, bare) {
    var c = cat(it.c), prodShot = isShot(it.img);
    return '<div class="thumb t-' + it.c + (prodShot ? ' shot' : ' photo') + (cls ? ' ' + cls : '') + '">' + (it.img ? '<img src="' + it.img + '" alt="" loading="lazy">' : I[c.ic]) + (bare ? '' : '<span class="k">' + esc(c.n) + '</span>') + '</div>';
  }
  function libCard(it, pick) {
    var on = D.sel.indexOf(it.id) > -1;
    return '<button class="lib-card" ' + (pick ? 'data-act="pick" aria-pressed="' + on + '"' : 'data-open="' + it.id + '"') + ' data-id="' + it.id + '">' + thumbHtml(it, '', pick) + (pick ? '<span class="ck">' + I.check + '</span>' : '') + '<h3>' + esc(it.t) + '</h3>' + (pick && it.d ? '<p>' + esc(it.d) + '</p>' : '') + '</button>';
  }
  function vShare() {
    var st = D.step, bar = '<div class="steps" aria-hidden="true">' + [0, 1, 2, 3].map(function (i) { return '<i class="' + (i <= st ? 'on' : '') + '"></i>'; }).join('') + '</div>', body;
    var opt = ' <span class="muted" style="font-weight:400">optional</span>';
    if (st === 0) {
      var cnt = D.sel.length;
      body = pageH('', 'What do you want <em>to share?</em>') + bar +
        '<div class="pill-row spy" id="spy" role="group" aria-label="Library sections">' + CATS.map(function (c) { var n = D.sel.filter(function (id) { return item(id).c === c.k; }).length; return '<button class="pill" data-act="tab" data-k="' + c.k + '" aria-pressed="' + (D.tab === c.k) + '">' + c.n + '<i' + (n ? '' : ' hidden') + '>' + n + '</i></button>'; }).join('') + '</div>' +
        CATS.map(function (c) { return '<section class="lib-sec" id="sec-' + c.k + '" data-sec="' + c.k + '"><h2>' + c.n + '</h2><p class="lib-d">' + c.d + '</p><div class="lib">' + LIB.filter(function (it) { return it.c === c.k; }).map(function (it) { return libCard(it, true); }).join('') + '</div></section>'; }).join('') +
        '<div class="foot-bar"><button class="btn" data-act="step" data-k="1"' + (cnt ? '' : ' disabled') + '>' + (cnt ? 'Next · ' + cnt + ' picked' : 'Pick something') + '</button></div>';
    } else if (st === 1) {
      var lab = { sms: 'Phone', whatsapp: 'WhatsApp number', line: 'LINE ID or phone', email: 'Email' }[D.method];
      body = pageH('', 'Who is it <em>for?</em>') + bar +
        '<label class="field"><span>Name</span><input id="f-name" value="' + esc(D.name) + '" placeholder="Their name" autocomplete="off"></label>' +
        '<div class="field"><span>Send by</span><div class="plats">' + DM.map(function (p) { return '<button class="plat" data-act="method" data-k="' + p.k + '" aria-pressed="' + (D.method === p.k) + '"><span class="dot" style="background:' + p.c + '"></span>' + p.n + '</button>'; }).join('') + '</div></div>' +
        '<label class="field"><span>' + lab + '</span><input id="f-contact" value="' + esc(D.contact) + '" placeholder="' + (D.method === 'email' ? 'name@example.com' : D.method === 'line' ? 'LINE ID or phone' : '000 000 0000') + '" inputmode="' + (D.method === 'email' ? 'email' : D.method === 'line' ? 'text' : 'tel') + '" autocomplete="off"></label>' +
        '<div class="form2"><div class="field"><span>Age group</span><div class="plats">' + AUD.map(function (a) { return '<button class="plat" data-act="aud" data-k="' + a.k + '" aria-pressed="' + (D.aud === a.k) + '" title="' + a.d + '">' + a.n + '</button>'; }).join('') + '</div></div>' +
        '<label class="field"><span>Language</span><select id="f-cult">' + CULT.map(function (c) { return '<option value="' + c.k + '"' + (D.cult === c.k ? ' selected' : '') + '>' + c.n + ' · ' + c.l + '</option>'; }).join('') + '</select></label></div>' +
        '<button class="more" data-act="more" aria-expanded="' + !!D.more + '">' + (D.more ? 'Fewer options' : 'More options') + I.chev + '</button>' +
        (D.more ? '<div class="more-b"><div class="field"><span>Also post to' + opt + '</span><div class="plats">' + SOC.map(function (p) { return '<button class="plat" data-act="soc" data-k="' + p.k + '" aria-pressed="' + (D.social.indexOf(p.k) > -1) + '"><span class="dot" style="background:' + p.c + '"></span>' + p.n + '</button>'; }).join('') + '</div></div>' +
        '<label class="field"><span>Your note' + opt + '</span><textarea id="f-msg" placeholder="A short, personal note">' + esc(D.msg) + '</textarea></label>' +
        '<label class="field"><span>Your video' + opt + '</span><input id="f-video" value="' + esc(D.video) + '" placeholder="YouTube link" inputmode="url" autocomplete="off"></label></div>' : '') +
        '<div class="foot-bar"><button class="btn ghost" data-act="step" data-k="0">Back</button><button class="btn" data-act="toPreview">Preview</button></div>';
    } else if (st === 2) {
      var plats = [D.method].concat(D.social); if (plats.indexOf(D.pvTab) < 0) D.pvTab = plats[0];
      body = pageH('', 'See it before <em>they do.</em>') + bar +
        '<div class="pill-row" role="group" aria-label="Platforms">' + plats.map(function (p) { return '<button class="pill" data-act="pv" data-k="' + p + '" aria-pressed="' + (p === D.pvTab) + '">' + PN[p] + '</button>'; }).join('') + '</div>' +
        '<div class="pv"><div id="phone">' + phone(D.pvTab) + '</div><div><label class="field"><span>Message for ' + PN[D.pvTab] + '</span><textarea id="f-cap" rows="7">' + esc(D.cap[D.pvTab]) + '</textarea></label></div></div>' +
        '<div class="foot-bar"><button class="btn ghost" data-act="step" data-k="1">Back</button><button class="btn" data-act="step" data-k="3">Next</button></div>';
    } else {
      var opts = ''; for (var mi = 0; mi < 1440; mi += 15) { var hh = Math.floor(mi / 60); opts += '<option value="' + mi + '"' + (mi === +D.time ? ' selected' : '') + '>' + ((hh % 12) || 12) + ':' + ('0' + mi % 60).slice(-2) + ' ' + (hh < 12 ? 'AM' : 'PM') + '</option>'; }
      body = pageH('', 'When should <em>it go?</em>') + bar +
        '<div class="list">' + [['now', 'Send now'], ['later', 'Schedule it']].map(function (o) { return '<button class="li" data-act="when" data-k="' + o[0] + '" aria-pressed="' + (D.when === o[0]) + '"><span class="num' + (D.when === o[0] ? ' done' : '') + '">' + (D.when === o[0] ? I.check.replace('<svg', '<svg width="18" height="18"') : '') + '</span><span class="tx"><b>' + o[1] + '</b></span></button>'; }).join('') + '</div>' +
        (D.when === 'later' ? '<div class="form2" style="margin-top:1rem"><label class="field"><span>Day</span><input type="date" id="f-date" value="' + esc(D.date) + '"></label><label class="field"><span>Time</span><select id="f-time">' + opts + '</select></label></div>' : '') +
        '<p class="sumline"><b>' + esc(D.name) + '</b> gets ' + D.sel.length + ' item' + (D.sel.length > 1 ? 's' : '') + ' by ' + PN[D.method] + (D.social.length ? ', also posted to ' + D.social.map(function (p) { return PN[p]; }).join(', ') : '') + '.</p>' +
        '<div class="foot-bar"><button class="btn ghost" data-act="step" data-k="2">Back</button><button class="btn" data-act="send">' + (D.when === 'later' ? 'Schedule' : 'Send') + '</button></div>';
    }
    return shell('share', 'Share', body);
  }
  function phone(p) {
    var it = item(D.sel[0]) || LIB[0], c = cat(it.c), cap = esc(D.cap[p] || '').replace(/\n/g, '<br>'), me = esc(ME.name), handle = ME.name.toLowerCase().replace(/\s+/g, ''), to = esc(D.name || 'Contact');
    var th = function (cls) { return thumbHtml(it, cls); };
    var link = '<div class="ph-link">' + th() + '<div class="l"><b>' + me + ' invited you</b><span>' + esc(location.host) + '</span></div></div>', b;
    if (p === 'sms') b = '<div class="ph-top" style="flex-direction:column;gap:2px;background:#f6f6f6;border-bottom:1px solid #e5e5e5"><b>' + to + '</b><small style="font-size:9px;color:#888">Text Message</small></div><div class="ph-chat"><div class="bub" style="background:#34C759;color:#fff">' + cap + '</div>' + link + '</div>';
    else if (p === 'whatsapp') b = '<div class="ph-top" style="background:#075E54;color:#fff"><b>' + to + '</b></div><div class="ph-chat" style="background:#ECE5DD"><div class="bub" style="background:#DCF8C6">' + cap + '<span style="display:block;text-align:right;font-size:8px;color:#667">' + clock() + ' ✓✓</span></div>' + link + '</div>';
    else if (p === 'line') b = '<div class="ph-top" style="border-bottom:1px solid #eee"><b>' + to + '</b></div><div class="ph-chat" style="background:#8CABD9"><div class="bub" style="background:#06C755;color:#fff">' + cap + '</div>' + link + '</div>';
    else if (p === 'email') b = '<div class="ph-top" style="background:#f7f7f7;border-bottom:1px solid #e5e5e5"><b>New Message</b></div><div class="ph-mail"><div class="r"><span>To:</span> ' + esc(D.contact || D.name) + '</div><div class="r"><span>From:</span> ' + me + '</div><div class="r"><span>Subject:</span> ' + me + ' shared something with you</div><div class="body">' + cap + '</div>' + link + '</div>';
    else if (p === 'instagram') b = '<div class="ph-top" style="border-bottom:1px solid #efefef"><b style="font-family:Georgia,serif;font-size:17px">Instagram</b></div><div class="ph-feed"><div class="who"><img src="' + ME.photo + '" alt=""><b>' + handle + '</b></div>' + th('sq') + '<div class="acts">♡💬➤</div><div class="cap"><b>' + handle + '</b> ' + cap + '</div></div>';
    else if (p === 'facebook') b = '<div class="ph-top" style="border-bottom:1px solid #e4e6eb;color:#1877F2"><b style="font-size:18px">facebook</b></div><div class="ph-feed" style="background:#f0f2f5"><div style="background:#fff;padding-bottom:6px"><div class="who"><img src="' + ME.photo + '" alt=""><b>' + me + '</b><small style="margin-left:auto;color:#65676b">Just now</small></div><div class="cap">' + cap + '</div>' + link.replace('class="ph-link"', 'class="ph-link" style="width:100%;border-radius:0;border-left:0;border-right:0"') + '</div></div>';
    else b = '<div class="ph-tt">' + th() + '<div class="side">♥💬↗</div><div class="cap"><b>@' + handle + '</b><br>' + cap + '</div></div>';
    return '<div class="phone" role="img" aria-label="Preview on ' + PN[p] + '"><div class="notch"></div><div class="stat-b"><span>' + clock() + '</span><span>●●● ▮</span></div>' + b + '</div>';
  }
  function sentSheet(s) {
    var link = inviteUrl(s.hash);
    sheet('<div style="text-align:center"><div class="okico">' + I.check + '</div><h2>' + (s.scheduled ? 'Scheduled' : 'Sent') + '</h2><p class="muted" style="margin-top:.4rem">' + esc(s.name) + (s.scheduled ? ' gets it ' + esc(s.scheduled) : ' has it now') + ' on ' + s.platforms.map(function (p) { return PN[p]; }).join(', ') + '.</p><p class="note">Demo app — nothing was actually sent or posted.</p></div>' +
      '<div class="linkbox"><code id="lk">' + esc(link) + '</code><button class="btn sm" data-act="copy">Copy</button></div>' +
      '<div style="display:flex;gap:.6rem"><a class="btn ghost" style="flex:1" href="/i/' + s.hash + '" data-go data-close>See their page</a><a class="btn" style="flex:1" href="/grow" data-go data-close>Track it</a></div>');
  }
  function sheet(html) { closeSheet(); var d = document.createElement('div'); d.className = 'sheet-bg'; d.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + html + '</div>'; d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-close]')) closeSheet(); }); document.body.appendChild(d); }
  function closeSheet() { $$('.sheet-bg').forEach(function (x) { x.remove(); }); }

  /* ---------- training video player (unlisted YouTube, privacy-enhanced embed) ---------- */
  function videoModal(o) {
    var vid = videoId(o.key.replace(/^lesson:/, '')) || (/^[A-Za-z0-9_-]{11}$/.test(o.video || '') ? o.video : '');
    var media = vid
      ? '<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/' + vid + '?rel=0&playsinline=1" title="' + esc(o.title) + '" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>'
      : '<div class="video vp-soon"><div><b>Coming soon</b><span>This video isn\u2019t up yet.</span></div></div>';
    var lessonKey = o.key.indexOf('lesson:') === 0 ? o.key.slice(7) : '', done = lessonKey && S.done[lessonKey];
    var doneBtn = lessonKey ? '<button class="btn sm' + (done ? ' ghost' : '') + '" data-act="lesson-done" data-k="' + lessonKey + '">' + (done ? 'Marked done \u00b7 undo' : 'Mark lesson done') + '</button>' : '';
    sheet('<div class="vp" data-video-state="' + (vid ? 'ready' : 'coming-soon') + '"><span class="eyebrow">' + esc(o.eyebrow || 'Training') + '</span><h2 style="margin:.3rem 0 .2rem">' + esc(o.title) + '</h2>' + media +
      '<div class="vp-actions">' + doneBtn + '<button class="btn sm ghost" data-close>Close</button></div></div>');
    var dlg = $('.sheet-bg .sheet'); if (dlg) { dlg.setAttribute('aria-label', o.title); var c = dlg.querySelector('[data-close]'); c && c.focus(); }
  }
  function playTarget(b) {
    var key = b.getAttribute('data-k') || '', t = b.querySelector('.tx b'), title = t ? t.textContent : 'Video', eyebrow = 'Training';
    if (key.indexOf('lesson:') === 0) { var s = SESSIONS[+key.slice(7).split('.')[0]]; if (s) eyebrow = s.label; }
    else if (key.indexOf('learnlib:') === 0) eyebrow = 'Library';
    videoModal({ key: key, video: b.getAttribute('data-video'), title: title, eyebrow: eyebrow });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('.sheet-bg .vp')) closeSheet(); });

  /* ---------- views: grow ---------- */
  var calSel = 0;
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function calendar() {
    var days = [], now = new Date(); now.setHours(0, 0, 0, 0);
    for (var i = 0; i < 7; i++) days.push(new Date(now.getTime() + i * 864e5));
    var up = S.shares.filter(function (s) { return s.at && s.at >= now.getTime(); }).sort(function (a, b) { return a.at - b.at; });
    function on(d) { var e = d.getTime() + 864e5; return up.filter(function (s) { return s.at >= d.getTime() && s.at < e; }); }
    var DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var cells = days.map(function (d, i) { return '<button class="wk-d' + (on(d).length ? ' has' : '') + '" data-act="cal" data-k="' + i + '" aria-pressed="' + (i === calSel) + '" aria-label="' + DN[d.getDay()] + ' ' + d.getDate() + '"><small>' + (i ? DN[d.getDay()] : 'Today') + '</small><b>' + d.getDate() + '</b><i></i></button>'; }).join('');
    var sd = days[calSel], items = on(sd), label = (calSel ? DN[sd.getDay()] + ', ' : 'Today, ') + MN[sd.getMonth()] + ' ' + sd.getDate();
    return '<section class="chapter">' + ch('Scheduled', '', up.length ? '<span>' + up.length + ' coming up</span>' : '') + '<div class="wk">' + cells + '</div><div class="list wk-l">' +
      (items.length ? items.map(function (s) { return '<a class="li" href="/i/' + s.hash + '" data-go><span class="td-av">' + esc(s.name.charAt(0)) + '</span><span class="tx"><b>' + esc(s.name) + '</b><span>' + esc(s.scheduled) + '</span></span>' + I.chev + '</a>'; }).join('') : '<div class="li"><span class="ic">' + I.cal + '</span><span class="tx"><b>' + label + '</b><span>Nothing scheduled</span></span></div>') +
      '<button class="li wk-add" data-act="calshare" data-k="' + iso(sd) + '"><span class="ic">' + I.share + '</span><span class="tx"><b>Schedule a share for ' + (calSel ? DN[sd.getDay()] + ' ' + sd.getDate() : 'today') + '</b></span>' + I.chev + '</button></div></section>';
  }
  function vGrow() {
    var rows = S.shares.map(function (s) { return { name: s.name, date: s.date, stage: s.stage || 0, hash: s.hash, sched: s.scheduled }; }).concat(SAMPLE_INVITES);
    var open = rows.filter(function (r) { return r.stage >= 1; }).length, joined = rows.filter(function (r) { return r.stage === 3; }).length;
    var body = pageH('', 'Your <em>people.</em>') +
      '<div class="tm-stats"><div><b>' + rows.length + '</b><span>Invited</span></div><div><b>' + open + '</b><span>Opened</span></div><div><b>' + joined + '</b><span>Joined</span></div></div>' +
      '<div class="list tm">' + rows.map(function (r) {
        var ini = r.name.charAt(0);
        return '<div class="li"><span class="td-av">' + esc(ini) + '</span><span class="tx">' + (r.hash ? '<a href="/i/' + r.hash + '" data-go><b>' + esc(r.name) + '</b></a>' : '<b>' + esc(r.name) + '</b>') +
          '<span>' + (r.sched && r.stage === 0 ? 'Scheduled ' + esc(r.sched) : STAGES[r.stage]) + '</span><div class="trk"><i style="width:' + [4, 33, 66, 100][r.stage] + '%"></i></div></span>' +
          '<button class="btn ghost sm" data-act="resend" data-k="' + esc(r.name) + '">Resend</button></div>';
      }).join('') + '</div>' + calendar() +
      '<section class="chapter">' + ch('Next rank', '') + '<a class="rk" href="/grow/levels" data-go><span class="rk-h"><b>' + LEVELS[LVL + 1] + '</b><span>' + (CV_GOAL - CV).toLocaleString() + ' CV to go</span></span><span class="td-rank-bar"><i style="width:' + Math.round(CV / CV_GOAL * 100) + '%"></i></span><span class="rk-f">All 13 levels' + I.chev + '</span></a></section>';
    return shell('grow', 'Team', body);
  }
  function vLevels() {
    return shell('grow', '', pageH('', 'Your path to <em>Presidential.</em>') + '<div class="list lv">' + LEVELS.map(function (l, i) { return '<div class="li' + (i < LVL ? ' past' : i === LVL ? ' here' : '') + '"><span class="num' + (i <= LVL ? ' done' : '') + '">' + (i < LVL ? I.check.replace('<svg', '<svg width="18" height="18"') : i === 0 ? 'T' : i) + '</span><span class="tx"><b>' + l + '</b><span>' + LEVEL_REQ[i] + '</span></span>' + (i === LVL ? '<span class="tag">You</span>' : '') + '</div>'; }).join('') + '</div>', { back: '/grow', backLabel: 'Team' });
  }

  /* ---------- views: shop ---------- */
  var shopTab = 'all';
  function prodRow(p, guest) {
    var im = '<span class="pc-img' + (p.life ? ' life' : '') + '"><img src="' + p.img + '" alt="" loading="lazy">' + (p.pri ? '<span class="tag">Popular</span>' : '') + '</span><b>' + esc(p.n) + '</b><span class="pc-d">' + esc(p.d) + '</span><span class="pc-p">' + money(p.p) + '</span>';
    return '<div class="pc">' + (guest ? '<span class="pc-l">' + im + '</span>' : '<a class="pc-l" href="/shop/p/' + p.id + '" data-go>' + im + '</a>') + '<button class="pc-add" data-act="add" data-k="' + p.id + '" aria-label="Add ' + esc(p.n) + ' to cart">' + I.plus + '</button></div>';
  }
  function vProduct(id) {
    var p = prod(id); if (!p) return vShop();
    var others = PRODUCTS.filter(function (x) { return x.id !== p.id && x.c === p.c; }).slice(0, 4);
    var body = '<div class="pd"><div class="pd-img' + (p.life ? ' life' : '') + '"><img src="' + p.img + '" alt=""></div><div class="pd-tx"><span class="eyebrow">' + (p.c === 'pack' ? 'Package' : 'Synergy product') + '</span><h1>' + esc(p.n) + '</h1><div class="pd-p">' + money(p.p) + '</div>' +
      '<p class="lede" style="margin:.8rem 0 0">' + esc(p.d) + ' Add it to any order or to your monthly autoship.' + '</p>' +
      '<div class="pd-act"><button class="btn" data-act="add" data-k="' + p.id + '">Add to cart</button><a class="btn ghost" href="/share" data-go>Share it</a></div></div></div>' +
      '<section class="chapter">' + ch('Good to know', '') + '<div class="list"><div class="li"><span class="ic">' + I.shop + '</span><span class="tx"><b>Free shipping over $150</b><span>$9.95 under that</span></span></div><div class="li"><span class="ic">' + I.cal + '</span><span class="tx"><b>Add it to Autoship</b><span>Tick the box at checkout</span></span></div><div class="li"><span class="ic">' + I.info + '</span><span class="tx"><b>Full product details</b><span>Ingredients and directions come from the live store</span></span></div></div></section>' +
      (others.length ? '<section class="chapter">' + ch('You might also like', '') + '<div class="pg">' + others.map(function (x) { return prodRow(x); }).join('') + '</div></section>' : '');
    return shell('shop', '', body, { back: '/shop', backLabel: 'Shop', cart: true });
  }
  function vShop() {
    var list = PRODUCTS.filter(function (p) { return shopTab === 'all' || p.c === shopTab; });
    var body = pageH('', 'Feel your <em>best.</em>') +
      '<div class="pill-row">' + [['all', 'All'], ['pack', 'Packages'], ['prod', 'Products']].map(function (t) { return '<button class="pill" data-act="stab" data-k="' + t[0] + '" aria-pressed="' + (shopTab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      '<div class="pg">' + list.map(function (p) { return prodRow(p); }).join('') + '</div>' +
      '<section class="chapter">' + ch('Your orders', '') + '<div class="list"><a class="li" href="/shop/orders" data-go><span class="ic">' + I.doc + '</span><span class="tx"><b>Order history</b></span>' + I.chev + '</a><a class="li" href="/shop/autoship" data-go><span class="ic">' + I.cal + '</span><span class="tx"><b>Autoship</b></span>' + I.chev + '</a></div></section>';
    return shell('shop', 'Shop', body, { cart: true });
  }
  function vCart(pub) {
    var lines = cartLines(), t = totals(lines);
    var body = pageH('', 'Your <em>cart.</em>') + (lines.length ?
      '<div class="card">' + lines.map(function (l) { var pp = prod(l.id); return '<div class="prod"><span class="pthumb' + (pp.life ? '' : ' shot') + '"><img src="' + pp.img + '" alt=""></span><span class="tx" style="flex:1;min-width:0"><b style="display:block">' + esc(l.n) + '</b><span class="muted" style="font-size:.82rem">' + money(l.p) + ' each</span><br><button class="link" style="font-size:.8rem" data-act="rm" data-k="' + l.id + '">Remove</button></span><span style="text-align:right"><span class="qty"><button data-act="qty" data-k="' + l.id + '" data-d="-1" aria-label="One less">−</button><span>' + l.q + '</span><button data-act="qty" data-k="' + l.id + '" data-d="1" aria-label="One more">+</button></span><b style="display:block;margin-top:.3rem">' + money(l.p * l.q) + '</b></span></div>'; }).join('') + '</div>' +
      '<div class="card pad" style="margin-top:1rem">' + sumHtml(t) + '</div><div class="foot-bar"><a class="btn" href="' + (pub ? '/i/' + pub + '/checkout' : '/checkout') + '" data-go>Checkout</a></div>'
      : '<div class="card empty">' + I.cart + '<p>Your cart is empty.</p><a class="btn sm" style="margin-top:1rem" href="' + (pub ? '/i/' + pub + '/store' : '/shop') + '" data-go>Start shopping</a></div>');
    return pub ? pubShell(body, { back: '/i/' + pub + '/store', cart: pub }) : shell('shop', '', body, { back: '/shop', backLabel: 'Shop' });
  }
  function payForm(kind, sum, btn, autoOn) {
    function f(id, l, ph, cls, im, ac) { return '<label class="field ' + (cls || '') + '"><span>' + l + '</span><input id="p-' + id + '" placeholder="' + ph + '"' + (im ? ' inputmode="' + im + '"' : '') + ' autocomplete="' + (ac || 'off') + '"><span class="err-t">Required</span></label>'; }
    return '<section class="chapter" style="margin-top:0">' + ch('01', 'Ship to') + '<div class="form2" style="margin-top:.8rem">' + f('fn', 'First name', 'First name') + f('ln', 'Last name', 'Last name') + f('addr', 'Address', 'Street address', 'full') + f('city', 'City', 'City') +
      '<label class="field"><span>State</span><select id="p-st"><option value="">Select</option>' + ['AZ', 'CA', 'CO', 'FL', 'ID', 'NV', 'NY', 'TX', 'UT', 'WA'].map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select><span class="err-t">Required</span></label>' +
      f('zip', 'ZIP', 'ZIP', '', 'numeric') + f('ph', 'Phone', '000 000 0000', '', 'tel') + f('em', 'Email', 'name@example.com', '', 'email') + '</div></section>' +
      '<section class="chapter">' + ch('02', 'Pay with card') + '<div class="cc" style="margin-top:.8rem"><div class="cc-h"><span>Credit or debit card</span><span>' + I.lock.replace('<svg', '<svg width="13" height="13" style="display:inline;vertical-align:-2px"') + ' Secure</span></div>' +
      f('cn', 'Name on card', 'Name on card') + f('cc', 'Card number', '0000 0000 0000 0000', '', 'numeric') + '<div class="form2">' + f('exp', 'Expires', 'MM/YY', '', 'numeric') + f('cvv', 'CVV', '123', '', 'numeric') + '</div></div>' +
      '<p class="note">Demo app — no card is charged and nothing you type here is saved. <button class="link" style="font-size:.78rem" data-act="sample">Use sample info</button></p>' +
      '<label class="check"><input type="checkbox" id="p-auto"' + (autoOn ? ' checked' : '') + '><span><b>Autoship</b> — repeat this order every month. Change or cancel anytime.</span></label></section>' +
      '<section class="chapter">' + ch('03', 'Review') + '<div class="card pad" style="margin-top:.8rem">' + sum + '</div></section>' +
      '<div class="foot-bar"><button class="btn" data-act="place" data-k="' + kind + '">' + btn + '</button></div>';
  }
  function vCheckout(pub) {
    var lines = cartLines(); if (!lines.length) { go(pub ? '/i/' + pub + '/cart' : '/cart', true); return ''; }
    var sum = lines.map(function (l) { return '<div style="display:flex;justify-content:space-between;font-size:.9rem;padding:.2rem 0"><span>' + esc(l.n) + ' × ' + l.q + '</span><span>' + money(l.p * l.q) + '</span></div>'; }).join('') + sumHtml(totals(lines));
    var body = pageH('', 'Checkout') + payForm(pub ? 'gcart' : 'cart', sum, 'Place order');
    return pub ? pubShell(body, { back: '/i/' + pub + '/cart' }) : shell('shop', '', body, { back: '/cart', backLabel: 'Cart' });
  }
  function vThanks(no, pub) {
    var o = S.orders.filter(function (x) { return x.no === no; })[0];
    var body = '<div class="card done-card"><div class="okico">' + I.check + '</div><h1>Thank you!</h1><p class="muted">Your order is placed.</p><div class="badge">Order ' + esc(no) + '</div>' + (o ? '<p>Total ' + money(o.total) + (o.auto ? ' · Autoship on' : '') + '</p>' : '') + '<p class="note">Demo app — no card was charged.</p><a class="btn" style="margin-top:1.4rem" href="' + (pub ? '/i/' + pub + '/store' : '/shop') + '" data-go>Keep shopping</a></div>';
    return pub ? pubShell(body, {}) : shell('shop', 'Shop', body);
  }
  function vOrders() {
    var real = S.orders.filter(function (o) { return !o.enroll; }).map(function (o) { return [o.no, new Date(o.ts).toLocaleDateString('en-US'), o.total]; });
    var hist = [['••••', '07/12/2025', 264.20], ['••••', '05/07/2025', 257.71], ['••••', '03/07/2025', 189.00], ['••••', '02/15/2025', 142.50], ['••••', '01/07/2025', 210.00]];
    return shell('shop', '', pageH('', 'Order <em>history.</em>') + '<div class="list">' + real.concat(hist).map(function (o) { return '<div class="li"><span class="ic">' + I.doc + '</span><span class="tx"><b>' + money(o[2]) + '</b><span>' + o[1] + ' · Order ' + o[0] + '</span></span><span class="tag ok">Success</span></div>'; }).join('') + '</div>', { back: '/shop', backLabel: 'Shop' });
  }
  function vAutoship() {
    return shell('shop', '', pageH('', 'Your monthly <em>order.</em>') + '<div class="card"><div class="prod"><span class="pi">' + I.shop + '</span><span class="tx" style="flex:1"><b style="display:block">e9 — 6 Pack</b><span class="muted" style="font-size:.82rem">150 CV · 1 qty</span></span><b>$200.00</b></div><div class="prod"><span class="pi">' + I.shop + '</span><span class="tx" style="flex:1"><b style="display:block">Metabolic LDL</b><span class="muted" style="font-size:.82rem">25 CV · 2 qty</span></span><b>$39.00</b></div></div>', { back: '/shop', backLabel: 'Shop' });
  }

  /* ---------- Prism, built in (Settings > Prism: With) ---------- */
  var PRISM_URL = /^(127\.0\.0\.1|localhost)$/.test(location.hostname) ? 'http://127.0.0.1:8773' : 'https://prism-craft-git-prism-site-sharp-s-projects.vercel.app';
  function vPrism() {
    return shell('share', 'Prism', '<div class="pz-spacer"></div>');
  }
  /* Prism lives in one frame that stays loaded while you move between tabs, so nothing you are making is lost. */
  function prismHost(show) {
    var h = document.getElementById('pz-host');
    if (!S.prism) { if (h) h.remove(); return; }
    if (!h && show) {
      h = document.createElement('div'); h.id = 'pz-host'; h.className = 'pz-host';
      h.innerHTML = '<div class="pz-wait"><span class="pz-spin"></span><b>Opening Prism</b><span>Your library, ready to share.</span></div><iframe class="pz-frame" title="Legacy Prism" src="' + PRISM_URL + '/?embed=1" allow="autoplay; clipboard-write; fullscreen; web-share"></iframe>';
      document.body.appendChild(h);
    }
    if (h) h.hidden = !show;
  }
  window.addEventListener('message', function (e) {
    var d = e.data; if (!d || d.src !== 'prism') return;
    if ('sheet' in d || 'busy' in d) root.classList.toggle('pz-cover', !!(d.sheet || d.busy));
    if (d.path) { var w = $('.pz-wait'); if (w) w.remove(); }
  });

  /* ---------- views: me + admin ---------- */
  function vMe() {
    var body = '<div class="card pad" style="display:flex;align-items:center;gap:1rem;margin-top:.6rem"><img class="avatar" style="width:64px;height:64px" src="' + ME.photo + '" alt=""><div><h2 style="font-size:1.3rem">' + ME.name + '</h2><p class="muted mm-block" style="font-size:.88rem">' + ME.email + '</p></div></div>' +
      '<section class="chapter">' + ch('01', 'Plan') + '<a class="list" href="/me/plan" data-go style="display:block"><div class="li"><span class="ic">' + I.money + '</span><span class="tx"><b>Full Access</b><span>$39.99 a month</span></span>' + I.chev + '</div></a></section>' +
      '<section class="chapter">' + ch('02', 'Settings') + '<div class="list">' +
      '<button class="li" data-act="text"><span class="ic">A</span><span class="tx"><b>Larger text</b></span><span class="tag' + (root.classList.contains('text-lg') ? ' ok' : ' grey') + '">' + (root.classList.contains('text-lg') ? 'On' : 'Off') + '</span></button>' +
      '<a class="li" href="/notifications" data-go><span class="ic">' + I.bell + '</span><span class="tx"><b>Notifications</b></span>' + I.chev + '</a>' +
      '<div class="li"><span class="ic">' + I.gear + '</span><span class="tx"><b>Language</b><span>English</span></span></div>' +
      '<div class="li"><span class="ic">' + I.lock + '</span><span class="tx"><b>Password</b><span>Change on the live app</span></span></div></div></section>' +
      '<section class="chapter">' + ch('03', 'View as') + '<div class="seg" style="background:var(--tint)" role="group" aria-label="View as"><button data-act="mode" data-k="dist" aria-pressed="' + (S.mode === 'dist') + '" style="' + (S.mode === 'dist' ? 'background:#fff;color:var(--navy)' : 'color:var(--muted)') + '">Distributor</button><button data-act="mode" data-k="admin" aria-pressed="' + (S.mode === 'admin') + '" style="' + (S.mode === 'admin' ? 'background:#fff;color:var(--navy)' : 'color:var(--muted)') + '">Admin</button></div></section>' +
      '<section class="chapter">' + ch('04', 'Prism') + '<div class="seg" style="background:var(--tint)" role="group" aria-label="Prism"><button data-act="prism" data-k="off" aria-pressed="' + !S.prism + '" style="' + (!S.prism ? 'background:#fff;color:var(--navy)' : 'color:var(--muted)') + '">Without Prism</button><button data-act="prism" data-k="on" aria-pressed="' + !!S.prism + '" style="' + (S.prism ? 'background:#fff;color:var(--navy)' : 'color:var(--muted)') + '">With Prism</button></div><p class="note" style="margin-top:.6rem">' + (S.prism ? 'Prism is part of the app. Share opens Prism: pick anything from the library and it makes the posts, clips and messages for you.' : 'The app without Prism. Turn it on to try the full app with Prism built in.') + '</p></section>' +
      '<div style="margin-top:2rem"><button class="btn ghost block" data-act="logout">Log out</button></div><p class="note" style="text-align:center;margin-top:1rem">Legacy Ntw®k</p>';
    return shell(S.mode === 'admin' ? 'me' : '', 'Me', body);
  }
  function vPlan() {
    return shell('', '', pageH('', 'Choose your <em>plan.</em>') + PLANS.map(function (p, i) { return '<button class="pack" aria-pressed="' + (i === 1) + '" data-act="plan"><span class="rd"></span><h3>' + p.n + '</h3><div class="pp">' + (p.p ? money(p.p) + '<small style="font-size:.8rem;color:var(--muted);font-weight:600"> / month</small>' : 'Free') + '</div><p>' + p.d + '</p></button>'; }).join('') + '<p class="note">Plan changes are made on the live app.</p>', { back: '/me', backLabel: 'Me' });
  }
  function vNotifs() {
    S.seen.notifs = 1; save();
    var items = [['Welcome to Legacy Network V11', 'Start with Welcome & Overview. It takes about 8 minutes.'], ['Product Power Call coming up', EVENTS[0].d + ' at ' + EVENTS[0].at + '.']];
    S.shares.slice(0, 5).forEach(function (s) { if ((s.stage || 0) > 0) items.unshift([s.name + ': ' + STAGES[s.stage], 'From your share on ' + s.date + '.']); });
    return shell('', '', pageH('', 'Notifications') + '<div class="list">' + items.map(function (n) { return '<div class="li"><span class="ic">' + I.bell + '</span><span class="tx"><b>' + esc(n[0]) + '</b><span>' + esc(n[1]) + '</span></span></div>'; }).join('') + '</div>', { back: '/learn', backLabel: 'Home' });
  }
  function vCampaigns() {
    return shell('campaigns', 'Campaigns', pageH('Admin', 'Email <em>campaigns.</em>') + '<div class="pill-row"><a class="pill" href="/admin/campaigns" data-go aria-pressed="true">Email</a><a class="pill" href="/admin/sms" data-go aria-pressed="false">SMS</a></div>' +
      '<a class="list" href="/admin/campaigns/ehc" data-go style="display:block"><div class="li"><span class="ic">' + I.mail + '</span><span class="tx"><b>Elite Health Challenge</b><span>A guided email for every step of the 21–30 day kit.</span><span>11 scheduled · 2 drafts</span></span>' + I.chev + '</div></a>');
  }
  function vEhc() {
    var acts = [['Send preview', 'Demo: preview not sent.'], ['Send manual email', 'Demo: no email was sent.'], ['Email blast', 'Demo: no blast was sent.'], ['Edit', 'Demo: editing is off in this version.']];
    return shell('campaigns', '', pageH('Campaign', 'Elite Health <em>Challenge.</em>', 'A 21–30 day kit of nutrition for the microbiome, with a guided email each step of the way.') +
      '<div class="plats" style="margin-bottom:1.2rem">' + acts.map(function (a, i) { return '<button class="btn sm' + (i ? ' ghost' : '') + '" data-act="demo" data-k="' + esc(a[1]) + '">' + a[0] + '</button>'; }).join('') + '</div>' +
      '<div class="list">' + EHC.map(function (t, i) { return '<button class="li" data-act="mail" data-k="' + i + '"><span class="num">' + EHC_DAY[i] + '</span><span class="tx"><b>' + esc(t) + '</b><span>Day ' + EHC_DAY[i] + ' after signup</span></span><span class="tag">Scheduled</span>' + I.chev + '</button>'; }).join('') + '</div>' +
      '<section class="chapter">' + ch('Drafts', 'Not scheduled yet') + '<div class="list">' + ['Draft 1', 'Draft 2'].map(function (t) { return '<button class="li" data-act="mail" data-k="d' + t.slice(-1) + '"><span class="num">—</span><span class="tx"><b>' + t + '</b><span>Not scheduled yet</span></span><span class="tag grey">Draft</span>' + I.chev + '</button>'; }).join('') + '</div></section>', { back: '/admin/campaigns', backLabel: 'Campaigns' });
  }
  function vSms() {
    return shell('campaigns', 'Campaigns', pageH('Admin', 'SMS <em>campaigns.</em>') + '<div class="pill-row"><a class="pill" href="/admin/campaigns" data-go aria-pressed="false">Email</a><a class="pill" href="/admin/sms" data-go aria-pressed="true">SMS</a></div><div class="card empty">' + I.sms + '<p><b style="color:var(--ink)">No SMS campaigns yet</b><br>SMS campaigns you create will show up here.</p></div>');
  }

  /* ---------- public pages (no login) ---------- */
  function pubShell(body, o) {
    o = o || {}; var n = cartCount();
    return '<div class="pub"><header class="pub-top">' + (o.back ? '<a class="ico-btn" href="' + o.back + '" data-go aria-label="Back">' + I.back + '</a>' : '') + '<a class="pub-home" href="/" aria-label="Legacy Network home"><img src="/img/logo.png" alt="Legacy Network"></a><span class="sp"></span>' +
      (o.cart ? '<a class="ico-btn" href="/i/' + o.cart + '/cart" data-go aria-label="Cart, ' + n + ' items">' + I.cart + (n ? '<b>' + n + '</b>' : '') + '</a>' : '') + '</header>' + (o.raw ? body : '<main>' + body + '</main>') + '</div>';
  }
  function demoShare(h) { return { hash: h, demo: true, name: '', items: [501, 512, 515], message: '', video: '' }; }
  function vInvite(h) {
    var s = shareByHash(h) || demoShare(h); advance(h, 1);
    var vid = ytId(s.video);
    var body = '<div class="pub-hero photo-hero" style="background-image:linear-gradient(160deg,rgba(63,130,221,.82),rgba(31,79,153,.92)),url(/img/l/sunset.webp)"><div class="who"><img src="' + ME.photo + '" alt=""><div><h1>' + esc(ME.name) + ' invited you</h1><p>' + (s.demo ? 'to take a look at Legacy Network.' : 'Hi ' + esc(s.name.split(' ')[0]) + ', here’s what I wanted to share with you.') + '</p></div></div></div>' +
      '<main>' + (vid ? '<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/' + vid + '?rel=0" title="Personal video" allow="encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>' : '') +
      (s.message ? '<div class="msg" id="msg"></div>' : '') +
      '<section class="chapter">' + ch('01', 'Shared with you') + '<div class="lib" style="margin-top:.8rem">' + s.items.map(function (id) { var it = item(id); return it ? libCard(it, false) : ''; }).join('') + '</div></section>' +
      '<section class="chapter">' + ch('02', 'Ready when you are') + '<div style="display:grid;gap:.7rem;margin-top:.8rem"><a class="btn" href="/i/' + h + '/join" data-go>Become a member</a><a class="btn ghost" href="/i/' + h + '/store" data-go>Visit the store</a></div></section>' +
      '<p class="note" style="text-align:center;margin-top:2rem">Shared by ' + esc(ME.name) + ' · Legacy Network</p></main>';
    setTimeout(function () { var m = $('#msg'); if (m) m.textContent = s.message; }, 0);
    return pubShell(body, { raw: true });
  }
  function funnelDoc(it) {
    var c = cat(it.c), t = esc(it.t);
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font-family:-apple-system,"Open Sans",Arial,sans-serif;color:#0f1b2d}.h{background:linear-gradient(160deg,#3f82dd,#3171CC 40%,#1f4f99);color:#fff;padding:64px 22px 56px;text-align:center}.h small{letter-spacing:.12em;text-transform:uppercase;font-size:11px;font-weight:700;opacity:.85}.h h1{font-size:34px;margin:10px 0 8px;letter-spacing:-.03em}.h p{max-width:520px;margin:0 auto;opacity:.9;line-height:1.5}.s{max-width:720px;margin:0 auto;padding:34px 22px}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px}.b{background:#f4f8fe;border-radius:16px;padding:18px}.b b{display:block;margin-bottom:6px}.b span{font-size:13px;color:#4f5f78}.ph{border:2px dashed #c9d6e8;border-radius:16px;padding:26px;text-align:center;color:#4f5f78;font-size:13px;margin-top:18px}</style></head><body><div class="h"><small>' + esc(c.n) + '</small><h1>' + t + '</h1><p>A short guided presentation about ' + t + '.</p>' + (it.img ? '<img src="' + it.img + '" alt="" style="display:block;max-width:420px;width:80%;margin:26px auto 0;border-radius:18px;background:#fff">' : '') + '</div><div class="s"><div class="g"><div class="b"><b>Step 1</b><span>Watch the overview</span></div><div class="b"><b>Step 2</b><span>See how it works</span></div><div class="b"><b>Step 3</b><span>Take the next step</span></div></div><div class="ph">Funnel content placeholder — demo</div></div></body></html>';
  }
  function vFunnel(h, id) {
    var it = item(id) || LIB[0]; advance(h, 2);
    setTimeout(function () { var f = document.createElement('iframe'); f.className = 'funnel'; f.title = it.t; f.setAttribute('sandbox', ''); f.srcdoc = funnelDoc(it); var w = $('#fwrap'); if (w) w.appendChild(f); }, 0);
    return pubShell('<div id="fwrap"></div>', { back: '/i/' + h, raw: true });
  }
  function vGStore(h) {
    advance(h, 3);
    return pubShell(pageH('Shopping with ' + esc(ME.first), 'Feel your <em>best.</em>') + '<div class="pg">' + PRODUCTS.map(function (p) { return prodRow(p, true); }).join('') + '</div>', { back: '/i/' + h, cart: h });
  }
  var ACT = [{ id: 'starter', n: 'Starter Pack', p: 49.95, d: 'Distributor kit, back office and training to get started.' }, { id: 'essentials', n: 'Essentials Pack', p: 299.95, d: 'Starter kit plus core products to use and share.', tag: 'Popular' }, { id: 'ehc', n: 'Elite Health Challenge Pack', p: 399.95, d: 'Starter kit plus the complete Elite Health Challenge kit.', tag: 'Best value' }];
  var AUTO = [{ id: 'ehc-auto', n: 'Elite Health Monthly', p: 129.95, d: 'Microbiome and nutrition products, every month.' }, { id: 'core-auto', n: 'Core Nutrition Monthly', p: 89.95, d: 'Core nutrition essentials, every month.' }, { id: 'none', n: 'No autoship for now', p: 0, d: 'Add one later from Settings.' }];
  function pk(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function bdLines(b) { var a = pk(ACT, b.act), u = pk(AUTO, b.auto), l = []; if (a) l.push({ n: a.n, p: a.p, q: 1 }); if (u && u.p) l.push({ n: u.n + ' (first month)', p: u.p, q: 1 }); return l; }
  function vJoin(h) {
    var b = S.bd[h] = S.bd[h] || { step: 0 }, st = b.step || 0, bar = '<div class="steps" aria-hidden="true">' + [0, 1, 2, 3, 4].map(function (i) { return '<i class="' + (i <= st ? 'on' : '') + '"></i>'; }).join('') + '</div>', body;
    if (st === 0) {
      var i = b.info || {};
      body = pageH('Become a member', 'Let’s get you <em>started.</em>', 'Invited by ' + esc(ME.name) + '.') + bar + '<div class="form2">' +
        [['fn', 'First name'], ['ln', 'Last name'], ['em', 'Email', 'email'], ['ph', 'Phone', 'tel']].map(function (x) { return '<label class="field"><span>' + x[1] + '</span><input id="b-' + x[0] + '" value="' + esc(i[x[0]] || '') + '"' + (x[2] ? ' inputmode="' + x[2] + '"' : '') + ' placeholder="' + x[1] + '"><span class="err-t">Required</span></label>'; }).join('') +
        '</div><div class="foot-bar" style="bottom:16px"><button class="btn" data-act="bd-info">Continue</button></div>';
    } else if (st === 1 || st === 2) {
      var list = st === 1 ? ACT : AUTO, key = st === 1 ? 'act' : 'auto';
      body = pageH('Become a member', st === 1 ? 'Pick your <em>starter pack.</em>' : 'Want it <em>every month?</em>') + bar + list.map(function (x) { return '<button class="pack" data-act="bd-pick" data-k="' + key + ':' + x.id + '" aria-pressed="' + (b[key] === x.id) + '"><span class="rd"></span>' + (x.tag ? '<span class="tag gold">' + x.tag + '</span>' : '') + '<h3 style="margin-top:.3rem">' + x.n + '</h3><div class="pp">' + (x.p ? money(x.p) + (key === 'auto' ? '<small style="font-size:.8rem;color:var(--muted);font-weight:600"> / month</small>' : '') : '—') + '</div><p>' + x.d + '</p></button>'; }).join('') +
        '<div class="foot-bar" style="bottom:16px"><button class="btn ghost" data-act="bd-step" data-k="' + (st - 1) + '">Back</button><button class="btn" data-act="bd-step" data-k="' + (st + 1) + '"' + (b[key] ? '' : ' disabled') + '>Continue</button></div>';
    } else if (st === 3) {
      body = pageH('Become a member', 'Almost <em>there.</em>') + bar + payForm('join', bdLines(b).map(function (l) { return '<div style="display:flex;justify-content:space-between;font-size:.9rem;padding:.2rem 0"><span>' + esc(l.n) + '</span><span>' + money(l.p) + '</span></div>'; }).join('') + sumHtml(totals(bdLines(b))), 'Complete enrollment', b.auto && b.auto !== 'none');
      body = body.replace('<div class="foot-bar">', '<div class="foot-bar" style="bottom:16px"><button class="btn ghost" data-act="bd-step" data-k="2">Back</button>');
    } else {
      body = '<div class="card done-card"><div class="okico">' + I.check + '</div><h1>You’re now a distributor!</h1><p class="muted">Welcome to Legacy Network, ' + esc((b.info || {}).fn || '') + '.</p><div class="badge">Member ID ' + esc(b.mid || '') + '</div><p class="note">Demo app — no account was created and no card was charged.</p><a class="btn" style="margin-top:1.4rem" href="/login" data-go>Go to login</a></div>';
    }
    return pubShell(body, { back: st === 0 ? '/i/' + h : '' });
  }

  /* ---------- router ---------- */
  /* Pages change inside one standing frame: the bars stay, the lens slides, only the page glides in. */
  var lastP = null;
  function mount(html, p) {
    var cur = app.firstElementChild, kind = '';
    if (lastP !== null && lastP !== p) { var da = lastP.split('/').length, db = p.split('/').length; kind = db > da ? 'in-fwd' : db < da ? 'in-back' : 'in-tab'; }
    if (cur && cur.classList.contains('shell') && html.lastIndexOf('<div class="shell"', 0) === 0) {
      var t = document.createElement('div'); t.innerHTML = html; var n = t.firstElementChild;
      cur.replaceChild($('.top', n), $('.top', cur));
      cur.replaceChild($('main', n), $('main', cur));
      var nt = $('.tabs', n), ot = $('.tabs', cur);
      if (nt.getAttribute('data-set') !== ot.getAttribute('data-set')) cur.replaceChild(nt, ot);
      else {
        var na = $$('a', nt), oa = $$('a', ot), ni = nt.getAttribute('data-i'), moved = +ni > -1 && ni !== ot.getAttribute('data-i');
        oa.forEach(function (x, i) { if (na[i].hasAttribute('aria-current')) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
        ot.setAttribute('data-i', ni);
        if (+ni < 0) ot.setAttribute('data-none', ''); else { ot.removeAttribute('data-none'); ot.style.setProperty('--i', ni); }
        if (moved) { var l = $('.lens', ot); l.classList.remove('mv'); void l.offsetWidth; l.classList.add('mv'); }
      }
    } else app.innerHTML = html;
    var mn = $('main', app); if (mn && kind) mn.classList.add(kind);
    lastP = p;
  }
  var PUB = /^\/i\/([A-Za-z0-9]{4,40})(?:\/(store|cart|checkout|join|thanks\/[A-Za-z0-9-]+|view\/\d+))?$/;
  function render() {
    var p = path(), html = '', m;
    if (p === '/') { if (window.__LNV11_APP) return go(authed() ? '/learn' : '/login', true); location.replace('/'); return; }
    if ((m = p.match(PUB))) {
      document.title = 'Legacy Network';
      var h = m[1], sub = m[2] || '';
      if (!sub) html = vInvite(h);
      else if (sub === 'store') html = vGStore(h);
      else if (sub === 'cart') html = vCart(h);
      else if (sub === 'checkout') html = vCheckout(h);
      else if (sub === 'join') html = vJoin(h);
      else if (sub.indexOf('thanks/') === 0) html = vThanks(sub.slice(7), h);
      else if (sub.indexOf('view/') === 0) html = vFunnel(h, sub.slice(5));
      if (html) mount(html, p); return;
    }
    if (p === '/login') { if (authed()) return go('/learn', true); app.innerHTML = vLogin(); lastP = p; gateIntro(); return; }
    if (!authed()) return go('/login', true);
    var R = [[/^\/today$/, vToday], [/^\/learn$/, vLearn], [/^\/learn\/(\d+)$/, function (m) { return vSession(+m[1]); }], [/^\/learn\/events$/, vEvents], [/^\/learn\/library$/, vLibrary],
      [/^\/share$/, function () { return S.prism ? vPrism() : vShare(); }], [/^\/grow$/, vGrow], [/^\/grow\/levels$/, vLevels], [/^\/shop$/, vShop], [/^\/shop\/p\/(\d+)$/, function (m) { return vProduct(+m[1]); }], [/^\/cart$/, function () { return vCart(); }], [/^\/checkout$/, function () { return vCheckout(); }],
      [/^\/thanks\/([A-Za-z0-9-]+)$/, function (m) { return vThanks(m[1]); }], [/^\/shop\/orders$/, vOrders], [/^\/shop\/autoship$/, vAutoship], [/^\/me$/, vMe], [/^\/me\/plan$/, vPlan], [/^\/notifications$/, vNotifs],
      [/^\/admin\/campaigns$/, vCampaigns], [/^\/admin\/campaigns\/ehc$/, vEhc], [/^\/admin\/sms$/, vSms]];
    for (var i = 0; i < R.length; i++) { m = p.match(R[i][0]); if (m) { html = R[i][1](m); break; } }
    if (!html) return go('/learn', true);
    root.classList.toggle('pz-page', !!S.prism && p === '/share'); if (p !== '/share') root.classList.remove('pz-cover');
    mount(html, p);
    prismHost(!!S.prism && p === '/share');
    var titles = { '/today': 'Today', '/learn': 'Learn', '/share': S.prism ? 'Prism' : 'Share', '/grow': 'Team', '/shop': 'Shop', '/me': 'Me' };
    document.title = (titles[p] ? titles[p] + ' · ' : '') + 'Legacy Network';
  }

  /* ---------- payment ---------- */
  function luhn(n) { var s = 0, a = false; for (var i = n.length - 1; i >= 0; i--) { var d = +n[i]; if (a) { d *= 2; if (d > 9) d -= 9; } s += d; a = !a; } return s % 10 === 0; }
  function validPay() {
    var ok = true;
    function mark(id, bad, t) { var f = $('#p-' + id).closest('.field'); f.classList.toggle('err', !!bad); if (t) f.querySelector('.err-t').textContent = t; if (bad) ok = false; }
    ['fn', 'ln', 'addr', 'city', 'st', 'cn'].forEach(function (id) { mark(id, !$('#p-' + id).value.trim(), 'Required'); });
    mark('zip', !/^\d{5}(-\d{4})?$/.test($('#p-zip').value.trim()), '5-digit ZIP');
    mark('ph', $('#p-ph').value.replace(/\D/g, '').length < 10, '10-digit phone');
    mark('em', !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('#p-em').value.trim()), 'Valid email');
    var cc = $('#p-cc').value.replace(/\D/g, ''); mark('cc', cc.length < 13 || !luhn(cc), 'Valid card number');
    var ex = $('#p-exp').value.match(/^(\d{2})\/(\d{2})$/), bad = true; if (ex) { var mo = +ex[1], yr = 2000 + +ex[2], n = new Date(); bad = mo < 1 || mo > 12 || yr < n.getFullYear() || (yr === n.getFullYear() && mo < n.getMonth() + 1); } mark('exp', bad, 'Future MM/YY');
    mark('cvv', !/^\d{3,4}$/.test($('#p-cvv').value), '3 or 4 digits');
    if (!ok) { var f = $('.field.err input, .field.err select'); f && f.focus(); toast('Please fix the highlighted fields.'); }
    return ok;
  }
  function orderNo() { return 'LN' + Math.floor(100000 + Math.random() * 900000); }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-go]');
    if (a && !e.metaKey && !e.ctrlKey) { e.preventDefault(); if (a.hasAttribute('data-close')) closeSheet(); go(a.getAttribute('href')); return; }
    var o = e.target.closest('[data-open]');
    if (o) { var hh = path().match(PUB); if (hh) go('/i/' + hh[1] + '/view/' + o.getAttribute('data-open')); return; }
    var b = e.target.closest('[data-act]'); if (!b) return;
    var act = b.getAttribute('data-act'), k = b.getAttribute('data-k'), pm = path().match(PUB), ph = pm && pm[1];
    if (act === 'seg') { $$('[data-act=seg]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }
    else if (act === 'play') { playTarget(b); }
    else if (act === 'lesson-done') { S.done[k] = !S.done[k]; save(); closeSheet(); render(); if (S.done[k]) toast('Nice work. Lesson marked done.'); }
    else if (act === 'tab') { D.tab = k; spyLock = Date.now() + 900; setSpy(k); var sc = $('#sec-' + k); if (sc) window.scrollTo({ top: sc.getBoundingClientRect().top + window.scrollY - 128, behavior: 'smooth' }); }
    else if (act === 'pick') {
      var id = +b.getAttribute('data-id'), ix = D.sel.indexOf(id); if (ix > -1) D.sel.splice(ix, 1); else D.sel.push(id);
      b.setAttribute('aria-pressed', ix < 0); var cn = D.sel.length, fb = $('.foot-bar .btn'); if (fb) { fb.disabled = !cn; fb.textContent = cn ? 'Next · ' + cn + ' picked' : 'Pick something'; }
      $$('#spy .pill').forEach(function (pl) { var kk = pl.getAttribute('data-k'), n = D.sel.filter(function (x) { return item(x).c === kk; }).length, bi = pl.querySelector('i'); bi.textContent = n; bi.hidden = !n; });
    }
    else if (act === 'step') { readDraft(); if (+k === 3 && D.step === 2 && !D.date) { var t = new Date(Date.now() + 864e5); D.date = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); } D.step = +k; render(); window.scrollTo(0, 0); }
    else if (act === 'aud') { readDraft(); D.aud = k; render(); }
    else if (act === 'cult') { readDraft(); D.cult = k; render(); }
    else if (act === 'method') { readDraft(); D.method = k; D.contact = ''; render(); }
    else if (act === 'soc') { readDraft(); var si = D.social.indexOf(k); if (si > -1) D.social.splice(si, 1); else D.social.push(k); render(); }
    else if (act === 'toPreview') {
      readDraft();
      if (!D.name) return toast('Add their name.');
      if ((D.method === 'sms' || D.method === 'whatsapp') && D.contact.replace(/\D/g, '').length < 10) return toast('Add a 10-digit phone number.');
      if (D.method === 'line' && D.contact.length < 3) return toast('Add a LINE ID or phone number.');
      if (D.method === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(D.contact)) return toast('Add a valid email address.');
      if (D.video && !ytId(D.video)) return toast('That video link isn’t a YouTube link.');
      D.hash = D.hash || rid(16); D.cap = {}; [D.method].concat(D.social).forEach(function (p) { D.cap[p] = defaultCap(p); }); D.pvTab = D.method;
      busy(1, 'Preparing your posts…', 'Making a version for each platform', 900, function () { D.step = 2; render(); window.scrollTo(0, 0); });
    }
    else if (act === 'more') { readDraft(); D.more = !D.more; render(); }
    else if (act === 'cal') { calSel = +k; var yy = window.scrollY; render(); window.scrollTo(0, yy); }
    else if (act === 'calshare') { D.when = 'later'; D.date = k; D.step = 0; go('/share'); toast('Pick what to share. It will be set for that day.'); }
    else if (act === 'pv') { D.pvTab = k; render(); }
    else if (act === 'when') { readDraft(); D.when = k; if (k === 'later' && !D.date) { var tm = new Date(Date.now() + 864e5); D.date = tm.getFullYear() + '-' + ('0' + (tm.getMonth() + 1)).slice(-2) + '-' + ('0' + tm.getDate()).slice(-2); } render(); }
    else if (act === 'send') {
      readDraft(); var sched = '', w = null;
      if (D.when === 'later') { var pt = D.date.split('-'); w = new Date(+pt[0], +pt[1] - 1, +pt[2], Math.floor(D.time / 60), D.time % 60); if (!D.date || w < new Date()) return toast('Pick a time in the future.'); var hh2 = w.getHours(); sched = (w.getMonth() + 1) + '/' + w.getDate() + ' at ' + ((hh2 % 12) || 12) + ':' + ('0' + w.getMinutes()).slice(-2) + ' ' + (hh2 < 12 ? 'AM' : 'PM'); }
      var contact = D.contact; if (D.method === 'sms' || D.method === 'whatsapp') { var dg = contact.replace(/\D/g, '').slice(-10); contact = '+1 (' + dg.slice(0, 3) + ') ' + dg.slice(3, 6) + '-' + dg.slice(6); }
      var s = { hash: D.hash, name: D.name, contact: contact, platforms: [D.method].concat(D.social), captions: D.cap, items: D.sel.slice(), message: D.msg.slice(0, 1000), video: D.video, scheduled: sched, at: D.when === 'later' ? w.getTime() : 0, aud: D.aud, cult: D.cult, date: today(), ts: Date.now(), stage: 0 };
      busy(2, sched ? 'Scheduling…' : 'Sending…', 'Getting each platform ready', 900, function () { S.shares.unshift(s); save(); resetDraft(); render(); sentSheet(s); });
    }
    else if (act === 'copy') { var tx = $('#lk').textContent; var done = function () { toast('Link copied'); }; if (navigator.clipboard) navigator.clipboard.writeText(tx).then(done, done); else done(); }
    else if (act === 'resend') { toast('Demo: the invite to ' + k + ' wasn’t actually resent.'); }
    else if (act === 'stab') { shopTab = k; render(); }
    else if (act === 'add') { addToCart(+k); render(); toast(prod(+k).n + ' added to cart'); }
    else if (act === 'qty') { S.cart.forEach(function (l) { if (l.id === +k) l.q = Math.max(0, l.q + +b.getAttribute('data-d')); }); S.cart = S.cart.filter(function (l) { return l.q > 0; }); save(); render(); }
    else if (act === 'rm') { S.cart = S.cart.filter(function (l) { return l.id !== +k; }); save(); render(); }
    else if (act === 'sample') { var dd = { fn: 'Jordan', ln: 'Sample', addr: '123 Sample Street', city: 'Lehi', st: 'UT', zip: '84043', ph: '555 010 0199', em: 'jordan.sample@example.com', cn: 'Jordan Sample', cc: '4111 1111 1111 1111', exp: '12/29', cvv: '123' }; for (var f in dd) { var el = $('#p-' + f); if (el) { el.value = dd[f]; el.closest('.field').classList.remove('err'); } } }
    else if (act === 'place') {
      if (!validPay()) return;
      var auto = $('#p-auto').checked; ['cn', 'cc', 'exp', 'cvv'].forEach(function (id) { $('#p-' + id).value = ''; });
      var no = orderNo();
      if (k === 'join') {
        var bd = S.bd[ph], lines = bdLines(bd);
        busy(4, 'Setting up your membership…', 'This only takes a moment', 1300, function () { bd.step = 4; bd.mid = String(Math.floor(1000000 + Math.random() * 9000000)); S.orders.unshift({ no: no, total: totals(lines).total, auto: auto, ts: Date.now(), enroll: true }); advance(ph, 3); save(); render(); window.scrollTo(0, 0); });
      } else {
        var cl = cartLines(), tt = totals(cl);
        busy(4, 'Processing your order…', 'This only takes a moment', 1300, function () { S.orders.unshift({ no: no, total: tt.total, auto: auto, ts: Date.now() }); S.cart = []; if (ph) advance(ph, 3); save(); go(ph ? '/i/' + ph + '/thanks/' + no : '/thanks/' + no); });
      }
    }
    else if (act === 'bd-info') {
      var info = {}, ok = true;
      ['fn', 'ln', 'em', 'ph'].forEach(function (x) { var inp = $('#b-' + x), v = inp.value.trim(), bad = !v || (x === 'em' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) || (x === 'ph' && v.replace(/\D/g, '').length < 10); inp.closest('.field').classList.toggle('err', bad); if (bad) ok = false; info[x] = v; });
      if (!ok) return toast('Please fix the highlighted fields.');
      S.bd[ph].info = info; S.bd[ph].step = 1; save(); render(); window.scrollTo(0, 0);
    }
    else if (act === 'bd-pick') { var kv = k.split(':'); S.bd[ph][kv[0]] = kv[1]; save(); render(); }
    else if (act === 'bd-step') { S.bd[ph].step = +k; save(); render(); window.scrollTo(0, 0); }
    else if (act === 'text') { var on = root.classList.toggle('text-lg'); try { localStorage.setItem('lnv11-text', on ? 'lg' : 'md'); } catch (x) {} render(); }
    else if (act === 'prism') { S.prism = k === 'on'; save(); render(); toast(S.prism ? 'Prism is on. Share now opens Prism.' : 'Prism is off.'); }
    else if (act === 'mode') { S.mode = k; save(); go(k === 'admin' ? '/admin/campaigns' : '/learn'); }
    else if (act === 'plan') { toast('Demo: plan changes are made on the live app.'); }
    else if (act === 'move') { S.moves = S.moves || {}; var dk = dayKey(); S.moves[dk] = S.moves[dk] || {}; S.moves[dk][k] = !S.moves[dk][k]; save(); render(); if (S.moves[dk][k]) toast('Nice. One more down.'); }
    else if (act === 'ehc') { if (S.ehcLast !== dayKey()) { S.ehcDay = ehcCur(); S.ehcLast = dayKey(); save(); render(); toast('Checked in for day ' + S.ehcDay + '.'); } }
    else if (act === 'ask') { askI = askI === +k ? -1 : +k; render(); }
    else if (act === 'demo') { toast(k); }
    else if (act === 'mail') {
      var dr = k.charAt(0) === 'd', mi = +k, mt = dr ? 'Draft ' + k.slice(1) : EHC[mi];
      sheet('<span class="eyebrow">' + (dr ? 'Draft' : 'Email ' + (mi + 1) + ' of ' + EHC.length) + '</span><h2 style="margin:.3rem 0 .5rem">' + esc(mt) + '</h2><p class="muted">' + (dr ? 'Not scheduled yet. It will not go out until it is given a day.' : 'Goes out ' + EHC_DAY[mi] + (EHC_DAY[mi] === 1 ? ' day' : ' days') + ' after someone signs up for the Elite Health Challenge.') + '</p>' +
        '<div class="plats" style="margin-top:1.1rem"><button class="btn sm" data-act="demo" data-k="Demo: preview not sent.">Send preview</button><button class="btn sm ghost" data-act="demo" data-k="Demo: editing is off in this version.">Edit</button><button class="btn sm ghost" data-close>Close</button></div><p class="note">Demo app — nothing is sent.</p>');
    }
    else if (act === 'logout') { setAuthed(false); S.mode = 'dist'; save(); go('/login'); }
  });
  function readDraft() {
    var v = function (id) { var x = $('#' + id); return x ? x.value.trim() : null; };
    var n = v('f-name'); if (n !== null) D.name = n;
    var c = v('f-contact'); if (c !== null) D.contact = c;
    var m = $('#f-msg'); if (m) D.msg = m.value.trim();
    var cu = $('#f-cult'); if (cu) D.cult = cu.value;
    var vd = v('f-video'); if (vd !== null) D.video = vd;
    var dt = v('f-date'); if (dt !== null) D.date = dt;
    var tm = $('#f-time'); if (tm) D.time = +tm.value;
  }
  document.addEventListener('submit', function (e) {
    var f = e.target.closest('[data-form=login]'); if (!f) return; e.preventDefault();
    setAuthed(true); go(S.mode === 'admin' ? '/admin/campaigns' : '/learn');
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'f-cap' && D.pvTab) { D.cap[D.pvTab] = t.value; var ph = $('#phone'); if (ph) ph.innerHTML = phone(D.pvTab); }
    else if (t.id === 'p-cc') { t.value = t.value.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim(); }
    else if (t.id === 'p-exp') { var x = t.value.replace(/\D/g, '').slice(0, 4); t.value = x.length > 2 ? x.slice(0, 2) + '/' + x.slice(2) : x; }
    else if (t.id === 'p-cvv') { t.value = t.value.replace(/\D/g, '').slice(0, 4); }
    var fe = t.closest && t.closest('.field.err'); if (fe) fe.classList.remove('err');
  });

  /* Top bar turns to glass once the page moves; the tab bar tucks in on the way down and returns on the way up. */
  /* Glass: Frosted is the standing look. Open any page with ?glass to compare the other styles. */
  (function () {
    var G = [['d', 'Oteo'], ['a', 'Clear'], ['b', 'Frosted'], ['c', 'Tinted']], q = /[?&]glass(?:=([abcd]|off))?/.exec(location.search), cur = null;
    /* Frosted is the chosen look. Adding ?glass to the address brings the chooser back for comparing. */
    if (!q) cur = 'b'; else if (q[1] === 'off') cur = null; else { try { cur = q[1] || localStorage.getItem('lnv11-glass') || 'b'; localStorage.setItem('lnv11-glass', cur); } catch (e) { cur = q[1] || 'b'; } }
    if (!cur) return;
    root.setAttribute('data-glass', cur);
    if (!q) return;
    var el = document.createElement('div'); el.className = 'glass-pick'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Glass style');
    function draw() { el.innerHTML = G.map(function (g) { return '<button data-g="' + g[0] + '" aria-pressed="' + (g[0] === cur) + '">' + g[1] + '</button>'; }).join('') + '<button class="x" data-g="x" aria-label="Hide">Done</button>'; }
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (!b) return; var g = b.getAttribute('data-g'); if (g === 'x') { el.remove(); return; } cur = g; root.setAttribute('data-glass', g); try { localStorage.setItem('lnv11-glass', g); } catch (x) {} draw(); });
    draw(); document.body.appendChild(el);
  })();
  var spyLock = 0;
  function setSpy(k) { var row = $('#spy'); if (!row) return; $$('.pill', row).forEach(function (pl) { var on = pl.getAttribute('data-k') === k; pl.setAttribute('aria-pressed', on); if (on) row.scrollTo({ left: pl.offsetLeft - 16, behavior: 'smooth' }); }); }
  function spy() { if (!$('#spy') || Date.now() < spyLock) return; var cur = null; $$('.lib-sec').forEach(function (x) { if (x.getBoundingClientRect().top < 190) cur = x.getAttribute('data-sec'); }); cur = cur || CATS[0].k; if (cur !== D.tab) { D.tab = cur; setSpy(cur); } }
  var lastY = 0;
  window.addEventListener('scroll', function () {
    spy();
    var y = Math.max(0, window.scrollY || 0);
    root.classList.toggle('scrolled', y > 6);
    var hp = $('.lh-play'); root.classList.toggle('cta', !!hp && hp.getBoundingClientRect().bottom < 64);
    if (Math.abs(y - lastY) > 8) { root.classList.toggle('tmin', y > lastY && y > 140); lastY = y; }
  }, { passive: true });
  try { if (localStorage.getItem('lnv11-text') === 'lg') root.classList.add('text-lg'); } catch (e) {}
  render();

  // Marauder's Map: give every card/section on an app screen a readable section name
  (function () { var root = document.getElementById('app'); if (!root || !window.MutationObserver) return;
    var name = function (el) { var h = el.querySelector('h1,h2,h3,b,strong'); var t = (h && h.textContent || el.getAttribute('aria-label') || el.className || 'section').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40); return (location.pathname.replace(/^\//, '') || 'home') + ':' + t; };
    var tag = function () { root.querySelectorAll('section,.card,.lib-sec,.hero,.panel').forEach(function (el) { if (!el.hasAttribute('data-sec')) el.setAttribute('data-sec', name(el)); }); };
    new MutationObserver(tag).observe(root, { childList: true, subtree: true }); tag(); })();
})();
