// Legacy Prism (V11 design). Screens only: every cut, crop, word, voice and lip job runs in /engine (the working Prism engine).
import { ai, log, getLog, makePosts, cutClip, dubClip, lipClip, fmt, getFF } from '/engine/core.js';
import { BASE, SHELVES, FUNNELS, ITEMS } from '/v3/content.js';
import { STYLES, styleOf } from '/engine/styles.js';
import { recommend } from '/engine/director.js';
import { PLATFORMS, REGIONS, LANGUAGES, FREE_MAX_SECONDS, ASPECTS, viewFor, matchCopy } from '/engine/platforms.js';
import { mark } from '/engine/brands.js';
import { PEOPLE } from '/v3/featured.js';
const SV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">';
  /* Legacy icon set: one line weight, one soft fill layer (.a), one gold spark (.s) in every tab icon. */
const I = {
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


const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), root = document.documentElement;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sv = (p) => SV + p + '</svg>';
Object.assign(I, {
  spark: sv('<path class="a" d="M12 3.2l2.3 5.6 5.9 2.4-5.9 2.4L12 19.2l-2.3-5.6-5.9-2.4 5.9-2.4z"/><path d="M12 3.2l2.3 5.6 5.9 2.4-5.9 2.4L12 19.2l-2.3-5.6-5.9-2.4 5.9-2.4z"/><circle class="s" cx="18.6" cy="4.8" r="1.5"/>'),
  grid: sv('<rect class="a" x="3.6" y="3.6" width="7.2" height="7.2" rx="2.2"/><rect x="3.6" y="3.6" width="7.2" height="7.2" rx="2.2"/><rect x="13.2" y="3.6" width="7.2" height="7.2" rx="2.2"/><rect x="3.6" y="13.2" width="7.2" height="7.2" rx="2.2"/><rect x="13.2" y="13.2" width="7.2" height="7.2" rx="2.2"/><circle class="s" cx="16.8" cy="16.8" r="1.5"/>'),
  film: sv('<rect class="a" x="3.4" y="4.6" width="17.2" height="14.8" rx="3.4"/><rect x="3.4" y="4.6" width="17.2" height="14.8" rx="3.4"/><path d="M10.2 9.2v5.6l4.6-2.8z" fill="currentColor"/><circle class="s" cx="18.4" cy="4.6" r="1.5"/>'),
  scissors: sv('<circle cx="6.5" cy="7" r="2.6"/><circle cx="6.5" cy="17" r="2.6"/><path d="M8.6 8.6 19.5 17.6M8.6 15.4 19.5 6.4"/>'),
  globe: sv('<circle class="a" cx="12" cy="12" r="8.8"/><circle cx="12" cy="12" r="8.8"/><path d="M3.4 12h17.2M12 3.2c2.4 2.4 3.6 5.4 3.6 8.8s-1.2 6.4-3.6 8.8c-2.4-2.4-3.6-5.4-3.6-8.8s1.2-6.4 3.6-8.8z"/>'),
  up: sv('<path d="M12 15.5V3.8M7.4 8.4 12 3.8l4.6 4.6"/><path d="M5 13.2v4.6A2.4 2.4 0 0 0 7.4 20.2h9.2a2.4 2.4 0 0 0 2.4-2.4v-4.6"/>'),
  copy: sv('<rect x="8.6" y="8.6" width="11.6" height="11.6" rx="2.6"/><path d="M15.4 8.6V6.2a2.4 2.4 0 0 0-2.4-2.4H6.2a2.4 2.4 0 0 0-2.4 2.4V13a2.4 2.4 0 0 0 2.4 2.4h2.4"/>'),
  upload: sv('<path class="a" d="M4.4 15.2V18a2.4 2.4 0 0 0 2.4 2.4h10.4a2.4 2.4 0 0 0 2.4-2.4v-2.8"/><path d="M12 15.6V4.2M7.6 8.6 12 4.2l4.4 4.4"/><path d="M4.4 15.2V18a2.4 2.4 0 0 0 2.4 2.4h10.4a2.4 2.4 0 0 0 2.4-2.4v-2.8"/>'),
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  eye: sv('<path d="M2.6 12S6 5.6 12 5.6 21.4 12 21.4 12 18 18.4 12 18.4 2.6 12 2.6 12Z"/><circle class="a" cx="12" cy="12" r="2.8"/>'),
  search: sv('<circle cx="10.8" cy="10.8" r="6.4"/><path d="m15.6 15.6 4.6 4.6"/>'),
  mic: sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>'),
  lang: sv('<path d="M3.5 5.5h9M8 5.5V4M5.6 5.5c.6 3 2.7 5.4 5.4 6.5M10.4 5.5c-.7 2.8-2.9 5.3-6.2 6.7"/><path class="a" d="m12.5 20 3.8-8.6 3.8 8.6M13.7 17.2h5.2"/>')
});

/* ---------- real Legacy content (same as the V11 app) ---------- */
/* Embedded inside the Legacy Ntw®k app (V11 Settings > Prism: With). V11 supplies the frame and tab bar; Prism drops its own. */
const EMBED = (() => { try { if (new URLSearchParams(location.search).has('embed')) sessionStorage.setItem('pz-embed', '1'); return sessionStorage.getItem('pz-embed') === '1'; } catch (e) { return /[?&]embed/.test(location.search); } })();
if (EMBED) document.documentElement.classList.add('embed');
const toHost = (m) => { if (EMBED && window.parent !== window) try { window.parent.postMessage(Object.assign({ src: 'prism' }, m), '*'); } catch (e) {} };
const ME = EMBED ? { name: 'Lorin Leavitt', first: 'Lorin', handle: 'lorinleavitt', photo: '/img/lorin.jpg' } : { name: 'William Sharp', first: 'William', handle: 'williamsharp', photo: '/img/william.jpg' };
const CATS = [{ k: 'bfun', n: 'Business Funnels', d: 'Guided pages that introduce the business.' }, { k: 'pfun', n: 'Product Funnels', d: 'Guided pages built around one health goal.' }, { k: 'live', n: 'Live Broadcast', d: 'Invite someone to watch live or the replay.' }, { k: 'binfo', n: 'Business Info', d: 'Quick reads about the opportunity.' }, { k: 'pinfo', n: 'Product Info', d: 'Quick reads about the products.' }, { k: 'test', n: 'Testimonials', d: 'Real people sharing what changed.' }];
const LIBIMG = { 501: '/img/l/group.webp', 502: '/img/l/summit.webp', 511: '/img/p/e9.webp', 512: '/img/p/proargi-9.webp', 513: '/img/p/proargi-9-proguard.webp', 514: '/img/p/lamara-signature-collection.webp', 515: '/img/p/biome-shake.webp', 516: '/img/p/proargi-9.webp', 517: '/img/l/sunset.webp', 518: '/img/p/proargi-9-active.webp', 521: '/img/l/founder.webp', 522: '/img/l/table.webp', 531: '/img/l/globe.webp', 532: '/img/l/table.webp', 541: '/img/p/purify-150.webp', 542: '/img/p/vitapak.webp', 543: '/img/p/proargi-9.webp', 551: '/img/l/panels.webp', 552: '/img/l/group.webp' };
const LIBD = { 501: 'A short, friendly first look at Legacy Network and who it is for.', 502: 'How the business works, step by step, in a few minutes.', 511: 'A guided page about everyday energy and the e9 drink.', 512: 'A guided page about heart health and ProArgi-9+.', 513: 'A guided page about immune support and ProGuard.', 514: 'A guided page about the L’amara skin care line.', 515: 'A guided page about gut health and the Biome line.', 516: 'The story behind ProArgi-9+ and how people use it.', 517: 'A private, respectful page on sexual health support.', 518: 'A guided page for active people and athletes.', 521: 'The weekly live call with Legacy leaders. Great for a first visit.', 522: 'A recording of the full business presentation to watch any time.', 531: 'Why Legacy partners with Synergy, in plain words.', 532: 'Simple questions that help you start the conversation.', 541: 'What the 21-day challenge is and what to expect each week.', 542: 'Why daily nutrition matters, explained simply.', 543: 'Where ProArgi-9+ came from and why it is known worldwide.', 551: 'Real check-ins from people partway through the challenge.', 552: 'Short stories from members in their own words.' };
const LIB = [[501, 'bfun', 'Business Introduction'], [502, 'bfun', 'Business Overview'], [511, 'pfun', 'Energy'], [512, 'pfun', 'Heart'], [513, 'pfun', 'Immune'], [514, 'pfun', 'L’amara'], [515, 'pfun', 'Microbiome'], [516, 'pfun', 'ProArgi-9+'], [517, 'pfun', 'Sexual Health'], [518, 'pfun', 'Sports Performance'], [521, 'live', 'Leadership Live'], [522, 'live', 'Business Presentation Replay'], [531, 'binfo', 'Why Synergy'], [532, 'binfo', 'Transition Questions & Storyline'], [541, 'pinfo', 'The Elite Health Challenge'], [542, 'pinfo', 'The Importance of Supplementation'], [543, 'pinfo', 'History of ProArgi-9+'], [551, 'test', 'Elite Health Challenge Check-In'], [552, 'test', 'Member Stories']]
  .map((a) => ({ id: a[0], c: a[1], t: a[2], img: LIBIMG[a[0]], d: LIBD[a[0]] }));
const item = (id) => LIB.find((x) => x.id === +id);
const isShot = (src) => /^\/img\/p\//.test(src || '');

/* ---------- the whole Legacy media library: every video, funnel, flyer, fact sheet, graphic and photo ---------- */
// On the Prism site, Legacy files come through Prism's own address so they can be cut in the browser.
const HOSTED = /\.vercel\.app$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
const MB = HOSTED ? '/m/' : BASE;
const WS = (h, w) => `https://wsrv.nl/?url=${encodeURIComponent(BASE.replace('https://', '') + h)}&w=${w}&output=webp&q=80`;
const stem = (h) => h.split('.')[0];
const ALL = new Map();
const KIND = { video: 'Video', audio: 'Audio', doc: 'PDF', img: 'Image', fun: 'Funnel', page: 'Page', person: 'Video' };
const LOC = (pth) => (window.__IMG && window.__IMG[pth]) || pth; // the one-file version carries its pictures inside
ITEMS.forEach(([id, k, t, h, s]) => ALL.set(id, { id, k, t, h, s, src: BASE + h, th: k === 'video' ? LOC(`/img/v/${stem(h)}.webp`) : k === 'doc' ? LOC(`/img/d/${stem(h)}.webp`) : k === 'img' ? WS(h, 420) : '' }));
const byH = (h) => [...ALL.values()].find((x) => x.h === h) || { id: stem(h).slice(0, 12), k: h.endsWith('.pdf') ? 'doc' : 'video', t: 'Legacy video', h, s: 'prod', src: BASE + h, th: LOC(h.endsWith('.pdf') ? `/img/d/${stem(h)}.webp` : `/img/v/${stem(h)}.webp`) };
FUNNELS.forEach((f) => { const main = byH(f.main); ALL.set('f' + f.id, { id: 'f' + f.id, k: 'fun', t: f.t, d: f.d, s: 'fun', c: f.c, h: f.poster, th: WS(f.poster, 640), art: WS(f.poster, 1600), main, more: f.more.map(byH), docs: f.docs.map(byH), page: item(f.id) }); });
LIB.filter((x) => !['bfun', 'pfun'].includes(x.c)).forEach((x) => ALL.set('p' + x.id, { id: 'p' + x.id, k: 'page', t: x.t, d: x.d, s: 'pages', th: x.img, art: x.img, shot: isShot(x.img) }));
PEOPLE.forEach((pp, i) => ALL.set('h' + i, { id: 'h' + i, k: 'person', t: pp.name, d: pp.quote, s: 'story', i, src: pp.video, pos: pp.pos }));
const it$ = (id) => ALL.get(String(id));
const inShelf = (k) => [...ALL.values()].filter((x) => x.s === k).sort((a, b) => (a.k === 'person' ? -1 : 0) - (b.k === 'person' ? -1 : 0));
const isMotion = (x) => ['video', 'audio', 'person'].includes(x.k);
// what a library piece looks like when Prism designs a post from it
function artOf(x) {
  if (x.k === 'img') return { img: WS(x.h, 1600), shot: true };
  if (x.k === 'doc') return { img: x.th, shot: true };
  if (x.k === 'fun') return { img: x.art, shot: false };
  if (x.k === 'page') return { img: x.art, shot: x.shot };
  return { img: x.th || '/img/logo-blue.png', shot: false };
}
const shelfName = (k) => (SHELVES.find((x) => x.k === k) || {}).n || 'Legacy';

