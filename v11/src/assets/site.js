/* Legacy Network v11 behaviours. The page reads fully without this file. */
(() => {
  const d = document, root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s), $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || root.dataset.gen === 'boomers';

  /* Intro: remove once it has played */
  const intro = $('#intro');
  if (intro) setTimeout(() => intro.remove(), root.classList.contains('intro') ? 2300 : 0);

  /* Larger text, remembered */
  const tb = $('[data-text-toggle]');
  if (tb) {
    const sync = () => tb.setAttribute('aria-pressed', String(root.classList.contains('text-lg')));
    sync();
    tb.addEventListener('click', () => {
      const on = root.classList.toggle('text-lg');
      try { localStorage.setItem('ln-text', on ? 'lg' : 'md'); } catch (e) {}
      sync();
      window.ScrollTrigger && setTimeout(() => ScrollTrigger.refresh(), 60);
    });
  }

  /* Welcome video: plays muted on a loop; one tap turns sound on */
  $$('[data-sound]').forEach(b => b.addEventListener('click', () => {
    const v = d.getElementById(b.dataset.sound); if (!v) return;
    v.muted = !v.muted;
    if (!v.muted) { v.currentTime = 0; v.play && v.play().catch(() => {}); }
    b.setAttribute('aria-pressed', String(!v.muted));
    $('span', b).textContent = v.muted ? 'Turn sound on' : 'Sound is on';
  }));
  $$('[data-progress]').forEach(bar => {
    const v = d.getElementById(bar.dataset.progress); if (!v) return;
    v.addEventListener('timeupdate', () => { if (v.duration) bar.style.transform = `scaleX(${v.currentTime / v.duration})`; });
  });
  const hv = $('#welcome');
  if (hv) { // keep autoplay going even if the browser paused it
    const tryPlay = () => hv.paused && hv.play && hv.play().catch(() => {});
    hv.addEventListener('loadeddata', tryPlay, { once: true }); tryPlay();
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { if (e.isIntersecting) tryPlay(); else if (hv.muted) hv.pause(); }).observe(hv);
  }
  /* Second video: big play button over native controls */
  $$('[data-play]').forEach(b => b.addEventListener('click', () => {
    const v = d.getElementById(b.dataset.play); b.remove();
    if (hv && !hv.paused) hv.pause();
    v.play && v.play().catch(() => {}); v.focus();
  }));

  /* Menu closes on link tap */
  const menu = $('#menu'), chapters = $('#chapters');
  $$('#menu a, #chapters a').forEach(a => a.addEventListener('click', () => {
    [menu, chapters].forEach(p => { try { p && p.matches(':popover-open') && p.hidePopover(); } catch (e) {} });
  }));

  /* Header: dims over content, slides away on scroll down (phones), back on scroll up */
  const top = $('.top'), hero = $('.hero'), dock = $('[data-dock]');
  const onScroll = () => {
    const y = scrollY, past = y > (hero ? hero.offsetHeight - 80 : 400);
    top.classList.toggle('dim', past);
    if (dock) dock.classList.toggle('on', past && y < d.documentElement.scrollHeight - innerHeight - 40);
    const ring = $('.chap-ring .p');
    if (ring) ring.style.strokeDashoffset = String(100 - Math.min(100, y / (d.documentElement.scrollHeight - innerHeight) * 100));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Chapter tracking */
  const secs = $$('[data-chapter]'), cn = $('[data-chap-n]'), cname = $('[data-chap-name]');
  const navLinks = $$('.top-nav a, #chapters a');
  const setChap = s => {
    if (!s || s.dataset.chapter === '00') return;
    cn.textContent = s.dataset.chapter; cname.textContent = s.dataset.name;
    navLinks.forEach(a => a.getAttribute('href') === '#' + s.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  const pickChap = () => { const mid = innerHeight * .45; let cur = null; secs.forEach(s => { const r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) cur = s; }); setChap(cur); };
  addEventListener('scroll', pickChap, { passive: true }); pickChap();

  /* Values: click a node to jump to it (desktop pinned mode) */
  const vItems = $$('.vlist li'), nodes = $$('.c-node'), spokes = $$('.c-spoke'), vcount = $('[data-vcount]');
  const setValue = i => {
    vItems.forEach((li, k) => li.classList.toggle('on', k === i));
    nodes.forEach((n, k) => n.classList.toggle('on', k === i));
    if (vcount) vcount.textContent = String(i + 1).padStart(2, '0');
  };

  /* Toggles for stepped highlights, used when scripts + motion are available */
  const stepIO = (els, cb, margin = '-45% 0px -45% 0px') => {
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) cb(e.target); }), { rootMargin: margin });
    els.forEach(el => io.observe(el));
  };

  if (reduce || !window.gsap || !window.ScrollTrigger) { // static: show everything in its final state
    vItems.forEach(li => li.classList.add('on')); nodes.forEach(n => n.classList.add('on'));
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  root.classList.add('anim');
  const desktop = matchMedia('(min-width: 900px) and (pointer: fine)').matches || matchMedia('(min-width: 1024px)').matches;

  /* Smooth scroll on desktop only */
  let lenis = null;
  if (desktop && window.Lenis) {
    lenis = new Lenis({ lerp: .11, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'); const t = id.length > 1 && $(id); if (!t) return;
      e.preventDefault(); const y = t.getBoundingClientRect().top + scrollY - 64; lenis.scrollTo(y, { duration: 1.4 }); history.replaceState(null, '', id);
    }));
  }

  /* Generic reveals */
  $$('[data-r]').forEach(el => gsap.from(el, { autoAlpha: 0, y: 28, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));

  /* Hero exits: video card lifts, copy drifts */
  if (desktop) {
    gsap.to('.hero-copy', { yPercent: -12, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-video', { yPercent: -18, scale: 1.04, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero .globe', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* 01 Who: photo opens from a card to full bleed */
  if (desktop) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.who-stage', start: 'top top', end: '+=110%', pin: true, scrub: .6, anticipatePin: 1 } });
    tl.fromTo('.who-photo', { clipPath: 'inset(13% 24% 13% 24% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: 1 })
      .fromTo('.who-photo img', { scale: 1.22 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
      .fromTo('.who-copy > *', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, stagger: .12, duration: .5, ease: 'power3.out' }, .55);
  } else {
    gsap.fromTo('.who-photo', { clipPath: 'inset(8% 8% 8% 8% round 22px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.who', start: 'top 95%', end: 'top 25%', scrub: .4 } });
    gsap.fromTo('.who-photo img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.who', start: 'top 95%', end: 'top 25%', scrub: .4 } });
    gsap.from('.who-copy > *', { autoAlpha: 0, y: 24, stagger: .1, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.who-copy', start: 'top 85%', once: true } });
  }

  /* 02 Come home: the door opens; the key line fills word by word */
  gsap.fromTo('.door', { clipPath: 'inset(0% 38% 0% 38% round 26px)' }, { clipPath: 'inset(0% 0% 0% 0% round 26px)', ease: 'none', scrollTrigger: { trigger: '.door', start: 'top 90%', end: 'center 50%', scrub: .5 } });
  gsap.fromTo('.door img', { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.door', start: 'top 90%', end: 'bottom 30%', scrub: .5 } });
  const fill = $('[data-fill]');
  if (fill) {
    fill.innerHTML = fill.textContent.split(' ').map(w => `<span class="fw">${w}</span>`).join(' ');
    gsap.fromTo($$('.fw', fill), { opacity: .2 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: fill, start: 'top 82%', end: 'top 45%', scrub: true } });
  }
  gsap.from('.over li', { x: -18, autoAlpha: 0, stagger: .12, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: '.over', start: 'top 85%', once: true } });

  /* 03 Values: constellation */
  spokes.forEach(s => { s.style.strokeDasharray = '1'; s.style.strokeDashoffset = '1'; });
  const ringEl = $('.c-ring'); ringEl.style.strokeDasharray = '1'; ringEl.style.strokeDashoffset = '1';
  if (desktop) {
    root.classList.add('pinmode');
    setValue(0);
    const N = 6;
    const vt = gsap.timeline({ scrollTrigger: {
      trigger: '.vals', start: 'top top', end: '+=330%', pin: true, scrub: .5, anticipatePin: 1,
      onUpdate: self => setValue(Math.min(N - 1, Math.floor(self.progress * N * .999 / .92)))
    } });
    spokes.forEach((s, i) => vt.to(s, { strokeDashoffset: 0, duration: 1, ease: 'none' }, i));
    vt.to(ringEl, { strokeDashoffset: 0, duration: 1.2, ease: 'none' }, 5.2);
    nodes.forEach((n, i) => { n.tabIndex = -1; n.addEventListener('click', () => {
      const st = vt.scrollTrigger, y = st.start + (st.end - st.start) * ((i + .5) / N) * .92;
      lenis ? lenis.scrollTo(y, { duration: 1 }) : scrollTo({ top: y, behavior: 'smooth' });
    }); });
  } else {
    root.classList.add('listmode'); setValue(0);
    const vt = gsap.timeline({ scrollTrigger: { trigger: '.constel', start: 'top 80%', once: true } });
    spokes.forEach((s, i) => vt.to(s, { strokeDashoffset: 0, duration: .45, ease: 'power2.out' }, i * .12));
    vt.to(ringEl, { strokeDashoffset: 0, duration: .9, ease: 'power2.inOut' }, .5);
    vt.from('.c-node', { scale: .4, autoAlpha: 0, stagger: .08, duration: .5, ease: 'back.out(1.6)' }, .1);
    stepIO(vItems, li => setValue(+li.dataset.v), '-40% 0px -50% 0px');
  }

  /* 04 Why: ring fills a third at a time */
  const arcs = $$('.arc'), tItems = $$('.three li');
  tItems.forEach((li, i) => ScrollTrigger.create({ trigger: li, start: 'top 78%', onEnter: () => { li.classList.add('on'); arcs[i].classList.add('on'); }, onLeaveBack: () => { li.classList.remove('on'); arcs[i].classList.remove('on'); } }));

  /* 05 Thrive: photo widens; key phrases underline themselves */
  gsap.fromTo('.thrive-photo', { clipPath: 'inset(0% 14% 0% 14% round 26px)' }, { clipPath: 'inset(0% 0% 0% 0% round 26px)', ease: 'none', scrollTrigger: { trigger: '.thrive-photo', start: 'top 92%', end: 'center 55%', scrub: .5 } });
  gsap.fromTo('.thrive-photo img', { scale: 1.2, yPercent: -4 }, { scale: 1, yPercent: 4, ease: 'none', scrollTrigger: { trigger: '.thrive-photo', start: 'top bottom', end: 'bottom top', scrub: .5 } });
  $$('[data-ul]').forEach((m, i) => ScrollTrigger.create({ trigger: m, start: 'top 80%', onEnter: () => setTimeout(() => m.classList.add('on'), i * 140) }));

  /* 06 The Legacy Way: path draws through four stations */
  const wItems = $$('.way li'), line = $('.path-line i');
  if (desktop) {
    const wt = gsap.timeline({ scrollTrigger: {
      trigger: '.way-sec', start: 'top top', end: '+=180%', pin: true, scrub: .5, anticipatePin: 1,
      onUpdate: self => { const k = Math.min(3, Math.floor(self.progress * 4.4)); wItems.forEach((li, j) => li.classList.toggle('on', j <= k)); }
    } });
    wt.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: 1 });
    wItems[0].classList.add('on');
  } else {
    gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.way', start: 'top 70%', end: 'bottom 55%', scrub: .4 } });
    wItems.forEach(li => ScrollTrigger.create({ trigger: li, start: 'top 68%', onEnter: () => li.classList.add('on'), onLeaveBack: () => li.classList.remove('on') }));
  }

  /* Finale: image opens out, statement rises line by line */
  if (desktop) {
    const ft = gsap.timeline({ scrollTrigger: { trigger: '.finale-stage', start: 'top top', end: '+=80%', pin: true, scrub: .6, anticipatePin: 1 } });
    ft.fromTo('.finale-photo', { clipPath: 'inset(10% 8% 10% 8% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut', duration: 1 })
      .fromTo('.finale-photo img', { scale: 1.18 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0);
  } else {
    gsap.fromTo('.finale-photo img', { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.finale', start: 'top bottom', end: 'top top', scrub: .4 } });
  }
  gsap.from('[data-fr]', { yPercent: 105, duration: 1, stagger: .14, ease: 'power4.out', scrollTrigger: { trigger: '.finale-h', start: 'top 80%', once: true } });

  addEventListener('load', () => ScrollTrigger.refresh());
  d.fonts && d.fonts.ready.then(() => ScrollTrigger.refresh());
})();
