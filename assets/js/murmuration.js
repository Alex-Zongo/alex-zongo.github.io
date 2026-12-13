/* Homepage hero: a starling murmuration at dusk.
   Each bird follows only its nearest neighbours, with some noise in what it
   perceives, and a disturbance passes through the flock from time to time.
   Visitors who prefer reduced motion get one still frame. */
(() => {
  const cv = document.querySelector('.home-hero__flock');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = 34, R2 = R * R, SEP = 11, NEIGHBOURS = 14;
  let W = 0, H = 0, birds = [], t = 0;

  function size() {
    // the hero fills the first screen exactly, whatever the masthead height
    const hero = cv.parentElement;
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
    } else {
      draw();
    }
  }

  function step() {
    t += 1;
    const gx = W * (0.6 + 0.1 * Math.sin(t / 380));
    const gy = H * (0.34 + 0.12 * Math.sin(t / 250 + 1));
    const ph = (t % 900) / 900;
    const px = W * (0.25 + 0.8 * ph), py = H * (0.2 + 0.3 * Math.sin(ph * 6.283));
    const cols = Math.ceil(W / R) + 2, grid = new Map();
    for (const b of birds) {
      const k = ((b.x / R) | 0) + ((b.y / R) | 0) * cols;
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(b);
    }
    for (const b of birds) {
      let ax = 0, ay = 0, cx = 0, cy = 0, sx = 0, sy = 0, n = 0;
      const gi = (b.x / R) | 0, gj = (b.y / R) | 0;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const cell = grid.get(gi + i + (gj + j) * cols);
        if (!cell) continue;
        for (const o of cell) {
          if (o === b) continue;
          const dx = o.x - b.x, dy = o.y - b.y, d2 = dx * dx + dy * dy;
          if (d2 > R2 || n >= NEIGHBOURS) continue;
          n++; ax += o.vx; ay += o.vy; cx += dx; cy += dy;
          if (d2 < SEP * SEP) { sx -= dx / (d2 + 1); sy -= dy / (d2 + 1); }
        }
      }
      if (n) {
        b.vx += (ax / n - b.vx) * 0.09 + cx / n * 0.007 + sx * 2.6;
        b.vy += (ay / n - b.vy) * 0.09 + cy / n * 0.007 + sy * 2.6;
      }
      const ex = b.x - gx, ey = b.y - gy, bx = W * 0.15, by = H * 0.14;
      if (Math.abs(ex) > bx) b.vx -= Math.sign(ex) * 0.08 * Math.min(2, Math.abs(ex) / bx - 0.6);
      if (Math.abs(ey) > by) b.vy -= Math.sign(ey) * 0.1 * Math.min(2, Math.abs(ey) / by - 0.6);
      const qx = b.x - px, qy = b.y - py, q2 = qx * qx + qy * qy;
      if (q2 < 14400) { const f = 1.1 / (Math.sqrt(q2) + 8); b.vx += qx * f; b.vy += qy * f; }
      b.vx += (Math.random() - 0.5) * 0.08;
      b.vy += (Math.random() - 0.5) * 0.08;
      const v = Math.hypot(b.vx, b.vy);
      if (v > 3.6) { b.vx *= 3.6 / v; b.vy *= 3.6 / v; } else if (v < 1.5) { b.vx *= 1.5 / v; b.vy *= 1.5 / v; }
      b.x += b.vx; b.y += b.vy;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(22, 16, 26, 0.82)';
    for (const b of birds) {
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, 2.1, 0.9, Math.atan2(b.vy, b.vx), 0, 6.283);
      ctx.fill();
    }
  }

  size();
  window.addEventListener('resize', size);
  for (let i = 0; i < 320; i++) step();
  draw();
  if (still) return;
  let visible = true;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(cv);
  (function loop() {
    if (visible && !document.hidden) { step(); draw(); }
    requestAnimationFrame(loop);
  })();
})();