/* ---------- apps ---------- */
const GROUPS = [['Social', ['instagram', 'facebook', 'tiktok', 'youtube', 'snapchat', 'pinterest']], ['Messages', ['messages', 'whatsapp', 'line', 'email', 'telegram', 'kakao', 'wechat']], ['Regional', ['douyin', 'xiaohongshu', 'naver', 'vk']]];
const P = (id) => PLATFORMS.find((p) => p.id === id);
const F = (pid, fid) => P(pid).formats.find((f) => f.id === fid);
const tile = (pid, s) => mark(P(pid).brand, s, 'tile');
const AUD = [['older', 'Older', '50+, calm and clear'], ['younger', 'Younger', 'Quick, upbeat'], ['both', 'Everyone', 'Warm and simple']];

/* ---------- state ---------- */
const KEY = 'legacy-prism-v11';
const S = Object.assign({ region: 'us', aud: 'older', lang: 'en', who: '', len: 20, n: 2, caps: true, sel: null, sched: [], pick: [], style: 'classic' }, (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } })());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ region: S.region, aud: S.aud, lang: S.lang, who: S.who, len: S.len, n: S.n, caps: S.caps, sel: S.sel, sched: S.sched, pick: S.pick, style: S.style, planDay: S.planDay || 0 })); } catch (e) {} };
function regionSel(rid) { const r = REGIONS.find((x) => x.id === rid) || REGIONS[0]; const o = {}; r.apps.forEach((a) => { const p = P(a); if (p) o[a] = [(p.formats.find((f) => f.main) || p.formats[0]).id]; }); return o; }
if (!S.sel) S.sel = regionSel(S.region);
let SRC = null; // { kind:'person', i } | { kind:'own', files } | { kind:'lib', ids }
const B = []; // finished batches this visit
let connected = false, busy = '', work = { msg: '', pct: 0, who: '' }, calSel = null, calM = null;
ai('check').then((j) => { connected = !!j.connected; if (path() === '/me') render(); log('Legacy Prism: AI service ' + (connected ? 'on' : 'off')); }).catch((e) => log('Legacy Prism: AI check failed ' + e.message));
const urls = new Map(); const url = (b) => { if (!urls.has(b)) urls.set(b, URL.createObjectURL(b)); return urls.get(b); };
function toast(m) { $$('.toast').forEach((e) => e.remove()); const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 3400); }
const t12 = (d) => { const h = d.getHours(); return ((h % 12) || 12) + ':' + String(d.getMinutes()).padStart(2, '0') + ' ' + (h < 12 ? 'AM' : 'PM'); };

/* ---------- shell (same frame as V11) ---------- */
const TABS = [['/', 'share', 'Share', 'grid'], ['/made', 'made', 'Made', 'film'], ['/calendar', 'calendar', 'Calendar', 'cal']];
let lastI = 0;
function tabs(active) {
  let ix = -1; const h = TABS.map((t, i) => { if (t[1] === active) ix = i; return `<a href="${t[0]}" data-go${t[1] === active ? ' aria-current="page"' : ''}>${I[t[3]]}<span>${t[2]}</span></a>`; }).join('');
  if (ix > -1) lastI = ix;
  return `<nav class="tabs n3" aria-label="Main" data-i="${ix}"${ix < 0 ? ' data-none' : ''} style="--i:${lastI}"><i class="lens" aria-hidden="true"></i>${h}</nav>`;
}
const top = (o = {}) => `<header class="top">${o.back ? `<a class="back" href="${o.back}" data-go>${I.back}${o.backLabel || 'Back'}</a><span class="t"></span>` : `<span class="t"><img class="t-logo" src="/img/logo-blue.png" alt="Legacy Network"><span class="pz-badge">Prism</span></span>`}<a href="/me" data-go aria-label="Your account"><img class="avatar" src="${ME.photo}" alt=""></a></header>`;
const shell = (active, body, o) => `<div class="shell"><img class="rail-logo" src="/img/logo-blue.png" alt="Legacy Network">${top(o)}<main id="main">${body}</main>${tabs(active)}</div>`;
const pageH = (eb, h, p) => `<div class="page-h">${eb ? `<span class="eyebrow">${eb}</span>` : ''}<h1>${h}</h1>${p ? `<p>${p}</p>` : ''}</div>`;
const sec = (h, more = '', sub = '') => `<div class="sec"><h2>${h}</h2>${more}</div>${sub ? `<p class="pz-sub">${sub}</p>` : ''}`;
const thumb = (it) => `<div class="thumb ${isShot(it.img) ? 'shot' : 'photo'}"><img src="${it.img}" alt="" loading="lazy"></div>`;

/* ---------- views ---------- */
const V = {};
/* one tile for any piece in the library: tap to pick it, the eye to look first */
function tileOf(x, big) {
  const on = S.pick.includes(x.id);
  let face;
  if (x.k === 'person') face = `<video src="${PEOPLE[x.i].video}#t=${PEOPLE[x.i].clip.start}" muted playsinline preload="metadata" style="object-position:${x.pos || '50% 30%'}"></video>`;
  else if (x.k === 'audio') face = `<span class="pz-aud">${I.mic}<i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>`;
  else face = `<img src="${x.th}" alt="" loading="lazy" decoding="async">`;
  const badge = x.k === 'video' || x.k === 'person' ? `<span class="pz-kb">${I.play}</span>` : x.k === 'doc' ? `<span class="pz-kb t">PDF</span>` : x.k === 'audio' ? `<span class="pz-kb t">Audio</span>` : x.k === 'fun' ? `<span class="pz-kb t">${x.c === 'bfun' ? 'Business' : 'Product'}</span>` : '';
  return `<div class="pz-t k-${x.k}${big ? ' big' : ''}" aria-pressed="${on}"><button class="pz-tf" data-pick="${x.id}" aria-label="Pick ${esc(x.t)}"><span class="pz-tm">${face}${badge}<span class="ck">${I.check}</span></span><b>${esc(x.t)}</b>${x.d && big ? `<small>${esc(x.d)}</small>` : ''}</button><button class="pz-eye" data-view="${x.id}" aria-label="Look at ${esc(x.t)}">${x.k === 'fun' ? I.chev : I.eye}</button></div>`;
}
/* looks: how the clips will be finished, shown on real Legacy people (same look the engine renders) */
// each card is a real Legacy clip made by the same engine, so the card is exactly what you get
function lookCard(st, small, pick) {
  const on = styleOf(S.style).id === st.id;
  return `<button class="pz-look${small ? ' sm' : ''}" data-style="${st.id}" aria-pressed="${on}" aria-label="${esc(st.name)} look. ${esc(st.d)}"><span class="lk-v"><video muted loop playsinline preload="none" poster="${LOC('/img/l/' + st.id + '.webp')}" data-clip="/img/l/${st.id}.mp4"></video>${pick === st.id ? '<i class="lk-tag">Suggested</i>' : ''}<span class="ck">${I.check}</span></span><b class="lk-n">${esc(st.name)}</b><small class="lk-b">${esc(st.best)}</small></button>`;
}
// start the sample clips once they are on the page (the one-file version carries them inside itself)
const clipURL = {};
async function playLooks() {
  for (const v of $$('video[data-clip]')) {
    if (v.src) continue; const pth = v.dataset.clip; let u = LOC(pth);
    try { if (u.startsWith('data:')) u = clipURL[pth] || (clipURL[pth] = URL.createObjectURL(await (await fetch(u)).blob())); v.src = u; v.play().catch(() => {}); } catch (e) {}
  }
}
// what the director suggests for the piece being made, used until a look is picked by hand
function suggestion() { if (!SRC) return null; const ids = SRC.kind === 'pick' ? SRC.ids : []; const it = ids.map((id) => ALL.get(id)).find((x) => x && (x.k === 'video' || x.k === 'audio')); return recommend({ shelf: it && it.s, title: it && it.t, platforms: Object.keys(S.sel).filter((k) => (S.sel[k] || []).length) }); }
const looksRow = (small, pick) => `<div class="pz-looks-wrap"><button class="pz-lk-arrow l" data-scroll="-1" aria-label="Back">${I.back}</button><div class="pz-looks" id="looks">${STYLES.map((st) => lookCard(st, small, pick)).join('')}</div><button class="pz-lk-arrow r" data-scroll="1" aria-label="More">${I.chev}</button></div>`;
function whyPrism() {
  const pts = [['spark', 'Pick, don’t write', 'Choose a real Legacy video, funnel or flyer. Prism writes the words for you.'], ['globe', 'The right app, anywhere', 'It knows who uses Text, WhatsApp, LINE or KakaoTalk, and sizes it for each one.'], ['lang', 'In their language', 'Words, captions and even your own voice, in the language they speak.'], ['heart', 'A nudge, not a pitch', 'Short, friendly messages that open a conversation, so reaching out feels easy.']];
  const regs = REGIONS.filter((r) => r.id !== 'eu');
  return `<section class="pz-why"><span class="eyebrow">What Prism does</span><h2>Sharing, minus <em>the awkward.</em></h2><p>Prism does the hard part, so you can just reach out, to anyone, anywhere.</p>
<div class="pz-whyl">${pts.map(([ic, h, t]) => `<div><span class="pz-whyic">${I[ic]}</span><span><b>${h}</b><small>${t}</small></span></div>`).join('')}</div>
<div class="pz-where"><small>Where they live, and what they use</small><div class="pz-wrow">${regs.map((r) => `<span class="pz-wchip"><b>${esc(r.name.replace(' and Canada', '').replace(' and Latin America', '').replace(' and nearby', ''))}</b><span>${r.apps.slice(0, 4).map((a) => P(a) ? tile(a, 22) : '').join('')}</span></span>`).join('')}</div></div></section>`;
}
const pickBar = () => { const n = S.pick.length; return `<div class="foot-bar pz-pickbar"${n ? '' : ' hidden'}><button class="pz-clear" data-act="clearpick">Clear</button><button class="btn" data-act="pickmake">${n ? `Make from ${n} piece${n > 1 ? 's' : ''}` : 'Pick something'}</button></div>`; };
function syncPick() { $$('[data-pick]').forEach((b) => b.closest('.pz-t').setAttribute('aria-pressed', S.pick.includes(b.dataset.pick))); const bar = $('.pz-pickbar'); if (bar) bar.outerHTML = pickBar(); }

