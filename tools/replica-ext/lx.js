/* LX add-on for the Legacy replica.
   Share Tool funnels, public invite pages, report tracking, email campaign extras,
   cart + checkout and the Become a Member flow. Demo only: nothing is sent, charged
   or stored anywhere but this browser. */
(function(){
  'use strict';
  var KEY = 'lx-v1';
  var mem = null;
  function load(){
    if (mem) return mem;
    var d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch(_) {}
    mem = d && typeof d === 'object' ? d : {};
    mem.shares = mem.shares || []; mem.cart = mem.cart || []; mem.carts = mem.carts || {};
    mem.orders = mem.orders || []; mem.bd = mem.bd || {};
    return mem;
  }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch(_) {} }
  function authed(){ try { return sessionStorage.getItem('ln-auth') === '1'; } catch(_) { return !!window.__lnAuth; } }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function rid(n){
    var a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789', out = '', b;
    try { b = crypto.getRandomValues(new Uint8Array(n)); } catch(_) { b = []; for (var i=0;i<n;i++) b.push(Math.floor(Math.random()*256)); }
    for (var j=0;j<n;j++) out += a[b[j] % a.length];
    return out;
  }
  function money(n){ return '$' + (Math.round(n*100)/100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function today(){ var d = new Date(); return ('0'+(d.getMonth()+1)).slice(-2) + '/' + ('0'+d.getDate()).slice(-2) + '/' + String(d.getFullYear()).slice(-2); }
  function toast(msg){
    var old = document.querySelector('.lr-toast'); if (old) old.remove();
    var d = document.createElement('div'); d.className = 'lr-toast'; d.textContent = msg;
    document.body.appendChild(d); setTimeout(function(){ d.remove(); }, 2400);
  }
  function el(html){ var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
  var ICON = {
    check:'<svg viewBox="0 0 16 16" fill="currentColor"><path d="M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0z"/></svg>',
    cart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3.5h2.6l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 7.5H6"/></svg>',
    back:'<svg viewBox="0 0 16 16" fill="currentColor"><path fill-rule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z"/></svg>',
    resend:'<svg viewBox="0 0 16 16" fill="currentColor"><path d="M15.964.686a.5.5 0 0 0-.65-.65L.767 5.855H.766l-.452.18a.5.5 0 0 0-.082.887l.41.26.001.002 4.995 3.178 3.178 4.995.002.002.26.41a.5.5 0 0 0 .886-.083l6-15Z"/></svg>',
    play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    funnel:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 4h18l-7 8v6l-4 2v-8z"/></svg>',
    info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    quote:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 7h4v4H8.5c0 2 1 3 2.5 3.5V17c-3-.5-5-2.8-5-6.5V7zm8 0h4v4h-2.5c0 2 1 3 2.5 3.5V17c-3-.5-5-2.8-5-6.5V7z"/></svg>',
    bag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    lock:'<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 1a3 3 0 0 0-3 3v3H4a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1h-1V4a3 3 0 0 0-3-3zm2 6H6V4a2 2 0 1 1 4 0v3z"/></svg>',
    sms:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 5h16v11H8l-4 3z"/><path d="M8 10h8M8 13h5"/></svg>'
  };

  /* ---------- content catalog (fake sample content) ---------- */
  var CATS = [
    {k:'live', name:'Live Broadcast', cls:'lx-t-live', ico:'play'},
    {k:'bfun', name:'Business Funnels', cls:'lx-t-bfun', ico:'funnel'},
    {k:'pfun', name:'Product Funnels', cls:'lx-t-pfun', ico:'funnel'},
    {k:'binfo', name:'Business Info', cls:'lx-t-binfo', ico:'info'},
    {k:'pinfo', name:'Product Info', cls:'lx-t-pinfo', ico:'info'},
    {k:'test', name:'Testimonials', cls:'lx-t-test', ico:'quote'}
  ];
  var ITEMS = [
    {id:521, c:'live', t:'Leadership Live — Weekly Broadcast'},
    {id:522, c:'live', t:'Opportunity Call Replay'},
    {id:501, c:'bfun', t:'Business Introduction'},
    {id:502, c:'bfun', t:'Business Overview'},
    {id:511, c:'pfun', t:'Energy'},
    {id:512, c:'pfun', t:'Heart'},
    {id:513, c:'pfun', t:'Immune'},
    {id:514, c:'pfun', t:"L'amara"},
    {id:515, c:'pfun', t:'Microbiome'},
    {id:516, c:'pfun', t:'ProArgi-9+'},
    {id:517, c:'pfun', t:'Sexual Health'},
    {id:518, c:'pfun', t:'Sports Performance'},
    {id:531, c:'binfo', t:'Compensation Plan Overview'},
    {id:532, c:'binfo', t:'Getting Started Guide'},
    {id:541, c:'pinfo', t:'Product Catalog'},
    {id:542, c:'pinfo', t:'Elite Health Challenge Kit'},
    {id:551, c:'test', t:'Customer Stories'},
    {id:552, c:'test', t:'Member Success Stories'}
  ];
  function item(id){ for (var i=0;i<ITEMS.length;i++) if (ITEMS[i].id === +id) return ITEMS[i]; return null; }
  function cat(k){ for (var i=0;i<CATS.length;i++) if (CATS[i].k === k) return CATS[i]; return CATS[0]; }
  function cardHtml(it, opts){
    var c = cat(it.c); opts = opts || {};
    return '<button type="button" class="lx-card' + (opts.sel ? ' sel' : '') + '" data-lx-item="' + it.id + '"' + (opts.open ? ' data-lx-open="' + it.id + '"' : '') + '>' +
      '<div class="lx-thumb ' + c.cls + '">' + ICON[c.ico] + '<span class="lx-kind">' + esc(c.name) + '</span></div>' +
      (opts.pick ? '<span class="lx-check">' + ICON.check + '</span>' : '') +
      '<h4>' + esc(it.t) + '</h4></button>';
  }

  /* ---------- store catalog (fake prices) ---------- */
  var PRICES = {"Heart Health":89.95,"Women's Health":79.95,"Beauty Essentials":49.95,"Biome Actives":59.95,"Biome DTX":54.95,"Biome Shake":64.95,"Core Nutrition 150":119.95,"Core Nutrition 200":159.95,"Energy 120":44.95,"Heart Health 140":69.95,"Immune 115":39.95,"Immune 200":54.95};
  var PRODUCTS = [];
  function product(pid){ for (var i=0;i<PRODUCTS.length;i++) if (PRODUCTS[i].pid === +pid) return PRODUCTS[i]; return null; }

  /* ---------- people ---------- */
  function distName(){ var s = document.querySelector('.drawer-user span'); return (s && s.textContent.trim()) || 'William Sharp'; }
  function distPhoto(){ var i = document.querySelector('.drawer-user img') || document.querySelector('.header-avatar'); return i ? i.getAttribute('src') : ''; }
  function logoSrc(){ var i = document.querySelector('.login-logo img'); return i ? i.getAttribute('src') : ''; }

  /* ---------- shares ---------- */
  var STAGES = ['Sent', 'Opened invite', 'Opened funnel', 'Became member / visited store'];
  var STAGE_W = [0, 33, 66, 100];
  function share(h){ var s = load().shares; for (var i=0;i<s.length;i++) if (s[i].hash === h) return s[i]; return null; }
  function demoShare(h){ return {hash:h, demo:true, name:'Guest', items:[501, 512, 515], message:'', video:''}; }
  function advance(h, stage){
    var s = share(h); if (!s) return;
    if ((s.stage || 0) < stage){ s.stage = stage; }
    s.views = (s.views || 0) + 1; save();
  }
  function ytId(url){
    url = String(url || '').trim(); if (!url) return '';
    var m = url.match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})(?:[?&#].*)?$/);
    return m ? m[1] : '';
  }

  /* ---------- routing ---------- */
  var cur = {view:null, url:null, p:{}};
  var LX_VIEWS = ['x-invite','x-funnel','x-gstore','x-bd','x-cart','x-pay','x-thanks'];
  var BD_STEPS = ['newmember','activationpacks','autoshippacks','summary','payment','success'];
  var BD_LABEL = ['Your Info','Activation Pack','Autoship','Summary','Payment','Done'];
  function match(path){
    var m, H = '([A-Za-z0-9]{4,40})';
    path = path.replace(/\/+$/, '') || '/';
    var R = [
      [new RegExp('^/invitation/hash/' + H + '$','i'), function(m){ return ['x-invite', {h:m[1]}]; }],
      [new RegExp('^/invitation/store/' + H + '$','i'), function(m){ return ['x-gstore', {h:m[1]}]; }],
      [new RegExp('^/allproduct/inviteproduct/view/(\\d+)/' + H + '$','i'), function(m){ return ['x-funnel', {pid:m[1], h:m[2]}]; }],
      [new RegExp('^/becomedistributor/' + H + '/(' + BD_STEPS.join('|') + ')$','i'), function(m){ return ['x-bd', {h:m[1], step:m[2].toLowerCase()}]; }],
      [/^\/cart$/i, function(){ return ['x-cart', {}]; }],
      [new RegExp('^/cart/' + H + '$','i'), function(m){ return ['x-cart', {h:m[1]}]; }],
      [new RegExp('^/cart/' + H + '/payment$','i'), function(m){ return ['x-pay', {h:m[1]}]; }],
      [new RegExp('^/cart/' + H + '/thankyou/([A-Za-z0-9-]{4,40})$','i'), function(m){ return ['x-thanks', {h:m[1], order:m[2]}]; }]
    ];
    for (var i=0;i<R.length;i++){ m = path.match(R[i][0]); if (m){ var r = R[i][1](m); cur = {view:r[0], url:location.pathname + location.search, p:r[1]}; return r[0]; } }
    return null;
  }
  function urlFor(v, p){
    switch(v){
      case 'x-invite': return '/invitation/hash/' + p.h + '?lang=en-US';
      case 'x-gstore': return '/invitation/store/' + p.h + '?lang=en-US';
      case 'x-funnel': return '/allproduct/inviteproduct/view/' + p.pid + '/' + p.h + '?lang=en-US';
      case 'x-bd': return '/becomedistributor/' + p.h + '/' + p.step + '?lang=en-US';
      case 'x-cart': return p.h ? '/cart/' + p.h + '?lang=en-US' : '/cart?lang=en-US';
      case 'x-pay': return '/cart/' + p.h + '/payment?lang=en-US';
      case 'x-thanks': return '/cart/' + p.h + '/thankyou/' + p.order + '?lang=en-US';
    }
    return null;
  }
  function nav(v, p){ cur = {view:v, url:urlFor(v, p || {}), p:p || {}}; if (window.LN) window.LN.go(v); }
  function cartCtx(h){ return h ? (load().carts[h] || null) : null; }
  function isPublic(v){
    if (['x-invite','x-funnel','x-gstore','x-bd'].indexOf(v) > -1) return true;
    if (['x-cart','x-pay','x-thanks'].indexOf(v) > -1){
      var c = cartCtx(cur.p && cur.p.h);
      return !authed() || !!(c && c.guest);
    }
    return false;
  }

  /* ---------- shell for public pages ---------- */
  function bar(opts){
    opts = opts || {};
    var n = cartCount();
    return '<div class="lx-bar">' + (opts.back ? '<button type="button" class="lx-bar-btn" data-lx-back="' + esc(opts.back) + '">' + ICON.back + 'Back</button>' : '') +
      '<img class="lx-logo" src="' + esc(logoSrc()) + '" alt="LEGACY network"><span class="lx-grow"></span>' +
      (opts.cart ? '<button type="button" class="lx-cart-ico" data-lx-cart aria-label="Cart">' + ICON.cart + '<b class="' + (n ? '' : 'zero') + '">' + n + '</b></button>' : '') + '</div>';
  }
  function view(id){ return document.getElementById('view-' + id); }

  /* ---------- cart model ---------- */
  function cartCount(){ var c = load().cart, n = 0; for (var i=0;i<c.length;i++) n += c[i].qty; return n; }
  function addToCart(pid){
    var c = load().cart;
    for (var i=0;i<c.length;i++) if (c[i].pid === pid){ c[i].qty++; save(); syncCartIcons(); return; }
    c.push({pid:pid, qty:1}); save(); syncCartIcons();
  }
  function totals(lines){
    var sub = 0; lines.forEach(function(l){ sub += l.price * l.qty; });
    var ship = sub === 0 ? 0 : (sub >= 150 ? 0 : 9.95);
    var tax = Math.round(sub * 0.0725 * 100) / 100;
    return {sub:sub, ship:ship, tax:tax, total:sub + ship + tax};
  }
  function cartLines(){
    return load().cart.map(function(l){ var p = product(l.pid); return p ? {pid:p.pid, name:p.name, sub:p.sub, price:p.price, qty:l.qty} : null; }).filter(Boolean);
  }
  function syncCartIcons(){
    var n = cartCount();
    document.querySelectorAll('[data-lx-cart] b').forEach(function(b){ b.textContent = n; b.classList.toggle('zero', !n); });
  }
  function sumHtml(t, extra){
    return '<div class="lx-sum"><div><span>Subtotal</span><span>' + money(t.sub) + '</span></div><div><span>Shipping</span><span>' + (t.ship ? money(t.ship) : 'Free') + '</span></div>' +
      '<div><span>Estimated tax</span><span>' + money(t.tax) + '</span></div><div class="lx-tot"><span>Total</span><span>' + money(t.total) + '</span></div>' + (extra || '') + '</div>';
  }

  /* ---------- renderers ---------- */
  function rInvite(p){
    var s = share(p.h) || demoShare(p.h);
    if (!s.demo) advance(p.h, 1);
    var v = view('x-invite'), vid = ytId(s.video);
    v.innerHTML = '<div class="lx-pub">' + bar({cart:false}) + '<div class="lx-wrap">' +
      '<div class="lx-hero"><img alt="" src="' + esc(distPhoto()) + '"><div><h1>' + esc(distName()) + ' invited you</h1><p>' + (s.demo ? 'to take a look at Legacy Network' : 'Hi ' + esc(s.name) + ', here is what I wanted to share with you') + '</p></div></div>' +
      '<div id="lx-vid"></div><div id="lx-msg"></div>' +
      '<div class="lx-sec-h">Shared with you</div><div class="lx-cards">' + s.items.map(function(id){ var it = item(id); return it ? cardHtml(it, {open:true}) : ''; }).join('') + '</div>' +
      '<div class="lx-ctas"><button type="button" class="lx-btn" data-lx-bd="' + esc(p.h) + '">Become a Member</button><button type="button" class="lx-btn ghost" data-lx-gstore="' + esc(p.h) + '">' + ICON.bag.replace('<svg','<svg width="18" height="18"') + 'Visit Store</button></div>' +
      '<div class="lx-foot">Legacy Network · Shared by ' + esc(distName()) + '</div></div></div>';
    if (vid){
      var box = document.createElement('div'); box.className = 'lx-video';
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + vid + '?rel=0';
      f.title = 'Personal video'; f.setAttribute('allow', 'accelerometer; encrypted-media; gyroscope; picture-in-picture'); f.setAttribute('allowfullscreen', '');
      f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      box.appendChild(f); v.querySelector('#lx-vid').appendChild(box);
    }
    if (s.message){ var m = document.createElement('div'); m.className = 'lx-msg'; m.textContent = s.message; v.querySelector('#lx-msg').appendChild(m); }
  }
  function funnelDoc(it){
    var c = cat(it.c), t = esc(it.t);
    var grad = {live:'#c0392b,#e67e22', bfun:'#1f4f99,#3171CC', pfun:'#1b8a6b,#3fbf8f', binfo:'#2c3038,#5a6270', pinfo:'#6a3fb5,#9b6cdf', test:'#b5487a,#e27aa8'}[it.c];
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>' +
      'body{margin:0;font-family:-apple-system,"Open Sans",Helvetica,Arial,sans-serif;color:#212529;background:#fff}' +
      '.h{background:linear-gradient(135deg,' + grad + ');color:#fff;padding:64px 22px 56px;text-align:center}' +
      '.h small{letter-spacing:.12em;text-transform:uppercase;font-size:11px;font-weight:700;opacity:.85}.h h1{font-size:34px;margin:10px 0 8px}.h p{max-width:520px;margin:0 auto;opacity:.92;line-height:1.5}' +
      '.s{max-width:720px;margin:0 auto;padding:34px 22px}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px}' +
      '.b{background:#f4f5f7;border-radius:10px;padding:18px;min-height:90px}.b b{display:block;margin-bottom:6px}.b span{font-size:13px;color:#6c757d}' +
      '.ph{border:2px dashed #ced4da;border-radius:10px;padding:26px;text-align:center;color:#8a8d91;font-size:13px;margin-top:18px}</style></head><body>' +
      '<div class="h"><small>' + esc(c.name) + '</small><h1>' + t + '</h1><p>A short guided presentation about ' + t + '. This is a placeholder page standing in for the live funnel.</p></div>' +
      '<div class="s"><div class="g"><div class="b"><b>Step 1</b><span>Watch the overview</span></div><div class="b"><b>Step 2</b><span>See how it works</span></div><div class="b"><b>Step 3</b><span>Take the next step</span></div></div>' +
      '<div class="ph">Funnel content placeholder — demo replica</div></div></body></html>';
  }
  function rFunnel(p){
    var it = item(p.pid) || ITEMS[2];
    if (share(p.h)) advance(p.h, 2);
    var v = view('x-funnel');
    v.innerHTML = '<div class="lx-pub">' + bar({back:'invite'}) + '</div>';
    var f = document.createElement('iframe'); f.className = 'lx-funnel'; f.title = it.t;
    f.setAttribute('sandbox', ''); f.srcdoc = funnelDoc(it);
    v.querySelector('.lx-pub').appendChild(f);
  }
  function storeCards(guest){
    return PRODUCTS.map(function(p){
      return '<div class="prod-card">' + (p.primary ? '<span class="badge-pri">Primary</span>' : '') + '<h3>' + esc(p.name) + '</h3><p>' + esc(p.sub) + '</p>' +
        '<div class="lx-price">' + money(p.price) + '</div><button type="button" class="lx-btn sm lx-add" data-lx-add="' + p.pid + '">Add to Cart</button></div>';
    }).join('');
  }
  function rGStore(p){
    if (share(p.h)) advance(p.h, 3);
    var v = view('x-gstore');
    v.innerHTML = '<div class="lx-pub">' + bar({back:'invite', cart:true}) + '<div class="lx-wrap" style="max-width:1200px">' +
      '<div class="store-banner"><div class="promo">Choose individual products or packages below to start shopping! EXCITING!</div></div>' +
      '<div class="prod-grid" style="margin-top:16px">' + storeCards(true) + '</div><div class="lx-foot">Shopping as a guest of ' + esc(distName()) + '</div></div></div>';
  }
  function rCart(p){
    var v = view('x-cart'), lines = cartLines(), t = totals(lines);
    var pub = isPublic('x-cart'), ctx = cartCtx(p.h);
    var body = '<div class="lx-pagehead"><h1>Shopping Cart</h1></div>' + (lines.length ?
      '<div class="lx-cart-grid"><div class="lx-panel">' + lines.map(function(l){
        return '<div class="lx-line"><div class="lx-li-thumb"></div><div class="lx-li-main"><b>' + esc(l.name) + '</b><span>' + esc(l.sub) + ' · ' + money(l.price) + '</span><br><button type="button" class="lx-rm" data-lx-rm="' + l.pid + '">Remove</button></div>' +
          '<div class="lx-qty"><button type="button" data-lx-qty="' + l.pid + '" data-d="-1" aria-label="Decrease">−</button><span>' + l.qty + '</span><button type="button" data-lx-qty="' + l.pid + '" data-d="1" aria-label="Increase">+</button></div>' +
          '<div class="lx-li-amt">' + money(l.price * l.qty) + '</div></div>';
      }).join('') + '</div><div class="lx-panel"><h3>Order Summary</h3>' + sumHtml(t, '<button type="button" class="lx-btn" data-lx-checkout>Checkout</button>') + '</div></div>'
      : '<div class="lx-panel lx-empty">' + ICON.cart + 'Your cart is empty.<br><br><button type="button" class="lx-btn sm" data-lx-shop>Continue Shopping</button></div>');
    v.innerHTML = pub ? '<div class="lx-pub">' + bar({back: ctx && ctx.from ? 'gstore' : '', cart:true}) + '<div class="lx-wrap">' + body + '</div></div>' : '<div class="lx-inapp">' + body + '</div>';
  }
  function payForm(kind, summaryHtml){
    function f(id, label, ph, cls, type, ac){ return '<div class="lx-fld ' + (cls || '') + '"><label for="lx-' + id + '">' + label + '</label><input id="lx-' + id + '" ' + (type ? 'inputmode="' + type + '" ' : '') + 'autocomplete="' + (ac || 'off') + '" placeholder="' + ph + '"><div class="lx-err">Required</div></div>'; }
    return '<div class="lx-cart-grid"><div><div class="lx-panel"><h3>Shipping Address</h3><div class="lx-form-grid">' +
      f('fn','First Name','First Name','','','off') + f('ln','Last Name','Last Name','','','off') + f('addr','Address','Street address','full') + f('city','City','City') +
      '<div class="lx-fld"><label for="lx-st">State</label><select id="lx-st"><option value="">Select</option>' + ['AZ','CA','CO','FL','ID','NV','NY','TX','UT','WA'].map(function(s){ return '<option>' + s + '</option>'; }).join('') + '</select><div class="lx-err">Required</div></div>' +
      f('zip','ZIP Code','ZIP','', 'numeric') + f('ph','Phone','000 000 0000','', 'tel') + f('em','Email','Email address','', 'email') + '</div></div>' +
      '<div class="lx-panel" style="margin-top:18px"><h3>Payment Information</h3><div class="lx-card-box"><div class="lx-cc-h"><span>Credit or debit card</span><span class="lx-lock">' + ICON.lock + 'Secure card entry</span></div>' +
      f('cn','Name on Card','Name on card','', '', 'off') + f('cc','Card Number','0000 0000 0000 0000','', 'numeric', 'off') +
      '<div class="lx-cc-row">' + f('exp','Expiration','MM/YY','', 'numeric', 'off') + f('cvv','CVV','123','', 'numeric', 'off') + '</div></div>' +
      '<p class="lx-note">Demo replica — no card is charged and nothing you type here is saved. <button type="button" class="lx-link" data-lx-sample>Use sample info</button></p>' +
      '<label class="lx-cb"><input type="checkbox" id="lx-auto"' + (kind === 'bd-auto' ? ' checked' : '') + '><span><b>Autoship</b> — repeat this order every month. You can change or cancel it anytime in Settings.</span></label></div></div>' +
      '<div class="lx-panel"><h3>Order Summary</h3>' + summaryHtml + '</div></div>';
  }
  function luhn(n){ var s = 0, alt = false; for (var i = n.length - 1; i >= 0; i--){ var d = +n[i]; if (alt){ d *= 2; if (d > 9) d -= 9; } s += d; alt = !alt; } return s % 10 === 0; }
  function validatePay(root){
    var ok = true;
    function mark(id, bad, msg){ var w = root.querySelector('#lx-' + id).closest('.lx-fld'); w.classList.toggle('err', !!bad); if (msg) w.querySelector('.lx-err').textContent = msg; if (bad) ok = false; }
    ['fn','ln','addr','city','st','cn'].forEach(function(id){ mark(id, !root.querySelector('#lx-' + id).value.trim(), 'Required'); });
    var zip = root.querySelector('#lx-zip').value.trim(); mark('zip', !/^\d{5}(-\d{4})?$/.test(zip), 'Enter a 5-digit ZIP');
    var ph = root.querySelector('#lx-ph').value.replace(/\D/g, ''); mark('ph', ph.length < 10, 'Enter a 10-digit phone');
    var em = root.querySelector('#lx-em').value.trim(); mark('em', !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em), 'Enter a valid email');
    var cc = root.querySelector('#lx-cc').value.replace(/\D/g, ''); mark('cc', cc.length < 13 || cc.length > 19 || !luhn(cc), 'Enter a valid card number');
    var ex = root.querySelector('#lx-exp').value.match(/^(\d{2})\s*\/\s*(\d{2})$/), exBad = true;
    if (ex){ var mo = +ex[1], yr = 2000 + +ex[2], now = new Date(); exBad = mo < 1 || mo > 12 || yr < now.getFullYear() || (yr === now.getFullYear() && mo < now.getMonth() + 1); }
    mark('exp', exBad, 'Enter a future MM/YY');
    mark('cvv', !/^\d{3,4}$/.test(root.querySelector('#lx-cvv').value.trim()), '3 or 4 digits');
    if (!ok){ var first = root.querySelector('.lx-fld.err input, .lx-fld.err select'); if (first) first.focus(); }
    return ok;
  }
  function wipeCard(root){ ['cn','cc','exp','cvv'].forEach(function(id){ var i = root.querySelector('#lx-' + id); if (i) i.value = ''; }); }
  function fillSample(root){
    var d = {fn:'Jordan', ln:'Sample', addr:'123 Sample Street', city:'Lehi', st:'UT', zip:'84043', ph:'555 010 0199', em:'jordan.sample@example.com', cn:'Jordan Sample', cc:'4111 1111 1111 1111', exp:'12/29', cvv:'123'};
    for (var k in d){ var i = root.querySelector('#lx-' + k); if (i){ i.value = d[k]; i.closest('.lx-fld').classList.remove('err'); } }
  }
  function orderNo(){ return 'LN' + String(Math.floor(100000 + Math.random() * 900000)); }
  function rPay(p){
    var v = view('x-pay'), lines = cartLines(), t = totals(lines), pub = isPublic('x-pay');
    if (!lines.length){ nav('x-cart', p.h && cartCtx(p.h) && cartCtx(p.h).guest ? {h:p.h} : {}); return; }
    var items = lines.map(function(l){ return '<div><span>' + esc(l.name) + ' × ' + l.qty + '</span><span>' + money(l.price * l.qty) + '</span></div>'; }).join('');
    var body = '<div class="lx-pagehead"><button class="btn-back" type="button" data-lx-tocart>' + ICON.back.replace('<svg','<svg style="transform:none"') + ' Cart</button><h1>Checkout</h1></div>' +
      payForm('cart', '<div class="lx-sum">' + items + '</div>' + sumHtml(t, '<button type="button" class="lx-btn" data-lx-place="cart">Place Order</button>'));
    v.innerHTML = pub ? '<div class="lx-pub">' + bar({cart:true}) + '<div class="lx-wrap">' + body + '</div></div>' : '<div class="lx-inapp">' + body + '</div>';
  }
  function rThanks(p){
    var v = view('x-thanks'), o = null, all = load().orders;
    for (var i=0;i<all.length;i++) if (all[i].no === p.order) o = all[i];
    var pub = isPublic('x-thanks');
    var body = '<div class="lx-panel lx-thanks"><div class="lx-okico">' + ICON.check + '</div><h1>Thank you for your order!</h1><p>Your order has been placed.</p>' +
      '<div class="lx-ordno">Order #' + esc(p.order) + '</div>' +
      (o ? '<p style="margin-top:10px">Total charged: <b>' + money(o.total) + '</b>' + (o.autoship ? ' · Autoship is on' : '') + '</p><p class="lx-note">Demo replica — no card was charged.</p>' : '<p class="lx-note">Demo replica — no card was charged.</p>') +
      '<div class="lx-ctas" style="justify-content:center;max-width:420px;margin:24px auto 0"><button type="button" class="lx-btn" data-lx-shop>Continue Shopping</button></div></div>';
    v.innerHTML = pub ? '<div class="lx-pub">' + bar({cart:true}) + '<div class="lx-wrap">' + body + '</div></div>' : '<div class="lx-inapp">' + body + '</div>';
  }

  /* ---------- Become a Member ---------- */
  var ACT_PACKS = [
    {id:'starter', name:'Starter Pack', price:49.95, d:'Distributor kit, back office access and training to get started.'},
    {id:'essentials', name:'Essentials Pack', price:299.95, d:'Starter kit plus a selection of core products to share and use.', tag:'Popular'},
    {id:'ehc', name:'Elite Health Challenge Pack', price:399.95, d:'Starter kit plus the complete Elite Health Challenge kit.', tag:'Best value'}
  ];
  var AUTO_PACKS = [
    {id:'ehc-auto', name:'Elite Health Monthly', price:129.95, d:'Monthly microbiome and nutrition products. Ships every month.'},
    {id:'core-auto', name:'Core Nutrition Monthly', price:89.95, d:'Core nutrition essentials. Ships every month.'},
    {id:'none', name:'No autoship for now', price:0, d:'You can add an autoship later from Settings.'}
  ];
  function bdState(h){ var b = load().bd; b[h] = b[h] || {}; return b[h]; }
  function pack(list, id){ for (var i=0;i<list.length;i++) if (list[i].id === id) return list[i]; return null; }
  function bdLines(st){
    var a = pack(ACT_PACKS, st.act), au = pack(AUTO_PACKS, st.auto), lines = [];
    if (a) lines.push({name:a.name, price:a.price, qty:1});
    if (au && au.price) lines.push({name:au.name + ' (first month)', price:au.price, qty:1});
    return lines;
  }
  function rBd(p){
    var v = view('x-bd'), h = p.h, st = bdState(h), step = p.step, idx = BD_STEPS.indexOf(step);
    var guard = function(need, to){ if (!need){ nav('x-bd', {h:h, step:to}); return true; } return false; };
    if (idx >= 1 && guard(st.info, 'newmember')) return;
    if (idx >= 2 && guard(st.act, 'activationpacks')) return;
    if (idx >= 3 && guard(st.auto, 'autoshippacks')) return;
    if (idx === 5 && guard(st.done, 'summary')) return;
    var steps = '<div class="lx-steps">' + BD_LABEL.map(function(l, i){ return '<div class="' + (i < idx ? 'done' : i === idx ? 'on' : '') + '">' + l + '</div>'; }).join('') + '</div>';
    var body = '', back = idx > 0 && idx < 5 ? BD_STEPS[idx - 1] : '';
    if (step === 'newmember'){
      var i = st.info || {};
      body = '<div class="lx-pagehead"><h1>Become a Member</h1></div><div class="lx-panel"><p style="font-size:13px;color:#555;margin:0 0 14px">You were invited by <b>' + esc(distName()) + '</b>. Tell us about yourself to start your Legacy Network membership.</p><div class="lx-form-grid">' +
        ['fn|First Name','ln|Last Name','em|Email|email','ph|Phone|tel'].map(function(x){ x = x.split('|'); return '<div class="lx-fld"><label for="lx-b' + x[0] + '">' + x[1] + '</label><input id="lx-b' + x[0] + '"' + (x[2] ? ' inputmode="' + x[2] + '"' : '') + ' placeholder="' + x[1] + '" value="' + esc(i[x[0]] || '') + '"><div class="lx-err">Required</div></div>'; }).join('') +
        '</div><div class="lx-navrow"><span></span><button type="button" class="lx-btn" data-lx-bdnext="info">Continue</button></div></div>';
    } else if (step === 'activationpacks' || step === 'autoshippacks'){
      var list = step === 'activationpacks' ? ACT_PACKS : AUTO_PACKS, keyf = step === 'activationpacks' ? 'act' : 'auto';
      body = '<div class="lx-pagehead"><h1>' + (keyf === 'act' ? 'Choose an Activation Pack' : 'Choose an Autoship Pack') + '</h1></div><div class="lx-packs">' + list.map(function(k){
        return '<button type="button" class="lx-pack' + (st[keyf] === k.id ? ' sel' : '') + '" data-lx-pack="' + keyf + ':' + k.id + '"><span class="lx-radio"></span>' + (k.tag ? '<span class="lx-tag">' + k.tag + '</span>' : '') +
          '<h4>' + esc(k.name) + '</h4><div class="lx-pp">' + (k.price ? money(k.price) + (keyf === 'auto' ? '<small style="font-size:12px;color:#8a8d91">/mo</small>' : '') : '—') + '</div><p>' + esc(k.d) + '</p></button>';
      }).join('') + '</div><div class="lx-navrow"><button type="button" class="lx-btn ghost" data-lx-bdgo="' + back + '">Back</button><button type="button" class="lx-btn" data-lx-bdnext="' + keyf + '"' + (st[keyf] ? '' : ' disabled') + '>Continue</button></div>';
    } else if (step === 'summary'){
      var t = totals(bdLines(st)), info = st.info || {};
      body = '<div class="lx-pagehead"><h1>Summary</h1></div><div class="lx-cart-grid"><div class="lx-panel"><h3>Member</h3><p style="font-size:14px;margin:0 0 4px"><b>' + esc(info.fn + ' ' + info.ln) + '</b></p><p style="font-size:13px;color:#6c757d;margin:0">' + esc(info.em) + ' · ' + esc(info.ph) + '</p>' +
        '<h3 style="margin-top:18px">Enrollment</h3><div class="lx-sum">' + bdLines(st).map(function(l){ return '<div><span>' + esc(l.name) + '</span><span>' + money(l.price) + '</span></div>'; }).join('') + '</div>' +
        '<p class="lx-note">Sponsor: ' + esc(distName()) + '</p></div><div class="lx-panel"><h3>Order Summary</h3>' + sumHtml(t, '<button type="button" class="lx-btn" data-lx-bdgo="payment">Continue to Payment</button><button type="button" class="lx-btn ghost" style="margin-top:10px" data-lx-bdgo="autoshippacks">Back</button>') + '</div></div>';
    } else if (step === 'payment'){
      var tt = totals(bdLines(st));
      body = '<div class="lx-pagehead"><h1>Payment</h1></div>' + payForm(st.auto && st.auto !== 'none' ? 'bd-auto' : 'bd', '<div class="lx-sum">' + bdLines(st).map(function(l){ return '<div><span>' + esc(l.name) + '</span><span>' + money(l.price) + '</span></div>'; }).join('') + '</div>' +
        sumHtml(tt, '<button type="button" class="lx-btn" data-lx-place="bd">Complete Enrollment</button><button type="button" class="lx-btn ghost" style="margin-top:10px" data-lx-bdgo="summary">Back</button>'));
    } else if (step === 'success'){
      body = '<div class="lx-panel lx-thanks"><div class="lx-okico">' + ICON.check + '</div><h1>You are now a distributor!</h1><p>Welcome to Legacy Network, ' + esc((st.info || {}).fn || '') + '.</p>' +
        '<div class="lx-ordno">Member ID ' + esc(st.memberId || '') + '</div><p style="margin-top:10px">Order #' + esc(st.order || '') + '</p><p class="lx-note">Demo replica — no account was created and no card was charged.</p>' +
        '<div class="lx-ctas" style="justify-content:center;max-width:420px;margin:24px auto 0"><button type="button" class="lx-btn" data-lx-login>Go to Login</button></div></div>';
    }
    v.innerHTML = '<div class="lx-pub">' + bar({back: idx === 0 ? 'invite' : ''}) + '<div class="lx-wrap">' + (idx < 5 ? steps : '') + body + '</div></div>';
  }

  /* ---------- Share Tool ---------- */
  var pick = {method:'sms', sel:[], tab:'bfun'};
  function rShareTool(){
    var v = view('sendinvite'); if (!v || v.getAttribute('data-lx')) return;
    v.setAttribute('data-lx', '1');
    v.innerHTML = '<div class="lr-form-page lx-share-page"><div class="lr-form-head"><h2>Share</h2></div><form id="lr-share-form" onsubmit="return false">' +
      '<div class="lr-field"><label>Send To Contact By</label><div class="lx-plats">' + DM.map(function(p, i){ return '<button type="button" class="lx-plat' + (i ? '' : ' on') + '" data-lx-method="' + p.k + '"><span class="lx-dot" style="background:' + p.c + '"></span>' + p.n + '</button>'; }).join('') + '</div></div>' +
      '<div class="lr-field"><label>Also Post To <span style="font-weight:400;color:#8a8d91">(optional)</span></label><div class="lx-plats">' + SOC.map(function(p){ return '<button type="button" class="lx-plat" data-lx-soc="' + p.k + '"><span class="lx-dot" style="background:' + p.c + '"></span>' + p.n + '</button>'; }).join('') + '</div></div>' +
      '<div class="lr-field"><label for="lx-sname">Contact\'s Name</label><input id="lx-sname" placeholder="Name" autocomplete="off"></div>' +
      '<div class="lr-field" id="lr-ph"><label for="lx-scontact">Phone</label><input id="lx-scontact" placeholder="000 000 0000" inputmode="tel" autocomplete="off"></div>' +
      '<div class="lr-field"><label for="lx-smsg">Personal Message <span style="font-weight:400;color:#8a8d91">(optional)</span></label><textarea id="lx-smsg" placeholder="Write a short note"></textarea></div>' +
      '<div class="lr-field"><label for="lx-svid">Personal Video <span style="font-weight:400;color:#8a8d91">(optional YouTube link)</span></label><input id="lx-svid" placeholder="https://youtu.be/…" autocomplete="off" inputmode="url"></div>' +
      '<div class="lx-chosen" id="lx-chosen"></div>' +
      '<div class="lx-share-actions"><button class="lr-gray-btn" type="button" id="lx-addbtn" data-lx-pick>Add information/products to share</button></div>' +
      '</form></div>';
    var sheet = el('<div class="lx-sheet" id="lx-sheet" role="dialog" aria-modal="true" aria-label="Add to share"><div class="lx-sheet-h"><button type="button" data-lx-sheetclose aria-label="Close">×</button><h3>Add to Share</h3><span style="width:36px"></span></div><div class="lx-tabs" id="lx-tabs"></div><div class="lx-sheet-b"><div class="lx-cards" id="lx-pickgrid"></div></div><div class="lx-sheet-f"><button type="button" class="lx-btn" data-lx-sheetclose id="lx-done">Done</button></div></div>');
    document.body.appendChild(sheet);
    var ok = el('<div class="modal-scrim" id="lx-sent"><div class="modal-card lx-ok"><button class="x" data-close="lx-sent" aria-label="Close">×</button><div class="lx-okico">' + ICON.check + '</div><h2>Invitation Sent!</h2><p id="lx-sent-p"></p><div class="lx-linkbox"><code id="lx-sent-link"></code><button type="button" class="lx-btn sm" data-lx-copy>Copy</button></div><div class="lx-row"><button type="button" class="lx-btn sm ghost" data-lx-preview>Preview Invite</button><button type="button" class="lx-btn sm" data-lx-toreports>View Reports</button></div></div></div>');
    document.body.appendChild(ok);
    document.body.appendChild(el('<div class="lx-sheet" id="lx-pv" role="dialog" aria-modal="true" aria-label="Preview and schedule"><div class="lx-sheet-h"><button type="button" data-lx-pvclose aria-label="Close">×</button><h3>Preview &amp; Schedule</h3><span style="width:36px"></span></div><div class="lx-tabs" id="lx-pvtabs"></div><div class="lx-sheet-b"><div class="lx-pv-grid"><div id="lx-phone"></div><div class="lx-pv-side"><div class="lx-fld"><label for="lx-cap">Message for this platform</label><textarea id="lx-cap" rows="6"></textarea><p class="lx-note">Edit freely. Each platform keeps its own version.</p></div><div class="lx-fld"><label>When</label><div class="lx-seg" style="max-width:100%"><button type="button" class="on" data-lx-when="now">Send now</button><button type="button" data-lx-when="later">Schedule</button></div></div><div class="lx-cc-row" id="lx-whenrow" style="display:none"><div class="lx-fld"><label for="lx-wdate">Date</label><input type="date" id="lx-wdate"></div><div class="lx-fld"><label for="lx-wtime">Time</label><select id="lx-wtime"></select></div></div></div></div></div><div class="lx-sheet-f"><button type="button" class="lx-btn" id="lx-confirm" data-lx-confirm>Send</button></div></div>'));
    var ts = document.getElementById('lx-wtime');
    for (var mi = 0; mi < 24 * 60; mi += 15){ var hh = Math.floor(mi / 60), mm = mi % 60; ts.appendChild(new Option(((hh % 12) || 12) + ':' + ('0' + mm).slice(-2) + ' ' + (hh < 12 ? 'AM' : 'PM'), mi)); }
    syncShare();
  }
  function syncShare(){
    var chosen = document.getElementById('lx-chosen'), btn = document.getElementById('lx-addbtn'); if (!chosen) return;
    chosen.innerHTML = pick.sel.length ? '<h5>Selected to share (' + pick.sel.length + ')</h5>' + pick.sel.map(function(id){ var it = item(id); return '<span class="lx-chip">' + esc(it.t) + '<button type="button" data-lx-unsel="' + id + '" aria-label="Remove">×</button></span>'; }).join('') + '<div><button type="button" class="lx-link" data-lx-pick>+ Add or change items</button></div>' : '';
    btn.textContent = pick.sel.length ? 'Send' : 'Add information/products to share';
    btn.classList.toggle('ready', !!pick.sel.length);
    if (pick.sel.length) btn.removeAttribute('data-lx-pick'); else btn.setAttribute('data-lx-pick', '');
    btn.toggleAttribute('data-lx-send', !!pick.sel.length);
  }
  function rPicker(){
    var tabs = document.getElementById('lx-tabs'), grid = document.getElementById('lx-pickgrid');
    tabs.innerHTML = CATS.map(function(c){
      var n = pick.sel.filter(function(id){ return item(id).c === c.k; }).length;
      return '<button type="button" class="' + (pick.tab === c.k ? 'on' : '') + '" data-lx-tab="' + c.k + '">' + esc(c.name) + (n ? '<i>' + n + '</i>' : '') + '</button>';
    }).join('');
    grid.innerHTML = ITEMS.filter(function(it){ return it.c === pick.tab; }).map(function(it){ return cardHtml(it, {pick:true, sel:pick.sel.indexOf(it.id) > -1}); }).join('');
    document.getElementById('lx-done').textContent = pick.sel.length ? 'Done (' + pick.sel.length + ' selected)' : 'Done';
  }
  var DM = [
    {k:'sms', n:'Text', c:'#34C759', f:'phone'},
    {k:'whatsapp', n:'WhatsApp', c:'#25D366', f:'phone'},
    {k:'line', n:'LINE', c:'#06C755', f:'lineid'},
    {k:'email', n:'Email', c:'#3171CC', f:'email'}
  ];
  var SOC = [
    {k:'instagram', n:'Instagram', c:'#D62976'},
    {k:'facebook', n:'Facebook', c:'#1877F2'},
    {k:'tiktok', n:'TikTok', c:'#111111'}
  ];
  var PNAME = {sms:'Text', whatsapp:'WhatsApp', line:'LINE', email:'Email', instagram:'Instagram', facebook:'Facebook', tiktok:'TikTok'};
  pick.social = []; pick.cap = {}; pick.when = 'now';
  var pend = null;
  function setMethod(m){
    pick.method = m;
    document.querySelectorAll('[data-lx-method]').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-lx-method') === m); });
    var f = document.getElementById('lr-ph'); if (!f) return;
    var lab = {sms:'Phone', whatsapp:'WhatsApp number', line:'LINE ID or phone', email:'Email address'}[m];
    f.querySelector('label').textContent = lab;
    var ci = f.querySelector('input'); ci.placeholder = m === 'email' ? 'Email address' : m === 'line' ? 'LINE ID or phone' : '000 000 0000';
    ci.setAttribute('inputmode', m === 'email' ? 'email' : m === 'line' ? 'text' : 'tel'); ci.value = '';
  }
  function defaultCap(p, name, msg, link){
    var first = (name || '').split(' ')[0] || 'there';
    var titles = pend.items.map(function(id){ return item(id).t; });
    var what = titles.length > 1 ? titles.slice(0, -1).join(', ') + ' and ' + titles[titles.length - 1] : titles[0];
    var note = msg || ('Hey ' + first + ', I thought of you when I saw this. Take a look at ' + what + ' when you have a minute.');
    if (p === 'email') return note + '\n\n' + link + '\n\n— ' + distName();
    if (p === 'instagram') return 'Feeling better starts with one small step. Check out ' + what + ' — link in bio. #LegacyNetwork #EliteHealth #Wellness';
    if (p === 'facebook') return 'I have been loving ' + what + ' from Legacy Network. If you want to feel your best, take a look: ' + link;
    if (p === 'tiktok') return what + ' changed my routine 🙌 #LegacyNetwork #EliteHealth #fyp';
    return note + '\n' + link;
  }
  function phone(p){
    var it = item(pend.items[0]), c = cat(it.c), cap = esc(pick.cap[p] || '').replace(/\n/g, '<br>');
    var ph = '<div class="lx-thumb ' + c.cls + ' lx-ph-media">' + ICON[c.ico] + '<span class="lx-kind">' + esc(it.t) + '</span></div>';
    var link = '<div class="lx-ph-link">' + ph + '<div class="lx-ph-lt"><b>' + esc(distName()) + ' invited you</b><span>' + esc(location.host) + '</span></div></div>';
    var av = '<img class="lx-ph-av" alt="" src="' + esc(distPhoto()) + '">', me = esc(distName()), to = esc(pend.name);
    var body;
    if (p === 'sms') body = '<div class="lx-ph-top lx-ph-ios"><span class="lx-ph-circ">' + esc(to.charAt(0)) + '</span><b>' + to + '</b><small>Text Message</small></div><div class="lx-ph-chat" style="background:#fff"><div class="lx-bub out" style="background:#34C759;color:#fff">' + cap + '</div>' + '<div class="lx-bub out lx-bub-card">' + link + '</div></div>';
    else if (p === 'whatsapp') body = '<div class="lx-ph-top" style="background:#075E54;color:#fff"><span class="lx-ph-circ">' + esc(to.charAt(0)) + '</span><b>' + to + '</b></div><div class="lx-ph-chat" style="background:#ECE5DD"><div class="lx-bub out" style="background:#DCF8C6">' + cap + '<i>' + nowTime() + ' ✓✓</i></div><div class="lx-bub out lx-bub-card" style="background:#DCF8C6">' + link + '</div></div>';
    else if (p === 'line') body = '<div class="lx-ph-top" style="background:#fff;color:#111;border-bottom:1px solid #eee"><b>' + to + '</b></div><div class="lx-ph-chat" style="background:#8CABD9"><div class="lx-bub out" style="background:#06C755;color:#fff">' + cap + '</div><div class="lx-bub out lx-bub-card">' + link + '</div></div>';
    else if (p === 'email') body = '<div class="lx-ph-top" style="background:#f7f7f7;color:#111;border-bottom:1px solid #e5e5e5"><b>New Message</b></div><div class="lx-ph-mail"><div><span>To:</span> ' + esc(pend.contact || pend.name) + '</div><div><span>From:</span> ' + me + '</div><div><span>Subject:</span> ' + me + ' shared something with you</div><div class="lx-ph-mbody">' + cap + link + '</div></div>';
    else if (p === 'instagram') body = '<div class="lx-ph-top" style="background:#fff;color:#111;border-bottom:1px solid #efefef"><b style="font-family:Georgia,serif;font-size:17px">Instagram</b></div><div class="lx-ph-feed"><div class="lx-ph-ph">' + av + '<b>' + me.toLowerCase().replace(/\s+/g, '') + '</b></div><div class="lx-thumb ' + c.cls + ' lx-ph-sq">' + ICON[c.ico] + '<span class="lx-kind">' + esc(it.t) + '</span></div><div class="lx-ph-icons">♡ &nbsp;💬 &nbsp;➤</div><div class="lx-ph-cap"><b>' + me.toLowerCase().replace(/\s+/g, '') + '</b> ' + cap + '</div></div>';
    else if (p === 'facebook') body = '<div class="lx-ph-top" style="background:#fff;color:#1877F2;border-bottom:1px solid #e4e6eb"><b style="font-size:18px">facebook</b></div><div class="lx-ph-feed" style="background:#f0f2f5"><div style="background:#fff;padding-bottom:8px"><div class="lx-ph-ph">' + av + '<b>' + me + '</b><small style="margin-left:auto;color:#65676b">Just now · 🌐</small></div><div class="lx-ph-cap" style="padding-top:0">' + cap + '</div>' + link + '<div class="lx-ph-icons" style="color:#65676b;font-size:11px;justify-content:space-around">👍 Like &nbsp; 💬 Comment &nbsp; ↗ Share</div></div></div>';
    else body = '<div class="lx-ph-tt"><div class="lx-thumb ' + c.cls + '" style="position:absolute;inset:0;height:auto">' + ICON[c.ico] + '</div><div class="lx-ph-ttside">♥<small>0</small>💬<small>0</small>↗</div><div class="lx-ph-ttcap"><b>@' + me.toLowerCase().replace(/\s+/g, '') + '</b><br>' + cap + '</div></div>';
    return '<div class="lx-phone"><div class="lx-ph-notch"></div><div class="lx-ph-status"><span>' + nowTime() + '</span><span>●●● ▮</span></div>' + body + '</div><p class="lx-note" style="text-align:center">Preview of how it will look on ' + PNAME[p] + '</p>';
  }
  function nowTime(){ var d = new Date(), h = d.getHours(); return ((h % 12) || 12) + ':' + ('0' + d.getMinutes()).slice(-2) + ' ' + (h < 12 ? 'AM' : 'PM'); }
  function rPreview(){
    var plats = [pick.method].concat(pick.social);
    if (plats.indexOf(pend.tab) < 0) pend.tab = plats[0];
    document.getElementById('lx-pvtabs').innerHTML = plats.map(function(p){ return '<button type="button" class="' + (p === pend.tab ? 'on' : '') + '" data-lx-pvtab="' + p + '">' + PNAME[p] + '</button>'; }).join('');
    document.getElementById('lx-phone').innerHTML = phone(pend.tab);
    var ta = document.getElementById('lx-cap'); ta.value = pick.cap[pend.tab] || '';
    document.querySelectorAll('[data-lx-when]').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-lx-when') === pick.when); });
    document.getElementById('lx-whenrow').style.display = pick.when === 'later' ? '' : 'none';
    document.getElementById('lx-confirm').textContent = pick.when === 'later' ? 'Schedule' : 'Send';
  }
  function doSend(){
    var name = document.getElementById('lx-sname').value.trim(), contact = document.getElementById('lx-scontact').value.trim();
    var msg = document.getElementById('lx-smsg').value.trim(), vid = document.getElementById('lx-svid').value.trim();
    var m = pick.method || 'sms';
    if (!name){ toast("Enter the contact's name."); return; }
    if ((m === 'sms' || m === 'whatsapp') && contact.replace(/\D/g, '').length < 10){ toast('Enter a 10-digit phone number.'); return; }
    if (m === 'line' && contact.length < 3){ toast('Enter a LINE ID or phone number.'); return; }
    if (m === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)){ toast('Enter a valid email address.'); return; }
    if (vid && !ytId(vid)){ toast('That video link is not a YouTube link.'); return; }
    if (!pick.sel.length){ toast('Pick at least one item to share.'); return; }
    if (m === 'sms' || m === 'whatsapp'){ var d = contact.replace(/\D/g, '').slice(-10); contact = '+1 (' + d.slice(0,3) + ') ' + d.slice(3,6) + '-' + d.slice(6); }
    var h = rid(16);
    pend = {hash:h, name:name, contact:contact, items:pick.sel.slice(), message:msg.slice(0, 1000), video:vid, tab:m};
    var link = location.origin + urlFor('x-invite', {h:h});
    pick.cap = {}; pick.when = 'now';
    [m].concat(pick.social).forEach(function(p){ pick.cap[p] = defaultCap(p, name, msg, link); });
    var tm = new Date(Date.now() + 864e5); document.getElementById('lx-wdate').value = tm.getFullYear() + '-' + ('0' + (tm.getMonth() + 1)).slice(-2) + '-' + ('0' + tm.getDate()).slice(-2);
    document.getElementById('lx-wtime').value = '540';
    document.getElementById('lx-pvtabs').innerHTML = ''; document.getElementById('lx-cap').value = '';
    document.getElementById('lx-phone').innerHTML = '<div class="lx-prep">' + (window.LXL ? window.LXL.row(1, 'Preparing your posts…', 'Building a version for each platform', 34) : 'Preparing…') + '</div>';
    document.getElementById('lx-pv').classList.add('show');
    setTimeout(function(){ if (pend) rPreview(); }, 900);
  }
  function finishSend(){
    var m = pick.method || 'sms', plats = [m].concat(pick.social), sched = '';
    if (pick.when === 'later'){
      var dv = document.getElementById('lx-wdate').value, tv = +document.getElementById('lx-wtime').value;
      if (!dv){ toast('Pick a date.'); return; }
      var parts = dv.split('-'), when = new Date(+parts[0], +parts[1] - 1, +parts[2], Math.floor(tv / 60), tv % 60);
      if (when.getTime() < Date.now()){ toast('Pick a time in the future.'); return; }
      sched = (when.getMonth() + 1) + '/' + when.getDate() + ' ' + document.getElementById('lx-wtime').selectedOptions[0].text;
    }
    var s = {hash:pend.hash, name:pend.name, contact:pend.contact + (pick.social.length ? ' · ' + pick.social.map(function(p){ return PNAME[p]; }).join(', ') : ''), method:m, platforms:plats, captions:pick.cap, scheduled:sched, date:today(), ts:Date.now(), items:pend.items, message:pend.message, video:pend.video, stage:0};
    load().shares.unshift(s); save();
    document.getElementById('lx-pv').classList.remove('show');
    var link = location.origin + urlFor('x-invite', {h:pend.hash});
    document.querySelector('#lx-sent h2').textContent = sched ? 'Share Scheduled!' : 'Invitation Sent!';
    document.getElementById('lx-sent-p').textContent = (sched ? 'Your share to ' + pend.name + ' is scheduled for ' + sched + ' on ' : 'Your share to ' + pend.name + ' is ready on ') + plats.map(function(p){ return PNAME[p]; }).join(', ') + '. Demo replica — nothing was actually sent or posted.';
    document.getElementById('lx-sent-link').textContent = link;
    document.getElementById('lx-sent').setAttribute('data-h', pend.hash);
    document.getElementById('lx-sent').classList.add('show');
    ['lx-sname','lx-scontact','lx-smsg','lx-svid'].forEach(function(id){ document.getElementById(id).value = ''; });
    pick.sel = []; pick.social = []; document.querySelectorAll('[data-lx-soc]').forEach(function(b){ b.classList.remove('on'); });
    pend = null; syncShare(); rReports();
  }

  /* ---------- Reports ---------- */
  var staticRows = null;
  function rReports(){
    var v = view('reports'); if (!v) return;
    var tb = v.querySelector('.rp-tbl tbody'); if (!tb) return;
    if (staticRows === null){
      staticRows = tb.innerHTML;
      var srch = v.querySelector('.rp-search input');
      if (srch) srch.addEventListener('input', function(){ var q = this.value.toLowerCase(); tb.querySelectorAll('tr').forEach(function(r){ r.style.display = r.textContent.toLowerCase().indexOf(q) > -1 ? '' : 'none'; }); });
    }
    var rows = load().shares.map(function(s, i){
      var st = s.stage || 0;
      return '<tr class="' + (i === 0 && Date.now() - (s.ts || 0) < 4000 ? 'lx-new' : '') + '"><td class="rp-name"><a data-lx-openshare="' + esc(s.hash) + '">' + esc(s.name) + '</a></td><td class="rp-contact">' + esc(s.contact) + '</td><td class="rp-date">' + esc(s.date) + '</td>' +
        '<td><span class="lx-track-wrap"><span class="rp-track" title="' + STAGES[st] + '"><i style="width:' + STAGE_W[st] + '%"></i></span><button type="button" class="lx-resend" data-lx-resend="' + esc(s.name) + '" title="Resend" aria-label="Resend">' + ICON.resend + '</button></span><span class="lx-stage">' + (s.scheduled && st === 0 ? 'Scheduled ' + esc(s.scheduled) : STAGES[st]) + '</span></td></tr>';
    }).join('');
    tb.innerHTML = rows + staticRows;
    tb.querySelectorAll('tr').forEach(function(r){
      if (r.querySelector('.lx-resend')) return;
      var td = r.lastElementChild, tr = td && td.querySelector('.rp-track'); if (!tr) return;
      var w = el('<span class="lx-track-wrap"></span>'); tr.parentNode.insertBefore(w, tr); w.appendChild(tr);
      var nm = r.querySelector('.rp-name');
      w.appendChild(el('<button type="button" class="lx-resend" data-lx-resend="' + esc(nm ? nm.textContent : '') + '" title="Resend" aria-label="Resend">' + ICON.resend + '</button>'));
    });
  }

  /* ---------- Store enhancements ---------- */
  function initStore(){
    var v = view('store'); if (!v) return;
    v.querySelectorAll('.prod-grid .prod-card').forEach(function(c, i){
      var h3 = c.querySelector('h3'), p = c.querySelector('p');
      var nm = h3 ? h3.textContent.trim() : '', sub = p ? p.textContent.trim() : '';
      var key = /^Xtras/.test(nm) ? sub : nm, pid = 387 + i, price = PRICES[key] || 49.95;
      PRODUCTS.push({pid:pid, name:/^Xtras/.test(nm) ? sub : nm, sub:/^Xtras/.test(nm) ? 'Individual Synergy Product' : sub, price:price, primary:!!c.querySelector('.badge-pri')});
      c.appendChild(el('<div class="lx-price">' + money(price) + '</div>'));
      c.appendChild(el('<button type="button" class="lx-btn sm lx-add" data-lx-add="' + pid + '">Add to Cart</button>'));
    });
  }
  function initCartIcons(){
    var ha = document.querySelector('.headeractions');
    if (ha && !ha.querySelector('[data-lx-cart]')) ha.insertBefore(el('<button type="button" class="lx-cart-ico" data-lx-cart aria-label="Cart">' + ICON.cart + '<b class="zero">0</b></button>'), ha.firstChild);
    if (!document.querySelector('.lx-cart-float')) document.getElementById('app').appendChild(el('<button type="button" class="lx-cart-ico lx-cart-float" data-lx-cart aria-label="Cart">' + ICON.cart + '<b class="zero">0</b></button>'));
    syncCartIcons();
  }

  /* ---------- Email campaigns ---------- */
  function initEmail(){
    var list = view('email-campaigns');
    if (list){
      var cards = list.querySelectorAll('.camp-card');
      if (cards[0]){ var pp = cards[0].querySelector('p'); if (pp) pp.textContent = '1 Product • 11 Emails • 2 Drafts'; }
      for (var i=1;i<cards.length;i++) cards[i].remove();
    }
    var ehc = view('email-ehc');
    if (ehc && !ehc.querySelector('.lx-ehc-actions')){
      var rows = ehc.querySelectorAll('.seq-row'), firstRow = rows[0];
      if (firstRow) firstRow.parentNode.insertBefore(el('<div class="lx-ehc-actions"><button type="button" class="pri" data-toast="Demo replica: preview not sent.">Send Preview</button><button type="button" data-toast="Demo replica: no manual email was sent.">Send Manual Email</button><button type="button" data-toast="Demo replica: no email blast was sent.">Email Blast</button><button type="button" data-go="email-new-campaign">Edit</button></div>'), firstRow);
      rows.forEach(function(r){
        var body = r.querySelector('.seq-body'), chev = body && body.querySelector('.chev'); if (!body) return;
        var meta = el('<span class="lx-seq-meta"><span class="lx-status sch">Scheduled</span><button type="button" class="lx-prev" data-toast="Demo replica: preview not sent.">Send Preview</button></span>');
        body.insertBefore(meta, chev || null);
      });
      var last = rows[rows.length - 1];
      if (last){
        var after = last.nextSibling, frag = document.createDocumentFragment();
        frag.appendChild(el('<h2 class="lx-drafts-h">Drafts (2)</h2>'));
        ['Draft 1','Draft 2'].forEach(function(d){
          frag.appendChild(el('<div class="seq-row"><div class="seq-body"><div class="seq-day"><b>—</b>draft</div><div class="grow"><h3>' + d + '</h3><p>Not scheduled yet...</p></div><span class="lx-seq-meta"><span class="lx-status draft">Draft</span><button type="button" class="lx-prev" data-toast="Demo replica: preview not sent.">Send Preview</button></span></div></div>'));
        });
        last.parentNode.insertBefore(frag, after);
      }
    }
    var sms = view('email-sms');
    if (sms && !sms.querySelector('.lx-sms-empty')) sms.appendChild(el('<div class="lx-sms-empty">' + ICON.sms + '<h3>No SMS campaigns yet</h3><p>SMS campaigns you create will show up here.</p></div>'));
  }

  /* ---------- go() hook ---------- */
  function onShow(id){
    var pub = LX_VIEWS.indexOf(id) > -1 && isPublic(id);
    document.body.classList.toggle('lr-public', pub);
    document.body.classList.toggle('lx-shop', ['store','store-product','my-subscription','x-cart','x-pay','x-thanks'].indexOf(id) > -1);
    if (LX_VIEWS.indexOf(id) > -1 && cur.view !== id){ cur = {view:id, url:urlFor(id, {}), p:{}}; }
    var p = cur.p || {};
    try {
      if (id === 'x-invite') rInvite(p);
      else if (id === 'x-funnel') rFunnel(p);
      else if (id === 'x-gstore') rGStore(p);
      else if (id === 'x-cart') rCart(p);
      else if (id === 'x-pay') rPay(p);
      else if (id === 'x-thanks') rThanks(p);
      else if (id === 'x-bd') rBd(p);
      else if (id === 'reports') rReports();
      else if (id === 'sendinvite') rShareTool();
    } catch(err){ if (window.console) console.error('[lx]', err); }
    if (!pub && ['x-cart','x-pay','x-thanks'].indexOf(id) > -1){
      var nav = document.querySelector('#' + (document.body.classList.contains('mode-admin') ? 'nav-admin' : 'nav-dist') + ' .nav-item[data-key="store"]');
      if (nav) nav.classList.add('active');
    }
    syncCartIcons();
  }

  /* ---------- clicks ---------- */
  document.addEventListener('click', function(e){
    var t;
    if ((t = e.target.closest('[data-lx-add]'))){ e.stopPropagation(); e.preventDefault(); var pr = product(t.getAttribute('data-lx-add')); addToCart(+t.getAttribute('data-lx-add')); toast((pr ? pr.name : 'Item') + ' added to cart'); return; }
    if ((t = e.target.closest('[data-lx-cart]'))){ e.preventDefault(); var guestCtx = cur.view && ['x-gstore','x-cart','x-pay','x-thanks'].indexOf(cur.view) > -1 && document.body.classList.contains('lr-public') ? (cur.p.h || null) : null;
      if (guestCtx && !cartCtx(guestCtx)){ load().carts[guestCtx] = {guest:true, share:share(guestCtx) ? guestCtx : '', from:cur.p.h}; save(); }
      nav('x-cart', guestCtx ? {h:guestCtx} : {}); return; }
    if ((t = e.target.closest('[data-lx-qty]'))){ var c = load().cart, pid = +t.getAttribute('data-lx-qty'), d = +t.getAttribute('data-d');
      c.forEach(function(l){ if (l.pid === pid) l.qty = Math.max(0, l.qty + d); }); mem.cart = c.filter(function(l){ return l.qty > 0; }); save(); rCart(cur.p || {}); syncCartIcons(); return; }
    if ((t = e.target.closest('[data-lx-rm]'))){ var rp = +t.getAttribute('data-lx-rm'); mem.cart = load().cart.filter(function(l){ return l.pid !== rp; }); save(); rCart(cur.p || {}); syncCartIcons(); return; }
    if ((t = e.target.closest('[data-lx-checkout]'))){
      var ch = cur.p && cur.p.h && cartCtx(cur.p.h) ? cur.p.h : rid(12);
      if (!cartCtx(ch)){ load().carts[ch] = {guest:document.body.classList.contains('lr-public'), share:''}; save(); }
      nav('x-pay', {h:ch}); return; }
    if ((t = e.target.closest('[data-lx-tocart]'))){ var hh = cur.p.h, cx = cartCtx(hh); nav('x-cart', cx && cx.guest ? {h:hh} : {}); return; }
    if ((t = e.target.closest('[data-lx-sample]'))){ fillSample(t.closest('.view')); return; }
    if ((t = e.target.closest('[data-lx-place]'))){
      var root = t.closest('.view'); if (!validatePay(root)){ toast('Please fix the highlighted fields.'); return; }
      var auto = root.querySelector('#lx-auto').checked, kind = t.getAttribute('data-lx-place'); wipeCard(root);
      var run = function(){
      var no = orderNo();
      if (kind === 'cart'){
        var lines = cartLines(), tt = totals(lines);
        load().orders.unshift({no:no, total:tt.total, items:lines, autoship:auto, ts:Date.now()}); mem.cart = []; save(); syncCartIcons();
        var cxx = cartCtx(cur.p.h); if (cxx && cxx.share) advance(cxx.share, 3);
        nav('x-thanks', {h:cur.p.h, order:no});
      } else {
        var bh = cur.p.h, st = bdState(bh), t2 = totals(bdLines(st));
        st.done = true; st.order = no; st.memberId = String(Math.floor(1000000 + Math.random() * 9000000)); st.autoship = auto;
        load().orders.unshift({no:no, total:t2.total, items:bdLines(st), autoship:auto, ts:Date.now(), enrollment:true}); save();
        advance(bh, 3);
        nav('x-bd', {h:bh, step:'success'});
      }
      };
      if (window.LXL) window.LXL.busy(4, kind === 'cart' ? 'Processing your order…' : 'Setting up your membership…', 'This only takes a moment', 1300, run); else run();
      return; }
    if ((t = e.target.closest('[data-lx-shop]'))){ var cx2 = cartCtx(cur.p && cur.p.h); if (document.body.classList.contains('lr-public')) nav('x-gstore', {h:(cx2 && cx2.from) || (cur.p && cur.p.h) || rid(12)}); else window.LN.go('store'); return; }
    if ((t = e.target.closest('[data-lx-open]'))){ nav('x-funnel', {pid:+t.getAttribute('data-lx-open'), h:cur.p.h}); return; }
    if ((t = e.target.closest('[data-lx-bd]'))){ nav('x-bd', {h:t.getAttribute('data-lx-bd'), step:'newmember'}); return; }
    if ((t = e.target.closest('[data-lx-gstore]'))){ nav('x-gstore', {h:t.getAttribute('data-lx-gstore')}); return; }
    if ((t = e.target.closest('[data-lx-back]'))){ var to = t.getAttribute('data-lx-back'), hb = cur.p.h;
      if (to === 'invite'){ var cx3 = cartCtx(hb); nav('x-invite', {h:(cx3 && cx3.from) || hb}); }
      else if (to === 'gstore'){ var cx4 = cartCtx(hb); nav('x-gstore', {h:(cx4 && cx4.from) || hb}); }
      return; }
    if ((t = e.target.closest('[data-lx-bdgo]'))){ var g = t.getAttribute('data-lx-bdgo'); if (g) nav('x-bd', {h:cur.p.h, step:g}); return; }
    if ((t = e.target.closest('[data-lx-pack]'))){ var kv = t.getAttribute('data-lx-pack').split(':'); bdState(cur.p.h)[kv[0]] = kv[1]; save(); rBd(cur.p); return; }
    if ((t = e.target.closest('[data-lx-bdnext]'))){
      var what = t.getAttribute('data-lx-bdnext'), sb = bdState(cur.p.h), rootb = t.closest('.view');
      if (what === 'info'){
        var ok = true, info = {};
        ['fn','ln','em','ph'].forEach(function(k){ var inp = rootb.querySelector('#lx-b' + k), val = inp.value.trim(), bad = !val;
          if (k === 'em' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) bad = true;
          if (k === 'ph' && val.replace(/\D/g, '').length < 10) bad = true;
          inp.closest('.lx-fld').classList.toggle('err', bad); inp.closest('.lx-fld').querySelector('.lx-err').textContent = bad && val ? 'Check this field' : 'Required';
          if (bad) ok = false; info[k] = val; });
        if (!ok){ toast('Please fix the highlighted fields.'); return; }
        sb.info = info; save(); nav('x-bd', {h:cur.p.h, step:'activationpacks'});
      } else if (what === 'act'){ nav('x-bd', {h:cur.p.h, step:'autoshippacks'}); }
      else if (what === 'auto'){ nav('x-bd', {h:cur.p.h, step:'summary'}); }
      return; }
    if ((t = e.target.closest('[data-lx-login]'))){ document.body.classList.remove('lr-public'); location.href = '/login'; return; }
    /* share tool */
    if ((t = e.target.closest('[data-lx-method]'))){ setMethod(t.getAttribute('data-lx-method')); return; }
    if ((t = e.target.closest('[data-lx-soc]'))){ var sk = t.getAttribute('data-lx-soc'), si = pick.social.indexOf(sk); if (si > -1) pick.social.splice(si, 1); else pick.social.push(sk); t.classList.toggle('on', si < 0); return; }
    if ((t = e.target.closest('[data-lx-pvtab]'))){ pend.tab = t.getAttribute('data-lx-pvtab'); rPreview(); return; }
    if ((t = e.target.closest('[data-lx-when]'))){ pick.when = t.getAttribute('data-lx-when'); rPreview(); return; }
    if ((t = e.target.closest('[data-lx-pvclose]'))){ document.getElementById('lx-pv').classList.remove('show'); return; }
    if ((t = e.target.closest('[data-lx-confirm]'))){ var later = pick.when === 'later'; if (window.LXL) window.LXL.busy(2, later ? 'Scheduling…' : 'Sending…', 'Getting each platform ready', 900, finishSend); else finishSend(); return; }
    if ((t = e.target.closest('[data-lx-send]'))){ doSend(); return; }
    if ((t = e.target.closest('[data-lx-pick]'))){ rPicker(); document.getElementById('lx-sheet').classList.add('show'); return; }
    if ((t = e.target.closest('[data-lx-sheetclose]'))){ document.getElementById('lx-sheet').classList.remove('show'); syncShare(); return; }
    if ((t = e.target.closest('[data-lx-tab]'))){ pick.tab = t.getAttribute('data-lx-tab'); rPicker(); return; }
    if ((t = e.target.closest('#lx-pickgrid [data-lx-item]'))){ var iid = +t.getAttribute('data-lx-item'), ix = pick.sel.indexOf(iid);
      if (ix > -1) pick.sel.splice(ix, 1); else pick.sel.push(iid); rPicker(); return; }
    if ((t = e.target.closest('[data-lx-unsel]'))){ var u = +t.getAttribute('data-lx-unsel'); pick.sel = pick.sel.filter(function(x){ return x !== u; }); syncShare(); return; }
    if ((t = e.target.closest('[data-lx-copy]'))){ var txt = document.getElementById('lx-sent-link').textContent;
      var done = function(){ toast('Link copied'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function(){ fallbackCopy(txt); done(); }); else { fallbackCopy(txt); done(); }
      return; }
    if ((t = e.target.closest('[data-lx-preview]'))){ var m = document.getElementById('lx-sent'); m.classList.remove('show'); nav('x-invite', {h:m.getAttribute('data-h')}); return; }
    if ((t = e.target.closest('[data-lx-toreports]'))){ document.getElementById('lx-sent').classList.remove('show'); window.LN.go('reports'); return; }
    if ((t = e.target.closest('[data-lx-openshare]'))){ nav('x-invite', {h:t.getAttribute('data-lx-openshare')}); return; }
    if ((t = e.target.closest('[data-lx-resend]'))){ toast('Demo replica: invite to ' + (t.getAttribute('data-lx-resend') || 'contact') + ' was not actually resent.'); return; }
  }, true);
  function fallbackCopy(txt){ var a = document.createElement('textarea'); a.value = txt; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch(_) {} a.remove(); }
  document.addEventListener('input', function(e){
    var t = e.target;
    if (t.id === 'lx-cc'){ var d = t.value.replace(/\D/g, '').slice(0, 19); t.value = d.replace(/(.{4})/g, '$1 ').trim(); }
    else if (t.id === 'lx-exp'){ var x = t.value.replace(/\D/g, '').slice(0, 4); t.value = x.length > 2 ? x.slice(0,2) + '/' + x.slice(2) : x; }
    else if (t.id === 'lx-cvv'){ t.value = t.value.replace(/\D/g, '').slice(0, 4); }
    else if (t.id === 'lx-cap' && pend){ pick.cap[pend.tab] = t.value; var ph = document.getElementById('lx-phone'); ph.innerHTML = phone(pend.tab); }
    if (t.closest && t.closest('.lx-fld.err')) t.closest('.lx-fld').classList.remove('err');
  });

  /* ---------- init ---------- */
  function init(){
    var main = document.querySelector('.app-main');
    LX_VIEWS.forEach(function(v){ if (!view(v)){ var s = document.createElement('section'); s.className = 'view'; s.id = 'view-' + v; s.setAttribute('data-view', v); main.appendChild(s); } });
    initStore(); initCartIcons(); initEmail(); rShareTool(); rReports();
  }
  init();
  window.addEventListener('storage', function(e){ if (e.key === KEY){ mem = null; rReports(); syncCartIcons(); } });
  window.LNX = {match:match, url:function(id){ return cur.view === id ? cur.url : null; }, isPublic:isPublic, onShow:onShow, nav:nav};
})();
