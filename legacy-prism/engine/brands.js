// Official platform marks from the Simple Icons project (brand-owner artwork), with each brand's official color.
// Used only to label the apps Prism posts to. Loaded from the same CDN as the video engine.
const SI = 'https://cdn.jsdelivr.net/npm/simple-icons@16.39.0/icons/';
export const BRANDS = {
  instagram: ['Instagram', '#FF0069'], facebook: ['Facebook', '#0866FF'], youtube: ['YouTube', '#FF0000'], tiktok: ['TikTok', '#000000'],
  whatsapp: ['WhatsApp', '#25D366'], line: ['LINE', '#00C300'], kakaotalk: ['KakaoTalk', '#FFCD00'], naver: ['Naver', '#03C75A'],
  wechat: ['WeChat', '#07C160'], xiaohongshu: ['Xiaohongshu', '#FF2442'], vk: ['VK', '#0077FF'], telegram: ['Telegram', '#26A5E4'],
  snapchat: ['Snapchat', '#FFFC00'], pinterest: ['Pinterest', '#BD081C'],
  imessage: ['iMessage', '#34DA50'], gmail: ['Gmail', '#EA4335']
};
// mark(key, size, mode): 'color' = mark in brand color; 'tile' = white mark on a brand tile (app-icon style); 'mono' = current text color
export function mark(k, size = 22, mode = 'color') {
  const b = BRANDS[k]; if (!b) return '';
  const dark = k === 'kakaotalk' || k === 'snapchat';
  const glyph = (px, color) => `<span class="bm" role="img" aria-label="${b[0]}" style="width:${px}px;height:${px}px;background:${color};-webkit-mask:url(${SI}${k}.svg) center/contain no-repeat;mask:url(${SI}${k}.svg) center/contain no-repeat"></span>`;
  if (mode === 'tile') {
    const bg = k === 'instagram' ? 'radial-gradient(circle at 30% 107%,#fdf497 0%,#fd5949 45%,#d6249f 60%,#285AEB 90%)' : b[1];
    return `<span class="bt" style="background:${bg};width:${size}px;height:${size}px">${glyph(Math.round(size * .58), dark ? '#111' : '#fff')}</span>`;
  }
  return glyph(size, mode === 'mono' ? 'currentColor' : dark ? '#111' : b[1]);
}
