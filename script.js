/* Site behaviour. Your text, links and projects live in content.js. */
(() => {
  'use strict';
  const C = window.PORTFOLIO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;

  /* ---------- Opener plays once per visit ---------- */
  let seen = false;
  try { seen = !!sessionStorage.getItem('seen'); sessionStorage.setItem('seen', '1'); } catch (e) { /* storage blocked */ }
  if (seen || calm || location.hash) root.classList.add('seen');
  const introDone = root.classList.contains('seen') ? 1500 : 2600;

  /* ---------- Contact, availability, photo ---------- */
  const toast = msg => { const t = $('.toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 3200); };
  const c = C.contact, digits = (c.whatsapp || '').replace(/\D/g, '');
  const handle = u => u.replace(/^https?:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/$/, '');
  const links = {
    email: c.email && ['mailto:' + c.email, c.email],
    whatsapp: digits && ['https://wa.me/' + digits, '+' + digits],
    linkedin: c.linkedin && [c.linkedin, handle(c.linkedin)],
    instagram: c.instagram && [c.instagram, handle(c.instagram)],
    button: c.email ? ['mailto:' + c.email + '?subject=' + encodeURIComponent('Project enquiry')] : digits && ['https://wa.me/' + digits]
  };
  $$('[data-contact]').forEach(a => {
    const kind = a.dataset.contact, v = links[kind];
    if (v) {
      a.href = v[0]; if (v[1]) a.textContent = v[1];
      if (/^https/.test(v[0])) { a.target = '_blank'; a.rel = 'noopener'; }
    } else {
      if (kind !== 'button') a.classList.add('todo');
      a.addEventListener('click', e => { e.preventDefault(); toast(`Add your ${{ whatsapp: 'WhatsApp number', linkedin: 'LinkedIn link', instagram: 'Instagram link' }[kind] || 'email'} in content.js`); });
    }
  });
  $$('[data-availability]').forEach(p => { p.textContent = C.availability.open ? C.availability.openText : C.availability.closedText; p.classList.toggle('closed', !C.availability.open); });
  if (C.photo) $('.portrait-in').replaceChildren(el('img', { src: C.photo, alt: 'Portrait of Himanshu Tyagi', loading: 'lazy' })), $('.portrait-in').removeAttribute('role'), $('.portrait-in').removeAttribute('aria-label');
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Helpers for video links ---------- */
  const embedUrl = u => {
    let m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);
    if (m) return `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0&playsinline=1`;
    m = u.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
    return m ? `https://player.vimeo.com/video/${m[1]}?autoplay=1${m[2] ? '&h=' + m[2] : ''}` : null;
  };
  const frame = (src, title) => el('iframe', { src, title, allow: 'autoplay; fullscreen; picture-in-picture; encrypted-media', allowFullscreen: true, referrerPolicy: 'strict-origin-when-cross-origin' });
  const ratio = s => { const [a, b] = String(s || '16:9').split(':').map(Number); return a / b || 16 / 9; };
  const small = src => src.replace(/\.jpg$/, '-sm.jpg');
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5v17L21 12z"/></svg>';

  /* ======================================================================
     WORK GALLERY: rows are justified, so any mix of shapes fits edge to edge
     ====================================================================== */
  const grid = $('.grid'), filters = $('.filters');
  let current = 'All', rowKey = '';
  const shown = () => C.projects.filter(p => current === 'All' || p.category === current);

  const wipeIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); wipeIO.unobserve(e.target); } }), { threshold: .12 });

  function tile(p, wipe) {
    const a = el('a', { className: 'tile' + (p.video ? ' has-video' : ''), href: '#project-' + p.id });
    a.dataset.id = p.id;
    a.style.setProperty('--r', ratio(p.shape));
    const m = el('div', { className: 'tile-m' });
    const img = el('img', { src: p.thumb, alt: '', loading: 'lazy', decoding: 'async' });
    m.append(img);
    if (p.video) m.append(el('span', { className: 'badge', innerHTML: PLAY }), el('span', { className: 'scrub' }));
    if (wipe && !calm) { m.classList.add('wipe'); wipeIO.observe(a); }
    const cap = el('div', { className: 'cap' }, el('b', { textContent: p.title }), el('span', { textContent: p.category + (p.sample ? ' (sample)' : '') }));
    a.append(m, cap);
    a.setAttribute('aria-label', `${p.title}, ${p.category}. ${p.video ? 'Play video' : 'Open project'}`);
    if (p.preview) hoverScrub(a, m, p);
    return a;
  }
  // The observer watches the link (a clipped element reports no area), then reveals the media inside it.
  const inWatcher = new MutationObserver(ms => ms.forEach(m => m.target.classList.contains('in') && $('.wipe', m.target)?.classList.add('in')));

  function layout(force) {
    const w = grid.clientWidth, target = w > 900 ? 2.3 : w > 560 ? 1.7 : 1;
    const key = target + current; if (key === rowKey && !force) return;
    const first = !rowKey; rowKey = key;
    const list = shown(), rows = []; let row = [], sum = 0;
    // On phones, wide clips get a full row and tall ones are paired up.
    if (target === 1) { let tall = []; list.forEach(p => { const q = ratio(p.shape); if (q >= 1) rows.push([[p], q]); else { tall.push(p); if (tall.length === 2) { rows.push([tall, ratio(tall[0].shape) + q]); tall = []; } } }); if (tall.length) rows.push([tall, ratio(tall[0].shape)]); }
    else list.forEach(p => { row.push(p); sum += ratio(p.shape); if (sum >= target) { rows.push([row, sum]); row = []; sum = 0; } });
    if (row.length) rows.push([row, sum]);
    grid.replaceChildren(...rows.map(([r, s]) => {
      const d = el('div', { className: 'row' }, ...r.map(p => tile(p, first)));
      // Rows that are not full, or are a single tall clip, keep a sensible height and sit left.
      const cap = innerHeight * (w > 900 ? .82 : .9), width = Math.min(w, s * cap);
      const full = s >= target && (s >= 1.6 || w <= 560);
      if (!full && width < w - 2) d.style.width = Math.max(width, w > 560 ? 0 : w * .62) + 'px';
      return d;
    }));
    $$('.tile', grid).forEach(t => inWatcher.observe(t, { attributes: true, attributeFilter: ['class'] }));
    measure();
  }

  /* Hover to scrub, like skimming a clip in an editing bin. Rest the pointer and it plays. */
  function hoverScrub(a, m, p) {
    let v, want = 0, raf = 0, rest;
    const line = $('.scrub', m);
    const make = () => { if (!v) { v = el('video', { src: p.preview, muted: true, loop: true, playsInline: true, preload: 'auto' }); v.setAttribute('muted', ''); $('img', m).after(v); v.addEventListener('seeked', () => a.classList.add('live')); v.addEventListener('playing', () => a.classList.add('live')); } return v; };
    const step = () => {
      raf = 0; if (!v || !v.duration) { raf = requestAnimationFrame(step); return; }
      if (v.paused && !v.seeking && Math.abs(v.currentTime - want * v.duration) > .03) v.currentTime = want * v.duration;
      else if (!v.paused) line.style.transform = `translateX(${v.currentTime / v.duration * m.clientWidth}px)`;
      if (a.matches(':hover')) raf = requestAnimationFrame(step);
    };
    if (mouse) {
      a.addEventListener('pointerenter', () => { make(); if (!raf) raf = requestAnimationFrame(step); });
      a.addEventListener('pointermove', e => {
        if (!v) return; const b = m.getBoundingClientRect(); if (e.clientY > b.bottom) return;
        want = clamp((e.clientX - b.left) / b.width, 0, .99); v.pause();
        line.style.transform = `translateX(${want * b.width}px)`;
        clearTimeout(rest); if (!calm) rest = setTimeout(() => a.matches(':hover') && v.play().catch(() => {}), 450);
      });
      a.addEventListener('pointerleave', () => { clearTimeout(rest); cancelAnimationFrame(raf); raf = 0; a.classList.remove('live'); v && v.pause(); });
    } else if (!calm && !navigator.connection?.saveData) {
      // On phones, the clip nearest the middle of the screen plays by itself.
      new IntersectionObserver(([e]) => { if (e.isIntersecting) make().play().catch(() => {}); else if (v) { v.pause(); a.classList.remove('live'); } }, { rootMargin: '-38% 0px -38% 0px' }).observe(m);
    }
  }

  const transition = fn => {
    if (!document.startViewTransition || calm) { fn(); return { finished: Promise.resolve() }; }
    const t = document.startViewTransition(fn); t.ready.catch(() => {}); t.finished.catch(() => {}); return t; // skipped transitions are fine
  };
  ['All', ...C.categories].forEach(name => {
    const b = el('button', { type: 'button', textContent: name });
    b.setAttribute('aria-pressed', name === 'All');
    b.addEventListener('click', () => {
      if (current === name) return; current = name;
      $$('button', filters).forEach(x => x.setAttribute('aria-pressed', x === b));
      transition(() => layout(true));
    });
    filters.append(b);
  });

  /* ======================================================================
     PROJECT VIEWER: each project has its own link, e.g. #project-kinetic-type
     ====================================================================== */
  const viewer = $('#viewer'), vm = $('.v-media');
  let openId = null;
  function fill(p) {
    openId = p.id;
    vm.style.setProperty('--r', ratio(p.shape));
    const em = p.video && embedUrl(p.video);
    vm.replaceChildren(...(em ? [frame(em, p.title)]
      : p.video ? [el('video', { src: p.video, poster: p.thumb, controls: true, autoplay: !calm, loop: true, playsInline: true })]
      : (p.images || [p.thumb]).map((src, i) => el('img', { src, alt: `${p.title}, image ${i + 1}` }))));
    if (vm.children.length > 1) [...vm.children].forEach((n, i) => i && (n.style.viewTransitionName = 'none'));
    vm.querySelector('video')?.play?.().catch(() => {});
    $('#vTitle').textContent = p.title;
    $('.v-cat').textContent = p.category + (p.sample ? ' (sample project)' : '');
    $('.v-desc').textContent = p.text || '';
    $('.v-tools').textContent = p.tools?.length ? 'Made with ' + p.tools.join(', ') : '';
  }
  function showProject(p) {
    if (openId === p.id) return;
    const media = $(`.tile[data-id="${p.id}"] .tile-m`), fresh = !viewer.open;
    if (fresh && media) media.style.viewTransitionName = 'media';
    const t = transition(() => {
      if (media) media.style.viewTransitionName = '';
      fill(p); if (fresh) { viewer.showModal(); document.body.classList.add('locked'); reel.pause(); }
    });
    t.finished.catch(() => {});
  }
  function hideProject() {
    if (!viewer.open) return;
    const media = $(`.tile[data-id="${openId}"] .tile-m`);
    const t = transition(() => { viewer.close(); vm.replaceChildren(); document.body.classList.remove('locked'); if (media) media.style.viewTransitionName = 'media'; });
    const link = media?.parentElement; openId = null;
    t.finished.catch(() => {}).then(() => { if (media) media.style.viewTransitionName = ''; link?.focus({ preventScroll: true }); });
  }
  const route = () => { const p = C.projects.find(p => '#project-' + p.id === decodeURIComponent(location.hash)); p ? showProject(p) : hideProject(); };
  const closeViewer = () => { history.replaceState(null, '', location.pathname + location.search); hideProject(); };
  grid.addEventListener('click', e => { const a = e.target.closest('.tile'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); history.pushState(null, '', a.getAttribute('href')); route(); });
  viewer.addEventListener('cancel', e => { e.preventDefault(); closeViewer(); });
  $('.v-close').addEventListener('click', closeViewer);
  const stepTo = d => { const l = shown().some(p => p.id === openId) ? shown() : C.projects, i = l.findIndex(p => p.id === openId), p = l[(i + d + l.length) % l.length]; history.replaceState(null, '', '#project-' + p.id); route(); };
  $$('[data-step]').forEach(b => b.addEventListener('click', () => stepTo(+b.dataset.step)));
  viewer.addEventListener('keydown', e => { if (e.target.matches('video')) return; if (e.key === 'ArrowRight') stepTo(1); if (e.key === 'ArrowLeft') stepTo(-1); });
  addEventListener('popstate', route); addEventListener('hashchange', route);

  /* ======================================================================
     SHOWREEL
     ====================================================================== */
  const reel = $('#reel'), stage = $('#stage'), seek = $('#reelSeek'), head = $('.head'), reelEmbed = embedUrl(C.showreel.video);
  reel.poster = C.showreel.poster;
  $('.thumbs').append(...C.projects.slice(0, 10).map(p => { const i = el('i'); i.style.backgroundImage = `url("${small(p.thumb)}")`; return i; }));
  const mmss = t => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  if (reelEmbed) stage.classList.add('embed'); else { reel.src = C.showreel.video; reel.preload = 'metadata'; }
  const toggleReel = () => {
    if (reelEmbed) { $('.screen').replaceChildren(frame(reelEmbed, 'Showreel')); return; }
    reel.paused ? reel.play().catch(() => toast('The showreel file could not be loaded. Check the path in content.js')) : reel.pause();
  };
  let seeking = false;
  seek.addEventListener('pointerdown', () => seeking = true);
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => seeking = false));
  const paintReel = () => {
    const d = reel.duration || 0, f = d ? reel.currentTime / d : 0;
    if (!seeking) { head.style.left = f * 100 + '%'; seek.value = f * 1000; } // never fight the visitor's hand
    seek.setAttribute('aria-valuetext', `${mmss(reel.currentTime)} of ${mmss(d)}`);
    $('#reelTime').textContent = `${mmss(reel.currentTime)} / ${mmss(d)}`;
    if (!reel.paused) requestAnimationFrame(paintReel);
  };
  $('#reelPlay').addEventListener('click', toggleReel); $('#reelToggle').addEventListener('click', toggleReel); reel.addEventListener('click', toggleReel);
  reel.addEventListener('play', () => { stage.classList.add('playing'); $('#reelToggle').textContent = 'Pause'; paintReel(); });
  reel.addEventListener('pause', () => { stage.classList.remove('playing'); $('#reelToggle').textContent = 'Play'; });
  ['loadedmetadata', 'seeked'].forEach(n => reel.addEventListener(n, paintReel));
  seek.addEventListener('input', () => { if (reel.duration) { reel.currentTime = seek.value / 1000 * reel.duration; head.style.left = seek.value / 10 + '%'; } });
  $('#reelMute').addEventListener('click', e => { reel.muted = !reel.muted; e.target.textContent = reel.muted ? 'Unmute' : 'Mute'; });
  $('#reelFull').addEventListener('click', () => (reel.requestFullscreen || reel.webkitEnterFullscreen)?.call(reel));
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) reel.pause(); }).observe(stage);

  /* ======================================================================
     TIMELINE NAVIGATION
     ====================================================================== */
  const secs = $$('section[data-clip]'), track = $('.dock-track'), clips = $('.dock-clips'), dockHead = $('.dock-head'), tc = $('.tc'), top = $('.top');
  const menu = $('#menu');
  const marks = secs.map(s => {
    const mk = () => el('a', { href: '#' + s.id, textContent: s.dataset.clip, draggable: false });
    const a = mk(), b = mk(); clips.append(a); $('.menu-links').append(b);
    b.addEventListener('click', () => closeMenu());
    return { s, a, b, y: 0, h: 1 };
  });
  let docH = 1;
  function measure() {
    if (!marks) return; docH = root.scrollHeight;
    marks.forEach((m, i) => { m.y = m.s.offsetTop; });
    marks.forEach((m, i) => { m.a.style.flexGrow = Math.round((marks[i + 1]?.y ?? docH) - m.y); });
    // Scroll position at which each clip starts: just before its section reaches the top.
    const max = Math.max(1, docH - innerHeight);
    marks.forEach((m, i) => { m.from = i ? Math.min(m.y, max) - innerHeight * .35 : 0; });
    marks.forEach((m, i) => { m.h = Math.max(1, (marks[i + 1]?.from ?? max) - m.from); });
    onScroll();
  }
  // Position inside the strip follows the clips themselves, so the playhead always sits on the right one.
  const progress = () => clamp(scrollY / Math.max(1, docH - innerHeight));
  let lastY = scrollY, queued = false;
  function onScroll() {
    queued = false;
    const p = progress();
    const i = Math.max(0, marks.findLastIndex(m => m.from <= scrollY + 1)), m = marks[i];
    dockHead.style.left = (m.a.offsetLeft + m.a.offsetWidth * clamp((scrollY - m.from) / m.h)) + 'px';
    marks.forEach((x, j) => { for (const n of [x.a, x.b]) { n.classList.toggle('on', j === i); j === i ? n.setAttribute('aria-current', 'true') : n.removeAttribute('aria-current'); } });
    const f = Math.round(p * 90 * 24), s = Math.floor(f / 24), z = n => String(n).padStart(2, '0');
    tc.textContent = `${z(Math.floor(s / 60))}:${z(s % 60)}:${z(f % 24)}`;
    top.classList.toggle('away', scrollY > lastY && scrollY > 200); if (scrollY !== lastY) top.classList.toggle('solid', scrollY > innerHeight * .7);
    lastY = scrollY;
    if (!calm) scrollFx();
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });

  // Drag the playhead to scrub through the page.
  let drag = null;
  track.addEventListener('pointerdown', e => { if (mouse && e.button === 0) drag = { x: e.clientX, on: false, id: e.pointerId }; });
  addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.on && Math.abs(e.clientX - drag.x) > 4) { drag.on = true; track.setPointerCapture(drag.id); }
    if (!drag.on) return;
    const x = e.clientX - track.getBoundingClientRect().left;
    const m = marks.findLast(m => m.a.offsetLeft <= x) || marks[0], to = m.from + m.h * clamp((x - m.a.offsetLeft) / m.a.offsetWidth);
    scrollTo({ top: to, behavior: 'instant' });
  });
  const endDrag = () => { if (drag?.on) track.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); }, { capture: true, once: true }), setTimeout(() => track.dispatchEvent(new MouseEvent('click', { cancelable: true })), 0); drag = null; };
  addEventListener('pointerup', endDrag); addEventListener('pointercancel', () => drag = null);

  const closeMenu = () => { menu.close(); document.body.classList.remove('locked'); };
  $('.menu-btn').addEventListener('click', () => { menu.showModal(); document.body.classList.add('locked'); });
  $('.menu-close').addEventListener('click', closeMenu);
  menu.addEventListener('close', () => document.body.classList.remove('locked'));

  /* ---------- Scroll-linked movement ---------- */
  const screen = $('.screen'), h3s = $$('.rows h3'), portrait = $('.portrait-in'), pBox = $('.portrait');
  function scrollFx() {
    const vh = innerHeight;
    const r = stage.getBoundingClientRect();
    if (r.top < vh && r.bottom > 0) screen.style.setProperty('--s', (.8 + .2 * clamp((vh - r.top) / (vh * .75))).toFixed(4));
    h3s.forEach(h => { const b = h.parentElement.getBoundingClientRect(); if (b.top > vh || b.bottom < 0) return; const k = 1 - clamp(Math.abs(b.top + b.height / 2 - vh / 2) / (vh * .55)); h.style.setProperty('--fs', (62 + 43 * k * k * (3 - 2 * k)).toFixed(1) + '%'); });
    const q = pBox.getBoundingClientRect(); if (q.top < vh && q.bottom > 0) portrait.style.setProperty('--py', ((q.top + q.height / 2 - vh / 2) / vh * -5).toFixed(2) + '%');
  }

  /* Headings open from condensed to their full width as they arrive. */
  const kinIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); kinIO.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  if (!calm) $$('.fit, .title-end').forEach(h => { h.classList.add('kin'); kinIO.observe(h); });
  const runIO = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('run', e.isIntersecting)));
  $$('.demo').forEach(d => runIO.observe(d));

  /* ======================================================================
     HERO: the headline is a set of live layers. Drag one, or pull its edge.
     ====================================================================== */
  const hero = $('.hero'), box = $('.box'), layers = $$('.layer');
  let active = layers[2];
  const placeBox = () => {
    const h = hero.getBoundingClientRect(), b = active.getBoundingClientRect(), fs = parseFloat(getComputedStyle(active).fontSize);
    const x = b.left - h.left - 6, y = b.top - h.top + (b.height - fs * .8) / 2 - 1;
    box.style.transform = `translate(${x}px,${y}px)`; box.style.width = b.width + 8 + 'px'; box.style.height = fs * .8 + 2 + 'px';
  };
  const setLayer = (l, x, y, w) => { l.style.transform = x || y ? `translate(${x}px,${y}px)` : ''; l.style.fontStretch = w ? w + '%' : ''; if (l === active) placeBox(); };
  setTimeout(() => {
    layers.forEach(l => l.style.animation = 'none'); placeBox(); box.classList.add('on');
    if (!calm) { // show once that the box is live
      const base = 140, t0 = performance.now();
      const demo = t => { const k = clamp((t - t0 - 350) / 1500); if (grabbed || active !== layers[2]) return setLayer(layers[2], 0, 0, 0); setLayer(layers[2], 0, 0, base - 62 * Math.sin(Math.PI * k) ** 2); k < 1 ? requestAnimationFrame(demo) : setLayer(layers[2], 0, 0, 0); };
      requestAnimationFrame(demo);
    }
  }, introDone);
  let grabbed = null;
  if (mouse) layers.forEach(l => {
    const base = parseFloat(l.style.getPropertyValue('--w')); let sp = 0;
    l.addEventListener('pointerenter', () => { if (!grabbed) { active = l; placeBox(); } });
    l.addEventListener('pointermove', e => { if (!grabbed) { const b = l.getBoundingClientRect(); l.classList.toggle('edge', b.right - e.clientX < Math.min(44, b.width * .15)); } });
    l.addEventListener('pointerdown', e => {
      if (e.button) return; e.preventDefault(); cancelAnimationFrame(sp); l.setPointerCapture(e.pointerId);
      const b = l.getBoundingClientRect(); grabbed = { x: e.clientX, y: e.clientY, edge: l.classList.contains('edge'), w: b.width }; active = l; l.classList.add('drag');
    });
    let cur = [0, 0, base];
    l.addEventListener('pointermove', e => {
      if (!grabbed || !l.classList.contains('drag')) return;
      const dx = e.clientX - grabbed.x, dy = e.clientY - grabbed.y;
      cur = grabbed.edge ? [0, 0, clamp(base + dx / grabbed.w * (base * 1.05), 50, 150)] : [dx, dy, base];
      setLayer(l, ...cur);
    });
    const drop = () => {
      if (!l.classList.contains('drag')) return; grabbed = null; l.classList.remove('drag');
      let [x, y, w] = cur, vx = 0, vy = 0, vw = 0; // spring home with a little overshoot
      const go = () => {
        vx = (vx - x * .09) * .8; vy = (vy - y * .09) * .8; vw = (vw - (w - base) * .09) * .8; x += vx; y += vy; w += vw;
        if (calm || Math.abs(x) + Math.abs(y) + Math.abs(w - base) + Math.abs(vx) + Math.abs(vy) + Math.abs(vw) < .25) { cur = [0, 0, base]; return setLayer(l, 0, 0, 0); }
        setLayer(l, x, y, clamp(w, 50, 150)); sp = requestAnimationFrame(go);
      }; go();
    };
    l.addEventListener('pointerup', drop); l.addEventListener('pointercancel', drop);
  });

  /* Hero background: one 16:9 frame swept along a path, every step left visible. */
  (() => {
    const cv = $('.ribbon'), g = cv.getContext('2d'), N = 56, EVERY = 4;
    const pics = C.projects.filter(p => ratio(p.shape) > 1.2).map(p => { const i = new Image(); i.src = small(p.thumb); return i; });
    let W = 0, H = 0, D = 1, on = true, raf = 0, t = 0, last = 0, mx = 0, my = 0, tx = 0, ty = 0;
    const size = () => { D = Math.min(devicePixelRatio || 1, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * D; cv.height = H * D; draw(); };
    const rot = (a, b, c) => { // columns for the frame's x and y edges, orthographic
      const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
      return [cb * cc, sa * sb * cc + ca * sc, -cb * sc, -sa * sb * sc + ca * cc];
    };
    function draw() {
      g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
      const wide = W >= 1000, u = wide ? Math.min(W * .36, H * .58) : Math.min(W * .74, H * .36);
      const shift = t % EVERY;
      for (let i = 0; i < N; i++) {
        const k = (i + shift) / N, n = i - Math.floor(t / EVERY) * EVERY; // n is the frame's own number
        // Far away the frames pack tightly; near the viewer they open out and turn to face you.
        const q = k * k * (1.6 - .6 * k), a = 4.4 * (1 - q);
        const x = (wide ? W * .815 : W * .6) + Math.sin(a) * u * .62 * (1 - q * .4) + (1 - k) * u * .25 + mx * 30 * (k - .3);
        const y = (wide ? H * .36 : H * .235) + (Math.cos(a) - 1) * u * .36 - (1 - k) * u * .12 + my * 22 * (k - .3);
        const z = 1 - q;
        const [m0, m1, m2, m3] = rot(-.22 + z * 1.5 + my * .14, .38 - z * 2.3 + mx * .18, -.07 + z * 1.25);
        const s = u * (.34 + .66 * Math.pow(k, 1.3)), w = s, h = s * .5625;
        const fade = Math.min(1, k * 4) * Math.min(1, (1 - k) * N / 1.6);
        g.setTransform(D * m0, D * m1, D * m2, D * m3, D * x, D * y);
        g.globalAlpha = fade;
        const id = ((n % EVERY) + EVERY) % EVERY === 0, im = pics[((n / EVERY | 0) % pics.length + pics.length) % pics.length];
        if (id && im && im.complete && im.naturalWidth) g.drawImage(im, -w / 2, -h / 2, w, h);
        else if (k < .8) { g.fillStyle = '#0b0b0c'; g.fillRect(-w / 2, -h / 2, w, h); }
        g.globalAlpha = fade * (id ? .9 : .16 + .3 * k);
        g.strokeStyle = id ? '#5B7CFA' : '#fff'; g.lineWidth = 1;
        g.strokeRect(-w / 2, -h / 2, w, h);
      }
      g.globalAlpha = 1;
    }
    const tick = now => { raf = 0; const dt = Math.min(50, now - last); last = now; t += dt * .0009; mx += (tx - mx) * .05; my += (ty - my) * .05; draw(); if (on && !document.hidden) raf = requestAnimationFrame(tick); };
    const wake = () => { if (!raf && on && !calm) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    if (mouse) addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
    new IntersectionObserver(([e]) => { on = e.isIntersecting; wake(); }).observe(cv);
    document.addEventListener('visibilitychange', wake);
    addEventListener('resize', size); pics.forEach(i => i.addEventListener('load', () => calm && draw())); size();
  })();

  /* ---------- Start ---------- */
  layout();
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); measure(); if (box.classList.contains('on')) placeBox(); }, 120); });
  new ResizeObserver(() => measure()).observe($('main'));
  document.fonts?.ready.then(() => { measure(); if (box.classList.contains('on')) placeBox(); });
  route();
})();
