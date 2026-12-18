/* =====================================================================
   engine3/paintlayers2.js: LEARNING pack for the painted look (Dec 2026, first used by desirable-difficulties-long-form).
   Opt-in layers only; older videos are unchanged. All drawn in 1920x1080 world coordinates like paintlayers.js.
   tree        a memory tree: canopy = how easy it feels now (Retrieval), roots = how deep it is stored (Storage), gust + fall
   gauges      two glass tubes (Storage / Retrieval) with keyframed levels
   textPage    a paper page with Hindi lines; words can drift off the page (forgetting), highlighter bands, blank ruled page
   forgetCurve forgetting curve, with optional spaced reviews that lift it and flatten the slope
   groupBars   grouped bars with counting numbers (two groups across time slots, or one pair)
   tiles       rows of coloured letter tiles (AAAABBBB vs ABCABC)
   screenWin   a screen: 'tutorial' (video + play bar), 'blank' (empty editor, blinking cursor), 'code' (typing)
   chunk       scattered dots that gather into one glowing cluster
   mealRow     seven plates for seven days (heaped on one evening vs spread)
   mountain    a steep trail with rocks and a lantern on top, plus an easy slide; PT.trailY(x) gives the ground height for actors
   stumble     a sentence spoken word by word, one word glitches (the gap in understanding)
   cardRow     choice cards (three habits) with one ringed
   ===================================================================== */
const P2 = {};
const p2font = (g, size, w = 'normal') => { g.font = `${w} ${size}px Tiro, serif`; };

/* ---------- memory tree ---------- */
PT.tree = (o) => ({ d: o.d ?? .55, draw(g, t) {
  const s = o.s ?? 1, X = keyed(o.x, t, 960), Y = o.y ?? 780, crown = keyed(o.crown, t, .5), roots = keyed(o.roots, t, .3), fruit = keyed(o.fruit, t, 0);
  const gust = o.gust !== undefined ? clamp((t - o.gust) / .8) * (1 - clamp((t - o.gust - 3.5) / 1.5) * (o.fall !== undefined ? 0 : 1)) : 0;
  const fu = o.fall !== undefined ? EASE.in(clamp((t - o.fall) / 1.7)) : 0, tilt = (Math.sin(t * 7) * .012 + .035) * gust + fu * 1.45;
  g.save(); g.translate(X, Y); g.scale(s, s);
  if (o.soil !== false) { const gr = g.createLinearGradient(0, 0, 0, 560); gr.addColorStop(0, o.soilTop || '#5a3e28'); gr.addColorStop(1, '#1a0f08'); g.fillStyle = gr; g.fillRect(-1500, 0, 3000, 600);
    g.fillStyle = o.grass || '#3e6a38'; g.fillRect(-1500, -6, 3000, 14); const r0 = rng(5); g.lineCap = 'round'; for (let i = 0; i < 90; i++) { g.strokeStyle = rgba(r0() > .5 ? '#7a5a3a' : '#2a180c', .35); g.lineWidth = 3 + r0() * 5; const x = -1100 + r0() * 2200, y = 20 + r0() * 520; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + r0() * 60, y + (r0() - .5) * 14); g.stroke(); }
    for (let i = 0; i < 26; i++) { g.fillStyle = rgba('#8a7a68', .5); g.beginPath(); g.ellipse(-1000 + r0() * 2000, 60 + r0() * 480, 8 + r0() * 14, 6 + r0() * 8, 0, 0, TAU); g.fill(); } }
  g.save(); g.rotate(tilt);
  /* roots */
  const rr = rng(o.seed || 9), depth = 70 + roots * 380, spread = 60 + roots * 330;
  const branch = (x, y, a, len, w, lv) => { const x2 = x + Math.sin(a) * len, y2 = y + Math.cos(a) * len; g.strokeStyle = '#7a5532'; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x2) / 2 + (rr() - .5) * 26, (y + y2) / 2, x2, y2); g.stroke(); g.strokeStyle = rgba('#d0a070', .35); g.lineWidth = w * .3; g.beginPath(); g.moveTo(x - 1, y); g.lineTo(x2 - 1, y2); g.stroke(); if (lv > 0) { branch(x2, y2, a + .5 + rr() * .5, len * .64, w * .62, lv - 1); branch(x2, y2, a - .5 - rr() * .5, len * .64, w * .62, lv - 1); } };
  g.lineCap = 'round'; branch(0, 0, 0, depth, 28, roots > .5 ? 3 : roots > .2 ? 2 : 1);
  for (let i = 0; i < 4; i++) { const sg = i % 2 ? 1 : -1, a = sg * (.9 + i * .12); branch(0, 8, a, spread * (.55 + (i >> 1) * .4) * Math.min(1, roots * 1.5 + .2), 16 - i * 2, roots > .5 ? 3 : 1); }
  /* trunk */
  const th = 250 + crown * 120; g.fillStyle = '#6a4a2e'; g.beginPath(); g.moveTo(-30, 8); g.quadraticCurveTo(-24, -th * .5, -14, -th); g.lineTo(14, -th); g.quadraticCurveTo(24, -th * .5, 32, 8); g.closePath(); g.fill(); g.fillStyle = rgba('#d0a070', .3); g.fillRect(8, -th, 5, th); g.strokeStyle = rgba('#1a0e08', .5); g.lineWidth = 3; g.stroke();
  /* canopy */
  const n = 9, lr = rng(o.seed || 9) , cs = .45 + crown * .85, sway = Math.sin(t * 1.2) * 4 + gust * Math.sin(t * 9) * 12;
  const gcol = mixc(o.leafLo || '#7a8a4a', o.leafHi || '#3f9a4e', clamp(crown * 1.2));
  for (let i = 0; i < n; i++) { const a = i / n * TAU, rx = (90 + lr() * 40) * cs, ry = (70 + lr() * 30) * cs, cx = Math.cos(a) * 130 * cs + sway * (1 - i / n), cy = -th - 70 * cs + Math.sin(a) * 90 * cs - 20;
    g.save(); PT.blobPath(g, cx, cy, rx, ry, .14, 40 + i); const gr = g.createRadialGradient(cx - rx * .3, cy - ry * .4, 8, cx, cy, rx * 1.1); gr.addColorStop(0, shade(gcol, .28)); gr.addColorStop(.6, gcol); gr.addColorStop(1, shade(gcol, -.45)); g.fillStyle = gr; g.fill(); g.strokeStyle = rgba('#0c1a10', .4); g.lineWidth = 3; g.stroke(); g.restore(); }
  PT.blobPath(g, sway * .4, -th - 70 * cs - 20, 120 * cs, 90 * cs, .12, 77); g.fillStyle = gcol; g.fill();
  PT.strokes(g, -170 * cs, -th - 200 * cs, 340 * cs, 260 * cs, [shade(gcol, .3), shade(gcol, -.3)], 50, 70, -.4, 3, 8, .22);
  if (fruit > .02) { const fr = rng(31); for (let i = 0; i < 12; i++) { if (i / 12 > fruit) break; const a = fr() * TAU, rd = fr() * 120 * cs, fx = Math.cos(a) * rd + sway, fy = -th - 80 * cs + Math.sin(a) * rd * .7; g.save(); g.globalCompositeOperation = 'lighter'; PT.glow(g, fx, fy, 40, '#ffd070', .7); g.restore(); g.fillStyle = '#ffd070'; g.beginPath(); g.arc(fx, fy, 9, 0, TAU); g.fill(); } }
  g.restore();
  if (o.lab) { const la = clamp((t - (o.lab.at ?? 0)) / .8), lo = o.lab.out ? 1 - clamp((t - o.lab.out) / .6) : 1, al = la * lo; if (al > 0) { g.globalAlpha *= al; if (o.lab.top) TXT(g, o.lab.top, o.lab.tx ?? 330, -th - 130, 46, '#c8f0b0', { glow: 14, stroke: 4 }); if (o.lab.bot) TXT(g, o.lab.bot, o.lab.bx ?? 330, 260, 46, '#f0d0a0', { glow: 14, stroke: 4 }); } }
  g.restore();
} });

