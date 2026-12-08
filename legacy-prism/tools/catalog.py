# Builds v3/content.js: every shareable piece in the real Legacy Network media library
# (from the app.legacynetwork.com storage manifest), sorted onto shelves, cleaned and de-duplicated.
import re, json, pathlib
R = pathlib.Path('/home/claude/lprism')
def rows(f): return [l.rstrip('\n').split('|') for l in (R / 'tools' / f).read_text().splitlines() if '|' in l]

def clean(t):
    t = re.sub(r'\.(mp4|mov|mp3|pdf|png|jpe?g|webp)$', '', t.strip(), flags=re.I)
    t = re.sub(r'\.(mp4|mov|png)$', '', t, flags=re.I)
    t = re.sub(r'\b(com+p+re+s+s*e*d+l?|compresed|commpressed|complressed|compress)\b', '', t, flags=re.I)
    t = re.sub(r'\b(Legacy Videos|Business Support Videos|Business Videos|Training Videos|for funnel|Reduced|SD 480p)\b', '', t, flags=re.I)
    t = re.sub(r'_V\d+(-\d+)?|\bV\d+\b|_\d$', '', t)
    t = re.sub(r'\b(NEW CORRECT|CORRECT NEW|NEW COMPLETE|NEW CORRECT|NEW ET|ET|NEW)\b', '', t)
    t = re.sub(r'\(\s*\)|\(\s*with\s*', lambda m: '' if m.group(0).startswith('(') and m.group(0).strip('( )') == '' else m.group(0), t)
    t = t.replace('Testimopnials', 'Testimonial').replace('Peroformance', 'Performance').replace('Innaovation', 'Innovation').replace('Cycing', 'Cycling').replace('Radiace', 'Radiance').replace('Sportd', 'Sports')
    t = re.sub(r'^\d+\s+(?=Product Testimonial)', '', t)
    t = re.sub(r'[\s_\-–,:]+$', '', re.sub(r'\s{2,}', ' ', t.replace('_', ' '))).strip(' -–')
    t = re.sub(r'\(\s*\)', '', t).strip()
    return polish(t) or 'Legacy video'

def polish(t):
    t = re.sub(r'\s*\((Compensation Tutorial|Purify EHC)[^)]*\)?', '', t)
    t = re.sub(r'\s*-?\s*(Business )?(Legacy )?(Support )?Videos?\b\s*(\.mp4)?', '', t, flags=re.I) if 'Videos' in t else t
    t = re.sub(r'[-_ ]?(USen|EN|ES)(-\d{4})?\b', '', t)
    t = re.sub(r'[-_ ]\d{4}$', '', t) if re.search(r'factsheet', t, re.I) else t
    t = re.sub(r'factsheet', 'fact sheet', t, flags=re.I).replace('_', ' ')
    t = re.sub(r'\s*\.\s*mp4$|\s*mp4$', '', t)
    t = re.sub(r'(-\d|\s\(\d\))$', '', t).strip(' -.')
    t = re.sub(r'^\((.+?)\)\s*', r'\1: ', t)
    m = re.match(r'^Testimonial, (.+), ([^,]+?)( \d{4})?$', t)
    if m: t = m.group(2).strip() + ' · ' + m.group(1).strip()
    m = re.match(r'^Product Testimonial\s*-?\s*(.+?)\s*\(([^)]+)\)$', t)
    if m: t = m.group(2) + ' · ' + m.group(1)
    t = re.sub(r'^Product Testimonial\s*-?\s*', 'Testimonial: ', t)
    t = re.sub(r'\b(compressded|wihout)\b', lambda m: {'compressded': '', 'wihout': 'without'}[m.group(1)], t)
    t = t.replace('Beaty', 'Beauty').replace('Suppkement', 'Supplement').replace('Perfoirmance', 'Performance').replace('Perfocmance', 'Performance').replace('thubnail', 'thumbnail').replace('Stufy', 'Study').replace('Sciecne', 'Science').replace('Recipie', 'Recipe').replace('Gurantee', 'Guarantee').replace('Certificattions', 'Certifications').replace('Responsibillity', 'Responsibility').replace('Behibd', 'Behind').replace('Mitica Chloroplyll', 'Mistica Chlorophyll').replace('Heal;th', 'Health').replace('pavk', 'pack').replace('Actie', 'Active').replace('Cmensation', 'Compensation')
    t = re.sub(r'^ESP\s*-?\s*-?\s*\(?', 'Spanish · ', t); t = re.sub(r'^Slovenian\s*-\s*\(?', 'Slovenian · ', t); t = re.sub(r'^UK ', 'UK · ', t)
    t = t.replace(') Intro', ' Intro').replace('Tutorialcopy', 'Tutorial').replace('Whtn', 'When').replace('Income Goa', 'Income Goal').replace(' Reduced', '').replace('formatsmall', '(small)').replace(' format', '').replace('Controlpng', 'Control').replace('.jpg', '').replace('AppModern', 'App: Modern').replace(' (correctly Spelled)', '').replace('BusinessOverview', 'Business Overview')
    t = re.sub(r'\s{2,}', ' ', t).strip(' -·,')
    return t[:1].upper() + t[1:]

