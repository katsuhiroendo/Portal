/* 背景にただよう光の粒（いろこころの Ambient と同じ表現） */
(() => {
  const canvas = document.getElementById('ambient');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colors = ['#F3C9CF', '#CFE0D3', '#D9D0EA', '#F6E2C0', '#CFE3EE'];
  let w = 0, h = 0, t = 0;

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduceMotion) draw();
  };
  const spawn = (initial) => ({
    x: Math.random() * innerWidth, y: initial ? Math.random() * innerHeight : innerHeight + 40,
    r: 6 + Math.random() * 34, vy: 0.08 + Math.random() * 0.32, vx: (Math.random() - 0.5) * 0.2,
    a: 0.12 + Math.random() * 0.28, c: colors[Math.floor(Math.random() * colors.length)],
    ph: Math.random() * Math.PI * 2,
  });
  const hexA = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  };
  const n = reduceMotion ? 14 : Math.round(Math.min(46, innerWidth / 22));
  const parts = Array.from({ length: n }, () => spawn(true));

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      g.addColorStop(0, hexA(p.c, p.a));
      g.addColorStop(1, hexA(p.c, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
  }
  function loop() {
    t += 1;
    for (const p of parts) {
      p.y -= p.vy; p.x += p.vx + Math.sin(t / 90 + p.ph) * 0.15;
      if (p.y < -60) Object.assign(p, spawn(false), { c: p.c });
    }
    draw();
    requestAnimationFrame(loop);
  }

  addEventListener('resize', resize);
  resize();
  if (reduceMotion) draw(); else loop();
})();
