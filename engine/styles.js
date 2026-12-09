// Prism looks for Legacy Network. A look is the full recipe for how words sit on a clip:
// type, size, spacing, what the word being said looks like, how the one word that matters
// is lifted, the soft shadow that keeps it readable, and the hook line that opens the clip.
// The director (director.js) reads these and writes every frame of words from them, and the
// sample clips on the look cards are made by the same code, so a card is exactly what you get.
const FS = 'https://cdn.jsdelivr.net/fontsource/fonts/';
// key: [file to fetch, saved name, the name the subtitle engine asks for]
export const FONTS = {
  sans6: [FS + 'inter@latest/latin-600-normal.ttf', 'inter-600.ttf', 'Inter SemiBold'],
  sans7: [FS + 'inter@latest/latin-700-normal.ttf', 'inter-700.ttf', 'Inter Bold'],
  sans8: [FS + 'inter@latest/latin-800-normal.ttf', 'inter-800.ttf', 'Inter ExtraBold'],
  serifI: [FS + 'instrument-serif@latest/latin-400-italic.ttf', 'instrument-serif-italic.ttf', 'Instrument Serif Italic'],
  tall: [FS + 'anton@latest/latin-400-normal.ttf', 'anton.ttf', 'Anton']
};
const BLUE = '#6FB2FF', CREAM = '#FFF6D6', WHITE = '#FFFFFF', NAVY = '#0B1F44';
const soft = { color: '#000000', a: 0.5, blur: 0.14, dy: 0.05 };
// sizes are a share of the short side of the picture; spacing, blur and padding a share of the letter size
export const STYLES = [
  { id: 'legacy', name: 'Legacy', d: 'Clean and calm. Each word lights up as it is said.', best: 'Stories and testimonials',
    grade: '', scrim: 0.34,
    cap: { font: 'sans7', size: 0.128, sp: -0.016, chars: 14, words: 4, color: WHITE, dim: 0.62, key: { color: BLUE }, shadow: soft, edge: 0.012, pop: 1.06 },
    title: { font: 'sans8', size: 0.092, sp: -0.02, color: WHITE, key: { color: BLUE }, shadow: soft } },
  { id: 'editorial', name: 'Editorial', d: 'Magazine feel. The word that matters turns to elegant script.', best: 'Dianne, Boyd and founder stories',
    grade: 'colorbalance=rm=.03:bm=-.03,eq=saturation=1.04:contrast=1.03', scrim: 0.4,
    cap: { font: 'sans6', size: 0.116, sp: -0.02, chars: 15, words: 4, color: '#FFFDF8', dim: 0.55, key: { font: 'serifI', scale: 1.42, color: '#FFFDF8', always: true }, shadow: { color: '#1A0F05', a: 0.55, blur: 0.2, dy: 0.04 }, pop: 1 },
    title: { font: 'serifI', size: 0.13, sp: -0.01, color: '#FFFDF8', shadow: { color: '#1A0F05', a: 0.55, blur: 0.16, dy: 0.03 } } },
  { id: 'impact', name: 'Impact', d: 'Tall, loud and fast. Two words at a time.', best: 'Energy, sport and product clips',
    grade: 'eq=contrast=1.06:saturation=1.06', scrim: 0.36,
    cap: { font: 'tall', size: 0.178, sp: 0.008, upper: true, chars: 16, words: 3, lines: 1, color: CREAM, key: { color: WHITE, scale: 1.14, always: true }, shadow: { color: '#000000', a: 0.62, blur: 0.07, dy: 0.045 }, pop: 1.1 },
    title: { font: 'tall', size: 0.15, sp: 0.01, upper: true, color: CREAM, key: { color: WHITE }, shadow: { color: '#000000', a: 0.6, blur: 0.07, dy: 0.04 } } },
  { id: 'studio', name: 'Studio', d: 'A tidy caption bar. Polished and professional.', best: 'LinkedIn, business and training',
    grade: '', scrim: 0,
    cap: { font: 'sans6', size: 0.094, sp: -0.012, chars: 20, words: 5, color: WHITE, dim: 0.5, box: { color: NAVY, a: 0.86, pad: 0.38 }, pop: 1 },
    title: { font: 'sans7', size: 0.066, sp: -0.012, color: WHITE, box: { color: NAVY, a: 0.86, pad: 0.4 } } },
  { id: 'marker', name: 'Marker', d: 'The word being said sits on Legacy blue.', best: 'Reels, Shorts and TikTok',
    grade: '', scrim: 0.36,
    cap: { font: 'sans8', size: 0.112, sp: -0.008, upper: true, chars: 13, words: 3, color: WHITE, active: { box: '#2F6FE4', pad: 0.13 }, shadow: { color: '#000000', a: 0.55, blur: 0.1, dy: 0.045 }, edge: 0.014, pop: 1 },
    title: { font: 'sans8', size: 0.084, sp: -0.012, upper: true, color: WHITE, key: { color: BLUE }, shadow: soft } },
  { id: 'stack', name: 'Stack', d: 'One big blue word, the rest tucked beside it.', best: 'Bold statements and business wins',
    grade: 'eq=contrast=1.04', scrim: 0.4,
    cap: { font: 'sans7', size: 0.084, sp: 0.03, upper: true, chars: 15, words: 4, color: WHITE, key: { font: 'tall', scale: 2.3, color: BLUE, always: true, block: true, sp: 0.005 }, shadow: { color: '#000000', a: 0.58, blur: 0.14, dy: 0.06 }, pop: 1 },
    title: { font: 'tall', size: 0.14, sp: 0.008, upper: true, color: WHITE, key: { color: BLUE }, shadow: soft } }
];
// older saved choices keep working
const OLD = { classic: 'legacy', spotlight: 'editorial', headline: 'impact', bulletin: 'studio', glass: 'stack', highlight: 'marker' };
export const styleOf = (id) => STYLES.find((s) => s.id === (OLD[id] || id)) || STYLES[0];
export function fontsOf(st) { const c = st.cap, t = st.title || {}; return [...new Set([c.font, c.key && c.key.font, t.font, t.key && t.key.font].filter(Boolean))]; }
