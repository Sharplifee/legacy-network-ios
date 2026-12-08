/* Legacy Network V11.2: the V11 look, laid out page for page like the live app and its replica. Demo only: nothing is sent, posted or charged; data lives in this browser. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement, app = document.getElementById('app');

  /* ---------- state ---------- */
  var KEY = 'lnv112';
  var S = { done: {}, shares: [], cart: [], orders: [], bd: {}, mode: 'dist', seen: {} };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || '{}'); for (var k in saved) S[k] = saved[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function authed() { try { return sessionStorage.getItem('lnv112-auth') === '1'; } catch (e) { return !!window.__a; } }
  function setAuthed(v) { try { v ? sessionStorage.setItem('lnv112-auth', '1') : sessionStorage.removeItem('lnv112-auth'); } catch (e) { window.__a = v; } }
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
  var ME = { name: 'William Sharp', first: 'William', email: 'william@legacynetwork.com', photo: '/img/william.jpg' };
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
    { img: '/img/p/beauty-essentials.webp', id: 3, n: 'Beauty Essentials', d: 'Individual Synergy product', p: 49.95, c: 'prod' },
    { img: '/img/p/biome-actives.webp', id: 4, n: 'Biome Actives', d: 'Individual Synergy product', p: 59.95, c: 'prod' },
    { img: '/img/p/biome-dtx.webp', id: 5, n: 'Biome DTX', d: 'Individual Synergy product', p: 54.95, c: 'prod' },
    { img: '/img/p/biome-shake.webp', id: 6, n: 'Biome Shake', d: 'Individual Synergy product', p: 64.95, c: 'prod' },
    { img: '/img/p/vitapak.webp', id: 7, n: 'Core Nutrition 150', d: 'Individual Synergy product', p: 119.95, c: 'prod' },
    { img: '/img/p/vitapak.webp', id: 8, n: 'Core Nutrition 200', d: 'Individual Synergy product', p: 159.95, c: 'prod' },
    { img: '/img/p/e9.webp', id: 9, n: 'Energy 120', d: 'Individual Synergy product', p: 44.95, c: 'prod' },
    { img: '/img/p/proargi-9.webp', id: 10, n: 'Heart Health 140', d: 'Individual Synergy product', p: 69.95, c: 'prod' },
    { img: '/img/p/proargi-9-proguard.webp', id: 11, n: 'Immune 115', d: 'Individual Synergy product', p: 39.95, c: 'prod' },
    { img: '/img/p/proargi-9-proguard.webp', id: 12, n: 'Immune 200', d: 'Individual Synergy product', p: 54.95, c: 'prod' }
  ];
  function prod(id) { for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === +id) return PRODUCTS[i]; return null; }
  var CATS = [
    { k: 'bfun', n: 'Business Funnels', ic: 'funnel' }, { k: 'pfun', n: 'Product Funnels', ic: 'funnel' }, { k: 'live', n: 'Live Broadcast', ic: 'play' },
    { k: 'binfo', n: 'Business Info', ic: 'info' }, { k: 'pinfo', n: 'Product Info', ic: 'info' }, { k: 'test', n: 'Testimonials', ic: 'quote' }
  ];
  function cat(k) { for (var i = 0; i < CATS.length; i++) if (CATS[i].k === k) return CATS[i]; return CATS[0]; }
  var LIBIMG = {501:'/img/l/group.webp',502:'/img/l/summit.webp',511:'/img/p/e9.webp',512:'/img/p/proargi-9.webp',513:'/img/p/proargi-9-proguard.webp',514:'/img/p/lamara-signature-collection.webp',515:'/img/p/biome-shake.webp',516:'/img/p/proargi-9.webp',517:'/img/l/sunset.webp',518:'/img/p/proargi-9-active.webp',521:'/img/l/founder.webp',522:'/img/l/table.webp',531:'/img/l/globe.webp',532:'/img/l/table.webp',541:'/img/p/purify-150.webp',542:'/img/p/vitapak.webp',543:'/img/p/proargi-9.webp',551:'/img/l/panels.webp',552:'/img/l/group.webp'};
  var LIB = [
    [501, 'bfun', 'Business Introduction'], [502, 'bfun', 'Business Overview'],
    [511, 'pfun', 'Energy'], [512, 'pfun', 'Heart'], [513, 'pfun', 'Immune'], [514, 'pfun', 'L’amara'], [515, 'pfun', 'Microbiome'], [516, 'pfun', 'ProArgi-9+'], [517, 'pfun', 'Sexual Health'], [518, 'pfun', 'Sports Performance'],
    [521, 'live', 'Leadership Live'], [522, 'live', 'Business Presentation Replay'],
    [531, 'binfo', 'Why Synergy'], [532, 'binfo', 'Transition Questions & Storyline'],
    [541, 'pinfo', 'The Elite Health Challenge'], [542, 'pinfo', 'The Importance of Supplementation'], [543, 'pinfo', 'History of ProArgi-9+'],
    [551, 'test', 'Elite Health Challenge Check-In'], [552, 'test', 'Member Stories']
  ].map(function (a) { return { id: a[0], c: a[1], t: a[2], img: LIBIMG[a[0]] }; });
  function item(id) { for (var i = 0; i < LIB.length; i++) if (LIB[i].id === +id) return LIB[i]; return null; }
  var EHC = ['Welcome to the Elite Health Challenge!', '🎉 Day 1: Today is YOUR Day!', 'Day 2: How Are You Feeling Today? 💙', 'Day 3: Find What Works For YOU', 'Day 4: Make It Easy To Succeed', 'Day 5: Look At What You Are Already Doing! 💙', 'Day 6: Trust the Process 💙', 'Day 7: One Full Week! 🎉', 'Day 8: Welcome to Phase 2! 🎉', 'Day 15: Look How Far You’ve Come! 🎉', 'Day 21: YOU DID IT! 🎉'];
  var EHC_DAY = [1, 2, 3, 4, 5, 6, 7, 8, 9, 17, 23];
  var PLANS = [{ n: 'Free', p: 0, d: 'Limited access to parts of the app.' }, { n: 'Full Access', p: 39.99, d: 'Everything in the app.' }, { n: 'Builder', p: 50, d: 'Full Access plus Session 7: Business Accelerator.' }, { n: 'Pro', p: 75, d: 'Builder plus Session 8: Automation Mastery.' }];
  var STAGES = ['Sent', 'Opened invite', 'Opened a funnel', 'Joined or shopped'];
  var SAMPLE_INVITES = [
    { name: 'Sample Contact A', contact: 'sample.a@example.com', date: '11/18/26', stage: 3 },
    { name: 'Sample Contact B', contact: '+1 (555) 010-0142', date: '11/12/26', stage: 2 },
    { name: 'Sample Contact C', contact: '+1 (555) 010-0177', date: '11/03/26', stage: 1 }
  ];

  /* ---------- V11.2 shell: same menu, same order, same addresses as the live app ---------- */
  var HASH = !/^https?:$/.test(location.protocol) || !!window.__LNV112_FILE;
  function path() { var p = HASH ? (location.hash.slice(1) || '/') : location.pathname; p = p.split('?')[0]; return (p.length > 1 ? p.replace(/\/+$/, '') : p) || '/'; }
  function query() { var h = HASH ? location.hash : location.search; return h.indexOf('?') > -1 ? h.slice(h.indexOf('?') + 1) : ''; }
  function go(p, rep) { if (HASH) { if (rep) location.replace('#' + p); else location.hash = p; if (rep) render(); } else { history[rep ? 'replaceState' : 'pushState']({}, '', p); render(); } window.scrollTo(0, 0); }
  window.addEventListener(HASH ? 'hashchange' : 'popstate', function () { render(); window.scrollTo(0, 0); });
  I.menu = SV + '<path d="M4 7h16M4 12h10M4 17h16"/><circle class="s" cx="18" cy="12" r="1.6"/></svg>';
  I.brief = SV + '<rect class="a" x="3.2" y="7.4" width="17.6" height="12.4" rx="3"/><rect x="3.2" y="7.4" width="17.6" height="12.4" rx="3"/><path d="M8.8 7.4V6a2 2 0 0 1 2-2h2.4a2 2 0 0 1 2 2v1.4M3.2 12.6h17.6"/><circle class="s" cx="12" cy="12.6" r="1.5"/></svg>';
  I.dash = SV + '<path class="a" d="M4 11.4 12 4.4l8 7V19a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 19z"/><path d="M4 11.4 12 4.4l8 7V19a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 19z"/><circle class="s" cx="12" cy="14.4" r="1.6"/></svg>';
  I.out = SV + '<path d="M10 4.4H6.6A2.2 2.2 0 0 0 4.4 6.6v10.8a2.2 2.2 0 0 0 2.2 2.2H10M15 8l4 4-4 4M19 12H9.6"/></svg>';
  I.folder = SV + '<path class="a" d="M3.4 7.4a2.2 2.2 0 0 1 2.2-2.2h3.6l2 2.2h7.2a2.2 2.2 0 0 1 2.2 2.2v7.6a2.2 2.2 0 0 1-2.2 2.2H5.6a2.2 2.2 0 0 1-2.2-2.2z"/><path d="M3.4 7.4a2.2 2.2 0 0 1 2.2-2.2h3.6l2 2.2h7.2a2.2 2.2 0 0 1 2.2 2.2v7.6a2.2 2.2 0 0 1-2.2 2.2H5.6a2.2 2.2 0 0 1-2.2-2.2z"/></svg>';
  var MENU = {
    dist: [['Dashboard', '/', 'dash'],
      ['Business', null, 'brief', [['Partners/Custs', '/businesspartners'], ['Reports', '/businessbuilding/invites'], ['Prospect Mgmt', '/gohighlevel'], ['Share Tool', '/sendinvite/newinvite'], ['Live Broadcast', '/training/leadershiplive']]],
      ['Events', '/events/list', 'cal'],
      ['Training', null, 'learn', [['Entrepreneurship', '/training/entreprenuership'], ['Library', '/training/tutorial']]],
      ['Store', null, 'shop', [['All Products', '/allproduct'], ['My Subscription', '/allproduct?autoShip=1'], ['Order History', '/allproduct/orderhistory']]],
      ['New Member', '/businessPartners/invitemember', 'user'], ['Settings', '/settings/menu', 'gear'], ['Notifications', '/notifications', 'bell']],
    admin: [['Dashboard', '/admin', 'dash'], ['New Message', '/email/new', 'sms'], ['Email Campaigns', '/email/campaigns', 'mail'], ['Manual Email', '/email/manualemail', 'mail'], ['Events', '/events/list', 'cal'], ['Resources', '/businesspartners/resources', 'doc'],
      ['Entrepreneurship', '/training/entreprenuership', 'learn'], ['Library', '/training/tutorial', 'doc'], ['Store', '/allproduct', 'shop'], ['Storage', '/storage', 'folder'], ['Awards', '/achievements/awards', 'trophy'], ['Achievement Levels', '/achievements/levels', 'grow'], ['Bonus Path Redeem', '/achievements/bonuspathredeem', 'money'], ['Settings', '/settings/menu', 'gear'], ['Notifications', '/notifications', 'bell']]
  };
  var TAB5 = { dist: [['/', 'Home', 'dash'], ['/businesspartners', 'Business', 'brief'], ['/events/list', 'Events', 'cal'], ['/training/entreprenuership', 'Training', 'learn'], ['/allproduct', 'Store', 'shop']],
    admin: [['/admin', 'Home', 'dash'], ['/email/campaigns', 'Email', 'mail'], ['/events/list', 'Events', 'cal'], ['/training/entreprenuership', 'Training', 'learn'], ['/allproduct', 'Store', 'shop']] };
  function full() { var q = query(); return path() + (q ? '?' + q : ''); }
  function groupOf(p) {
    if (p === '/' || p === '/admin') return 0;
    if (/^\/(businesspartners|businessbuilding|gohighlevel|sendinvite|businessPartners|email|customer|legacy|logger)/.test(p)) return 1;
    if (/^\/training\/leadershiplive/.test(p)) return S.mode === 'admin' ? 3 : 1;
    if (/^\/events/.test(p)) return 2; if (/^\/training/.test(p)) return 3; if (/^\/(allproduct|autoship|categories|ads|cart)/.test(p)) return 4; return -1;
  }
  var lastI = 0, drawer = false;
  function href(p) { return HASH ? '#' + p : p; }
  function L(p, inner, cls, extra) { return '<a href="' + href(p) + '" data-go="' + p + '"' + (cls ? ' class="' + cls + '"' : '') + (extra || '') + '>' + inner + '</a>'; }
  function menu() {
    var cur = full(), m = MENU[S.mode] || MENU.dist;
    function on(p) { return p === cur || (p === path() && cur.indexOf('autoShip') < 0); }
    return '<aside class="menu" aria-label="Menu"><img class="menu-logo" src="/img/logo-blue.png" alt="Legacy Network"><div class="menu-s">' + m.map(function (x) {
      if (x[3]) return '<div class="menu-g"><span class="menu-h">' + I[x[2]] + x[0] + '</span>' + x[3].map(function (c) { return L(c[1], c[0], 'menu-c' + (on(c[1]) ? ' on' : '')); }).join('') + '</div>';
      return L(x[1], I[x[2]] + '<span>' + x[0] + '</span>', 'menu-i' + (on(x[1]) ? ' on' : ''));
    }).join('') + '</div><button class="menu-i menu-out" data-act="logout">' + I.out + '<span>Log out</span></button></aside>';
  }
  function tabs() {
    var ix = groupOf(path()), t = TAB5[S.mode] || TAB5.dist; if (ix > -1) lastI = ix;
    return '<nav class="tabs" aria-label="Main" data-set="' + S.mode + '" data-i="' + ix + '"' + (ix < 0 ? ' data-none' : '') + ' style="--i:' + lastI + '"><i class="lens" aria-hidden="true"></i>' + t.map(function (x, i) { return L(x[0], I[x[2]] + '<span>' + x[1] + '</span>', '', i === ix ? ' aria-current="page"' : ''); }).join('') + '</nav>';
  }
  function top(opt) {
    opt = opt || {}; var n = S.cart.reduce(function (a, l) { return a + l.q; }, 0);
    return '<header class="top">' + (opt.back ? L(opt.back, I.back + 'Back', 'back') : '<button class="ico-btn ham" data-act="drawer" aria-label="Menu">' + I.menu + '</button>') + '<span class="t">' + (opt.back ? '' : '<img class="t-logo" src="/img/logo-blue.png" alt="Legacy Network">') + '</span>' +
      L('/sendinvite/newinvite', I.share + 'Share', 'share-chip') +
      L('/cart', I.cart + (n ? '<b>' + n + '</b>' : ''), 'ico-btn', ' aria-label="Cart"') + L('/settings/menu', '<img class="avatar" src="' + ME.photo + '" alt="Your account">') + '</header>';
  }
  function shell(body, opt) { return '<div class="shell v2">' + menu() + '<div class="scrim" data-act="drawer"></div>' + top(opt) + '<main id="main">' + body + '</main>' + tabs() + '</div>'; }
  function pageH(h, p, act) { return '<div class="page-h"><div class="ph-row"><h1>' + h + '</h1>' + (act || '') + '</div>' + (p ? '<p>' + p + '</p>' : '') + '</div>'; }
  function sec(t, more) { return '<div class="sec"><h2>' + t + '</h2>' + (more || '') + '</div>'; }
  function chap(t, body, more) { return '<section class="chapter">' + sec(t, more) + body + '</section>'; }
  function row(ic, b, s, end, hrefp) { var inner = (ic ? '<span class="ic">' + ic + '</span>' : '') + '<span class="tx"><b>' + b + '</b>' + (s ? '<span>' + s + '</span>' : '') + '</span>' + (end || (hrefp ? I.chev : '')); return hrefp ? L(hrefp, inner, 'li') : '<div class="li">' + inner + '</div>'; }
  function list(rows) { return '<div class="list">' + rows.join('') + '</div>'; }
  function table(heads, rows) { return '<div class="tbl-w"><table class="tbl"><thead><tr>' + heads.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + (rows.length ? rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td data-h="' + heads[i] + '">' + c + '</td>'; }).join('') + '</tr>'; }).join('') : '<tr><td class="none" colspan="' + heads.length + '">Nothing here yet</td></tr>') + '</tbody></table></div>'; }
  function field(l, ph, type) { return '<label class="field"><span>' + l + '</span><input placeholder="' + (ph || l) + '"' + (type ? ' type="' + type + '"' : '') + '></label>'; }
  function demoBtn(t, msg, cls) { return '<button class="btn ' + (cls || '') + '" data-act="demo" data-k="' + esc(msg || 'Demo: nothing was sent or saved.') + '">' + t + '</button>'; }
  function bars(vals, labels) { var mx = Math.max.apply(null, vals.concat([1])); return '<div class="bars">' + vals.map(function (v, i) { return '<div><i style="height:' + Math.max(4, Math.round(v / mx * 100)) + '%"></i><small>' + labels[i] + '</small></div>'; }).join('') + '</div>'; }
  var MON = ['NOV', 'DEC', 'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT'];

  /* ---------- views ---------- */
  function vLogin() {
    return '<div class="gate shown"><form class="gate-card" data-form="login" novalidate><img class="gate-logo" src="/img/logo.png" alt="Legacy Network">' +
      '<label class="gate-field"><span class="sr">Email</span><input type="email" placeholder="Email"></label><label class="gate-field"><span class="sr">Password</span><input type="password" placeholder="Password"></label>' +
      '<button class="btn white" type="submit">Log In</button><p class="gate-note">Demo — tap Log In, nothing needs entering.</p></form></div>';
  }
  var GOALS = [['Earn $7,000 per month', 'Business', 'Pay off our home. Pay for my children’s college.', 1], ['Lose 10 pounds', 'Health', 'Fit in my “skinny jeans” again.', 2], ['Get off my medication', 'Health', '', 0]];
  var BONUS = [['Silver', 100, 200], ['Gold', 200, 300], ['Team Leader', 400, 600], ['Team Manager', 800, 1200], ['Team Director', 1600, 2400], ['Team Elite', 3200, 4800]];
  var AWARDS = [['Legacy Network Leader Award', 'Attend the LN Leadership Summit 1: Personal Leadership.'], ['Legacy Network Executive Award', 'Attend the LN Leadership Summit 2: Financial Leadership.'], ['Legacy Network Ambassador Award', 'Attend the LN Leadership Summit 3: Multi-Generational Family Wealth, Leadership, and Impact.'], ['Legacy Network Champion of Children Award', 'Enroll in LN’s signature giving program.']];
  function vDash() {
    var ni = 0; for (var i = 0; i < SESSIONS.length; i++) { if (SESSIONS[i].lessons.some(function (l, j) { return !S.done[i + '.' + j]; })) { ni = i; break; } }
    var hero = '<section class="lh">' + (window.LXL ? '<span class="lh-globe" aria-hidden="true">' + LXL.svg(1, 300) + '</span>' : '') + '<div class="lh-top"><span class="lh-k"><i></i>Earnings · this month</span></div><h1>$57.25</h1>' + bars([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 57], MON) + '</section>';
    return shell('<div class="lw">' + hero +
      chap('Achievements', '<a class="rk" href="' + href('/achievements/levels') + '" data-go="/achievements/levels"><span class="rk-h"><b>Training</b><span>Level T</span></span><small class="muted">Complete your Entrepreneurship Training.</small><span class="rk-f">Achievement Path' + I.chev + '</span></a>') +
      chap('Team Viewer', '<div class="tm-stats"><div><b>0.00</b><span>Left CV</span></div><div><b>0.00</b><span>Right CV</span></div><div><b>13</b><span>Team</span></div></div>' + list([row(I.grow, 'Downline Viewer', '', '', '/businesspartners/memberstree')]), '<span>Current</span>') +
      chap('Success Compass', '<div class="rk"><span class="rk-h"><b>$5,000</b><span>by Jun 30, 2027</span></span><small class="muted">Income goal</small></div><div class="list" style="margin-top:.8rem">' + GOALS.map(function (g) { return row(I.home, esc(g[0]), g[1] + (g[2] ? ' · ' + esc(g[2]) : ''), '<span class="tag grey">' + g[3] + '</span>'); }).join('') + '</div>', '<button class="link" data-act="demo" data-k="Demo: goals are added on the live app.">+ Add goal</button>') +
      chap('My Bonus Path', '<div class="bp">' + BONUS.map(function (b) { return '<div class="bp-c"><b>' + b[0] + '</b><div><span>1st rank</span><em>' + money(b[1]).replace('.00', '') + '</em></div><div><span>2nd rank</span><em>' + money(b[2]).replace('.00', '') + '</em></div></div>'; }).join('') + '</div>') +
      chap('Additional Awards', list(AWARDS.map(function (a) { return row(I.trophy, a[0], a[1], '<span class="tag grey">Not yet</span>'); }))) + '</div>');
  }
  function vAdmin() {
    var subs = [1, 1, 0, 0, 5, 2, 1, 1, 2, 1, 2, 2];
    return shell(pageH('Dashboard') + '<div class="td-kpis"><div class="td-kpi big"><small>Subscribers · this month</small><b>2</b></div><div class="td-kpi"><small>Earnings</small><b>$0.00</b></div><div class="td-kpi"><small>Unsubscribed</small><b>0</b></div></div>' +
      chap('Total subscribers', '<div class="card pad">' + bars([1, 2, 2, 2, 7, 9, 10, 11, 13, 14, 16, 18], MON) + '</div>', '<span>Year</span>') + chap('New subscribers', '<div class="card pad">' + bars(subs, MON) + '</div>', '<span>Year</span>'));
  }
  function vTraining() {
    return shell(pageH('Training', '', S.mode === 'admin' ? demoBtn('+ New', 'Demo: sessions are created on the live app.', 'sm') : '') + '<div class="sg">' + SESSIONS.map(function (s, i) {
      var d = s.lessons.filter(function (l, j) { return S.done[i + '.' + j]; }).length, p = Math.round(d / s.lessons.length * 100);
      return L('/training/session/edit/' + (21 + i), '<span class="jr-ring" style="--p:' + p + '"><span class="sthumb"><img src="' + s.img + '" alt=""></span></span><span class="tx"><b>' + esc(i === 0 ? s.t : 'Session ' + i + ': ' + (s.tier ? s.tier + ' - ' : '') + s.t) + '</b><span>' + s.m + ' Modules · ' + s.min + ' minutes</span></span>' + I.chev, 'sg-c');
    }).join('') + '</div>');
  }
  function vSession(id) {
    var i = id - 21, s = SESSIONS[i]; if (!s) return vTraining();
    return shell('<header class="sh"><img src="' + s.img + '" alt=""><div class="sh-tx"><span class="eyebrow light">' + (i ? 'Session ' + i : 'Start here') + '</span><h1>' + esc(s.t) + '</h1><span>' + s.m + ' Modules · ' + s.min + ' minutes</span></div></header>' + (s.intro ? '<p class="lede">' + esc(s.intro) + '</p>' : '') +
      '<div class="list ls">' + s.lessons.map(function (l, j) { var d = S.done[i + '.' + j]; return '<button class="li" data-act="lesson" data-k="' + i + '.' + j + '" aria-pressed="' + !!d + '"><span class="num' + (d ? ' done' : '') + '">' + (d ? I.check.replace('<svg', '<svg width="18" height="18"') : j + 1) + '</span><span class="tx"><b>' + esc(l[0]) + '</b><span>Approx. ' + l[1] + ' minute' + (l[1] > 1 ? 's' : '') + ' to complete</span></span><span class="pl' + (d ? ' done' : '') + '">' + (d ? 'Done' : I.play) + '</span></button>'; }).join('') + '</div>' +
      (S.mode === 'admin' ? '<div class="foot-bar">' + demoBtn('+ Add Lesson', '', 'ghost') + demoBtn('Save & Publish') + '</div>' : ''), { back: '/training/entreprenuership' });
  }
  var LIBP = ['Elite Health Challenge Check In', 'The Importance of Supplementation', 'Why Synergy', 'Ingredient Q&A', 'Vitalift and Energy', 'Women’s Health', 'Sports Performance', 'History of ProArgi-9+', 'Nobel Prize and Human Clinical Study', 'Purify - The Elite Health Challenge', 'Cardiovascular Health', 'Core Nutrition', 'Energy & Sports Performance', 'Gut Health/Microbiome', 'Immune', 'Mental Energy and Concentration', 'The Elite Health Challenge', 'High Desert Heart Institute Clinical Study (PDF)', 'The History of ProArgi-9+ (PDF)'];
  var LIBB = ['Transition Questions and Storyline Training (PDF)', 'Business Presentation PPT', 'Compensation Overview', 'How To Have A Comfortable Conversation', 'Business Presentation (Recorded Sep 26, 24)', 'Direct Deposit Form (PDF)', 'Synergy Compensation Plan 2026 (PDF)'];
  var libTab = 'p';
  function vLibrary() {
    var imgs = ['/img/p/purify-150.webp', '/img/p/vitapak.webp', '/img/l/globe.webp', '/img/p/biome-actives.webp', '/img/p/e9.webp', '/img/l/table.webp', '/img/p/proargi-9-active.webp', '/img/p/proargi-9.webp'];
    var rows = libTab === 'p' ? LIBP : LIBB;
    return shell(pageH('Library') + '<div class="pill-row">' + [['p', 'Product'], ['b', 'Business']].map(function (t) { return '<button class="pill" data-act="lib" data-k="' + t[0] + '" aria-pressed="' + (libTab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div><div class="lib">' + rows.map(function (t, i) {
      var im = libTab === 'p' ? imgs[i % imgs.length] : ['/img/l/group.webp', '/img/l/summit.webp', '/img/l/panels.webp', '/img/l/founder.webp'][i % 4];
      return '<button class="lib-card" data-act="demo" data-k="Demo: this opens the video or document on the live app."><div class="thumb ' + (/\/p\//.test(im) || /shot=1/.test(im) ? 'shot' : 'photo') + '"><img src="' + im + '" alt="" loading="lazy"></div><h3>' + esc(t) + '</h3></button>'; }).join('') + '</div>');
  }
  function vLive() { return shell(pageH('Live Broadcast') + '<div class="card empty">' + I.play + '<p><b style="color:var(--ink)">No Live Video</b></p></div>', { back: '/training/entreprenuership' }); }
  function vEvents() {
    return shell(pageH('Events') + '<div class="evs">' + EVENTS.map(function (e) { return '<article class="ev"><img src="' + e.img + '" alt=""><div class="ev-tx"><span class="ev-d">' + e.d + ' · ' + e.at + '</span><b>' + esc(e.t) + '</b><p>' + esc(e.x) + '</p><small class="muted">Zoom link · Meeting ID · Passcode shown on the live app</small></div></article>'; }).join('') + '</div>');
  }
  var CUST = [['Avery Collins', 'avery.collins@example.com', '(555) 010-2041', '10/05/2026'], ['Jordan Blake', 'jordan.blake@example.com', '(555) 010-3317', '02/10/2026'], ['Morgan Hayes', 'morgan.hayes@example.com', '(555) 010-4482', '02/10/2026'], ['Riley Parker', 'riley.parker@example.com', '(555) 010-5523', '11/24/2025'], ['Casey Turner', 'casey.turner@example.com', '(555) 010-6690', '08/31/2025'], ['Taylor Brooks', 'taylor.brooks@example.com', '', '11/08/2024'], ['Quinn Foster', 'quinn.foster@example.com', '(555) 010-7714', '12/15/2023']];
  function custList() { return '<div class="list tm">' + CUST.map(function (c) { return '<div class="li"><span class="td-av">' + c[0].charAt(0) + '</span><span class="tx"><b>' + c[0] + '</b><span>' + c[1] + (c[2] ? ' · ' + c[2] : '') + '</span></span><span class="end sm">' + c[3] + '</span></div>'; }).join('') + '</div>'; }
  function vPartners() {
    return shell(pageH('Partners & Customers') + '<div class="td-kpis"><div class="td-kpi big"><small>Left Team CV</small><b>7,198,336.00</b></div><div class="td-kpi"><small>Right Team CV</small><b>0.00</b></div><div class="td-kpi"><small>New Members</small><b>0</b></div></div>' +
      list([row(I.user, 'New Member', 'Send an invitation to enroll', '', '/businessPartners/invitemember'), row(I.grow, 'Need Placed', 'Open the placement tree', '<span class="tag grey">0</span>', '/businesspartners/memberstree')]).replace('class="list"', 'class="list" style="margin-top:1rem"') +
      chap('Business Partners', '<div class="card empty">' + I.grow + '<p>No Business Partners</p></div>') + chap('Customers', custList(), '<span>Ordered ↑</span>'));
  }
  var REP = [['Sample Contact A', 'contact.a@example.com', '08/19/26', 3], ['William New Business Funnel Test', '+1 (555) 010-0101', '08/05/26', 2], ['Sample Contact B (Test)', '+1 (555) 010-0102', '07/07/26', 2], ['Sample Contact C', 'contact.c@example.com', '06/22/26', 1], ['Sample Contact D', '+1 (555) 010-0102', '06/08/26', 1], ['June2026 Test', '+1 (555) 010-0102', '06/02/26', 0], ['Sample Test', '+1 (555) 010-0102', '05/26/26', 0], ['Sample Contact E', '+1 (555) 010-0102', '04/14/26', 0]];
  function vReports() {
    var mine = S.shares.map(function (s) { return [s.name, s.contact, s.date, s.stage || 0]; });
    return shell(pageH('Share Tool Reports', '', L('/sendinvite/newinvite', '+ Share', 'btn sm')) + '<div class="list tm">' + mine.concat(REP).map(function (r) { return '<div class="li"><span class="td-av">' + esc(r[0].charAt(0)) + '</span><span class="tx"><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + ' · ' + r[2] + '</span><div class="trk"><i style="width:' + [4, 33, 66, 100][r[3]] + '%"></i></div></span><span class="end sm">' + STAGES[r[3]] + '</span></div>'; }).join('') + '</div>');
  }
  var IQ = [['LEGACY IQ — CHAT', ['Overview', 'Members', 'Conversations', 'Knowledge Base', 'AI Playground', 'Analytics', 'Cost Tracking']], ['OUTREACH SMS', ['Outreach', 'Funnel Shares', 'Hot Leads', 'SMS Campaigns', 'Inbox', 'Riley Simulator', 'Bookings', 'Onboarding', 'Commissions', 'Goal Tracker', 'Super Admin']]];
  var LEADS = [['Lead A', 'lamara · active', '10h ago'], ['Lead B', 'business_general · active', '1d ago'], ['Lead C', 'business_general · member', '5d ago'], ['Lead D', 'business_general · member', '7d ago'], ['Lead E', 'lamara · active', '7d ago'], ['Lead F', 'heart_health · active', '10d ago'], ['Lead G', 'business_general · member', '11d ago'], ['Lead H', 'business_general · member', '14d ago']];
  var iqTab = 'Outreach';
  function vProspect() {
    return shell(pageH('Legacy IQ', 'Real-time pulse of your SMS campaign system', demoBtn('+ New Campaign', 'Demo: campaigns are created on the live app.', 'sm')) +
      IQ.map(function (g) { return '<small class="iq-h">' + g[0] + '</small><div class="pill-row">' + g[1].map(function (t) { return '<button class="pill" data-act="iq" data-k="' + t + '" aria-pressed="' + (iqTab === t) + '">' + t + '</button>'; }).join('') + '</div>'; }).join('') +
      (iqTab === 'Outreach' ? '<div class="td-kpis k4"><div class="td-kpi"><small>Total Leads</small><b>290</b></div><div class="td-kpi"><small>SMS Sent (24h)</small><b>5</b></div><div class="td-kpi"><small>Reply Rate</small><b>60%</b></div><div class="td-kpi"><small>Opt-outs</small><b>11</b></div></div>' +
        chap('Recent Leads', list(LEADS.map(function (l) { return row('<b>' + l[0].slice(-1) + '</b>', l[0], l[1], '<span class="end sm">' + l[2] + '</span>'); }))) + chap('Hot Replies', list([['Lead A', '20d ago'], ['Lead C', '33d ago'], ['Lead E', '62d ago']].map(function (l) { return row('<b>' + l[0].slice(-1) + '</b>', l[0], '', '<span class="end sm">' + l[1] + '</span>'); })))
        : '<div class="card empty">' + I.info + '<p><b style="color:var(--ink)">' + iqTab + '</b><br>Placeholder — this Legacy IQ screen is shown on the live app.</p></div>'));
  }
  var SH = { by: 'Text', soc: [], sel: [] };
  function vShare() {
    function pl(arr, key, multi) { return '<div class="plats">' + arr.map(function (p) { var on = multi ? SH[key].indexOf(p) > -1 : SH[key] === p; return '<button class="plat" data-act="sh" data-k="' + key + ':' + p + '" aria-pressed="' + on + '">' + p + '</button>'; }).join('') + '</div>'; }
    return shell(pageH('Share') + '<div class="field"><span>Send to contact by</span>' + pl(['Text', 'WhatsApp', 'LINE', 'Email'], 'by') + '</div><div class="field"><span>Also post to <span class="muted" style="font-weight:400">optional</span></span>' + pl(['Instagram', 'Facebook', 'TikTok'], 'soc', 1) + '</div>' +
      '<label class="field"><span>Contact’s name</span><input id="s-name" placeholder="Name"></label><label class="field"><span>' + (SH.by === 'Email' ? 'Email' : SH.by === 'LINE' ? 'LINE ID or phone' : 'Phone') + '</span><input id="s-contact" placeholder="' + (SH.by === 'Email' ? 'name@example.com' : '000 000 0000') + '"></label>' +
      '<label class="field"><span>Personal message <span class="muted" style="font-weight:400">optional</span></span><textarea id="s-msg" placeholder="A short, personal note"></textarea></label><label class="field"><span>Personal video <span class="muted" style="font-weight:400">optional YouTube link</span></span><input placeholder="YouTube link"></label>' +
      chap('Add information/products to share', '<div class="lib">' + LIB.slice(0, 8).map(function (it) { var on = SH.sel.indexOf(it.id) > -1; return '<button class="lib-card" data-act="sh" data-k="sel:' + it.id + '" aria-pressed="' + on + '"><div class="thumb ' + (/\/p\/|shot=1/.test(it.img) ? 'shot' : 'photo') + '"><img src="' + it.img + '" alt="" loading="lazy"></div><span class="ck">' + I.check + '</span><h3>' + esc(it.t) + '</h3></button>'; }).join('') + '</div>') +
      '<div class="foot-bar"><button class="btn" data-act="shsend">Send</button></div>');
  }
  function vNewMember() { return shell(pageH('New Member', 'Send an invitation to enroll in your Synergy business.') + '<div class="form2">' + field('First Name') + field('Last Name') + '</div><div class="field"><span>Message type</span><div class="plats"><button class="plat" aria-pressed="true">Email</button><button class="plat" aria-pressed="false" data-act="demo" data-k="Demo: SMS invites are sent from the live app.">SMS Message</button></div></div>' + field('Email address', 'name@example.com', 'email') + '<div class="foot-bar">' + demoBtn('Send Member Invite', 'Demo: no invitation was sent.') + '</div>'); }
  function vResources() { return shell(pageH('Resources') + list([row(I.doc, 'Team Meeting Agenda'), row(I.doc, 'Certification Meeting Outline')])); }
  function vActivate() { return shell(pageH('Active Business Partners') + table(['Name', 'Activate'], []), { back: '/businesspartners' }); }
  function vTree() {
    return shell(pageH('Placement', 'New members are placed in your Synergy tree automatically and show here.', demoBtn('Save', 'Demo: placement changes are sent from the live app.', 'sm')) +
      '<div class="tree"><div class="tree-n top">Synergy Legacy Network LLC</div><div class="tree-r"><div class="tree-n">Synergy Legacy Network LLC</div><div class="tree-n">Compliance Place Holder</div></div><div class="tree-r"><button class="tree-n add" data-act="demo" data-k="Demo: tap a + on the live app to place a member.">+</button><div class="tree-n new">Sample Member</div><button class="tree-n add" data-act="demo" data-k="Demo: tap a + on the live app to place a member.">+</button></div></div>' +
      '<p class="note" style="text-align:center;margin-top:1.2rem">Placement changes must be requested within 72 hours.</p>', { back: '/businesspartners' });
  }
  var stTab = 'All';
  function vStore() {
    var sub = query().indexOf('autoShip') > -1, tabsL = ['All', 'Products', 'Packages', 'Education', 'Funnel', 'Extra'];
    var l = PRODUCTS.filter(function (p) { return stTab === 'All' || (stTab === 'Products' && p.c === 'prod') || (stTab === 'Packages' && p.c === 'pack'); });
    return shell(pageH(sub ? 'My Subscription' : 'All Products', 'Choose individual products or packages below.') + '<div class="pill-row">' + tabsL.map(function (t) { return '<button class="pill" data-act="st" data-k="' + t + '" aria-pressed="' + (stTab === t) + '">' + t + '</button>'; }).join('') + '</div>' +
      (l.length ? '<div class="pg">' + l.map(function (p) { return '<div class="pc">' + L('/allproduct/updateproduct/387', '<img src="' + p.img + '" alt="" loading="lazy">' + (p.pri ? '<span class="tag">Primary</span>' : ''), 'pc-img' + (p.life ? ' life' : '')) + '<b>' + esc(p.n) + '</b><span class="pc-p">' + money(p.p) + '</span><button class="pc-add" data-act="add" data-k="' + p.id + '" aria-label="Add ' + esc(p.n) + ' to cart">' + I.plus + '</button></div>'; }).join('') + '</div>' : '<div class="card empty">' + I.shop + '<p>Nothing in ' + stTab + ' yet.</p></div>') +
      (S.mode === 'admin' ? list([row(I.gear, 'Edit Categories', '', '', '/categories')]).replace('class="list"', 'class="list" style="margin-top:1.4rem"') : ''));
  }
  function vProduct() { return shell('<header class="sh"><img src="/img/p/proargi-9.webp" alt="" style="object-fit:contain;background:#fff;padding:8% 8% 34%"><div class="sh-tx"><span class="eyebrow light">Global award winning formula</span><h1>The power to live fully</h1><span>The world’s most celebrated L-arginine supplement</span></div></header><p class="lede">“Number One L-arginine Product In The World” — Physicians’ Desk Reference</p>' + chap('Funnels', list([row(I.funnel, 'Product Funnels (Automated)'), row(I.funnel, 'Product Funnels')])) + '<div class="foot-bar"><button class="btn" data-act="add" data-k="1">Add to Cart</button></div>', { back: '/allproduct' }); }
  function vCats() { return shell(pageH('Categories') + list([['Business Info', 'info'], ['Product Info', 'info'], ['Testimonials', 'quote'], ['Product Funnels (Automated)', 'funnel'], ['Business Funnels (Automated)', 'funnel']].map(function (c) { return row(I[c[1]], c[0], '', '<span class="end sm">↕</span>'); })), { back: '/allproduct' }); }
  function vOrders() { var h = [['07/12/2025', 264.20], ['05/07/2025', 257.71], ['04/07/2025', 0], ['03/07/2025', 189], ['02/15/2025', 142.5], ['01/07/2025', 210], ['12/19/2024', 0], ['12/15/2024', 88.4], ['11/15/2024', 199], ['10/01/2024', 75], ['09/01/2024', 264.2], ['08/26/2024', 49], ['08/06/2024', 369.87], ['07/01/2024', 150], ['06/06/2024', 220], ['05/06/2024', 99]];
    return shell(pageH('Order History') + list(S.orders.map(function (o) { return row(I.doc, money(o.total), new Date(o.ts).toLocaleDateString('en-US') + ' · Order ' + o.no, '<span class="tag ok">Success</span>'); }).concat(h.map(function (o) { return row(I.doc, money(o[1]), o[0] + ' · Order ••••••••', '<span class="tag ok">Success</span>'); })))); }
  function vCart() {
    var lines = S.cart.map(function (l) { var p = prod(l.id); return { id: p.id, n: p.n, p: p.p, q: l.q, img: p.img, life: p.life }; }), sub = lines.reduce(function (a, l) { return a + l.p * l.q; }, 0);
    return shell(pageH('Cart') + (lines.length ? '<div class="card">' + lines.map(function (l) { return '<div class="prod"><span class="pthumb' + (l.life ? '' : ' shot') + '"><img src="' + l.img + '" alt=""></span><span class="tx" style="flex:1;min-width:0"><b style="display:block">' + esc(l.n) + '</b><span class="muted" style="font-size:.82rem">' + money(l.p) + ' each</span></span><span class="qty"><button data-act="qty" data-k="' + l.id + '" data-d="-1" aria-label="One less">−</button><span>' + l.q + '</span><button data-act="qty" data-k="' + l.id + '" data-d="1" aria-label="One more">+</button></span></div>'; }).join('') + '</div><div class="card pad" style="margin-top:1rem"><div class="sum"><div class="tot"><span>Subtotal</span><span>' + money(sub) + '</span></div></div></div><div class="foot-bar"><button class="btn" data-act="checkout">Checkout</button></div>' : '<div class="card empty">' + I.cart + '<p>Your cart is empty.</p>' + L('/allproduct', 'Start shopping', 'btn sm', ' style="margin-top:1rem"') + '</div>'), { back: '/allproduct' });
  }
  var SET = [['Account', '/settings/userprofile', 'user'], ['Notification', '/settings/notification', 'bell'], ['Manage Subscription', '/settings/managesubscription', 'money'], ['Payment Information', '/settings/paymentinformation', 'lock'], ['Payment History', '/settings/paymenthistory', 'doc'], ['Change Password', '/settings/changepassword', 'lock'], ['Legal', null, 'doc'], ['Language', null, 'gear', 'English'], ['Link Google Account', '/settings/admin', 'user'], ['Update Product Price', '/settings/admin', 'money']];
  function vSettings() {
    return shell(pageH('Settings') + '<div class="card pad me-c"><img class="avatar" src="' + ME.photo + '" alt=""><div><h2>' + ME.name + '</h2><p class="muted">' + ME.email + '</p></div>' + L('/settings/userprofile', 'Edit', 'btn ghost sm') + '</div>' +
      '<div class="seg seg-l" role="group" aria-label="View as"><button data-act="mode" data-k="dist" aria-pressed="' + (S.mode !== 'admin') + '">Distributor</button><button data-act="mode" data-k="admin" aria-pressed="' + (S.mode === 'admin') + '">Admin</button></div>' +
      list(SET.map(function (s) { return row(I[s[2]], s[0], s[3] || '', '', s[1]); })) + '<p class="note" style="text-align:center;margin-top:1.2rem">App version beta-1.7.0 · V11.2 preview</p><div style="margin-top:1rem"><button class="btn ghost block" data-act="logout">Log out</button></div>');
  }
  function setPage(t, body, foot) { return shell(pageH(t) + body + (foot ? '<div class="foot-bar">' + foot + '</div>' : ''), { back: '/settings/menu' }); }
  var PLANS2 = [['Basic · Getting Started', 'Free', 'For new Legacy members ready to build a strong business foundation.'], ['Builder · Business Accelerator', '$50/mo', 'For business builders ready to scale with mentorship, training and personalized intelligence systems.'], ['Pro · Automation Mastery', '$75/mo', 'For leaders ready to operate at a professional level with advanced automation and curated lead systems.'], ['Cancel Subscription', '', 'Cancelling logs you out and you won’t be able to log back in.']];
  var planI = 0;
  var NOTES = ['07/29/2024 - 07:12', '07/29/2024 - 07:12', '07/31/2024 - 05:10', '08/01/2024 - 04:09', '08/05/2024 - 05:32'];
  var ntTab = 'Unread';
  var EHCT = EHC, STOR = ['PDF', 'Images', 'Video', 'Audio'];
  var VIEWS = {
    '/': function () { return S.mode === 'admin' ? vAdmin() : vDash(); }, '/admin': vAdmin,
    '/training/entreprenuership': vTraining, '/training/tutorial': vLibrary, '/training/leadershiplive': vLive, '/events/list': vEvents,
    '/businesspartners': vPartners, '/businessbuilding/invites': vReports, '/gohighlevel': vProspect, '/sendinvite/newinvite': vShare, '/businessPartners/invitemember': vNewMember,
    '/businesspartners/resources': vResources, '/businesspartners/activatemembers': vActivate, '/businesspartners/memberstree': vTree,
    '/allproduct': vStore, '/allproduct/orderhistory': vOrders, '/allproduct/updateproduct/387': vProduct, '/categories': vCats, '/cart': vCart, '/settings/menu': vSettings,
    '/settings/userprofile': function () { return setPage('Personal Info', '<div class="card pad me-c"><img class="avatar" src="' + ME.photo + '" alt=""><div><h2>' + ME.name + '</h2></div>' + demoBtn('Sync Synergy Profile', 'Demo: syncing happens on the live app.', 'ghost sm') + '</div>' + chap('Member Details (Legacy)', '<div class="form2">' + field('First name') + field('Last name') + field('Phone/Mobile', '', 'tel') + field('Username') + field('Email', '', 'email') + field('Date of Birth', 'MM/DD/YYYY') + '</div>') + chap('Income Goals', '<div class="form2">' + field('Target Income Amount', '$') + field('Target Date', 'MM/DD/YYYY') + '</div>') + chap('Distributor Information (Synergy)', '<div class="form2">' + field('Name') + field('Sponsor') + field('Sponsor’s Synergy ID') + field('Personal Synergy ID') + '</div>') + chap('Mailing Address', '<div class="form2">' + field('Address') + field('City') + field('State') + field('Zipcode') + '</div><label class="check"><input type="checkbox" checked><span>Billing address is the same as mailing address</span></label>') + chap('Authorization for Direct Deposit', list([row(I.doc, 'Download Authorization Deposit Form')])), demoBtn('Save & return to settings', 'Demo: nothing was saved.')); },
    '/settings/admin': function () { return setPage('Admin Settings', list([row(I.money, 'Product Prices', '', demoBtn('Update', 'Demo: prices update on the live app.', 'ghost sm')), row(I.user, 'Google', '', demoBtn('Google Sign in', 'Demo: sign-in is on the live app.', 'ghost sm'))])); },
    '/settings/personalurl': function () { return setPage('Personal URL', field('Personal URL', 'your-name') + list([row(I.share, 'View PURL')]), demoBtn('Update & return to settings', 'Demo: nothing was saved.')); },
    '/settings/synergyaccount': function () { return setPage('Synergy & Legacy Sync', '<p class="lede" style="margin:0 0 1.2rem">Enter your Synergy WorldWide email and password so the app is connected. This will not change your Legacy App login.</p>' + field('Email', '', 'email') + field('Password', '', 'password'), demoBtn('Confirm', 'Demo: nothing was sent.')); },
    '/settings/notification': function () { return setPage('Notification', chap('Preferences', '<div class="list"><button class="li" aria-pressed="true"><span class="num done">' + I.check.replace('<svg', '<svg width="18" height="18"') + '</span><span class="tx"><b>Receive notification</b></span></button><button class="li" data-act="demo" data-k="Demo: preferences change on the live app."><span class="num"></span><span class="tx"><b>Unsubscribe from notification</b></span></button></div>').replace('class="chapter"', 'class="chapter" style="margin-top:0"') + chap('Recent Notifications', '<div class="card empty">' + I.bell + '<p>Nothing recent.</p></div>')); },
    '/settings/subscription': function () { return setPage('Cancel Subscription', '<p class="lede" style="margin:0">Cancelling logs you out and you won’t be able to log back in.</p>', L('/settings/menu', 'Nevermind', 'btn ghost') + demoBtn('Cancel subscription', 'Demo: nothing was cancelled.')); },
    '/settings/managesubscription': function () { return setPage('Manage Subscription', PLANS2.map(function (p, i) { return '<button class="pack" data-act="plan2" data-k="' + i + '" aria-pressed="' + (planI === i) + '"><span class="rd"></span><h3>' + p[0] + '</h3>' + (p[1] ? '<div class="pp">' + p[1] + '</div>' : '') + '<p>' + p[2] + '</p></button>'; }).join(''), demoBtn('Save Changes', 'Demo: plan changes are made on the live app.')); },
    '/settings/paymentinformation': function () { return setPage('Payment Information', chap('New Card', '<div class="cc">' + field('Card number', '0000 0000 0000 0000') + '<div class="form2">' + field('Expires', 'MM/YY') + field('CVV', '123') + '</div></div><div class="form2" style="margin-top:1rem">' + field('Address') + field('City') + field('State') + field('Zip Code') + '</div><p class="note">Demo — don’t enter a real card. Nothing is saved or charged.</p>').replace('class="chapter"', 'class="chapter" style="margin-top:0"') + chap('Existing Cards', '<div class="card empty">' + I.lock + '<p>No saved cards.</p></div>')); },
    '/settings/paymenthistory': function () { return setPage('Payment History', '<div class="card empty">' + I.doc + '<p>No payments yet.</p></div>'); },
    '/settings/changepassword': function () { return setPage('Change Password', field('New Password', '', 'password') + field('Repeat New Password', '', 'password'), demoBtn('Update & return to settings', 'Demo: your password was not changed.')); },
    '/settings/youtubechannels': function () { return setPage('YouTube Channels', '<div class="card empty">' + I.play + '<p>No channels linked.</p></div>'); },
    '/notifications': function () { return shell(pageH('Notifications', '', demoBtn('Mark as Read', 'Demo: nothing changed.', 'ghost sm')) + '<div class="pill-row">' + ['Unread', 'Read'].map(function (t) { return '<button class="pill" data-act="nt" data-k="' + t + '" aria-pressed="' + (ntTab === t) + '">' + t + '</button>'; }).join('') + '</div>' + (ntTab === 'Read' ? list(NOTES.map(function (d) { return row(I.bell, 'Distributor Added', 'A team member has been added as distributor. Add them to your downline to finalize.<br>' + d); })) : '<div class="card empty">' + I.bell + '<p>No unread notifications.</p></div>')); },
    '/email/new': function () { return shell(pageH('New Blast') + '<div class="field"><span>Blast type</span><div class="plats"><button class="plat" aria-pressed="true">Message</button><button class="plat" aria-pressed="false">Email</button></div></div><label class="field"><span>Menu: navigate to <span class="muted" style="font-weight:400">optional</span></span><select>' + ['None', 'Dashboard', 'Benefits', 'Events', 'New Member', 'Settings', 'Notifications', 'Partners/Custs', 'Reports', 'Prospect Mgmt', 'Share Tool', 'Live Broadcast', 'Entrepreneurship', 'Library', 'All Products', 'My Subscription', 'Order History'].map(function (o) { return '<option>' + o + '</option>'; }).join('') + '</select></label>' + field('To') + field('Title') + '<label class="field"><span>Message</span><textarea></textarea></label><div class="foot-bar">' + demoBtn('Send', 'Demo: no blast was sent.') + '</div>'); },
    '/email/campaigns': function () { return shell(pageH('Email Campaigns', '', L('/email/newcampaign/29', '+ New', 'btn sm')) + list([row(I.mail, 'EHC (Elite Health Challenge)', '1 Product · 11 Emails · 2 Drafts', '', '/email/camapign/12'), row(I.sms, 'SMS Campaigns', '', '', '/email/smscampaigns')])); },
    '/email/manualemail': function () { return shell(pageH('Send Email Template') + '<label class="field"><span>Email type</span><select>' + ['Campaign', 'Reset Password', 'Welcome Email', 'Training Completed', 'Email Verification'].map(function (o) { return '<option>' + o + '</option>'; }).join('') + '</select></label><label class="field"><span>Campaign</span><select><option>Select campaign</option>' + EHCT.map(function (t) { return '<option>EHC: ' + esc(t) + '</option>'; }).join('') + '</select></label>' + field('To', 'name@example.com', 'email') + '<div class="foot-bar">' + demoBtn('Send', 'Demo: no email was sent.') + '</div>'); },
    '/email/smscampaigns': function () { return shell(pageH('SMS Campaigns') + '<div class="card empty">' + I.sms + '<p><b style="color:var(--ink)">No SMS campaigns yet</b><br>SMS campaigns you create will show up here.</p></div>', { back: '/email/campaigns' }); },
    '/email/camapign/12': function () { return shell(pageH('EHC (Elite Health Challenge)', 'A 21–30 day kit of nutrition for the microbiome, with a guided email each step.') + '<div class="plats" style="margin-bottom:1.2rem">' + ['Send Preview', 'Send Manual Email', 'Email Blast', 'Edit'].map(function (a, i) { return demoBtn(a, '', 'sm' + (i ? ' ghost' : '')); }).join('') + '</div>' + list(EHCT.map(function (t, i) { return row('<b>' + EHC_DAY[i] + '</b>', esc(t), 'Day ' + EHC_DAY[i], '<span class="tag">Scheduled</span>'); })) + chap('Drafts', list([row('<b>—</b>', 'Draft 1', '', '<span class="tag grey">Draft</span>'), row('<b>—</b>', 'Draft 2', '', '<span class="tag grey">Draft</span>')])), { back: '/email/campaigns' }); },
    '/email/newcampaign/29': function () { return shell(pageH('New Campaign') + list([row(I.plus, 'Add product(s)')]) + '<label class="field" style="margin-top:1rem"><span>Internal description</span><textarea placeholder="Description"></textarea></label>' + chap('Emails', list([row('<b>1</b>', 'Email Subject', 'This is your initial email · day 1'), row(I.plus, 'Add Email Sequence')])) + '<div class="foot-bar">' + demoBtn('Save & Publish', 'Demo: nothing was published.') + '</div>', { back: '/email/campaigns' }); },
    '/storage': function () { return shell(pageH('Storage') + '<div class="td-kpis k4">' + STOR.map(function (s) { return '<div class="td-kpi"><small>' + s + '</small><b>0</b></div>'; }).join('') + '</div>' + chap('Files', '<div class="card empty">' + I.folder + '<p>No files yet.</p></div>', '<span>Last modified</span>')); },
    '/achievements/awards': function () { return shell(pageH('Additional Awards') + list(AWARDS.map(function (a) { return row(I.trophy, a[0], a[1]); }))); },
    '/achievements/levels': function () { return shell(pageH('Achievement Levels', '', S.mode === 'admin' ? demoBtn('+ New', '', 'sm') : '') + '<div class="list lv">' + LEVELS.map(function (l, i) { return '<div class="li' + (i === 0 ? ' here' : '') + '"><span class="num' + (i === 0 ? ' done' : '') + '">' + (i === 0 ? 'T' : i) + '</span><span class="tx"><b>' + l + '</b><span>' + (i ? 'Achievement Level ' + i : 'Certification Level') + ' · ' + LEVEL_REQ[i] + '</span></span>' + (i === 0 ? '<span class="tag">You</span>' : '') + '</div>'; }).join('') + '</div>'); },
    '/achievements/bonuspathredeem': function () { var b = [['Business Builder Bonus', 'Earn $200 2x2 bonus.'], ['Team Leader-Plus Bonus', 'Earn $1,300 bonus.'], ['Team Manager-Plus Bonus', 'Earn $4,000 bonus.']]; return shell(pageH('Bonus Path Availability', 'Legacy Network Customers · 73 members') + [1, 2, 3, 4].map(function (n) { return chap('Member 0' + n, list(b.map(function (x, i) { return row(I.money, x[0], x[1], '<span class="tag ' + (i ? 'grey">Available' : 'ok">Requested') + '</span>'); })), '<span>member0' + n + '@redacted.invalid</span>'); }).join('')); },
    '/ads': function () { return shell(pageH('Ads', 'Choose individual products or packages below.') + list([row(I.shop, 'View Now', '', '', '/allproduct')]), { back: '/allproduct' }); },
    '/autoship': function () { return shell(pageH('Autoship Pack') + list([row(I.shop, 'e9 - 6 Pack', 'SU72136 · 150 CV · 1 qty', '<span class="end">$200</span>'), row(I.shop, 'Metabolic LDL', 'SU94217 · 25 CV · 2 qty', '<span class="end">$39</span>')])); },
    '/customer': function () { return shell(pageH('Customers') + custList()); },
    '/legacy-users': function () { return shell(pageH('Legacy Users (0)') + table(['ID', 'Name', 'Email / Phone', 'Synergy ID', 'Status', 'Subscribed', 'Tier'], [])); },
    '/legacy-subscriber': function () { return shell(pageH('Billing Schedule', 'September 2026') + table(['ID', 'Name', 'Email', 'Billing schedule'], [['13', 'Sample Subscriber A', '•••••@redacted.invalid', '09/10/2026'], ['51', 'Sample Subscriber B', '•••••@redacted.invalid', '09/09/2026']]), { back: '/admin' }); },
    '/logger': function () { return shell(pageH('App Activities') + table(['Url', 'Method', 'Status', 'User', 'Date'], [['/api/v2/event/list', 'GET', '200', 'William Sharp', '1 minute ago'], ['/api/v2/productratingreview/getmaxrating', 'GET', '200', 'Unauthenticated', '9 minutes ago'], ['/api/v2/training/progress/user/62', 'GET', '200', 'Sample User', '12 minutes ago'], ['/api/v2/user/notificationmsg/total_unread', 'GET', '200', 'William Sharp', '1 hour ago']]), { back: '/admin' }); }
  };

  /* ---------- mount + router ---------- */
  var lastP = null;
  function mount(html, p) {
    var cur = app.firstElementChild, kind = '';
    if (lastP !== null && lastP !== p) { var da = lastP.split('/').length, db = p.split('/').length; kind = groupOf(lastP.split('?')[0]) !== groupOf(p.split('?')[0]) ? 'in-tab' : db > da ? 'in-fwd' : db < da ? 'in-back' : 'in-tab'; }
    if (cur && cur.classList.contains('shell') && html.lastIndexOf('<div class="shell', 0) === 0) {
      var t = document.createElement('div'); t.innerHTML = html; var n = t.firstElementChild;
      ['.top', 'main', '.menu'].forEach(function (q) { var o = $(q, cur), sc = q === '.menu' ? $('.menu-s', o).scrollTop : 0; cur.replaceChild($(q, n), o); if (q === '.menu') $('.menu-s', cur).scrollTop = sc; });
      var nt = $('.tabs', n), ot = $('.tabs', cur);
      if (nt.getAttribute('data-set') !== ot.getAttribute('data-set')) cur.replaceChild(nt, ot);
      else { var na = $$('a', nt), ni = nt.getAttribute('data-i'), moved = +ni > -1 && ni !== ot.getAttribute('data-i');
        $$('a', ot).forEach(function (x, i) { if (na[i].hasAttribute('aria-current')) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
        ot.setAttribute('data-i', ni); if (+ni < 0) ot.setAttribute('data-none', ''); else { ot.removeAttribute('data-none'); ot.style.setProperty('--i', ni); }
        if (moved) { var l = $('.lens', ot); l.classList.remove('mv'); void l.offsetWidth; l.classList.add('mv'); } }
    } else app.innerHTML = html;
    var mn = $('main', app); if (mn && kind) mn.classList.add(kind);
    root.classList.toggle('drawer', drawer); lastP = p;
  }
  function render() {
    var p = path(), m;
    if (p === '/login') { if (authed()) return go('/', true); app.innerHTML = vLogin(); lastP = null; return; }
    if (!authed()) return go('/login', true);
    var v = VIEWS[p] || ((m = p.match(/^\/training\/session\/edit\/(\d+)$/)) && function () { return vSession(+m[1]); });
    if (!v) return go('/', true);
    mount(v(), full());
    document.title = 'Legacy Network V11.2';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-go]');
    if (a && !e.metaKey && !e.ctrlKey) { e.preventDefault(); drawer = false; var to = a.getAttribute('data-go'); if (to === full()) { render(); return; } go(to); return; }
    var b = e.target.closest('[data-act]'); if (!b) return;
    var act = b.getAttribute('data-act'), k = b.getAttribute('data-k');
    if (act === 'drawer') { drawer = !drawer; root.classList.toggle('drawer', drawer); }
    else if (act === 'demo') toast(k);
    else if (act === 'lesson') { S.done[k] = !S.done[k]; save(); render(); if (S.done[k]) toast('Nice work. Lesson marked done.'); }
    else if (act === 'lib') { libTab = k; render(); } else if (act === 'iq') { iqTab = k; render(); } else if (act === 'st') { stTab = k; render(); } else if (act === 'nt') { ntTab = k; render(); } else if (act === 'plan2') { planI = +k; render(); }
    else if (act === 'sh') { var kv = k.split(':'), keep = { n: ($('#s-name') || {}).value, c: ($('#s-contact') || {}).value, m: ($('#s-msg') || {}).value }; if (kv[0] === 'by') SH.by = kv[1]; else { var arr = SH[kv[0]], val = kv[0] === 'sel' ? +kv[1] : kv[1], ix = arr.indexOf(val); if (ix > -1) arr.splice(ix, 1); else arr.push(val); } var y = window.scrollY; render(); window.scrollTo(0, y); if ($('#s-name')) { $('#s-name').value = keep.n || ''; $('#s-contact').value = keep.c || ''; $('#s-msg').value = keep.m || ''; } }
    else if (act === 'shsend') { var nm = ($('#s-name').value || '').trim(); if (!nm) return toast('Add their name.'); if (!SH.sel.length) return toast('Pick something to share.'); S.shares.unshift({ name: nm, contact: $('#s-contact').value.trim() || '—', date: today(), stage: 0, hash: rid(16) }); save(); SH = { by: 'Text', soc: [], sel: [] }; toast('Demo: saved to your reports. Nothing was sent.'); go('/businessbuilding/invites'); }
    else if (act === 'add') { var l = S.cart.filter(function (x) { return x.id === +k; })[0]; if (l) l.q++; else S.cart.push({ id: +k, q: 1 }); save(); render(); toast(prod(+k).n + ' added to cart'); }
    else if (act === 'qty') { S.cart.forEach(function (x) { if (x.id === +k) x.q = Math.max(0, x.q + +b.getAttribute('data-d')); }); S.cart = S.cart.filter(function (x) { return x.q > 0; }); save(); render(); }
    else if (act === 'checkout') { var tot = S.cart.reduce(function (a, x) { return a + prod(x.id).p * x.q; }, 0); S.orders.unshift({ no: 'LN' + Math.floor(100000 + Math.random() * 900000), total: tot, ts: Date.now() }); S.cart = []; save(); toast('Demo order placed. No card was charged.'); go('/allproduct/orderhistory'); }
    else if (act === 'mode') { S.mode = k; save(); go(k === 'admin' ? '/admin' : '/'); }
    else if (act === 'logout') { setAuthed(false); S.mode = 'dist'; save(); drawer = false; root.classList.remove('drawer'); go('/login'); }
  });
  document.addEventListener('submit', function (e) { if (!e.target.closest('[data-form=login]')) return; e.preventDefault(); setAuthed(true); go(S.mode === 'admin' ? '/admin' : '/'); });
  var lastY = 0;
  window.addEventListener('scroll', function () { var y = Math.max(0, window.scrollY || 0); root.classList.toggle('scrolled', y > 6); if (Math.abs(y - lastY) > 8) { root.classList.toggle('tmin', y > lastY && y > 140); lastY = y; } }, { passive: true });
  render();
})();
