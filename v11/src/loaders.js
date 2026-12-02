/* Legacy "thinking" loaders built from the real Legacy globe logo (19 traced pieces).
   LXL.svg(variant 1-4, size) -> svg markup; LXL.row(variant, title, subtitle, size). */
(function(){
  var P = [["M49.8 5.0 50.0 7.0 51.1 8.0 52.6 8.9 59.6 11.1 64.1 12.2 64.3 12.0 64.8 10.4 64.8 9.3 60.4 8.5 54.1 6.3 53.0 5.2 53.0 4.6 53.9 3.3 51.1 3.7Z",56.6,8.2,0],["M37.6 8.5 37.8 10.2 39.6 11.7 45.0 14.3 50.2 16.1 50.9 16.5 60.4 19.3 62.0 19.6 62.4 20.4 63.7 21.5 64.3 21.7 66.3 21.5 67.8 20.0 68.0 19.3 67.8 17.6 66.7 16.3 65.9 15.9 64.3 15.9 62.8 16.7 61.7 16.7 58.3 15.9 50.2 13.3 42.2 9.8 40.7 8.3 41.1 7.4 42.4 6.3 40.9 6.3 38.7 7.2Z",53.2,15.0,0],["M27.6 14.1 27.6 15.2 28.0 16.1 29.3 17.4 31.1 18.5 39.1 22.0 39.8 22.0 41.1 22.6 47.2 24.6 57.0 27.0 58.0 27.0 64.6 28.3 66.1 28.3 66.3 28.5 67.8 28.5 69.8 28.9 71.7 28.9 72.0 29.1 74.1 29.1 74.3 29.3 79.3 29.3 79.6 28.7 79.6 27.0 79.3 26.7 70.4 26.3 70.2 26.1 68.7 26.1 68.5 25.9 67.2 25.9 64.3 25.2 60.4 24.8 50.7 22.6 42.8 20.0 42.2 20.0 35.7 17.4 32.2 15.7 30.4 13.9 30.4 12.4 31.1 11.3 30.4 11.3 28.7 12.4Z",51.9,23.1,0],["M18.9 20.9 18.3 22.6 18.5 23.5 20.2 25.4 21.5 26.3 28.0 29.6 35.0 32.2 35.4 33.3 37.0 34.6 38.9 34.8 40.0 34.3 40.9 33.5 41.3 32.4 41.3 30.9 40.2 29.3 38.5 28.7 37.2 28.9 36.5 29.3 35.7 29.3 30.4 27.4 25.9 25.2 25.4 24.8 25.0 24.8 22.2 23.0 21.1 22.0 20.9 19.8 21.3 18.9 20.2 19.6Z",30.3,28.3,0],["M72.2 20.7 72.2 21.7 72.4 22.0 78.5 22.4 78.7 22.6 81.1 22.6 81.3 22.8 87.6 22.8 87.8 23.0 88.3 22.8 88.3 20.2 80.7 20.0 80.4 19.8 77.6 19.8 77.4 19.6 72.6 19.1Z",80.2,21.2,1],["M12.6 29.6 12.4 32.4 12.8 33.3 14.3 34.8 18.3 37.2 23.0 39.6 27.2 41.3 32.6 43.3 33.9 43.5 35.2 44.1 35.9 44.1 41.1 45.9 43.5 46.3 45.4 48.3 47.2 48.7 48.3 48.5 49.3 47.8 50.0 47.0 50.2 44.8 49.8 43.9 48.0 42.6 46.5 42.6 45.0 43.5 43.7 43.5 33.3 40.4 23.3 36.3 16.3 32.4 14.8 30.9 14.3 30.0 14.6 27.2 13.9 27.6Z",31.4,40.3,0],["M44.1 34.3 44.3 34.8 46.3 35.4 47.2 35.4 48.3 35.9 53.7 37.0 59.1 37.6 59.3 37.8 60.4 37.8 60.9 35.2 60.4 35.0 58.9 35.0 58.7 34.8 57.4 34.8 53.5 33.9 52.4 33.9 46.7 32.6 45.0 32.0Z",52.5,35.1,1],["M65.2 37.8 65.4 38.5 69.8 38.7 70.0 38.9 83.7 39.1 83.7 36.5 72.2 36.3 72.0 36.1 69.3 36.1 69.1 35.9 65.7 35.7Z",74.5,37.6,1],["M9.1 37.6 8.5 39.1 8.3 41.3 8.7 42.8 10.9 45.2 15.4 48.0 20.2 50.4 20.7 50.4 21.3 52.0 23.0 53.3 25.0 53.3 26.7 51.7 27.0 49.8 26.5 48.7 25.7 47.8 24.6 47.4 21.7 47.8 14.1 43.9 12.0 42.4 10.7 41.1 9.6 38.9 9.6 37.4Z",17.9,47.1,0],["M53.7 47.2 53.7 48.3 60.2 49.1 60.4 49.3 64.3 49.6 64.6 49.8 66.7 49.8 66.7 48.7 67.0 48.5 67.0 47.2 60.2 46.5 55.7 45.7 54.1 45.7Z",60.3,47.8,1],["M7.2 48.5 7.2 51.7 8.5 54.6 10.7 57.0 13.7 59.1 20.2 62.4 21.3 62.6 22.8 63.5 26.7 64.8 27.4 65.2 34.1 67.4 42.4 69.6 43.0 67.0 42.8 66.7 37.4 65.4 27.6 62.2 17.4 57.6 12.0 54.1 8.9 51.1 7.4 48.3Z",23.8,61.3,0],["M30.4 54.3 35.4 56.1 44.6 58.5 45.4 58.5 49.8 59.6 55.0 60.2 56.5 60.7 59.8 60.9 60.0 61.1 64.8 61.3 65.0 61.5 68.9 61.5 69.1 61.7 78.9 61.7 79.1 61.5 85.7 61.3 85.9 61.1 91.3 60.7 92.8 60.2 92.6 57.8 92.4 57.6 88.5 58.0 88.3 58.3 86.5 58.3 86.3 58.5 84.3 58.5 84.1 58.7 81.3 58.7 81.1 58.9 67.4 58.9 67.2 58.7 63.9 58.7 63.7 58.5 61.5 58.5 61.3 58.3 56.1 57.8 55.9 57.6 54.6 57.6 46.7 56.1 38.0 53.9 35.2 52.8 32.6 52.2 32.0 51.7 31.1 52.0Z",61.4,58.5,0],["M8.5 60.7 8.9 63.0 10.2 65.9 11.5 67.6 13.5 69.3 19.1 72.6 25.0 75.0 25.7 76.5 27.2 77.6 28.9 77.6 29.6 77.4 30.4 76.5 30.9 75.4 30.9 74.3 30.0 72.8 28.7 72.2 27.4 72.2 26.5 72.6 25.9 72.6 18.5 69.3 13.9 66.5 11.7 64.8 8.9 61.5Z",20.8,71.3,0],["M50.9 70.2 50.9 71.3 53.0 71.7 54.3 71.7 57.6 72.4 59.3 72.4 59.6 72.6 61.5 72.6 61.7 72.8 69.6 73.3 69.6 70.4 66.1 70.4 65.9 70.2 58.7 69.8 58.5 69.6 57.0 69.6 52.4 68.7 51.3 68.7Z",60.3,71.1,1],["M13.7 72.6 14.1 73.7 15.7 75.9 17.8 78.0 21.3 80.4 27.0 83.3 32.4 85.2 33.7 85.4 34.6 83.3 34.3 83.0 29.3 81.5 20.7 77.6 16.5 75.0Z",24.9,80.5,0],["M33.9 78.0 38.0 79.3 44.3 80.9 51.3 82.0 51.5 82.2 55.9 82.6 56.3 81.1 56.1 80.0 48.0 78.9 47.0 78.5 45.0 78.3 38.7 76.7 35.4 75.7 34.6 75.7Z",45.1,79.4,1],["M62.6 82.2 62.6 83.3 63.7 83.3 63.9 83.5 69.6 83.5 69.8 83.7 78.3 83.5 78.5 83.3 80.0 83.3 80.0 80.9 79.8 80.7 77.2 80.7 77.0 80.9 62.8 80.7 62.8 82.0Z",71.3,82.1,1],["M25.2 85.2 27.8 88.0 29.6 89.3 35.9 92.6 40.2 94.1 42.6 94.6 44.3 95.2 50.4 96.1 50.7 96.3 54.8 96.5 54.8 95.0 55.0 94.8 54.8 94.1 51.3 93.9 51.1 93.7 45.2 92.8 35.7 90.2 35.0 89.8 32.2 88.9Z",41.5,92.6,0],["M40.9 87.2 41.3 88.9 42.2 89.8 43.3 90.2 44.6 90.0 46.1 88.7 47.8 89.1 48.9 89.1 53.0 90.0 56.3 90.2 56.5 90.4 61.3 90.7 61.5 90.9 65.2 90.9 65.7 88.5 65.2 88.3 59.3 88.0 59.1 87.8 57.2 87.8 57.0 87.6 55.2 87.6 55.0 87.4 49.1 86.7 45.9 86.1 44.1 85.2 42.6 85.2 41.7 85.7Z",52.3,88.4,1]]; /* [path, centerX, centerY, isDash] in a 0-100 box */
  function build(v, size){
    var g = P.map(function(p){
      var dl = v === 1 ? p[2] * 0.014 : v === 2 ? ((p[2] * 7) % 10) * 0.12 : v === 3 ? p[2] * 0.012 : p[1] * 0.013;
      return '<path class="' + (p[3] ? 'dash' : 'arc') + '" d="' + p[0] + '" style="animation-delay:' + dl.toFixed(2) + 's"/>';
    }).join('');
    return '<svg class="lxl lxl-' + v + '" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" aria-hidden="true">' + g + '</svg>';
  }
  var CSS = '.lxl{display:inline-block;vertical-align:middle;color:#3171CC;overflow:visible}.lxl path{fill:currentColor;fill-rule:evenodd}' +
    /* 1 sweep: light runs top to bottom */
    '.lxl-1 path{animation:lxl1 1.5s ease-in-out infinite}@keyframes lxl1{0%,100%{opacity:.22}35%{opacity:1}}' +
    /* 2 stream: dashes flow outward like data */
    '.lxl-2 .arc{opacity:.6}.lxl-2 .dash{animation:lxl2 1.3s ease-in-out infinite}@keyframes lxl2{0%{opacity:0;transform:translateX(-6px)}35%,65%{opacity:1;transform:translateX(0)}100%{opacity:0;transform:translateX(6px)}}' +
    /* 3 assemble: pieces build in, hold, fade */
    '.lxl-3 path{animation:lxl3 2.4s ease-out infinite}@keyframes lxl3{0%{opacity:0;transform:translateX(-8px)}25%{opacity:1;transform:translateX(0)}75%{opacity:1}100%{opacity:0}}' +
    /* 4 pulse: light travels left to right across the globe */
    '.lxl-4 path{animation:lxl4 1.6s ease-in-out infinite}@keyframes lxl4{0%,100%{opacity:.25}40%{opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){.lxl path{animation:none!important;opacity:1!important}}' +
    '.lxl-row{display:inline-flex;align-items:center;gap:10px;font-family:"Open Sans",-apple-system,sans-serif}' +
    '.lxl-row b{display:block;font-size:13px;font-weight:600}.lxl-row small{display:block;font-size:11px;color:#8a8d91}';
  if (!document.getElementById('lxl-css')){ var st = document.createElement('style'); st.id = 'lxl-css'; st.textContent = CSS; document.head.appendChild(st); }
  CSS += '.lxl-busy{position:fixed;inset:0;z-index:2500;background:rgba(255,255,255,.95);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .15s}.lxl-busy.on{opacity:1}' +
    '.lxl-busy .lxl-row b{font-size:15px;color:#212529}.lxl-busy .lxl-row small{font-size:12px}' +
    '#splash .lxl{color:#fff;display:block}';
  if (document.getElementById('lxl-css')) document.getElementById('lxl-css').textContent = CSS;
  window.LXL = {
    svg: function(v, size){ v = (v >= 1 && v <= 4) ? v : 1; return build(v, size || 28); },
    busy: function(v, title, sub, ms, done){
      var d = document.createElement('div'); d.className = 'lxl-busy'; d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite');
      d.innerHTML = window.LXL.row(v, title, sub, 46); document.body.appendChild(d);
      requestAnimationFrame(function(){ d.classList.add('on'); });
      setTimeout(function(){ d.classList.remove('on'); setTimeout(function(){ d.remove(); }, 160); if (done) done(); }, ms || 900);
    },
    row: function(v, title, sub, size){ return '<span class="lxl-row">' + window.LXL.svg(v, size) + '<span><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span></span>'; }
  };
  /* launch screen: the logo builds itself in */
  var sp = document.getElementById('splash'), im = sp && sp.querySelector('img');
  if (im){ var w = document.createElement('div'); w.innerHTML = build(3, 128); im.replaceWith(w.firstChild); }
})();
