/* =====================================================================
   engine3/paint.js: PAINTED pack (Dec 2026). Everything here is opt-in; videos that do not set
   VIDEO3({paint:{...}}) or use PT.* render pixel-identical to before.
   1) Painterly post filter: an oil-paint (Kuwahara) pass on the finished frame, a canvas/paper + brush-streak texture,
      per-shot saturation / warmth keyframes. Deterministic (no Math.random), static texture like a real canvas.
   2) PT.cache / PT.bg: painted backgrounds are drawn once into an offscreen canvas (LRU) and reused.
   3) PT.* brush helpers (blob, wash, strokes, glow) used by the painted scene layers (second half of this file)
   4) Painted profile figures (PF) with a real skeleton: see the "figures" section.
   ===================================================================== */
const PT = { _lru: [], _tex: null, _buf: null };

/* ------------------------------ cache ------------------------------ */
/* PT.cache(key, w, h, fn): draws fn(g,w,h) once into an offscreen canvas and keeps up to 12 of them (oldest dropped) */
PT.cache = (key, w, h, fn) => {
  const i = PT._lru.findIndex(e => e.key === key);
  if (i >= 0) { const e = PT._lru.splice(i, 1)[0]; PT._lru.push(e); return e.cv; }
  const c = mkCanvas(w, h), gg = c.getContext('2d'); fn(gg, w, h);
  PT._lru.push({ key, cv: c }); while (PT._lru.length > 12) PT._lru.shift();
  return c;
};
const PM = 90; /* margin around a cached 1920x1080 background so parallax and zoom never show an edge */
/* PT.bg(key, paintFn, {d, fade}): a layer that paints the scene once (in 1920x1080 coordinates, margin included) */
PT.bg = (key, fn, o = {}) => Object.assign({ d: o.d ?? 0, draw(g) {
  const c = PT.cache(key, W + PM * 2, H + PM * 2, (gg, w, h) => { gg.translate(PM, PM); fn(gg, W, H); });
  g.drawImage(c, -PM, -PM);
} }, o.fade ? { fade: o.fade } : {}, o.blur ? { blur: o.blur } : {});