/* ---------- two glass tubes: Storage and Retrieval ---------- */
PT.gauges = (o) => ({ d: o.d ?? .6, draw(g, t) {
  const x = o.x ?? 960, y = o.y ?? 860, h = o.h ?? 560, gap = o.gap ?? 300, tubes = [{ k: 'a', x: x - gap / 2, v: keyed(o.a, t, 0), col: '#58a8ff', t1: o.la || 'Storage', t2: o.sa || 'गहरी जमा' }, { k: 'b', x: x + gap / 2, v: keyed(o.b, t, 0), col: '#ffb040', t1: o.lb || 'Retrieval', t2: o.sb || 'अभी कितना आसान' }];
  const u = clamp((t - (o.at ?? 0)) / .8); if (u <= 0) return; g.save(); g.globalAlpha *= u;
  tubes.forEach(T => { const w = 96, hh = h; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(T.x, y + 8, 90, 16, 0, 0, TAU); g.fill();
    PTrr(g, T.x - w / 2, y - hh, w, hh, 40); g.fillStyle = 'rgba(200,230,255,.1)'; g.fill();
    g.save(); PTrr(g, T.x - w / 2, y - hh, w, hh, 40); g.clip(); const ly = y - hh * T.v + Math.sin(t * 2 + T.x) * 3; const gr = g.createLinearGradient(0, ly, 0, y); gr.addColorStop(0, shade(T.col, .25)); gr.addColorStop(1, shade(T.col, -.35)); g.fillStyle = gr; g.fillRect(T.x - w / 2, ly, w, y - ly + 4);
    g.globalCompositeOperation = 'lighter'; PT.glow(g, T.x, ly, 150, T.col, .35); g.globalCompositeOperation = 'source-over'; g.restore();
    g.strokeStyle = 'rgba(210,235,255,.75)'; g.lineWidth = 5; PTrr(g, T.x - w / 2, y - hh, w, hh, 40); g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(T.x - w / 2 + 14, y - hh + 40, 7, hh - 90);
    TXT(g, T.t1, T.x, y + 66, 44, '#f4e6c0', { glow: 12, stroke: 4 }); TXT(g, T.t2, T.x, y + 112, 34, T.col, { glow: 10, stroke: 4 }); });
  g.restore();
} });

