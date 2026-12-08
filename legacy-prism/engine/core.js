// ENGINE: everything Prism does to the media. No screens or styles in here.
import { FFmpeg } from 'https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/+esm';
import { toBlobURL } from 'https://cdn.jsdelivr.net/npm/@ffmpeg/util@0.12.1/+esm';
import { ASPECTS, PLATFORMS, REGIONS, LANGUAGES, FREE_MAX_SECONDS } from '/engine/platforms.js';
import { FONTS, styleOf, fontsOf, titleFor } from '/engine/styles.js';

// All AI steps go to the free-model rotation in Corpus HQ (prism-ai). Keys never reach this page.
const AI = 'https://lbvaosyfikkpvcwksiph.supabase.co/functions/v1/prism-ai';
export async function ai(action, body = {}) {
  // picking the best moment should never hold a make up: if the free models are slow, Prism moves on after 35 seconds
  const wait = { plan: 35000 }[action];
  const r = await fetch(AI, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action, ...body }), signal: wait && AbortSignal.timeout ? AbortSignal.timeout(wait) : undefined });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || ('AI step failed (' + r.status + ')')); return j;
}

/* ---------- activity log: kept on this device, append-only ---------- */
const LOG_KEY = 'prism-log';
export function log(msg) {
  const line = new Date().toLocaleString('en-US', { hour12: true }) + '  ' + msg;
  try { const all = JSON.parse(localStorage.getItem(LOG_KEY) || '[]'); all.push(line); localStorage.setItem(LOG_KEY, JSON.stringify(all.slice(-3000))); } catch (e) {}
}
export function getLog() { try { return JSON.parse(localStorage.getItem(LOG_KEY) || '[]'); } catch (e) { return []; } }

/* ---------- video engine ---------- */
let ff = null; let ffLog = ''; let ffProg = null;
export async function getFF() {
  if (ff) return ff;
  const inst = new FFmpeg();
  inst.on('log', ({ message }) => { ffLog += message + '\n'; if (ffLog.length > 200000) ffLog = ffLog.slice(-100000); if (ffProg) { const t = message.match(/time=(\d+):(\d+):(\d+\.?\d*)/); if (t) ffProg((+t[1]) * 3600 + (+t[2]) * 60 + parseFloat(t[3])); } });
  const base = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';
  await inst.load({
    classWorkerURL: await toBlobURL('https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/esm/worker.js/+esm', 'text/javascript'),
    coreURL: await toBlobURL(`${base}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${base}/ffmpeg-core.wasm`, 'application/wasm')
  });
  ff = inst; log('Video engine loaded'); return ff;
}
async function run(args) { ffLog = ''; return ff.exec(args); }

