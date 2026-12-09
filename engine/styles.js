// Prism looks for Legacy Network: each one is how a finished clip is actually rendered
// (colour grade, a big title line on top, and the words as they are spoken).
// The cards in the app draw the same look in CSS over a real Legacy person.
const FS = 'https://cdn.jsdelivr.net/fontsource/fonts/';
export const FONTS = {
  inter: [FS + 'inter@latest/latin-800-normal.ttf', 'inter.ttf', 'Inter ExtraBold'],
  interI: [FS + 'inter@latest/latin-900-italic.ttf', 'inter-black-italic.ttf', 'Inter Black'],
  playfair: [FS + 'playfair-display@latest/latin-800-italic.ttf', 'playfair.ttf', 'Playfair Display ExtraBold'],
  anton: [FS + 'anton@latest/latin-400-normal.ttf', 'anton.ttf', 'Anton'],
  archivo: [FS + 'archivo-black@latest/latin-400-normal.ttf', 'archivo.ttf', 'Archivo Black']
};
// colours are plain #RRGGBB here; the engine turns them into the subtitle format
export const STYLES = [
  { id: 'classic', name: 'Classic', d: 'Clean words that light up as they are said.', who: 'dianne', hook: 'Success isn’t reserved for extraordinary people',
    grade: '', cap: { font: 'inter', size: 0.11, color: '#FFFFFF', hi: '#5AA0FF', line: '#000000', lw: 0.09 }, title: null },
  { id: 'spotlight', name: 'Spotlight', d: 'A warm glow and a big hook at the top.', who: 'kim', hook: 'Still tired by 3 PM?',
    grade: 'colorbalance=rs=.07:gs=.02:bs=-.07,eq=saturation=1.08:contrast=1.05',
    cap: { font: 'inter', size: 0.1, color: '#FFFFFF', hi: '#F7A35C', line: '#000000', lw: 0.08 },
    title: { font: 'playfair', italic: 1, size: 0.16, color: '#F7A35C', line: '#3A1E08', lw: 0.02, shadow: 3 } },
  { id: 'headline', name: 'Headline', d: 'Black and white with one bold blue word.', who: 'jeff', hook: 'Energy',
    grade: 'hue=s=0,eq=contrast=1.12', words: 1, upper: true,
    cap: { font: 'inter', size: 0.1, color: '#FFFFFF', hi: '#5AA0FF', line: '#000000', lw: 0.08 },
    title: { font: 'anton', size: 0.3, color: '#2E7CF6', line: '#0A1A33', lw: 0.01, shadow: 0, fit: true } },
  { id: 'bulletin', name: 'Bulletin', d: 'Words on white notes, like a story post.', who: 'lu', hook: 'Real people. Real results.',
    grade: 'eq=contrast=1.06:saturation=1.05',
    cap: { font: 'archivo', size: 0.075, color: '#111111', hi: '#3171CC', box: '#FFFFFF', lw: 0.25 },
    title: { font: 'archivo', size: 0.092, color: '#111111', box: '#FFFFFF', lw: 0.28, angle: 3 } },
  { id: 'glass', name: 'Glass', d: 'Cool Legacy blue with a glossy title.', who: 'shanna', hook: 'My Legacy', upper: true,
    grade: 'colorbalance=bs=.06:rs=-.04,eq=saturation=1.05',
    cap: { font: 'inter', size: 0.1, color: '#FFFFFF', hi: '#9CCBFF', line: '#0B2A5C', lw: 0.09 },
    title: { font: 'interI', italic: 1, size: 0.19, color: '#CFE6FF', line: '#1F4F99', lw: 0.05, shadow: 4, fit: true } },
  { id: 'highlight', name: 'Highlight', d: 'Big words on a bright yellow marker.', who: 'nicole', hook: 'No more brain fog',
    grade: 'eq=contrast=1.04',
    cap: { font: 'archivo', size: 0.085, color: '#111111', hi: '#2E66C9', box: '#FFD60A', lw: 0.22 },
    title: null }
];
export const styleOf = (id) => STYLES.find((s) => s.id === id) || STYLES[0];
export function fontsOf(st) { return [...new Set([st.cap.font, st.title && st.title.font].filter(Boolean))]; }
// the title line for a clip: short, and in capitals or a single word for the looks that need it
export function titleFor(st, text) {
  if (!st.title || !text) return '';
  let t = String(text).replace(/\s+/g, ' ').trim();
  if (st.words) t = t.split(' ').filter((w) => w.length > 2).slice(0, st.words).join(' ') || t.split(' ').slice(0, st.words).join(' ');
  else if (t.length > 34) t = t.slice(0, 34).replace(/\s+\S*$/, '') + '…';
  return st.upper ? t.toUpperCase() : t;
}
