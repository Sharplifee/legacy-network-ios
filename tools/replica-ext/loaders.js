/* Legacy "thinking" loaders: four animated striped-globe glyphs. LXL.svg(variant, size) -> svg markup */
(function(){
  var N = 9, R = 50;
  function rows(fn){ var out = ''; for (var i = 0; i < N; i++) out += fn(i, 10 + i * 10); return out; }
  function wrap(inner, size, id){
    return '<svg class="lxl lxl-' + id + '" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="lxlc' + id + '"><circle cx="50" cy="50" r="' + R + '"/></clipPath></defs><g clip-path="url(#lxlc' + id + ')">' + inner + '</g></svg>';
  }
  var V = {
    /* 1: horizontal globe bands that light up top to bottom */
    1: function(){ return rows(function(i, y){ return '<rect x="0" y="' + (y - 4) + '" width="100" height="6" rx="3" style="animation-delay:' + (i * 0.11).toFixed(2) + 's"/>'; }); },
    /* 2: vertical meridians with a dot wave */
    2: function(){ return rows(function(i, x){ return '<rect class="ln" x="' + (x - 0.6) + '" y="0" width="1.2" height="100"/><circle cx="' + x + '" cy="50" r="3.2" style="animation-delay:' + (i * 0.1).toFixed(2) + 's"/>'; }); },
    /* 3: horizontal bands with dashes sliding across */
    3: function(){ return rows(function(i, y){ return '<rect class="ln" x="0" y="' + (y - 0.6) + '" width="100" height="1.2"/><rect class="dash" x="-30" y="' + (y - 2.5) + '" width="26" height="5" rx="2.5" style="animation-delay:' + (((i * 7) % 9) * 0.13).toFixed(2) + 's"/>'; }); },
    /* 4: vertical meridians with bright segments rising and falling */
    4: function(){ return rows(function(i, x){ return '<rect class="ln" x="' + (x - 0.6) + '" y="0" width="1.2" height="100"/><rect class="seg" x="' + (x - 1.8) + '" y="38" width="3.6" height="24" rx="1.8" style="animation-delay:' + (((i * 5) % 9) * 0.12).toFixed(2) + 's"/>'; }); }
  };
  var CSS = '.lxl{display:inline-block;vertical-align:middle;color:#3171CC}' +
    '.lxl rect,.lxl circle{fill:currentColor}.lxl .ln{opacity:.28}' +
    '.lxl-1 rect{opacity:.25;animation:lxl1 1.4s ease-in-out infinite}@keyframes lxl1{0%,100%{opacity:.22}40%{opacity:1}}' +
    '.lxl-2 circle{animation:lxl2 1.1s ease-in-out infinite}@keyframes lxl2{0%,100%{transform:translateY(-22px)}50%{transform:translateY(22px)}}' +
    '.lxl-3 .dash{animation:lxl3 1.6s cubic-bezier(.6,0,.4,1) infinite}@keyframes lxl3{0%{transform:translateX(0)}100%{transform:translateX(134px)}}' +
    '.lxl-4 .seg{animation:lxl4 1.2s ease-in-out infinite}@keyframes lxl4{0%,100%{transform:translateY(-30px)}50%{transform:translateY(30px)}}' +
    '@media (prefers-reduced-motion:reduce){.lxl *{animation:none!important}}' +
    '.lxl-row{display:inline-flex;align-items:center;gap:10px;font-family:"Open Sans",-apple-system,sans-serif}' +
    '.lxl-row b{display:block;font-size:13px;font-weight:600}.lxl-row small{display:block;font-size:11px;color:#8a8d91}';
  if (!document.getElementById('lxl-css')){ var st = document.createElement('style'); st.id = 'lxl-css'; st.textContent = CSS; document.head.appendChild(st); }
  window.LXL = {
    svg: function(v, size){ v = V[v] ? v : 1; return wrap(V[v](), size || 28, v); },
    row: function(v, title, sub, size){ return '<span class="lxl-row">' + window.LXL.svg(v, size) + '<span><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></span>'; }
  };
})();
