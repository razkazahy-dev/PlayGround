/* ============================================================
   ASTRAL FRACTURE — Background sky (canvas, statis & ringan)
   Digambar sekali per resize: bintang, retakan langit, rift kecil.
   Animasi hanya memakai elemen CSS compositor-friendly (bintang jatuh).
   ============================================================ */
(function () {
  const canvas = document.getElementById('sky');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  let W = 0, H = 0, raf = 0;

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function hexA(hex, a) {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16), g = parseInt(h.substring(2, 4), 16), b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
  }

  function draw() {
    const DPR = 1;
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.floor(W * DPR); canvas.height = Math.floor(H * DPR);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // ---- stars (simple fills, no blur) ----
    const count = Math.min(220, Math.floor((W * H) / 7000));
    for (let i = 0; i < count; i++) {
      const x = Math.random() * W, y = Math.random() * H;
      const r = rnd(0.3, 1.35), a = rnd(0.15, 0.75);
      const tint = Math.random();
      ctx.fillStyle = tint > 0.86 ? `rgba(190,225,255,${a})` : tint > 0.76 ? `rgba(205,185,255,${a})` : `rgba(255,255,255,${a})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      if (r > 1.15) {
        ctx.strokeStyle = `rgba(255,255,255,${(a * 0.28).toFixed(3)})`;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(x - r * 4.5, y); ctx.lineTo(x + r * 4.5, y);
        ctx.moveTo(x, y - r * 4.5); ctx.lineTo(x, y + r * 4.5);
        ctx.stroke();
      }
    }

    // ---- soft rift glows ----
    for (let i = 0; i < 5; i++) {
      const gx = rnd(W * 0.08, W * 0.92), gy = rnd(H * 0.04, H * 0.34), gr = rnd(70, 190);
      const col = Math.random() > 0.5 ? '#9b8cff' : Math.random() > 0.5 ? '#ff5f8f' : '#63f0e0';
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
      g.addColorStop(0, hexA(col, rnd(0.06, 0.14)));
      g.addColorStop(1, hexA(col, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill();
    }

    // ---- sky fracture ----
    const baseY = H * 0.14;
    const main = [];
    let x = -20;
    while (x < W + 20) {
      main.push([x, baseY + Math.sin(x * 0.006) * H * 0.035 + rnd(-H * 0.03, H * 0.03)]);
      x += rnd(34, 80);
    }
    const strokes = [{ pts: main, w: 1.5, a: 0.42, hue: '#b9a7ff' }];
    for (let i = 0; i < 6; i++) {
      const start = main[Math.floor(rnd(1, main.length - 1))];
      const dir = rnd(-1, 1) > 0 ? 1 : -1;
      const pts = [[start[0], start[1]]];
      let px = start[0], py = start[1];
      const segs = Math.floor(rnd(3, 6));
      for (let s = 0; s < segs; s++) {
        px += rnd(-26, 26) + dir * 10;
        py += rnd(14, 34) * (Math.random() > 0.35 ? 1 : 0.5);
        pts.push([px, py]);
      }
      strokes.push({ pts, w: rnd(0.6, 1.1), a: rnd(0.16, 0.3), hue: Math.random() > 0.5 ? '#b9a7ff' : '#63f0e0' });
    }
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const c of strokes) {
      ctx.beginPath();
      c.pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.strokeStyle = hexA(c.hue, c.a * 0.35);
      ctx.lineWidth = c.w * 4;
      ctx.stroke();
      ctx.strokeStyle = hexA(c.hue, c.a);
      ctx.lineWidth = c.w;
      ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${(c.a * 0.4).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.5, c.w * 0.4);
      ctx.stroke();
    }
  }

  function schedule() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(draw);
  }
  window.addEventListener('resize', schedule, { passive: true });
  schedule();
})();
