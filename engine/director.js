// The director: Prism's editing brain. It decides how spoken words are grouped on screen,
// which one word in a phrase deserves the spotlight, where lines break, what the opening
// hook says, and it keeps risky promises out of anything Prism writes on a video.
// It has no page or network code in it, so the app and the sample-clip maker share it.
import { FONTS, styleOf } from './styles.js';

/* ---------- reading the words ---------- */
const list = (s) => new Set(s.split(' '));
// words that never carry a phrase on their own
const STOP = list("a an the and or but so to of in on at for with from by as is are was were be been being am i i'm i've i'd i'll you you're your we we're our they their he she it it's its this that that's these those my me us them do did does don't have has had will would can could just really very then than not if when while into about up out over there here what who how which also too even still got get going go went say said like well oh um uh yeah okay know think mean kind sort lot bit thing things one some any all");
// a phrase should not end on one of these: the next phrase picks it up instead
const DANGLE = list("a an the and or but so to of in on at for with from by as my your our their his her its this that these those is are was were am be i i'm i've we you they he she it than then if when because which who no not very really just");
// words that tend to be the point of a sentence in Legacy stories
const POWER = list("energy energized changed change everything proof works worked never zero nothing free freedom confidence confident success successful extraordinary incredible amazing natural naturally happier happy thrive thriving legacy love loved best first real results simple together health healthy healthier sleep focus focused strong stronger better more finally again myself family future home believe believed possible clear path system team grateful rewarding excited powerful easy simple today now why truth honest transformation different difference game changer life lives");
// promises Prism will not put on a video in its own voice
const RISKY = /\b(cure[sd]?|curing|heal(?:s|ed|ing)?|treat(?:s|ed|ing|ment)?|prevent(?:s|ed|ing)?|diagnos\w*|miracle|guarantee[ds]?|risk[- ]free|get rich|passive income|financial freedom|six[- ]figures?|quit your job|cancer|diabet\w*|arthritis|covid|ibs|disease|depress\w*|anxiety|weight loss|lost? \w+ pounds|\$\s?\d[\d,.]*k?)\b/i;
export function comply(text) { const m = String(text || '').match(RISKY); return { ok: !m, hit: m ? m[0] : '' }; }