/* ---------- long recordings: open without loading into memory, listen, pick, stitch ---------- */
async function openInput(v, vi) {
  const ext = (v.name.split('.').pop() || 'mp4').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp4';
  const dir = '/src' + vi; const name = 'in.' + ext;
  try {
    await ff.createDir(dir); await ff.mount('WORKERFS', { blobs: [{ name, data: v.file }] }, dir);
    log('Opened ' + v.name + ' straight from the device (' + mb(v.file.size) + ', not copied into memory)');
    return { path: dir + '/' + name, done: async () => { try { await ff.unmount(dir); await ff.deleteDir(dir); } catch (e) {} } };
  } catch (e) {
    log('Direct open not available (' + (e.message || e) + '), copying into memory');
    const inName = 'in' + vi + '.' + ext; await ff.writeFile(inName, new Uint8Array(await v.file.arrayBuffer()));
    return { path: inName, done: async () => { try { await ff.deleteFile(inName); } catch (e2) {} } };
  }
}
async function listenAll(path, total, prog) {
  prog(0, 'Listening to the whole recording');
  ffProg = (t) => { if (total) prog(Math.min(40, 40 * t / total), `Listening… ${fmt(t)} of ${fmt(total)}`); };
  const rc = await run(['-i', path, '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'libmp3lame', '-b:a', '32k', 'all.mp3']);
  ffProg = null;
  if (rc !== 0) throw new Error('No sound track found');
  await run(['-i', 'all.mp3', '-f', 'segment', '-segment_time', '600', '-segment_list', 'parts.csv', '-segment_list_type', 'csv', '-c', 'copy', 'part%03d.mp3']);
  await ff.deleteFile('all.mp3');
  const list = new TextDecoder().decode(await ff.readFile('parts.csv')).trim().split('\n').map((l) => l.split(',')).filter((r) => r[0]).map((r) => ({ file: r[0], start: parseFloat(r[1]) || 0 }));
  await ff.deleteFile('parts.csv');
  const segments = []; const words = []; let language = '';
  for (let i = 0; i < list.length; i++) {
    prog(40 + 60 * i / list.length, list.length > 1 ? `Writing down every word… part ${i + 1} of ${list.length}` : 'Writing down every word');
    const audio = b64(await ff.readFile(list[i].file)); await ff.deleteFile(list[i].file);
    let j = null;
    for (let tries = 0; tries < 3 && !j; tries++) { try { j = await ai('transcribe', { audio, offset: list[i].start }); } catch (e) { log(`Transcribe part ${i + 1} try ${tries + 1} failed: ${e.message}`); await new Promise((r) => setTimeout(r, 2500 * (tries + 1))); } }
    if (!j) { log(`Part ${i + 1} (${fmt(list[i].start)}) could not be transcribed, skipped`); continue; }
    segments.push(...j.segments); words.push(...j.words); language = language || j.language || '';
    log(`Transcribed part ${i + 1}/${list.length} (${fmt(list[i].start)}): ${j.segments.length} sentences, ${j.model}`);
  }
  if (!segments.length) throw new Error('No speech found');
  log(`Transcript ready: ${segments.length} sentences, ${words.length} words, language ${language || 'unknown'}`);
  return { segments, words, language };
}
async function loudnessPick(path, total, len, n) {
  const code = await run(['-i', path, '-vn', '-ac', '1', '-ar', '8000', '-f', 's16le', 'a.raw']);
  if (code !== 0) return evenly(total || len, Math.min(len, total || len), n);
  const raw = await ff.readFile('a.raw'); await ff.deleteFile('a.raw');
  return pickHighlights(new Int16Array(raw.buffer, raw.byteOffset, Math.floor(raw.byteLength / 2)), 8000, total, Math.min(len, total || len), n);
}
export function spokenCode(name) {
  const n = String(name || '').toLowerCase(); if (!n) return 'en';
  const hit = LANGUAGES.find(([c, label]) => c === n || label.toLowerCase().split(/[ (]/)[0] === n);
  return hit ? hit[0] : n.slice(0, 2);
}
function isLatin(t) { const letters = t.replace(/[\s\d\p{P}\p{S}]/gu, ''); if (!letters) return true; return (letters.match(/\p{Script=Latin}/gu) || []).length / letters.length > 0.9; }
const fontsIn = new Set();
async function loadFont(keys = ['inter']) {
  try { await ff.createDir('/fonts'); } catch (e) {}
  for (const k of keys) { if (fontsIn.has(k)) continue; const [u, file] = FONTS[k]; const r = await fetch(u); if (!r.ok) throw new Error('caption font ' + r.status); await ff.writeFile('/fonts/' + file, new Uint8Array(await r.arrayBuffer())); fontsIn.add(k); }
  log('Caption fonts ready: ' + keys.join(', '));
}
const assC = (hex, a = '00') => '&H' + a + hex.slice(5, 7) + hex.slice(3, 5) + hex.slice(1, 3);
function assTime(t) { t = Math.max(0, t); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60; return `${h}:${String(m).padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}`; }
function buildAss(parts, words, W, H, st, title) {
  st = st || styleOf('classic'); words = words || [];
  // each spoken word on the stitched clip's own timeline
  const ev = []; let t0 = 0;
  for (const p of parts) { let first = true; for (const w of words) if (w.s >= p.start - 0.05 && w.s < p.end) { ev.push({ s: t0 + Math.max(0, w.s - p.start), e: t0 + (Math.min(w.e, p.end) - p.start), w: w.w.replace(/[{}\\]/g, ''), first }); first = false; } t0 += p.end - p.start; }
  // groups of up to 3 words, broken at sentence ends and at every join
  const groups = []; let g = [];
  for (const w of ev) { if (w.first && g.length) { groups.push(g); g = []; } g.push(w); if (g.length >= 3 || /[.!?,;:]$/.test(w.w) || g[g.length - 1].e - g[0].s > 1.3) { groups.push(g); g = []; } }
  if (g.length) groups.push(g);
  const c = st.cap, m = Math.min(W, H), fs = Math.round(m * c.size), mv = Math.round(H * (H > W ? 0.22 : 0.09));
  const box = !!c.box, bord = box ? Math.max(6, Math.round(fs * c.lw)) : Math.max(3, Math.round(fs * c.lw));
  const fam = (k) => FONTS[k][2];
  const capStyle = `Style: Cap,${fam(c.font)},${fs},${assC(c.color)},${assC(c.color)},${assC(box ? c.box : c.line)},${box ? assC(c.box) : '&H96000000'},0,0,0,0,100,100,0,0,${box ? 3 : 1},${bord},${box ? 0 : 2},2,${Math.round(W * 0.07)},${Math.round(W * 0.07)},${mv},1`;
  let titleStyle = '', tfs = 0;
  if (st.title && title) { const t = st.title; tfs = Math.round(m * t.size); if (t.fit) tfs = Math.min(tfs, Math.round(W * 0.88 / Math.max(3, title.length * (t.font === 'anton' ? 0.4 : 0.6)))); if (!t.fit && title.length > 18) tfs = Math.round(tfs * 0.82);
    const tb = !!t.box; titleStyle = `\nStyle: Title,${fam(t.font)},${tfs},${assC(t.color)},${assC(t.color)},${assC(tb ? t.box : t.line)},${tb ? assC(t.box) : '&H64000000'},0,${t.italic ? -1 : 0},0,0,100,100,0,${t.angle || 0},${tb ? 3 : 1},${tb ? Math.max(8, Math.round(tfs * t.lw)) : Math.max(1, Math.round(tfs * t.lw))},${t.shadow || 0},8,${Math.round(W * 0.06)},${Math.round(W * 0.06)},${Math.round(H * (H > W ? 0.13 : 0.07))},1`; }
  let out = `[Script Info]\nScriptType: v4.00+\nPlayResX: ${W}\nPlayResY: ${H}\nWrapStyle: 0\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n${capStyle}${titleStyle}\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n`;
  if (titleStyle) { const total = parts.reduce((x, p) => x + p.end - p.start, 0); out += `Dialogue: 1,${assTime(0)},${assTime(total + 1)},Title,,0,0,0,,{\\fad(250,0)}${title.replace(/[{}\\]/g, '')}\n`; }
  const hi = assC(c.hi).replace('&H00', '&H'), base = assC(c.color).replace('&H00', '&H');
  groups.forEach((grp, gi) => {
    const next = groups[gi + 1]; const gEnd = next && next[0].s - grp[grp.length - 1].e < 0.35 ? next[0].s : grp[grp.length - 1].e + 0.15;
    grp.forEach((w, wi) => {
      const st = wi === 0 ? grp[0].s : w.s; const en = wi === grp.length - 1 ? gEnd : grp[wi + 1].s;
      const txt = grp.map((x, xi) => (xi === wi ? `{\\c${hi}&}${x.w}{\\c${base}&}` : x.w)).join(' ');
      out += `Dialogue: 0,${assTime(st)},${assTime(en)},Cap,,0,0,0,,${txt}\n`;
    });
  });
  return out;
}
async function renderClip(path, parts, W, H, mode, quality, words, out, hasAudio = true, st = null, title = '') {
  st = st || styleOf('classic');
  const args = []; let fc = '';
  parts.forEach((p, i) => {
    const d = Math.max(0.3, p.end - p.start);
    args.push('-ss', p.start.toFixed(2), '-t', d.toFixed(2), '-i', path);
    fc += mode === 'blur'
      ? `[${i}:v]split[x${i}][y${i}];[x${i}]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=20:2[bg${i}];[y${i}]scale=${W}:${H}:force_original_aspect_ratio=decrease[fg${i}];[bg${i}][fg${i}]overlay=(W-w)/2:(H-h)/2,setsar=1,fps=30,format=yuv420p[v${i}];`
      : `[${i}:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},setsar=1,fps=30,format=yuv420p[v${i}];`;
    // tiny fades at every join so stitched parts never pop or click
    if (hasAudio) fc += `[${i}:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.05,afade=t=out:st=${Math.max(0, d - 0.08).toFixed(2)}:d=0.08[a${i}];`;
  });
  if (hasAudio) {
    fc += parts.map((_, i) => `[v${i}][a${i}]`).join('') + `concat=n=${parts.length}:v=1:a=1[vc][ac];`;
    fc += `[ac]loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[ao]`; // even out quiet or uneven call audio
  } else fc += parts.map((_, i) => `[v${i}]`).join('') + `concat=n=${parts.length}:v=1:a=0[vc]`;
  if (st.grade) fc += `;[vc]${st.grade}[vg]`; const vin = st.grade ? '[vg]' : '[vc]';
  const tl = titleFor(st, title);
  if ((words && words.length) || tl) { await ff.writeFile('caps.ass', new TextEncoder().encode(buildAss(parts, words, W, H, st, tl))); fc += `;${vin}subtitles=caps.ass:fontsdir=/fonts[vo]`; }
  else fc += `;${vin}null[vo]`;
  const rc = await run([...args, '-filter_complex', fc, '-map', '[vo]', ...(hasAudio ? ['-map', '[ao]', '-c:a', 'aac', '-b:a', '128k'] : []), '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', quality === '1080' ? '23' : '26', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
  if (rc !== 0 && ((words && words.length) || tl)) { log('Captioned render failed, retrying without words on the video: ' + ffLog.split('\n').slice(-3).join(' ')); return renderClip(path, parts, W, H, mode, quality, null, out, hasAudio, { ...st, title: null }, ''); }
  return rc;
}
function pickHighlights(samples, rate, total, len, n) {
  if (!total || total <= len) return [{ start: 0, dur: Math.min(total || len, len) }];
  const win = 0.5; const per = Math.floor(rate * win); const rms = [];
  for (let i = 0; i + per <= samples.length; i += per) { let s = 0; for (let j = i; j < i + per; j++) { const v = samples[j] / 32768; s += v * v; } rms.push(Math.sqrt(s / per)); }
  if (!rms.length) return evenly(total, len, n);
  const w = Math.round(len / win); const scores = [];
  let acc = 0; for (let i = 0; i < rms.length; i++) { acc += rms[i]; if (i >= w) acc -= rms[i - w]; if (i >= w - 1) scores.push({ i: i - w + 1, s: acc }); }
  scores.sort((a, b) => b.s - a.s);
  const chosen = []; for (const c of scores) { if (chosen.length >= n) break; if (chosen.every((x) => Math.abs(x - c.i) >= w)) chosen.push(c.i); }
  return chosen.sort((a, b) => a - b).map((i) => { let best = i; for (let k = Math.max(0, i - 3); k <= Math.min(rms.length - 1, i + 3); k++) if (rms[k] < rms[best]) best = k; return { start: Math.max(0, Math.min(best * win, total - len)), dur: len }; });
}
function evenly(total, len, n) { const out = []; const gap = total / (n + 1); for (let k = 1; k <= n; k++) out.push({ start: Math.max(0, Math.min(gap * k - len / 2, total - len)), dur: Math.min(len, total) }); return out; }
function dims(aspect, quality) { const a = ASPECTS[aspect]; const scale = quality === '1080' ? 1 : 2 / 3; const even = (x) => Math.round(x * scale / 2) * 2; return { w: even(a.w), h: even(a.h) }; }
function cropImage(src, aspect) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => { const { w, h } = dims(aspect, '1080'); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); const s = Math.max(w / img.width, h / img.height); const dw = img.width * s, dh = img.height * s; x.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh); c.toBlob((b) => b ? res(b) : rej(new Error('Could not make image')), 'image/jpeg', 0.9); };
    img.onerror = () => rej(new Error('Could not read image')); img.src = src;
  });
}
function grabFrame(src, t) {
  return new Promise((res, rej) => {
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = src;
    const fail = () => rej(new Error('Could not read a frame')); const timer = setTimeout(fail, 20000);
    v.onerror = () => { clearTimeout(timer); fail(); };
    v.onloadedmetadata = () => { v.currentTime = Math.min(t, Math.max(0, (v.duration || t) - 0.1)); };
    v.onseeked = () => { clearTimeout(timer); const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0); c.toBlob((b) => b ? res(URL.createObjectURL(b)) : fail(), 'image/jpeg', 0.92); };
  });
}

