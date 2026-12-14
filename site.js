/* Stefan Kelly — natural and artificial minds.
   Everything drawn on this site is generated here:
     1. World state and the switch
     2. The instrument (hero): a face in a halo, with a tree that re-lays itself as a circuit
     3. The landscape plate
     4. Sigils for each line of inquiry
     5. The spiral disc
     6. The scroll rail */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;
  const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  /* ================= 1. World state ================= */

  const sw = document.querySelector('.switch');
  let state = root.dataset.state;
  let world = root.dataset.world;
  const onWorld = [];           // run synchronously when the world flips
  const onWorldAnimated = [];   // told a flip is starting, so they can animate

  function remember(w) { try { localStorage.setItem('world', w); } catch (e) {} }

  function setWorld(w) {
    if (state !== 'chosen' || w === world) return;
    const apply = () => {
      world = w; root.dataset.world = w;
      if (sw) sw.setAttribute('aria-checked', String(w === 'artificial'));
      remember(w);
      onWorld.forEach(f => f(w));
    };
    onWorldAnimated.forEach(f => f(w));
    if (!reduced && document.startViewTransition) document.startViewTransition(apply); else apply();
  }
  if (sw) {
    sw.setAttribute('aria-checked', String(world === 'artificial'));
    sw.addEventListener('click', e => {
      const side = e.target.closest('[data-side]');
      setWorld(side ? side.dataset.side : world === 'natural' ? 'artificial' : 'natural');
    });
  }

  /* ================= About =================
     A panel that slides down over the page. Opens from any link to #about; closes with the X,
     Escape, or a click outside it. */
  const about = document.querySelector('dialog.about');
  if (about) {
    const open = () => { if (!about.open) about.showModal(); };
    document.addEventListener('click', e => {
      if (!e.target.closest('a[href="#about"]')) return;
      e.preventDefault(); open();
    });
    // Close with the X, Escape, or a click outside the panel; it slides back up as it goes.
    const shut = () => {
      if (!about.open || about.classList.contains('closing')) return;
      about.classList.add('closing');
      setTimeout(() => { about.classList.remove('closing'); about.close(); }, reduced ? 0 : 380);
    };
    about.addEventListener('click', e => { if (e.target === about || e.target.closest('.about-x')) shut(); });
    about.addEventListener('cancel', e => { e.preventDefault(); shut(); });
    about.addEventListener('close', () => { if (location.hash === '#about') history.replaceState(null, '', location.pathname + location.search); });
    if (location.hash === '#about') open();
  }

  /* Size the hero image so no words ever sit on it: the largest circle that starts below the
     intro line and clears every title and Enter button, on the threshold and after choosing. */
  const heroEl = document.querySelector('.hero');
  if (heroEl) {
    const fit = () => {
      const intro = document.querySelector('.mast .intro');
      const hr = heroEl.getBoundingClientRect(), vw = hr.width, vh = hr.height;
      const top0 = (intro ? intro.getBoundingClientRect().bottom - hr.top : 0) + 18;
      const avail = vh - top0 - Math.max(16, vh * .03);
      const phone = innerWidth <= 760;
      // Measure the words themselves (a heading's box is wider than its text), line by line.
      const rects = e => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()]; };
      const boxes = sel => [...heroEl.querySelectorAll(sel)].flatMap(rects)
        .filter(q => q.width > 0).map(q => ({ l: q.left - hr.left - 14, r: q.right - hr.left + 14, t: q.top - hr.top - 14, b: q.bottom - hr.top + 14 }));
      const all = boxes('.hero-title, .hero-text button, .hero-text a');
      const nat = boxes('.pane[data-world="natural"] .hero-title, .pane[data-world="natural"] .hero-text button');
      const art = boxes('.pane[data-world="artificial"] .hero-title, .pane[data-world="artificial"] .hero-text button');
      const cases = [[.5, all]];
      if (innerWidth >= 900) cases.push([.66, nat], [.34, art]);
      // Try two bands: the full height below the intro, and the space between the intro and the titles
      // (which is what fits on a phone). Use whichever allows the bigger circle.
      const titleTop = Math.min(...all.map(q => q.t));
      const bands = [[top0, top0 + avail], [top0, titleTop]];
      const clear = (h, a, b) => {
        const cy = (a + b) / 2, R = h * .48;
        return cases.every(([fx, list]) => list.every(q => {
          const cx = vw * fx, nx = Math.max(q.l, Math.min(cx, q.r)), ny = Math.max(q.t, Math.min(cy, q.b));
          return Math.hypot(nx - cx, ny - cy) >= R;
        }));
      };
      let best = { h: 0, top: top0 };
      for (const [a, b] of bands) {
        let lo = 0, hi = Math.min(b - a, vw * (phone ? .96 : 1.25));
        if (hi <= 0) continue;
        if (clear(hi, a, b)) lo = hi; else for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (clear(m, a, b)) lo = m; else hi = m; }
        if (lo > best.h) best = { h: lo, top: (a + b) / 2 - lo / 2 };
      }
      heroEl.style.setProperty('--art-h', Math.floor(best.h) + 'px');
      heroEl.style.setProperty('--art-top', Math.round(best.top) + 'px');
    };
    fit(); addEventListener('resize', fit); if (document.fonts) document.fonts.ready.then(fit);
    new MutationObserver(() => { fit(); setTimeout(fit, 1600); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-state'] });
  }

  /* ================= Art slots =================
     Any element with data-art="name" looks for art/name-natural.* and art/name-artificial.*
     (webp, jpg or png). Where a file exists it is shown; where it does not, the
     code-drawn fallback stays. A slot with data-world only loads that world's image. */
  document.querySelectorAll('[data-art]').forEach(el => {
    const only = el.dataset.artWorld || el.dataset.world;
    for (const w of only ? [only] : ['natural', 'artificial']) {
      const exts = ['webp', 'jpg', 'png'];
      const img = new Image();
      let i = 0;
      img.alt = ''; img.className = 'art-img'; img.decoding = 'async';
      if (!only) img.dataset.in = w;
      img.onload = () => { el.classList.add('has-' + w); img.classList.add('is-loaded'); if (el.dataset.artVideo) addVideo(el, w, img); if (el.dataset.artEyes !== undefined) addEyes(el, w, img); if (el.dataset.art === 'hero') addGaze(el, w, img); };
      img.onerror = () => { if (++i < exts.length) img.src = `/art/${el.dataset.art}-${w}.${exts[i]}`; else { img.remove(); el.classList.add('art-missing'); } };
      img.src = `/art/${el.dataset.art}-${w}.${exts[0]}`;
      el.prepend(img);
    }
  });

  /* ================= The hero's eyelids =================
     Each half of the hero draws its own eyelids on a canvas laid exactly over its picture, from two
     extra versions of the same artwork: -awake (the face's eyes open) and -shut (the third eye closed).
     Every frame it reveals those versions only inside curved, softly feathered lid shapes measured from
     the artwork, so the upper lid travels along the eye's own curve and there are no boxes or straight
     edges. Both halves read the same two numbers, window.__eyes.open (face eyes, 0 shut - 1 open) and
     window.__eyes.shut (third eye, 0 open - 1 shut), which the instrument below animates, so the face
     is always in one state, whichever half of it you are looking at.
     All coordinates are pixels in the 1024px artwork. */
  window.__eyes = window.__eyes || { open: 0, shut: 1 };
  const eyeLayers = window.__eyeLayers = [];
  const qpt = (a, apexY, b) => [a, [(a[0] + b[0]) / 2, 2 * apexY - (a[1] + b[1]) / 2], b];   // quadratic through an apex
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const FACE = [   // corners, open upper-lid apex, lower-lid apex, crease apex, closed lid-line apex
    { c0: [404, 515], c1: [474, 522], up: 501, low: 528.5, crease: 493, shut: 524 },
    { c0: [553, 520], c1: [618, 513], up: 501, low: 527, crease: 493, shut: 524 },
  ];
  const THIRD = {   // corners where the lids meet, open lid apex, closed lid apex (per side), lashes, rim top
    c0: [472, 401], c1: [556, 401], open: 376, rim: 368, lashes: 425,
    closed: { natural: 400, artificial: 397 },
  };
  function addEyes(el, w, img) {
    const cv = document.createElement('canvas');
    cv.className = 'art-img art-eyes'; cv.setAttribute('aria-hidden', 'true');
    const srcs = { awake: new Image(), shut: new Image() };
    let ready = 0;
    for (const [k, im] of Object.entries(srcs)) {
      im.decoding = 'async';
      im.onload = () => { if (++ready === 2) { cv.classList.add('is-loaded'); size(); draw(); } };
      im.src = `/art/${el.dataset.art}-${w}-${k}.jpg`;
    }
    const ctx = cv.getContext('2d'), off = document.createElement('canvas'), octx = off.getContext('2d');
    let S = 0, k = 1;
    function size() {
      const h = img.getBoundingClientRect().height || 600;
      const n = Math.min(2048, Math.round(h * Math.min(devicePixelRatio || 1, 2)));
      // only ever grows, and only redraws when it does: moving and scaling are left to the browser
      if (n > S) { S = n; k = S / 1024; cv.width = cv.height = S; draw(); }
    }
    // Curves are quadratics through an eye's two corners and an apex; y at any x along them.
    const yAt = (c0, c1, apex, x) => {
      const t = clamp01((x - c0[0]) / (c1[0] - c0[0])), cy = 2 * apex - (c0[1] + c1[1]) / 2;
      return (1 - t) * (1 - t) * c0[1] + 2 * t * (1 - t) * cy + t * t * c1[1];
    };
    // Build a lid layer column by column (each column of the source stretched between two heights),
    // then trim it to a softly feathered outline so it melts into the picture underneath.
    function layer(x0, x1, top, bottom, columns, alpha) {
      if (alpha <= 0.002) return;
      const pad = 4, X = Math.floor((x0 - pad) * k), Y = Math.floor((top - pad) * k);
      const bw = Math.ceil((x1 - x0 + 2 * pad) * k), bh = Math.ceil((bottom - top + 2 * pad) * k);
      if (off.width !== bw || off.height !== bh) { off.width = bw; off.height = bh; } else octx.clearRect(0, 0, bw, bh);
      octx.globalCompositeOperation = 'source-over';
      columns(octx, X, Y);
      octx.globalCompositeOperation = 'destination-in';
      octx.save(); octx.setTransform(k, 0, 0, k, -X, -Y);
      octx.filter = `blur(${(1.3 * k).toFixed(2)}px)`;
      octx.fillStyle = '#fff'; octx.beginPath();
      octx.moveTo(x0, bottom); for (let x = x0; x <= x1; x += 2) octx.lineTo(x, top0(x)); octx.lineTo(x1, top0(x1));
      for (let x = x1; x >= x0; x -= 2) octx.lineTo(x, bot0(x)); octx.closePath(); octx.fill();
      octx.restore(); octx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = alpha; ctx.drawImage(off, X, Y); ctx.globalAlpha = 1;
    }
    let top0 = () => 0, bot0 = () => 0;
    // Draw source rows [sA, sB] of column x so they land on rows [dA, dB].
    const col = (c, src, X, Y, x, sA, sB, dA, dB) => {
      if (sB - sA < 0.05 || dB - dA < 0.05) return;
      c.drawImage(src, x, sA, 1, sB - sA, x * k - X, dA * k - Y, k + 0.6, (dB - dA) * k);
    };
    function draw() {
      if (!S || ready < 2) return;
      ctx.clearRect(0, 0, S, S);
      const o = window.__eyes.open, sh = window.__eyes.shut;
      // The face's eyes. The closed picture's own lid skin stays put; only the lash line and the eye
      // beneath it move, the lash line rising along the eye's curve from the closed lid line. The crease
      // of the open lid settles in above once the eye is about half open, as a real crease forms.
      if (o > 0.001) for (const e of FACE) {
        const lift = o * o * (3 - 2 * o);
        const upY = x => yAt(e.c0, e.c1, e.up, x), loY = x => yAt(e.c0, e.c1, e.low + 2, x);
        const upTY = x => lerp(loY(x) - 0.6, upY(x), lift);
        // crease and upper lid, in place
        top0 = x => yAt(e.c0, e.c1, e.crease - 8, x); bot0 = x => upY(x) + 1;
        layer(e.c0[0], e.c1[0], e.crease - 8, e.low + 2, (c, X, Y) => {
          for (let x = Math.floor(e.c0[0]); x <= e.c1[0]; x++) {
            const cr = yAt(e.c0, e.c1, e.crease - 8, x), up = upY(x);
            col(c, srcs.awake, X, Y, x, cr, up + 1, cr, up + 1);
          }
        }, smooth(0.45, 1, o));
        // the eye, opening beneath a rising lid line: early on it is the closed eye's own dark lid line
        // that lifts; the open lid's rim takes over through the second half of the movement
        const clY = x => yAt(e.c0, e.c1, e.shut, x);
        top0 = x => upTY(x) - 3; bot0 = loY;
        layer(e.c0[0], e.c1[0], e.up - 5, e.low + 2, (c, X, Y) => {
          for (let x = Math.floor(e.c0[0]); x <= e.c1[0]; x++) {
            const up = upY(x), lo = loY(x), upT = upTY(x), cl = clY(x);
            col(c, srcs.awake, X, Y, x, up, lo, upT + 1, lo);              // the eye, unfolding
            col(c, img, X, Y, x, cl - 2.5, cl + 1.5, upT - 2.5, upT + 1.5); // the closed lid line, lifted
          }
        }, smooth(0, 0.12, o));
        top0 = x => upTY(x) - 4; bot0 = x => upTY(x) + 1.5;
        layer(e.c0[0], e.c1[0], e.up - 6, e.low + 2, (c, X, Y) => {
          for (let x = Math.floor(e.c0[0]); x <= e.c1[0]; x++) {
            const up = upY(x), upT = upTY(x);
            col(c, srcs.awake, X, Y, x, up - 4, up + 1.5, upT - 4, upT + 1.5);  // the open lid's rim
          }
        }, smooth(0.3, 0.85, o));
      }
      // The third eye. Its closed lid (rim down to the tips of the lashes) slides down from the rim like
      // a real lid, lash line first in view, until it rests on its closed line.
      if (sh > 0.001) {
        const T = THIRD, cl = T.closed[w], f = sh * sh * (3 - 2 * sh);
        const rimY = x => yAt(T.c0, T.c1, T.rim, x), clY = x => yAt(T.c0, T.c1, cl, x);
        const lashY = x => yAt(T.c0, T.c1, T.lashes, x), openY = x => yAt(T.c0, T.c1, T.open, x);
        top0 = x => rimY(x) - 1; bot0 = x => lerp(openY(x), lashY(x), f) + 1;
        layer(T.c0[0], T.c1[0], T.rim - 1, T.lashes + 1, (c, X, Y) => {
          for (let x = Math.floor(T.c0[0]); x <= T.c1[0]; x++) {
            const r = rimY(x), edge = lerp(openY(x), clY(x), f), lashLen = (lashY(x) - clY(x)) * f;
            col(c, srcs.shut, X, Y, x, r, clY(x), r, edge);
            col(c, srcs.shut, X, Y, x, clY(x), lashY(x), edge, edge + lashLen);
          }
        }, smooth(0, 0.2, sh));
      }
    }
    new ResizeObserver(size).observe(img);
    // once a side is chosen, only the side on show repaints its lids; the other catches up the moment it appears
    let stale = false;
    const shown = () => root.dataset.state !== 'chosen' || root.dataset.world === w;
    eyeLayers.push(() => { if (shown()) { stale = false; draw(); } else stale = true; });
    new MutationObserver(() => { if (stale && shown()) { stale = false; draw(); } })
      .observe(root, { attributes: true, attributeFilter: ['data-world', 'data-state'] });
    img.after(cv);
  }

  /* Eyes that look around once a side has been chosen. A copy of the picture sits over it, cut to the
     inside of the eyes, and slides a few pixels left and right: the irises move, the lids stay put.
     Eye positions are in the 1024px artwork: [centre x, centre y, half-width, half-height]. */
  const GAZE = {
    natural:    { src: '/art/hero-natural-awake.jpg', dx: 0.88, eyes: [[438, 514, 31, 11], [588, 514, 31, 11]] },
    artificial: { src: '/art/hero-artificial.webp',   dx: 0.78, eyes: [[513, 396, 38, 17]] },
  };
  function addGaze(el, w, img) {
    const g = GAZE[w];
    if (!g || reduced) return;
    const box = document.createElement('div');
    box.className = 'art-gaze'; box.setAttribute('aria-hidden', 'true');
    if (img.dataset.in) box.dataset.in = img.dataset.in;
    const pc = v => (v / 10.24).toFixed(3) + '%';
    const mask = g.eyes.map(([x, y, rx, ry]) => `radial-gradient(${pc(rx)} ${pc(ry)} at ${pc(x)} ${pc(y)}, #000 45%, transparent 100%)`).join(', ');
    box.style.webkitMaskImage = box.style.maskImage = mask;
    box.style.setProperty('--dx', g.dx + '%');
    const inner = new Image();
    inner.alt = ''; inner.decoding = 'async'; inner.src = g.src;
    inner.onerror = () => box.remove();
    box.append(inner);
    el.append(box);
  }

  /* A slot with data-art-video also gets art/name-world.mp4 laid over its still.
     "loop" repeats quietly; "once" plays a single time when it comes into view and then rests
     on its last frame, which is the still. Nothing moves for people who ask for reduced motion. */
  function addVideo(el, w, img) {
    if (reduced) return;
    const once = el.dataset.artVideo === 'once';
    const v = document.createElement('video');
    v.className = 'art-img art-video'; v.muted = true; v.playsInline = true; v.loop = !once;
    v.preload = 'auto'; v.setAttribute('aria-hidden', 'true');
    if (img.dataset.in) v.dataset.in = img.dataset.in;
    v.src = `/art/${el.dataset.art}-${w}.mp4`;
    if (once) img.classList.add('awaits-video');
    const reveal = () => img.classList.remove('awaits-video');
    setTimeout(() => { if (!v.classList.contains('is-playing')) reveal(); }, 2500);
    v.addEventListener('error', () => { reveal(); v.remove(); });
    v.addEventListener('playing', () => { v.classList.add('is-playing'); reveal(); });
    img.after(v);
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!(once && v.ended)) v.play().catch(() => {}); }
      else if (!v.ended) v.pause();
    }, { threshold: 0.15 }).observe(v);
  }

  /* ================= 2. The instrument ================= */

  const hero = document.querySelector('.hero');
  if (hero) instrument();

  function instrument() {
    const SEG = 16;
    const LEVEL_R = [0.385, 0.49, 0.6, 0.71, 0.82, 0.925];
    const LINE_W = [2.3, 1.8, 1.4, 1.05, 0.85];
    const P = 11;

    const PAL = {
      natural: {
        line: ['#5a4529', '#69532f', '#786037', '#876f41', '#957d4c'],
        bead: '#96773a', leaf: ['#2c4f3e', '#44705a', '#6f9474'],
        via: '#96773a', viaCore: '#2f5241',
        ring: 'rgba(87,72,58,.42)', tick: 'rgba(87,72,58,.5)', guide: null, lace: 'rgba(120,98,60,.13)',
        enamel: ['#3a6350', '#27473a'], disc: '#f6f1e4', ray: 'rgba(150,119,58,.3)', gold: '#a08040', goldHi: '#c2a05a',
        eyeWhite: '#fbf7ec', iris: '#3f6b52', pupil: '#14241c', orb: ['#4f7c65', '#1f3a2e'],
      },
      artificial: {
        line: ['#e6c680', '#dcb96f', '#cfab63', '#c09c57', '#b08d4c'],
        bead: '#f0d896', leaf: ['#2e7a5b', '#3f9a74', '#1f5a43'],
        via: '#e6c680', viaCore: '#56d6a0',
        ring: 'rgba(217,182,110,.5)', tick: 'rgba(217,182,110,.55)', guide: 'rgba(217,182,110,.11)', lace: 'rgba(217,182,110,.09)',
        enamel: ['#1f5a44', '#0c241b'], disc: '#091510', ray: 'rgba(217,182,110,.26)', gold: '#dcb96f', goldHi: '#f5e0a6',
        eyeWhite: '#0d1f18', iris: '#dcb96f', pupil: '#56d6a0', orb: ['#2f8a68', '#061510'],
      },
    };

    /* ----- Branch structure, built once ----- */
    const branches = [], byDepth = [[], [], [], [], []], tips = [];
    (function build() {
      const rnd = mulberry32(1922);
      function grow(parent, depth, centre, width, o0, c0, sway) {
        const c1 = { r: LEVEL_R[depth + 1], th: centre };
        const o1 = { r: LEVEL_R[depth + 1] + (rnd() - 0.5) * 0.05, th: centre + (rnd() - 0.5) * width * 0.55 };
        const b = { parent, depth, o0, o1, c0, c1, sway, bend: (rnd() - 0.5) * width, kids: 0, leaves: [],
          pts: new Float32Array((SEG + 1) * 2), tt: new Float32Array(SEG + 1) };
        branches.push(b); byDepth[depth].push(b);
        let n = 0; const p = rnd();
        if (depth < 2) n = 2;
        else if (depth === 2) n = p < 0.15 ? 1 : p < 0.85 ? 2 : 3;
        else if (depth === 3) n = p < 0.14 ? 0 : p < 0.4 ? 1 : p < 0.9 ? 2 : 3;
        b.kids = n;
        for (let k = 0; k < n; k++) { const w = width / n; grow(b, depth + 1, centre - width / 2 + w * (k + 0.5), w, o1, c1, sway); }
        const tip = n === 0;
        const count = tip ? 6 + Math.floor(rnd() * 4) : depth >= 2 ? 2 + Math.floor(rnd() * 3) : depth === 1 ? Math.floor(rnd() * 2) : 0;
        for (let i = 0; i < count; i++) {
          b.leaves.push({
            i: tip ? SEG - Math.floor(rnd() * 4) : 5 + Math.floor(rnd() * (SEG - 5)),
            dx: (rnd() - 0.5) * (tip ? 0.08 : 0.055), dy: (rnd() - 0.5) * (tip ? 0.08 : 0.055),
            rad: tip ? 0.007 + rnd() * 0.009 : 0.005 + rnd() * 0.006, k: Math.floor(rnd() * 3),
          });
        }
        if (tip) tips.push(b);
      }
      for (let i = 0; i < P; i++) {
        const c = (i / P) * TAU;
        grow(null, 0, c, TAU / P, { r: LEVEL_R[0], th: c + (rnd() - 0.5) * 0.04 }, { r: LEVEL_R[0], th: c }, rnd() * TAU);
      }
    })();

    const pulseRnd = mulberry32(7);
    function newPulse(p) {
      const chain = [];
      for (let b = tips[Math.floor(pulseRnd() * tips.length)]; b; b = b.parent) chain.unshift(b);
      p.chain = chain; p.u = 0; p.speed = 0.25 + pulseRnd() * 0.25;
      return p;
    }
    const pulses = Array.from({ length: 18 }, () => { const p = newPulse({}); p.u = pulseRnd(); return p; });
    const orbs = [{ a: 0.6, s: 0.05 }, { a: 2.9, s: -0.035 }, { a: 4.6, s: 0.022 }];

    /* ----- State ----- */
    const panes = [...hero.querySelectorAll('.pane')].map(el => ({
      el, world: el.dataset.world, canvas: el.querySelector('canvas'), ctx: el.querySelector('canvas').getContext('2d'),
    }));
    let W = 0, H = 0, DPR = 1, band = 80;
    let M = world === 'artificial' ? 1 : 0;
    let split = 0, commit = null, morph = null, fx = 0.5;
    let px = null, py = null;
    let time = 0, last = 0, running = false, onScreen = true;
    const G = { cx: 0, cy: 0, R: 1, rot: 0, s: 1, F: 1, eyeX: 0, eyeY: 0, eyeR: 0 };

    function field(x) {
      if (state === 'chosen') return M;
      const u = clamp01((x - (split - band)) / (2 * band));
      return u * u * (3 - 2 * u);
    }

    function resize() {
      const box = hero.getBoundingClientRect();
      if (Math.abs(box.width - W) < 0.5 && Math.abs(box.height - H) < 0.5) return;
      W = box.width; H = box.height;
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      band = Math.max(46, W * 0.06);
      for (const p of panes) { p.canvas.width = Math.round(W * DPR); p.canvas.height = Math.round(H * DPR); }
      if (state === 'threshold') { split = W / 2; hero.style.setProperty('--split', split + 'px'); }
      if (!running) renderOnce();
    }

    /* ----- Geometry ----- */
    function computeGeometry() {
      const wide = W >= 900;
      const target = (state === 'chosen' || commit) && wide ? ((commit ? commit.world : world) === 'artificial' ? 0.34 : 0.66) : 0.5;
      fx += (target - fx) * (reduced ? 1 : 0.045);
      G.cx = W * fx;
      G.cy = H * (wide ? 0.52 : 0.42);
      G.R = wide ? Math.min(W * 0.3, H * 0.385) : Math.min(W * 0.42, H * 0.3);
      G.s = Math.max(0.55, Math.min(1.25, G.R / 340));
      G.rot = time * 0.016;
      G.F = G.R * 0.272;
      G.eyeX = G.cx; G.eyeY = G.cy - G.F * 0.56; G.eyeR = G.F * 0.24;
      const { cx, cy, R, rot } = G;
      for (const b of branches) {
        const { o0, o1, c0, c1, pts, tt } = b;
        for (let i = 0; i <= SEG; i++) {
          const s = i / SEG, e = s * s * (3 - 2 * s);
          const ro = o0.r + (o1.r - o0.r) * s;
          const to = o0.th + (o1.th - o0.th) * e + Math.sin(Math.PI * s) * b.bend * 0.3
            + 0.02 * Math.sin(time * 0.7 + ro * 5 + b.sway) * (ro - 0.3) * 1.5 + rot;
          let rc, tc;
          if (s < 0.5) { rc = c0.r; tc = c0.th + (c1.th - c0.th) * (s * 2); }
          else { rc = c0.r + (c1.r - c0.r) * ((s - 0.5) * 2); tc = c1.th; }
          tc += rot;
          const xo = cx + R * ro * Math.cos(to), yo = cy + R * ro * Math.sin(to);
          const xc = cx + R * rc * Math.cos(tc), yc = cy + R * rc * Math.sin(tc);
          const t = field((xo + xc) / 2);
          pts[i * 2] = xo + (xc - xo) * t; pts[i * 2 + 1] = yo + (yc - yo) * t; tt[i] = t;
        }
      }
    }

    /* ----- Drawing ----- */
    function draw(p) {
      const c = p.ctx, pal = PAL[p.world], art = p.world === 'artificial';
      const { cx, cy, R, rot, s } = G;
      c.setTransform(DPR, 0, 0, DPR, 0, 0);
      c.clearRect(0, 0, W, H);
      c.lineCap = 'round'; c.lineJoin = 'round';

      // Lace: a rosette of large overlapping circles behind everything.
      c.strokeStyle = pal.lace; c.lineWidth = 1;
      c.beginPath();
      for (let i = 0; i < P * 2; i++) {
        const a = (i / (P * 2)) * TAU + rot, x = cx + R * 0.62 * Math.cos(a), y = cy + R * 0.62 * Math.sin(a);
        c.moveTo(x + R * 0.36, y); c.arc(x, y, R * 0.36, 0, TAU);
      }
      c.stroke();

      if (pal.guide) {
        c.strokeStyle = pal.guide; c.lineWidth = 1;
        for (let i = 1; i < LEVEL_R.length; i++) { c.beginPath(); c.arc(cx, cy, R * LEVEL_R[i], 0, TAU); c.stroke(); }
      }

      // Outer astrolabe rings, ticks and orbiting spheres.
      c.strokeStyle = pal.ring; c.lineWidth = 1;
      c.beginPath(); c.arc(cx, cy, R * 1.03, 0, TAU); c.stroke();
      c.lineWidth = 0.6;
      c.beginPath(); c.arc(cx, cy, R * 1.085, 0, TAU); c.stroke();
      c.strokeStyle = pal.tick; c.lineWidth = 0.8;
      c.beginPath();
      for (let i = 0; i < 144; i++) {
        const a = (i / 144) * TAU - rot * 2.5;
        const r1 = R * (i % 12 === 0 ? 1.062 : i % 6 === 0 ? 1.05 : 1.042);
        c.moveTo(cx + R * 1.03 * Math.cos(a), cy + R * 1.03 * Math.sin(a));
        c.lineTo(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a));
      }
      c.stroke();
      for (const o of orbs) {
        const a = o.a + time * o.s;
        const x = cx + R * 1.085 * Math.cos(a), y = cy + R * 1.085 * Math.sin(a), r = R * 0.021;
        const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        g.addColorStop(0, pal.orb[0]); g.addColorStop(1, pal.orb[1]);
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
        c.strokeStyle = pal.gold; c.lineWidth = 1; c.stroke();
        c.lineWidth = 0.6; c.beginPath(); c.arc(x, y, r * 1.75, 0, TAU); c.stroke();
      }

      // Branches, thickest first.
      for (let d = 0; d < byDepth.length; d++) {
        c.beginPath();
        for (const b of byDepth[d]) {
          const q = b.pts; c.moveTo(q[0], q[1]);
          for (let i = 1; i <= SEG; i++) c.lineTo(q[i * 2], q[i * 2 + 1]);
        }
        c.strokeStyle = pal.line[d]; c.lineWidth = LINE_W[d] * s; c.stroke();
      }
      // Beads at forks.
      c.fillStyle = pal.bead; c.beginPath();
      for (const b of branches) {
        if (!b.kids) continue;
        const x = b.pts[SEG * 2], y = b.pts[SEG * 2 + 1], r = (b.depth < 2 ? 2.6 : 1.9) * s;
        c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU);
      }
      c.fill();
      // Foliage shrinks to nothing as a branch becomes a trace.
      for (let k = 0; k < 3; k++) {
        c.fillStyle = pal.leaf[k]; c.beginPath();
        for (const b of branches) for (const l of b.leaves) {
          if (l.k !== k) continue;
          const t = b.tt[l.i], r = l.rad * R * (1 - t);
          if (r < 0.35) continue;
          const x = b.pts[l.i * 2] + l.dx * R * (1 - t * 0.7), y = b.pts[l.i * 2 + 1] + l.dy * R * (1 - t * 0.7);
          c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU);
        }
        c.fill();
      }
      // Terminal nodes appear as a branch becomes a trace.
      c.strokeStyle = pal.via; c.lineWidth = 1; c.beginPath();
      for (const b of tips) {
        const r = 3.4 * s * b.tt[SEG]; if (r < 0.4) continue;
        const x = b.pts[SEG * 2], y = b.pts[SEG * 2 + 1]; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU);
      }
      c.stroke();
      c.fillStyle = pal.viaCore; c.beginPath();
      for (const b of tips) {
        const r = 1.5 * s * b.tt[SEG]; if (r < 0.3) continue;
        const x = b.pts[SEG * 2], y = b.pts[SEG * 2 + 1]; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU);
      }
      c.fill();
      // Signals travelling outward along the traces.
      if (art) {
        c.save();
        c.shadowColor = 'rgba(255,225,150,.9)'; c.shadowBlur = 9 * s; c.fillStyle = '#fff4d2';
        for (const pu of pulses) {
          const f = pu.u * pu.chain.length;
          const b = pu.chain[Math.min(pu.chain.length - 1, Math.floor(f))];
          const g = (f - Math.floor(f)) * SEG, i = Math.min(SEG - 1, Math.floor(g)), fr = g - i;
          const a = b.tt[i] * Math.sin(Math.PI * pu.u);
          if (a < 0.05) continue;
          c.globalAlpha = a; c.beginPath();
          c.arc(b.pts[i * 2] + (b.pts[i * 2 + 2] - b.pts[i * 2]) * fr, b.pts[i * 2 + 1] + (b.pts[i * 2 + 3] - b.pts[i * 2 + 1]) * fr, 1.9 * s, 0, TAU);
          c.fill();
        }
        c.restore();
      }

      drawHalo(c, pal);
      if (faceImg[p.world]) drawFaceImage(c, faceImg[p.world], pal); else drawFace(c, pal, art);
    }

    function drawHalo(c, pal) {
      const { cx, cy, R, rot, s } = G;
      c.fillStyle = pal.disc; c.beginPath(); c.arc(cx, cy, R * 0.372, 0, TAU); c.fill();
      c.strokeStyle = pal.gold; c.lineWidth = 1.6 * s; c.stroke();
      const g = c.createRadialGradient(cx, cy, R * 0.3, cx, cy, R * 0.358);
      g.addColorStop(0, pal.enamel[1]); g.addColorStop(0.5, pal.enamel[0]); g.addColorStop(1, pal.enamel[1]);
      c.fillStyle = g; c.beginPath();
      c.arc(cx, cy, R * 0.358, 0, TAU); c.arc(cx, cy, R * 0.3, 0, TAU, true); c.fill();
      c.strokeStyle = pal.gold; c.lineWidth = 1 * s;
      c.beginPath(); c.arc(cx, cy, R * 0.358, 0, TAU); c.stroke();
      c.beginPath(); c.arc(cx, cy, R * 0.3, 0, TAU); c.stroke();

      // Rosette that squares off into a gear.
      const K = 26, N = 720;
      for (let row = 0; row < 2; row++) {
        c.beginPath();
        for (let i = 0; i <= N; i++) {
          const th = (i / N) * TAU, a = th - rot * 3 + (row ? Math.PI / K : 0);
          const t = field(cx + R * 0.33 * Math.cos(a));
          const sn = Math.abs(Math.sin((K * th) / 2));
          const petal = Math.pow(sn, 0.75), tooth = clamp01((sn - 0.42) * 6);
          const w = petal + (tooth - petal) * t;
          const r = R * ((row ? 0.307 : 0.312) + (row ? 0.022 : 0.036) * w);
          const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
          i ? c.lineTo(x, y) : c.moveTo(x, y);
        }
        c.strokeStyle = row ? pal.gold : pal.goldHi; c.lineWidth = (row ? 0.8 : 1.2) * s; c.stroke();
      }

      // Inner field: pearls and a sunburst behind the head.
      c.fillStyle = pal.goldHi; c.beginPath();
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * TAU + rot * 2, x = cx + R * 0.286 * Math.cos(a), y = cy + R * 0.286 * Math.sin(a), r = R * 0.0042;
        c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU);
      }
      c.fill();
      c.strokeStyle = pal.ray; c.lineWidth = 0.8;
      c.beginPath();
      for (let i = 0; i < 96; i++) {
        const a = (i / 96) * TAU + rot * 2, r0 = R * 0.1, r1 = R * (i % 2 ? 0.245 : 0.272);
        c.moveTo(cx + r0 * Math.cos(a), cy + r0 * Math.sin(a)); c.lineTo(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a));
      }
      c.stroke();
    }

    /* A rendered face can replace the drawn one: art/face-natural.* and art/face-artificial.*
       (square, face centred). It is set into the round field inside the halo. */
    const faceImg = {};
    for (const w of ['natural', 'artificial']) {
      const exts = ['webp', 'jpg', 'png'], im = new Image();
      let i = 0;
      im.onload = () => { faceImg[w] = im; if (!running) renderOnce(); };
      im.onerror = () => { if (++i < exts.length) im.src = `/art/face-${w}.${exts[i]}`; };
      im.src = `/art/face-${w}.${exts[0]}`;
    }
    function drawFaceImage(c, im, pal) {
      const { cx, cy, R, s } = G, r = R * 0.298;
      const k = Math.max((2 * r) / im.naturalWidth, (2 * r) / im.naturalHeight);
      c.save();
      c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.clip();
      c.drawImage(im, cx - (im.naturalWidth * k) / 2, cy - (im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k);
      c.restore();
      c.strokeStyle = pal.gold; c.lineWidth = 1.2 * s; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke();
    }

    /* The face, in a unit space where the head runs from y = -1 (crown) to y = 1 (chin). */
    function headPath(c) {
      c.beginPath(); c.moveTo(0, -1);
      c.bezierCurveTo(0.42, -1.02, 0.7, -0.72, 0.7, -0.3);
      c.bezierCurveTo(0.7, 0.1, 0.6, 0.48, 0.39, 0.78);
      c.bezierCurveTo(0.27, 0.94, 0.12, 1, 0, 1);
      c.bezierCurveTo(-0.12, 1, -0.27, 0.94, -0.39, 0.78);
      c.bezierCurveTo(-0.6, 0.48, -0.7, 0.1, -0.7, -0.3);
      c.bezierCurveTo(-0.7, -0.72, -0.42, -1.02, 0, -1);
      c.closePath();
    }
    function featurePath(c) {
      c.beginPath();
      for (const m of [1, -1]) {
        c.moveTo(0.06 * m, -0.16); c.bezierCurveTo(0.18 * m, -0.3, 0.42 * m, -0.33, 0.57 * m, -0.2);     // brow
        c.moveTo(0.19 * m, -0.06); c.quadraticCurveTo(0.36 * m, 0.035, 0.53 * m, -0.07);                 // closed lid
        c.moveTo(0.06 * m, -0.16); c.lineTo(0.085 * m, 0.27);                                            // nose ridge
        c.bezierCurveTo(0.19 * m, 0.28, 0.19 * m, 0.39, 0.07 * m, 0.385); c.lineTo(0, 0.41);             // nostril
      }
      c.moveTo(-0.2, 0.61); c.quadraticCurveTo(-0.1, 0.555, 0, 0.588); c.quadraticCurveTo(0.1, 0.555, 0.2, 0.61); // upper lip
      c.moveTo(-0.2, 0.61); c.quadraticCurveTo(0, 0.652, 0.2, 0.61);                                               // parting
      c.moveTo(-0.13, 0.672); c.quadraticCurveTo(0, 0.74, 0.13, 0.672);                                            // lower lip
    }

    function drawFace(c, pal, art) {
      const { cx, cy, F, s } = G;
      const px1 = 1 / F;   // one screen pixel in face units
      c.save();
      c.translate(cx, cy); c.scale(F, F);

      if (!art) {
        // Carved ivory mask.
        c.save();
        c.shadowColor = 'rgba(60,42,20,.38)'; c.shadowBlur = 22 * s; c.shadowOffsetX = 5 * s; c.shadowOffsetY = 10 * s;
        const g = c.createLinearGradient(-0.7, -1, 0.7, 1);
        g.addColorStop(0, '#fffcf3'); g.addColorStop(0.55, '#ece2cc'); g.addColorStop(1, '#cfc0a0');
        headPath(c); c.fillStyle = g; c.fill();
        c.restore();
        c.strokeStyle = '#b7a37c'; c.lineWidth = px1; headPath(c); c.stroke();
        c.save(); headPath(c); c.clip();
        c.fillStyle = 'rgba(110,88,56,.11)';
        for (const m of [1, -1]) { c.beginPath(); c.ellipse(0.36 * m, -0.09, 0.23, 0.13, 0, 0, TAU); c.fill(); }
        c.beginPath(); c.moveTo(0.06, -0.16); c.lineTo(0.085, 0.27); c.lineTo(0.2, 0.34); c.lineTo(0.15, -0.08); c.closePath(); c.fill();
        c.beginPath(); c.ellipse(0, 0.86, 0.3, 0.1, 0, 0, TAU); c.fill();
        c.restore();
        c.save(); c.translate(1.3 * px1, 1.3 * px1); featurePath(c); c.strokeStyle = '#fffdf6'; c.lineWidth = 1.7 * px1 * s; c.stroke(); c.restore();
        featurePath(c); c.strokeStyle = '#75613f'; c.lineWidth = 1.35 * px1 * s; c.stroke();
        // Gold inlay: a line from the third eye to the bridge, and three beads under each eye.
        c.strokeStyle = pal.gold; c.lineWidth = px1;
        c.beginPath(); c.moveTo(0, -0.33); c.lineTo(0, -0.19); c.stroke();
        c.fillStyle = pal.goldHi; c.beginPath();
        for (const m of [1, -1]) for (let i = 0; i < 3; i++) { const y = 0.1 + i * 0.085, r = 0.017 - i * 0.003; c.moveTo(0.36 * m + r, y); c.arc(0.36 * m, y, r, 0, TAU); }
        c.fill();
      } else {
        // Gilded wire mask.
        c.save();
        c.shadowColor = 'rgba(217,182,110,.45)'; c.shadowBlur = 18 * s;
        const g = c.createRadialGradient(0, -0.3, 0.1, 0, 0, 1.1);
        g.addColorStop(0, '#17402f'); g.addColorStop(1, '#06120d');
        headPath(c); c.fillStyle = g; c.fill();
        c.restore();
        c.strokeStyle = pal.gold; c.lineWidth = 1.5 * px1 * s; headPath(c); c.stroke();
        c.globalAlpha = 0.32;
        for (const k of [0.9, 0.8]) { c.save(); c.scale(k, k); c.lineWidth = (0.8 * px1) / k; headPath(c); c.stroke(); c.restore(); }
        c.globalAlpha = 1;
        // Cheek dials and traces.
        c.lineWidth = px1;
        for (const m of [1, -1]) {
          const x = 0.385 * m, y = 0.2;
          c.beginPath(); c.arc(x, y, 0.135, 0, TAU); c.moveTo(x + 0.07, y); c.arc(x, y, 0.07, 0, TAU);
          for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; c.moveTo(x + 0.105 * Math.cos(a), y + 0.105 * Math.sin(a)); c.lineTo(x + 0.135 * Math.cos(a), y + 0.135 * Math.sin(a)); }
          c.moveTo(x, y + 0.135); c.lineTo(x, 0.5); c.lineTo(0.2 * m, 0.8);
          c.moveTo(x + 0.135 * m, y); c.lineTo(0.62 * m, y); c.lineTo(0.66 * m, y - 0.16);
          c.moveTo(0.57 * m, -0.2); c.lineTo(0.64 * m, -0.34);
          c.stroke();
          c.save(); c.shadowColor = pal.pupil; c.shadowBlur = 8 * s; c.fillStyle = pal.pupil;
          c.beginPath(); c.arc(x, y, 0.028, 0, TAU); c.fill();
          c.beginPath(); c.arc(0.2 * m, 0.8, 0.018, 0, TAU); c.fill();
          c.restore();
        }
        c.setLineDash([px1 * 1.5, px1 * 4]);
        c.beginPath(); c.moveTo(0, -0.3); c.lineTo(0, -0.18); c.moveTo(0, 0.76); c.lineTo(0, 0.98); c.stroke();
        c.setLineDash([]);
        featurePath(c); c.strokeStyle = pal.goldHi; c.lineWidth = 1.3 * px1 * s; c.stroke();
        // A line of light under each closed lid.
        c.save(); c.shadowColor = pal.pupil; c.shadowBlur = 7 * s; c.strokeStyle = pal.pupil; c.lineWidth = px1;
        c.beginPath();
        for (const m of [1, -1]) { c.moveTo(0.22 * m, -0.025); c.quadraticCurveTo(0.36 * m, 0.06, 0.5 * m, -0.035); }
        c.stroke(); c.restore();
      }

      // The third eye: open, follows the pointer, blinks.
      const ey = -0.56;
      c.strokeStyle = pal.gold; c.lineWidth = px1;
      c.beginPath(); c.arc(0, ey, 0.235, 0, TAU);
      for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, r0 = 0.235, r1 = i % 2 ? 0.26 : 0.285; c.moveTo(r0 * Math.cos(a), ey + r0 * Math.sin(a)); c.lineTo(r1 * Math.cos(a), ey + r1 * Math.sin(a)); }
      c.stroke();
      const cyc = time % 6.5;
      const blink = reduced ? 1 : 1 - Math.exp(-Math.pow((cyc - 6.2) / 0.09, 2));
      const aw = 0.185, ah = 0.085 * Math.max(0.04, blink);
      let lx = 0, ly = 0;
      if (px !== null) {
        const dx = px - G.eyeX, dy = py - G.eyeY, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / (G.R * 1.2));
        lx = (dx / d) * m * 0.055; ly = (dy / d) * m * 0.022;
      }
      c.beginPath();
      c.moveTo(-aw, ey); c.quadraticCurveTo(0, ey - ah * 2.1, aw, ey); c.quadraticCurveTo(0, ey + ah * 2.1, -aw, ey); c.closePath();
      c.fillStyle = pal.eyeWhite; c.fill();
      c.save(); c.clip();
      c.fillStyle = pal.iris; c.beginPath(); c.arc(lx, ey + ly, 0.078, 0, TAU); c.fill();
      if (art) { c.shadowColor = pal.pupil; c.shadowBlur = 10 * s; }
      c.fillStyle = pal.pupil; c.beginPath(); c.arc(lx, ey + ly, 0.036, 0, TAU); c.fill();
      c.restore();
      c.strokeStyle = pal.gold; c.lineWidth = 1.2 * px1 * s; c.stroke();
      c.restore();
    }

    /* ----- The eyes -----
       One state, shared by both halves of the medallion, so the face never shows one eye open and one
       closed, or half a third eye:
         rest        face eyes closed, third eye shut    (on arrival, before anyone leans either way)
         human       face eyes open,   third eye shut
         artificial  face eyes closed, third eye open
       The lids themselves are drawn by addEyes (above) from window.__eyes, which this animates.
       Whatever has to close goes first; whatever opens follows as it finishes. On the threshold the state
       follows the way the dividing line has leaned, with a dead zone in the middle and a short dwell,
       so it trails calmly behind the pointer instead of snapping. */
    const EYES = { rest: { open: 0, shut: 1 }, human: { open: 1, shut: 1 }, artificial: { open: 0, shut: 0 } };
    let eyes = 'rest', eyesCand = null, eyesCandAt = 0, settleAt = 0, gazeTimer = 0, tween = null;
    const eyeVal = window.__eyes;
    const easeLid = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);   // slow in, slow out
    const drawEyes = () => { for (const d of window.__eyeLayers || []) d(); };
    // Whatever has to close goes first; whatever opens starts as the close is finishing.
    function paintEyes(instant) {
      const t = EYES[eyes], parts = [];
      const closing = [], opening = [];
      if (t.open < eyeVal.open) closing.push({ key: 'open', dur: 0.9 });
      if (t.shut > eyeVal.shut) closing.push({ key: 'shut', dur: 0.85 });
      if (t.open > eyeVal.open) opening.push({ key: 'open', dur: 1.1 });
      if (t.shut < eyeVal.shut) opening.push({ key: 'shut', dur: 1.0 });
      const lead = closing.length ? Math.max(...closing.map(c => c.dur)) * 0.75 : 0;
      for (const c of closing) parts.push({ ...c, at: 0 });
      for (const c of opening) parts.push({ ...c, at: lead });
      for (const p of parts) { p.from = eyeVal[p.key]; p.to = t[p.key]; }
      const total = parts.length ? Math.max(...parts.map(p => p.at + p.dur)) : 0;
      if (instant || reduced || !parts.length) {
        eyeVal.open = t.open; eyeVal.shut = t.shut; tween = null; drawEyes();
        settleAt = performance.now();
      } else {
        const t0 = performance.now();
        settleAt = t0 + total * 1000;
        const my = tween = { parts, t0 };
        const step = nowMs => {
          if (tween !== my) return;
          const el = (nowMs - t0) / 1000;
          for (const p of parts) eyeVal[p.key] = lerp(p.from, p.to, easeLid(clamp01((el - p.at) / p.dur)));
          drawEyes();
          if (el < total) requestAnimationFrame(step); else tween = null;
        };
        requestAnimationFrame(step);
      }
      hero.classList.remove('gaze-human', 'gaze-artificial');
      scheduleGaze();
    }
    // Once a side is chosen and its eyes have settled open, they start to look around.
    function scheduleGaze() {
      clearTimeout(gazeTimer);
      if (eyes === 'rest') return;
      gazeTimer = setTimeout(() => { if (state === 'chosen') hero.classList.add('gaze-' + eyes); },
        Math.max(0, settleAt - performance.now()) + 250);
    }
    function setEyes(next, instant) {
      if (next === eyes && !instant) { scheduleGaze(); return; }
      eyes = next; paintEyes(instant);
    }
    const eyesFor = w => (w === 'natural' ? 'human' : 'artificial');
    function leanEyes(nowMs) {
      const lean = split - W / 2, edge = W * 0.05;
      const cand = lean > edge ? 'human' : lean < -edge ? 'artificial' : null;
      if (!cand || cand === eyes) { eyesCand = null; return; }
      if (eyesCand !== cand) { eyesCand = cand; eyesCandAt = nowMs; }
      else if (nowMs - eyesCandAt > 220) setEyes(cand);
    }
    if (state === 'chosen') setEyes(eyesFor(world), true);

    /* ----- Loop ----- */
    const hasArt = p => p.el.classList.contains('has-' + p.world);   // an image has replaced the drawing
    const visiblePanes = () => (state === 'chosen' ? panes.filter(p => p.world === world) : panes).filter(p => !hasArt(p));
    function renderOnce() { computeGeometry(); for (const p of visiblePanes()) draw(p); }
    function frame(now) {
      if (!running) return;
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000 || 0));   // the first frame can predate start()
      last = now; time += dt;
      if (state === 'threshold') {
        const target = W / 2 - (px !== null ? (px - W / 2) * 0.45 : 0) + Math.sin(time * 0.55) * W * 0.012;
        split += (target - split) * Math.min(1, dt * 4.5);
        hero.style.setProperty('--split', split.toFixed(1) + 'px');
        root.style.setProperty('--split', split.toFixed(1) + 'px');
        leanEyes(now);
      } else if (commit) {
        const p = clamp01((now - commit.t0) / commit.dur);
        split = commit.from + (commit.to - commit.from) * ease(p);
        hero.style.setProperty('--split', split.toFixed(1) + 'px');
        root.style.setProperty('--split', split.toFixed(1) + 'px');
        if (p >= 1) finishCommit();
      }
      if (morph) {
        const p = clamp01((now - morph.t0) / morph.dur);
        M = morph.from + (morph.to - morph.from) * ease(p);
        if (p >= 1) morph = null;
      }
      for (const pu of pulses) { pu.u += dt * pu.speed; if (pu.u >= 1) newPulse(pu); }
      renderOnce();
      requestAnimationFrame(frame);
    }
    function start() { if (running || reduced || !onScreen || document.hidden) return; running = true; last = performance.now(); requestAnimationFrame(frame); }
    function stop() { running = false; }

    /* ----- Choosing a world at the threshold ----- */
    let justChose = false;
    function choose(w) {
      if (state !== 'threshold') return;
      world = w; root.dataset.world = w; justChose = true;
      setEyes(eyesFor(w));
      commit = { world: w, from: split, to: w === 'natural' ? W + band + 24 : -band - 24, t0: performance.now(), dur: 1000 };
      state = 'committing'; root.dataset.state = 'committing';
      remember(w);
      onWorld.forEach(f => f(w));
      if (location.search) history.replaceState(null, '', location.pathname);
      if (reduced || !running) finishCommit();
      else setTimeout(() => { if (commit) finishCommit(); }, commit.dur + 400);   // if frames are throttled
    }
    function finishCommit() {
      if (state === 'chosen') return;
      commit = null;
      state = 'chosen'; root.dataset.state = 'chosen';
      M = world === 'artificial' ? 1 : 0;
      hero.style.removeProperty('--split');
      root.style.removeProperty('--split');
      if (sw) sw.setAttribute('aria-checked', String(world === 'artificial'));
      setEyes(eyesFor(world));
      if (!running) renderOnce();
      // Ease the page down a little so the medallion moves aside and the top of the list shows.
      if (justChose) {
        justChose = false;
        if (scrollY < 10) {
          const to = Math.round(innerHeight * 0.55);
          if (reduced) window.scrollTo(0, to);
          else {   // our own scroll, so it carries straight on from the reveal with the same easing
            const t0 = performance.now(), dur = 750;
            const step = t => { const p = clamp01((t - t0) / dur); window.scrollTo({ top: to * (1 - Math.pow(1 - p, 3)), behavior: 'instant' }); if (p < 1) requestAnimationFrame(step); };
            requestAnimationFrame(step);
          }
        }
      }
    }

    onWorldAnimated.push(w => {
      const target = w === 'artificial' ? 1 : 0;
      if (reduced) { M = target; return; }
      morph = { from: M, to: target, t0: performance.now(), dur: 1600 };
      start();
    });
    onWorld.push(w => { if (state === 'chosen') { renderOnce(); setEyes(eyesFor(w)); } });

    /* ----- Wiring ----- */
    const overEye = () => px !== null && Math.hypot(px - G.eyeX, py - G.eyeY) < G.eyeR * 1.15;
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      px = e.clientX - r.left; py = e.clientY - r.top;
      hero.classList.toggle('on-eye', state === 'chosen' && overEye());
    });
    hero.addEventListener('pointerleave', () => { px = py = null; hero.classList.remove('on-eye'); });

    // Three clicks on the third eye open the cabinet.
    let eyeClicks = 0, eyeTimer = 0;
    hero.addEventListener('click', e => {
      const r = hero.getBoundingClientRect();
      if (state === 'threshold') {
        // Only the corner titles and their Enter buttons choose; the medallion itself does not.
        const zone = e.target.closest('[data-choose], .hero-text');
        if (!zone) return;
        return choose(zone.dataset.choose || zone.closest('.pane').dataset.world);
      }
      if (state !== 'chosen') return;
      px = e.clientX - r.left; py = e.clientY - r.top;
      if (!overEye()) return;
      clearTimeout(eyeTimer);
      if (++eyeClicks >= 3) { location.href = hero.dataset.cabinet || 'cabinet.html'; return; }
      eyeTimer = setTimeout(() => { eyeClicks = 0; }, 2500);
    });

    new IntersectionObserver(es => { onScreen = es[0].isIntersecting; onScreen ? start() : stop(); }).observe(hero);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    // The hero's box can change without a window resize (toolbars, late layout), which would stretch the drawing.
    new ResizeObserver(resize).observe(hero);

    // Test hook: ?t=12 freezes the figure at a given time for screenshots.
    const frozen = new URLSearchParams(location.search).get('t');
    if (frozen !== null) { time = parseFloat(frozen) || 0; fx = state === 'chosen' && innerWidth >= 900 ? (world === 'artificial' ? 0.34 : 0.66) : 0.5; }
    resize();
    if (frozen === null) start(); else renderOnce();
  }

  /* ================= 3. The landscape plate ================= */

  document.querySelectorAll('canvas.landscape').forEach(cv => {
    const c = cv.getContext('2d');
    const RIDGES = 9, FIG_RIDGE = 5;
    const rnd = mulberry32(88);
    const motes = Array.from({ length: 26 }, () => ({ x: rnd(), y: 0.2 + rnd() * 0.6, r: 0.6 + rnd() * 2.2, s: 0.004 + rnd() * 0.012, ph: rnd() * TAU }));
    let W = 0, H = 0, DPR = 1, time = 0, last = 0, running = false, visible = false;

    const NAT = ['#d5d8c0', '#bfc8ab', '#a4b594', '#86a17f', '#688c6c', '#4d775a', '#3a624b', '#2c4f3e', '#213d30'];
    function resize() {
      const r = cv.getBoundingClientRect();
      W = r.width; H = r.height; DPR = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      draw();
    }
    function ridgeY(x, j) {
      const u = x / W, f = 1 + j * 0.33;
      const h = Math.sin(u * TAU * 1.1 * f + j * 1.7 + time * 0.012 * (j + 1)) * 0.5
        + Math.sin(u * TAU * 2.3 * f + j * 4.1) * 0.28
        + Math.sin(u * TAU * 5.3 * f + j * 2.3 + time * 0.03) * 0.12;
      return H * (0.42 + 0.062 * j) - H * (0.03 + 0.011 * j) * h;
    }
    function ridge(j) {
      c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= W + 6; x += 6) c.lineTo(x, ridgeY(x, j));
      c.lineTo(W, H); c.closePath();
    }
    function draw() {
      if (!W) return;
      const art = root.dataset.world === 'artificial';
      c.setTransform(DPR, 0, 0, DPR, 0, 0);
      c.clearRect(0, 0, W, H);
      const sky = c.createLinearGradient(0, 0, 0, H);
      if (art) { sky.addColorStop(0, '#050d0a'); sky.addColorStop(0.6, '#0c2018'); sky.addColorStop(1, '#07110d'); }
      else { sky.addColorStop(0, '#f3ecda'); sky.addColorStop(0.5, '#ebe6d0'); sky.addColorStop(1, '#dfe0c8'); }
      c.fillStyle = sky; c.fillRect(0, 0, W, H);
      // Sun (natural) or target (artificial)
      const sx = W * 0.7, sy = H * 0.34, sr = Math.min(W, H) * 0.2;
      if (art) {
        c.strokeStyle = 'rgba(217,182,110,.55)'; c.lineWidth = 1;
        for (let i = 1; i <= 5; i++) { c.globalAlpha = 0.9 - i * 0.14; c.beginPath(); c.arc(sx, sy, (sr * i) / 4, 0, TAU); c.stroke(); }
        c.globalAlpha = 0.5; c.beginPath(); c.moveTo(sx - sr * 1.5, sy); c.lineTo(sx + sr * 1.5, sy); c.moveTo(sx, sy - sr * 1.5); c.lineTo(sx, sy + sr * 1.5); c.stroke();
        c.globalAlpha = 1;
        c.fillStyle = 'rgba(240,216,150,.5)';
        for (let i = 0; i < 16; i++) for (let j = 0; j < 5; j++) c.fillRect((W / 16) * (i + 0.5), ((H * 0.4) / 5) * (j + 0.5), 1, 1);
      } else {
        const g = c.createRadialGradient(sx, sy, 0, sx, sy, sr * 2.2);
        g.addColorStop(0, 'rgba(255,252,238,1)'); g.addColorStop(0.42, 'rgba(250,240,205,.75)'); g.addColorStop(1, 'rgba(250,240,205,0)');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        c.strokeStyle = 'rgba(150,119,58,.6)'; c.lineWidth = 1; c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.stroke();
        c.strokeStyle = 'rgba(150,119,58,.28)'; c.beginPath(); c.arc(sx, sy, sr * 1.18, 0, TAU); c.stroke();
      }
      // Ridges, far to near
      for (let j = 0; j < RIDGES; j++) {
        ridge(j);
        if (art) {
          c.fillStyle = '#07110d'; c.fill();
          c.strokeStyle = `rgba(217,182,110,${0.16 + j * 0.075})`; c.lineWidth = 1; c.stroke();
        } else {
          c.fillStyle = NAT[j]; c.fill();
          const m = c.createLinearGradient(0, H * (0.4 + 0.062 * j), 0, H * (0.52 + 0.062 * j));
          m.addColorStop(0, 'rgba(243,236,218,0)'); m.addColorStop(1, `rgba(243,236,218,${0.3 - j * 0.03})`);
          c.fillStyle = m; c.fill();
        }
        if (j === FIG_RIDGE) figure(art);
      }
      // Pollen (natural) or lights (artificial)
      for (const m of motes) {
        const x = ((m.x + time * m.s) % 1) * W, y = H * m.y + Math.sin(time * 0.4 + m.ph) * 8;
        c.save();
        if (art) { c.shadowColor = '#56d6a0'; c.shadowBlur = 10; c.fillStyle = `rgba(210,255,235,${0.35 + 0.4 * Math.abs(Math.sin(time * 0.5 + m.ph))})`; }
        else c.fillStyle = 'rgba(184,150,80,.55)';
        c.beginPath(); c.arc(x, y, art ? m.r * 0.9 : m.r * 0.7, 0, TAU); c.fill(); c.restore();
      }
    }
    function figure(art) {
      const x = W * 0.3, y = ridgeY(x, FIG_RIDGE) + 2, h = Math.max(26, H * 0.085);
      c.save();
      if (art) { c.shadowColor = '#7dffc8'; c.shadowBlur = 22; c.fillStyle = '#eafff4'; }
      else c.fillStyle = '#16261e';
      c.beginPath(); c.arc(x, y - h * 0.9, h * 0.085, 0, TAU); c.fill();
      c.beginPath();
      c.moveTo(x - h * 0.1, y - h * 0.78); c.quadraticCurveTo(x, y - h * 0.84, x + h * 0.1, y - h * 0.78);
      c.lineTo(x + h * 0.06, y); c.lineTo(x - h * 0.06, y); c.closePath(); c.fill();
      c.restore();
    }
    function frame(now) {
      if (!running) return;
      time += Math.max(0, Math.min(0.05, (now - last) / 1000 || 0)); last = now;
      draw(); requestAnimationFrame(frame);
    }
    const go = () => { if (running || reduced || !visible || document.hidden) return; running = true; last = performance.now(); requestAnimationFrame(frame); };
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) go(); else running = false; }).observe(cv);
    document.addEventListener('visibilitychange', () => { if (document.hidden) running = false; else go(); });
    new ResizeObserver(resize).observe(cv);
    onWorld.push(draw);
    resize();
  });

  /* ================= 4. Sigils ================= */

  function sigil(seed) {
    const r = mulberry32(hash(seed));
    const pick = a => a[Math.floor(r() * a.length)];
    const f = n => n.toFixed(2);
    const poly = (k, rad, rot) => 'M' + Array.from({ length: k }, (_, i) => { const a = rot + (i / k) * TAU; return f(rad * Math.cos(a)) + ' ' + f(rad * Math.sin(a)); }).join('L') + 'Z';
    let s = '<circle r="54"/>';
    const n = pick([12, 16, 24, 36]);
    if (r() < 0.5) {
      s += '<circle r="47"/><path d="' + Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return `M${f(47 * Math.cos(a))} ${f(47 * Math.sin(a))}L${f(54 * Math.cos(a))} ${f(54 * Math.sin(a))}`; }).join('') + '"/>';
    } else {
      s += Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return `<circle class="dot" cx="${f(48 * Math.cos(a))}" cy="${f(48 * Math.sin(a))}" r="1.5"/>`; }).join('');
    }
    const k = pick([3, 4, 5, 6, 8]), rot = -Math.PI / 2;
    const mid = pick(['poly', 'star', 'petals', 'rays']);
    if (mid === 'poly') s += `<path d="${poly(k, 40, rot)}"/>`;
    else if (mid === 'star') s += `<path d="${poly(k, 40, rot)}"/><path d="${poly(k, 40, rot + Math.PI / k)}"/>`;
    else if (mid === 'petals') s += Array.from({ length: k }, (_, i) => `<ellipse rx="8" ry="19" cy="-22" transform="rotate(${f((i / k) * 360)})"/>`).join('');
    else s += '<path d="' + Array.from({ length: k * 2 }, (_, i) => { const a = rot + (i / (k * 2)) * TAU, r1 = i % 2 ? 30 : 41; return `M${f(18 * Math.cos(a))} ${f(18 * Math.sin(a))}L${f(r1 * Math.cos(a))} ${f(r1 * Math.sin(a))}`; }).join('') + '"/>';
    const core = pick(['eye', 'spiral', 'moon', 'rings', 'orbit', 'tri']);
    if (core === 'eye') s += '<path d="M-14 0Q0 -11 14 0Q0 11 -14 0Z"/><circle r="4.5"/><circle class="dot" r="1.6"/>';
    else if (core === 'spiral') s += '<path d="M0 0a2 2 0 0 1 4 0a4 4 0 0 1-8 0a6 6 0 0 1 12 0a8 8 0 0 1-16 0a10 10 0 0 1 20 0a12 12 0 0 1-24 0"/>';
    else if (core === 'moon') s += '<path d="M6 10.5A11 11 0 1 1 3-10.6a8.5 8.5 0 0 0 3 21.1z"/>';
    else if (core === 'rings') s += '<circle r="13"/><circle r="7"/><circle class="dot" r="1.8"/>';
    else if (core === 'orbit') s += '<circle r="12"/><circle cx="12" r="3.5"/><circle class="dot" r="2"/>';
    else s += `<path d="${poly(3, 14, rot)}"/><circle r="5"/>`;
    return `<svg viewBox="-60 -60 120 120" aria-hidden="true">${s}</svg>`;
  }
  document.querySelectorAll('[data-sigil]').forEach(el => { el.innerHTML = sigil(el.dataset.sigil); });

  /* ================= 5. The spiral disc ================= */

  function disc() {
    const f = n => n.toFixed(1);
    let s = '';
    [62, 88, 114, 140, 166].forEach((R, bi) => {
      const n = Math.floor((TAU * R) / 27), cell = 11;
      let g = '';
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU, bx = R * Math.cos(a), by = R * Math.sin(a), dir = i % 2 ? 1 : -1;
        let d = '';
        for (let k = 0; k <= 26; k++) {
          const u = k / 26, th = a + dir * u * TAU * 1.9, rr = cell * (1 - u * 0.92);
          d += (k ? 'L' : 'M') + f(bx + rr * Math.cos(th)) + ' ' + f(by + rr * Math.sin(th));
        }
        g += `<path d="${d}"/>`;
      }
      s += `<g class="band" style="--dur:${180 + bi * 60}s;--dir:${bi % 2 ? 'reverse' : 'normal'}">${g}</g><circle r="${R + 13}"/>`;
    });
    let rays = '';
    for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU, r1 = i % 2 ? 40 : 46; rays += `M${f(17 * Math.cos(a))} ${f(17 * Math.sin(a))}L${f(r1 * Math.cos(a))} ${f(r1 * Math.sin(a))}`; }
    s += `<circle r="49"/><path class="thin" d="${rays}"/><path class="eye" d="M-13 0Q0 -9.5 13 0Q0 9.5 -13 0Z"/><circle class="iris" r="4.6"/><circle class="dot" r="1.8"/>`;
    return `<svg viewBox="-184 -184 368 368" aria-hidden="true">${s}</svg>`;
  }
  const discEls = document.querySelectorAll('.disc');
  if (discEls.length) { const svg = disc(); discEls.forEach(el => { el.innerHTML = svg; }); }

  /* ================= The medallion travels with you =================
     After a side is chosen, the hero medallion is placed from the scroll position (styles:
     .hero-follow). At the top it is exactly where the hero puts it; over the first stretch of
     scrolling it glides out to the side, shrinking a little, until half of it sits off the edge of the
     screen (right for human, left for artificial). It stays there through the beliefs, still awake and
     looking around, and once the beliefs are behind you it scrolls away with the page. */
  const heroBox = document.querySelector('.hero'), beliefsBox = document.querySelector('#beliefs');
  if (heroBox && beliefsBox) {
    const easeIO = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    let swapTimer = 0, lastWorld = root.dataset.world;
    let base = null;
    const follow = () => {
      if (root.dataset.state === 'threshold') base = null;
      if (root.dataset.state === 'committing' && !base) {   // capture before the hero re-measures itself
        const c = getComputedStyle(heroBox);
        base = { h: parseFloat(c.getPropertyValue('--art-h')) || innerHeight * 0.6, t: parseFloat(c.getPropertyValue('--art-top')) || innerHeight * 0.18, vh: innerHeight };
      }
      const on = root.dataset.state === 'chosen' && innerWidth > 760;
      const wasOn = root.classList.contains('hero-follow');
      root.classList.toggle('hero-follow', on);
      root.classList.toggle('is-scrolled', on && scrollY > 40);
      if (!on) { root.classList.remove('title-centre'); root.style.removeProperty('--tp'); return; }
      if (root.dataset.world !== lastWorld) {
        lastWorld = root.dataset.world;
        // glide across only when the switch is flipped after choosing, not on the first choice
        if (wasOn) {
          root.classList.add('hero-swap', 'hero-swap-late'); clearTimeout(swapTimer);
          swapTimer = setTimeout(() => root.classList.remove('hero-swap', 'hero-swap-late'), 2300);
        }
      }
      const W = document.documentElement.clientWidth, vh = innerHeight, H = heroBox.offsetHeight;
      const cs = getComputedStyle(heroBox);
      // the hero's size and place as they were when the side was chosen, so nothing pops at the handoff
      if (!base) base = { h: parseFloat(cs.getPropertyValue('--art-h')) || vh * 0.6, t: parseFloat(cs.getPropertyValue('--art-top')) || vh * 0.18, vh };
      if (Math.abs(base.vh - vh) > 40) base = null, base = { h: parseFloat(cs.getPropertyValue('--art-h')) || vh * 0.6, t: parseFloat(cs.getPropertyValue('--art-top')) || vh * 0.18, vh };
      const h0 = base.h, t0 = base.t;
      const nat = root.dataset.world === 'natural';
      const x0 = W * (W >= 900 ? (nat ? 0.66 : 0.34) : 0.5), y0 = t0 + h0 / 2;   // travels straight to its resting height, no bob
      const h1 = Math.min(vh * 0.66, W * 0.38), back = root.classList.contains('reader-open') ? h1 * 0.3 : 0;
      const x1 = nat ? W + back : -back - scrollX;   // while reading it steps further off the edge, and moves with the page sideways
      const away = Math.max(0, vh * 0.75 - beliefsBox.getBoundingClientRect().bottom);
      const y1 = vh / 2 - away;
      const p = easeIO(clamp01(scrollY / (H * 0.5)));   // reaches the side well before the list arrives
      // moved and scaled as one layer (transform), never re-laid out: smooth on slower machines too
      heroBox.style.setProperty('--mh0', h0.toFixed(1) + 'px');
      heroBox.style.setProperty('--mx', lerp(x0, x1, p).toFixed(1) + 'px');
      heroBox.style.setProperty('--my', lerp(y0, y1, p).toFixed(1) + 'px');
      heroBox.style.setProperty('--ms', (lerp(h0, h1, p) / h0).toFixed(4));
      root.style.setProperty('--tp', p.toFixed(4));   // the title travels to the centre on the same glide
      root.classList.toggle('title-centre', p > 0.5);   // the title takes the centre only once the medallion has cleared it
    };
    addEventListener('scroll', follow, { passive: true }); addEventListener('resize', follow);
    new MutationObserver(follow).observe(root, { attributes: true, attributeFilter: ['data-state', 'data-world'] });
    addEventListener('medallion-move', () => {   // reader opened or closed: glide rather than jump
      root.classList.remove('hero-swap-late'); root.classList.add('hero-swap'); clearTimeout(swapTimer);
      swapTimer = setTimeout(() => root.classList.remove('hero-swap'), 1400); follow();
    });
    if (document.fonts) document.fonts.ready.then(follow);
    follow();
  }

  /* ================= Reading essays in a panel on the home page =================
     A post in either list opens beside the list, in the same layer (see .beliefs.reading in site.css),
     instead of leaving the home page; on phones it opens full screen. It keeps the essay's own
     address, so the back button closes it and a shared link still opens the full page. Links from one
     essay to another open in the same panel. Inside: an X, a reading wheel, and the chapter numerals. */
  const feeds = document.querySelector('.feed');
  if (feeds) {
    const panel = document.createElement('aside');
    panel.className = 'reader'; panel.setAttribute('aria-hidden', 'true'); panel.tabIndex = -1;
    const R2 = 8, C2 = 2 * Math.PI * R2;
    panel.innerHTML = `<div class="reader-bar"><span class="wheel-pill"><svg class="read-wheel" viewBox="0 0 20 20" aria-hidden="true"><circle class="track" cx="10" cy="10" r="${R2}"/><circle class="fill" cx="10" cy="10" r="${R2}" stroke-dasharray="${C2}" stroke-dashoffset="${C2}"/><circle class="done" cx="10" cy="10" r="${R2 + 0.8}"/></svg></span><nav class="reader-toc" aria-label="Chapters"></nav><button class="reader-x" type="button" aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button></div><div class="reader-body"></div>`;
    const section = feeds.closest('section') || document.body;
    section.append(panel);
    const bodyEl = panel.querySelector('.reader-body'), toc = panel.querySelector('.reader-toc');
    const wheel = panel.querySelector('.read-wheel'), wfill = panel.querySelector('.fill');
    let heads = [], links = [], openedFrom = null, token = 0;
    const isEssay = a => a && a.origin === location.origin && /^\/blog\/[^/]+\.html$/.test(a.pathname);
    // Opening and closing are one glide: the list eases to its new place while the essay drifts in
    // (or out) beside it, on the same curve and timing. The essay is fetched before anything moves
    // (and prefetched on hover), so it arrives already written rather than filling in afterwards.
    const DUR = 1150, EASE = 'cubic-bezier(.45, 0, .15, 1)';
    const wide = () => innerWidth > 760 && !reduced;
    const side = () => root.dataset.world === 'natural' ? -1 : 1;
    // how far the essay column must move to sit just past the screen edge on its side
    const offscreen = () => {
      const r = panel.getBoundingClientRect(), vw = document.documentElement.clientWidth;
      return side() > 0 ? Math.max(vw - r.left, 0) + 20 : -(Math.max(r.right, 0) + 20);
    };
    function flipFrom() {
      const list = document.querySelector(`.feed[data-in="${root.dataset.world}"]`);
      if (!list) return null;
      const a = list.getBoundingClientRect();
      return () => {
        const b = list.getBoundingClientRect();
        list.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }],
          { duration: DUR, easing: EASE });
      };
    }
    const pages = new Map();
    function fetchPage(href) {
      if (!pages.has(href)) pages.set(href, fetch(href).then(r => r.ok ? r.text() : Promise.reject(r.status))
        .catch(err => { pages.delete(href); throw err; }));
      return pages.get(href);
    }
    document.addEventListener('pointerover', e => {
      const a = e.target.closest && e.target.closest('.feed a.entry');
      if (a && isEssay(a)) fetchPage(a.href).catch(() => {});
    });
    let closing = false;
    function progress() {
      const max = panel.scrollHeight - panel.clientHeight;
      const p = max > 0 ? clamp01(panel.scrollTop / max) : 1;
      wfill.setAttribute('stroke-dashoffset', (C2 * (1 - p)).toFixed(2));
      wheel.classList.toggle('is-done', p >= 0.995);
      let here = -1;
      heads.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * 0.35) here = i; });
      links.forEach((a, i) => a.classList.toggle('is-here', i === here));
    }
    panel.addEventListener('scroll', progress, { passive: true });
    async function load(href, push, slideIn) {
      const my = ++token;
      closing = false;
      if (!slideIn) { panel.getAnimations().forEach(x => x.cancel()); section.classList.remove('gliding'); }
      const wasOpen = root.classList.contains('reader-open');
      if (wasOpen && !slideIn) panel.classList.add('is-loading');
      document.querySelectorAll('.feed li.is-reading').forEach(li => li.classList.remove('is-reading'));
      document.querySelector(`.feed a.entry[href="${new URL(href, location.href).pathname}"]`)?.closest('li')?.classList.add('is-reading');
      let main, doc;
      try {
        doc = new DOMParser().parseFromString(await fetchPage(href), 'text/html');
        main = doc.querySelector('main.essay');
      } catch (err) { main = null; }
      if (my !== token) return;
      if (!main) { location.href = href; return; }   // anything unexpected: just go to the page
      main.querySelector('.essay-foot a[href="/"]')?.remove();
      bodyEl.innerHTML = ''; bodyEl.append(...main.childNodes);
      document.title = doc.title;
      if (push) { history.scrollRestoration = 'manual'; history[push === 'replace' ? 'replaceState' : 'pushState']({ reader: href }, '', href); }   // going back must not scroll the page
      // chapter numerals, from the essay's h2s (or h3s)
      const b = bodyEl.querySelector('.essay-body');
      heads = b ? [...b.querySelectorAll('h2')].filter(h => h.textContent.trim()) : [];
      if (heads.length < 2 && b) heads = [...b.querySelectorAll('h3')].filter(h => h.textContent.trim());
      if (heads.length < 2) heads = [];
      toc.innerHTML = ''; links = heads.map((h, i) => {
        const a = document.createElement('a'); a.href = '#'; a.textContent = h.textContent.trim().replace(/[.:]$/, '');
        if (!/^[0-9IVXLC]+$/i.test(a.textContent)) a.className = 'is-title';
        a.addEventListener('click', e => { e.preventDefault(); panel.scrollTo({ top: h.offsetTop - 70, behavior: reduced ? 'auto' : 'smooth' }); });
        toc.append(a); return a;
      });
      // now open (or, if already open, just show the new essay)
      const glide = !wasOpen && wide() ? flipFrom() : null;
      root.classList.add('reader-open'); section.classList.add('reading'); panel.setAttribute('aria-hidden', 'false');
      // bring the reading column into view: down to the list, and sideways if it runs past the window
      if (innerWidth > 760) {
        const st = section.getBoundingClientRect().top, r = panel.getBoundingClientRect(), vw = document.documentElement.clientWidth;
        const dy = st > 1 ? st : 0, dx = r.right > vw ? r.right - vw : r.left < 0 ? r.left : 0;
        if (dx) window.scrollTo({ left: scrollX + dx, behavior: 'instant' });
        if (dy) window.scrollTo({ top: scrollY + dy, behavior: reduced ? 'auto' : 'smooth' });
      }
      if (glide) glide();
      if (!wasOpen) dispatchEvent(new Event('medallion-move'));
      if (!wasOpen || slideIn) {
        panel.getAnimations().forEach(x => x.cancel());
        if (wide()) {   // from fully off the screen's edge to its place
          section.classList.add('gliding');
          panel.animate([{ transform: `translateX(${offscreen()}px)` }, { transform: 'none' }], { duration: DUR, easing: EASE })
            .finished.then(() => section.classList.remove('gliding'), () => {});
        }
      }
      panel.scrollTop = 0; panel.classList.remove('is-loading'); progress(); panel.focus({ preventScroll: true });
    }
    function close(fromHistory, now) {
      if (!root.classList.contains('reader-open') || (closing && !now)) return Promise.resolve();
      const my = ++token;
      if (!fromHistory && history.state && history.state.reader) history.back();
      document.title = openedFrom ? openedFrom.title : document.title;
      document.querySelectorAll('.feed li.is-reading').forEach(li => li.classList.remove('is-reading'));
      const finish = () => {
        if (my !== token) return;
        closing = false; section.classList.remove('gliding');
        const glide = wide() ? flipFrom() : null;
        root.classList.remove('reader-open'); section.classList.remove('reading'); panel.setAttribute('aria-hidden', 'true');
        panel.getAnimations().forEach(x => x.cancel());
        if (glide) glide();
        dispatchEvent(new Event('medallion-move'));
        if (scrollX) window.scrollTo({ left: 0, behavior: 'instant' });
      };
      if (now || !wide()) { finish(); return Promise.resolve(); }
      // the essay drifts back out first, then the list glides home
      closing = true; section.classList.add('gliding');
      return panel.animate([{ transform: 'none' }, { transform: `translateX(${offscreen()}px)` }],
        { duration: 650, easing: 'cubic-bezier(.55, 0, .8, .2)', fill: 'forwards' }).finished
        .then(() => { section.classList.remove('gliding'); finish(); }, () => {});
    }
    document.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return;
      const inFeed = a.closest('.feed'), inPanel = a.closest('.reader');
      if ((inFeed || inPanel) && isEssay(a)) {
        e.preventDefault();
        if (!root.classList.contains('reader-open')) { openedFrom = { title: document.title }; load(a.href, true); }
        else if (inFeed) {   // another post from the list: the open one leaves first, then the new one comes in
          const my = ++token;
          if (!wide()) { load(a.href, 'replace'); return; }
          // only the essay changes: it slides off, the next one slides in; the list stays where it is
          panel.getAnimations().forEach(x => x.cancel()); section.classList.add('gliding');
          panel.animate([{ transform: 'none' }, { transform: `translateX(${offscreen()}px)` }],
            { duration: 550, easing: 'cubic-bezier(.55, 0, .8, .2)', fill: 'forwards' }).finished
            .then(() => { if (my === token) load(a.href, 'replace', true); }, () => {});
        }
        else load(a.href, true);   // a link inside the essay opens in place
      }
    });
    panel.querySelector('.reader-x').addEventListener('click', () => close());
    addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('reader-open')) close(); });
    new MutationObserver(() => { if (root.classList.contains('reader-open')) close(false, true); })
      .observe(root, { attributes: true, attributeFilter: ['data-world'] });   // switching sides just closes the post
    addEventListener('popstate', e => {
      if (e.state && e.state.reader) load(e.state.reader, false);
      else close(true);
    });
  }

  /* ================= Essay contents and reading wheel =================
     A list of the essay's chapters on the left (from its h2s, or h3s if it has no h2s), with the
     current one marked, and a small wheel above it that fills as you read and closes into a solid
     disc at the end. On narrow screens only the wheel shows, bottom left. */
  const body = document.querySelector('.essay-body');
  if (body) {
    let heads = [...body.querySelectorAll('h2')].filter(h => h.textContent.trim());
    if (heads.length < 2) heads = [...body.querySelectorAll('h3')].filter(h => h.textContent.trim());
    if (heads.length < 2) heads = [];
    const nav = document.createElement('nav');
    nav.className = 'essay-toc'; nav.setAttribute('aria-label', 'Chapters');
    const R = 9, C = 2 * Math.PI * R;
    nav.innerHTML = `<svg class="read-wheel" viewBox="0 0 22 22" aria-hidden="true"><circle class="track" cx="11" cy="11" r="${R}"/><circle class="fill" cx="11" cy="11" r="${R}" stroke-dasharray="${C}" stroke-dashoffset="${C}"/><circle class="done" cx="11" cy="11" r="${R + 0.8}"/></svg>`;
    const links = [];
    if (heads.length) {
      const ol = document.createElement('ol');
      heads.forEach((h, i) => {
        if (!h.id) h.id = 'chapter-' + (i + 1);
        const t = h.textContent.trim().replace(/[.:]$/, '');
        const a = document.createElement('a');
        a.href = '#' + h.id; a.textContent = t;
        if (!/^[0-9IVXLC]+$/i.test(t)) a.className = 'is-title';
        const li = document.createElement('li'); li.append(a); ol.append(li); links.push(a);
      });
      nav.append(ol);
    }
    document.body.append(nav);
    const wheel = nav.querySelector('.read-wheel'), fill = nav.querySelector('.fill');
    const update = () => {
      const r = body.getBoundingClientRect();
      const total = r.height - innerHeight * 0.6;
      const p = clamp01(total > 0 ? (innerHeight * 0.4 - r.top) / total : 1);
      fill.setAttribute('stroke-dashoffset', (C * (1 - p)).toFixed(2));
      wheel.classList.toggle('is-done', p >= 0.995);
      let here = -1;
      heads.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * 0.35) here = i; });
      links.forEach((a, i) => a.classList.toggle('is-here', i === here));
    };
    addEventListener('scroll', update, { passive: true }); addEventListener('resize', update); update();
  }

  /* ================= 6. The scroll rail ================= */

  const rail = document.querySelector('.rail');
  if (rail) {
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      rail.style.setProperty('--p', max > 0 ? clamp01(scrollY / max).toFixed(4) : '0');
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  }
})();