const bare = (w) => String(w).toLowerCase().replace(/[^a-z0-9'’]/g, '').replace(/’/g, "'");
const ends = (w) => /[.!?…]["')\]]?$/.test(w);
const shown = (w, up) => { let t = String(w).replace(/[{}\\]/g, '').replace(/^["“”'‘(\[]+/, '').replace(/["“”)\]]+$/, '').replace(/[.,;:]+$/, '').replace(/^[-–—]+$/, '').replace(/^i(?=$|')/, 'I'); return up ? t.toUpperCase() : t; };
function weight(w, i, grp) {
  const b = bare(w.w); if (!b || STOP.has(b)) return -9;
  let s = 0;
  if (/\d/.test(b)) s += 3;
  if (POWER.has(b) || POWER.has(b.replace(/(s|ed|ing|ly)$/, ''))) s += 3;
  if (b.length >= 7) s += 1; else if (b.length >= 5) s += 0.5;
  if (/n't$/.test(b)) s -= 1;
  if (i > 0 && /^[A-Z][a-z]/.test(w.w) && !ends(grp[i - 1].w)) s += 1.5; // a name mid-sentence
  if (i === grp.length - 1 && ends(w.w)) s += 0.5;
  return s;
}
// the one word in a phrase that gets lifted, or -1
function keyOf(grp, c, prevKeyed) {
  const k = c.key; if (!k) return -1;
  let best = -1, bs = -9; grp.forEach((w, i) => { const s = weight(w, i, grp); if (s > bs + (i > best ? 0 : 0.01)) { bs = s; best = i; } });
  if (bs <= -9) return -1;
  if (k.always) return grp.length === 1 && bs < 1 ? -1 : best;
  return bs >= 3 && (!prevKeyed || bs >= 4) ? best : -1;
}

// listening tools sometimes time a word before the one it follows: put each word back in order
export function ordered(words) { const ws = []; for (const w of words || []) { const q = ws[ws.length - 1]; let s0 = w.s; if (q && s0 < q.s + 0.01) s0 = Math.min(Math.max(q.e, w.e - 0.25), Math.max(q.e, w.e - 0.02)); ws.push({ s: s0, e: Math.max(w.e, s0 + 0.04), w: w.w }); } return ws; }

/* ---------- grouping words into what is on screen at once ---------- */
// ev: [{s,e,w,first}] on the clip's own timeline. Returns phrases: [{words:[...], key, br:[index a line starts at]}]
export function phrases(ev, st) {
  const c = st.cap, maxW = c.words || 3, lines = c.lines || (c.key && c.key.block ? 3 : c.box ? 1 : 2), room = (c.chars || 18) * (c.key && c.key.block ? 2 : lines);
  const len = (g) => g.reduce((n, w) => n + shown(w.w).length + 1, -1);
  const groups = []; let g = [];
  const close = (soft) => {
    if (!g.length) return;
    let carry = null;
    if (soft && g.length > 1 && DANGLE.has(bare(g[g.length - 1].w)) && g.slice(0, -1).some((w) => !DANGLE.has(bare(w.w)))) carry = g.pop();
    groups.push(g); g = carry ? [carry] : [];
  };
  ev.forEach((w, i) => {
    if (w.first && g.length) close(false);
    if (g.length && len(g.concat([w])) > room) close(true);
    g.push(w);
    const next = ev[i + 1], gap = next ? next.s - w.e : 9;
    if (ends(w.w) || gap > 0.45 || !next || next.first) close(false);
    else if (/[,;:]$/.test(w.w) && g.length >= 2) close(false);
    else if (g.length >= maxW || w.e - g[0].s > 2.4) close(true);
  });
  close(false);
  // a lone little word joins the phrase before it when there is room and no pause
  for (let i = 1; i < groups.length; i++) {
    const a = groups[i - 1], b = groups[i];
    if (b.length === 1 && !b[0].first && !ends(a[a.length - 1].w) && b[0].s - a[a.length - 1].e < 0.3 && a.length <= maxW && len(a.concat(b)) <= room && bare(b[0].w).length <= 6) { a.push(b[0]); groups.splice(i, 1); i--; }
  }
  let prevKeyed = false;
  return groups.map((grp) => {
    const key = keyOf(grp, c, prevKeyed); prevKeyed = key >= 0;
    return { words: grp, key, br: breaks(grp, key, c, lines) };
  });
}
// where new lines start inside a phrase, so lines are balanced and never end on a weak word
function breaks(grp, key, c, lines) {
  if (c.key && c.key.block && key >= 0) { const br = []; if (key > 0) br.push(key); if (key < grp.length - 1) br.push(key + 1); return br; }
  const t = grp.map((w) => shown(w.w)); const total = t.join(' ').length;
  if (lines < 2 || total <= (c.chars || 18) || grp.length < 2) return [];
  let best = 1, cost = 1e9;
  for (let b = 1; b < grp.length; b++) {
    const l = t.slice(0, b).join(' ').length, r = t.slice(b).join(' ').length;
    let k = Math.abs(l - r) + (DANGLE.has(bare(grp[b - 1].w)) ? 6 : 0) + (l > (c.chars || 18) || r > (c.chars || 18) ? 8 : 0) + (r < l ? 0 : 0.5);
    if (k < cost) { cost = k; best = b; }
  }
  return [best];
}

/* ---------- the opening hook ---------- */
const tidy = (t) => String(t || '').replace(/[#@]\S+/g, '').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').replace(/^["“”'‘\s]+|["“”'’\s]+$/g, '').replace(/\s+/g, ' ').replace(/[.,;:]+$/, '').trim();
function fitHook(t, max = 7) {
  let w = t.split(' ');
  if (w.length <= max) return t;
  const cut = t.split(/\s*[,;:–—]\s+|\s+-\s+/)[0].split(' ');
  if (cut.length >= 3 && cut.length <= max) return cut.join(' ');
  w = w.slice(0, max); while (w.length > 2 && DANGLE.has(bare(w[w.length - 1]))) w.pop();
  return w.join(' ').replace(/[,;:]+$/, '');
}
// picks the strongest safe hook from whatever is known about the clip (AI hook, clip title, source title)
export function hookFor(st, cands) {
  let best = '', bs = -1;
  (cands || []).map(tidy).filter(Boolean).forEach((raw, i) => {
    const t = fitHook(raw); const n = t.split(' ').length;
    if (!comply(t).ok || n < 2 || /^clip \d+$/i.test(t) || /[·|&]/.test(raw)) return;
    let s = 3 - i * 0.6;
    if (/\b(you|your)\b/i.test(t)) s += 1; if (/\?$/.test(t)) s += 0.8; if (/\d/.test(t)) s += 0.5;
    if (n >= 3 && n <= 6) s += 1; if (t !== raw) s -= 0.7;
    if (s > bs) { bs = s; best = t; }
  });
  return best;
}

// when nothing better is known, the hook is the strongest short sentence actually said in the clip
export function hookFromWords(parts, words) {
  words = ordered(words); const sents = []; let cur = [];
  for (const p of parts || []) for (const w of words || []) if (w.s >= p.start - 0.05 && w.s < p.end) { cur.push(w); if (ends(w.w)) { sents.push(cur); cur = []; } }
  if (cur.length) sents.push(cur);
  let best = '', bs = 2.2;
  sents.forEach((g) => { if (g.length < 3 || g.length > 8) return; const t = tidy(g.map((w) => w.w).join(' ')); if (!comply(t).ok) return; const s = g.reduce((n, w, i) => n + Math.max(0, weight(w, i, g)), 0) / Math.sqrt(g.length); if (s > bs) { bs = s; best = t; } });
  return best ? best.replace(/^([a-z])/, (x) => x.toUpperCase()) : '';
}

/* ---------- choosing the moments worth sharing ---------- */
const AWKWARD = /\b(bowel|constipat\w*|diarrh\w*|cramp\w*|bloat\w*|vomit\w*|urine|stool|rash)\b/i;
const INTRO = /^(hi|hello|hey)\b|\bmy name(?: is|'s)\b|\bi am \d+|\bi'm \d+ years/i;
// When the AI planner is busy, the director picks clips itself from the transcript: whole sentences only,
// the strongest lines first, never starting mid-thought, and steering clear of awkward or risky moments.
export function pickSpoken(words, total, n, maxLen) {
  words = ordered(words); const sents = []; let cur = [];
  for (const w of words || []) { cur.push(w); if (ends(w.w)) { sents.push(cur); cur = []; } } if (cur.length) sents.push(cur);
  const S = sents.map((g) => { const text = g.map((w) => w.w).join(' '); let sc = g.reduce((x, w, i) => x + Math.max(0, weight(w, i, g)), 0); if (AWKWARD.test(text)) sc -= 9; if (!comply(text).ok) sc -= 9; if (INTRO.test(text)) sc -= 7; return { s: g[0].s, e: g[g.length - 1].e, text, sc, n: g.length }; });
  if (S.length < 2) return null;
  const wins = [];
  for (let i = 0; i < S.length; i++) {
    let sc = 0; if (/^(and|but|so|or|because|then|which)\b/i.test(S[i].text)) sc -= 3; if (/^[a-z]/.test(S[i].text) && !/^i\b/.test(S[i].text)) sc -= 8;
    for (let j = i; j < S.length; j++) {
      const d = S[j].e - S[i].s; if (d > maxLen) break; sc += S[j].sc;
      if (d >= Math.min(5, maxLen * 0.45)) wins.push({ i, j, s: S[i].s, e: S[j].e, sc: sc / Math.sqrt(d) + Math.min(2, d / maxLen * 2) });
    }
  }
  if (!wins.length) return null;
  wins.sort((a, b) => b.sc - a.sc); const out = [];
  for (const w of wins) { if (out.length >= n) break; if (out.every((o) => w.j < o.i || w.i > o.j)) out.push(w); }
  return out.sort((a, b) => a.s - b.s).map((w) => { const parts = [{ start: Math.max(0, w.s - 0.08), end: Math.min(total || w.e + 0.2, w.e + 0.2, S[w.j + 1] ? Math.max(w.e - 0.15, S[w.j + 1].s - 0.01) : 1e9) }]; return { parts, title: '', why: 'The strongest lines, start to finish', hook: hookFromWords(parts, words) }; });
}

/* ---------- which look suits this piece ---------- */
// ctx: { shelf, title, platforms:[ids] }
export function recommend(ctx = {}) {
  const t = String(ctx.title || '').toLowerCase(), p = ctx.platforms || [], sh = ctx.shelf || '';
  if (p.length && p.every((x) => /linkedin/.test(x))) return { id: 'studio', why: 'Reads clean and professional on LinkedIn' };
  if (/gym|sport|workout|energy|fitness/.test(t)) return { id: 'impact', why: 'Fast and loud suits an energy story' };
  if (sh === 'story' || /dianne|boyd|founder|vision|why i built/.test(t)) return { id: 'editorial', why: 'Gives a founder story a magazine feel' };
  if (sh === 'biz' || sh === 'train' || sh === 'ehc' || /business|plan|compensation|training/.test(t)) return { id: 'studio', why: 'Tidy and professional for business talk' };
  if (sh === 'prod' || sh === 'syn' || sh === 'facts') return { id: 'marker', why: 'Keeps eyes on each word of a product point' };
  return { id: 'legacy', why: 'Calm and easy to read for a personal story' };
}

/* ---------- writing the words onto the clip ---------- */
const hx = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).toUpperCase().padStart(2, '0');
const col = (hex) => '&H' + hex.slice(5, 7) + hex.slice(3, 5) + hex.slice(1, 3) + '&';
const alp = (op) => '&H' + hx((1 - op) * 255) + '&';
const scol = (hex, op = 1) => '&H' + hx((1 - op) * 255) + hex.slice(5, 7) + hex.slice(3, 5) + hex.slice(1, 3);
const fam = (k) => FONTS[k][2];
const wide = { tall: 0.235, serifI: 0.28, sans6: 0.34, sans7: 0.35, sans8: 0.37 }; // average letter width as a share of the type size
function assTime(t) { t = Math.max(0, t); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60; return `${h}:${String(m).padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}`; }
// how far up from the bottom the words sit, clear of each app's buttons and text
export function safeBottom(W, H) { return H > W * 1.5 ? 0.25 : H > W ? 0.15 : 0.1; }

// opts: { holdHook: keep the hook up for the whole clip, bright: 0..1 how light the picture is behind the words }
export function buildAss(parts, words, W, H, st, hook = '', opts = {}) {
  st = st || styleOf('legacy'); words = words || [];
  const c = st.cap, m = Math.min(W, H), fs = Math.round(m * c.size), total = parts.reduce((x, p) => x + p.end - p.start, 0);
  const bright = opts.bright == null ? 0.5 : opts.bright, lift = bright > 0.62 ? 1.35 : 1;
  const mv = Math.round(H * safeBottom(W, H)), ml = Math.round(W * (H > W * 1.5 ? 0.09 : 0.06));
  // every spoken word on the stitched clip's own timeline
  const ws = ordered(words);
  const ev = []; let t0 = 0;
  for (const p of parts) { let first = true, fresh = true; for (const w of ws) if (w.s >= p.start - 0.05 && w.s < p.end) { let t = String(w.w).replace(/[{}\\]/g, ''); if (shown(t)) { if (fresh) t = t.replace(/^(["“'‘(]*)([a-z])/, (x, q, l) => q + l.toUpperCase()); ev.push({ s: t0 + Math.max(0, w.s - p.start), e: t0 + (Math.min(w.e, p.end) - p.start), w: t, first }); first = false; fresh = ends(t); } } t0 += p.end - p.start; }
  // never wider than the picture allows, and clear of the buttons down the right side of tall videos
  const side = H > W * 1.5 ? 0.11 : 0.07, fit = Math.max(6, Math.floor((W * (1 - 2 * side)) / (fs * (wide[c.font] || 0.55) * (c.upper ? 1.14 : 1))));
  if (fit < (c.chars || 18)) st = { ...st, cap: { ...c, chars: fit } };
  const ph = phrases(ev, st);
  const sh = c.shadow, edge = c.edge ? Math.max(1, +(fs * c.edge).toFixed(1)) : 0;
  const S = (name, f, size, sp, primary, outline, bs, ow, al, mV) => `Style: ${name},${fam(f)},${size},${primary},${primary},${outline},&HFF000000,0,0,0,0,100,100,${(size * (sp || 0)).toFixed(2)},0,${bs},${ow},0,${al},${ml},${ml},${mV},1`;
  const styles = [
    S('Cap', c.font, fs, c.sp, scol(c.color), scol('#000000', 0.55), 1, edge, 2, mv),
    S('CapS', c.font, fs, c.sp, scol(sh ? sh.color : '#000000', sh ? Math.min(0.9, sh.a * lift) : 0), '&HFF000000', 1, 0, 2, mv - Math.round(fs * (sh ? sh.dy : 0))),
    S('CapB', c.font, fs, c.sp, '&HFF000000', scol((c.box || {}).color || '#000000', (c.box || {}).a || 0), 3, Math.round(fs * ((c.box || {}).pad || 0.3)), 2, mv),
    S('CapM', c.font, fs, c.sp, '&HFF000000', '&HFF000000', 3, Math.round(fs * ((c.active || {}).pad || 0.2)), 2, mv),
    `Style: Draw,Arial,20,&H00000000,&H00000000,&HFF000000,&HFF000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1`
  ];
  const lines = [];
  const D = (layer, s, e, style, text) => lines.push(`Dialogue: ${layer},${assTime(s)},${assTime(e)},${style},,0,0,0,,${text}`);
  // a soft dark wash behind the words so they read on any picture
  const scrim = (st.scrim || 0) * lift;
  const wash = (y0, y1, s, e, op) => D(0, s, e, 'Draw', `{\\an7\\pos(0,0)\\p1\\1c&H000000&\\1a${alp(Math.min(0.75, op))}\\blur${Math.round(m * 0.09)}\\fad(200,200)}m ${-m} ${Math.round(y0)} l ${W + m} ${Math.round(y0)} ${W + m} ${Math.round(y1)} ${-m} ${Math.round(y1)}{\\p0}`);
  if (scrim && ph.length) wash(H * (1 - safeBottom(W, H)) - fs * 3.4, H + m, 0, total + 1, scrim);

  // one run of tags + text for a word, for each layer
  const piece = (w, role, isKey, layer, spec, size) => {
    const k = isKey ? spec.key || {} : {}; let t = '{\\r';
    if (k.font) t += `\\fn${fam(k.font)}`;
    const sc = Math.round(100 * (k.scale || 1)), pop = role === 'now' && spec.pop > 1 ? spec.pop : 1;
    if (k.sp != null) t += `\\fsp${(size * (k.scale || 1) * k.sp).toFixed(2)}`;
    if (pop > 1) t += `\\fscx${Math.round(sc * pop)}\\fscy${Math.round(sc * pop)}\\t(0,110,\\fscx${sc}\\fscy${sc})`; else if (sc !== 100) t += `\\fscx${sc}\\fscy${sc}`;
    if (layer === 'text') { t += `\\1c${col(isKey && k.color ? k.color : spec.color)}`; if (role === 'next' && spec.dim) t += `\\1a${alp(spec.dim)}`; }
    else if (layer === 'shadow') t += `\\blur${(size * (spec.shadow ? spec.shadow.blur : 0.1)).toFixed(1)}`;
    else if (layer === 'mark') t += role === 'now' ? `\\3c${col(spec.active.box)}\\3a&H00&` : '\\3a&HFF&';
    return t + '}' + shown(w.w, spec.upper);
  };
  const lineOf = (p, wi, layer) => p.words.map((w, xi) => (p.br.includes(xi) ? '\\N' : xi ? ' ' : '') + piece(w, xi < wi ? 'said' : xi === wi ? 'now' : 'next', xi === p.key, layer, c, fs)).join('');
  ph.forEach((p, pi) => {
    const g = p.words, next = ph[pi + 1]; const gEnd = next && next.words[0].s - g[g.length - 1].e < 0.4 ? next.words[0].s : g[g.length - 1].e + 0.18;
    g.forEach((w, wi) => {
      const s = wi === 0 ? g[0].s : w.s, e = wi === g.length - 1 ? gEnd : g[wi + 1].s; if (e - s < 0.02) return;
      const fad = wi === 0 ? '{\\fad(70,0)}' : '';
      if (c.box) D(2, s, e, 'CapB', fad + lineOf(p, wi, 'box'));
      if (c.active && c.active.box) D(2, s, e, 'CapM', lineOf(p, wi, 'mark'));
      if (sh) D(1, s, e, 'CapS', fad + lineOf(p, wi, 'shadow'));
      D(3, s, e, 'Cap', fad + lineOf(p, wi, 'text'));
    });
  });

  // the hook: big, at the top, for the first few seconds
  const tl = hook ? shown(tidy(hook), st.title && st.title.upper) : '';
  if (st.title && tl) {
    const t = st.title; let tfs = Math.round(m * t.size); const tw = tl.split(' ');
    const per = () => Math.max(6, Math.floor((W * 0.84) / (tfs * (wide[t.font] || 0.55))));
    while (tl.length > per() * 2 && tfs > m * t.size * 0.62) tfs -= 2;
    const fake = tw.map((w) => ({ w })); const spec = { ...t, chars: per() };
    let key = -1; if (t.key) { let bs = 0.9; fake.forEach((w, i) => { const s = weight(w, i, fake); if (s >= bs) { bs = s; key = i; } }); }
    const br = breaks(fake, -1, spec, 2);
    const tsh = t.shadow, top = Math.round(H * (H > W * 1.5 ? 0.115 : 0.07));
    styles.push(S('Hook', t.font, tfs, t.sp, scol(t.color), scol('#000000', 0.5), 1, t.box ? 0 : Math.max(1, +(tfs * 0.01).toFixed(1)), 8, top));
    styles.push(S('HookS', t.font, tfs, t.sp, scol(tsh ? tsh.color : '#000000', tsh ? Math.min(0.9, tsh.a * lift) : 0), '&HFF000000', 1, 0, 8, top + Math.round(tfs * (tsh ? tsh.dy : 0))));
    styles.push(S('HookB', t.font, tfs, t.sp, '&HFF000000', scol((t.box || {}).color || '#000000', (t.box || {}).a || 0), 3, Math.round(tfs * ((t.box || {}).pad || 0.3)), 8, top));
    const hs = 0.1, he = opts.holdHook ? total + 1 : Math.min(total, Math.max(2, Math.min(3.4, total * 0.42)));
    const txt = (layer) => `{\\fad(220,${opts.holdHook ? 0 : 280})}` + fake.map((w, i) => (br.includes(i) ? '\\N' : i ? ' ' : '') + piece(w, 'said', i === key, layer, spec, tfs)).join('');
    if (scrim) wash(-m, top + tfs * (br.length ? 2.9 : 1.8), hs, he, scrim * 0.9);
    if (t.box) D(2, hs, he, 'HookB', txt('box'));
    if (tsh) D(1, hs, he, 'HookS', txt('shadow'));
    D(3, hs, he, 'Hook', txt('text'));
  }
  return `[Script Info]\nScriptType: v4.00+\nPlayResX: ${W}\nPlayResY: ${H}\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n${styles.join('\n')}\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n${lines.join('\n')}\n`;
}