/* ---------- the words for each app ---------- */
async function getCopy(sel, req) {
  const platforms = [...new Set(sel.map((s) => s.p.id))].map((id) => { const p = PLATFORMS.find((x) => x.id === id); return { id, name: p.name, formats: sel.filter((s) => s.p.id === id).map((s) => s.f.label) }; });
  const body = { topic: req.topic + (req.heard ? '\nWhat is said in the clips: ' + req.heard.slice(0, 1200) : ''), files: req.files.map((f) => f.name), audience: req.audience, region: REGIONS.find((r) => r.id === req.region)?.name, language: LANGUAGES.find(([c]) => c === req.lang)?.[1], platforms };
  try { const j = await ai('copy', body); if (!j.copy) throw new Error('No words'); log('Words written by AI (' + (j.model || 'model') + ')'); return j.copy; }
  catch (e) { log('Word writer not reachable: ' + e.message + ', using your own words'); const out = {}; platforms.forEach((p) => { out[p.id] = { hook: '', caption: req.topic, hashtags: [] }; }); return out; }
}

/* ---------- make: the whole job ---------- */
// req: { files:[{file,kind,name,url}], sel:[{p,f}], n, len, caps, audience, fit, quality, lang, region, topic, connected }
// on(stage, message, percent) stages: open, listen, pick, cut, words
export async function makePosts(req, on) {
  const sel = req.sel; const len = Math.min(FREE_MAX_SECONDS, +req.len); const n = +req.n; const quality = req.quality; const mode = req.fit;
  log(`Make started: ${req.files.length} files, ${sel.length} post types, ${len}s x${n}, ${quality}p, ${mode}`);
  const videoAspects = [...new Set(sel.filter((s) => s.f.kind === 'video').map((s) => s.f.aspect))];
  const stillAspects = [...new Set(sel.filter((s) => s.f.kind !== 'video').map((s) => s.f.aspect))];
  const videos = req.files.filter((f) => f.kind === 'video'); const images = req.files.filter((f) => f.kind === 'image');
  const useVideos = videoAspects.length ? videos : [];
  const clips = []; const heardAll = []; const stills = {}; stillAspects.forEach((a) => { stills[a] = []; });
  let spoken = ''; const heardText = [];
  if (useVideos.length) { on('open', 'Getting the video engine ready', 3); await getFF(); }
  for (let vi = 0; vi < useVideos.length; vi++) {
    const v = useVideos[vi]; const base0 = (vi / useVideos.length) * 80;
    on('open', 'Opening ' + v.name, 5 + base0);
    const input = await openInput(v, vi); const path = input.path;
    await run(['-hide_banner', '-i', path]);
    const m = ffLog.match(/Duration: (\d+):(\d+):(\d+\.?\d*)/); const total = m ? (+m[1]) * 3600 + (+m[2]) * 60 + parseFloat(m[3]) : 0;
    const hasAudio = /Stream #\d+:\d+.*Audio/.test(ffLog);
    log(`${v.name}: ${fmt(total)} long${hasAudio ? '' : ', no sound'}`);
    let segs = null; let words = []; let hsegs = [];
    if (req.connected && hasAudio && total > 4) {
      try {
        const heard = await listenAll(path, total, (pct, msg) => on('listen', msg, 8 + base0 + pct * 0.35 / useVideos.length));
        words = heard.words; hsegs = heard.segments; spoken = spoken || heard.language || '';
        heardText.push(heard.segments.map((s) => s.text).join(' '));
        if (heard.segments.length >= 2 && total > len + 2) {
          on('pick', 'Picking the strongest moments', 45 + base0 * 0.4);
          const j = await ai('plan', { segments: heard.segments, n, maxLen: len, topic: req.topic });
          segs = j.clips.map((c) => ({ parts: c.parts.map((p) => ({ start: p.start, end: Math.min(total || p.end, p.end) })), title: c.title, why: c.why, hook: c.hook }));
          log(`AI picked ${segs.length} clip(s) with ${j.model}: ` + segs.map((c) => `"${c.title}" ${c.parts.map((p) => fmt(p.start) + '-' + fmt(p.end)).join(' + ')}`).join('; '));
        } else if (heard.segments.length) segs = [{ parts: [{ start: 0, end: total }], title: '', why: '' }];
      } catch (e) { log('Smart clip picker not available (' + (e.message || e) + '), using the loudness picker'); segs = null; }
    }
    if (!segs) { on('pick', 'Finding the liveliest parts', 45); segs = (hasAudio ? await loudnessPick(path, total, len, n) : evenly(total || len, Math.min(len, total || len), n)).map((x) => ({ parts: [{ start: x.start, end: x.start + x.dur }], title: '', why: '' })); }
    const sp = spokenCode(spoken);
    const capsOn = req.caps !== 'off' && words.length && (!req.lang || sp === req.lang) && isLatin(words.slice(0, 60).map((w) => w.w).join(' '));
    heardAll[vi] = { name: v.name, segments: hsegs, words, capsOn: !!capsOn, hasAudio, total };
    const look = styleOf(req.style); await loadFont(fontsOf(look)); if (!capsOn && req.caps !== 'off' && words.length) log('Words on the video skipped (spoken language differs from the chosen one, or a script the caption font cannot draw)');
    for (let si = 0; si < segs.length; si++) {
      const s = segs[si]; const clip = { id: `${vi}-${si}`, vi, parts: s.parts, src: v.name, title: s.title || `Clip ${clips.length + 1}`, why: s.why || '', hook: s.hook || '', seconds: s.parts.reduce((a, p) => a + p.end - p.start, 0), joined: s.parts.length, files: {} };
      for (const a of videoAspects) {
        const { w, h } = dims(a, quality); const out = `c${vi}_${si}_${a.replace(':', 'x')}.mp4`;
        on('cut', `Cutting clip ${si + 1} of ${segs.length}${s.parts.length > 1 ? ', joining ' + s.parts.length + ' parts' : ''}`, 55 + 35 * ((vi + (si + 1) / segs.length) / useVideos.length));
        const rc = await renderClip(path, s.parts, w, h, mode, quality, capsOn ? words : null, out, hasAudio, look, s.hook || s.title || req.hookHint || '');
        if (rc !== 0) { log('Clip failed: ' + out + ' ' + ffLog.split('\n').slice(-4).join(' ')); continue; }
        const data = await ff.readFile(out); await ff.deleteFile(out);
        clip.files[a] = { blob: new Blob([data.buffer], { type: 'video/mp4' }), name: `${base(v.name)}-${slug(clip.title)}-${a.replace(':', 'x')}.mp4` };
      }
      if (Object.keys(clip.files).length) clips.push(clip);
    }
    await input.done();
  }
  for (const im of images) for (const a of stillAspects) stills[a].push({ blob: await cropImage(im.url, a), name: `${base(im.name)}-${a.replace(':', 'x')}.jpg` });
  if (stillAspects.length && !images.length) for (const v of videos) { try { const u = await grabFrame(v.url, 3); for (const a of stillAspects) stills[a].push({ blob: await cropImage(u, a), name: `${base(v.name)}-photo-${a.replace(':', 'x')}.jpg` }); } catch (e) { log('Frame grab failed: ' + e.message); } }
  on('words', 'Writing the words for each app', 94);
  const copy = await getCopy(sel, { ...req, heard: heardText.join(' ') });
  if (!clips.length && !Object.values(stills).some((x) => x.length)) throw new Error('Nothing could be made from that file.');
  log(`Make finished: ${clips.length} clip(s)`);
  return { clips, stills, copy, spoken: spokenCode(spoken), sel, lang: req.lang, made: Date.now(), heard: heardAll, src: { videos: useVideos, quality, mode, aspects: videoAspects, len, style: req.style || 'classic', hookHint: req.hookHint || '' } };
}

