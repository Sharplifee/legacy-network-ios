// Prism: platforms, formats, regions and languages.
// Sizes are the common upload sizes each app recommends. Video length is capped by the plan (free = 20 seconds).

export const ASPECTS = {
  '9:16': { w: 1080, h: 1920, label: 'Tall 9:16' },
  '4:5': { w: 1080, h: 1350, label: 'Portrait 4:5' },
  '1:1': { w: 1080, h: 1080, label: 'Square 1:1' },
  '16:9': { w: 1920, h: 1080, label: 'Wide 16:9' },
  '3:4': { w: 1080, h: 1440, label: 'Portrait 3:4' },
  '2:3': { w: 1000, h: 1500, label: 'Pin 2:3' }
};

// kind: video = clip, carousel = several stills, image = one still
export const PLATFORMS = [
  { id: 'instagram', brand: 'instagram', name: 'Instagram', short: 'IG', global: true, formats: [
    { id: 'reel', label: 'Reel', kind: 'video', aspect: '9:16', main: true },
    { id: 'story', label: 'Story', kind: 'video', aspect: '9:16' },
    { id: 'feed', label: 'Feed video', kind: 'video', aspect: '4:5' },
    { id: 'carousel', label: 'Carousel', kind: 'carousel', aspect: '4:5', max: 20 },
    { id: 'post', label: 'Photo post', kind: 'image', aspect: '4:5' }
  ] },
  { id: 'facebook', brand: 'facebook', name: 'Facebook', short: 'FB', global: true, formats: [
    { id: 'reel', label: 'Reel', kind: 'video', aspect: '9:16', main: true },
    { id: 'story', label: 'Story', kind: 'video', aspect: '9:16' },
    { id: 'feed', label: 'Feed video', kind: 'video', aspect: '4:5' },
    { id: 'carousel', label: 'Carousel', kind: 'carousel', aspect: '1:1', max: 10 }
  ] },
  { id: 'youtube', brand: 'youtube', name: 'YouTube', short: 'YT', global: true, formats: [
    { id: 'short', label: 'Short', kind: 'video', aspect: '9:16', main: true },
    { id: 'video', label: 'Wide video', kind: 'video', aspect: '16:9' },
    { id: 'community', label: 'Community post', kind: 'image', aspect: '1:1' }
  ] },
  { id: 'tiktok', brand: 'tiktok', name: 'TikTok', short: 'TT', global: true, formats: [
    { id: 'video', label: 'Video', kind: 'video', aspect: '9:16', main: true },
    { id: 'photo', label: 'Photo carousel', kind: 'carousel', aspect: '9:16', max: 35 }
  ] },
  { id: 'messages', brand: 'imessage', name: 'Text / iMessage', short: 'TX', formats: [
    { id: 'video', label: 'Text video', kind: 'video', aspect: '9:16', main: true, view: 'chat' },
    { id: 'photo', label: 'Text photo', kind: 'image', aspect: '4:5', view: 'chat' }
  ] },
  { id: 'email', brand: 'gmail', name: 'Email', short: 'EM', formats: [
    { id: 'video', label: 'Email video', kind: 'video', aspect: '16:9', main: true, view: 'chat' },
    { id: 'photo', label: 'Email photo', kind: 'image', aspect: '4:5', view: 'chat' }
  ] },
  { id: 'whatsapp', brand: 'whatsapp', name: 'WhatsApp', short: 'WA', formats: [
    { id: 'status', label: 'Status video', kind: 'video', aspect: '9:16', main: true },
    { id: 'status-photo', label: 'Status photo', kind: 'image', aspect: '9:16' }
  ] },
  { id: 'line', brand: 'line', name: 'LINE', short: 'LN', formats: [
    { id: 'voom', label: 'VOOM video', kind: 'video', aspect: '9:16', main: true },
    { id: 'post', label: 'Photo post', kind: 'image', aspect: '1:1' }
  ] },
  { id: 'kakao', brand: 'kakaotalk', name: 'KakaoTalk', short: 'KT', formats: [
    { id: 'video', label: 'Chat video', kind: 'video', aspect: '9:16', main: true, view: 'chat' },
    { id: 'photo', label: 'Photo', kind: 'image', aspect: '1:1' }
  ] },
  { id: 'naver', brand: 'naver', name: 'Naver Clip', short: 'NV', formats: [
    { id: 'clip', label: 'Clip', kind: 'video', aspect: '9:16', main: true }
  ] },
  { id: 'wechat', brand: 'wechat', name: 'WeChat Channels', short: 'WC', formats: [
    { id: 'channels', label: 'Channels video', kind: 'video', aspect: '9:16', main: true },
    { id: 'moments', label: 'Moments photos', kind: 'carousel', aspect: '1:1', max: 9 }
  ] },
  { id: 'douyin', brand: 'tiktok', name: 'Douyin', short: 'DY', formats: [
    { id: 'video', label: 'Video', kind: 'video', aspect: '9:16', main: true }
  ] },
  { id: 'xiaohongshu', brand: 'xiaohongshu', name: 'Xiaohongshu (RED)', short: 'RED', formats: [
    { id: 'note', label: 'Photo note', kind: 'carousel', aspect: '3:4', max: 18, main: true },
    { id: 'video', label: 'Video note', kind: 'video', aspect: '3:4' }
  ] },
  { id: 'vk', brand: 'vk', name: 'VK', short: 'VK', formats: [
    { id: 'clips', label: 'VK Clips', kind: 'video', aspect: '9:16', main: true },
    { id: 'post', label: 'Photo post', kind: 'image', aspect: '1:1' }
  ] },
  { id: 'telegram', brand: 'telegram', name: 'Telegram', short: 'TG', formats: [
    { id: 'video', label: 'Channel video', kind: 'video', aspect: '9:16', main: true, view: 'chat' },
    { id: 'photos', label: 'Photo album', kind: 'carousel', aspect: '1:1', max: 10 }
  ] },
  { id: 'snapchat', brand: 'snapchat', name: 'Snapchat', short: 'SC', formats: [
    { id: 'spotlight', label: 'Spotlight', kind: 'video', aspect: '9:16', main: true }
  ] },
  { id: 'pinterest', brand: 'pinterest', name: 'Pinterest', short: 'PN', formats: [
    { id: 'video', label: 'Video pin', kind: 'video', aspect: '2:3', main: true },
    { id: 'pin', label: 'Image pin', kind: 'image', aspect: '2:3' }
  ] }
];