/* ---------- a page of text; words drift away to show forgetting ---------- */
PT.textPage = (o) => ({ d: o.d ?? .5, draw(g, t) {
  const W0 = o.w ?? 760, H0 = o.h ?? 900, x = keyed(o.x, t, 960), y = keyed(o.y, t, 540), lines = o.lines || [], size = o.size ?? 40, lh = o.lh ?? size * 1.65, a0 = o.alpha !== undefined ? keyed(o.alpha, t, 1) : 1;
  if (a0 <= 0.01) return; g.save(); g.globalAlpha *= a0; g.translate(x, y); g.rotate(o.rot ?? 0); g.scale(o.s ?? 1, o.s ?? 1);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(10, H0 / 2 + 24, W0 / 2 + 20, 36, 0, 0, TAU); g.fill();
  const pg = g.createLinearGradient(-W0 / 2, -H0 / 2, W0 / 2, H0 / 2); pg.addColorStop(0, o.paper || '#f6ecd0'); pg.addColorStop(1, shade(o.paper || '#f6ecd0', -.14)); g.fillStyle = pg; g.fillRect(-W0 / 2, -H0 / 2, W0, H0); g.strokeStyle = 'rgba(50,30,12,.5)'; g.lineWidth = 3; g.strokeRect(-W0 / 2, -H0 / 2, W0, H0);
  PT.strokes(g, -W0 / 2, -H0 / 2, W0, H0, ['#fff8e0', '#b8a67a'], 40, 150, 0, 6, 14, .08);
  if (o.ruled !== false) { g.strokeStyle = 'rgba(70,100,150,.3)'; g.lineWidth = 2; for (let yy = -H0 / 2 + lh * 1.3; yy < H0 / 2 - 20; yy += lh) { g.beginPath(); g.moveTo(-W0 / 2 + 14, yy); g.lineTo(W0 / 2 - 14, yy); g.stroke(); } }
  const top = -H0 / 2 + lh * 1.2, fd = o.fade, ink = o.ink || '#241a2c';
  (o.hl || []).forEach(h => { const u = clamp((t - h.at) / (h.dur ?? .9)); if (u <= 0) return; g.fillStyle = rgba(h.col || '#ffe84a', .55); g.fillRect(-W0 / 2 + 30, top + h.i * lh - size * .82, (W0 - 60) * (h.w ?? 1) * EASE.io(u), size * 1.12); });
  p2font(g, size); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  let wi = 0; lines.forEach((ln, i) => { const words = ln.split(' '); let cx = -W0 / 2 + 40; words.forEach(w => { const ww = g.measureText(w + ' ').width, wr = rng(wi * 7 + 3)(); let al = 1, dx = 0, dy = 0, blur = 0;
    const wu = o.typed ? clamp((t - o.typed - wi * (o.per ?? .22)) / .35) : 1;
    if (fd) { const k = wr <= (o.frac ?? 1) ? clamp((t - fd[0] - wr / (o.frac ?? 1) * (fd[1] - fd[0]) * .8) / ((fd[1] - fd[0]) * .45)) : 0; al = 1 - k; dy = -k * (60 + wr * 120); dx = k * (30 + wr * 90) * (wi % 2 ? 1 : -1); }
    const yy = top + i * lh; if (al > 0.01 && wu > 0) { g.save(); g.globalAlpha *= al * wu; g.fillStyle = ink; if (fd && al < 1) { g.shadowColor = '#ffd890'; g.shadowBlur = 12; } g.fillText(w, cx + dx, yy + dy + (1 - wu) * 8); g.restore(); }
    cx += ww; wi++; }); });
  if (o.dust && fd) { const r = rng(4); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 46; i++) { const k = clamp((t - fd[0] - r() * (fd[1] - fd[0])) / 2.4); if (k <= 0 || k >= 1) continue; g.fillStyle = rgba('#ffd890', (1 - k) * .8); g.beginPath(); g.arc((r() - .5) * W0 + k * 160, (r() - .5) * H0 * .8 - k * 300, 3 + r() * 3, 0, TAU); g.fill(); } g.restore(); }
  g.restore();
} });

