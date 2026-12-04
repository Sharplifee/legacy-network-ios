/* Legacy Network V11 member app. Demo only: nothing is sent, posted or charged; data lives in this browser. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement, app = document.getElementById('app');
  /* Version (same as the website's Settings): original, boomers (50+), millennials. Same facts, different look, words and emphasis. */
  var GENS = [{ k: 'original', n: 'Original', d: 'The standard Legacy app.' }, { k: 'boomers', n: 'Boomers · 50+', d: 'Larger print, plain words, and a guided share each day.' }, { k: 'millennials', n: 'Millennials', d: 'Bold and quick. The content library right on your home screen.' }];
  var GEN = 'original';
  try { GEN = localStorage.getItem('ln-gen') || 'original'; } catch (e) {}
  if (!/^(original|boomers|millennials)$/.test(GEN)) GEN = 'original';
  root.dataset.gen = GEN;
  function G(o, b, m) { return GEN === 'boomers' ? b : GEN === 'millennials' ? m : o; }
  /* Boomers and Millennials are separate apps (app-b.js, app-m.js) that share this file's data, state and deep pages. */
  function VAR() { return GEN !== 'original' && window.LNG && window.LNG[GEN] ? window.LNG[GEN] : null; }

  /* ---------- state ---------- */
  var KEY = 'lnv11';
  var S = { done: {}, shares: [], cart: [], orders: [], bd: {}, mode: 'dist', seen: {} };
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
  var I = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    learn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8.5 12 4l10 4.5L12 13z"/><path d="M6 10.5V15c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
    grow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="19" r="2.2"/><circle cx="19" cy="19" r="2.2"/><path d="M12 7.2v4.3M12 11.5 5.8 17M12 11.5l6.2 5.5"/></svg>',
    shop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/><path d="M2.5 3.5h2.6l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 7.5H6"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    funnel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 4h18l-7 8v6l-4 2v-8z"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    quote: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 7h4v4H8.5c0 2 1 3 2.5 3.5V17c-3-.5-5-2.8-5-6.5zm8 0h4v4h-2.5c0 2 1 3 2.5 3.5V17c-3-.5-5-2.8-5-6.5z"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 20h8"/></svg>',
    money: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.9 2.5 2.1-1 2-2.5 2c-1.2 0-2.1-.5-2.6-1.3M12 6.5v11"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>',
    sms: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h16v11H8l-4 3z"/><path d="M8 10h8M8 13h5"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3.8"/><path d="M4.5 20c1.2-3.6 4-5.4 7.5-5.4s6.3 1.8 7.5 5.4"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>'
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

  /* ---------- sharing ---------- */
  var DM = [{ k: 'sms', n: 'Text', c: '#34C759' }, { k: 'whatsapp', n: 'WhatsApp', c: '#25D366' }, { k: 'line', n: 'LINE', c: '#06C755' }, { k: 'email', n: 'Email', c: '#3171CC' }];
  var SOC = [{ k: 'instagram', n: 'Instagram', c: '#D62976' }, { k: 'facebook', n: 'Facebook', c: '#1877F2' }, { k: 'tiktok', n: 'TikTok', c: '#111' }];
  var PN = { sms: 'Text', whatsapp: 'WhatsApp', line: 'LINE', email: 'Email', instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok' };
  var D = { step: 0, aud: GEN === 'millennials' ? 'younger' : 'older', cult: 'us', name: '', contact: '', method: 'sms', social: [], sel: [], tab: 'bfun', msg: '', video: '', cap: {}, pvTab: null, when: 'now', date: '', time: 540, hash: null };
  function resetDraft() { D = { step: 0, aud: GEN === 'millennials' ? 'younger' : 'older', cult: 'us', name: '', contact: '', method: 'sms', social: [], sel: [], tab: 'bfun', msg: '', video: '', cap: {}, pvTab: null, when: 'now', date: '', time: 540, hash: null }; }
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
  var path = function () { return location.pathname.replace(/\/+$/, '') || '/'; };
  function go(p, replace) { if (replace) history.replaceState({}, '', p); else history.pushState({}, '', p); render(); window.scrollTo(0, 0); }
  window.addEventListener('popstate', render);
  function tabs(active) {
    function t(href, key, label, ic) { return '<a href="' + href + '" data-go' + (active === key ? ' aria-current="page"' : '') + '>' + I[ic] + '<span>' + label + '</span></a>'; }
    if (S.mode === 'admin') return '<nav class="tabs" aria-label="Main">' + t('/today', 'today', 'Today', 'home') + t('/admin/campaigns', 'campaigns', 'Campaigns', 'mail') + t('/learn', 'learn', 'Learn', 'learn') + t('/grow', 'grow', 'Team', 'grow') + t('/me', 'me', 'Me', 'user') + '</nav>';
    return '<nav class="tabs" aria-label="Main">' + t('/today', 'today', G('Today', 'Home', 'Today'), 'home') + t('/learn', 'learn', G('Learn', 'Lessons', 'Learn'), 'learn') +
      '<a href="/share" data-go class="share-tab"' + (active === 'share' ? ' aria-current="page"' : '') + ' aria-label="Share"><span>' + I.share + '</span><em class="sr">Share</em></a>' +
      t('/grow', 'grow', G('Grow', 'People', 'Team'), 'grow') + t('/shop', 'shop', G('Shop', 'Store', 'Shop'), 'shop') + '</nav>';
  }
  function top(title, opt) {
    opt = opt || {};
    var n = cartCount();
    return '<header class="top">' + (opt.back ? '<a class="back" href="' + opt.back + '" data-go>' + I.back + (opt.backLabel || 'Back') + '</a><span class="t"></span>' : '<span class="t">' + esc(title) + '</span>') +
      (opt.cart ? '<a class="ico-btn" href="/cart" data-go aria-label="Cart, ' + n + ' items">' + I.cart + (n ? '<b>' + n + '</b>' : '') + '</a>' : '') +
      '<a class="ico-btn" href="/notifications" data-go aria-label="Notifications">' + I.bell + (S.seen.notifs ? '' : '<b class="dot"></b>') + '</a>' +
      '<a href="/me" data-go aria-label="Your account"><img class="avatar" src="' + ME.photo + '" alt=""></a></header>';
  }
  function shell(active, title, body, opt) { var V = VAR(); if (V && V.shell) return V.shell(active, title, body, opt || {}); return '<div class="shell"><img class="rail-logo" src="/img/logo-blue.png" alt="Legacy Network">' + top(title, opt) + '<main id="main">' + body + '</main>' + tabs(active) + '</div>'; }
  function pageH(eyebrow, h, p) { return '<div class="page-h">' + (eyebrow ? '<span class="eyebrow">' + eyebrow + '</span>' : '') + '<h1>' + h + '</h1>' + (p ? '<p>' + p + '</p>' : '') + '</div>'; }
  function ch(n, label) { return '<span class="eyebrow"><i>' + n + '</i>' + label + '</span>'; }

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
    var ni = nextSession(), s = SESSIONS[ni], dc = doneCount(ni), pct = Math.round(dc / s.lessons.length * 100);
    var inv = S.shares.length, opened = S.shares.filter(function (x) { return (x.stage || 0) >= 1; }).length;
    var people = S.shares.filter(function (x) { return (x.stage || 0) >= 1; }).map(function (x) { return { name: x.name, stage: x.stage, date: x.date, real: 1 }; })
      .concat(SAMPLE_INVITES).sort(function (a, b) { return b.stage - a.stage; }).slice(0, 4);
    var hot = people[0];
    var mv = (S.moves && S.moves[dayKey()]) || {};
    var MOVES = [
      { k: 'learn', tag: 'Training · ' + s.min + ' min', tone: 'blue', t: (dc ? 'Finish ' : 'Start ') + s.label, why: 'Your next session. ' + dc + ' of ' + s.lessons.length + ' lessons done.', href: '/learn/' + ni, cta: dc ? 'Continue' : 'Begin' },
      { k: 'follow', tag: G('Ready now', 'Has a question', 'Hot lead'), tone: 'hot', t: G('Follow up with ', 'Say hello to ', 'Hit up ') + hot.name, why: STAGES[hot.stage] + ' on ' + hot.date + '. ' + G('Reach out while it’s fresh.', 'A friendly note now is perfect timing.', 'Strike while it’s warm.'), href: '/grow', cta: 'Open' },
      { k: 'share', tag: G('Two minutes', 'Easy', 'Two minutes'), tone: 'gold', t: G('Invite one new person', 'Share something helpful with one person', 'Send one thing from the library'), why: G('Pick what they care about and we write the message in your voice.', 'Choose who. We write a kind note for you to send by text or email.', 'It’s already made. Pick it, tweak it, send it.'), href: '/share', cta: G('Share', 'Start', 'Send') }
    ];
    var done = MOVES.filter(function (m) { return mv[m.k]; }).length, C = 2 * Math.PI * 52, off = C * (1 - done / 3);
    var streak = (S.streak || 6), cv = 1140, goal = 1500, cvp = Math.round(cv / goal * 100);
    var ehc = ehcCur(), ehcToday = S.ehcLast === dayKey();
    var spark = [12, 18, 9, 26, 22, 31, 38], mx = Math.max.apply(null, spark);
    var pts = spark.map(function (v, i) { return (i * (120 / (spark.length - 1))).toFixed(1) + ',' + (34 - v / mx * 30).toFixed(1); }).join(' ');
    var ans = askI > -1 ? ASKS[askI][1].replace('{m}', s.min) : '';

    var hero = '<section class="td-hero">' + (window.LXL ? '<span class="td-globe" aria-hidden="true">' + LXL.svg(1, 260) + '</span>' : '') +
      '<div class="td-hero-tx"><span class="eyebrow light">' + greet + ', ' + esc(ME.first) + '</span>' +
      '<h1>' + (GEN === 'boomers' ? (done === 3 ? 'All done for today. <em>Well done.</em>' : 'Here is your simple <em>list for today.</em>') : done === 3 ? 'All three done. <em>That’s a win.</em>' : (3 - done) + (3 - done === 1 ? ' move' : ' moves') + ' and you’re <em>done today.</em>') + '</h1>' +
      '<div class="td-chips"><span class="td-chip fire">' + I.trophy + streak + '-day streak</span><span class="td-chip">' + I.cal + 'Day ' + ehc + ' of 21</span></div>' +
      '<div class="td-rank"><div class="td-rank-h"><span>Star → Bronze</span><b>' + (goal - cv).toLocaleString() + ' CV to go</b></div><div class="td-rank-bar"><i style="width:' + cvp + '%"></i></div><small>' + cv.toLocaleString() + ' of ' + goal.toLocaleString() + ' CV this month</small></div></div>' +
      '<div class="td-ring" role="img" aria-label="' + done + ' of 3 moves done today"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="tr-base"/><circle cx="60" cy="60" r="52" class="tr-val" style="stroke-dasharray:' + C.toFixed(1) + ';stroke-dashoffset:' + off.toFixed(1) + '"/></svg><span><b>' + done + '<i>/3</i></b>today</span></div></section>';

    var moves = '<section class="chapter">' + ch('01', G('Your moves today', 'Your list for today', 'Today’s game plan')) + '<div class="td-moves">' + MOVES.map(function (m, i) {
      var d = !!mv[m.k];
      return '<div class="td-move ' + m.tone + (d ? ' done' : '') + '"><button class="td-check" data-act="move" data-k="' + m.k + '" aria-pressed="' + d + '" aria-label="Mark done: ' + esc(m.t) + '">' + I.check + '</button>' +
        '<div class="td-move-tx"><span class="td-tag">' + esc(m.tag) + '</span><b>' + esc(m.t) + '</b><span>' + esc(m.why) + '</span></div>' +
        '<a class="btn sm td-go" href="' + m.href + '" data-go>' + m.cta + '</a></div>';
    }).join('') + '</div></section>';

    var ready = '<section class="chapter">' + ch('02', G('Ready for you', 'People who replied', 'Who’s interested')) + '<div class="td-people">' + people.map(function (p) {
      var heat = [0, 34, 67, 100][p.stage] || 10, ini = p.name.replace('Sample Contact ', '').charAt(0);
      return '<a class="td-person" href="/grow" data-go><span class="td-av">' + esc(ini) + '</span><b>' + esc(p.name) + '</b><span>' + esc(STAGES[p.stage]) + '</span>' +
        '<span class="td-heat" aria-label="Interest ' + heat + '%"><i style="width:' + heat + '%"></i></span><small>' + esc(p.date) + (p.real ? '' : ' · sample') + '</small></a>';
    }).join('') + '</div></section>';

    var nums = '<section class="chapter">' + ch('03', G('This month', 'Your month', 'This month')) + '<div class="td-kpis">' +
      '<div class="td-kpi big"><small>Earned</small><b>$57.25</b><svg class="td-spark" viewBox="0 0 120 36" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + pts + '"/></svg><span class="up">Last 7 weeks</span></div>' +
      '<div class="td-kpi"><small>Invites sent</small><b>' + inv + '</b></div><div class="td-kpi"><small>Opened</small><b>' + opened + '</b></div>' +
      '<div class="td-kpi"><small>Your level</small><b class="sm">Training</b></div></div></section>';

    var dots = ''; for (var i = 1; i <= 21; i++) dots += '<i class="' + (i < ehc || (i === ehc && ehcToday) ? 'on' : i === ehc ? 'now' : '') + '">' + i + '</i>';
    var health = '<section class="chapter">' + ch('04', 'Elite Health Challenge') + '<div class="td-ehc"><div class="td-ehc-h"><div><b>Day ' + ehc + ' of 21</b><span>' + esc(ehcNext(ehc)) + '</span></div>' +
      '<button class="btn sm ' + (ehcToday ? 'ok' : 'blue') + '" data-act="ehc"' + (ehcToday ? ' disabled' : '') + '>' + (ehcToday ? 'Checked in' : 'Check in') + '</button></div><div class="td-days">' + dots + '</div></div></section>';

    var ask = '<section class="chapter">' + ch('05', G('Ask Legacy', 'Ask a question', 'Ask Legacy')) + '<div class="td-ask"><div class="td-ask-chips">' + ASKS.map(function (a, i) {
      return '<button class="pill" data-act="ask" data-k="' + i + '" aria-pressed="' + (askI === i) + '">' + esc(a[0]) + '</button>'; }).join('') + '</div>' +
      (ans ? '<div class="td-ans">' + I.info + '<p>' + esc(ans) + '</p></div>' : '<p class="td-ask-hint">Tap a question. Answers come from your numbers and Legacy’s training.</p>') + '</div></section>';

    var up = '<section class="chapter">' + ch('06', 'Coming up') + '<div class="list"><a class="li" href="/learn/events" data-go><span class="pthumb"><img src="' + EVENTS[0].img + '" alt=""></span><span class="tx"><b>' + esc(EVENTS[0].t) + '</b><span>' + EVENTS[0].d + ' · ' + EVENTS[0].at + '</span></span>' + I.chev + '</a></div></section>';

    var topBlock = '';
    if (GEN === 'boomers') {
      var pool = [512, 541, 511, 552, 516, 542], dn = new Date().getDate(), picks = [0, 1, 2].map(function (j) { return item(pool[(dn + j * 2) % pool.length]); });
      topBlock = '<section class="chapter gd">' + ch('Today', 'Your share for today') + '<div class="gd-card"><p class="gd-q">Which one would you like to share today?</p><p class="gd-s">Pick one and I will write a kind note for you. You choose who gets it, and you can send it by text or email.</p><div class="gd-opts">' +
        picks.map(function (it) { return '<button class="gd-opt" data-act="qs" data-k="' + it.id + '"><span class="pthumb' + (isShot(it.img) ? ' shot' : '') + '"><img src="' + it.img + '" alt=""></span><span class="gd-t"><b>' + esc(it.t) + '</b><span>' + esc(cat(it.c).n) + '</span></span>' + I.chev + '</button>'; }).join('') +
        '</div><p class="gd-foot">Step 1 of 3 · about two minutes · nothing is posted online</p></div></section>';
    } else if (GEN === 'millennials') {
      topBlock = '<section class="chapter ml">' + ch('Library', 'Grab & send') + '<div class="ml-strip">' + LIB.slice(2, 10).concat(LIB.slice(0, 2)).map(function (it) {
        return '<button class="ml-card" data-act="qs" data-k="' + it.id + '"><span class="ml-img' + (isShot(it.img) ? ' shot' : '') + '"><img src="' + it.img + '" alt=""></span><b>' + esc(it.t) + '</b><span>' + esc(cat(it.c).n) + '</span></button>'; }).join('') +
        '</div><p class="ml-note">Everything’s already made. Pick one, make it yours, send. <a href="/share" data-go>Open the full library</a></p></section>';
    }
    var body = '<div class="td">' + hero + topBlock + '<div class="td-grid"><div class="td-col">' + moves + ready + ask + '</div><div class="td-col">' + nums + health + up + '</div></div></div>';
    return shell('today', 'Today', body);
  }

  /* ---------- views: learn ---------- */
  function vLearn() {
    var body = pageH('Training', 'Learn at <em>your pace.</em>', 'Nine short sessions. Most take under ten minutes.') + '<div class="list">' +
      SESSIONS.map(function (s, i) {
        var dc = doneCount(i), all = dc === s.lessons.length;
        return '<a class="li" href="/learn/' + i + '" data-go><span class="sthumb"><img src="' + s.img + '" alt="">' + (all ? '<i>' + I.check + '</i>' : '') + '</span><span class="tx"><small class="muted" style="font-size:.72rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase">' + (i === 0 ? 'Start here' : 'Session ' + i) + '</small><b>' + esc(s.t) + (s.tier ? ' <span class="tag gold">' + s.tier + '</span>' : '') + '</b><span>' + s.lessons.length + ' lessons · ' + s.min + ' min' + (dc && !all ? ' · ' + dc + ' done' : '') + '</span></span>' + I.chev + '</a>';
      }).join('') + '</div>' +
      '<section class="chapter">' + ch('More', 'Keep learning') + '<div class="list">' +
      '<a class="li" href="/learn/events" data-go><span class="ic">' + I.cal + '</span><span class="tx"><b>Events</b><span>Live calls and presentations</span></span>' + I.chev + '</a>' +
      '<a class="li" href="/learn/library" data-go><span class="ic">' + I.doc + '</span><span class="tx"><b>Library</b><span>Product and business education</span></span>' + I.chev + '</a></div></section>';
    return shell('learn', 'Learn', body);
  }
  function vSession(i) {
    var s = SESSIONS[i]; if (!s) return vLearn();
    var locked = s.tier && false;
    var body = '<img class="banner" src="' + s.img + '" alt="">' + pageH(i === 0 ? 'Start here' : 'Session ' + i, esc(s.t), s.intro || (s.lessons.length + ' lessons · about ' + s.min + ' minutes.')) +
      (s.tier ? '<p class="note" style="margin:-.6rem 0 1rem">Included with the ' + s.tier + ' plan.</p>' : '') +
      '<div class="list">' + s.lessons.map(function (l, j) {
        var d = S.done[i + '.' + j];
        return '<button class="li" data-act="lesson" data-k="' + i + '.' + j + '" aria-pressed="' + !!d + '"><span class="num' + (d ? ' done' : '') + '">' + (d ? I.check.replace('<svg', '<svg width="18" height="18"') : j + 1) + '</span><span class="tx"><b>' + esc(l[0]) + '</b><span>About ' + l[1] + ' minute' + (l[1] > 1 ? 's' : '') + (d ? ' · Done' : '') + '</span></span><span class="tag' + (d ? ' ok' : '') + '">' + (d ? 'Done' : 'Start') + '</span></button>';
      }).join('') + '</div>' + (locked ? '' : '') +
      (i + 1 < SESSIONS.length ? '<div class="foot-bar"><a class="btn ghost" href="/learn/' + (i + 1) + '" data-go>Next session</a></div>' : '');
    return shell('learn', '', body, { back: '/learn', backLabel: 'Learn' });
  }
  function vEvents() {
    return shell('learn', '', pageH('Events', 'Live calls & <em>presentations.</em>') + '<div>' + EVENTS.map(function (e) {
      return '<div class="card" style="margin-bottom:1rem"><img class="ev-img" src="' + e.img + '" alt=""><div class="pad"><b style="display:block;font-size:1.05rem">' + esc(e.t) + '</b><span class="muted" style="font-size:.85rem">' + e.d + ' · ' + e.at + '</span><p style="margin-top:.5rem;font-size:.92rem">' + esc(e.x) + '</p></div></div>'; return '<div><b>' + esc(e.t) + '</b><span>' + e.d + ' · ' + e.at + '</span><span style="margin-top:.4rem;color:var(--ink)">' + esc(e.x) + '</span></span></div>';
    }).join('') + '</div><p class="note">Zoom details are shared inside each event on the live app.</p>', { back: '/learn', backLabel: 'Learn' });
  }
  function vLibrary() {
    var rows = [['The Importance of Supplementation', 'Product Power Education', '/img/p/vitapak.webp'], ['Why Synergy', 'Product Power Education', '/img/l/globe.webp'], ['Ingredient Q&A', 'Product Power Education', '/img/p/biome-actives.webp'], ['Vitalift and Energy', 'Product Power Education', '/img/p/e9.webp'], ['Women’s Health', 'Product Power Education', '/img/l/table.webp'], ['History of ProArgi-9+', 'Product Training', '/img/p/proargi-9.webp'], ['Purify — The Elite Health Challenge', 'Product Training', '/img/p/purify-150.webp'], ['Cardiovascular Health', 'Product Usage', '/img/p/proargi-9.webp'], ['Core Nutrition', 'Product Usage', '/img/p/vitapak.webp'], ['Gut Health / Microbiome', 'Product Usage', '/img/p/biome-shake.webp'], ['Immune', 'Product Usage', '/img/p/proargi-9-proguard.webp'], ['Transition Questions and Storyline Training', 'Support document', '/img/l/table.webp']];
    return shell('learn', '', pageH('Library', 'Product & business <em>education.</em>') + '<div class="list">' + rows.map(function (r) { return '<div class="li"><span class="pthumb' + (isShot(r[2]) ? ' shot' : '') + '"><img src="' + r[2] + '" alt=""></span><span class="tx"><b>' + esc(r[0]) + '</b><span>' + r[1] + '</span></span></div>'; }).join('') + '</div>', { back: '/learn', backLabel: 'Learn' });
  }

  /* ---------- views: share ---------- */
  function isShot(src) { return /^\/img\/p\/|;shot=1;/.test(src || ''); }
  function thumbHtml(it, cls) {
    var c = cat(it.c), prodShot = isShot(it.img);
    return '<div class="thumb t-' + it.c + (prodShot ? ' shot' : ' photo') + (cls ? ' ' + cls : '') + '">' + (it.img ? '<img src="' + it.img + '" alt="" loading="lazy">' : I[c.ic]) + '<span class="k">' + esc(c.n) + '</span></div>';
  }
  function libCard(it, pick) {
    var c = cat(it.c), on = D.sel.indexOf(it.id) > -1;
    return '<button class="lib-card" ' + (pick ? 'data-act="pick" aria-pressed="' + on + '"' : 'data-open="' + it.id + '"') + ' data-id="' + it.id + '">' + thumbHtml(it) + (pick ? '<span class="ck">' + I.check + '</span>' : '') + '<h3>' + esc(it.t) + '</h3></button>';
  }
  function vShare() {
    var st = D.step, bar = '<div class="steps" aria-hidden="true">' + [0, 1, 2, 3].map(function (i) { return '<i class="' + (i <= st ? 'on' : '') + '"></i>'; }).join('') + '</div>', body;
    if (st === 0) {
      var cnt = D.sel.length;
      body = pageH('Share', 'What do you want <em>to share?</em>', 'Everything is ready to go. Pick one or more.') + bar +
        '<div class="pill-row" role="group" aria-label="Library sections">' + CATS.map(function (c) { var n = D.sel.filter(function (id) { return item(id).c === c.k; }).length; return '<button class="pill" data-act="tab" data-k="' + c.k + '" aria-pressed="' + (D.tab === c.k) + '">' + c.n + (n ? '<i>' + n + '</i>' : '') + '</button>'; }).join('') + '</div>' +
        '<div class="lib">' + LIB.filter(function (it) { return it.c === D.tab; }).map(function (it) { return libCard(it, true); }).join('') + '</div>' +
        '<div class="foot-bar"><button class="btn" data-act="step" data-k="1"' + (cnt ? '' : ' disabled') + '>' + (cnt ? 'Next: who it’s for (' + cnt + ' picked)' : 'Pick something to share') + '</button></div>';
    } else if (st === 1) {
      var lab = { sms: 'Phone', whatsapp: 'WhatsApp number', line: 'LINE ID or phone', email: 'Email address' }[D.method];
      body = pageH('Share', 'Who is it <em>for?</em>') + bar +
        '<div class="field"><span>Their age group</span><div class="plats">' + AUD.map(function (a) { return '<button class="plat" data-act="aud" data-k="' + a.k + '" aria-pressed="' + (D.aud === a.k) + '" title="' + a.d + '">' + a.n + '</button>'; }).join('') + '</div></div>' +
        '<label class="field"><span>Their culture and language</span><select id="f-cult">' + CULT.map(function (c) { return '<option value="' + c.k + '"' + (D.cult === c.k ? ' selected' : '') + '>' + c.n + ' · ' + c.l + '</option>'; }).join('') + '</select></label>' +
        '<label class="field"><span>Their name</span><input id="f-name" value="' + esc(D.name) + '" placeholder="Name" autocomplete="off"></label>' +
        '<div class="field"><span>Send it by</span><div class="plats">' + DM.map(function (p) { return '<button class="plat" data-act="method" data-k="' + p.k + '" aria-pressed="' + (D.method === p.k) + '"><span class="dot" style="background:' + p.c + '"></span>' + p.n + '</button>'; }).join('') + '</div></div>' +
        '<label class="field"><span>' + lab + '</span><input id="f-contact" value="' + esc(D.contact) + '" placeholder="' + (D.method === 'email' ? 'name@example.com' : D.method === 'line' ? 'LINE ID or phone' : '000 000 0000') + '" inputmode="' + (D.method === 'email' ? 'email' : D.method === 'line' ? 'text' : 'tel') + '" autocomplete="off"></label>' +
        '<div class="field"><span>Also post to <span class="muted" style="font-weight:400">(optional)</span></span><div class="plats">' + SOC.map(function (p) { return '<button class="plat" data-act="soc" data-k="' + p.k + '" aria-pressed="' + (D.social.indexOf(p.k) > -1) + '"><span class="dot" style="background:' + p.c + '"></span>' + p.n + '</button>'; }).join('') + '</div></div>' +
        '<label class="field"><span>A note from you <span class="muted" style="font-weight:400">(optional)</span></span><textarea id="f-msg" placeholder="Write a short, personal note">' + esc(D.msg) + '</textarea></label>' +
        '<label class="field"><span>Your video <span class="muted" style="font-weight:400">(optional YouTube link)</span></span><input id="f-video" value="' + esc(D.video) + '" placeholder="https://youtu.be/…" inputmode="url" autocomplete="off"></label>' +
        '<div class="foot-bar"><button class="btn ghost" data-act="step" data-k="0">Back</button><button class="btn" data-act="toPreview">Preview</button></div>';
    } else if (st === 2) {
      var plats = [D.method].concat(D.social); if (plats.indexOf(D.pvTab) < 0) D.pvTab = plats[0];
      body = pageH('Share', 'See it before <em>they do.</em>', 'Every platform gets its own version. Edit any of them.') + bar +
        '<div class="pill-row" role="group" aria-label="Platforms">' + plats.map(function (p) { return '<button class="pill" data-act="pv" data-k="' + p + '" aria-pressed="' + (p === D.pvTab) + '">' + PN[p] + '</button>'; }).join('') + '</div>' +
        '<div class="pv"><div id="phone">' + phone(D.pvTab) + '</div><div><label class="field"><span>Message for ' + PN[D.pvTab] + '</span><textarea id="f-cap" rows="7">' + esc(D.cap[D.pvTab]) + '</textarea></label><p class="note">Changes show on the phone as you type.</p></div></div>' +
        '<div class="foot-bar"><button class="btn ghost" data-act="step" data-k="1">Back</button><button class="btn" data-act="step" data-k="3">Next: when</button></div>';
    } else {
      var opts = ''; for (var mi = 0; mi < 1440; mi += 15) { var hh = Math.floor(mi / 60); opts += '<option value="' + mi + '"' + (mi === +D.time ? ' selected' : '') + '>' + ((hh % 12) || 12) + ':' + ('0' + mi % 60).slice(-2) + ' ' + (hh < 12 ? 'AM' : 'PM') + '</option>'; }
      body = pageH('Share', 'When should <em>it go?</em>') + bar +
        '<div class="list">' + [['now', 'Send now', 'Goes out right away'], ['later', 'Schedule it', 'Pick a day and time']].map(function (o) { return '<button class="li" data-act="when" data-k="' + o[0] + '" aria-pressed="' + (D.when === o[0]) + '"><span class="num' + (D.when === o[0] ? ' done' : '') + '">' + (D.when === o[0] ? I.check.replace('<svg', '<svg width="18" height="18"') : '') + '</span><span class="tx"><b>' + o[1] + '</b><span>' + o[2] + '</span></span></button>'; }).join('') + '</div>' +
        (D.when === 'later' ? '<div class="form2" style="margin-top:1rem"><label class="field"><span>Day</span><input type="date" id="f-date" value="' + esc(D.date) + '"></label><label class="field"><span>Time</span><select id="f-time">' + opts + '</select></label></div>' : '') +
        '<section class="chapter">' + ch('Summary', 'What happens') + '<div class="card pad" style="font-size:.92rem"><b>' + esc(D.name) + '</b> gets ' + D.sel.length + ' item' + (D.sel.length > 1 ? 's' : '') + ' by ' + PN[D.method] + (D.social.length ? ', and it’s also posted to ' + D.social.map(function (p) { return PN[p]; }).join(', ') : '') + '.</div></section>' +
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

  /* ---------- views: grow ---------- */
  function calendar() {
    var days = [], now = new Date(); now.setHours(0, 0, 0, 0);
    for (var i = 0; i < 14; i++) days.push(new Date(now.getTime() + i * 864e5));
    var up = S.shares.filter(function (s) { return s.at && s.at >= now.getTime(); });
    var cells = days.map(function (d) {
      var e = d.getTime() + 864e5, items = up.filter(function (s) { return s.at >= d.getTime() && s.at < e; });
      return '<div class="cal-d' + (items.length ? ' has' : '') + '"><small>' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] + '</small><b>' + d.getDate() + '</b>' +
        items.map(function (s) { var t = new Date(s.at), h = t.getHours(); return '<a href="/i/' + s.hash + '" data-go class="cal-i">' + ((h % 12) || 12) + ':' + ('0' + t.getMinutes()).slice(-2) + (h < 12 ? 'a' : 'p') + ' ' + esc(s.name.split(' ')[0]) + '</a>'; }).join('') + '</div>';
    }).join('');
    return '<section class="chapter">' + ch('Posting calendar', up.length ? up.length + ' scheduled' : 'Nothing scheduled yet') + '<div class="cal">' + cells + '</div>' +
      (up.length ? '' : '<p class="note" style="text-align:center">Pick “Schedule it” when you share and it shows up here.</p>') + '</section>';
  }
  function vGrow() {
    var rows = S.shares.map(function (s) { return { name: s.name, contact: s.contact, date: s.date, stage: s.stage || 0, hash: s.hash, sched: s.scheduled, plats: s.platforms }; }).concat(SAMPLE_INVITES);
    var body = pageH('Grow', 'Who you’ve <em>invited.</em>', 'See how far each person has gotten.') +
      '<div class="list">' + rows.map(function (r) {
        return '<div class="li" style="align-items:flex-start"><span class="ic">' + I.user + '</span><span class="tx">' + (r.hash ? '<a href="/i/' + r.hash + '" data-go><b style="color:var(--blue)">' + esc(r.name) + '</b></a>' : '<b>' + esc(r.name) + '</b>') +
          '<span>' + esc(r.contact) + ' · ' + esc(r.date) + (r.plats ? ' · ' + r.plats.map(function (p) { return PN[p]; }).join(', ') : '') + '</span><div class="trk"><i style="width:' + [4, 33, 66, 100][r.stage] + '%"></i></div><div class="stage">' + (r.sched && r.stage === 0 ? 'Scheduled for ' + esc(r.sched) : STAGES[r.stage]) + '</div></span>' +
          '<button class="btn ghost sm" data-act="resend" data-k="' + esc(r.name) + '">Resend</button></div>';
      }).join('') + '</div>' + calendar() +
      '<section class="chapter">' + ch('Levels', 'Your path') + '<div class="list">' + LEVELS.slice(0, 6).map(function (l, i) { return '<div class="li"><span class="num' + (i === 0 ? '' : '') + '">' + (i === 0 ? 'T' : i) + '</span><span class="tx"><b>' + l + (i === 0 ? ' <span class="tag">You are here</span>' : '') + '</b><span>' + LEVEL_REQ[i] + '</span></span></div>'; }).join('') +
      '<a class="li" href="/grow/levels" data-go><span class="ic">' + I.trophy + '</span><span class="tx"><b>See all 13 levels</b></span>' + I.chev + '</a></div></section>';
    return shell('grow', 'Grow', body);
  }
  function vLevels() {
    return shell('grow', '', pageH('Levels', 'Your path to <em>Presidential.</em>') + '<div class="list">' + LEVELS.map(function (l, i) { return '<div class="li"><span class="num">' + (i === 0 ? 'T' : i) + '</span><span class="tx"><b>' + l + '</b><span>' + LEVEL_REQ[i] + '</span></span></div>'; }).join('') + '</div>', { back: '/grow', backLabel: 'Grow' });
  }

  /* ---------- views: shop ---------- */
  var shopTab = 'all';
  function prodRow(p, guest) {
    return '<div class="prod"><span class="pthumb lg' + (p.life ? '' : ' shot') + '"><img src="' + p.img + '" alt="" loading="lazy"></span><span class="tx" style="flex:1;min-width:0"><b style="display:block">' + esc(p.n) + (p.pri ? ' <span class="tag">Popular</span>' : '') + '</b><span class="muted" style="font-size:.82rem">' + esc(p.d) + '</span><b style="display:block;margin-top:.2rem">' + money(p.p) + '</b></span><button class="btn ghost sm" data-act="add" data-k="' + p.id + '">Add</button></div>';
  }
  function vShop() {
    var list = PRODUCTS.filter(function (p) { return shopTab === 'all' || p.c === shopTab; });
    var body = pageH('Shop', 'Feel your <em>best.</em>') +
      '<div class="pill-row">' + [['all', 'All'], ['pack', 'Packages'], ['prod', 'Products']].map(function (t) { return '<button class="pill" data-act="stab" data-k="' + t[0] + '" aria-pressed="' + (shopTab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      '<div class="card">' + list.map(function (p) { return prodRow(p); }).join('') + '</div>' +
      '<section class="chapter">' + ch('More', 'Your orders') + '<div class="list"><a class="li" href="/shop/orders" data-go><span class="ic">' + I.doc + '</span><span class="tx"><b>Order history</b></span>' + I.chev + '</a><a class="li" href="/shop/autoship" data-go><span class="ic">' + I.cal + '</span><span class="tx"><b>Autoship</b><span>Your monthly order</span></span>' + I.chev + '</a></div></section>';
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
    return shell('shop', '', pageH('Orders', 'Order <em>history.</em>') + '<div class="list">' + real.concat(hist).map(function (o) { return '<div class="li"><span class="ic">' + I.doc + '</span><span class="tx"><b>' + money(o[2]) + '</b><span>' + o[1] + ' · Order ' + o[0] + '</span></span><span class="tag ok">Success</span></div>'; }).join('') + '</div>', { back: '/shop', backLabel: 'Shop' });
  }
  function vAutoship() {
    return shell('shop', '', pageH('Autoship', 'Your monthly <em>order.</em>') + '<div class="card"><div class="prod"><span class="pi">' + I.shop + '</span><span class="tx" style="flex:1"><b style="display:block">e9 — 6 Pack</b><span class="muted" style="font-size:.82rem">150 CV · 1 qty</span></span><b>$200.00</b></div><div class="prod"><span class="pi">' + I.shop + '</span><span class="tx" style="flex:1"><b style="display:block">Metabolic LDL</b><span class="muted" style="font-size:.82rem">25 CV · 2 qty</span></span><b>$39.00</b></div></div>', { back: '/shop', backLabel: 'Shop' });
  }

  /* ---------- views: me + admin ---------- */
  function vMe() {
    var body = '<div class="card pad" style="display:flex;align-items:center;gap:1rem;margin-top:.6rem"><img class="avatar" style="width:64px;height:64px" src="' + ME.photo + '" alt=""><div><h2 style="font-size:1.3rem">' + ME.name + '</h2><p class="muted" style="font-size:.88rem">' + ME.email + '</p></div></div>' +
      '<section class="chapter">' + ch('01', 'Your plan') + '<a class="list" href="/me/plan" data-go style="display:block"><div class="li"><span class="ic">' + I.money + '</span><span class="tx"><b>Full Access</b><span>$39.99 a month</span></span>' + I.chev + '</div></a></section>' +
      '<section class="chapter">' + ch('02', 'Settings') + '<div class="list">' +
      '<button class="li" data-act="text"><span class="ic">A</span><span class="tx"><b>Larger text</b><span>Easier to read everywhere</span></span><span class="tag' + (root.classList.contains('text-lg') ? ' ok' : ' grey') + '">' + (root.classList.contains('text-lg') ? 'On' : 'Off') + '</span></button>' +
      '<a class="li" href="/notifications" data-go><span class="ic">' + I.bell + '</span><span class="tx"><b>Notifications</b></span>' + I.chev + '</a>' +
      '<div class="li"><span class="ic">' + I.gear + '</span><span class="tx"><b>Language</b><span>English</span></span></div>' +
      '<div class="li"><span class="ic">' + I.lock + '</span><span class="tx"><b>Password</b><span>Change on the live app</span></span></div></div></section>' +
      '<section class="chapter">' + ch('03', 'App version') + '<div class="list" role="radiogroup" aria-label="App version">' + GENS.map(function (g) { return '<button class="li gen-opt" role="radio" aria-checked="' + (GEN === g.k) + '" data-act="gen" data-k="' + g.k + '"><span class="gen-dot" aria-hidden="true"></span><span class="tx"><b>' + g.n + '</b><span>' + g.d + '</span></span></button>'; }).join('') + '</div><p class="note">Also changes the website on this device. Same facts, prices and products in every version.</p></section>' +
      '<section class="chapter">' + ch('04', 'View as') + '<div class="seg" style="background:var(--tint)" role="group" aria-label="View as"><button data-act="mode" data-k="dist" aria-pressed="' + (S.mode === 'dist') + '" style="' + (S.mode === 'dist' ? 'background:#fff;color:var(--navy)' : 'color:var(--muted)') + '">Distributor</button><button data-act="mode" data-k="admin" aria-pressed="' + (S.mode === 'admin') + '" style="' + (S.mode === 'admin' ? 'background:#fff;color:var(--navy)' : 'color:var(--muted)') + '">Admin</button></div></section>' +
      '<div style="margin-top:2rem"><button class="btn ghost block" data-act="logout">Log out</button></div><p class="note" style="text-align:center;margin-top:1rem">Legacy Ntw®k</p>';
    return shell(S.mode === 'admin' ? 'me' : '', 'Me', body);
  }
  function vPlan() {
    return shell('', '', pageH('Plan', 'Choose your <em>plan.</em>') + PLANS.map(function (p, i) { return '<button class="pack" aria-pressed="' + (i === 1) + '" data-act="plan"><span class="rd"></span><h3>' + p.n + '</h3><div class="pp">' + (p.p ? money(p.p) + '<small style="font-size:.8rem;color:var(--muted);font-weight:600"> / month</small>' : 'Free') + '</div><p>' + p.d + '</p></button>'; }).join('') + '<p class="note">Plan changes are made on the live app.</p>', { back: '/me', backLabel: 'Me' });
  }
  function vNotifs() {
    S.seen.notifs = 1; save();
    var items = [['Welcome to Legacy Network V11', 'Start with Welcome & Overview. It takes about 8 minutes.'], ['Product Power Call coming up', EVENTS[0].d + ' at ' + EVENTS[0].at + '.']];
    S.shares.slice(0, 5).forEach(function (s) { if ((s.stage || 0) > 0) items.unshift([s.name + ': ' + STAGES[s.stage], 'From your share on ' + s.date + '.']); });
    return shell('', '', pageH('', 'Notifications') + '<div class="list">' + items.map(function (n) { return '<div class="li"><span class="ic">' + I.bell + '</span><span class="tx"><b>' + esc(n[0]) + '</b><span>' + esc(n[1]) + '</span></span></div>'; }).join('') + '</div>', { back: '/today', backLabel: 'Today' });
  }
  function vCampaigns() {
    return shell('campaigns', 'Campaigns', pageH('Admin', 'Email <em>campaigns.</em>') + '<div class="pill-row"><a class="pill" href="/admin/campaigns" data-go aria-pressed="true">Email</a><a class="pill" href="/admin/sms" data-go aria-pressed="false">SMS</a></div>' +
      '<a class="list" href="/admin/campaigns/ehc" data-go style="display:block"><div class="li"><span class="ic">' + I.mail + '</span><span class="tx"><b>Elite Health Challenge</b><span>1 product · 11 emails · 2 drafts</span></span>' + I.chev + '</div></a>');
  }
  function vEhc() {
    var acts = [['Send preview', 'Demo: preview not sent.'], ['Send manual email', 'Demo: no email was sent.'], ['Email blast', 'Demo: no blast was sent.'], ['Edit', 'Demo: editing is off in this version.']];
    return shell('campaigns', '', pageH('Campaign', 'Elite Health <em>Challenge.</em>', 'A 21–30 day kit of nutrition for the microbiome, with a guided email each step of the way.') +
      '<div class="plats" style="margin-bottom:1.2rem">' + acts.map(function (a, i) { return '<button class="btn sm' + (i ? ' ghost' : '') + '" data-act="demo" data-k="' + esc(a[1]) + '">' + a[0] + '</button>'; }).join('') + '</div>' +
      '<div class="list">' + EHC.map(function (t, i) { return '<div class="li"><span class="num">' + EHC_DAY[i] + '</span><span class="tx"><b>' + esc(t) + '</b><span>Day ' + EHC_DAY[i] + ' after signup</span></span><span class="tag">Scheduled</span></div>'; }).join('') + '</div>' +
      '<section class="chapter">' + ch('Drafts', 'Not scheduled yet') + '<div class="list">' + ['Draft 1', 'Draft 2'].map(function (t) { return '<div class="li"><span class="num">—</span><span class="tx"><b>' + t + '</b></span><span class="tag grey">Draft</span></div>'; }).join('') + '</div></section>', { back: '/admin/campaigns', backLabel: 'Campaigns' });
  }
  function vSms() {
    return shell('campaigns', 'Campaigns', pageH('Admin', 'SMS <em>campaigns.</em>') + '<div class="pill-row"><a class="pill" href="/admin/campaigns" data-go aria-pressed="false">Email</a><a class="pill" href="/admin/sms" data-go aria-pressed="true">SMS</a></div><div class="card empty">' + I.sms + '<p><b style="color:var(--ink)">No SMS campaigns yet</b><br>SMS campaigns you create will show up here.</p></div>');
  }

  /* ---------- public pages (no login) ---------- */
  function pubShell(body, o) {
    o = o || {}; var n = cartCount();
    return '<div class="pub"><header class="pub-top">' + (o.back ? '<a class="ico-btn" href="' + o.back + '" data-go aria-label="Back">' + I.back + '</a>' : '') + '<img src="/img/logo.png" alt="Legacy Network"><span class="sp"></span>' +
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
    return pubShell(pageH('Shopping with ' + esc(ME.first), 'Feel your <em>best.</em>') + '<div class="card">' + PRODUCTS.map(function (p) { return prodRow(p, true); }).join('') + '</div>', { back: '/i/' + h, cart: h });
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
  var PUB = /^\/i\/([A-Za-z0-9]{4,40})(?:\/(store|cart|checkout|join|thanks\/[A-Za-z0-9-]+|view\/\d+))?$/;
  function render() {
    var p = path(), html = '', m;
    if (p === '/') { if (window.__LNV11_APP) return go(authed() ? '/today' : '/login', true); location.replace('/'); return; }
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
      if (html) app.innerHTML = html; return;
    }
    if (p === '/login') { if (authed()) return go('/today', true); app.innerHTML = vLogin(); gateIntro(); return; }
    if (!authed()) return go('/login', true);
    var V = VAR();
    if (V) { var vh = V.route(p); if (vh) { app.innerHTML = vh; document.title = (V.title(p) || '') + 'Legacy Network'; V.after && V.after(p); return; } }
    var R = [[/^\/today$/, vToday], [/^\/learn$/, vLearn], [/^\/learn\/(\d+)$/, function (m) { return vSession(+m[1]); }], [/^\/learn\/events$/, vEvents], [/^\/learn\/library$/, vLibrary],
      [/^\/share$/, vShare], [/^\/grow$/, vGrow], [/^\/grow\/levels$/, vLevels], [/^\/shop$/, vShop], [/^\/cart$/, function () { return vCart(); }], [/^\/checkout$/, function () { return vCheckout(); }],
      [/^\/thanks\/([A-Za-z0-9-]+)$/, function (m) { return vThanks(m[1]); }], [/^\/shop\/orders$/, vOrders], [/^\/shop\/autoship$/, vAutoship], [/^\/me$/, vMe], [/^\/me\/plan$/, vPlan], [/^\/notifications$/, vNotifs],
      [/^\/admin\/campaigns$/, vCampaigns], [/^\/admin\/campaigns\/ehc$/, vEhc], [/^\/admin\/sms$/, vSms]];
    for (var i = 0; i < R.length; i++) { m = p.match(R[i][0]); if (m) { html = R[i][1](m); break; } }
    if (!html) return go('/today', true);
    app.innerHTML = html;
    gateIntro();
    var titles = { '/today': 'Today', '/learn': 'Learn', '/share': 'Share', '/grow': 'Grow', '/shop': 'Shop', '/me': 'Me' };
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
    else if (act === 'lesson') { S.done[k] = !S.done[k]; save(); render(); if (S.done[k]) toast('Nice work. Lesson marked done.'); }
    else if (act === 'tab') { D.tab = k; render(); }
    else if (act === 'pick') { var id = +b.getAttribute('data-id'), ix = D.sel.indexOf(id); if (ix > -1) D.sel.splice(ix, 1); else D.sel.push(id); render(); }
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
    else if (act === 'mode') { S.mode = k; save(); go(k === 'admin' ? '/admin/campaigns' : '/today'); }
    else if (act === 'plan') { toast('Demo: plan changes are made on the live app.'); }
    else if (act === 'move') { S.moves = S.moves || {}; var dk = dayKey(); S.moves[dk] = S.moves[dk] || {}; S.moves[dk][k] = !S.moves[dk][k]; save(); render(); if (S.moves[dk][k]) toast('Nice. One more down.'); }
    else if (act === 'ehc') { if (S.ehcLast !== dayKey()) { S.ehcDay = ehcCur(); S.ehcLast = dayKey(); save(); render(); toast('Checked in for day ' + S.ehcDay + '.'); } }
    else if (act === 'ask') { askI = askI === +k ? -1 : +k; render(); }
    else if (act === 'demo') { toast(k); }
    else if (act === 'gen') { setGen(k); }
    else if (act === 'qs') { var qi = item(k); if (qi) { resetDraft(); D.sel = [qi.id]; D.tab = qi.c; D.step = 1; go('/share'); } }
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
    setAuthed(true); go(S.mode === 'admin' ? '/admin/campaigns' : '/today');
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'f-cap' && D.pvTab) { D.cap[D.pvTab] = t.value; var ph = $('#phone'); if (ph) ph.innerHTML = phone(D.pvTab); }
    else if (t.id === 'p-cc') { t.value = t.value.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim(); }
    else if (t.id === 'p-exp') { var x = t.value.replace(/\D/g, '').slice(0, 4); t.value = x.length > 2 ? x.slice(0, 2) + '/' + x.slice(2) : x; }
    else if (t.id === 'p-cvv') { t.value = t.value.replace(/\D/g, '').slice(0, 4); }
    var fe = t.closest && t.closest('.field.err'); if (fe) fe.classList.remove('err');
  });

  function setGen(k) { if (k !== GEN && /^(original|boomers|millennials)$/.test(k)) { GEN = k; root.dataset.gen = k; try { localStorage.setItem('ln-gen', k); } catch (x) {} resetDraft(); go('/today', true); toast('Switched to ' + GENS.filter(function (g) { return g.k === k; })[0].n + '.'); } }
  function capFor(o, p) { var keep = D; D = { step: 0, aud: o.aud || 'older', cult: o.cult || 'us', name: o.name || '', contact: '', method: 'sms', social: [], sel: o.sel || [], tab: 'bfun', msg: o.msg || '', video: '', cap: {}, pvTab: null, when: 'now', date: '', time: 540, hash: o.hash || 'preview' }; var out = defaultCap(p || 'sms'); D = keep; return out; }
  function recordShare(o) { var s = { hash: o.hash || rid(16), name: o.name || 'Someone', contact: o.contact || '', platforms: o.platforms || ['sms'], captions: o.captions || {}, items: o.items || [], message: (o.message || '').slice(0, 1000), video: '', scheduled: '', at: 0, aud: o.aud || 'older', cult: 'us', date: today(), ts: Date.now(), stage: 0 }; S.shares.unshift(s); save(); return s; }
  window.LNA = { S: S, save: save, go: go, render: render, toast: toast, busy: busy, sheet: sheet, closeSheet: closeSheet, esc: esc, I: I, ME: ME, SESSIONS: SESSIONS, EVENTS: EVENTS, LEVELS: LEVELS, LEVEL_REQ: LEVEL_REQ, PRODUCTS: PRODUCTS, prod: prod, LIB: LIB, CATS: CATS, cat: cat, item: item, isShot: isShot, EHC: EHC, EHC_DAY: EHC_DAY, ehcCur: ehcCur, dayKey: dayKey, PLANS: PLANS, STAGES: STAGES, SAMPLE_INVITES: SAMPLE_INVITES, PN: PN, rid: rid, today: today, inviteUrl: inviteUrl, capFor: capFor, recordShare: recordShare, cartCount: cartCount, addToCart: addToCart, setAuthed: setAuthed, GENS: GENS, gen: function () { return GEN; }, setGen: setGen, root: root };
  try { if (localStorage.getItem('lnv11-text') === 'lg') root.classList.add('text-lg'); } catch (e) {}
  render();
})();
