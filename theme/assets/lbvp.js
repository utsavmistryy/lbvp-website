/* LBVP Loop theme — interactions (GSAP + ScrollTrigger + Lenis) */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const cfg = window.LBVP || {};
  const design = !!(window.Shopify && Shopify.designMode);
  const isTouch = matchMedia('(hover: none), (pointer: coarse)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ---------------- Smooth scroll ---------------- */
  let lenis = null;
  if (hasGsap && cfg.smooth && !design && !reduce && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const lockScroll = (on) => { if (lenis) on ? lenis.stop() : lenis.start(); document.documentElement.style.overflow = on ? 'hidden' : ''; };

  /* ---------------- Cursor ---------------- */
  const cursor = $('#cursor'), clabel = $('#cursorLabel'), preview = $('#preview');
  if (cursor && hasGsap && !isTouch) {
    const cx = gsap.quickTo(cursor, 'x', { duration: 0.25, ease: 'power3' }), cy = gsap.quickTo(cursor, 'y', { duration: 0.25, ease: 'power3' });
    const px = gsap.quickTo(preview, 'x', { duration: 0.7, ease: 'power3' }), py = gsap.quickTo(preview, 'y', { duration: 0.7, ease: 'power3' });
    addEventListener('mousemove', (e) => { cx(e.clientX); cy(e.clientY); px(e.clientX); py(e.clientY); });
    document.addEventListener('mouseover', (e) => {
      const lab = e.target.closest('[data-cursor]');
      const hov = e.target.closest('a, button, summary, label, select');
      cursor.classList.toggle('is-label', !!lab);
      cursor.classList.toggle('is-hover', !!hov && !lab);
      clabel.textContent = lab ? lab.dataset.cursor : '';
    });
  } else document.body.classList.add('no-cursor');

  /* ---------------- Mobile menu ---------------- */
  const burger = $('#burger');
  if (burger) {
    burger.addEventListener('click', () => {
      const open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open); lockScroll(open);
    });
    $$('#menu a').forEach((a) => a.addEventListener('click', () => { document.body.classList.remove('menu-open'); lockScroll(false); }));
  }

  /* ---------------- Announcement bar, scroll progress, magnetic buttons ---------------- */
  const at = $('[data-announce]');
  if (at) {
    at.innerHTML += at.innerHTML;
    if (hasGsap && !reduce) gsap.to(at, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
  }
  const onScrollY = () => document.body.classList.toggle('is-scrolled', scrollY > 40);
  addEventListener('scroll', onScrollY, { passive: true }); onScrollY();
  if (hasGsap && !design) {
    const prog = document.createElement('i'); prog.className = 'progress'; document.body.appendChild(prog);
    gsap.to(prog, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  }
  if (hasGsap && !isTouch && !reduce) {
    document.addEventListener('mousemove', (e) => {
      const b = e.target.closest('.btn, .cta__pill');
      if (!b) return;
      if (!b._mag) b._mag = { x: gsap.quickTo(b, 'x', { duration: 0.6, ease: 'power3' }), y: gsap.quickTo(b, 'y', { duration: 0.6, ease: 'power3' }) };
      const r = b.getBoundingClientRect();
      b._mag.x((e.clientX - r.left - r.width / 2) * 0.25); b._mag.y((e.clientY - r.top - r.height / 2) * 0.35);
    });
    document.addEventListener('mouseout', (e) => { const b = e.target.closest('.btn, .cta__pill'); if (b && b._mag && !b.contains(e.relatedTarget)) { b._mag.x(0); b._mag.y(0); } });
  }

  /* ---------------- Section initialisers ---------------- */
  const inits = {};
  const cleanups = new Map();

  inits.hero = (root) => {
    const floats = $$('.float', root);
    const sq = $('.hero__squiggle-path', root);
    const strip = $('#strip');
    if (!hasGsap) return;
    const state = floats.map(() => ({ dx: 0, dy: 0, px: 0, py: 0 }));
    const set = floats.map((el) => ({ x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }) }));
    const apply = (i) => { set[i].x(state[i].dx + state[i].px); set[i].y(state[i].dy + state[i].py); };
    const onMove = (e) => {
      const mx = e.clientX / innerWidth - 0.5, my = e.clientY / innerHeight - 0.5;
      floats.forEach((el, i) => { const d = +el.dataset.depth || 0; state[i].px = -mx * 60 * d; state[i].py = -my * 60 * d; apply(i); });
    };
    if (!isTouch) root.addEventListener('mousemove', onMove);

    // Drag (disabled in the theme editor so blocks stay selectable)
    if (!design) floats.forEach((el, i) => {
      let sx, sy, ox, oy, moved = false;
      el.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault(); el.setPointerCapture(e.pointerId); moved = false;
        sx = e.clientX; sy = e.clientY; ox = state[i].dx; oy = state[i].dy; el.style.zIndex = 20;
      });
      el.addEventListener('pointermove', (e) => {
        if (!el.hasPointerCapture(e.pointerId)) return;
        const ddx = e.clientX - sx, ddy = e.clientY - sy;
        if (Math.abs(ddx) + Math.abs(ddy) > 4) moved = true;
        state[i].dx = ox + ddx; state[i].dy = oy + ddy; apply(i);
      });
      el.addEventListener('pointerup', () => { el.style.zIndex = ''; });
      el.addEventListener('click', (e) => { if (moved) e.preventDefault(); });
    });

    let len = 0;
    if (sq) { len = sq.getTotalLength(); gsap.set(sq, { strokeDasharray: len, strokeDashoffset: reduce ? 0 : len }); }

    const tl = gsap.timeline({ scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true } });
    floats.forEach((el) => tl.to(el.firstElementChild, { yPercent: -60 * (+el.dataset.depth || 0) - 20, rotate: `+=${(Math.random() - 0.5) * 40}`, ease: 'none' }, 0));
    tl.to($('.hero__squiggle', root), { scale: 1.25, opacity: 0.3, ease: 'none' }, 0)
      .to($$('.hero__title, .hero__side', root), { yPercent: -60, opacity: 0, ease: 'none' }, 0);

    let stripST;
    if (strip) stripST = ScrollTrigger.create({ trigger: root, start: 'bottom 70%', endTrigger: 'footer', end: 'top 30%', onToggle: (s) => strip.classList.toggle('is-on', s.isActive) });

    const playIntro = () => {
      if (reduce) return;
      const it = gsap.timeline();
      if (sq) it.to(sq, { strokeDashoffset: 0, duration: 2.2, ease: 'power3.inOut' }, 0);
      it.from(floats, { scale: 0, opacity: 0, rotate: () => gsap.utils.random(-40, 40), duration: 1.2, stagger: 0.06, ease: 'back.out(1.6)' }, 0.2)
        .from($$('.hero__title .line > span', root), { yPercent: 110, duration: 1.1, stagger: 0.1, ease: 'expo.out' }, 0.6)
        .from($$('.hero__side, .hero__scroll', root), { opacity: 0, duration: 0.8 }, 1);
    };
    runLoader(root, playIntro);

    return () => { root.removeEventListener('mousemove', onMove); tl.scrollTrigger && tl.scrollTrigger.kill(); tl.kill(); stripST && stripST.kill(); };
  };

  function runLoader(root, then) {
    const loader = $('#loader');
    const seen = (() => { try { return sessionStorage.getItem('lbvp-intro'); } catch (e) { return null; } })();
    if (!loader || design || seen || !hasGsap) {
      if (loader) loader.remove();
      document.body.classList.remove('is-loading');
      then(); return;
    }
    lockScroll(true);
    const imgs = $$('img', root);
    const count = $('#loaderCount');
    const c = { v: 0 };
    let n = 0, done = false;
    const tick = () => { n++; gsap.to(c, { v: (n / Math.max(imgs.length, 1)) * 90, duration: 0.4, onUpdate: () => (count.textContent = Math.round(c.v)) }); if (n >= imgs.length) finish(); };
    const finish = () => {
      if (done) return; done = true;
      gsap.to(c, { v: 100, duration: 0.5, onUpdate: () => (count.textContent = Math.round(c.v)), onComplete: () => {
        gsap.to(loader, { yPercent: -100, duration: 1.1, ease: 'expo.inOut', onComplete: () => {
          loader.remove(); document.body.classList.remove('is-loading'); lockScroll(false); ScrollTrigger.refresh();
          try { sessionStorage.setItem('lbvp-intro', '1'); } catch (e) {}
        } });
        gsap.delayedCall(0.5, then);
      } });
    };
    if (!imgs.length) finish();
    imgs.forEach((im) => (im.complete ? tick() : im.addEventListener('load', tick, { once: true }) || im.addEventListener('error', tick, { once: true })));
    setTimeout(finish, 4500);
  }

  inits.categories = (root) => {
    const rows = $$('.cats__row a', root);
    let tw;
    if (hasGsap && !reduce) tw = gsap.from(rows, { yPercent: 60, opacity: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: root, start: 'top 75%' } });
    let cycle;
    if (preview && !isTouch) rows.forEach((a) => {
      const imgs = (a.dataset.preview || '').split('|').filter(Boolean);
      if (!imgs.length) return;
      imgs.forEach((s) => { const i = new Image(); i.src = s; });
      a.addEventListener('mouseenter', () => {
        let k = 0; const pim = $('img', preview); pim.src = imgs[0]; preview.classList.add('is-on');
        clearInterval(cycle); cycle = setInterval(() => { k = (k + 1) % imgs.length; pim.src = imgs[k]; }, 650);
      });
      a.addEventListener('mouseleave', () => { preview.classList.remove('is-on'); clearInterval(cycle); });
    });
    const sts = [];
    if (isTouch && hasGsap) $$('.cats__row', root).forEach((r) => sts.push(ScrollTrigger.create({ trigger: r, start: 'top 55%', end: 'bottom 45%', toggleClass: 'is-active' })));
    return () => { clearInterval(cycle); tw && tw.scrollTrigger && tw.scrollTrigger.kill(); sts.forEach((s) => s.kill()); };
  };

  inits.about = (root) => {
    const text = $('.about__text', root);
    const wrap = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) f.appendChild(document.createTextNode(t));
          else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; f.appendChild(s); }
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1) wrap(n);
    });
    let st, visST;
    if (text && hasGsap && !reduce) {
      wrap(text);
      const words = $$('.w', text);
      st = ScrollTrigger.create({ trigger: text, start: 'top 80%', end: 'bottom 45%', scrub: true,
        onUpdate: (s) => { const n = Math.round(s.progress * words.length); words.forEach((w, i) => (w.style.opacity = i < n ? 1 : '')); } });
    } else if (text) text.classList.add('is-static');

    const cv = $('.about__dots', root);
    if (!cv || reduce) return () => st && st.kill();
    const ctx = cv.getContext('2d');
    const color = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#ff4d2e';
    let W, H, dots = [], visible = false; const mouse = { x: -999, y: -999 };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 2);
      W = cv.offsetWidth; H = cv.offsetHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((W * H) / 26000);
      dots = Array.from({ length: n }, () => { const x = Math.random() * W, y = Math.random() * H; return { x, y, ox: x, oy: y, r: 6 + Math.random() * 5, t: Math.random() * 6.28 }; });
    };
    resize(); addEventListener('resize', resize);
    const mm = (e) => { const b = cv.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; };
    const ml = () => (mouse.x = mouse.y = -999);
    root.addEventListener('mousemove', mm); root.addEventListener('mouseleave', ml);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); io.observe(root);
    let raf;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      ctx.clearRect(0, 0, W, H); ctx.fillStyle = color;
      for (const d of dots) {
        d.t += 0.01;
        const tx = d.ox + Math.sin(d.t) * 8, ty = d.oy + Math.cos(d.t * 0.8) * 8;
        const dx = d.x - mouse.x, dy = d.y - mouse.y, dist = Math.hypot(dx, dy) || 1;
        if (dist < 140) { const f = (140 - dist) / 140; d.x += (dx / dist) * f * 14; d.y += (dy / dist) * f * 14; }
        d.x += (tx - d.x) * 0.06; d.y += (ty - d.y) * 0.06;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.2832); ctx.fill();
      }
    };
    loop();
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', resize); st && st.kill(); };
  };

  inits.lookbook = (root) => {
    const pin = $('.look__pin', root);
    const items = $$('.look__item', root);
    const setActive = (idx) => items.forEach((el, i) => el.classList.toggle('is-active', i === idx));
    if (!hasGsap || !items.length) return;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 721px)', () => {
      const st = ScrollTrigger.create({
        trigger: pin, start: 'top top', end: () => '+=' + innerHeight * items.length * 0.45, pin: true,
        onUpdate: (s) => setActive(Math.min(items.length - 1, Math.floor(s.progress * items.length))),
      });
      const handlers = items.map((el, i) => {
        const h = () => {
          const y = st.start + (st.end - st.start) * ((i + 0.5) / items.length);
          lenis ? lenis.scrollTo(y, { duration: 1 }) : setActive(i);
        };
        el.addEventListener('mouseenter', h); return h;
      });
      return () => { st.kill(); items.forEach((el, i) => el.removeEventListener('mouseenter', handlers[i])); };
    });
    // Mobile: pin the lookbook and move through the products one by one as you scroll down
    mm.add('(max-width: 720px)', () => {
      const track = $('.look__track', root);
      const n = items.length;
      if (n < 2) return;
      const step = () => items[1].offsetLeft - items[0].offsetLeft;
      const tw = gsap.to(track, {
        x: () => -(n - 1) * step(), ease: 'none',
        scrollTrigger: {
          trigger: pin, start: 'top top', end: () => '+=' + innerHeight * (n - 1) * 0.7,
          pin: true, scrub: 0.5, invalidateOnRefresh: true,
          snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.5 }, ease: 'power1.inOut' },
          onUpdate: (s) => setActive(Math.round(s.progress * (n - 1))),
        },
      });
      return () => { tw.scrollTrigger?.kill(); tw.kill(); gsap.set(track, { x: 0 }); };
    });
    const tw = reduce ? null : gsap.from($$('.look__title, .look__head .label', root), { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: root, start: 'top 80%' } });
    return () => { mm.revert(); tw && tw.scrollTrigger && tw.scrollTrigger.kill(); };
  };

  inits.marquee = (root) => {
    const track = $('.marquee__track', root);
    if (!hasGsap || !track || reduce) return;
    const tw = gsap.to(track, { xPercent: -50, duration: 30, ease: 'none', repeat: -1 });
    const st = ScrollTrigger.create({ trigger: root, onUpdate: (s) => gsap.to(tw, { timeScale: s.direction * (1 + Math.min(Math.abs(s.getVelocity()) / 400, 4)), duration: 0.4, overwrite: true }) });
    return () => { tw.kill(); st.kill(); };
  };

  inits['shop-tabs'] = (root) => {
    const tabs = $$('[data-tab]', root), panels = $$('[data-panel]', root);
    tabs.forEach((b) => b.addEventListener('click', () => {
      tabs.forEach((x) => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-selected', x === b); });
      panels.forEach((p) => (p.hidden = p.dataset.panel !== b.dataset.tab));
      const shown = panels.find((p) => !p.hidden);
      if (hasGsap && shown && !reduce) gsap.from($$('.card', shown), { y: 40, opacity: 0, duration: 0.9, stagger: 0.05, ease: 'expo.out' });
      hasGsap && ScrollTrigger.refresh();
    }));
    let tw;
    if (hasGsap && !reduce) tw = gsap.from($$('.shop__title, .shop__head .label', root), { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: root, start: 'top 80%' } });
    return () => tw && tw.scrollTrigger && tw.scrollTrigger.kill();
  };

  inits.perks = (root) => {
    if (!hasGsap || reduce) return;
    const t = gsap.from($$('.perks__list li', root), { y: 50, opacity: 0, duration: 1.1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: root, start: 'top 80%' } });
    return () => { t.scrollTrigger?.kill(); t.kill(); };
  };

  inits.cta = (root) => {
    if (!hasGsap || reduce) return;
    const stickers = $$('.sticker', root);
    const kills = [];
    const t1 = gsap.from($$('.cta__title .line > span', root), { yPercent: 110, duration: 1.2, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: root, start: 'top 70%' } });
    const t2 = gsap.from(stickers, { scale: 0, rotate: () => gsap.utils.random(-60, 60), duration: 1.2, stagger: 0.08, ease: 'back.out(1.7)', scrollTrigger: { trigger: root, start: 'top 60%' } });
    kills.push(t1, t2);
    stickers.forEach((s) => kills.push(gsap.to(s, { yPercent: -80 * (+s.dataset.depth || 0), ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: true } })));
    let onMove;
    if (!isTouch) {
      const q = stickers.map((s) => ({ x: gsap.quickTo(s, 'x', { duration: 1, ease: 'power3' }), y: gsap.quickTo(s, 'y', { duration: 1, ease: 'power3' }) }));
      onMove = (e) => { const mx = e.clientX / innerWidth - 0.5, my = e.clientY / innerHeight - 0.5; stickers.forEach((s, i) => { const d = +s.dataset.depth || 0; q[i].x(mx * 80 * d); q[i].y(my * 80 * d); }); };
      root.addEventListener('mousemove', onMove);
    }
    return () => { onMove && root.removeEventListener('mousemove', onMove); kills.forEach((k) => { k.scrollTrigger && k.scrollTrigger.kill(); k.kill(); }); };
  };

  inits.footer = (root) => {
    if (!hasGsap || reduce) return;
    const fan = $('#fan', root);
    const kills = [];
    if (fan) {
      kills.push(gsap.from(fan, { yPercent: 30, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: root, start: 'top 80%', toggleActions: 'play none none reverse' } }));
      // Spread the fan open as it scrolls into view (works on touch screens, where hover doesn't exist)
      const st = ScrollTrigger.create({ trigger: fan, start: 'top 85%', end: 'center 55%', scrub: true,
        onUpdate: (s) => fan.style.setProperty('--open', s.progress.toFixed(3)) });
      kills.push({ kill: () => st.kill() });
    }
    const giant = $('.footer__giant', root);
    if (giant) kills.push(gsap.from(giant, { yPercent: 40, ease: 'none', scrollTrigger: { trigger: giant, start: 'top bottom', end: 'bottom bottom', scrub: true } }));
    return () => kills.forEach((k) => { k.scrollTrigger && k.scrollTrigger.kill(); k.kill(); });
  };

  inits.recs = (root) => {
    if (root.children.length || !root.dataset.url) return;
    fetch(root.dataset.url).then((r) => r.text()).then((html) => {
      const d = new DOMParser().parseFromString(html, 'text/html');
      const inner = d.querySelector('[data-section-type="recs"]');
      if (inner) root.innerHTML = inner.innerHTML;
      hasGsap && ScrollTrigger.refresh();
    }).catch(() => {});
  };

  /* ---------------- Product form ---------------- */
  inits.product = (root) => {
    const form = $('[data-product-form]', root);
    const jsonEl = $('[data-product-json]', root);
    if (!form || !jsonEl) return;
    const product = JSON.parse(jsonEl.textContent);
    const idInput = $('[data-variant-id]', form);
    const addBtn = $('[data-add-button]', form), addText = $('[data-add-text]', form);
    const priceEl = $('[data-product-price]', root);
    const errEl = $('[data-form-error]', form);
    const money = (cents) => {
      const fmt = (window.Shopify && Shopify.currency && Shopify.currency.active) || '';
      try { return new Intl.NumberFormat(document.documentElement.lang || 'en-IN', { style: 'currency', currency: fmt || 'INR' }).format(cents / 100); }
      catch (e) { return (cents / 100).toFixed(2); }
    };
    const update = () => {
      const chosen = $$('fieldset[data-option-index]', form).map((fs) => { const c = $('input:checked', fs); return c ? c.value : null; });
      $$('fieldset[data-option-index]', form).forEach((fs, i) => { const l = $('[data-option-value]', fs); if (l) l.textContent = chosen[i] || ''; });
      const v = product.variants.find((x) => x.options.every((o, i) => o === chosen[i]));
      if (!v) { addBtn.disabled = true; addText.textContent = cfg.strings.unavailable; return; }
      idInput.value = v.id;
      addBtn.disabled = !v.available;
      addText.textContent = v.available ? cfg.strings.addToCart : cfg.strings.soldOut;
      if (priceEl) priceEl.innerHTML = `<span class="price${v.compare_at_price > v.price ? ' price--sale' : ''}">${v.compare_at_price > v.price ? `<s>${money(v.compare_at_price)}</s> ` : ''}<span>${money(v.price)}</span></span>`;
      if (v.featured_media) { const m = $(`[data-media-id="${v.featured_media.id}"]`, root); if (m && innerWidth > 989) m.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      const url = new URL(location.href); url.searchParams.set('variant', v.id); history.replaceState({}, '', url);
    };
    form.addEventListener('change', (e) => { if (e.target.name && e.target.name.startsWith('option-')) update(); });

    const qty = $('[data-qty] input', form);
    $('[data-qty-minus]', form)?.addEventListener('click', () => (qty.value = Math.max(1, (+qty.value || 1) - 1)));
    $('[data-qty-plus]', form)?.addEventListener('click', () => (qty.value = (+qty.value || 1) + 1));

    form.addEventListener('submit', async (e) => {
      if (!settingsDrawer()) return; // fall back to normal POST → /cart
      e.preventDefault();
      errEl.hidden = true; addBtn.classList.add('is-busy');
      try {
        const res = await fetch(cfg.routes.cart_add_url + '.js', { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.description || data.message || 'Error');
        await refreshCart(true);
      } catch (err) { errEl.textContent = err.message; errEl.hidden = false; }
      addBtn.classList.remove('is-busy');
    });
  };
  const settingsDrawer = () => !!$('[data-cart-drawer]') && cfg.cartDrawer !== false;

  /* ---------------- Cart drawer & cart page ---------------- */
  const drawer = $('[data-cart-drawer]');
  const openDrawer = () => { if (!drawer) return; drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); lockScroll(true); };
  const closeDrawer = () => { if (!drawer) return; drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); lockScroll(false); };

  async function refreshCart(open) {
    const onCartPage = document.body.classList.contains('template-cart');
    const ids = ['cart-drawer'];
    const pageSection = $('[data-section-type="cart-page"]');
    if (onCartPage && pageSection) ids.push(pageSection.closest('.shopify-section').id.replace('shopify-section-', ''));
    const res = await fetch(`${location.pathname}?sections=${ids.join(',')}`);
    const json = await res.json();
    const parse = (html) => new DOMParser().parseFromString(html, 'text/html');
    if (json['cart-drawer'] && drawer) {
      const d = parse(json['cart-drawer']);
      const fresh = d.querySelector('[data-cart-drawer]');
      const wasOpen = drawer.classList.contains('is-open');
      drawer.innerHTML = fresh.innerHTML;
      if (wasOpen) drawer.classList.add('is-open');
      const n = d.querySelector('[data-cart-count-value]')?.textContent || '0';
      $$('[data-cart-count]').forEach((el) => (el.textContent = n));
    }
    if (ids[1] && json[ids[1]]) {
      const d = parse(json[ids[1]]);
      const fresh = d.querySelector('[data-section-type="cart-page"]');
      if (fresh) pageSection.innerHTML = fresh.innerHTML;
    }
    if (open && !onCartPage) openDrawer();
  }

  document.addEventListener('click', async (e) => {
    const opener = e.target.closest('[data-cart-open]');
    if (opener && drawer && !document.body.classList.contains('template-cart')) { e.preventDefault(); openDrawer(); return; }
    if (e.target.closest('[data-cart-close]')) { closeDrawer(); return; }
    const quick = e.target.closest('[data-quick-add]');
    if (quick) {
      e.preventDefault();
      if (quick.classList.contains('is-busy')) return;
      quick.classList.add('is-busy');
      try {
        const res = await fetch(cfg.routes.cart_add_url + '.js', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ items: [{ id: +quick.dataset.quickAdd, quantity: 1 }] }),
        });
        if (!res.ok) throw new Error((await res.json()).description || 'Error');
        if (settingsDrawer()) { await refreshCart(true); quick.classList.add('is-added'); setTimeout(() => quick.classList.remove('is-added'), 1600); }
        else location.href = cfg.routes.cart_url;
      } catch (err) { quick.title = err.message; quick.classList.add('is-error'); setTimeout(() => quick.classList.remove('is-error'), 2000); }
      quick.classList.remove('is-busy');
      return;
    }
    const change = e.target.closest('[data-line-change]');
    if (change) {
      e.preventDefault();
      const line = change.closest('[data-line]');
      line.classList.add('is-busy');
      await fetch(cfg.routes.cart_change_url + '.js', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ line: +line.dataset.line, quantity: +change.dataset.lineChange }),
      });
      await refreshCart(false);
    }
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeDrawer(); document.body.classList.remove('menu-open'); } });

  /* ---------------- Boot + theme editor ---------------- */
  const initSection = (root) => {
    const type = root.dataset.sectionType;
    if (!inits[type]) return;
    const prev = cleanups.get(root); if (prev) prev();
    const c = inits[type](root);
    if (typeof c === 'function') cleanups.set(root, c);
  };
  const boot = () => {
    $$('[data-section-type]').forEach(initSection);
    if (!$('[data-section-type="hero"]')) { document.body.classList.remove('is-loading'); $('#loader')?.remove(); }
    hasGsap && ScrollTrigger.refresh();
  };
  boot();

  document.addEventListener('shopify:section:load', (e) => {
    $$('[data-section-type]', e.target).forEach(initSection);
    hasGsap && ScrollTrigger.refresh();
  });
  document.addEventListener('shopify:section:unload', (e) => {
    $$('[data-section-type]', e.target).forEach((r) => { const c = cleanups.get(r); if (c) c(); cleanups.delete(r); });
  });
  document.addEventListener('shopify:block:select', (e) => {
    const tab = e.target.closest('[data-tab]'); if (tab) tab.click();
  });
})();