/* ---------- forgetting curve ---------- */
PT.forgetCurve = (o) => ({ d: o.d ?? .6, draw(g, t) {
  const x0 = (o.x ?? 360), y0 = (o.y ?? 860), w = o.w ?? 1200, h = o.h ?? 560, u = lerp(o.from ?? 0, 1, clamp((t - (o.t0 ?? 0)) / (o.dur ?? 5))), al = o.from ? 1 : clamp((t - (o.t0 ?? 0)) / .6); if (al <= 0) return; g.save(); g.globalAlpha *= al;
  g.strokeStyle = 'rgba(240,226,190,.8)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0 - h - 20); g.lineTo(x0, y0); g.lineTo(x0 + w + 20, y0); g.stroke();
  TXT(g, o.yl ?? 'याद', x0 - 20, y0 - h - 40, 40, '#f4e6c0', { glow: 8, stroke: 4 }); TXT(g, o.xl ?? 'समय', x0 + w - 20, y0 + 64, 40, '#f4e6c0', { glow: 8, stroke: 4 });
  const rv = o.reviews || [], base = o.k ?? 6.5, N = 260, pts = []; let lev = 1, last = 0, kk = base, ri = 0; const evts = [];
  for (let i = 0; i <= N; i++) { const f = i / N; while (ri < rv.length && f >= rv[ri]) { evts.push([f, lev]); lev = 1; last = rv[ri]; kk *= .55; ri++; } const v = lev * Math.exp(-(f - last) * kk); pts.push([x0 + f * w, y0 - v * h * .92 - 8, f, v]); }
  if (o.ghost) { g.setLineDash([14, 14]); g.strokeStyle = 'rgba(200,150,150,.55)'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= N; i++) { const f = i / N, v = Math.exp(-f * base); g.lineTo(x0 + f * w, y0 - v * h * .92 - 8); } g.stroke(); g.setLineDash([]); }
  g.strokeStyle = o.col || '#ffcf70'; g.lineWidth = 9; g.shadowColor = o.col || '#ffa030'; g.shadowBlur = 18; g.beginPath(); let tip = null; for (let i = 0; i <= N; i++) { if (pts[i][2] > u) break; const p = pts[i]; if (i && rv.some(r => Math.abs(p[2] - r) < .5 / N)) g.moveTo(p[0], p[1]); else g.lineTo(p[0], p[1]); tip = p; } g.stroke(); g.shadowBlur = 0;
  rv.forEach((r, i) => { const k = clamp((u - r) / .04); if (k <= 0) return; const px = x0 + r * w, py = y0 - h * .92 - 8; g.save(); g.globalCompositeOperation = 'lighter'; PT.glow(g, px, py, 90 * k, '#fff0b0', .8); g.restore(); g.fillStyle = '#fff4c8'; g.beginPath(); g.arc(px, py, 13 * k, 0, TAU); g.fill(); g.strokeStyle = rgba('#ffe090', .4); g.lineWidth = 3; g.setLineDash([8, 10]); g.beginPath(); g.moveTo(px, py + 16); g.lineTo(px, y0); g.stroke(); g.setLineDash([]); if (o.rl && o.rl[i]) TXT(g, o.rl[i], px, y0 + 64, 34, '#ffe6a8', { glow: 8, stroke: 4 }); });
  if (tip) { g.save(); g.globalCompositeOperation = 'lighter'; PT.glow(g, tip[0], tip[1], 70, '#ffd070', .8); g.restore(); }
  g.restore();
} });

/* ---------- grouped bars with counting numbers ---------- */
PT.groupBars = (o) => ({ d: o.d ?? .6, draw(g, t) {
  const x0 = o.x ?? 360, y0 = o.y ?? 880, w = o.w ?? 1200, h = o.h ?? 560, G = o.groups || [], cols = o.cols || ['#ffb040', '#58c8a8'], names = o.names || [], bw = o.bw ?? 130, gw = w / G.length;
  g.save(); g.strokeStyle = 'rgba(240,226,190,.8)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0 - h - 20); g.lineTo(x0, y0); g.lineTo(x0 + w, y0); g.stroke();
  G.forEach((gr, gi) => { const cx = x0 + gw * (gi + .5); if (t < Math.min(gr.atA ?? gr.at, gr.atB ?? gr.at)) return; TXT(g, gr.label, cx, y0 + 64, 40, '#f4e6c0', { glow: 8, stroke: 4 });
    [gr.a, gr.b].forEach((v, bi) => { const k = clamp((t - (bi ? (gr.atB ?? gr.at) : (gr.atA ?? gr.at))) / 1.4); if (k <= 0) return; const bx = cx + (bi ? 14 : -bw - 14), bh = h * v * EASE.out(k), col = cols[bi]; const gg = g.createLinearGradient(0, y0 - bh, 0, y0); gg.addColorStop(0, shade(col, .2)); gg.addColorStop(1, shade(col, -.3)); g.fillStyle = gg; g.beginPath(); g.roundRect(bx, y0 - bh, bw, bh, [14, 14, 0, 0]); g.fill(); g.strokeStyle = rgba('#1a1008', .5); g.lineWidth = 3; g.stroke(); g.save(); g.globalCompositeOperation = 'lighter'; PT.glow(g, bx + bw / 2, y0 - bh, 90, col, .25); g.restore();
      const txt = (o.unit === '%' ? Math.round(v * 100 * EASE.out(k)) + '%' : ''); if (txt) TXT(g, txt, bx + bw / 2, y0 - bh - 18, 54, '#fff4d0', { glow: 14, stroke: 5 }); }); });
  names.forEach((nm, i) => { const k = clamp((t - (o.nameAt ?? 0)) / .6); if (k <= 0) return; g.save(); g.globalAlpha *= k; g.fillStyle = cols[i]; g.beginPath(); g.roundRect(x0 + w * .62 + i * 0, y0 - h - 24 + i * 66, 34, 34, 8); g.fill(); TXT(g, nm, x0 + w * .62 + 56, y0 - h + 4 + i * 66, 40, '#f4e6c0', { align: 'left', glow: 8, stroke: 4 }); g.restore(); });
  g.restore();
} });

