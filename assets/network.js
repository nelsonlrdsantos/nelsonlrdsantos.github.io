// Decorative, interactive network animation for the hero panel (illustrative only).
(() => {
  const cv = document.getElementById('net');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pal = ['#e08a1e', '#2a9d8f', '#14202e', '#d9534f', '#3b6fd8', '#8a5cd1'];
  let W = 0, H = 0, dpr = 1;
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const nodes = [], edges = [];
  const HUBS = 6;
  for (let i = 0; i < HUBS; i++) {
    const a = i / HUBS * Math.PI * 2;
    nodes.push({ x: .5 + .22 * Math.cos(a), y: .5 + .22 * Math.sin(a), vx: 0, vy: 0, c: i, r: 9, hub: true });
  }
  for (let i = 0; i < HUBS; i++) {
    const n = 9 + Math.floor(rnd() * 7);
    for (let k = 0; k < n; k++) {
      const id = nodes.length;
      nodes.push({ x: nodes[i].x + (rnd() - .5) * .2, y: nodes[i].y + (rnd() - .5) * .2, vx: 0, vy: 0, c: i, r: 2.2 + rnd() * 2.4, hub: false });
      edges.push([i, id, .09]);
      if (rnd() < .3) edges.push([Math.floor(rnd() * HUBS), id, .2]);
    }
  }
  [[0,1],[1,2],[2,3],[3,4],[4,5],[0,3],[1,4]].forEach(([a,b]) => edges.push([a, b, .3]));
  const deg = nodes.map(() => 0); edges.forEach(([a,b]) => { deg[a]++; deg[b]++; });
  nodes.forEach((n, i) => { if (n.hub) n.r = 6 + deg[i] * .35; });

  const mouse = { x: -1, y: -1, on: false };
  let drag = null;
  const pulses = [];

  function step(t) {
    const N = nodes.length;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const a = nodes[i], b = nodes[j];
      let dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy + 1e-4;
      const f = (a.hub && b.hub ? 6e-5 : 1.4e-5) / d2;
      a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f;
    }
    for (const [i, j, L] of edges) {
      const a = nodes[i], b = nodes[j];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-4;
      const f = (d - L) * .02;
      a.vx += dx / d * f; a.vy += dy / d * f; b.vx -= dx / d * f; b.vy -= dy / d * f;
    }
    for (let i = 0; i < N; i++) {
      const n = nodes[i];
      n.vx += (.5 - n.x) * .003; n.vy += (.5 - n.y) * .003;
      if (t !== undefined) { n.vx += Math.sin(t * .0006 + i) * 1.2e-5; n.vy += Math.cos(t * .0005 + i * 1.7) * 1.2e-5; }
      if (mouse.on) {
        const dx = n.x - mouse.x, dy = n.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < .02) { const f = 2.5e-4 / (d2 + .002); n.vx += dx * f; n.vy += dy * f; }
      }
      if (drag === n) { n.x = mouse.x; n.y = mouse.y; n.vx = n.vy = 0; continue; }
      n.vx *= .86; n.vy *= .86; n.x += n.vx; n.y += n.vy;
      n.x = Math.min(.96, Math.max(.04, n.x)); n.y = Math.min(.96, Math.max(.04, n.y));
    }
  }
  for (let i = 0; i < 400; i++) step();

  function resize() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(0);
  }
  const P = n => [n.x * W, n.y * H];

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    for (const [i, j] of edges) {
      const a = nodes[i], b = nodes[j];
      const [x1, y1] = P(a), [x2, y2] = P(b);
      const hubEdge = a.hub && b.hub;
      ctx.strokeStyle = hubEdge ? 'rgba(20,32,46,.45)' : pal[b.c] + '55';
      ctx.lineWidth = hubEdge ? 1.4 : .8;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    for (const p of pulses) {
      const a = nodes[p.a], b = nodes[p.b];
      const [x1, y1] = P(a), [x2, y2] = P(b);
      ctx.fillStyle = pal[a.c];
      ctx.beginPath(); ctx.arc(x1 + (x2 - x1) * p.t, y1 + (y2 - y1) * p.t, 2.2, 0, 7); ctx.fill();
    }
    nodes.forEach((n, i) => {
      const [x, y] = P(n);
      if (n.hub) {
        const glow = 4 + 2.5 * Math.sin(t * .002 + i);
        ctx.fillStyle = pal[n.c] + '26';
        ctx.beginPath(); ctx.arc(x, y, n.r + glow, 0, 7); ctx.fill();
        ctx.fillStyle = pal[n.c];
        ctx.strokeStyle = '#f6f4ef'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, y, n.r, 0, 7); ctx.fill(); ctx.stroke();
      } else {
        ctx.fillStyle = pal[n.c] + 'e6';
        ctx.beginPath(); ctx.arc(x, y, n.r, 0, 7); ctx.fill();
      }
    });
  }

  function loop(t) {
    step(t);
    if (rnd() < .08 && pulses.length < 14) {
      const e = edges[Math.floor(rnd() * edges.length)];
      pulses.push(rnd() < .5 ? { a: e[0], b: e[1], t: 0 } : { a: e[1], b: e[0], t: 0 });
    }
    for (let k = pulses.length - 1; k >= 0; k--) { pulses[k].t += .018; if (pulses[k].t >= 1) pulses.splice(k, 1); }
    draw(t);
    if (visible) requestAnimationFrame(loop); else running = false;
  }

  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  cv.addEventListener('pointermove', e => { [mouse.x, mouse.y] = pos(e); mouse.on = true; if (reduce) { step(); draw(0); } });
  cv.addEventListener('pointerleave', () => { mouse.on = false; drag = null; });
  cv.addEventListener('pointerdown', e => {
    [mouse.x, mouse.y] = pos(e);
    let best = null, bd = .0025;
    for (const n of nodes) { const d = (n.x - mouse.x) ** 2 + (n.y - mouse.y) ** 2; if (d < bd) { bd = d; best = n; } }
    drag = best; if (best) cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener('pointerup', () => { drag = null; });

  let visible = true, running = false;
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && !reduce && !running) { running = true; requestAnimationFrame(loop); }
  }).observe(cv);
  const ro = new ResizeObserver(resize); ro.observe(cv);
  resize();
})();