/* ---------- change a clip, or cut a new one from any moment (the original video must still be open) ---------- */
let cutN = 0;
export async function cutClip(b, vi, parts, title, step = () => {}) {
  const v = b.src?.videos?.[vi]; const h = b.heard?.[vi] || {};
  if (!v || !v.file) throw new Error('The original video is no longer open. Add it again to change clips.');
  parts = parts.map((p) => ({ start: Math.max(0, p.start), end: h.total ? Math.min(h.total, p.end) : p.end })).filter((p) => p.end - p.start > 0.5);
  let left = FREE_MAX_SECONDS; parts = parts.map((p) => { const d = Math.min(left, p.end - p.start); left -= d; return { start: p.start, end: p.start + d }; }).filter((p) => p.end - p.start > 0.5);
  if (!parts.length) throw new Error('That part is too short');
  await getFF(); const look = styleOf(b.src.style); await loadFont(fontsOf(look));
  const input = await openInput(v, 50 + (cutN++));
  const clip = { id: 'x' + Date.now(), vi, parts, src: v.name, title: title || 'New clip', why: '', hook: '', seconds: parts.reduce((a, p) => a + p.end - p.start, 0), joined: parts.length, files: {} };
  try {
    for (const a of b.src.aspects) {
      const { w, h: hh } = dims(a, b.src.quality); const out = `x${cutN}_${a.replace(':', 'x')}.mp4`;
      step('Cutting the ' + a + ' version');
      const rc = await renderClip(input.path, parts, w, hh, b.src.mode, b.src.quality, h.capsOn ? h.words : null, out, h.hasAudio !== false, look, title || b.src.hookHint || '');
      if (rc !== 0) { log('Cut failed: ' + out + ' ' + ffLog.split('\n').slice(-3).join(' ')); continue; }
      const data = await ff.readFile(out); await ff.deleteFile(out);
      clip.files[a] = { blob: new Blob([data.buffer], { type: 'video/mp4' }), name: `${base(v.name)}-${slug(clip.title)}-${a.replace(':', 'x')}.mp4` };
    }
  } finally { await input.done(); }
  if (!Object.keys(clip.files).length) throw new Error('Could not cut that part');
  log(`Clip cut: "${clip.title}" ${parts.map((p) => fmt(p.start) + '-' + fmt(p.end)).join(' + ')}`);
  return clip;
}
/* ---------- your voice in another language, then matching lips ---------- */
function mediaDur(blob, kind) { return new Promise((ok) => { const m = document.createElement(kind); m.preload = 'metadata'; m.onloadedmetadata = () => ok(m.duration || 0); m.onerror = () => ok(0); m.src = URL.createObjectURL(blob); }); }
export async function dubClip(blob, lang, langName, step) {
  await getFF();
  const vDur = Math.min(20, (await mediaDur(blob, 'video')) || 20);
  await ff.writeFile('dub-in.mp4', new Uint8Array(await blob.arrayBuffer()));
  if (await run(['-i', 'dub-in.mp4', '-vn', '-ac', '1', '-ar', '24000', '-b:a', '64k', '-t', '20', 'dub-a.mp3']) !== 0) throw new Error('This clip has no sound to change');
  const a = await ff.readFile('dub-a.mp3'); await ff.deleteFile('dub-a.mp3');
  step('Copying your voice and speaking it in ' + langName);
  log('Dub started (' + langName + ', ' + vDur.toFixed(1) + ' sec)');
  const j = await ai('dub', { audio: b64(a), lang, langName, seconds: vDur });
  const voice = unb64(j.audio); const sig = String.fromCharCode(...voice.subarray(0, 4)); const vext = sig === 'RIFF' ? 'wav' : sig === 'fLaC' ? 'flac' : sig === 'OggS' ? 'ogg' : /wav/i.test(j.mime || '') ? 'wav' : 'mp3';
  const aDur = await mediaDur(new Blob([voice], { type: vext === 'wav' ? 'audio/wav' : vext === 'mp3' ? 'audio/mpeg' : 'audio/' + vext }), 'audio');
  const tempo = aDur > vDur ? Math.min(1.6, aDur / vDur) : 1;
  await ff.writeFile('dub-v.' + vext, voice);
  step('Putting the new voice on the video');
  if (await run(['-i', 'dub-in.mp4', '-i', 'dub-v.' + vext, '-filter:a', `atempo=${tempo.toFixed(3)},apad`, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', 'dub-out.mp4']) !== 0) throw new Error('Could not put the voice on the video');
  const out = await ff.readFile('dub-out.mp4'); await ff.deleteFile('dub-out.mp4'); await ff.deleteFile('dub-v.' + vext);
  log('Dub finished (' + langName + (j.cloned ? ', own voice' : ', stand-in voice') + ') using ' + (j.models || []).join(', '));
  return { blob: new Blob([out], { type: 'video/mp4' }), cloned: !!j.cloned, said: j.said, heard: j.heard };
}
export async function lipClip(blob, step) {
  const CHUNK = 8; await getFF();
  const dur = Math.min(20, (await mediaDur(blob, 'video')) || 20);
  await ff.writeFile('ls-in.mp4', new Uint8Array(await blob.arrayBuffer()));
  const parts = Math.ceil(dur / CHUNK); const done = [];
  for (let i = 0; i < parts; i++) {
    step(`Matching the lips, part ${i + 1} of ${parts}. About a minute and a half each`);
    const ss = String(i * CHUNK); const t = String(Math.min(CHUNK, dur - i * CHUNK));
    if (await run(['-ss', ss, '-t', t, '-i', 'ls-in.mp4', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-r', '25', '-pix_fmt', 'yuv420p', `ls-v${i}.mp4`]) !== 0) throw new Error('Could not cut the clip');
    if (await run(['-ss', ss, '-t', t, '-i', 'ls-in.mp4', '-vn', '-ac', '1', '-ar', '16000', `ls-a${i}.wav`]) !== 0) throw new Error('Could not cut the voice');
    const res = await ai('lips', { video: b64(await ff.readFile(`ls-v${i}.mp4`)), voice: b64(await ff.readFile(`ls-a${i}.wav`)) });
    await ff.writeFile(`ls-o${i}.mp4`, unb64(res.video)); done.push(`ls-o${i}.mp4`);
    log(`Lip match part ${i + 1}/${parts} done (${res.model})`);
  }
  await ff.writeFile('ls-list.txt', new TextEncoder().encode(done.map((f) => `file '${f}'`).join('\n')));
  const W = await new Promise((ok) => { const m = document.createElement('video'); m.onloadedmetadata = () => ok([m.videoWidth, m.videoHeight]); m.onerror = () => ok([720, 1280]); m.src = URL.createObjectURL(blob); });
  if (await run(['-f', 'concat', '-safe', '0', '-i', 'ls-list.txt', '-i', 'ls-in.mp4', '-map', '0:v:0', '-map', '1:a:0?', '-vf', `scale=${W[0]}:${W[1]}:force_original_aspect_ratio=decrease,pad=${W[0]}:${W[1]}:(ow-iw)/2:(oh-ih)/2`, '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', '-movflags', '+faststart', 'ls-out.mp4']) !== 0) throw new Error('Could not join the parts');
  log('Lip match finished');
  return new Blob([await ff.readFile('ls-out.mp4')], { type: 'video/mp4' });
}

/* ---------- helpers ---------- */
export function b64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
function unb64(str) { const bin = atob(str); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
export function mb(n) { return (n / 1048576).toFixed(n > 10485760 ? 0 : 1) + ' MB'; }
export function fmt(s) { s = Math.round(s || 0); const h = Math.floor(s / 3600); return (h ? h + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') : Math.floor(s / 60)) + ':' + String(s % 60).padStart(2, '0'); }
function base(n) { return n.replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '-').slice(0, 30); }
function slug(t) { return String(t || 'clip').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'clip'; }
// Local test hook only (never active on the live site).
if (location.hostname === 'localhost') window.__prism = { getFF: () => getFF(), renderClip, openInput, loadFont, ff: () => ff, log: () => ffLog };