/* ---------- coloured tiles: blocked vs mixed practice ---------- */
PT.tiles = (o) => ({ d: o.d ?? .6, draw(g, t) {
  const C = { A: '#e0603c', B: '#4a98d8', C: '#5ab870' }, cell = o.cell ?? 96, gap = 14;
  (o.rows || []).forEach((r, ri) => { const y = r.y ?? (o.y + ri * 230), n = r.seq.length, x0 = (o.x ?? 960) - (n * (cell + gap) - gap) / 2, la = clamp((t - r.at) / .6); if (la <= 0) return; TXT(g, r.label, o.x ?? 960, y - 70, 46, '#f4e6c0', { glow: 10, stroke: 4, base: 'alphabetic' });
    for (let i = 0; i < n; i++) { const ch = r.seq[i], k = EASE.back(clamp((t - r.at - .3 - i * (o.per ?? .11)) / .45)); if (k <= 0) continue; const x = x0 + i * (cell + gap) + cell / 2; g.save(); g.translate(x, y + cell / 2); g.scale(k, k); g.beginPath(); g.roundRect(-cell / 2, -cell / 2, cell, cell, 16); const gg = g.createLinearGradient(0, -cell / 2, 0, cell / 2); gg.addColorStop(0, shade(C[ch], .2)); gg.addColorStop(1, shade(C[ch], -.3)); g.fillStyle = gg; g.fill(); g.strokeStyle = 'rgba(20,10,5,.55)'; g.lineWidth = 3; g.stroke(); TXT(g, ch, 0, 20, 58, '#fff6dc', { glow: 4, stroke: 5 }); g.restore(); } });
} });

/* ---------- a screen: tutorial video, empty editor, code ---------- */
PT.screenWin = (o) => ({ d: o.d ?? .55, draw(g, t) {
  const x = keyed(o.x, t, 960), y = keyed(o.y, t, 500), w = o.w ?? 880, h = o.h ?? 520, a = o.alpha !== undefined ? keyed(o.alpha, t, 1) : 1; if (a <= .01) return; g.save(); g.globalAlpha *= a; g.translate(x, y);
  g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(0, h / 2 + 50, w / 2 + 30, 30, 0, 0, TAU); g.fill(); PTrr(g, -w / 2 - 22, -h / 2 - 22, w + 44, h + 44, 26); g.fillStyle = '#14171f'; g.fill(); g.strokeStyle = 'rgba(160,190,230,.45)'; g.lineWidth = 4; g.stroke();
  g.save(); PTrr(g, -w / 2, -h / 2, w, h, 10); g.clip();
  if (o.mode === 'tutorial') { PT.vgrad(g, -w / 2, -h / 2, w, h, [[0, '#3a5a8a'], [1, '#e0b070']]); g.fillStyle = '#2a4a3a'; g.beginPath(); g.moveTo(-w / 2, h * .2); g.quadraticCurveTo(-w * .1, -h * .1, w * .2, h * .12); g.quadraticCurveTo(w * .4, h * .0, w / 2, h * .2); g.lineTo(w / 2, h / 2); g.lineTo(-w / 2, h / 2); g.fill();
    const pr = clamp((t - (o.t0 ?? 0)) / (o.dur ?? 8)); g.fillStyle = 'rgba(10,10,20,.55)'; g.fillRect(-w / 2, h / 2 - 54, w, 54); g.fillStyle = '#ee3a30'; g.fillRect(-w / 2 + 20, h / 2 - 28, (w - 40) * pr, 8); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-w / 2 + 20 + (w - 40) * pr, h / 2 - 28, (w - 40) * (1 - pr), 8); g.fillStyle = '#fff'; g.beginPath(); g.arc(-w / 2 + 20 + (w - 40) * pr, h / 2 - 24, 11, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(0, -10, 62, 0, TAU); g.fill(); g.fillStyle = '#c03a30'; g.beginPath(); g.moveTo(-18, -40); g.lineTo(-18, 20); g.lineTo(32, -10); g.closePath(); g.fill();
    if (o.tick) { const k = clamp((t - o.tick) / .5); if (k > 0) TXT(g, 'हाँ, समझ आ रहा है!', 0, -h / 2 + 70, 52, '#ffffff', { glow: 16, stroke: 6, glowCol: '#80ff90' }); } }
  else { PT.vgrad(g, -w / 2, -h / 2, w, h, [[0, '#1b1f2e'], [1, '#12151f']]); g.fillStyle = '#242a3c'; g.fillRect(-w / 2, -h / 2, 76, h); g.fillStyle = '#3a4260'; for (let i = 0; i < 9; i++) { g.fillRect(-w / 2 + 22, -h / 2 + 60 + i * 44, 34, 12); }
    g.fillStyle = '#2a3150'; g.fillRect(-w / 2 + 76, -h / 2, w - 76, 44); g.fillStyle = '#8a98c0'; p2font(g, 26); g.textAlign = 'left'; g.fillText('index.html', -w / 2 + 100, -h / 2 + 30);
    const code = o.code || []; const typed = o.typed ?? 1e9; code.forEach((ln, i) => { const tt = clamp((t - typed - i * .9) / .9); if (tt <= 0) return; const sub = ln.slice(0, Math.floor(ln.length * tt)); g.fillStyle = ['#e8a06a', '#7ac8e8', '#a8e890', '#e0c870'][i % 4]; g.font = '30px monospace'; g.fillText(sub, -w / 2 + 108, -h / 2 + 100 + i * 50); });
    const bl = Math.floor(t * 1.6) % 2 === 0 || o.solid; if (bl) { g.fillStyle = '#ffd070'; const nl = (o.code || []).length; g.fillRect(-w / 2 + 108 + (nl ? 0 : 0), -h / 2 + 70 + nl * 50, 5, 40); }
    if (o.mode === 'blank' && o.msg) { const k = clamp((t - (o.msgAt ?? 0)) / .8); if (k > 0) { g.globalAlpha *= k; TXT(g, o.msg, 30, h * .22, 54, '#ffe0a0', { glow: 18, stroke: 6, glowCol: '#ff9040' }); } } }
  g.restore(); g.restore();
} });