/* ------------------------------ brush helpers ------------------------------ */
/* irregular closed path (a hand-painted ellipse) */
PT.blobPath = (g, cx, cy, rx, ry, rough = .08, seed = 1, n = 22) => {
  const r = rng(seed); const pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 1 + (r() - .5) * 2 * rough; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
  PT.smoothClosed(g, pts);
};
/* smooth closed curve through points (Catmull-Rom as quadratic mid-points) */
PT.smoothClosed = (g, p) => {
  const n = p.length; g.beginPath(); g.moveTo((p[0][0] + p[n - 1][0]) / 2, (p[0][1] + p[n - 1][1]) / 2);
  for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
  g.closePath();
};
/* smooth open curve through points */
PT.smoothOpen = (g, p) => {
  g.moveTo(p[0][0], p[0][1]); if (p.length === 2) { g.lineTo(p[1][0], p[1][1]); return; }
  for (let i = 1; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; g.quadraticCurveTo(a[0], a[1], i === p.length - 2 ? b[0] : (a[0] + b[0]) / 2, i === p.length - 2 ? b[1] : (a[1] + b[1]) / 2); }
};
/* a ragged-edged wash of colour (sky, wall, floor): fills a rect with a wobbly top edge */
PT.wash = (g, x, y, w, h, col, a = 1, seed = 1, wob = 14) => {
  const r = rng(seed); g.save(); g.globalAlpha *= a; g.fillStyle = col; g.beginPath(); g.moveTo(x, y + h);
  for (let i = 0; i <= w; i += 40) g.lineTo(x + i, y + (r() - .5) * wob * 2 + Math.sin(i * .013 + seed) * wob);
  g.lineTo(x + w, y + h); g.closePath(); g.fill(); g.restore();
};
/* many short translucent brush strokes inside a rect: gives a surface its painted grain */
PT.strokes = (g, x, y, w, h, cols, n = 120, len = 120, ang = -.25, seed = 1, wd = 14, a = .16) => {
  const r = rng(seed); g.save(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const px = x + r() * w, py = y + r() * h, an = ang + (r() - .5) * .5, L = len * (.4 + r() * .9), c = cols[Math.floor(r() * cols.length)];
    g.strokeStyle = rgba(c, a * (.5 + r() * .7)); g.lineWidth = wd * (.4 + r() * 1.1);
    g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + Math.cos(an) * L * .5, py + Math.sin(an) * L * .5 + (r() - .5) * 10, px + Math.cos(an) * L, py + Math.sin(an) * L); g.stroke();
  }
  g.restore();
};
PT.vgrad = (g, x, y, w, h, stops) => { const gr = g.createLinearGradient(0, y, 0, y + h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(x, y, w, h); };
PT.glow = (g, x, y, r, col, a = .6, squash = 1) => {
  g.save(); g.translate(x, y); g.scale(1, squash); const rg = g.createRadialGradient(0, 0, 0, 0, 0, r); rg.addColorStop(0, rgba(col, a)); rg.addColorStop(.35, rgba(col, a * .45)); rg.addColorStop(1, rgba(col, 0)); g.fillStyle = rg; g.fillRect(-r, -r, r * 2, r * 2); g.restore();
};

/* ------------------------------ canvas / paper texture ------------------------------ */
function ptMakeTexture(seed) {
  const c = mkCanvas(W, H), tg = c.getContext('2d'), r = rng(seed);
  tg.fillStyle = '#808080'; tg.fillRect(0, 0, W, H);
  /* soft mottling at three scales */
  [[8, .30], [24, .22], [90, .16]].forEach(([cell, al]) => {
    const w = Math.ceil(W / cell) + 2, h = Math.ceil(H / cell) + 2, nc = mkCanvas(w, h), ng = nc.getContext('2d'), id = ng.createImageData(w, h);
    for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (r() - .5) * 150; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    ng.putImageData(id, 0, 0); tg.save(); tg.globalAlpha = al; tg.imageSmoothingEnabled = true; tg.drawImage(nc, -cell, -cell, w * cell, h * cell); tg.restore();
  });
  /* canvas weave */
  tg.save(); tg.globalAlpha = .10; tg.strokeStyle = '#000'; tg.lineWidth = 1;
  for (let x = 0; x < W; x += 5) { tg.beginPath(); tg.moveTo(x + .5, 0); tg.lineTo(x + .5, H); tg.stroke(); }
  for (let y = 0; y < H; y += 5) { tg.beginPath(); tg.moveTo(0, y + .5); tg.lineTo(W, y + .5); tg.stroke(); }
  tg.restore();
  /* long dry-brush streaks (mostly diagonal, like a loaded flat brush) */
  tg.lineCap = 'round';
  for (let i = 0; i < 2400; i++) {
    const x = r() * W, y = r() * H, an = -.35 + (r() - .5) * .7, L = 50 + r() * 260, wd = 3 + r() * 22, lt = r() < .5;
    tg.strokeStyle = lt ? `rgba(255,255,255,${.025 + r() * .05})` : `rgba(0,0,0,${.025 + r() * .06})`; tg.lineWidth = wd;
    tg.beginPath(); tg.moveTo(x, y); tg.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L); tg.stroke();
  }
  return c;
}