V.share = () => {
  const q = (S.q || '').trim();
  return shell('share', `
<section class="pz-lhero"><span class="eyebrow">Prism</span><h1>Share <em>anything.</em></h1><p>Every Legacy video, funnel, flyer and graphic, ready for any app, in their language.</p>
<label class="pz-search">${I.search}<input id="f-q" type="search" placeholder="Search ${ALL.size} pieces" value="${esc(q)}" autocomplete="off" enterkeyhint="search"></label>
<button class="pz-own" data-act="own"><span class="pz-ownic">${I.upload}</span><span><b>Your own video or photos</b><small>A Zoom call, a talk, a product shot</small></span>${I.chev}</button></section>
${S.planDay && S.planDay > Date.now() - 86400e3 ? `<div class="pz-planbar">${I.cal}<span>Planning for <b>${new Date(S.planDay).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</b></span><button data-act="unplan" aria-label="Stop planning">${I.x}</button></div>` : ''}
${q ? '' : whyPrism()}
<div class="pill-row pz-jump" id="spy"${q ? ' hidden' : ''}>${SHELVES.map((c, i) => `<button class="pill" data-jump="${c.k}" data-k="${c.k}" aria-pressed="${i === 0}">${c.n}</button>`).join('')}</div>
<div id="lib-body">${libBody(q)}</div>${pickBar()}`);
};
function libBody(q) {
  if (q) { const ws = q.toLowerCase().split(/\s+/).filter(Boolean), hits = [...ALL.values()].filter((x) => ws.every((w) => (x.t + ' ' + (x.d || '') + ' ' + shelfName(x.s) + ' ' + KIND[x.k]).toLowerCase().includes(w))).slice(0, 120);
    return `<section class="chapter">${sec(hits.length ? `${hits.length}${hits.length === 120 ? '+' : ''} found` : 'Nothing found', '', hits.length ? '' : 'Try one word, like heart, Boyd or flyer.')}<div class="pz-grid">${hits.map((x) => tileOf(x)).join('')}</div></section>`; }
  return SHELVES.map((c) => { const list = inShelf(c.k); if (!list.length) return ''; const fun = c.k === 'fun';
    const looks = c.k === 'test' ? `<section class="chapter pz-looksec">${sec('Pick a look', `<span class="pz-count" id="lookname">${esc(styleOf(S.style).name)}</span>`, 'Real Legacy clips, made by Prism. What you see is what you get.')}${looksRow()}</section>` : '';
    return looks + `<section class="lib-sec" id="s-${c.k}" data-sec="${c.k}">${sec(c.n, `<a class="link" href="/s/${c.k}" data-go>All ${list.length}</a>`, c.d)}<div class="pz-shelf${fun ? ' fun' : ''}">${list.slice(0, fun ? 10 : 14).map((x) => tileOf(x, fun)).join('')}${!fun && list.length > 14 ? `<a class="pz-more" href="/s/${c.k}" data-go><b>${list.length - 14} more</b>${I.chev}</a>` : ''}</div></section>`; }).join('');
}
V.shelf = (k) => { const c = SHELVES.find((x) => x.k === k); if (!c) { go('/', true); return ''; } const list = inShelf(k);
  return shell('share', pageH(shelfName(k), esc(c.n), c.d) + `<div class="pz-grid${k === 'fun' ? ' fun' : ''}">${list.map((x) => tileOf(x, k === 'fun')).join('')}</div>${pickBar()}`, { back: '/', backLabel: 'Share' }); };
V.funnel = (id) => { const f = it$('f' + id); if (!f) { go('/', true); return ''; }
  const rel = [f.main, ...f.more].filter(Boolean), docs = f.docs.filter(Boolean);
  return shell('share', `<section class="pz-fhero"><img src="${f.art}" alt=""><span class="pz-fshade"></span><span class="pz-fcopy"><span class="eyebrow light">${f.c === 'bfun' ? 'Business funnel' : 'Product funnel'}</span><h1>${esc(f.t)}</h1><p>${esc(f.d)}</p></span></section>
<div class="pz-fvid"><video src="${f.main.src}" controls playsinline preload="metadata" poster="${f.main.th}"></video></div>
<div class="pz-two"><button class="btn" data-act="funclip" data-id="${f.id}">${I.scissors}Make clips</button><button class="btn ghost" data-act="funpost" data-id="${f.id}">${I.grid}Make a post</button></div>
<section class="chapter">${sec('Videos in this funnel', '', 'Pick any to cut into clips.')}<div class="pz-grid">${rel.map((x) => tileOf(x)).join('')}</div></section>
${docs.length ? `<section class="chapter">${sec('Flyers to send with it')}<div class="pz-grid">${docs.map((x) => tileOf(x)).join('')}</div></section>` : ''}${pickBar()}`, { back: '/', backLabel: 'Share' }); };
function srcInfo() {
  if (!SRC) return null;
  if (SRC.kind === 'own') { const v = SRC.files.filter((f) => f.type.startsWith('video')).length, im = SRC.files.length - v; return { title: SRC.files.length === 1 ? SRC.files[0].name.replace(/\.[^.]+$/, '') : SRC.files.length + ' files', sub: [v ? v + ' video' + (v > 1 ? 's' : '') : '', im ? im + ' photo' + (im > 1 ? 's' : '') : ''].filter(Boolean).join(' · '), img: SRC.files.find((f) => f.type.startsWith('image')) ? url(SRC.files.find((f) => f.type.startsWith('image'))) : '', video: SRC.files.find((f) => f.type.startsWith('video')) ? url(SRC.files.find((f) => f.type.startsWith('video'))) : '', kind: v ? 'video' : 'image' }; }
  const its = SRC.ids.map(it$).filter(Boolean), mo = its.filter(isMotion), first = mo[0] || its[0];
  const vsrc = first.k === 'person' ? PEOPLE[first.i].video + '#t=' + PEOPLE[first.i].clip.start : first.k === 'video' ? first.src + '#t=5' : '';
  return { title: its.length === 1 ? first.t : its.length + ' pieces', sub: its.length === 1 ? `${KIND[first.k]} · ${shelfName(first.s)}` : [...new Set(its.map((x) => KIND[x.k]))].join(', '), video: vsrc, img: vsrc ? '' : (first.k === 'audio' ? '/img/logo-blue.png' : first.th || first.art), shot: first.k === 'img' || first.k === 'doc', kind: mo.length ? 'video' : 'image', many: its.length > 1 };
}
// which formats can be made from this source: pages and photos make stills only
const fmtOK = (f) => { const s = srcInfo(); return !s || s.kind === 'video' || f.kind !== 'video'; };
function effFmts(pid) { const p = P(pid), ok = p.formats.filter(fmtOK); if (!ok.length) return []; const want = (S.sel[pid] || []).filter((x) => ok.some((f) => f.id === x)); if (want.length) return want; if (!(S.sel[pid] || []).length) return []; const s = srcInfo(), many = s && s.many; return [((many && ok.find((f) => f.kind === 'carousel')) || ok.find((f) => f.kind === 'image') || ok[0]).id]; }
function pairs() { const out = []; Object.keys(S.sel).forEach((pid) => { const p = P(pid); if (!p) return; effFmts(pid).forEach((fid) => out.push({ p, f: F(pid, fid) })); }); return out; }
V.make = () => {
  const s = srcInfo(); if (!s) { go('/', true); return ''; }
  const prs = pairs(), langs = LANGUAGES;
  const sug = s.kind === 'video' ? suggestion() : null; if (sug && !S.styleSet && styleOf(S.style).id !== sug.id) { S.style = sug.id; }
  const prow = (pid) => { const p = P(pid); if (!p) return ''; const ok = p.formats.filter(fmtOK); if (!ok.length) return ''; const on = effFmts(pid); return `<div class="pz-plat${on.length ? ' on' : ''}"><button class="pz-pl" data-plat="${pid}" aria-pressed="${!!on.length}">${tile(pid, 36)}<b>${esc(p.name)}</b><span class="pz-sw" aria-hidden="true"></span></button>${on.length ? `<div class="pz-fmts">${ok.map((f) => `<button class="pz-chip" data-fmt="${pid}|${f.id}" aria-pressed="${on.includes(f.id)}">${esc(f.label)}</button>`).join('')}</div>` : ''}</div>`; };
  return shell('create', pageH('', 'Make it <em>ready to share.</em>') + `
<div class="pz-src">${s.video ? `<video src="${s.video}" muted playsinline preload="metadata"></video>` : `<span class="pz-srcimg${s.shot ? ' shot' : ''}"><img src="${s.img}" alt=""></span>`}<span><b>${esc(s.title)}</b><small>${esc(s.sub)}</small></span><a class="link" href="/" data-go>Change</a></div>
<section class="chapter">${sec('Where it’s going', `<span class="pz-count">${prs.length} piece${prs.length === 1 ? '' : 's'}</span>`)}
<label class="field"><span>Where they live</span><select id="f-region">${REGIONS.map((r) => `<option value="${r.id}"${r.id === S.region ? ' selected' : ''}>${esc(r.name)}</option>`).join('')}</select></label>
${GROUPS.map(([g, ids]) => { const rows = ids.map(prow).join(''); return rows ? `<div class="pz-grp"><small>${g}</small><div class="pz-plats">${rows}</div></div>` : ''; }).join('')}</section>
<section class="chapter">${sec('Who it’s for')}
<div class="field"><span>Age group</span><div class="plats">${AUD.map(([k, n, d]) => `<button class="plat" data-aud="${k}" aria-pressed="${S.aud === k}" title="${d}">${n}</button>`).join('')}</div></div>
<label class="field"><span>Their language</span><select id="f-lang">${langs.map(([c, n]) => `<option value="${c}"${c === S.lang ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
<label class="field"><span>Tell Prism about them <span class="muted" style="font-weight:400">optional</span></span><textarea id="f-who" placeholder="My neighbor Mark. Always tired after work, loves golf.">${esc(S.who)}</textarea></label></section>
${s.kind === 'video' ? `<section class="chapter">${sec('Look', `<span class="pz-count">${esc(styleOf(S.style).name)}</span>`, sug ? sug.why + '.' : '')}${looksRow(true, sug && sug.id)}</section><section class="chapter">${sec('Clips')}
<div class="field"><span>Length</span><div class="plats">${[10, 15, 20].map((n) => `<button class="plat" data-len="${n}" aria-pressed="${S.len === n}">${n} sec</button>`).join('')}</div></div>
<div class="field"><span>How many</span><div class="plats">${[1, 2, 3].map((n) => `<button class="plat" data-n="${n}" aria-pressed="${S.n === n}">${n}</button>`).join('')}</div></div>
<button class="pz-toggle" data-act="caps" aria-pressed="${S.caps}"><span><b>Words on the video</b><small>The words appear as they are said.</small></span><span class="pz-sw" aria-hidden="true"></span></button>
<p class="pz-note">Free plan: clips up to ${FREE_MAX_SECONDS} seconds, with a new voice in any language and matched lips.</p></section>` : ''}
<div class="foot-bar"><button class="btn" data-act="make"${prs.length ? '' : ' disabled'}>${prs.length ? `Make ${prs.length} piece${prs.length > 1 ? 's' : ''}` : 'Pick an app'}</button></div>`, { back: '/', backLabel: 'Share' });
};
V.making = () => { const C = 2 * Math.PI * 52; return `<div class="pz-making"><div class="pz-mk-in"><img src="/img/logo-white.png" alt="Legacy Network" class="pz-mk-logo"><div class="pz-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="b"/><circle cx="60" cy="60" r="52" class="v" id="mr" style="stroke-dasharray:${C.toFixed(1)};stroke-dashoffset:${(C * (1 - work.pct / 100)).toFixed(1)}"/></svg><b id="mp">${Math.round(work.pct)}<i>%</i></b></div><span class="eyebrow light">${esc(work.who)}</span><h1 id="mk">${esc(work.msg)}</h1><p>Keep this screen open. Everything is made on your phone.</p></div></div>`; };
function madeRow(b) { const m = firstMedia(b); return `<a class="li" href="/made/${b.id}" data-go><span class="pz-mthumb">${m.type === 'video' ? `<video src="${m.src}#t=0.5" muted playsinline preload="metadata"></video>` : `<img src="${m.src}" alt="">`}</span><span class="tx"><b>${esc(b.title)}</b><span>${b.sel.length} piece${b.sel.length > 1 ? 's' : ''} · ${[...new Set(b.sel.map((x) => x.p.name))].slice(0, 3).join(', ')}${new Set(b.sel.map((x) => x.p.id)).size > 3 ? '…' : ''}</span></span>${I.chev}</a>`; }
const hid = (pre) => ([...ALL.values()].find((x) => x.h && x.h.startsWith(pre)) || {}).id;
const IDEAS = [
  { id: 'story', t: 'A real story as a Reel', d: 'Kimberly’s testimonial, cut short with the Editorial look.', img: '/img/s/kim.webp', tag: 'Editorial', ids: () => [hid('964ed8e6')], style: 'editorial' },
  { id: 'funnel', t: 'The Heart funnel, by text', d: 'A friendly message with the funnel picture, ready to send.', img: () => it$('f512')?.th, tag: 'Text', ids: () => ['f512'] },
  { id: 'flyers', t: 'Three flyers, one carousel', d: 'Heart, immune and the Nobel story, swipe by swipe.', img: () => it$(hid('e63f130f'))?.th, tag: 'Carousel', ids: () => [hid('e63f130f'), hid('2cb27117'), hid('d0efd497')] },
  { id: 'spanish', t: 'Boyd’s story, in Spanish', d: 'Same video, Spanish words for Spanish-speaking friends.', img: '/img/s/boyd.webp', tag: 'Español', ids: () => ['h0'], lang: 'es' },
  { id: 'own', t: 'Your own Zoom call, cut into clips', d: 'Long is fine. Prism finds the best moments.', icon: 'upload', tag: 'Your video' }
];
function startIdea(id) { const x = IDEAS.find((q) => q.id === id); if (!x) return; if (x.id === 'own') { $('#pick').click(); return; } const ids = x.ids().filter(Boolean); if (!ids.length) return; if (x.style) { S.style = x.style; S.styleSet = true; } if (x.lang) S.lang = x.lang; save(); SRC = { kind: 'pick', ids }; log('Legacy Prism idea: ' + x.t); go('/make'); }
const ideasBlock = (h) => `<section class="chapter">${sec(h, '', 'One tap and Prism gets it ready.')}<div class="pz-ideas">${IDEAS.map((x) => { const im = typeof x.img === 'function' ? x.img() : x.img; return `<button class="pz-idea" data-act="idea" data-id="${x.id}"><span class="pz-ideaimg">${im ? `<img src="${LOC(im)}" alt="" loading="lazy">` : `<span class="pz-ownic">${I[x.icon]}</span>`}<em>${esc(x.tag)}</em></span><span class="tx"><b>${esc(x.t)}</b><small>${esc(x.d)}</small></span>${I.chev}</button>`; }).join('')}</div></section>`;
V.madeAll = () => shell('made', pageH('', 'What you’ve <em>made.</em>', B.length ? '' : 'Nothing yet. Start with one of these.') + (B.length ? `<div class="list">${B.map(madeRow).join('')}</div><p class="pz-note">Finished pieces stay here while this page is open. Save or share them, or schedule them on the calendar.</p>` + ideasBlock('Make another') : ideasBlock('Ideas to get started') +
  `<p class="pz-note center">Or browse everything on <a class="link" href="/" data-go>Share</a>.</p>`));

/* a finished batch: one piece per app and format, shown on a real phone */
function mediaFor(b, pr, ci) {
  const f = pr.f, r = b.res;
  if (f.kind === 'video') { const c = r.clips[ci] || r.clips[0]; if (!c) return stillMedia(b, f.aspect); const v = c.ver && c.ver[f.aspect]; const file = v || c.files[f.aspect] || Object.values(c.files)[0]; return { type: 'video', src: url(file.blob), blob: file.blob, name: file.name, lang: v && v.lang }; }
  return stillMedia(b, f.aspect, f.kind === 'carousel');
}
function stillMedia(b, a, many) { const st = b.res.stills[a] || Object.values(b.res.stills).find((x) => x && x.length) || []; if (!st.length) { const c = b.res.clips[0]; if (c) { const file = Object.values(c.files)[0]; return { type: 'video', src: url(file.blob), blob: file.blob, name: file.name }; } return { type: 'img', src: '', blobs: [] }; } return many && st.length > 1 ? { type: 'carousel', srcs: st.map((x) => url(x.blob)), blobs: st.map((x) => x.blob), names: st.map((x) => x.name) } : { type: 'img', src: url(st[0].blob), blob: st[0].blob, name: st[0].name }; }
function firstMedia(b) { return mediaFor(b, b.sel[0], 0); }
const wordsOf = (b, pid) => b.words[pid] ?? (() => { const c = (b.res.copy || {})[pid] || {}; return [c.hook, c.caption, (c.hashtags || []).map((t) => (t.startsWith('#') ? t : '#' + t)).join(' ')].filter(Boolean).join('\n\n'); })();
V.made = (id) => {
  const b = B.find((x) => x.id === id); if (!b) { go('/made', true); return ''; }
  const cur = b.cur, pr = b.sel[cur.k], clips = b.res.clips, m = mediaFor(b, pr, cur.ci), w = wordsOf(b, pr.p.id);
  const plats = [...new Set(b.sel.map((x) => x.p.id))], fmts = b.sel.map((x, k) => ({ x, k })).filter((o) => o.x.p.id === pr.p.id);
  const isVid = pr.f.kind === 'video' && clips.length;
  return shell('made', `<div class="pz-made">
<div class="pz-mhead"><span class="eyebrow">${esc(b.title)}</span><h1>${esc(isVid ? (clips[cur.ci]?.title || 'Your clip') : (b.src.kind === 'own' ? 'Your photos' : 'Ready to post'))}</h1>${isVid ? `<p>${Math.round(clips[cur.ci].seconds)} seconds${m.lang ? ' · ' + esc(m.lang) : ''}</p>` : ''}</div>
${clips.length > 1 && pr.f.kind === 'video' ? `<div class="pill-row pz-clips">${clips.map((c, i) => `<button class="pill" data-ci="${i}" aria-pressed="${i === cur.ci}">Clip ${i + 1}</button>`).join('')}</div>` : ''}
<div class="pz-appbar">${plats.map((pid) => `<button data-app="${pid}" aria-label="${esc(P(pid).name)}" aria-pressed="${pid === pr.p.id}">${tile(pid, 44)}</button>`).join('')}</div>
${fmts.length > 1 ? `<div class="pz-fmts center">${fmts.map((o) => `<button class="pz-chip" data-k="${o.k}" aria-pressed="${o.k === cur.k}">${esc(o.x.f.label)}</button>`).join('')}</div>` : ''}
<div class="pz-stage"><div class="pz-phonewrap">${phone(pr, m, w, b)}</div>
<div class="pz-side">
<label class="field pz-words"><span>Words for ${esc(pr.p.name)}</span><textarea id="f-words" rows="6">${esc(w)}</textarea></label>
<button class="btn block" data-act="send">${I.up}Share to ${esc(pr.p.name)}</button>
<div class="pz-two"><button class="btn ghost" data-act="sched">${I.cal}Schedule</button><button class="btn ghost" data-act="copyw">${I.copy}Copy words</button></div>
${isVid ? `<div class="list pz-tools"><button class="li" data-sheet="lang"><span class="ic">${I.globe}</span><span class="tx"><b>Say it in another language</b><span>Same voice, new language${connected ? '' : ' · needs the AI service'}</span></span>${I.chev}</button><button class="li" data-sheet="edit"><span class="ic">${I.scissors}</span><span class="tx"><b>Trim or find another moment</b><span>Search what was said</span></span>${I.chev}</button></div>` : ''}
</div></div></div>`, { back: '/made', backLabel: 'Made' });
};

/* ---------- phone previews: how each piece looks inside the real app ---------- */
const CHAT = { messages: ['#fff', 'msg'], whatsapp: ['#efeae2', 'wa'], line: ['#8cabd9', 'ln'], telegram: ['#d5e6c6', 'tg'], kakao: ['#b2c7da', 'kk'], wechat: ['#ededed', 'wc'], email: ['#fff', 'em'] };
const TOPLBL = { instagram: { reel: 'Reels', story: '', feed: '' }, facebook: { reel: 'Reels', story: '' }, tiktok: { video: 'Following  ·  <b>For You</b>' }, youtube: { short: 'Shorts' }, whatsapp: { status: '' }, line: { voom: 'VOOM' }, snapchat: { spotlight: 'Spotlight' }, naver: { clip: 'Clip' }, wechat: { channels: 'Channels' }, douyin: { video: '推荐' }, vk: { clips: 'Clips' } };
const rail = `<span class="pv-rail"><img src="${ME.photo}" alt=""><i>${sv('<path d="M12 20s-7.4-4.4-9-9.4A4.9 4.9 0 0 1 12 7a4.9 4.9 0 0 1 9 3.6c-1.6 5-9 9.4-9 9.4z"/>')}</i><i>${sv('<path d="M4 6.6A2.6 2.6 0 0 1 6.6 4h10.8A2.6 2.6 0 0 1 20 6.6v7.2a2.6 2.6 0 0 1-2.6 2.6H9.2L4 20z"/>')}</i><i>${sv('<path d="M20.6 3.4 3.6 9.9l6.3 3 3 6.3z"/>')}</i></span>`;
function mediaEl(m, cls = '') {
  if (m.type === 'video') return `<video class="${cls}" src="${m.src}" autoplay loop muted playsinline data-snd></video>`;
  if (m.type === 'carousel') return `<div class="pv-car ${cls}">${m.srcs.map((s) => `<img src="${s}" alt="">`).join('')}</div><span class="pv-dots">${m.srcs.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</span>`;
  return m.src ? `<img class="${cls}" src="${m.src}" alt="">` : '';
}
function phone(pr, m, words, b) {
  const p = pr.p, f = pr.f, view = f.view || (f.aspect === '9:16' ? 'full' : viewFor(f)), first = (words || '').split('\n').filter(Boolean), cap = esc(first.slice(0, 2).join(' '));
  const who = (b && b.who ? b.who.split(/[ .,]/)[0] : '') || 'Friend';
  let inner = '';
  if (p.id === 'email') {
    inner = `<div class="pv-mail"><div class="pv-mhd"><span>Cancel</span><b>New Message</b><span class="pv-send">${sv('<path d="M12 19V5M6 11l6-6 6 6"/>')}</span></div><div class="pv-mf"><small>To:</small> ${esc(who)}</div><div class="pv-mf"><small>Subject:</small> ${esc((first[0] || 'Thought of you').slice(0, 60))}</div><div class="pv-mbody"><p>${esc(first.slice(1).join(' ') || first[0] || '')}</p>${mediaEl(m, 'pv-mm')}<p class="pv-sig">${esc(ME.name)}</p></div></div>`;
  } else if (view === 'chat' || CHAT[p.id] && view !== 'full' && view !== 'feed') {
    const [bg, k] = CHAT[p.id] || ['#fff', 'msg'];
    inner = `<div class="pv-chat pv-${k}" style="background:${bg}"><div class="pv-chd"><span class="pv-bk">${I.back}</span><span class="pv-cav">${esc(who.charAt(0).toUpperCase())}</span><b>${esc(who)}</b>${mark(p.brand, 16, 'color')}</div><div class="pv-cbody"><div class="pv-bub me media">${mediaEl(m)}</div>${cap ? `<div class="pv-bub me">${cap}</div>` : ''}<span class="pv-tm">Delivered</span></div><div class="pv-cin"><span></span></div></div>`;
  } else if (view === 'full') {
    const lbl = (TOPLBL[p.id] || {})[f.id];
    inner = `<div class="pv-full">${mediaEl(m, 'pv-fill')}<span class="pv-shade"></span>${lbl ? `<span class="pv-toplbl">${lbl}</span>` : ''}${f.id === 'story' || f.id === 'status' ? `<span class="pv-bars"><i></i></span><span class="pv-sthd"><img src="${ME.photo}" alt=""><b>${esc(ME.handle)}</b><small>now</small></span>` : rail}<span class="pv-cap"><b>@${esc(ME.handle)}</b>${cap ? `<span>${cap}</span>` : ''}</span><span class="pv-mark">${mark(p.brand, 16, 'tile')}</span></div>`;
  } else {
    const ar = (ASPECTS[f.aspect] || ASPECTS['1:1']);
    inner = `<div class="pv-feed"><div class="pv-fhd">${mark(p.brand, 18, 'color')}<b>${esc(p.name)}</b></div><div class="pv-post"><span class="pv-ph"><img src="${ME.photo}" alt=""><b>${esc(ME.handle)}</b><small>•••</small></span><div class="pv-media" style="aspect-ratio:${ar.w}/${ar.h}">${mediaEl(m, 'pv-fill')}</div><span class="pv-acts">${sv('<path d="M12 20s-7.4-4.4-9-9.4A4.9 4.9 0 0 1 12 7a4.9 4.9 0 0 1 9 3.6c-1.6 5-9 9.4-9 9.4z"/>')}${sv('<path d="M4 6.6A2.6 2.6 0 0 1 6.6 4h10.8A2.6 2.6 0 0 1 20 6.6v7.2a2.6 2.6 0 0 1-2.6 2.6H9.2L4 20z"/>')}${sv('<path d="M20.6 3.4 3.6 9.9l6.3 3 3 6.3z"/>')}</span><p class="pv-fcap"><b>${esc(ME.handle)}</b> ${esc(first.join(' ').slice(0, 160))}</p></div></div>`;
  }
  return `<div class="pv-phone" data-act="sound"><span class="pv-island"></span><span class="pv-status"><b>9:41</b><span>●●● ▮</span></span>${inner}</div>`;
}

/* ---------- calendar ---------- */
const dayKey = (d) => d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
const onDay = (d) => S.sched.filter((x) => dayKey(new Date(x.at)) === dayKey(d)).sort((a, b) => a.at - b.at);
const dLong = (d) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
function schedRow(x) { const pl = P(x.p), when = new Date(x.at), past = x.at < Date.now();
  return `<button class="li pz-srow${past ? ' past' : ''}" data-sitem="${x.id}"><span class="pz-mthumb">${x.thumb ? `<img src="${x.thumb}" alt="">` : ''}<span class="pz-mtag">${tile(x.p, 18)}</span></span><span class="tx"><b>${esc(x.title)}</b><span>${t12(when)} · ${esc(pl?.name || '')} ${esc(F(x.p, x.f)?.label || '')}${past ? ' · posted time passed' : ''}</span></span>${I.chev}</button>`; }
V.calendar = () => {
  const now = new Date(); if (!calM) calM = new Date(now.getFullYear(), now.getMonth(), 1); if (!calSel) { calSel = new Date(now); calSel.setHours(0, 0, 0, 0); }
  const y = calM.getFullYear(), mo = calM.getMonth(), first = new Date(y, mo, 1).getDay(), days = new Date(y, mo + 1, 0).getDate();
  let cells = ''; for (let i = 0; i < first; i++) cells += '<span class="pz-blank"></span>';
  for (let d = 1; d <= days; d++) { const dt = new Date(y, mo, d), its = onDay(dt), today = dayKey(dt) === dayKey(now), sel = dayKey(dt) === dayKey(calSel), past = dt < new Date(now.getFullYear(), now.getMonth(), now.getDate());
    cells += `<button class="pz-day${today ? ' today' : ''}${sel ? ' sel' : ''}${its.length ? ' has' : ''}${past ? ' past' : ''}" data-day="${y}-${mo}-${d}" aria-label="${dLong(dt)}${its.length ? ', ' + its.length + ' scheduled' : ''}">${its.length && its[0].thumb ? `<img src="${its[0].thumb}" alt="">` : ''}<b>${d}</b>${its.length > 1 ? `<i>${its.length}</i>` : ''}</button>`; }
  const list = onDay(calSel), soon = S.sched.filter((x) => x.at >= Date.now()).sort((a, b) => a.at - b.at), selPast = calSel < new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const nextWeek = soon.filter((x) => dayKey(new Date(x.at)) !== dayKey(calSel)).slice(0, 6);
  return shell('calendar', pageH('', 'Your posting <em>calendar.</em>', soon.length ? `${soon.length} coming up. Tap a day to see or plan it.` : 'Plan a day, make something, and it lands here.') +
    `<div class="pz-cal"><div class="pz-calh"><button class="ico-btn" data-mo="-1" aria-label="Previous month">${I.back}</button><b>${calM.toLocaleString('en-US', { month: 'long', year: 'numeric' })}</b><button class="ico-btn pz-next" data-mo="1" aria-label="Next month">${I.back}</button></div>
<div class="pz-wk">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => `<span>${d}</span>`).join('')}</div><div class="pz-calgrid">${cells}</div>
${dayKey(calM) !== dayKey(new Date(now.getFullYear(), now.getMonth(), 1)) || dayKey(calSel) !== dayKey(now) ? `<button class="pz-today" data-act="caltoday">Today</button>` : ''}</div>
<section class="chapter">${sec(dLong(calSel), list.length ? `<span class="pz-count">${list.length}</span>` : '')}
${list.length ? `<div class="list">${list.map(schedRow).join('')}</div>` : `<div class="pz-empty sm"><p>${selPast ? 'Nothing went out this day.' : 'Nothing planned yet.'}</p></div>`}
${selPast ? '' : `<button class="btn block pz-plan" data-act="planday">${I.plus}Plan a post for ${calSel.toLocaleDateString('en-US', { weekday: 'long' })}</button>`}</section>
${nextWeek.length ? `<section class="chapter">${sec('Coming up', S.sched.some((x) => x.at >= Date.now()) ? '<button class="link" data-act="icsall">Add all to my calendar</button>' : '')}<div class="list">${nextWeek.map((x, i) => { const h = new Date(x.at).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), prev = i ? new Date(nextWeek[i - 1].at).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : ''; return (h !== prev ? `<div class="pz-update">${h}</div>` : '') + schedRow(x); }).join('')}</div></section>` : ''}`);
};
// a calendar file the phone's own calendar opens, with an alert at posting time
function ics(items) {
  const z = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''), clean = (t) => String(t).replace(/[,;\\]/g, ' ').replace(/\n/g, '\\n');
  const ev = items.map((x) => ['BEGIN:VEVENT', 'UID:prism-' + x.id + '@legacynetwork', 'DTSTAMP:' + z(new Date()), 'DTSTART:' + z(new Date(x.at)), 'DTEND:' + z(new Date(x.at + 15 * 60e3)), 'SUMMARY:' + clean('Post to ' + (P(x.p)?.name || '') + ': ' + x.title), 'DESCRIPTION:' + clean((x.words || '').slice(0, 900) + '\n\nOpen Legacy Prism: ' + location.origin + '/calendar'), 'URL:' + location.origin + '/calendar', 'BEGIN:VALARM', 'TRIGGER:-PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:' + clean('Time to post: ' + x.title), 'END:VALARM', 'END:VEVENT'].join('\r\n'));
  const f = new File([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Legacy Network//Prism//EN', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR'].join('\r\n')], items.length === 1 ? 'legacy-post.ics' : 'legacy-posts.ics', { type: 'text/calendar' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); log('Legacy Prism calendar file for ' + items.length + ' post(s)'); toast('Open the file to add it to your calendar, with a reminder at posting time');
}
// while Prism is open, it taps you on the shoulder when something is due
let dueTimer = null;
function watchDue() { clearInterval(dueTimer); dueTimer = setInterval(() => { const now = Date.now(); S.sched.forEach((x) => { if (!x.told && x.at <= now && x.at > now - 6 * 3600e3) { x.told = 1; save(); toast('Time to post: ' + x.title); try { if ('Notification' in window && Notification.permission === 'granted') new Notification('Time to post', { body: x.title + ' · ' + (P(x.p)?.name || ''), icon: '/img/icon.png' }); } catch (e) {} log('Legacy Prism reminder: ' + x.title); } }); }, 30000); }
V.me = () => shell('', pageH('', 'Prism <em>settings.</em>') + `
<div class="list"><div class="li"><img class="avatar" src="${ME.photo}" alt="" style="width:44px;height:44px"><span class="tx"><b>${esc(ME.name)}</b><span>Free plan · clips up to ${FREE_MAX_SECONDS} seconds</span></span></div>
<div class="li"><span class="ic">${I.spark}</span><span class="tx"><b>AI service</b><span>${connected ? 'Connected. Words, voices and lips are on.' : 'Not reachable right now. Cutting and sizing still work.'}</span></span></div></div>
<section class="chapter">${sec('Activity', '<button class="link" data-act="clearlog">Copy all</button>')}<div class="pz-log">${getLog().slice(-60).reverse().map((l) => { const i = String(l).indexOf('  '); return `<div><small>${esc(String(l).slice(0, i))}</small>${esc(String(l).slice(i + 2))}</div>`; }).join('') || '<div>Nothing yet.</div>'}</div></section>`, { back: '/', backLabel: 'Create' });

/* ---------- sheets ---------- */
let sheetK = '', S2 = { vl: '', lips: false, q: '', hits: null, ds: 0, de: 0 };
const curB = () => B.find((x) => x.id === path().split('/')[2]);
const SH = {
  view: (id) => { const x = it$(id); if (!x) return ''; const on = S.pick.includes(id);
    const body = x.k === 'video' ? `<video class="pz-vw" src="${x.src}" controls playsinline autoplay poster="${x.th}"></video>` : x.k === 'person' ? `<video class="pz-vw" src="${PEOPLE[x.i].video}#t=${PEOPLE[x.i].clip.start}" controls playsinline autoplay></video>` : x.k === 'audio' ? `<div class="pz-aud big">${I.mic}<i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><audio src="${x.src}" controls autoplay style="width:100%"></audio>` : x.k === 'doc' ? `<img class="pz-vw doc" src="${x.th}" alt=""><a class="link" href="${x.src}" target="_blank" rel="noopener">Open the full PDF</a>` : `<img class="pz-vw" src="${x.k === 'img' ? WS(x.h, 1200) : x.th}" alt="">`;
    return `<span class="eyebrow">${KIND[x.k]} · ${esc(shelfName(x.s))}</span><h2>${esc(x.t)}</h2>${x.d ? `<p class="pz-note">${esc(x.d)}</p>` : ''}${body}<div class="pz-two" style="margin-top:1rem"><button class="btn" data-act="makeone" data-id="${id}">${isMotion(x) ? I.scissors + 'Make clips' : I.spark + 'Make posts'}</button><button class="btn ghost" data-act="pickone" data-id="${id}">${on ? 'Unpick' : 'Pick with others'}</button></div>`; },
  lang: () => { const b = curB(), spoken = b.res.spoken; return `<h2>Say it in</h2><p class="pz-note">Same voice, new language, for clips up to ${FREE_MAX_SECONDS} seconds.</p><div class="plats">${LANGUAGES.filter(([c]) => c !== spoken).slice(0, 14).map(([c, n]) => `<button class="plat" data-vl="${c}" aria-pressed="${S2.vl === c}">${n}</button>`).join('')}</div>
<button class="pz-toggle" data-act="lips" aria-pressed="${S2.lips}"><span><b>Match the lips</b><small>Takes a few minutes longer. Daily free limit.</small></span><span class="pz-sw" aria-hidden="true"></span></button>
<button class="btn block" data-act="dub"${busy || !S2.vl ? ' disabled' : ''}>${esc(busy || (S2.vl ? 'Make the ' + LANGUAGES.find(([c]) => c === S2.vl)[1] + ' version' : 'Pick a language'))}</button>`; },
  edit: () => { const b = curB(), c = b.res.clips[b.cur.ci]; const st = Math.max(0, c.parts[0].start + S2.ds), en = c.parts[c.parts.length - 1].end + S2.de; const nud = (w) => `<div class="plats">${[[-2, '2 sec earlier'], [-0.5, 'A bit earlier'], [0.5, 'A bit later'], [2, '2 sec later']].map(([d, l]) => `<button class="plat" data-nudge="${w}|${d}">${l}</button>`).join('')}</div>`;
    return `<h2>Trim or find a moment</h2><div class="field"><span>Starts at ${fmt(st)}</span>${nud('s')}</div><div class="field"><span>Ends at ${fmt(en)}</span>${nud('e')}</div><button class="btn block" data-act="recut"${busy ? ' disabled' : ''}>${esc(busy || 'Save the new cut')}</button>
<label class="field" style="margin-top:1.4rem"><span>Find another moment</span><input id="f-find" value="${esc(S2.q)}" placeholder="A word or a topic, like family" enterkeyhint="search"></label><div class="pz-two"><button class="btn ghost" data-act="find">Search the words</button><button class="btn ghost" data-act="findai">Let Prism pick</button></div>
${S2.hits ? (S2.hits.length ? `<div class="list" style="margin-top:1rem">${S2.hits.map((h) => `<button class="li" data-hit="${h.vi}|${h.i}"><span class="ic"><b style="font-size:.75rem">${fmt(h.start)}</b></span><span class="tx"><span>${esc(h.text.slice(0, 110))}</span></span></button>`).join('')}</div>` : '<p class="pz-note">Nothing said matches that.</p>') : ''}`; },
  sched: () => { const d = new Date(Date.now() + 3600e3); d.setMinutes(0, 0, 0); if (S.planDay && S.planDay > Date.now() - 86400e3) { const pd = new Date(S.planDay); if (pd.toDateString() !== new Date().toDateString()) { d.setFullYear(pd.getFullYear(), pd.getMonth(), pd.getDate()); d.setHours(9, 0, 0, 0); } } const ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), dm = d.getHours() * 60; let o = ''; for (let mi = 0; mi < 1440; mi += 15) { const hh = Math.floor(mi / 60); o += `<option value="${mi}"${mi === dm ? ' selected' : ''}>${(hh % 12) || 12}:${String(mi % 60).padStart(2, '0')} ${hh < 12 ? 'AM' : 'PM'}</option>`; }
    return `<h2>Schedule it</h2><p class="pz-note">It shows on your calendar, and you get the piece ready to post at that time.</p><div class="form2"><label class="field"><span>Day</span><input type="date" id="f-day" value="${ds}"></label><label class="field"><span>Time</span><select id="f-time">${o}</select></label></div><button class="btn block" data-act="dosched">Add to calendar</button>`; },
  sitem: (id) => { const x = S.sched.find((q) => q.id === id); if (!x) return ''; const b = B.find((q) => q.id === x.b); const pr = { p: P(x.p), f: F(x.p, x.f) }; const m = b ? mediaFor(b, b.sel[x.k] || b.sel[0], x.ci || 0) : { type: 'img', src: x.thumb };
    const d = new Date(x.at), ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), dm = d.getHours() * 60 + Math.round(d.getMinutes() / 15) * 15; let o = ''; for (let mi = 0; mi < 1440; mi += 15) { const hh = Math.floor(mi / 60); o += `<option value="${mi}"${mi === dm ? ' selected' : ''}>${(hh % 12) || 12}:${String(mi % 60).padStart(2, '0')} ${hh < 12 ? 'AM' : 'PM'}</option>`; }
    return `<span class="eyebrow">${esc(pr.p.name)} · ${esc(pr.f.label)}</span><h2>${esc(x.title)}</h2><div class="pz-phonewrap sm">${phone(pr, m, x.words, b)}</div>
<div class="form2"><label class="field"><span>Day</span><input type="date" id="f-day" value="${ds}"></label><label class="field"><span>Time</span><select id="f-time">${o}</select></label></div>
<button class="btn block" data-act="resched" data-id="${x.id}">Save the new time</button>
<div class="pz-two" style="margin-top:.6rem">${b ? `<a class="btn ghost" href="/made/${b.id}" data-go>${I.up}Share now</a>` : `<button class="btn ghost" data-act="copysched" data-id="${x.id}">${I.copy}Copy words</button>`}<button class="btn ghost" data-act="icsone" data-id="${x.id}">${I.cal}Add to my calendar</button></div>
${b ? '' : '<p class="pz-note">The finished video stays on the phone it was made on. The words and time are saved here.</p>'}
<button class="pz-remove" data-unsched="${x.id}">Take it off the calendar</button>`; }
};
function sheet(k, arg) { closeSheet(); sheetK = k; toHost({ sheet: true }); const bg = document.createElement('div'); bg.className = 'sheet-bg'; bg.dataset.close = '1'; bg.innerHTML = `<div class="sheet" role="dialog"><button class="pz-x" data-close="1" aria-label="Close">${I.x}</button>${SH[k](arg)}</div>`; document.body.append(bg); bg.addEventListener('click', onTap); const f = $('#f-find'); if (f) f.onkeydown = (e) => { if (e.key === 'Enter') find(); }; sheet.arg = arg; }
function closeSheet() { if (sheetK) toHost({ sheet: false }); sheetK = ''; $$('.sheet-bg').forEach((e) => e.remove()); }
const resheet = () => { const q = $('#f-find')?.value; if (q != null) S2.q = q; if (sheetK) sheet(sheetK, sheet.arg); };
const setBusy = (m) => { busy = m; const b = $('.sheet .btn'); if (b && m) { b.textContent = m; b.disabled = true; } else resheet(); };

/* ---------- router (pages glide inside one standing frame, like V11) ---------- */
const path = () => location.pathname.replace(/\/+$/, '') || '/';
let lastP = null;
function mount(html, p) {
  const cur = app.firstElementChild; let kind = '';
  if (lastP !== null && lastP !== p) { const da = lastP.split('/').length, db = p.split('/').length; kind = db > da ? 'in-fwd' : db < da ? 'in-back' : 'in-tab'; }
  if (cur && cur.classList.contains('shell') && html.startsWith('<div class="shell"')) {
    const t = document.createElement('div'); t.innerHTML = html; const n = t.firstElementChild;
    cur.replaceChild($('.top', n), $('.top', cur)); cur.replaceChild($('main', n), $('main', cur));
    const nt = $('.tabs', n), ot = $('.tabs', cur), ni = nt.getAttribute('data-i'), moved = +ni > -1 && ni !== ot.getAttribute('data-i');
    $$('a', ot).forEach((x, i) => { if ($$('a', nt)[i].hasAttribute('aria-current')) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    ot.setAttribute('data-i', ni); if (+ni < 0) ot.setAttribute('data-none', ''); else { ot.removeAttribute('data-none'); ot.style.setProperty('--i', ni); }
    if (moved) { const l = $('.lens', ot); l.classList.remove('mv'); void l.offsetWidth; l.classList.add('mv'); }
  } else app.innerHTML = html;
  const mn = $('main', app); if (mn && kind) mn.classList.add(kind); lastP = p;
}
function render() {
  const p = path(); let html = '', m;
  toHost({ busy: busy === 'making', path: p });
  if (busy === 'making') { app.innerHTML = V.making(); lastP = '/making'; return; }
  if (p === '/') html = V.share(); else if (p === '/library' || p === '/create') return go('/', true); else if ((m = p.match(/^\/s\/(\w+)$/))) html = V.shelf(m[1]); else if ((m = p.match(/^\/f\/(\d+)$/))) html = V.funnel(m[1]); else if (p === '/make') html = V.make(); else if (p === '/made') html = V.madeAll();
  else if ((m = p.match(/^\/made\/([\w-]+)$/))) html = V.made(m[1]); else if (p === '/calendar') html = V.calendar(); else if (p === '/me') html = V.me(); else return go('/', true);
  if (!html) return; mount(html, p); playLooks();
  document.title = ({ '/': 'Share', '/made': 'Made', '/calendar': 'Calendar' }[p] || 'Prism') + ' · Legacy Prism';
  if (p === '/') { spy(); const q = $('#f-q'); if (q) q.oninput = () => { S.q = q.value; const body = $('#lib-body'); body.innerHTML = libBody(q.value.trim()); playLooks(); $('#spy').hidden = !!q.value.trim(); const wy = $('.pz-why'); if (wy) wy.hidden = !!q.value.trim(); }; }
}
function go(to, replace) { closeSheet(); if (to !== path()) history[replace ? 'replaceState' : 'pushState']({}, '', to); render(); if (!replace) window.scrollTo(0, 0); }
addEventListener('popstate', render);

/* ---------- making: the real engine ---------- */
const STAGE = { open: 'Opening the video', listen: 'Listening to every word', pick: 'Finding the best moments', cut: 'Cutting it for each app', words: 'Writing the words' };
function progress(msg, pct) { work.msg = msg; work.pct = Math.max(work.pct, Math.min(99, pct)); const h = $('#mk'), r = $('#mr'), n = $('#mp'); if (h) { if (h.textContent !== msg) h.textContent = msg; const C = 2 * Math.PI * 52; r.style.strokeDashoffset = (C * (1 - work.pct / 100)).toFixed(1); n.innerHTML = Math.round(work.pct) + '<i>%</i>'; } }
function readForm() { const r = $('#f-region'), l = $('#f-lang'), w = $('#f-who'); if (l) S.lang = l.value; if (w) S.who = w.value.trim(); save(); if (r && r.value !== S.region) { S.region = r.value; } }
async function make() {
  readForm(); const sel = pairs(); if (!sel.length || busy) return; const s = srcInfo();
  const its = SRC.kind === 'pick' ? SRC.ids.map(it$).filter(Boolean) : [];
  const topic = [s.title, its.map((x) => x.t + (x.d ? ': ' + x.d : '') + ' (' + shelfName(x.s) + ')').join('; '), S.who ? 'Who it is for: ' + S.who : ''].filter(Boolean).join('\n');
  work = { msg: 'Starting', pct: 2, who: s.title }; busy = 'making'; render(); window.scrollTo(0, 0);
  log(`Legacy Prism make: ${s.title}, ${sel.length} pieces (${sel.map((x) => x.p.id + '/' + x.f.id).join(', ')}), ${S.aud}, ${S.region}, ${S.lang}`);
  try {
    let res;
    const mo = its.filter(isMotion), still = its.filter((x) => !isMotion(x));
    if (SRC.kind === 'pick' && !mo.length) res = await makeFromPages(still, sel, topic);
    else {
      let files = [];
      if (SRC.kind === 'own') files = SRC.files.map((f) => ({ file: f, kind: f.type.startsWith('video') ? 'video' : 'image', name: f.name, url: url(f) }));
      else for (let i = 0; i < mo.length; i++) { const f = await fetchPiece(mo[i], (p) => progress(mo.length > 1 ? `Getting ${i + 1} of ${mo.length}` : 'Getting the ' + (mo[i].k === 'audio' ? 'recording' : 'video'), 2 + 8 * ((i + p) / mo.length))); files.push({ file: f, kind: 'video', name: f.name, url: URL.createObjectURL(f) }); }
      const hookHint = mo.length ? (mo[0].t.split(' · ')[1] || mo[0].t) : '';
      res = await makePosts({ files, sel, style: S.style, hookHint, n: String(S.n), len: String(Math.min(FREE_MAX_SECONDS, S.len)), caps: S.caps ? 'on' : 'off', audience: S.aud, fit: 'fill', quality: '720', lang: S.lang, region: S.region, topic, connected }, (st, msg, pct) => progress(STAGE[st] || msg, pct));
      const ss = sel.filter((x) => x.f.kind !== 'video');
      if (still.length && ss.length) { const r2 = await makeFromPages(still, ss, topic, true); Object.keys(r2.stills).forEach((a) => { res.stills[a] = r2.stills[a].concat(res.stills[a] || []); }); }
    }
    const b = { id: Math.random().toString(36).slice(2, 8), title: s.title, src: { kind: SRC.kind }, res, sel, words: {}, who: S.who, cur: { k: 0, ci: 0 }, made: Date.now() };
    B.unshift(b); busy = ''; log(`Legacy Prism made ${res.clips.length} clip(s), ${Object.values(res.stills || {}).reduce((a, x) => a + x.length, 0)} still(s)`); go('/made/' + b.id, true);
  } catch (e) { busy = ''; log('Legacy Prism make failed: ' + (e.message || e)); go('/make', true); toast('Prism could not finish: ' + (e.message || e)); }
}
// Bring a Legacy video or recording into the phone so it can be cut. Recordings get a Legacy picture to play over.
async function fetchPiece(x, prog) {
  const src = x.k === 'person' ? PEOPLE[x.i].video : MB + x.h, name = (x.k === 'person' ? PEOPLE[x.i].file : x.t.replace(/[^\w ,&'-]+/g, '').slice(0, 60) + '.' + x.h.split('.').pop());
  let r; try { r = await fetch(src); } catch (e) { throw new Error(HOSTED ? 'That file would not load. Check the connection and try again.' : 'Legacy videos are cut on the Prism website. Open Prism there to cut this one.'); }
  if (!r.ok) throw new Error('That file would not load (' + r.status + ')');
  const total = +r.headers.get('content-length') || 0, rd = r.body.getReader(), parts = []; let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; if (total) prog(got / total); }
  const type = x.k === 'audio' ? 'audio/mpeg' : (x.h.endsWith('.mov') ? 'video/quicktime' : 'video/mp4');
  const file = new File(parts, name, { type }); log(`Legacy Prism got ${x.t} (${(got / 1048576).toFixed(1)} MB)`);
  return x.k === 'audio' ? await audioToVideo(file, x) : file;
}
async function audioToVideo(file, x) {
  progress('Putting the recording on a Legacy picture', 10);
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1080; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 700, 1080); gr.addColorStop(0, '#3f82dd'); gr.addColorStop(0.5, '#3171CC'); gr.addColorStop(1, '#173d7a'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1080);
  // everything sits in the middle so it survives a tall (9:16) or wide (16:9) cut
  const logo = await loadImg('/img/logo-white.png'); g.drawImage(logo, 430, 250, 220, 220 * logo.height / logo.width);
  try { await document.fonts.load('800 50px "Open Sans"'); } catch (e) {}
  const [who, what] = x.t.split(' · ');
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '800 60px "Open Sans", sans-serif'; g.fillText(who, 540, 470);
  g.font = '600 38px "Open Sans", sans-serif'; wrap(g, what || 'A real Legacy story', 540, 3).forEach((l, i) => g.fillText(l, 540, 540 + i * 50));
  g.font = '400 30px "Open Sans", sans-serif'; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText('A real Legacy story', 540, 720);
  for (let i = 0; i < 21; i++) { const hgt = 16 + 50 * Math.abs(Math.sin(i * 1.7)); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.roundRect(330 + i * 20, 800 - hgt / 2, 10, hgt, 5); g.fill(); }
  const bg = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.9));
  const ff = await getFF(); await ff.writeFile('bg.jpg', new Uint8Array(await bg.arrayBuffer())); await ff.writeFile('a.mp3', new Uint8Array(await file.arrayBuffer()));
  const rc = await ff.exec(['-hide_banner', '-loop', '1', '-framerate', '2', '-i', 'bg.jpg', '-i', 'a.mp3', '-c:v', 'libx264', '-preset', 'ultrafast', '-tune', 'stillimage', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-shortest', 'av.mp4']);
  if (rc !== 0) throw new Error('The recording could not be turned into a video');
  const out = await ff.readFile('av.mp4'); try { await ff.deleteFile('bg.jpg'); await ff.deleteFile('a.mp3'); await ff.deleteFile('av.mp4'); } catch (e) {}
  return new File([out.buffer], file.name.replace(/\.\w+$/, '') + '.mp4', { type: 'video/mp4' });
}
// Library pages become finished, on-brand posts: drawn here for each shape, then the AI writes the words.
async function makeFromPages(src, sel, topic, quiet) {
  const its = src.map((x) => ({ t: x.t, d: x.d || (x.k === 'doc' ? 'A Legacy guide to read and keep' : x.k === 'img' ? shelfName(x.s) + ' · Legacy Network' : shelfName(x.s)), ...artOf(x) }));
  try { await document.fonts.load('800 60px "Open Sans"'); await document.fonts.load('400 40px "Open Sans"'); } catch (e) {}
  const aspects = [...new Set(sel.map((x) => x.f.aspect))], stills = {}; let k = 0; const tot = aspects.length * its.length;
  const logo = await loadImg('/img/logo-white.png');
  for (const a of aspects) { stills[a] = []; for (const it of its) { progress('Designing ' + it.t, 8 + 70 * (k++ / tot)); stills[a].push({ blob: await drawPage(it, a, logo), name: `legacy-${it.t.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${a.replace(':', 'x')}.jpg` }); } }
  if (quiet) return { stills };
  progress('Writing the words', 85);
  const platforms = [...new Set(sel.map((s) => s.p.id))].map((id) => ({ id, name: P(id).name, formats: sel.filter((s) => s.p.id === id).map((s) => s.f.label) }));
  let copy = {};
  try { const j = await ai('copy', { topic, files: its.map((x) => x.t), audience: S.aud, region: REGIONS.find((r) => r.id === S.region)?.name, language: LANGUAGES.find(([c]) => c === S.lang)?.[1], platforms }); copy = matchCopy(j.copy || {}, platforms); log('Legacy Prism words by ' + (j.model || 'AI')); }
  catch (e) { log('Legacy Prism words fallback: ' + e.message); platforms.forEach((p) => { copy[p.id] = { hook: its[0].t, caption: its[0].d, hashtags: [] }; }); }
  return { clips: [], stills, copy, sel, spoken: S.lang, heard: [], src: {} };
}
const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => no(new Error('Image would not load')); i.src = src; });
function wrap(x, text, maxW, maxLines) { const words = text.split(' '), lines = []; let line = ''; for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; } if (line) lines.push(line); if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '…'); } return lines; }
async function drawPage(it, a, logo) {
  const { w, h } = ASPECTS[a], c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), img = await loadImg(it.img), u = Math.min(w, h) / 1080, wide = w / h > 1.2;
  if (it.shot ?? isShot(it.img)) {
    const g = x.createLinearGradient(0, 0, w * 0.6, h); g.addColorStop(0, '#3f82dd'); g.addColorStop(0.45, '#3171CC'); g.addColorStop(1, '#173d7a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const rg = x.createRadialGradient(w * (wide ? 0.72 : 0.5), h * (wide ? 0.5 : 0.4), 10, w * (wide ? 0.72 : 0.5), h * (wide ? 0.5 : 0.4), Math.max(w, h) * 0.45); rg.addColorStop(0, 'rgba(255,255,255,.35)'); rg.addColorStop(0.55, 'rgba(255,255,255,.08)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = rg; x.fillRect(0, 0, w, h);
    const card = wide ? { x: w * 0.5, y: h * 0.1, w: w * 0.44, h: h * 0.8 } : { x: w * 0.1, y: h * 0.17, w: w * 0.8, h: h * (h / w > 1.5 ? 0.44 : 0.46) }, rad = 48 * u;
    x.save(); x.shadowColor = 'rgba(8,24,56,.35)'; x.shadowBlur = 60 * u; x.shadowOffsetY = 24 * u; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(card.x, card.y, card.w, card.h, rad); x.fill(); x.restore();
    const box = { x: card.x + card.w * 0.1, y: card.y + card.h * 0.08, w: card.w * 0.8, h: card.h * 0.84 }, s = Math.min(box.w / img.width, box.h / img.height); x.drawImage(img, box.x + (box.w - img.width * s) / 2, box.y + (box.h - img.height * s) / 2, img.width * s, img.height * s);
  } else {
    const s = Math.max(w / img.width, h / img.height); x.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
    const g = x.createLinearGradient(0, h * 0.35, 0, h); g.addColorStop(0, 'rgba(15,44,92,0)'); g.addColorStop(1, 'rgba(15,44,92,.92)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  }
  const lw = 230 * u, lh = lw * logo.height / logo.width; x.drawImage(logo, 60 * u, 60 * u, lw, lh);
  const tx = wide ? 70 * u : 70 * u, maxW = wide ? w * 0.42 : w - 140 * u; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic';
  x.font = `800 ${Math.round(84 * u)}px "Open Sans", sans-serif`; const tl = wrap(x, it.t, maxW, 3);
  x.font = `400 ${Math.round(38 * u)}px "Open Sans", sans-serif`; const dl = wrap(x, it.d, maxW, 3);
  const lhT = 92 * u, lhD = 52 * u, blockH = tl.length * lhT + 24 * u + dl.length * lhD; let y = wide ? (h - blockH) / 2 + lhT * 0.8 : h - (h / w > 1.5 ? 330 : 90) * u - blockH + lhT * 0.8;
  x.font = `800 ${Math.round(84 * u)}px "Open Sans", sans-serif`; tl.forEach((l) => { x.fillText(l, tx, y); y += lhT; }); y += 24 * u - lhT + lhD;
  x.font = `400 ${Math.round(38 * u)}px "Open Sans", sans-serif`; x.fillStyle = 'rgba(255,255,255,.88)'; dl.forEach((l) => { x.fillText(l, tx, y); y += lhD; });
  return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.9));
}