/* ---------- scattered facts gather into one chunk ---------- */
PT.chunk = (o) => ({ d: o.d ?? .65, draw(g, t) {
  const n = o.n ?? 10, cx = o.x ?? 960, cy = o.y ?? 540, r = rng(o.seed || 12), gt = keyed(o.gather ? [[o.gather[0], 0], [o.gather[1], 1, 'io']] : [[0, 0]], t, 0), u = clamp((t - (o.at ?? 0)) / .8); if (u <= 0) return;
  const P = Array.from({ length: n }, (_, i) => ({ sx: cx + (r() - .5) * (o.spread ?? 1500), sy: cy + (r() - .5) * (o.spreadY ?? 700), ph: r() * 6, lab: (o.labels || [])[i] }));
  g.save(); g.globalAlpha *= u; const e = EASE.io(gt);
  P.forEach((p, i) => { const a = i / n * TAU + t * .25 * e, tx = cx + Math.cos(a) * 130, ty = cy + Math.sin(a) * 100, x = lerp(p.sx + Math.sin(t * .8 + p.ph) * 18, tx, e), y = lerp(p.sy + Math.cos(t * .7 + p.ph) * 14, ty, e), nx = cx + Math.cos((i + 1) / n * TAU + t * .25 * e) * 130, ny = cy + Math.sin((i + 1) / n * TAU + t * .25 * e) * 100;
    if (e > .6) { g.strokeStyle = rgba('#ffe090', (e - .6) * 1.6 * .8); g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(cx, cy); g.stroke(); }
    g.save(); g.globalCompositeOperation = 'lighter'; PT.glow(g, x, y, 60, i % 2 ? '#8fd0ff' : '#ffc880', .55); g.restore(); g.fillStyle = i % 2 ? '#bfe4ff' : '#ffe0b0'; g.beginPath(); g.arc(x, y, 18, 0, TAU); g.fill(); g.strokeStyle = 'rgba(20,10,5,.5)'; g.lineWidth = 2.5; g.stroke(); if (p.lab && e < .5) TXT(g, p.lab, x, y - 34, 32, '#f4e6c0', { glow: 6, stroke: 4 }); });
  if (e > .5) { const k = (e - .5) * 2; g.save(); g.globalCompositeOperation = 'lighter'; PT.glow(g, cx, cy, 380 * k, '#ffd070', .55 * k); g.restore(); g.strokeStyle = rgba('#ffe8a0', .8 * k); g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, 70 + 80 * k, 0, TAU); g.stroke(); g.fillStyle = rgba('#fff4cc', .9 * k); g.beginPath(); g.arc(cx, cy, 34 * k, 0, TAU); g.fill(); if (o.name) TXT(g, o.name, cx, cy + 250, 58, '#ffe6a8', { glow: 16, stroke: 6 }); }
  g.restore();
} });