// Starting picks per region. Members can switch any app on or off.
export const REGIONS = [
  // Market order: United States, Spanish-speaking US, UK, Sweden and the Nordics, then Asia, then everywhere else
  { id: 'us', name: 'United States and Canada', apps: ['instagram', 'facebook', 'tiktok', 'messages'], lang: 'en' },
  { id: 'us-es', name: 'Spanish-speaking United States', apps: ['whatsapp', 'facebook', 'instagram', 'tiktok'], lang: 'es' },
  { id: 'uk', name: 'United Kingdom', apps: ['whatsapp', 'instagram', 'facebook', 'tiktok'], lang: 'en' },
  { id: 'se', name: 'Sweden', apps: ['instagram', 'facebook', 'snapchat', 'messages'], lang: 'sv' },
  { id: 'dk', name: 'Denmark', apps: ['facebook', 'instagram', 'snapchat', 'youtube'], lang: 'da' },
  { id: 'jp', name: 'Japan', apps: ['line', 'instagram', 'youtube', 'tiktok'], lang: 'ja' },
  { id: 'sg', name: 'Singapore', apps: ['whatsapp', 'instagram', 'tiktok', 'telegram'], lang: 'en' },
  { id: 'kr', name: 'South Korea', apps: ['kakao', 'naver', 'instagram', 'youtube'], lang: 'ko' },
  { id: 'tw', name: 'Taiwan', apps: ['line', 'facebook', 'instagram', 'youtube'], lang: 'zh-TW' },
  { id: 'th', name: 'Thailand', apps: ['line', 'facebook', 'tiktok', 'youtube'], lang: 'th' },
  { id: 'cn', name: 'Mainland China', apps: ['wechat', 'douyin', 'xiaohongshu'], lang: 'zh' },
  { id: 'in', name: 'India', apps: ['whatsapp', 'instagram', 'youtube', 'facebook'], lang: 'hi' },
  { id: 'mx', name: 'Mexico and Latin America', apps: ['whatsapp', 'facebook', 'tiktok', 'instagram'], lang: 'es' },
  { id: 'br', name: 'Brazil', apps: ['whatsapp', 'instagram', 'tiktok', 'youtube'], lang: 'pt' },
  { id: 'pl', name: 'Poland', apps: ['facebook', 'instagram', 'youtube', 'whatsapp'], lang: 'pl' },
  { id: 'eu', name: 'Rest of Europe', apps: ['instagram', 'whatsapp', 'tiktok', 'facebook'], lang: 'en' },
  { id: 'ru', name: 'Russia and nearby', apps: ['vk', 'telegram', 'youtube'], lang: 'ru' }
];

export const LANGUAGES = [
  ['en', 'English'], ['es', 'Spanish'], ['pt', 'Portuguese'], ['fr', 'French'], ['de', 'German'],
  ['pl', 'Polish'], ['sv', 'Swedish'], ['da', 'Danish'], ['ja', 'Japanese'], ['ko', 'Korean'], ['zh', 'Chinese (Simplified)'],
  ['zh-TW', 'Chinese (Traditional)'], ['th', 'Thai'], ['vi', 'Vietnamese'], ['id', 'Indonesian'],
  ['hi', 'Hindi'], ['ru', 'Russian'], ['ar', 'Arabic'], ['tl', 'Filipino']
];

export const FREE_MAX_SECONDS = 20;

// How each post looks on the phone preview: full screen (Reels, Shorts, TikTok...), a feed post, or a chat message.
export function viewFor(f) { return f.view || (f.kind === 'video' && f.aspect === '9:16' ? 'full' : 'feed'); }

// The word writer sometimes labels an answer by the app's name ("iMessage", "Email") instead of Prism's id.
// Match each answer back to its app before the rest of Prism reads it.
export function matchCopy(copy, platforms) {
  const norm = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const keys = Object.keys(copy || {}); const out = {};
  platforms.forEach((p) => {
    const P = PLATFORMS.find((x) => x.id === p.id) || {}; const want = [p.id, p.name, P.brand, P.short].map(norm).filter(Boolean);
    const k = keys.find((k) => want.includes(norm(k))) || keys.find((k) => want.some((w) => w.length > 3 && (norm(k).includes(w) || w.includes(norm(k)))));
    if (k) out[p.id] = copy[k];
  });
  return out;
}
if (typeof window !== 'undefined' && !window.__prismCopyFix) {
  window.__prismCopyFix = true; const f0 = window.fetch.bind(window);
  window.fetch = async (url, opt) => {
    const r = await f0(url, opt);
    if (!String(url).includes('/functions/v1/prism-ai') || !opt || !opt.body) return r;
    let req; try { req = JSON.parse(opt.body); } catch { return r; }
    if (req.action !== 'copy' || !Array.isArray(req.platforms)) return r;
    const j = await r.clone().json().catch(() => null); if (!j || !j.copy) return r;
    j.copy = matchCopy(j.copy, req.platforms);
    return new Response(JSON.stringify(j), { status: r.status, headers: r.headers });
  };
}