def key(t):
    k = clean(t).lower()
    k = re.sub(r'\b(2024|2025|2026|updated|original|big|short|edited|copy|final|-?\d)\b', '', k)
    return re.sub(r'[^a-z]+', '', k)

def shelf_video(n):
    l = n.lower()
    if 'placeholder' in l or 'needs updating' in l or 'not used yet' in l: return None
    if re.match(r'^(esp|slovenian|uk )', l): return 'intl'
    if 'testimon' in l or l.startswith('rudy business'): return 'test'
    if l.startswith('session') or 'alv-aas' in l: return 'train'
    if l.startswith('day ') or 'ehc' in l or 'elite health challenge' in l or 'getting started' in l or 'purify getting' in l: return 'ehc'
    if re.match(r'^synergy|certifications|global stewardship|helping people starts', l) or 'product power: why synergy' in l: return 'syn'
    if re.search(r'bus(iness)?[ _]?(intro|overview|pres|deep)|compensation|placement|building plan|insanely|make \$350|legacy app|modern entre|riley factor|operating system|ln original', l): return 'biz'
    if re.search(r'legacy intro|founder vision|where (every )?legac|while life|bring the heart|vsl|we are different|intro 1_v5|legacy support|bathroom', l): return 'story'
    return 'prod'

SHELVES = [
    ('fun', 'Funnels', 'The guided pages Legacy shares, with the video and flyer behind each one.'),
    ('story', 'Legacy stories', 'Short films about Legacy and why it exists.'),
    ('test', 'Testimonials', 'Real people, in their own words. Video and audio.'),
    ('prod', 'Product videos', 'Quick facts, how to use each product and the science.'),
    ('syn', 'Why Synergy', 'Labs, sourcing, awards and how the products are made.'),
    ('biz', 'The business', 'Presentations, the comp plan and the Legacy app.'),
    ('ehc', 'Elite Health Challenge', 'Daily support videos and check-ins for the 21 days.'),
    ('graphic', 'Graphics', 'Ready-made images: comparisons, awards, results and posters.'),
    ('flyer', 'Flyers & guides', 'Brochures, studies and guides to send as they are.'),
    ('facts', 'Fact sheets', 'One page per product.'),
    ('pack', 'Product photos', 'Clean product shots and ingredient panels.'),
    ('pages', 'Legacy pages', 'The share pages from the Legacy app.'),
    ('train', 'Training', 'Entrepreneurship training sessions for your team.'),
    ('intl', 'Other languages', 'Spanish, Slovenian and UK versions.'),
]

PREF = lambda n: (('for funnel' in n.lower()) * 4 + ('2026' in n) * 3 + ('correct' in n.lower()) * 2 + ('updated' in n.lower()) * 2 - ('compress' in n.lower()) * 1)

items, seen = [], {}
def add(kind, name, h, shelf):
    if not shelf: return
    k = shelf + ':' + key(name)
    it = {'id': h.split('.')[0][:12], 'k': kind, 't': clean(name), 'h': h, 's': shelf, '_p': PREF(name)}
    if k in seen:
        old = seen[k]
        if it['_p'] > old['_p']: old.update({kk: v for kk, v in it.items() if kk != 'id'}); old['id'] = it['id']
        return
    seen[k] = it; items.append(it)

for n, h in rows('videos.txt'): add('video', n, h, shelf_video(n))
for n, h in rows('docs.txt'):
    l = n.lower()
    if h.endswith('.mp3'): add('audio', n, h, 'test'); continue
    if 'direct deposit' in l: continue
    if re.search(r'worksheet|workbook|launch guide|mastering alv|creating a powerful|setting my health|transition questions|storyline', l): add('doc', n, h, 'train'); continue
    if 'factsheet' in l or 'fact sheet' in l or re.search(r'-en\.pdf$|usen\.pdf$|purifykit|info sheet|clinical info', l): add('doc', n, h, 'facts'); continue
    if l.startswith('esp ') or l.startswith('uk '): add('doc', n, h, 'intl'); continue
    add('doc', n, h, 'flyer')