/* ---------- plates for seven days ---------- */
PT.mealRow = (o) => ({ d: o.d ?? .6, draw(g, t) {
  const heap = o.heap || [1, 1, 1, 1, 1, 1, 1], n = heap.length, cx = o.x ?? 960, y = o.y ?? 680, gap = o.gap ?? 250, days = o.days || ['१', '२', '३', '४', '५', '६', '७'];
  g.save(); g.fillStyle = '#6a4a30'; g.fillRect(cx - n * gap / 2 - 60, y + 40, n * gap + 120, 36); g.fillStyle = rgba('#d0a070', .3); g.fillRect(cx - n * gap / 2 - 60, y + 40, n * gap + 120, 8);
  for (let i = 0; i < n; i++) { const px = cx + (i - (n - 1) / 2) * gap, k = EASE.back(clamp((t - (o.at ?? 0) - i * .18) / .5)); if (k <= 0) continue; g.save(); g.translate(px, y); g.scale(k, k);
    g.fillStyle = '#efe6d2'; g.beginPath(); g.ellipse(0, 20, 96, 28, 0, 0, TAU); g.fill(); g.strokeStyle = '#8a7a60'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#d8ccb0'; g.beginPath(); g.ellipse(0, 18, 66, 18, 0, 0, TAU); g.fill();
    const hv = heap[i], hk = hv * clamp((t - (o.food ?? o.at ?? 0) - i * .12) / .6); for (let j = 0; j < Math.ceil(Math.min(hk, 1.7) * 9); j++) { const rr2 = rng(i * 13 + j); g.fillStyle = ['#d8a040', '#c85a30', '#6aa84a', '#e8d070'][(i + j) % 4]; g.beginPath(); g.ellipse((rr2() - .5) * 96 * Math.min(1, .4 + hv * .6), 10 - j * 15 * Math.min(1, hv + .2) - rr2() * 8, 24, 15, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(40,20,5,.4)'; g.lineWidth = 2; g.stroke(); }
    if (hv > 1.4) { g.strokeStyle = rgba('#fff', .3); g.lineWidth = 4; for (let s2 = 0; s2 < 3; s2++) { g.beginPath(); const sx = (s2 - 1) * 28, sy = -140 - hv * 20; g.moveTo(sx, sy + 30); g.quadraticCurveTo(sx + Math.sin(t * 2 + s2) * 14, sy, sx, sy - 40); g.stroke(); } }
    TXT(g, 'दिन ' + days[i], 0, 130, 36, '#f4e6c0', { glow: 8, stroke: 4 }); g.restore(); }
  g.restore();
} });

/* ---------- mountain trail ---------- */
PT.trailY = (x) => 940 - Math.max(0, (x - 140)) * .32 + Math.sin(x * .02) * 5;
PT.mountain = (o = {}) => ({ d: o.d ?? .5, draw(g, t) {
  g.save(); const x1 = o.x1 ?? 1700; g.fillStyle = '#2a3a30'; g.beginPath(); g.moveTo(-200, 1100); for (let x = -200; x <= 2100; x += 40) g.lineTo(x, PT.trailY(x) + 30); g.lineTo(2100, 1100); g.closePath(); g.fill();
  const gr = g.createLinearGradient(0, 300, 0, 1000); gr.addColorStop(0, '#4a6a48'); gr.addColorStop(1, '#1c2a22'); g.fillStyle = gr; g.beginPath(); g.moveTo(-200, 1100); for (let x = -200; x <= 2100; x += 40) g.lineTo(x, PT.trailY(x) + 40); g.lineTo(2100, 1100); g.closePath(); g.fill();
  g.strokeStyle = '#d8b880'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); for (let x = -100; x <= 2000; x += 30) g.lineTo(x, PT.trailY(x) + 22); g.stroke();
  const r = rng(3); for (let i = 0; i < (o.rocks ?? 16); i++) { const x = 300 + r() * 1400, y = PT.trailY(x) + 8 + r() * 4, s = 18 + r() * 26; g.fillStyle = shade('#7a7268', r() * .3 - .15); g.beginPath(); g.ellipse(x, y - s * .3, s * 1.4, s, 0, Math.PI, TAU); g.lineTo(x + s * 1.4, y); g.closePath(); g.fill(); g.strokeStyle = 'rgba(10,8,6,.5)'; g.lineWidth = 3; g.stroke(); }
  if (o.slide) { g.strokeStyle = 'rgba(255,170,120,.7)'; g.lineWidth = 14; g.setLineDash([26, 22]); g.beginPath(); g.moveTo(1500, PT.trailY(1500) - 60); g.quadraticCurveTo(1600, 920, 1900, 1060); g.stroke(); g.setLineDash([]); }
  if (o.lantern !== false) { const lx = x1 + 120, ly = PT.trailY(lx) - 20; g.save(); g.globalCompositeOperation = 'lighter'; PT.glow(g, lx, ly - 90, 420 + Math.sin(t * 2) * 20, '#ffd890', .5); g.restore(); g.fillStyle = '#3a2a1c'; g.fillRect(lx - 5, ly - 160, 10, 170); PT.flameShape(g, lx, ly - 150, 1.6, t, 3, { glow: 1.6 }); }
  g.restore();
} });

/* ---------- a sentence that sticks on one word ---------- */
PT.stumble = (o) => ({ d: o.d ?? .85, draw(g, t) {
  const ws = o.words, size = o.size ?? 56; p2font(g, size); const widths = ws.map(w => g.measureText(w + '  ').width), tot = widths.reduce((a, b) => a + b, 0); let cx = (o.x ?? 960) - tot / 2; const y = o.y ?? 300, stuck = o.stuck ?? -1;
  g.save(); g.textAlign = 'left'; ws.forEach((w, i) => { const at = (o.t0 ?? 0) + i * (o.per ?? .6), k = clamp((t - at) / .35); if (k > 0) { g.save(); g.globalAlpha *= k; if (i === stuck && t > (o.stuckAt ?? 99)) { const f = Math.sin(t * 22) * 3; g.fillStyle = '#ff7a50'; g.shadowColor = '#ff5a30'; g.shadowBlur = 24; g.fillText(w, cx + f, y); g.shadowBlur = 0; const pk = (t - o.stuckAt) % 1.4 / 1.4; g.strokeStyle = rgba('#ff9a60', 1 - pk); g.lineWidth = 5; g.beginPath(); g.ellipse(cx + widths[i] / 2 - 20, y - size * .3, 70 + pk * 80, 44 + pk * 40, 0, 0, TAU); g.stroke(); } else if (i === stuck && stuck >= 0 && t > at + .1 && o.hole) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillText(w, cx, y); } else { g.fillStyle = '#f6ecd0'; g.shadowColor = '#ffd890'; g.shadowBlur = 10; g.fillText(w, cx, y); } g.restore(); } cx += widths[i]; }); g.restore();
} });

