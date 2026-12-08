/* =========================================================
   MATIU Tenis y Ropa — «La Vitrina Dorada»
   JS vanilla. anime.js y Lenis son mejoras opcionales:
   la página funciona completa sin ellas.
   ========================================================= */
(() => {
  'use strict';
  window.__matiuOk = true;

  /* ---- ÚNICA constante del número de WhatsApp ---- */
  const WHATSAPP_NUMBER = '526566697577';

  const doc = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePtr = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const vh = () => window.innerHeight;
  const waUrl = (m) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(m)}`;

  /* =======================================================
     WhatsApp: todos los [data-wa] salen de la constante
     ======================================================= */
  function bindWa() {
    $$('[data-wa]').forEach((a) => {
      if (!WHATSAPP_NUMBER) { a.classList.add('gone'); return; }
      a.href = waUrl(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener';
    });
    if (!WHATSAPP_NUMBER) {
      const fb = $('#fBtn'); if (fb) fb.classList.add('gone');
      const wf = $('#waFloat'); if (wf) wf.classList.add('gone');
    }
  }
  bindWa();

  /* =======================================================
     Lenis (solo puntero fino y sin movimiento reducido)
     ======================================================= */
  let lenis = null;
  if (window.Lenis && finePtr && !reduced) {
    try {
      lenis = new window.Lenis({ lerp: 0.08 });
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    } catch (e) { lenis = null; }
  }

  /* =======================================================
     Revelados con respaldo por geometría
     ======================================================= */
  const rvEls = $$('.rv, .rvh');
  const isReady = () => doc.classList.contains('is-ready');
  function showEl(el) { el.classList.add('in'); }
  function geomCheck(force) {
    const h = vh();
    for (let i = rvEls.length - 1; i >= 0; i--) {
      const el = rvEls[i];
      if (el.classList.contains('in')) { rvEls.splice(i, 1); continue; }
      if (!isReady() && el.closest('.hero')) continue;
      const r = el.getBoundingClientRect();
      if (r.top < h * (force ? 1 : 0.92) && r.bottom > 0) { showEl(el); rvEls.splice(i, 1); }
    }
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        if (!isReady() && en.target.closest('.hero')) return;
        showEl(en.target); io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    rvEls.slice().forEach((el) => io.observe(el));
  }

  /* =======================================================
     Cargador «Coronación»
     ======================================================= */
  const loader = $('#loader');
  let readyDone = false;
  function ready() {
    if (readyDone) return;
    readyDone = true;
    doc.classList.add('is-ready');
    if (window.anime && !reduced) {
      try {
        window.anime({ targets: '.coin', opacity: [0, 1], scale: [0.6, 1], delay: window.anime.stagger(260, { start: 700 }), duration: 1000, easing: 'easeOutQuad' });
      } catch (e) { $$('.coin').forEach((c) => { c.style.opacity = ''; }); }
    }
    geomCheck();
    setTimeout(() => geomCheck(), 600);
    setTimeout(() => { geomCheck(true); rvEls.splice(0).forEach(showEl); }, 3500);
  }
  function runLoader() {
    if (!loader) { ready(); return; }
    const num = $('#ldNum');
    const dur = reduced ? 300 : 1600;
    let finished = false;
    function finish() {
      if (finished) return; finished = true;
      if (num) num.textContent = '100';
      loader.classList.add('flash');
      setTimeout(() => { loader.classList.add('out'); ready(); }, reduced ? 0 : 100);
      setTimeout(() => { loader.remove(); }, reduced ? 350 : 750);
    }
    const ease = (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);
    const t0 = performance.now();
    (function tick(now) {
      const t = clamp((now - t0) / dur);
      if (num) num.textContent = String(Math.round(ease(t) * 100)).padStart(2, '0');
      if (t < 1) requestAnimationFrame(tick); else finish();
    })(t0);
    setTimeout(finish, 2200);          // respaldo
    setTimeout(ready, 3000);           // respaldo absoluto
    if (window.anime && !reduced) $$('.coin').forEach((c) => { c.style.opacity = '0'; });
  }
  runLoader();

  /* =======================================================
     Manifiesto: partir en palabras
     ======================================================= */
  const manif = $('#manifiesto');
  let words = [];
  (function splitWords() {
    const el = $('[data-split]');
    if (!el) return;
    function walk(node) {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const s = document.createElement('span');
            s.className = 'w'; s.textContent = part;
            frag.appendChild(s); words.push(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    }
    walk(el);
  })();

  /* =======================================================
     Vitrina: scroll horizontal pinned (escritorio)
     ======================================================= */
  const hs = $('#hscroll'), track = $('#vtrack');
  const vcards = $$('.vcard', track);
  const vCount = $('#vCount'), vBar = $('#vBar');
  let hsOn = false, trackW = 0;
  function layoutHS() {
    const want = !reduced && window.innerWidth >= 1024 && doc.classList.contains('js');
    if (want) {
      hs.classList.add('hs-on'); hsOn = true;
      track.style.transform = '';
      trackW = track.scrollWidth;
      hs.style.height = Math.round(trackW - window.innerWidth + vh()) + 'px';
    } else {
      hs.classList.remove('hs-on'); hsOn = false; hs.style.height = '';
      track.style.transform = '';
      vcards.forEach((c) => c.style.setProperty('--sh', '0px'));
    }
  }

  /* =======================================================
     Bucle de scroll
     ======================================================= */
  const hdr = $('#hdr'), toTopRing = $('#toTopRing');
  const door = $('#puerta'), steps = $('#steps'), orb = $('#orb');
  const stepEls = $$('[data-step]');
  let menuOpen = false, ticking = false, lastY = window.scrollY;
  const setP = (el, p) => el.style.setProperty('--p', p.toFixed(4));

  function update() {
    ticking = false;
    const y = window.scrollY, h = vh();
    const max = doc.scrollHeight - h;
    const sp = max > 0 ? clamp(y / max) : 0;
    doc.style.setProperty('--scroll', sp.toFixed(4));
    if (toTopRing) toTopRing.style.strokeDashoffset = (132 * (1 - sp)).toFixed(1);

    if (hdr && !menuOpen) {
      if (y > h * 0.2 && y > lastY + 4) hdr.classList.add('hide');
      else if (y < lastY - 4 || y < h * 0.2) hdr.classList.remove('hide');
    }
    lastY = y;

    if (!reduced) {
      // Manifiesto
      if (manif) {
        const r = manif.getBoundingClientRect();
        if (r.bottom > -50 && r.top < h + 50) {
          const p = clamp(-r.top / (r.height - h));
          setP(manif, p);
          const pw = clamp((p - 0.1) / 0.75);
          const n = words.length;
          for (let i = 0; i < n; i++) {
            words[i].style.setProperty('--w', clamp((pw * (n + 3) - i) / 2.5).toFixed(3));
          }
        }
      }
      // Puerta
      if (door) {
        const r = door.getBoundingClientRect();
        if (r.bottom > -50 && r.top < h + 50) setP(door, clamp(-r.top / (r.height - h)));
      }
      // Vitrina horizontal
      if (hsOn) {
        const r = hs.getBoundingClientRect();
        if (r.bottom > -50 && r.top < h + 50) {
          const p = clamp(-r.top / (r.height - h));
          track.style.transform = `translate3d(${(-p * (trackW - window.innerWidth)).toFixed(1)}px,0,0)`;
          const w = window.innerWidth;
          vcards.forEach((c) => {
            if (c.classList.contains('vcard--seal')) return;
            const cr = c.getBoundingClientRect();
            const cx = cr.left + cr.width / 2;
            c.style.setProperty('--sh', (((cx - w / 2) / w) * -60).toFixed(1) + 'px');
          });
          if (vCount) vCount.textContent = String(Math.min(6, Math.floor(p * 6) + 1)).padStart(2, '0') + ' / 06';
          if (vBar) vBar.style.transform = `scaleX(${p.toFixed(3)})`;
        }
      }
      // Pasos
      if (steps) {
        const r = steps.getBoundingClientRect();
        if (r.bottom > -50 && r.top < h + 50) {
          const p = clamp((h * 0.65 - r.top) / r.height);
          setP(steps, p);
          const oy = p * r.height;
          stepEls.forEach((s) => {
            const sr = s.getBoundingClientRect();
            s.classList.toggle('lit', oy >= sr.top + sr.height / 2 - r.top - 30);
          });
        }
      }
    } else {
      stepEls.forEach((s) => s.classList.add('lit'));
    }
    geomCheck();
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* =======================================================
     Layout: recalcular en resize y al terminar de cargar
     ======================================================= */
  const chipsEl = $('#chips');
  function placeSlider() {
    if (!chipsEl) return;
    const on = $('button.on', chipsEl);
    if (!on) return;
    chipsEl.style.setProperty('--sx', on.offsetLeft + 'px');
    chipsEl.style.setProperty('--sw', on.offsetWidth + 'px');
  }
  let mqW = [0, 0];
  function measureMq() { rows.forEach((row, i) => { const g = $('.mq__g', row); mqW[i] = g ? g.getBoundingClientRect().width : 0; }); }
  function layout() { layoutHS(); placeSlider(); measureMq(); onScroll(); }
  let rz;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layout, 120); onScroll(); });
  window.addEventListener('load', () => { layout(); setTimeout(layout, 800); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);

  /* =======================================================
     Menú móvil
     ======================================================= */
  const burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    menuOpen = open;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', String(!open));
    doc.style.overflow = open ? 'hidden' : '';
    if (open) hdr.classList.remove('hide');
    if (lenis) { open ? lenis.stop() : lenis.start(); }
  }
  burger.addEventListener('click', () => setMenu(!menuOpen));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) setMenu(false); });

  /* Anclas internas */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (!href || href.length < 2) return;
    const target = $(href);
    if (!target) return;
    e.preventDefault();
    if (menuOpen) setMenu(false);
    if (lenis) lenis.scrollTo(target, { offset: -70, duration: 1.4 });
    else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  });
  $('#toTop').addEventListener('click', () => {
    if (lenis) lenis.scrollTo(0, { duration: 1.6 }); else window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });

  /* =======================================================
     Hero: polvo dorado (canvas)
     ======================================================= */
  const hero = $('#inicio');
  let heroVisible = true;
  (function dust() {
    const c = $('#dust');
    if (!c || !c.getContext) return;
    const ctx = c.getContext('2d');
    let w = 0, h = 0, dpr = 1, parts = [], mouse = { x: -999, y: -999 }, running = false, t = 0;
    function resize() {
      w = c.clientWidth; h = c.clientHeight; dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.max(1, w * dpr); c.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make() {
      const n = reduced ? 20 : (window.innerWidth < 768 ? 36 : 70);
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h, r: 0.6 + Math.random() * 1.8,
        vy: 0.15 + Math.random() * 0.4, ph: Math.random() * 6.28, a: 0.3 + Math.random() * 0.6, sp: 0.6 + Math.random() * 1.4
      }));
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (const p of parts) {
        const tw = 0.5 + 0.5 * Math.sin(t * p.sp + p.ph);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
        g.addColorStop(0, `rgba(255,233,163,${(p.a * tw).toFixed(3)})`);
        g.addColorStop(1, 'rgba(231,185,74,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, 6.2832); ctx.fill();
      }
    }
    function step() {
      if (!running) return;
      t += 0.016;
      for (const p of parts) {
        p.y -= p.vy; p.x += Math.sin(t * 0.6 + p.ph) * 0.3;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 14400) { const d = Math.sqrt(d2) || 1, f = (120 - d) / 120; p.x += (dx / d) * f * 2.2; p.y += (dy / d) * f * 2.2; }
        if (p.y < -6) { p.y = h + 6; p.x = Math.random() * w; }
        if (p.x < -6) p.x = w + 6; else if (p.x > w + 6) p.x = -6;
      }
      draw();
      requestAnimationFrame(step);
    }
    function start() { if (running || reduced) return; running = true; requestAnimationFrame(step); }
    function stop() { running = false; }
    resize(); make(); draw();
    if (reduced) return;
    hero.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
    window.addEventListener('resize', () => { resize(); make(); });
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : (heroVisible && start()); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => { heroVisible = en[0].isIntersecting; heroVisible && !document.hidden ? start() : stop(); }).observe(hero);
    } else start();
    start();
  })();

  /* =======================================================
     Hero: escenario 3D que sigue al puntero
     ======================================================= */
  (function stage3d() {
    const tilt = $('#stageTilt');
    if (!tilt || reduced) return;
    let tx = 0, ty = 0, cx = 0, cy = 0, auto = !finePtr, running = true, t = 0;
    if (finePtr) {
      window.addEventListener('pointermove', (e) => {
        ty = (e.clientX / window.innerWidth - 0.5) * 2 * 10;
        tx = -(e.clientY / window.innerHeight - 0.5) * 2 * 10;
      }, { passive: true });
    }
    window.addEventListener('deviceorientation', (e) => {
      if (e.gamma == null) return;
      auto = false;
      ty = clamp(e.gamma / 4, -10, 10);
      tx = clamp(((e.beta || 45) - 45) / -4, -10, 10);
    }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver((en) => { running = en[0].isIntersecting; }).observe(hero);
    (function loop() {
      requestAnimationFrame(loop);
      if (!running) return;
      t += 0.016;
      if (auto) { ty = Math.sin(t * 0.5) * 4; tx = Math.cos(t * 0.4) * 3; }
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      tilt.style.setProperty('--rx', cx.toFixed(2));
      tilt.style.setProperty('--ry', cy.toFixed(2));
    })();
  })();

  /* =======================================================
     Cursor, botones magnéticos, tarjetas con foco e inclinación
     ======================================================= */
  if (finePtr && !reduced) {
    document.body.classList.add('has-cursor');
    const dot = $('#curDot'), ring = $('#curRing');
    let mx = -100, my = -100, rx = -100, ry = -100;
    window.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate3d(${mx}px,${my}px,0) translate(-50%,-50%)`;
      ring.classList.toggle('big', !!e.target.closest('a,button,[data-hover]'));
    }, { passive: true });
    (function loop() {
      requestAnimationFrame(loop);
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      const big = ring.classList.contains('big') ? 1.8 : 1;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0) translate(-50%,-50%) scale(${big})`;
    })();

    $$('[data-magnetic]').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const dx = clamp((e.clientX - (r.left + r.width / 2)) * 0.3, -14, 14);
        const dy = clamp((e.clientY - (r.top + r.height / 2)) * 0.3, -14, 14);
        b.style.transform = `translate(${dx}px,${dy}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });

    function tiltOn(el, max, setter) {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        setter(el, x, y, max, r, e);
      });
      el.addEventListener('pointerleave', () => setter(el, .5, .5, 0, null, null));
    }
    $$('.bcard').forEach((c) => tiltOn(c, 6, (el, x, y, max, r, e) => {
      if (r && e) { el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); }
      el.style.setProperty('--ty', ((x - 0.5) * 2 * max).toFixed(2) + 'deg');
      el.style.setProperty('--tx', (-(y - 0.5) * 2 * max).toFixed(2) + 'deg');
    }));
    const pase = $('#pase');
    if (pase) tiltOn(pase, 8, (el, x, y, max) => {
      el.style.setProperty('--ty', ((x - 0.5) * 2 * max).toFixed(2) + 'deg');
      el.style.setProperty('--tx', (-(y - 0.5) * 2 * max).toFixed(2) + 'deg');
    });
    const collage = $('#collage'), cIn = $('#collageIn');
    if (collage && cIn) tiltOn(collage, 7, (el, x, y, max) => {
      cIn.style.setProperty('--cy', ((x - 0.5) * 2 * max).toFixed(2));
      cIn.style.setProperty('--cx', (-(y - 0.5) * 2 * max).toFixed(2));
    });
  }

  /* =======================================================
     Duelo: paneles acordeón
     ======================================================= */
  (function duel() {
    const panels = $$('.panel');
    if (!panels.length) return;
    let auto = true, cur = 0, visible = false;
    function open(i) {
      cur = i;
      panels.forEach((p, k) => {
        const on = k === i;
        p.classList.toggle('open', on);
        const tab = $('.panel__tab', p);
        if (tab) tab.setAttribute('aria-expanded', String(on));
      });
    }
    panels.forEach((p, i) => {
      const tab = $('.panel__tab', p);
      tab.addEventListener('click', () => { auto = false; open(i); });
      tab.addEventListener('focus', () => { auto = false; open(i); });
      p.addEventListener('mouseenter', () => { if (finePtr && window.innerWidth >= 1024) { auto = false; open(i); } });
    });
    const wrap = $('#panels');
    if ('IntersectionObserver' in window) new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(wrap);
    setInterval(() => { if (!auto || reduced || document.hidden || !visible) return; open((cur + 1) % panels.length); }, 6000);
  })();

  /* =======================================================
     Arma tu look
     ======================================================= */
  (function look() {
    const modes = {
      casual: { t: 'Cómodo, limpio y con onda.', p: 'Tenis casuales + suéter + pantalón.', m: 'Hola MATIU, quiero armar un look casual: tenis casuales, suéter y pantalón. ¿Qué tienen?' },
      deportivo: { t: 'Listo para moverte.', p: 'Tenis deportivos + camiseta + sudadera.', m: 'Hola MATIU, quiero armar un look deportivo: tenis deportivos, camiseta y sudadera. ¿Qué tienen?' },
      calle: { t: 'Para cuando quieres que te noten.', p: 'Tenis + chamarra + pantalón.', m: 'Hola MATIU, quiero armar un look calle: tenis, chamarra y pantalón. ¿Qué tienen?' }
    };
    const btns = $$('button[data-mode]', chipsEl);
    const title = $('#lookTitle'), pieces = $('#lookPieces'), cta = $('#lookCta');
    function set(mode, focus) {
      const d = modes[mode]; if (!d) return;
      btns.forEach((b) => {
        const on = b.dataset.mode === mode;
        b.classList.toggle('on', on);
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
        if (on && focus) b.focus();
      });
      placeSlider();
      $$('.slot img').forEach((im) => im.classList.toggle('on', im.classList.contains('m-' + mode)));
      title.textContent = d.t; pieces.textContent = d.p;
      cta.dataset.wa = d.m;
      if (WHATSAPP_NUMBER) cta.href = waUrl(d.m);
      $('#collage').dataset.mode = mode;
    }
    btns.forEach((b, i) => {
      b.addEventListener('click', () => set(b.dataset.mode));
      b.addEventListener('keydown', (e) => {
        let n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % btns.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + btns.length) % btns.length;
        if (n !== null) { e.preventDefault(); set(btns[n].dataset.mode, true); }
      });
    });
    placeSlider();
  })();

  /* =======================================================
     Interludio: marquee reactivo a la velocidad del scroll
     ======================================================= */
  const rows = $$('.mqrow');
  (function marquee() {
    const sec = $('#sello');
    if (!sec || reduced || !rows.length) return;
    sec.classList.add('mq-js');
    const qs = rows.map((r) => $('.mq', r));
    const dirs = rows.map((r) => Number(r.dataset.dir));
    const xs = dirs.map((d, i) => 0);
    let visible = false, lastS = window.scrollY, vel = 0;
    if ('IntersectionObserver' in window) new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { rootMargin: '200px' }).observe(sec);
    else visible = true;
    (function loop() {
      requestAnimationFrame(loop);
      const s = window.scrollY;
      vel += ((s - lastS) - vel) * 0.1; lastS = s;
      if (!visible) return;
      const boost = clamp(Math.abs(vel) * 0.18, 0, 14);
      rows.forEach((row, i) => {
        const W = mqW[i]; if (!W) return;
        const base = W / (30 * 60);
        xs[i] += dirs[i] * (base + boost);
        if (dirs[i] < 0 && xs[i] <= -W) xs[i] += W;
        if (dirs[i] > 0 && xs[i] >= 0) xs[i] -= W;
        qs[i].style.transform = `translate3d(${xs[i].toFixed(1)}px,0,0)`;
        row.style.setProperty('--sk', clamp(vel * 0.25 * -1, -8, 8).toFixed(2) + 'deg');
      });
    })();
    setTimeout(() => { measureMq(); xs.forEach((_, i) => { xs[i] = dirs[i] > 0 ? -mqW[i] : 0; }); }, 50);
  })();

  /* =======================================================
     FAQ
     ======================================================= */
  (function faq() {
    const items = $$('.qa');
    items.forEach((qa) => {
      const b = $('button', qa);
      b.addEventListener('click', () => {
        const open = !qa.classList.contains('open');
        qa.classList.toggle('open', open);
        b.setAttribute('aria-expanded', String(open));
      });
    });
    if (items[0]) { items[0].classList.add('open'); $('button', items[0]).setAttribute('aria-expanded', 'true'); }
  })();

  /* =======================================================
     Estado en vivo: abierto / cerrado (America/Ciudad_Juarez)
     ======================================================= */
  function storeStatus() {
    const chip = $('#chipOpen'), chipTxt = chip ? $('span', chip) : null;
    const pase = $('#paseStatus span');
    let mins = null;
    try {
      const parts = new Intl.DateTimeFormat('es-MX', { timeZone: 'America/Ciudad_Juarez', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      const hh = Number(parts.find((p) => p.type === 'hour').value), mm = Number(parts.find((p) => p.type === 'minute').value);
      mins = hh * 60 + mm;
    } catch (e) { return; }
    const open = mins >= 600 && mins < 1140;
    if (chip) chip.classList.toggle('closed', !open);
    if (chipTxt) chipTxt.textContent = open ? 'Abierto ahora' : 'Cerrado ahora';
    if (pase) pase.textContent = open ? 'Abierto ahora · cierra a las 7:00 PM' : 'Cerrado ahora · abre a las 10:00 AM';
  }
  storeStatus();
  setInterval(storeStatus, 60000);

  /* =======================================================
     Formulario → WhatsApp
     ======================================================= */
  (function form() {
    const f = $('#form'); if (!f) return;
    const nombre = $('#fNombre'), err = $('#eNombre'), note = $('#fNote');
    nombre.addEventListener('input', () => { if (nombre.value.trim()) { nombre.parentElement.classList.remove('bad'); err.textContent = ''; } });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!WHATSAPP_NUMBER) return;
      const n = nombre.value.trim();
      if (!n) {
        nombre.parentElement.classList.add('bad');
        err.textContent = 'Escribe tu nombre para que sepamos cómo llamarte.';
        nombre.focus();
        return;
      }
      const cat = $('#fCat').value, talla = $('#fTalla').value.trim(), msg = $('#fMsg').value.trim();
      let text = `Hola MATIU, soy ${n}. Busco: ${cat}.`;
      if (talla) text += ` Talla: ${talla}.`;
      if (msg) text += ` ${msg}`;
      window.open(waUrl(text), '_blank', 'noopener');
      note.textContent = '¡Listo! Se abrió WhatsApp con tu mensaje.';
      note.classList.add('ok');
    });
  })();

  /* =======================================================
     Botón flotante: etiqueta temporal
     ======================================================= */
  const wf = $('#waFloat');
  if (wf) {
    setTimeout(() => wf.classList.add('open'), 4000);
    setTimeout(() => wf.classList.remove('open'), 8000);
  }

  /* =======================================================
     Imágenes rotas → composición de marca
     ======================================================= */
  $$('img').forEach((img) => {
    const broken = () => {
      const host = img.closest('.ph');
      if (host) host.classList.add('is-broken'); else if (!img.closest('.brand,.ld-mark,.manif__bg,.emb,.pase,.foot__mark,.seal__emb,.stamp,.chat__top,.contacto__bg')) img.style.visibility = 'hidden';
    };
    img.addEventListener('error', broken);
    if (img.complete && img.naturalWidth === 0 && img.loading !== 'lazy' && img.currentSrc) broken();
  });

  /* Inicio */
  layout();
  update();
  setTimeout(() => { geomCheck(); onScroll(); }, 2000);
})();
