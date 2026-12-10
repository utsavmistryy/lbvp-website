/* LBVP — interactions (GSAP + ScrollTrigger + Lenis) */
(() => {
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const isTouch = matchMedia('(hover: none), (pointer: coarse)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Smooth scroll ---------- */
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault(); lenis.scrollTo(a.getAttribute('href') === '#top' ? 0 : a.getAttribute('href'));
  }));

  /* ---------- Image hydration (data-src = product handle) ---------- */
  $$('img[data-src]').forEach((im) => { const p = byHandle(im.dataset.src); if (p) { im.loading = 'lazy'; im.src = p.img(500); } });

  /* ---------- HERO floats ---------- */
  const heroItems = [
    // kind, handle/text, left%, top%, width(vw), rotation, depth
    { k: 'hero', h: 'mirchi', x: 50, y: 47, w: 17, r: -3, d: 0.25 },
    { k: 'photo', h: 'heat-wave', x: 14, y: 22, w: 11, r: -14, d: 0.7 },
    { k: 'photo', h: '69', x: 28, y: 64, w: 9.5, r: 9, d: 0.9 },
    { k: 'photo', h: 'breeze', x: 73, y: 24, w: 10, r: 11, d: 0.6 },
    { k: 'photo', h: 'kat-kat-1', x: 84, y: 66, w: 11.5, r: -8, d: 1 },
    { k: 'photo', h: 'sunny-diva', x: 64, y: 76, w: 8, r: 6, d: 1.3 },
    { k: 'star', t: 'New<br>drop', x: 36, y: 26, w: 7.5, r: -10, d: 1.5 },
    { k: 'pill', t: 'Rs. 1,099', x: 63, y: 14, w: 9, r: 8, d: 1.2 },
    { k: 'tag', t: 'made in<br>surat ✶', x: 20, y: 46, w: 7, r: -6, d: 1.1 },
  ];
  const stage = $('#heroStage');
  heroItems.forEach((it) => {
    const el = document.createElement(it.k === 'hero' || it.k === 'photo' ? 'a' : 'div');
    el.className = `float float--${it.k}` + (['star', 'pill', 'tag'].includes(it.k) ? ' float--sticker' : '');
    const mobileScale = innerWidth < 720 ? 2.1 : 1;
    const w = it.w * mobileScale;
    el.style.cssText = `left:calc(${it.x}% - ${w / 2}vw);top:${it.y}%;width:${w}vw;--r:${it.r}deg;margin-top:-${(it.k === 'pill' ? w * 0.22 : w * 0.66)}vw`;
    if (it.k === 'pill') el.style.height = `${w * 0.44}vw`;
    else if (['star', 'tag'].includes(it.k)) el.style.height = `${w}vw`;
    else el.style.height = `${w * (it.k === 'hero' ? 1.5 : 1.33)}vw`;
    el.dataset.depth = it.d;
    if (it.h) {
      const p = byHandle(it.h);
      el.href = p.url; el.dataset.cursor = 'View';
      el.innerHTML = `<div class="float__inner"><img src="${p.img(it.k === 'hero' ? 900 : 500)}" alt="${p.title} shirt" draggable="false" />${
        it.k === 'hero' ? `<div class="float__caption"><span>${p.title}</span><em>new.</em></div>` : ''}</div>`;
    } else {
      el.innerHTML = `<div class="float__inner">${it.t}</div>`;
    }
    stage.appendChild(el);
  });
  const floats = $$('.float', stage);

  // Mouse parallax + drag
  const state = floats.map(() => ({ dx: 0, dy: 0, px: 0, py: 0 }));
  const setters = floats.map((el) => ({ x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }) }));
  const applyF = (i) => { setters[i].x(state[i].dx + state[i].px); setters[i].y(state[i].dy + state[i].py); };
  if (!isTouch) {
    $('#hero').addEventListener('mousemove', (e) => {
      const mx = e.clientX / innerWidth - 0.5, my = e.clientY / innerHeight - 0.5;
      floats.forEach((el, i) => { const d = +el.dataset.depth; state[i].px = -mx * 60 * d; state[i].py = -my * 60 * d; applyF(i); });
    });
  }
  floats.forEach((el, i) => {
    let sx, sy, ox, oy, moved = false;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault(); el.setPointerCapture(e.pointerId); moved = false;
      sx = e.clientX; sy = e.clientY; ox = state[i].dx; oy = state[i].dy;
      el.style.zIndex = 20;
    });
    el.addEventListener('pointermove', (e) => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      const ddx = e.clientX - sx, ddy = e.clientY - sy;
      if (Math.abs(ddx) + Math.abs(ddy) > 4) moved = true;
      state[i].dx = ox + ddx; state[i].dy = oy + ddy; applyF(i);
    });
    el.addEventListener('pointerup', () => { el.style.zIndex = ''; });
    el.addEventListener('click', (e) => { if (moved) e.preventDefault(); });
  });

  // Squiggle draw
  const sq = $('#squiggle');
  const len = sq.getTotalLength();
  gsap.set(sq, { strokeDasharray: len, strokeDashoffset: len });

  // Scroll scatter for hero
  const heroTl = gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  floats.forEach((el) => {
    const d = +el.dataset.depth;
    heroTl.to(el.firstElementChild, { yPercent: -60 * d - 20, rotate: `+=${(Math.random() - 0.5) * 40}`, ease: 'none' }, 0);
  });
  heroTl.to('.hero__squiggle', { scale: 1.25, opacity: 0.3, ease: 'none' }, 0)
        .to('.hero__title, .hero__side', { yPercent: -60, opacity: 0, ease: 'none' }, 0);

  // Strip shows after hero
  ScrollTrigger.create({ trigger: '#cats', start: 'top 70%', endTrigger: '#footer', end: 'top 30%', onToggle: (s) => $('#strip').classList.toggle('is-on', s.isActive) });

  /* ---------- Loader / intro ---------- */
  const heroImgs = $$('img', stage);
  let loaded = 0;
  const counter = { v: 0 };
  const done = () => {
    gsap.to(counter, { v: 100, duration: 0.6, ease: 'power2.out', onUpdate: () => ($('#loaderCount').textContent = Math.round(counter.v)), onComplete: intro });
  };
  heroImgs.forEach((im) => {
    const tick = () => { loaded++; gsap.to(counter, { v: (loaded / heroImgs.length) * 90, duration: 0.4, onUpdate: () => ($('#loaderCount').textContent = Math.round(counter.v)) }); if (loaded === heroImgs.length) done(); };
    im.complete ? tick() : (im.onload = im.onerror = tick);
  });
  const safety = setTimeout(done, 5000);

  let introDone = false;
  function intro() {
    if (introDone) return; introDone = true; clearTimeout(safety);
    const tl = gsap.timeline({ onComplete: () => { document.body.classList.remove('is-loading'); lenis.start(); ScrollTrigger.refresh(); } });
    tl.to('#loader', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' })
      .to(sq, { strokeDashoffset: 0, duration: 2.2, ease: 'power3.inOut' }, '-=0.5')
      .from(floats, { scale: 0, opacity: 0, rotate: () => gsap.utils.random(-40, 40), duration: 1.2, stagger: 0.06, ease: 'back.out(1.6)' }, '-=2')
      .from('.hero__title .line > span', { yPercent: 110, duration: 1.1, stagger: 0.1, ease: 'expo.out' }, '-=1.2')
      .from('.hero__side, .hero__scroll, .header', { opacity: 0, duration: 0.8 }, '-=0.8');
  }

  /* ---------- Cursor ---------- */
  const cursor = $('#cursor'), clabel = $('#cursorLabel'), preview = $('#preview');
  if (!isTouch) {
    const cx = gsap.quickTo(cursor, 'x', { duration: 0.25, ease: 'power3' }), cy = gsap.quickTo(cursor, 'y', { duration: 0.25, ease: 'power3' });
    const px = gsap.quickTo(preview, 'x', { duration: 0.7, ease: 'power3' }), py = gsap.quickTo(preview, 'y', { duration: 0.7, ease: 'power3' });
    addEventListener('mousemove', (e) => { cx(e.clientX); cy(e.clientY); px(e.clientX); py(e.clientY); });
    document.addEventListener('mouseover', (e) => {
      const lab = e.target.closest('[data-cursor]');
      const hov = e.target.closest('a, button, [data-hover]');
      cursor.classList.toggle('is-label', !!lab);
      cursor.classList.toggle('is-hover', !!hov && !lab);
      clabel.textContent = lab ? lab.dataset.cursor : '';
    });
  }

  /* ---------- Categories ---------- */
  gsap.from('.cats__row a', { yPercent: 60, opacity: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '#cats', start: 'top 75%' } });
  let cycle;
  $$('.cats__row a').forEach((a) => {
    const imgs = a.dataset.preview.split(',').map((h) => byHandle(h)).filter(Boolean).map((p) => p.img(480));
    let warmed = false; // preload this row's previews on first hover only
    a.addEventListener('mouseenter', () => {
      if (!warmed) { warmed = true; imgs.forEach((s) => { const i = new Image(); i.src = s; }); }
      let k = 0; const pim = $('img', preview); pim.src = imgs[0]; preview.classList.add('is-on');
      clearInterval(cycle); cycle = setInterval(() => { k = (k + 1) % imgs.length; pim.src = imgs[k]; }, 650);
    });
    a.addEventListener('mouseleave', () => { preview.classList.remove('is-on'); clearInterval(cycle); });
  });
  // On touch: highlight the row in view
  if (isTouch) $$('.cats__row').forEach((r) => ScrollTrigger.create({ trigger: r, start: 'top 55%', end: 'bottom 45%', toggleClass: 'is-active' }));

  /* ---------- About: word-by-word reveal ---------- */
  const about = $('#aboutText');
  const wrapWords = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) frag.appendChild(document.createTextNode(t));
          else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.appendChild(s); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) wrapWords(n);
    });
  };
  wrapWords(about);
  const words = $$('.w', about);
  ScrollTrigger.create({
    trigger: about, start: 'top 80%', end: 'bottom 45%', scrub: true,
    onUpdate: (s) => { const n = Math.round(s.progress * words.length); words.forEach((w, i) => (w.style.opacity = i < n ? 1 : '')); },
  });

  // Dots canvas (repel from cursor)
  const cv = $('#dots'), ctx = cv.getContext('2d');
  let W, H, dots = [], mouse = { x: -999, y: -999 };
  const resize = () => {
    const dpr = Math.min(devicePixelRatio, 2);
    W = cv.offsetWidth; H = cv.offsetHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round((W * H) / 26000);
    dots = Array.from({ length: n }, () => { const x = Math.random() * W, y = Math.random() * H; return { x, y, ox: x, oy: y, r: 6 + Math.random() * 5, t: Math.random() * 6.28 }; });
  };
  resize(); addEventListener('resize', resize);
  cv.parentElement.addEventListener('mousemove', (e) => { const b = cv.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; });
  cv.parentElement.addEventListener('mouseleave', () => (mouse.x = mouse.y = -999));
  let aboutVisible = false;
  ScrollTrigger.create({ trigger: '#about', start: 'top bottom', end: 'bottom top', onToggle: (s) => (aboutVisible = s.isActive) });
  gsap.ticker.add(() => {
    if (!aboutVisible) return;
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#ff4d2e';
    dots.forEach((d) => {
      d.t += 0.01;
      const tx = d.ox + Math.sin(d.t) * 8, ty = d.oy + Math.cos(d.t * 0.8) * 8;
      const dx = d.x - mouse.x, dy = d.y - mouse.y, dist = Math.hypot(dx, dy);
      if (dist < 140) { const f = (140 - dist) / 140; d.x += (dx / dist) * f * 14; d.y += (dy / dist) * f * 14; }
      d.x += (tx - d.x) * 0.06; d.y += (ty - d.y) * 0.06;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    });
  });

  /* ---------- Lookbook ---------- */
  const lookHandles = ['mirchi', 'kat-kat-1', 'fifth-avenue', 'noir-wave', 'miami-vice', 'golden-bloom', 'teddy-bear', 'forever', 'rusty'];
  const track = $('#lookTrack');
  track.innerHTML = lookHandles.map((h, i) => {
    const p = byHandle(h);
    return `<a class="look__item${i === 0 ? ' is-active' : ''}" href="${p.url}" data-cursor="Shop">
      <span class="look__name">${p.title}</span>
      <span class="look__media"><img src="${p.img(900)}" alt="${p.title}" loading="lazy" /></span>
      <span class="look__meta">${rs(p.price)} →</span></a>`;
  }).join('');
  const lookItems = $$('.look__item', track);
  const setActive = (idx) => lookItems.forEach((el, i) => el.classList.toggle('is-active', i === idx));
  const mm = gsap.matchMedia();
  mm.add('(min-width: 721px)', () => {
    const st = ScrollTrigger.create({
      trigger: '#lookPin', start: 'top top', end: () => '+=' + innerHeight * lookItems.length * 0.45, pin: true,
      onUpdate: (s) => setActive(Math.min(lookItems.length - 1, Math.floor(s.progress * lookItems.length))),
    });
    lookItems.forEach((el, i) => el.addEventListener('mouseenter', () => {
      // jump scroll to that item for direct hover interaction
      lenis.scrollTo(st.start + (st.end - st.start) * ((i + 0.5) / lookItems.length), { duration: 1 });
    }));
    return () => st.kill();
  });
  // Mobile: pin the lookbook and move through the shirts one by one as you scroll down
  mm.add('(max-width: 720px)', () => {
    const n = lookItems.length;
    const step = () => lookItems[1].offsetLeft - lookItems[0].offsetLeft;
    const tw = gsap.to(track, {
      x: () => -(n - 1) * step(), ease: 'none',
      scrollTrigger: {
        trigger: '#lookPin', start: 'top top', end: () => '+=' + innerHeight * (n - 1) * 0.7,
        pin: true, scrub: 0.5, invalidateOnRefresh: true,
        snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.5 }, ease: 'power1.inOut' },
        onUpdate: (s) => setActive(Math.round(s.progress * (n - 1))),
      },
    });
    return () => { tw.scrollTrigger?.kill(); tw.kill(); gsap.set(track, { x: 0 }); };
  });

  gsap.from('.look__title, .shop__title, .look__head .label', { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '#look', start: 'top 80%' } });

  /* ---------- Marquee ---------- */
  const mq = $('#marquee');
  const chunk = ['<b>New arrival</b>', '<em>made on order</em>', '<span>Best sellers</span>', '<b>Printed shirts</b>', '<em>classic trousers</em>', '<span>Surat, India</span>']
    .map((s) => `${s}<i>✶</i>`).join('');
  mq.innerHTML = chunk + chunk + chunk + chunk;
  const mqTween = gsap.to(mq, { xPercent: -50, duration: 30, ease: 'none', repeat: -1 });
  ScrollTrigger.create({ trigger: '.marquee', onUpdate: (s) => gsap.to(mqTween, { timeScale: s.direction * (1 + Math.min(Math.abs(s.getVelocity()) / 400, 4)), duration: 0.4, overwrite: true }) });

  /* ---------- Shop grid ---------- */
  const grid = $('#grid');
  const badge = (p) => p.compare && p.compare > p.price ? `<span class="card__badge">−${Math.round((1 - p.price / p.compare) * 100)}%</span>`
    : p.tag === 'New Arrival' ? '<span class="card__badge card__badge--new">New</span>'
    : p.tag === 'Best Seller' ? '<span class="card__badge card__badge--best">Best seller</span>' : '';
  const render = (filter) => {
    const list = PRODUCTS.filter((p) => p.tag === filter || (filter === 'Sale' && p.compare && p.compare > p.price && p.tag !== 'Trouser')).slice(0, 8);
    grid.innerHTML = list.map((p) => {
      const inStock = p.sizes.filter((z) => z.ok);
      const meta = [p.sleeve, p.tag === 'Trouser' ? 'Wide leg' : 'Relaxed fit'].filter(Boolean).join(' · ');
      const note = inStock.length === 0 ? '<span class="card__note">Sold out</span>'
        : inStock.length === 1 && p.sizes.length > 1 ? `<span class="card__note">Only ${inStock[0].label} left</span>` : '';
      const sizes = p.sizes.map((z) => z.ok
        ? `<a href="${addUrl(z.id)}" class="card__size" aria-label="Add ${p.title}, size ${z.label}, to bag">${z.label}</a>`
        : `<span class="card__size is-out" aria-label="Size ${z.label} sold out">${z.label}</span>`).join('');
      return `<article class="card">
      <a class="card__link" href="${p.url}" data-cursor="View">
        <div class="card__media">${badge(p)}<img src="${p.img(600)}" alt="${p.title}" loading="lazy" /><img src="${p.img2(600)}" alt="" loading="lazy" /></div>
        <div class="card__row"><span class="card__title">${p.title}</span><span class="card__price">${p.compare && p.compare > p.price ? `<s>${rs(p.compare)}</s>` : ''}${rs(p.price)}</span></div>
        <div class="card__sub"><span>${meta}</span>${note}</div>
      </a>
      ${inStock.length ? `<div class="card__quick"><span class="card__quick-label">Quick add</span>${sizes}</div>` : ''}
    </article>`;
    }).join('');
    gsap.from($$('.card', grid), { y: 40, opacity: 0, duration: 0.9, stagger: 0.05, ease: 'expo.out' });
    ScrollTrigger.refresh();
  };
  render('New Arrival');
  $$('#tabs button').forEach((b) => b.addEventListener('click', () => {
    $$('#tabs button').forEach((x) => x.classList.toggle('is-active', x === b));
    render(b.dataset.filter);
  }));

  /* ---------- CTA ---------- */
  gsap.from('.cta__title .line > span', { yPercent: 110, duration: 1.2, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.cta__title', start: 'top 80%' } });
  const stickers = $$('.sticker');
  gsap.from(stickers, { scale: 0, rotate: () => gsap.utils.random(-60, 60), duration: 1.2, stagger: 0.08, ease: 'back.out(1.7)', scrollTrigger: { trigger: '#cta', start: 'top 60%' } });
  stickers.forEach((s) => gsap.to(s, { yPercent: -80 * +s.dataset.depth, ease: 'none', scrollTrigger: { trigger: '#cta', start: 'top bottom', end: 'bottom top', scrub: true } }));
  if (!isTouch) {
    const sq2 = stickers.map((s) => ({ x: gsap.quickTo(s, 'x', { duration: 1, ease: 'power3' }), y: gsap.quickTo(s, 'y', { duration: 1, ease: 'power3' }) }));
    $('#cta').addEventListener('mousemove', (e) => {
      const mx = e.clientX / innerWidth - 0.5, my = e.clientY / innerHeight - 0.5;
      stickers.forEach((s, i) => { const d = +s.dataset.depth; sq2[i].x(mx * 80 * d); sq2[i].y(my * 80 * d); });
    });
  }

  /* ---------- Footer fan ---------- */
  const fanHandles = ['blah-blah', 'pebble', 'artistic', 'heat-wave', 'golden-bloom', 'breeze', 'lucky-star'];
  $('#fan').innerHTML = fanHandles.map((h, i) => {
    const p = byHandle(h), k = i - 3;
    return `<a class="fan__card" href="${p.url}" data-cursor="${p.title}" style="--k:${k};--a:${Math.abs(k)};z-index:${10 - Math.abs(k)}"><img src="${p.img(500)}" alt="${p.title}" loading="lazy" /></a>`;
  }).join('');
  gsap.from('#fan', { yPercent: 30, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.footer', start: 'top 80%', toggleActions: 'play none none reverse' } });
  // Spread the fan open as it scrolls into view (works on touch screens, where hover doesn't exist)
  ScrollTrigger.create({ trigger: '#fan', start: 'top 85%', end: 'center 55%', scrub: true,
    onUpdate: (s) => $('#fan').style.setProperty('--open', s.progress.toFixed(3)) });
  gsap.from('.footer__giant', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: '.footer__giant', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  /* ---------- Newsletter (preview only: no backend on this static page) ---------- */
  $$('form.news').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    $('.news__copy', f).innerHTML = '<strong>Preview only</strong><br />Sign-up goes live with the Shopify theme.';
  }));

  /* ---------- Announcement bar ---------- */
  const at = $('#announceTrack');
  at.innerHTML += at.innerHTML;
  gsap.to(at, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
  ScrollTrigger.create({ start: 40, end: 'max', onToggle: (s) => document.body.classList.toggle('is-scrolled', s.isActive) });

  /* ---------- Scroll progress (thin line at the top) ---------- */
  const prog = document.createElement('i'); prog.className = 'progress'; document.body.appendChild(prog);
  gsap.to(prog, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  /* ---------- Magnetic buttons (desktop) ---------- */
  if (!isTouch && !reduce) {
    $$('.btn, .cta__pill, .footer__top').forEach((b) => {
      const mx = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'power3' }), my = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'power3' });
      b.addEventListener('mousemove', (e) => { const r = b.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.25); my((e.clientY - r.top - r.height / 2) * 0.35); });
      b.addEventListener('mouseleave', () => { mx(0); my(0); });
    });
  }

  /* ---------- Perks ---------- */
  gsap.from('.perks__list li', { y: 50, opacity: 0, duration: 1.1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '#perks', start: 'top 80%' } });

  /* ---------- Mobile menu ---------- */
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    $('#burger').setAttribute('aria-expanded', open); $('#menu').setAttribute('aria-hidden', !open);
    open ? lenis.stop() : lenis.start();
  };
  $('#burger').addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('#menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false); });

  if (reduce) { lenis.destroy(); }
})();
