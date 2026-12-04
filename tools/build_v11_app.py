#!/usr/bin/env python3
"""Pack the V11 web app (v11/src) into one self-contained file for the iPhone app: LegacyV11/Resources/v11.html.
Styles, scripts and images are inlined so the app works without the website; fonts load from Google when online."""
import base64, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / 'v11' / 'src'
OUT = ROOT / 'LegacyV11' / 'Resources' / 'v11.html'
MIME = {'.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4'}
def data_uri(rel):
    f = SRC / rel.lstrip('/')
    shot = ';shot=1' if rel.startswith('/img/p/') else ''   # product photos keep a marker so the app still shows them whole
    return 'data:%s%s;base64,%s' % (MIME[f.suffix.lower()], shot, base64.b64encode(f.read_bytes()).decode())
def inline_imgs(text):
    return re.sub(r'/img/[A-Za-z0-9_./-]+?\.(?:png|jpe?g|webp|svg|mp4)', lambda m: data_uri(m.group(0)) if (SRC / m.group(0).lstrip('/')).exists() else m.group(0), text)
html = (SRC / 'app.html').read_text()
css = inline_imgs((SRC / 'app.css').read_text() + '\n' + (SRC / 'app-b.css').read_text() + '\n' + (SRC / 'app-m.css').read_text())
js = (SRC / 'loaders.js').read_text() + '\n' + inline_imgs((SRC / 'app-b.js').read_text() + '\n' + (SRC / 'app-m.js').read_text() + '\n' + (SRC / 'app.js').read_text())
html = html.replace('<link rel="stylesheet" href="/app.css">\n<link rel="stylesheet" href="/app-b.css">\n<link rel="stylesheet" href="/app-m.css">', '<style>' + css + '</style>')
html = html.replace('<script src="/loaders.js"></script>\n<script src="/app-b.js"></script>\n<script src="/app-m.js"></script>\n<script src="/app.js"></script>', '<script>window.__LNV11_APP=true;</script><script>' + js.replace('</script', '<\\/script') + '</script>')
html = re.sub(r'<link rel="(?:manifest|apple-touch-icon|icon)"[^>]*>\n?', '', html)
assert '/app.js' not in html and '/app.css' not in html and '/app-m.js' not in html and '/app-b.css' not in html
OUT.write_text(html)
print('wrote', OUT.relative_to(ROOT), len(html), 'bytes')