/* ---------- choice cards ---------- */
PT.cardRow = (o) => ({ d: o.d ?? .85, draw(g, t) {
  const it = o.items, n = it.length, cw = o.cw ?? 520, gap = 60, x0 = (o.x ?? 960) - (n * cw + (n - 1) * gap) / 2, y = o.y ?? 560;
  it.forEach((c, i) => { const k = EASE.back(clamp((t - c.at) / .7)); if (k <= 0) return; const cx = x0 + i * (cw + gap) + cw / 2, pick = o.pick !== undefined && t > (o.pickAt ?? 99); g.save(); g.translate(cx, y); g.scale(k, k); g.rotate((i - 1) * .03);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(8, 210, cw / 2, 30, 0, 0, TAU); g.fill(); PTrr(g, -cw / 2, -190, cw, 400, 30); const gg = g.createLinearGradient(0, -190, 0, 210); gg.addColorStop(0, '#2a3454'); gg.addColorStop(1, '#141a30'); g.fillStyle = gg; g.fill(); g.strokeStyle = rgba('#ffd890', .5); g.lineWidth = 4; g.stroke();
    g.save(); g.globalCompositeOperation = 'lighter'; PT.glow(g, 0, -60, 240, c.col || '#ffc060', .3); g.restore();
    if (c.icon === 'mark') { g.fillStyle = '#ffe84a'; g.fillRect(-120, -100, 240, 50); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(-120, -20, 240, 14); g.fillRect(-120, 20, 180, 14); }
    if (c.icon === 'page') { g.fillStyle = '#f0e4c4'; g.fillRect(-90, -130, 180, 170); g.strokeStyle = '#b8a67a'; g.lineWidth = 3; g.strokeRect(-90, -130, 180, 170); g.strokeStyle = '#5a6a90'; for (let j = 0; j < 5; j++) { g.beginPath(); g.moveTo(-70, -100 + j * 30); g.lineTo(70, -100 + j * 30); g.stroke(); } g.strokeStyle = '#ee6a50'; g.lineWidth = 6; g.beginPath(); g.arc(70, -120, 24, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(104, -108); g.lineTo(120, -60); g.stroke(); }
    if (c.icon === 'play') { g.fillStyle = '#c03a30'; PTrr(g, -120, -120, 240, 150, 24); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-26, -92); g.lineTo(-26, 2); g.lineTo(54, -45); g.closePath(); g.fill(); }
    TXT(g, c.text, 0, 126, c.size ?? 44, '#f6ecd0', { glow: 8, stroke: 5 }); if (c.sub) TXT(g, c.sub, 0, 176, 30, '#ffd890', { glow: 6, stroke: 4 });
    g.restore(); });
} });

/* ---------- a row of candles, each lit at its own time (at:[t|null,...]) with a small label below ---------- */
PT.candleRow = (o) => ({ d: o.d ?? .8, draw(g, t) {
  const xs = o.xs, y = o.y ?? 760; xs.forEach((x, i) => { const at = o.at[i], u = at === null || at === undefined ? 0 : clamp((t - at) / .6);
    g.save(); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y + 4, 52, 10, 0, 0, TAU); g.fill(); pfFillRect(g, x - 24, y - 150, 48, 150, '#ece0c4'); g.fillStyle = '#2a1c14'; g.fillRect(x - 2, y - 164, 4, 15); g.restore();
    if (u > 0) { g.save(); g.globalCompositeOperation = 'lighter'; PT.glow(g, x, y - 190, 330 * u, '#ffc870', .38 * u, .9); g.restore(); PT.flameShape(g, x, y - 162, 1.35 * EASE.back(u), t, i * 2, { glow: 1.6, a: u }); }
    const lb = (o.labels || [])[i]; if (lb) { const lu = at === null || at === undefined ? 0 : clamp((t - at - .3) / .7); if (lu > 0) { g.save(); g.globalAlpha *= lu; TXT(g, lb[0], x, y + 70, 40, '#ffe6a8', { glow: 12, stroke: 5 }); if (lb[1]) TXT(g, lb[1], x, y + 118, 32, '#f4e6c0', { glow: 8, stroke: 4 }); g.restore(); } } }); } });

/* ---------- small dots filling in: weeks passing ---------- */
PT.weekDots = (o) => ({ d: o.d ?? .8, draw(g, t) {
  const n = o.n ?? 9, x0 = (o.x ?? 960) - (n - 1) * 70, y = o.y ?? 180; for (let i = 0; i < n; i++) { const k = clamp((t - (o.t0 ?? 0) - i * (o.per ?? .45)) / .4), x = x0 + i * 140; g.fillStyle = 'rgba(240,226,190,.2)'; g.beginPath(); g.arc(x, y, 30, 0, TAU); g.fill(); if (k > 0) { g.save(); g.globalCompositeOperation = 'lighter'; PT.glow(g, x, y, 80 * k, '#ffd070', .5); g.restore(); g.fillStyle = '#ffe090'; g.beginPath(); g.arc(x, y, 30 * EASE.back(k), 0, TAU); g.fill(); } TXT(g, NUMD(i + 1), x, y + 70, 30, '#f4e6c0', { glow: 4, stroke: 3 }); }
  if (o.label) TXT(g, o.label, o.x ?? 960, y - 70, 44, '#ffe6a8', { glow: 12, stroke: 5 }); } });