for n, h in rows('images.txt'):
    l = n.lower()
    if re.search(r'ingredient|supplement facts|suppkement|label|\b(100|115|120|140|150|200|600)\b|pack|bundle|collection|sampler|starter|juice one|one pack|superpack|\.webp|^biome|^body|^coq|^crave|^detox|^double|^dtx|^e9\.|^easy o|^essential|^mistica( \d)?\.|^omega|^proguard|^purify( kit)?\.|^synerbeet\.|^truglo|^trugreen\.|^vitalift\.|^vitamin|^vit d3|^pa9( act|\.)|^proargi-9\+( active| cb| mb|\.)|chlorophyll|^immune\.|^lotus|^siva|^best of|^l.amara (hya|pdrn|spicule)', l) and not re.search(r'comparison|chart|thumbnail|funnel|highest quality', l):
        add('img', n, h, 'pack')
    else:
        add('img', n, h, 'graphic')

# Funnels: the 10 share-tool funnels (2 business, 8 product) with their real video, poster and flyers
H = {it['h'].split('.')[0][:12]: it for it in items}
def ref(h): return h.split('.')[0][:12]
FUN = [
    (501, 'Business Introduction', 'bfun', 'A short, friendly first look at Legacy Network and who it is for.', 'c65a2c50683224f92fbbfd3648d0a6df4011d2cf.jpg', 'a865558666c2eca62d9fe9a7af0e5564f45be2c6.mp4', ['a5cb850602f4e6444694d33b8ad2a6987a431cbd.mp4', 'f6603228f461493e9b08af29067eb6da69fa9ad0.mp4', 'e911a941702308b9058b3fd843ff04f2d674e60a.mp4', '4ebd87c0855075edfef2e26b9894e170b98d1e66.mp4'], ['5d6a7ee9d631448b3077e66ddc06385db4ddac02.pdf', 'e51bf9aeb0365e5aa2e09ba35a5e0171f9c34277.pdf']),
    (502, 'Business Overview', 'bfun', 'How the business works, step by step, in a few minutes.', '64f2a0efd5a2b85bdd31dab3b3593ba063b0a285.jpg', 'a84f50de530c14835c1d99293e504c929b4d9015.mp4', ['7c165461b45a40be24657f3f4e32cfbdcdaf3235.mp4', 'd176b4688934ca9095414b7b2d3a0ae5a1c3ac27.mp4', 'fbb5e4c871fef625bd4d4e6023dd2da0ff494f45.mp4'], ['d455e77d78aa29a22204adc5df8c72433c46077e.pdf', '9822d9ca3ef7922c93163f4ba1be82fa8b6979cc.pdf', '6663b22dc91d22560d63c451bcac2b55d2688c19.pdf']),
    (511, 'Energy', 'pfun', 'Energy, mood and mental clarity, and the e9 drink.', '8d9e45d37e8ab14fc1bd1e025b3c0739ce775faa.png', 'a59326677596fd4c8be3d0bc8d7047a3b527d184.mp4', ['ea7ab962072fe0ba42742be871ede822abbce5e0.mp4', '19466a15259ce30d5508416832902764b823cf85.mp4', '50a00f7a4dcca93127f7980151e4c7b3ba095556.mp4'], ['26757e1c12896412c268f7573ce36c39b760517f.pdf', 'b920422055f23b1043b5c7e7602c6702d8e98785.pdf']),
    (512, 'Heart', 'pfun', 'Heart health and ProArgi-9+, with the clinical study.', 'd527b17d8442a4c4bd7eeabed8e10af1b88b7b9f.jpg', '1408f4968ee91b6ede9820e837ed2b8bfad870b3.mp4', ['bcccdc999ba65c96c70a390cec4bece3b7f48e1b.mp4', '51499d1cb20e809595227e5626256cd901507a27.mp4', '4688d158eb2f4a5129508ed57582753977d7829a.mp4'], ['e63f130f692df045785dd6af8b424412d9b7e074.pdf', 'c5094f0c503d17197f39ad6ffe1e1734a2c4ec56.pdf']),
    (513, 'Immune', 'pfun', 'Immune support with ProArgi-9+ and ProGuard.', '91c20378798454407259d4324902d080dcf3af51.png', '01951406404ee28f1288d185d930dfd46b3d382c.mp4', ['e701c2dcb940066b5796b48c4b6f6fdd872d9a6e.mp4', '76893c3909fd3f188f2c7a8736c4db92d9a028b2.mp4'], ['2cb27117ced6b49ce6cb2caf39b00328a7520cdf.pdf', 'dee5f559a4c529b269fbe0349d705128aaa3a96b.pdf']),
    (514, 'L’amara', 'pfun', 'The L’amara fermented Korean skin care line.', '03f63bd4faa8a1e5887f8dcbb06e791ff8edacde.jpg', 'b188a36bba99904e9f5c8076538c1fb974d6df45.mp4', ['17e7d90beb2b941d03c35e3121e447e6d3372147.mp4', 'fbb1f97dcb6a21ae673441e825115c87dc196782.mp4'], ['efb4c62c7b20420d4f580d714bbf63e64e88a3cb.pdf']),
    (515, 'Microbiome', 'pfun', 'Gut health, Purify and the Biome line.', 'e7ff402e0ee93ed75df2477851c10d1575607f18.jpg', '04d0456ba22d3b5bcbb95a9ebcaddb99cda7627a.mp4', ['080a5cc9cf28bb8a26b5c4d970a1bbbb436bf45d.mp4', '64e6c56edaafb217d89d5d843a0a08fba2236838.mp4', 'efee24ec2c2df81913d67c2ec03fc6b715641951.mp4'], ['0927256db2aa0bed4edef889fb6b28dbf34dfa32.pdf', 'a6f389b6592422809eba2c5a06169d4f2338a8a1.pdf']),
    (516, 'ProArgi-9+', 'pfun', 'The story behind ProArgi-9+ and how people use it.', '97357b8a12f715b58ace799f978ead96160e5b2f.jpg', '47afc13eb02949ad0bed0a62476b756ccfdf5824.mp4', ['c73cfda5e0c02187e101bd7d902d261cfda1b830.mp4', '364bfe7dc36a74121f42761b7290b3aab4da32a2.mp4', '7d1b42970a54739e76fa370b9435f5f396711342.mp4'], ['93dc7915082f9931981b40c4968dcf803841d894.pdf', 'd723b4817ec28db91bab92979d69af9e2b6ae4aa.pdf']),
    (517, 'Sexual Health', 'pfun', 'A private, respectful page on sexual health support.', 'c6655c128b28f5431a395c28e44e86b91df4d1c2.jpg', '102c4752f567b1f671ed2b68fa9151f82db5ee92.mp4', [], ['d0efd4975663e6d7a959146ba3677e6ee5f8f272.pdf']),
    (518, 'Sports Performance', 'pfun', 'For active people and athletes.', 'e75f79d9b803997fbb6ea1e17fa93661f3cec775.png', '35c4a8a6f442d1c53af9f5bbb3bb649151c84408.mp4', ['d5ff0c304ecd80149c9b5815c53bdf7cf435d7a6.mp4', 'e461310b1812c237004fc8d25a1d0276fff86de6.mp4', 'b0f350acf7fcc814453e55aecb04f944a81ff4ee.mp4'], ['f6e8b7b26fa590a5f6a5f20999a5c6dcccbec9c3.pdf']),
]
allh = {r[1] for f in ('videos.txt', 'docs.txt', 'images.txt') for r in rows(f)}
funnels = []
for fid, t, c, d, poster, main, more, docs in FUN:
    for h in [poster, main] + more + docs: assert h in allh, (t, h)
    funnels.append({'id': fid, 't': t, 'c': c, 'd': d, 'poster': poster, 'main': main, 'more': more, 'docs': docs})
    # the main funnel video always stays in the library under its own shelf too
    if not any(x['h'] == main for x in items): add('video', t + ' funnel video', main, 'prod')
for x in items: x.pop('_p', None)
order = {k: i for i, (k, _, _) in enumerate(SHELVES)}
items.sort(key=lambda x: (order[x['s']], x['k'] == 'audio', x['t'].lower()))
out = 'export const BASE = "https://d119pue9tv2lcq.cloudfront.net/mediapool/";\n'
out += 'export const SHELVES = ' + json.dumps([{'k': k, 'n': n, 'd': d} for k, n, d in SHELVES], ensure_ascii=False) + ';\n'
out += 'export const FUNNELS = ' + json.dumps(funnels, ensure_ascii=False) + ';\n'
out += 'export const ITEMS = ' + json.dumps([[x['id'], x['k'], x['t'], x['h'], x['s']] for x in items], ensure_ascii=False, separators=(',', ':')) + ';\n'
(R / 'v3' / 'content.js').write_text(out)
from collections import Counter
print(len(items), Counter(x['s'] for x in items), Counter(x['k'] for x in items))
assert len({x['id'] for x in items}) == len(items), 'id clash'