/* ---------- tools on a finished clip ---------- */
async function addCut(b, parts, title, replace) {
  try { const old = b.res.clips[b.cur.ci]; const c = await cutClip(b.res, old.vi, parts, title, (m) => setBusy(m)); if (replace) { c.why = old.why; b.res.clips[b.cur.ci] = c; } else { b.res.clips.unshift(c); b.cur.ci = 0; } busy = ''; S2.ds = 0; S2.de = 0; closeSheet(); render(); toast(replace ? 'Clip updated' : 'New clip added'); }
  catch (e) { busy = ''; log('Legacy Prism cut failed: ' + (e.message || e)); resheet(); toast(e.message || 'Could not do that'); }
}
function recut() { const b = curB(), c = b.res.clips[b.cur.ci]; if (busy) return; if (!S2.ds && !S2.de) { closeSheet(); return; } const parts = c.parts.map((p) => ({ ...p })); parts[0].start = Math.max(0, parts[0].start + S2.ds); parts[parts.length - 1].end += S2.de; if (parts.reduce((a, p) => a + p.end - p.start, 0) > FREE_MAX_SECONDS) { toast(`Free clips stop at ${FREE_MAX_SECONDS} seconds`); return; } setBusy('Cutting the new version'); addCut(b, parts, c.title, true); }
function find() { const b = curB(), q = ($('#f-find')?.value || '').trim(); S2.q = q; if (!q) return; const terms = q.toLowerCase().split(/[^\p{L}\p{N}']+/u).filter((t) => t.length > 1), hits = []; (b.res.heard || []).forEach((h, vi) => (h?.segments || []).forEach((s, i) => { const t = s.text.toLowerCase(), n = terms.filter((y) => t.includes(y)).length; if (n) hits.push({ vi, i, start: s.start, text: s.text.trim(), n }); })); const most = Math.max(0, ...hits.map((h) => h.n)); S2.hits = hits.filter((h) => h.n === most).slice(0, 8); log(`Legacy Prism search "${q}": ${S2.hits.length}`); resheet(); }
function fromHit(vi, i) { const b = curB(), segs = b.res.heard[vi].segments; if (busy) return; let j = i; while (j + 1 < segs.length && segs[j + 1].end - segs[i].start <= FREE_MAX_SECONDS && segs[j].end - segs[i].start < 12) j++; setBusy('Cutting that moment'); b.res.clips[b.cur.ci].vi = vi; addCut(b, [{ start: Math.max(0, segs[i].start - 0.15), end: Math.min(segs[j].end + 0.25, segs[i].start + FREE_MAX_SECONDS) }], segs[i].text.trim().split(' ').slice(0, 5).join(' '), false); }
async function findAI() { const b = curB(), q = ($('#f-find')?.value || '').trim(); S2.q = q; if (busy) return; if (!q) { toast('Type what you are looking for first'); return; } const vi = (b.res.heard || []).findIndex((h) => h?.segments?.length); if (vi < 0) { toast('There are no words to search in this video'); return; } setBusy('Reading everything that was said'); try { const j = await ai('plan', { segments: b.res.heard[vi].segments, n: 1, maxLen: FREE_MAX_SECONDS, topic: q }); const c = j.clips?.[0]; if (!c) throw new Error('Prism did not find a moment about that'); b.res.clips[b.cur.ci].vi = vi; await addCut(b, c.parts.map((p) => ({ start: p.start, end: p.end })), c.title, false); } catch (e) { busy = ''; resheet(); toast(e.message || 'Could not find that'); } }
async function dub() {
  const b = curB(); if (busy || !S2.vl) return; const pr = b.sel[b.cur.k], a = pr.f.aspect, c = b.res.clips[b.cur.ci], src = c.files[a] || Object.values(c.files)[0], name = LANGUAGES.find(([x]) => x === S2.vl)[1];
  setBusy('Copying the voice');
  try { let out = (await dubClip(src.blob, S2.vl, name, (m) => setBusy(m))).blob; if (S2.lips) { try { out = await lipClip(out, (m) => setBusy(m)); } catch (e) { log('Legacy Prism lips failed: ' + e.message); toast('The voice is done. Lip matching is out of free time today.'); } }
    c.ver = c.ver || {}; c.ver[a] = { blob: out, name: src.name.replace(/\.mp4$/, '-' + S2.vl + '.mp4'), lang: name }; busy = ''; closeSheet(); render(); log('Legacy Prism dubbed into ' + name); }
  catch (e) { busy = ''; log('Legacy Prism dub failed: ' + (e.message || e)); resheet(); toast(e.message || 'Could not make that voice'); }
}
async function send() {
  const b = curB(), pr = b.sel[b.cur.k], m = mediaFor(b, pr, b.cur.ci), text = $('#f-words')?.value || wordsOf(b, pr.p.id);
  if (text) { try { await navigator.clipboard.writeText(text); } catch (e) {} }
  const blobs = m.blobs || (m.blob ? [m.blob] : []), names = m.names || [m.name]; const files = blobs.map((bl, i) => new File([bl], names[i] || 'legacy-prism', { type: bl.type }));
  try { if (navigator.canShare && navigator.canShare({ files })) { await navigator.share({ files, text }); log('Legacy Prism shared to ' + pr.p.name); return; } } catch (e) { if (e.name === 'AbortError') return; log('Legacy Prism share failed: ' + e.message); }
  files.forEach((f) => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); });
  log('Legacy Prism saved ' + files.length + ' file(s) for ' + pr.p.name); toast(text ? 'Saved. The words are copied, ready to paste.' : 'Saved');
}
async function frameThumb(m) { try { if (m.type !== 'video') return await small(m.type === 'carousel' ? m.srcs[0] : m.src); const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.src = m.src; await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = no; }); v.currentTime = Math.min(1, v.duration / 2 || 0.5); await new Promise((ok) => { v.onseeked = ok; }); return draw(v, v.videoWidth, v.videoHeight); } catch (e) { return ''; } }
async function small(src) { const i = await loadImg(src); return draw(i, i.width, i.height); }
function draw(el, w, h) { const s = 240 / Math.max(w, h), c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s); c.getContext('2d').drawImage(el, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.7); }
async function doSched() {
  const b = curB(), pr = b.sel[b.cur.k], [Y, M, D] = $('#f-day').value.split('-').map(Number), mi = +$('#f-time').value, at = new Date(Y, M - 1, D, Math.floor(mi / 60), mi % 60).getTime();
  if (!Y || at < Date.now() - 60e3) { toast('Pick a time that has not passed'); return; }
  const thumb = await frameThumb(mediaFor(b, pr, b.cur.ci));
  S.sched.push({ id: Math.random().toString(36).slice(2, 9), b: b.id, k: b.cur.k, ci: b.cur.ci, at, p: pr.p.id, f: pr.f.id, title: b.title, words: $('#f-words')?.value || wordsOf(b, pr.p.id), thumb }); save();
  S.planDay = 0; save(); try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {} closeSheet(); const d = new Date(at); calSel = new Date(d); calSel.setHours(0, 0, 0, 0); calM = new Date(d.getFullYear(), d.getMonth(), 1); log(`Legacy Prism scheduled ${pr.p.name} for ${d.toLocaleString('en-US')}`); toast(`Scheduled for ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} at ${t12(d)}`);
}

