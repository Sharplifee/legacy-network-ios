#!/usr/bin/env python3
"""Inject the LX add-on (tools/replica-ext/lx.css + lx.js) into LegacyNetwork/Resources/replica.html
and wire it into the replica's router. Safe to run repeatedly."""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
HTML = ROOT / 'LegacyNetwork/Resources/replica.html'
EXT = pathlib.Path(__file__).resolve().parent

s = HTML.read_text(encoding='utf-8')
css = (EXT / 'lx.css').read_text(encoding='utf-8')
js = (EXT / 'loaders.js').read_text(encoding='utf-8') + '\n' + (EXT / 'lx.js').read_text(encoding='utf-8')

# 1. strip any previous injection
s = re.sub(r'<style id="lx-css">.*?</style>', '', s, flags=re.S)
s = re.sub(r'<script id="lx-js">.*?</script>', '', s, flags=re.S)

# 2. router hooks (each applied once)
hooks = [
    ("function viewFromLocation(){\n    var path = location.pathname.replace(/\\/index\\.html$/, '/');",
     "function viewFromLocation(){\n    var path = location.pathname.replace(/\\/index\\.html$/, '/');\n    if (window.LNX){ var lxv = window.LNX.match(path); if (lxv) return lxv; }"),
    ("function setUrl(id, replace){\n    var u = routeUrl(id); if (!u) return;",
     "function setUrl(id, replace){\n    var u = (window.LNX && window.LNX.url(id)) || routeUrl(id); if (!u) return;"),
    ("    if (path === '/login' || (!v) || (v === 'dist-dashboard' && !isAuthed())){",
     "    if (v && window.LNX && window.LNX.isPublic(v)){ setTimeout(function(){ showApp(v); }, 1200); return; }\n    if (path === '/login' || (!v) || (v === 'dist-dashboard' && !isAuthed())){"),
    ("    if (!fromPop) setUrl(id, false);\n",
     "    if (!fromPop) setUrl(id, false);\n    if (window.LNX) window.LNX.onShow(id);\n"),
    ("  var viewAlias = {'my-subscription':'store'};\n",
     "  var viewAlias = {'my-subscription':'store'};\n  window.LN = {go: function(v){ go(v); }};\n"),
]
for old, new in hooks:
    if new in s:
        continue
    n = s.count(old)
    if n != 1:
        sys.exit(f'hook anchor found {n} times: {old[:60]!r}')
    s = s.replace(old, new)

# 3. inject css before </head>, js right before the main app script
s = s.replace('</head>', '<style id="lx-css">' + css + '</style></head>', 1)
anchor = '<script>\n(function(){\n  var splash = document.getElementById(\'splash\');'
if s.count(anchor) != 1:
    sys.exit('main script anchor not found exactly once')
s = s.replace(anchor, '<script id="lx-js">' + js + '</script>' + anchor)

HTML.write_text(s, encoding='utf-8')
print('ok', len(s))
