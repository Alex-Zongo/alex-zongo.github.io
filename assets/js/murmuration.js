/* Homepage hero: a starling murmuration at dusk.
   Each bird follows only its nearest neighbours, with some noise in what it
   perceives, and a disturbance passes through the flock from time to time.
   After every step a separation filter pushes apart any two birds closer than
   D_SEP, so the constraint in the hero equation holds; the readout reports the
   closest pair. The pointer is an intruder the flock keeps away from, birds
   near it show their protected zones, and a click sends a gust.
   Visitors who prefer reduced motion get one still frame. */
(() => {
  const cv = document.querySelector('.home-hero__flock');
  if (!cv) return;
  const hero = cv.parentElement;
  const ctx = cv.getContext('2d');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = 34, R2 = R * R, SEP = 11, NEIGHBOURS = 14, D_SEP = 5, D2 = D_SEP * D_SEP;
  const ZONE = 120, INTRUDER = 70, NEAR2 = 2.25 * D2;
  let W = 0, H = 0, birds = [], t = 0, minSep = Infinity;
  let pointer = null, showAll = false, gusts = [];
  let hawk = null; // the passing falcon: the disturbance the flock bends around
  const out = {
    n: hero.querySelector('[data-hh="n"]'),
    min: hero.querySelector('[data-hh="min"]'),
    d: hero.querySelector('[data-hh="d"]'),
    ok: hero.querySelector('[data-hh="ok"]')
  };

  function size() {
    // the hero fills the first screen exactly, whatever the masthead height
    document.documentElement.style.setProperty('--home-hero-top', (hero.getBoundingClientRect().top + window.scrollY) + 'px');
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!birds.length) {
      const n = Math.round(Math.min(800, Math.max(380, W * H / 900)));
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * 90;
        birds.push({ x: W * 0.62 + Math.cos(a) * r * 1.8, y: H * 0.36 + Math.sin(a) * r, vx: 2, vy: 0 });
      }
      if (out.n) out.n.textContent = 'N = ' + n;
      if (out.d) out.d.textContent = D_SEP.toFixed(1);
    } else {
      draw();
    }
  }

  function grid() {
    const cols = Math.ceil(W / R) + 2, g = new Map();
    for (const b of birds) {
      const k = Math.floor(b.x / R) + Math.floor(b.y / R) * cols;
      if (!g.has(k)) g.set(k, []);
      g.get(k).push(b);
    }
    return { g, cols };
  }

  function near(G, b, fn) {
    const gi = Math.floor(b.x / R), gj = Math.floor(b.y / R);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      const cell = G.g.get(gi + i + (gj + j) * G.cols);
      if (cell) for (const o of cell) if (o !== b) fn(o);
    }
  }

  // the separation filter: project every pair closer than D_SEP back onto the constraint
  function separate() {
    for (const b of birds) { b.ox = b.x; b.oy = b.y; }
    for (let pass = 0; pass < 24; pass++) {
      const G = grid();
      let moved = false;
      for (const b of birds) near(G, b, (o) => {
        if (o.x < b.x || (o.x === b.x && o.y <= b.y)) return; // each pair once
        const dx = o.x - b.x, dy = o.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 >= D2) return;
        if (d2 < 1e-6) { o.x += (Math.random() - 0.5) * 0.2; o.y += (Math.random() - 0.5) * 0.2; moved = true; return; }
        const d = Math.sqrt(d2) || 0.01, k = (D_SEP - d) / (2 * d) + 0.002;
        b.x -= dx * k; b.y -= dy * k; o.x += dx * k; o.y += dy * k;
        moved = true;
      });
      if (!moved) break;
    }
    // the correction also enters the velocity, so the flock does not press back into the same spot
    for (const b of birds) { b.vx += (b.x - b.ox) * 0.5; b.vy += (b.y - b.oy) * 0.5; }
    const G = grid();
    let m2 = Infinity;
    for (const b of birds) near(G, b, (o) => {
      const dx = o.x - b.x, dy = o.y - b.y, d2 = dx * dx + dy * dy;
      if (d2 < m2) m2 = d2;
    });
    minSep = Math.sqrt(m2);
  }

  function step() {
    t += 1;
    const gx = W * (0.6 + 0.1 * Math.sin(t / 380));
    const gy = H * (0.34 + 0.12 * Math.sin(t / 250 + 1));
    const ph = (t % 900) / 900;
    const px = W * (0.25 + 0.8 * ph), py = H * (0.2 + 0.3 * Math.sin(ph * 6.283));
    hawk = { x: px, y: py, a: Math.atan2(H * 0.3 * 6.283 * Math.cos(ph * 6.283), W * 0.8), ph };
    gusts = gusts.filter((g) => t - g.t < 90);
    const G = grid();
    for (const b of birds) {
      let ax = 0, ay = 0, cx = 0, cy = 0, sx = 0, sy = 0, hx = 0, hy = 0, n = 0;
      near(G, b, (o) => {
        const dx = o.x - b.x, dy = o.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 < NEAR2) { hx -= dx / (d2 + 1); hy -= dy / (d2 + 1); }
        if (d2 > R2 || n >= NEIGHBOURS) return;
        n++; ax += o.vx; ay += o.vy; cx += dx; cy += dy;
        if (d2 < SEP * SEP) { sx -= dx / (d2 + 1); sy -= dy / (d2 + 1); }
      });
      if (n) {
        b.vx += (ax / n - b.vx) * 0.09 + cx / n * 0.007 + sx * 2.6;
        b.vy += (ay / n - b.vy) * 0.09 + cy / n * 0.007 + sy * 2.6;
      }
      // every bird inside 1.5 d_sep also pushes, whether or not it is among the 14 watched
      b.vx += hx * 4; b.vy += hy * 4;
      const ex = b.x - gx, ey = b.y - gy, bx = W * 0.15, by = H * 0.14;
      if (Math.abs(ex) > bx) b.vx -= Math.sign(ex) * 0.08 * Math.min(2, Math.abs(ex) / bx - 0.6);
      if (Math.abs(ey) > by) b.vy -= Math.sign(ey) * 0.1 * Math.min(2, Math.abs(ey) / by - 0.6);
      const qx = b.x - px, qy = b.y - py, q2 = qx * qx + qy * qy;
      if (q2 < 14400) { const f = 1.1 / (Math.sqrt(q2) + 8); b.vx += qx * f; b.vy += qy * f; }
      if (pointer) {
        const ux = b.x - pointer.x, uy = b.y - pointer.y, u2 = ux * ux + uy * uy;
        if (u2 < INTRUDER * INTRUDER * 2.2) { const f = 1.6 / (Math.sqrt(u2) + 6); b.vx += ux * f; b.vy += uy * f; }
      }
      for (const g of gusts) {
        const age = (t - g.t) / 90, rad = 40 + age * 260;
        const ux = b.x - g.x, uy = b.y - g.y, u = Math.hypot(ux, uy);
        if (Math.abs(u - rad) < 40) { const f = 0.9 * (1 - age) / (u + 1); b.vx += ux * f; b.vy += uy * f; }
      }
      b.vx += (Math.random() - 0.5) * 0.08;
      b.vy += (Math.random() - 0.5) * 0.08;
      const v = Math.hypot(b.vx, b.vy), vmax = gusts.length ? 4.6 : 3.6;
      if (v > vmax) { b.vx *= vmax / v; b.vy *= vmax / v; } else if (v < 1.5) { b.vx *= 1.5 / v; b.vy *= 1.5 / v; }
      b.x += b.vx; b.y += b.vy;
    }
    separate();
  }

  // a peregrine seen from below: pointed, swept wings and a short tail, gliding with a slow wingbeat
  function drawFalcon() {
    const ph = hawk.ph;
    const alpha = Math.min(1, ph / 0.06, (1 - ph) / 0.12) * 0.78;
    if (alpha <= 0) return;
    const s = 1.3, w = 0.86 + 0.14 * Math.sin(t * 0.22);
    ctx.save();
    ctx.translate(hawk.x, hawk.y);
    ctx.rotate(hawk.a);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(22, 16, 26, ' + alpha.toFixed(3) + ')';
    ctx.beginPath();
    ctx.moveTo(9, 0);
    ctx.quadraticCurveTo(8, -1.4, 5, -1.7);
    ctx.lineTo(2, -2);
    ctx.quadraticCurveTo(-1, -11 * w, -10, -20 * w);
    ctx.quadraticCurveTo(-5, -10 * w, -4, -2.2);
    ctx.lineTo(-7, -1.3);
    ctx.lineTo(-14, -2.4);
    ctx.quadraticCurveTo(-15.5, 0, -14, 2.4);
    ctx.lineTo(-7, 1.3);
    ctx.lineTo(-4, 2.2);
    ctx.quadraticCurveTo(-5, 10 * w, -10, 20 * w);
    ctx.quadraticCurveTo(-1, 11 * w, 2, 2);
    ctx.lineTo(5, 1.7);
    ctx.quadraticCurveTo(8, 1.4, 9, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    // protected zones: around birds near the pointer, or around all of them while the constraint is hovered
    if (pointer || showAll) {
      ctx.lineWidth = 0.8;
      for (const b of birds) {
        let a = showAll ? 0.42 : 0;
        if (pointer) {
          const d = Math.hypot(b.x - pointer.x, b.y - pointer.y);
          if (d < ZONE) a = Math.max(a, 0.6 * (1 - d / ZONE));
        }
        if (a <= 0.02) continue;
        ctx.strokeStyle = 'rgba(255, 226, 184, ' + a.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(b.x, b.y, D_SEP / 2, 0, 6.283);
        ctx.stroke();
      }
    }
    if (pointer) {
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = 'rgba(255, 226, 184, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(pointer.x, pointer.y, INTRUDER, 0, 6.283);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    for (const g of gusts) {
      const age = (t - g.t) / 90;
      ctx.strokeStyle = 'rgba(255, 226, 184, ' + (0.5 * (1 - age)).toFixed(3) + ')';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(g.x, g.y, 40 + age * 260, 0, 6.283);
      ctx.stroke();
    }
    if (hawk) drawFalcon();
    ctx.fillStyle = 'rgba(22, 16, 26, 0.82)';
    for (const b of birds) {
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, 2.1, 0.9, Math.atan2(b.vy, b.vx), 0, 6.283);
      ctx.fill();
    }
  }

  function report() {
    if (!out.min) return;
    out.min.textContent = minSep.toFixed(1);
    const ok = minSep >= D_SEP - 0.05;
    out.ok.textContent = ok ? '\u2713' : '\u2717';
    out.ok.classList.toggle('is-off', !ok);
  }

  size();
  window.addEventListener('resize', size);
  for (let i = 0; i < 320; i++) step();
  draw();
  report();
  if (still) return;

  const local = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  hero.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') pointer = local(e); });
  hero.addEventListener('pointerleave', () => { pointer = null; });
  hero.addEventListener('click', (e) => {
    if (e.target.closest('a, button, .home-hero__eq')) return;
    gusts.push({ ...local(e), t });
  });
  // clicking either line of the equation replays the intro: the objective is written, the title rises, the constraint is written
  const replay = () => { hero.classList.add('is-seen'); void hero.offsetWidth; hero.classList.remove('is-seen'); };
  hero.querySelectorAll('.home-hero__eq').forEach((eq) => {
    eq.addEventListener('click', replay);
    eq.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); replay(); } });
  });
  const con = hero.querySelector('.home-hero__eq--con');
  if (con) {
    const on = () => { showAll = true; }, off = () => { showAll = false; };
    con.addEventListener('pointerenter', on); con.addEventListener('pointerleave', off);
    con.addEventListener('focus', on); con.addEventListener('blur', off);
  }

  let visible = true, frame = 0;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(cv);
  (function loop() {
    if (visible && !document.hidden) {
      step(); draw();
      if (++frame % 12 === 0) report();
    }
    requestAnimationFrame(loop);
  })();
})();