/* ---------- taps ---------- */
function onTap(e) {
  const t = e.target.closest('a[data-go],[data-act],[data-style],[data-scroll],[data-view],[data-pick],[data-jump],[data-plat],[data-fmt],[data-aud],[data-len],[data-n],[data-app],[data-k],[data-ci],[data-sheet],[data-vl],[data-nudge],[data-hit],[data-day],[data-mo],[data-sitem],[data-unsched],[data-close]'); if (!t) return; const d = t.dataset;
  if (t.matches('a[data-go]')) { e.preventDefault(); if (busy === 'making') return; go(t.getAttribute('href')); return; }
  if (d.close) { if (!busy || busy === 'making') closeSheet(); return; }
  const keep = () => { const y = scrollY; render(); scrollTo(0, y); };
  if (d.style) { S.style = d.style; S.styleSet = true; save(); $$('[data-style]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.style === styleOf(S.style).id)); const c = path() === '/make' ? $('.pz-count', t.closest('main') || document) : $('#lookname'); if (c) c.textContent = styleOf(S.style).name; toast(styleOf(S.style).name + ' look: ' + styleOf(S.style).d); return; }
  if (d.scroll) { const r = t.parentElement.querySelector('.pz-looks'); r.scrollBy({ left: +d.scroll * r.clientWidth * 0.8, behavior: 'smooth' }); return; }
  if (d.pick) { const id = d.pick, i = S.pick.indexOf(id); if (i > -1) S.pick.splice(i, 1); else S.pick.push(id); save(); syncPick(); return; }
  if (d.view) { const x = it$(d.view); if (x && x.k === 'fun') go('/f/' + x.id.slice(1)); else sheet('view', d.view); return; }
  if (d.jump) { const s = $('#s-' + d.jump); if (s) { spyLock = Date.now() + 900; setSpy(d.jump); scrollTo({ top: s.getBoundingClientRect().top + scrollY - 128, behavior: 'smooth' }); } return; }
  if (d.plat) { readForm(); const p = P(d.plat), ok = p.formats.filter(fmtOK); if (effFmts(d.plat).length) delete S.sel[d.plat]; else S.sel[d.plat] = [(ok.find((f) => f.main) || ok[0]).id]; save(); keep(); return; }
  if (d.fmt) { readForm(); const [pid, fid] = d.fmt.split('|'), a = effFmts(pid); S.sel[pid] = a.includes(fid) ? a.filter((x) => x !== fid) : a.concat(fid); if (!S.sel[pid].length) delete S.sel[pid]; save(); keep(); return; }
  if (d.aud) { readForm(); S.aud = d.aud; save(); keep(); return; }
  if (d.len) { readForm(); S.len = +d.len; save(); keep(); return; }
  if (d.n) { readForm(); S.n = +d.n; save(); keep(); return; }
  if (d.app) { const b = curB(); keepWords(b); b.cur.k = b.sel.findIndex((x) => x.p.id === d.app); keep(); return; }
  if (d.k !== undefined && t.classList.contains('pz-chip')) { const b = curB(); keepWords(b); b.cur.k = +d.k; keep(); return; }
  if (d.ci !== undefined) { const b = curB(); b.cur.ci = +d.ci; keep(); return; }
  if (d.sheet) { S2 = { vl: '', lips: false, q: '', hits: null, ds: 0, de: 0 }; sheet(d.sheet); return; }
  if (d.vl) { S2.vl = d.vl; resheet(); return; }
  if (d.nudge) { const [w, v] = d.nudge.split('|'); if (w === 's') S2.ds = Math.round((S2.ds + +v) * 10) / 10; else S2.de = Math.round((S2.de + +v) * 10) / 10; resheet(); return; }
  if (d.hit) { const [vi, i] = d.hit.split('|').map(Number); fromHit(vi, i); return; }
  if (d.day) { const [y, m, dd] = d.day.split('-').map(Number); calSel = new Date(y, m, dd); keep(); return; }
  if (d.mo) { calM = new Date(calM.getFullYear(), calM.getMonth() + +d.mo, 1); keep(); return; }
  if (d.sitem) { sheet('sitem', d.sitem); return; }
  if (d.unsched) { S.sched = S.sched.filter((x) => x.id !== d.unsched); save(); closeSheet(); render(); toast('Taken off the calendar'); return; }
  const a = d.act;
  if (a === 'own') $('#pick').click();
  else if (a === 'pickmake') { if (S.pick.length) { SRC = { kind: 'pick', ids: S.pick.slice() }; log('Legacy Prism picked ' + SRC.ids.map((i) => it$(i)?.t).join(', ')); closeSheet(); go('/make'); } }
  else if (a === 'clearpick') { S.pick = []; save(); syncPick(); }
  else if (a === 'funclip' || a === 'funpost') { const f = it$(d.id); SRC = { kind: 'pick', ids: [a === 'funclip' ? f.main.id : f.id] }; if (a === 'funclip' && !ALL.has(f.main.id)) ALL.set(f.main.id, f.main); go('/make'); }
  else if (a === 'makeone') { SRC = { kind: 'pick', ids: [d.id] }; closeSheet(); go('/make'); }
  else if (a === 'pickone') { const i = S.pick.indexOf(d.id); if (i > -1) S.pick.splice(i, 1); else S.pick.push(d.id); save(); syncPick(); closeSheet(); }
  else if (a === 'caps') { readForm(); S.caps = !S.caps; save(); keep(); }
  else if (a === 'make') make();
  else if (a === 'send') send();
  else if (a === 'copyw') { navigator.clipboard.writeText($('#f-words').value).then(() => toast('Words copied'), () => toast('Could not copy')); }
  else if (a === 'sched') { keepWords(curB()); sheet('sched'); }
  else if (a === 'dosched') doSched();
  else if (a === 'unplan') { S.planDay = 0; save(); keep(); }
  else if (a === 'idea') startIdea(d.id);
  else if (a === 'caltoday') { const n = new Date(); calM = new Date(n.getFullYear(), n.getMonth(), 1); calSel = new Date(n.getFullYear(), n.getMonth(), n.getDate()); keep(); }
  else if (a === 'planday') { S.planDay = calSel.getTime(); save(); toast('Planning for ' + calSel.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) + '. Pick something to share.'); go('/'); }
  else if (a === 'resched') { const x = S.sched.find((q) => q.id === d.id), [Y, M, D] = ($('#f-day').value || '').split('-').map(Number), mi = +$('#f-time').value, at = new Date(Y, M - 1, D, Math.floor(mi / 60), mi % 60).getTime(); if (!Y || at < Date.now() - 60e3) { toast('Pick a time that has not passed'); return; } x.at = at; x.told = 0; save(); calSel = new Date(Y, M - 1, D); calM = new Date(Y, M - 1, 1); closeSheet(); render(); log('Legacy Prism moved ' + x.title + ' to ' + new Date(at).toLocaleString('en-US')); toast('Moved to ' + new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' at ' + t12(new Date(at))); }
  else if (a === 'icsone') ics([S.sched.find((q) => q.id === d.id)]);
  else if (a === 'icsall') ics(S.sched.filter((q) => q.at >= Date.now()));
  else if (a === 'copysched') { const x = S.sched.find((q) => q.id === d.id); navigator.clipboard.writeText(x.words || x.title).then(() => toast('Words copied'), () => toast('Could not copy')); }
  else if (a === 'sound') { const v = $('.pv-phone video'); if (v) { v.muted = !v.muted; v.play().catch(() => {}); toast(v.muted ? 'Sound off' : 'Sound on'); } }
  else if (a === 'lips') { S2.lips = !S2.lips; resheet(); }
  else if (a === 'dub') dub();
  else if (a === 'recut') recut();
  else if (a === 'find') find();
  else if (a === 'findai') findAI();
  else if (a === 'clearlog') { navigator.clipboard.writeText(JSON.stringify(getLog(), null, 1)).then(() => toast('Activity copied')); }
}
function keepWords(b) { const w = $('#f-words'); if (b && w) b.words[b.sel[b.cur.k].p.id] = w.value; }
app.addEventListener('click', onTap);
app.addEventListener('change', (e) => { if (e.target.id === 'f-region') { readForm(); S.region = e.target.value; S.sel = regionSel(S.region); const r = REGIONS.find((x) => x.id === S.region); if (r?.lang && LANGUAGES.some(([c]) => c === r.lang)) S.lang = r.lang; save(); const y = scrollY; render(); scrollTo(0, y); } });
$('#pick').onchange = (e) => { const fs = [...e.target.files]; e.target.value = ''; if (!fs.length) return; SRC = { kind: 'own', files: fs }; log('Legacy Prism own files: ' + fs.map((f) => f.name).join(', ')); go('/make'); };

/* Library jump bar follows the scroll; top bar turns to glass once the page moves (same as V11). */
let spyLock = 0, lastY = 0;
function setSpy(k) { const row = $('#spy'); if (!row) return; $$('.pill', row).forEach((pl) => { const on = pl.dataset.k === k; pl.setAttribute('aria-pressed', on); if (on) row.scrollTo({ left: pl.offsetLeft - 16, behavior: 'smooth' }); }); }
function spy() { if (!$('#spy') || Date.now() < spyLock) return; let cur = SHELVES[0].k; $$('.lib-sec').forEach((x) => { if (x.getBoundingClientRect().top < 190) cur = x.dataset.sec; }); setSpy(cur); }
addEventListener('scroll', () => { spy(); const y = Math.max(0, scrollY); root.classList.toggle('scrolled', y > 6); if (Math.abs(y - lastY) > 8) { root.classList.toggle('tmin', y > lastY && y > 140); lastY = y; } }, { passive: true });
log('Legacy Prism opened'); render(); watchDue();