/* ------------------------------ oil-paint (Kuwahara) filter ------------------------------ */
/* Works at 960x540 with summed-area tables so each pixel costs O(1) whatever the brush radius. */
function ptKuwahara(src, dst, SW, SH, R, sat, tint, contrast, lift) {
  const S1 = SW + 1, N = S1 * (SH + 1), B = PT._buf && PT._buf.n === N ? PT._buf : (PT._buf = { n: N, r: new Float64Array(N), g: new Float64Array(N), b: new Float64Array(N), l: new Float64Array(N), q: new Float64Array(N) });
  const Ir = B.r, Ig = B.g, Ib = B.b, Il = B.l, Iq = B.q;
  for (let y = 0; y < SH; y++) {
    let rr = 0, gg = 0, bb = 0, ll = 0, qq = 0;
    for (let x = 0; x < SW; x++) {
      const p = (y * SW + x) * 4, r = src[p], g = src[p + 1], b = src[p + 2], l = .299 * r + .587 * g + .114 * b;
      rr += r; gg += g; bb += b; ll += l; qq += l * l;
      const i = (y + 1) * S1 + x + 1, u = y * S1 + x + 1;
      Ir[i] = Ir[u] + rr; Ig[i] = Ig[u] + gg; Ib[i] = Ib[u] + bb; Il[i] = Il[u] + ll; Iq[i] = Iq[u] + qq;
    }
  }
  const tr = tint[0], tg = tint[1], tb = tint[2];
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
    let bestV = 1e18, br = 0, bg = 0, bb = 0;
    for (let q = 0; q < 4; q++) {
      const x0 = Math.max(0, q & 1 ? x : x - R), x1 = Math.min(SW - 1, q & 1 ? x + R : x), y0 = Math.max(0, q & 2 ? y : y - R), y1 = Math.min(SH - 1, q & 2 ? y + R : y);
      const a = (y1 + 1) * S1 + x1 + 1, b = y0 * S1 + x1 + 1, c = (y1 + 1) * S1 + x0, d = y0 * S1 + x0, n = (x1 - x0 + 1) * (y1 - y0 + 1);
      const sl = Il[a] - Il[b] - Il[c] + Il[d], sq = Iq[a] - Iq[b] - Iq[c] + Iq[d], v = sq / n - (sl / n) * (sl / n);
      if (v < bestV) { bestV = v; br = (Ir[a] - Ir[b] - Ir[c] + Ir[d]) / n; bg = (Ig[a] - Ig[b] - Ig[c] + Ig[d]) / n; bb = (Ib[a] - Ib[b] - Ib[c] + Ib[d]) / n; }
    }
    const l = .299 * br + .587 * bg + .114 * bb;
    let r = l + (br - l) * sat, g = l + (bg - l) * sat, b = l + (bb - l) * sat;
    r = ((r * tr - 128) * contrast + 128 + lift); g = ((g * tg - 128) * contrast + 128 + lift); b = ((b * tb - 128) * contrast + 128 + lift);
    const p = (y * SW + x) * 4; dst[p] = r < 0 ? 0 : r > 255 ? 255 : r; dst[p + 1] = g < 0 ? 0 : g > 255 ? 255 : g; dst[p + 2] = b < 0 ? 0 : b > 255 ? 255 : b; dst[p + 3] = 255;
  }
}
/* PT.apply(main, t, cfg, shot, local): called by core.js on the finished frame when VIDEO3({paint:{...}}) is set.
   VIDEO3({paint:{radius:3, tex:.55, mix:.9, sat:1, warm:0, contrast:1.04}}) and per shot  paint:{sat:[[t,v],..]|n, warm:n, radius:n, tex:n, off:true} */
PT.apply = (main, t, cfg, shot, local) => {
  const base = cfg.paint; if (!base) return;
  const sp = (shot && shot.paint) || {}; if (sp.off) return;
  const o = Object.assign({}, base, sp), SW = 960, SH = 540;
  if (!PT._small) { PT._small = mkCanvas(SW, SH); PT._sg = PT._small.getContext('2d', { willReadFrequently: true }); PT._tex = ptMakeTexture(o.seed || 17); }
  const sg = PT._sg, sat = Array.isArray(o.sat) ? keyAt(o.sat, local, 1) : (o.sat ?? 1), warm = Array.isArray(o.warm) ? keyAt(o.warm, local, 0) : (o.warm ?? 0);
  sg.imageSmoothingEnabled = true; sg.imageSmoothingQuality = 'high'; sg.drawImage(main.canvas, 0, 0, SW, SH);
  const img = sg.getImageData(0, 0, SW, SH), out = sg.createImageData(SW, SH);
  const tint = [1 + warm * .10, 1 + warm * .02, 1 - warm * .10];
  ptKuwahara(img.data, out.data, SW, SH, o.radius ?? 3, sat, tint, o.contrast ?? 1.04, o.lift ?? 0);
  sg.putImageData(out, 0, 0);
  main.save(); main.imageSmoothingEnabled = true; main.imageSmoothingQuality = 'high';
  main.globalAlpha = o.mix ?? .92; main.drawImage(PT._small, 0, 0, W, H);
  main.globalAlpha = o.tex ?? .6; main.globalCompositeOperation = 'soft-light'; main.drawImage(PT._tex, 0, 0);
  main.globalAlpha = (o.tex ?? .6) * .35; main.globalCompositeOperation = 'overlay'; main.drawImage(PT._tex, 0, 0);
  main.restore();
};

