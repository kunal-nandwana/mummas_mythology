/* =====================================================================
   engine3/body.js: the character body, v2 (Dec 2026).
   Tapered muscled arms with cylinder shading, hands with fingers (open / gripping),
   anatomical torso (trapezius, pecs, abs, ribs), refined face (lips, nose, eye sockets, brows),
   neck, jewellery, draped cloth, hair line. Used by drawCharacter() in rig.js.
   ===================================================================== */
const LIGHT = [.62, -.78];   /* light comes from the upper right */

/* ------------------------------ arms ------------------------------ */
function armW(seg, u, w) {
  if (seg === 0) return w * (u < .35 ? lerp(1.0, 1.15, smooth(0, .35, u)) : lerp(1.15, .8, smooth(.35, 1, u)));
  return w * (u < .28 ? lerp(.84, .96, smooth(0, .28, u)) : lerp(.96, .55, smooth(.28, 1, u)));
}
function armSegs(P0, P1, P2, w) {
  return [[P0, P1, 0], [P1, P2, 1]].map(([a, b, s]) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], Ln = Math.hypot(dx, dy) || 1, nx = -dy / Ln, ny = dx / Ln, Lp = [], Rp = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8, cx = a[0] + dx * u, cy = a[1] + dy * u, ww = armW(s, u, w) / 2; Lp.push([cx + nx * ww, cy + ny * ww]); Rp.push([cx - nx * ww, cy - ny * ww]); }
    return { Lp, Rp, a, b, nx, ny, mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], w: armW(s, .5, w) };
  });
}
function segPath(g, Lp, Rp, i0 = 0, i1 = 8) { g.beginPath(); for (let i = i0; i <= i1; i++) i === i0 ? g.moveTo(Lp[i][0], Lp[i][1]) : g.lineTo(Lp[i][0], Lp[i][1]); for (let i = i1; i >= i0; i--) g.lineTo(Rp[i][0], Rp[i][1]); g.closePath(); }

function drawHand(g, S, k, t, grip, seed) {
  const sk = S.skin, edge = rgba(S.rim, S.toon ? .95 : .5), ts = -k, flex = Math.sin(t * 1.6 + seed) * .07;
  g.lineCap = 'round'; g.lineJoin = 'round';
  const finger = (x0, y0, ang, len, w, curl) => {
    const a1 = ang + flex, a2 = ang + flex * 2 + curl, x1 = x0 + Math.sin(a1) * len * .56, y1 = y0 + Math.cos(a1) * len * .56, x2 = x1 + Math.sin(a2) * len * .46, y2 = y1 + Math.cos(a2) * len * .46;
    g.strokeStyle = edge; g.lineWidth = w + 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.strokeStyle = sk.b; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    g.strokeStyle = rgba(sk.l, .35); g.lineWidth = w * .3; g.beginPath(); g.moveTo(x0 + 1, y0); g.lineTo(x1 + 1, y1); g.stroke();
  };
  if (grip) {
    g.beginPath(); g.roundRect(-15, -11, 30, 27, 9); g.fillStyle = sk.b; g.fill(); g.strokeStyle = edge; g.lineWidth = 2; g.stroke();
    for (let i = 0; i < 4; i++) { const x = -11.5 + i * 7.7, y = 14 + (i === 1 || i === 2 ? 1.5 : 0); g.beginPath(); g.ellipse(x, y, 5.6, 6.8, 0, 0, TAU); g.fillStyle = sk.b; g.fill(); g.strokeStyle = edge; g.lineWidth = 1.6; g.stroke(); g.strokeStyle = rgba(sk.d, .7); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 3.5, y - 1); g.lineTo(x + 3.5, y - 1); g.stroke(); }
    g.beginPath(); g.ellipse(ts * 12, -3, 7, 11, ts * .45, 0, TAU); g.fillStyle = sk.b; g.fill(); g.strokeStyle = edge; g.lineWidth = 1.8; g.stroke();
    g.fillStyle = rgba(sk.l, .3); g.beginPath(); g.ellipse(-ts * 3, -4, 6, 5, 0, 0, TAU); g.fill();
  } else {
    [[-9.5, 2, -.3, 25, 8, .15], [-3.2, 4, -.1, 30, 8.4, .12], [3.4, 4, .08, 29, 8.2, .12], [9.6, 2, .26, 23, 7.4, .2]].forEach(([x, y, a, l, w, c]) => finger(x, y + 18, a * -ts * -1, l, w, c * 1));
    g.beginPath(); g.roundRect(-13.5, -6, 27, 34, 11); g.fillStyle = sk.b; g.fill(); g.strokeStyle = edge; g.lineWidth = 1.8; g.stroke();
    g.strokeStyle = rgba(sk.d, .45); g.lineWidth = 1.4; g.beginPath(); g.moveTo(-8, 10); g.quadraticCurveTo(0, 15, 9, 8); g.stroke();
    finger(ts * 10, 8, ts * .75, 24, 9, ts * .2);
  }
}

function drawArm(g, S, st, sh, k, a, b, prop, o) {
  const L1 = (S.arm && S.arm.u) || 118, L2 = (S.arm && S.arm.f) || 108, w1 = (S.arm && S.arm.w) || 34;
  const A = a * Math.PI / 180, A2 = (a + b) * Math.PI / 180, skin = S.skin, rimc = rgba(S.rim, S.toon ? .95 : .55);
  const ex = sh[0] + k * Math.sin(A) * L1, ey = sh[1] + Math.cos(A) * L1, wx = ex + k * Math.sin(A2) * L2, wy = ey + Math.cos(A2) * L2;
  /* deltoid cap */
  { const r = w1 * .68, rg = g.createRadialGradient(sh[0] + 5, sh[1] - 3, 2, sh[0], sh[1], r); rg.addColorStop(0, skin.l); rg.addColorStop(.6, skin.b); rg.addColorStop(1, skin.d); g.beginPath(); g.arc(sh[0], sh[1] + 3, r, 0, TAU); g.fillStyle = S.sleeveFull ? S.sleeve : rg; g.fill(); }
  const segs = armSegs(sh, [ex, ey], [wx, wy], w1);
  segs.forEach(sg => {
    let nx = sg.nx, ny = sg.ny; if (nx * LIGHT[0] + ny * LIGHT[1] < 0) { nx = -nx; ny = -ny; }
    const hw = sg.w / 2, gr = g.createLinearGradient(sg.mid[0] - nx * hw, sg.mid[1] - ny * hw, sg.mid[0] + nx * hw, sg.mid[1] + ny * hw);
    gr.addColorStop(0, skin.d); gr.addColorStop(.42, skin.b); gr.addColorStop(.8, skin.l); gr.addColorStop(1, skin.b);
    segPath(g, sg.Lp, sg.Rp); g.fillStyle = gr; g.fill();
  });
  g.beginPath(); g.arc(ex, ey, w1 * .38, 0, TAU); g.fillStyle = skin.b; g.fill();
  /* muscle accents: biceps highlight + forearm ridge */
  segs.forEach((sg, si) => { let nx = sg.nx, ny = sg.ny; if (nx * LIGHT[0] + ny * LIGHT[1] < 0) { nx = -nx; ny = -ny; }
    const i0 = si ? 2 : 1, i1 = si ? 6 : 5; g.strokeStyle = rgba(skin.l, si ? .26 : .34); g.lineWidth = w1 * (si ? .12 : .18); g.lineCap = 'round'; g.beginPath(); for (let i = i0; i <= i1; i++) { const p = [(sg.Lp[i][0] + sg.Rp[i][0]) / 2 + nx * w1 * .15, (sg.Lp[i][1] + sg.Rp[i][1]) / 2 + ny * w1 * .15]; i === i0 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]); } g.stroke(); });
  /* sleeve / vambrace */
  if (S.sleeve) { segPath(g, segs[0].Lp, segs[0].Rp, 0, 4); g.fillStyle = S.sleeve; g.fill(); }
  if (S.sleeveFull) { segPath(g, segs[0].Lp, segs[0].Rp, 0, 8); g.fillStyle = S.sleeve; g.fill(); segPath(g, segs[1].Lp, segs[1].Rp, 0, 6); g.fillStyle = S.sleeve; g.fill(); const sg1 = segs[1]; g.strokeStyle = rgba(shade(S.sleeve, -.5), .8); g.lineWidth = 3; g.beginPath(); g.moveTo(sg1.Lp[6][0], sg1.Lp[6][1]); g.lineTo(sg1.Rp[6][0], sg1.Rp[6][1]); g.stroke(); g.strokeStyle = rgba(shade(S.sleeve, -.3), .35); g.lineWidth = 2.4; g.beginPath(); g.moveTo(segs[0].Lp[8][0], segs[0].Lp[8][1]); g.lineTo(segs[0].Rp[8][0], segs[0].Rp[8][1]); g.stroke(); }
  if (S.vambrace) { const sg = segs[1]; segPath(g, sg.Lp, sg.Rp, 1, 6); const vg = g.createLinearGradient(sg.mid[0] - 20, sg.mid[1], sg.mid[0] + 20, sg.mid[1]); vg.addColorStop(0, shade(S.vambrace, -.3)); vg.addColorStop(.6, S.vambrace); vg.addColorStop(1, shade(S.vambrace, .25)); g.fillStyle = vg; g.fill(); g.strokeStyle = rgba(S.gold, .85); g.lineWidth = 2.2; g.stroke(); }
  /* outline */
  g.strokeStyle = rimc; g.lineWidth = S.toon ? 3 : 2.1; g.lineJoin = 'round';
  for (const side of ['Lp', 'Rp']) { g.beginPath(); segs.forEach((sg, si) => sg[side].forEach((p, i) => (si === 0 && i === 0) ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]))); g.stroke(); }
  /* armlet: gold band with gem */
  if (S.armlet !== false && !S.toon) { const sg = segs[0], c = S.armlet || S.gold, i0 = 2, i1 = 3; g.beginPath(); g.moveTo(sg.Lp[i0][0], sg.Lp[i0][1]); g.lineTo(sg.Lp[i1][0], sg.Lp[i1][1]); g.lineTo(sg.Rp[i1][0], sg.Rp[i1][1]); g.lineTo(sg.Rp[i0][0], sg.Rp[i0][1]); g.closePath(); const bg = g.createLinearGradient(sg.Lp[i0][0], sg.Lp[i0][1], sg.Rp[i0][0], sg.Rp[i0][1]); bg.addColorStop(0, shade(c, -.35)); bg.addColorStop(.55, c); bg.addColorStop(1, shade(c, .3)); g.fillStyle = bg; g.fill(); g.strokeStyle = 'rgba(255,245,210,.8)'; g.lineWidth = 1.6; g.stroke();
    const cx = (sg.Lp[i0][0] + sg.Rp[i1][0]) / 2, cy = (sg.Lp[i0][1] + sg.Rp[i1][1]) / 2; g.beginPath(); g.arc(cx, cy, 4.2, 0, TAU); g.fillStyle = S.gem || '#b32c22'; g.fill(); g.strokeStyle = 'rgba(255,245,210,.9)'; g.lineWidth = 1.2; g.stroke(); }
  /* bracelets */
  if (!S.toon) { const sg = segs[1]; for (const [i0, i1] of [[6, 6.7], [7, 7.5]]) { const f = i => { const a0 = Math.floor(i), fr = i - a0, a1 = Math.min(8, a0 + 1); return [[lerp(sg.Lp[a0][0], sg.Lp[a1][0], fr), lerp(sg.Lp[a0][1], sg.Lp[a1][1], fr)], [lerp(sg.Rp[a0][0], sg.Rp[a1][0], fr), lerp(sg.Rp[a0][1], sg.Rp[a1][1], fr)]]; }; const p = f(i0), q = f(i1); g.beginPath(); g.moveTo(...p[0]); g.lineTo(...q[0]); g.lineTo(...q[1]); g.lineTo(...p[1]); g.closePath(); g.fillStyle = S.gold; g.fill(); g.strokeStyle = 'rgba(255,245,210,.8)'; g.lineWidth = 1.3; g.stroke(); } }
  /* prop then hand */
  const grip = !!(prop && PROPS[prop] && prop !== 'none' && prop !== 'bee' && prop !== 'diya');
  if (prop && PROPS[prop]) { g.save(); g.translate(wx, wy); g.rotate(Math.PI - k * (a + b) * Math.PI / 180); g.rotate(((o && o.propRot) || 0) * k * Math.PI / 180); PROPS[prop](g, S, st.t); g.restore(); }
  g.save(); g.translate(wx, wy); g.rotate(-k * (a + b) * Math.PI / 180); drawHand(g, S, k, st.t, grip, k * 3 + a * .01); g.restore();
  return [wx, wy];
}

/* ------------------------------ torso ------------------------------ */
function torsoPath(g, S, L, b) {
  const sw = S.sw, ww = S.waist, f = S.female, nk = f ? 19 : 24, q = f ? .74 : .84;
  g.beginPath(); g.moveTo(-ww - 4, -298);
  g.bezierCurveTo(-ww - 2, -330, -ww - 10, -362, -sw * q + L * .3, -420 + b); g.bezierCurveTo(-sw * .94 + L * .6, -448 + b, -sw * 1.02 + L, -470 + b, -sw + L, -492 + b);
  g.bezierCurveTo(-sw * .8 + L, -508 + b, -sw * .42 + L, -514 + b, -nk + L, -526 + b); g.lineTo(nk + L, -526 + b);
  g.bezierCurveTo(sw * .42 + L, -514 + b, sw * .8 + L, -508 + b, sw + L, -492 + b); g.bezierCurveTo(sw * 1.02 + L, -470 + b, sw * .94 + L * .6, -448 + b, sw * q + L * .3, -420 + b);
  g.bezierCurveTo(ww + 10, -362, ww + 2, -330, ww + 4, -298); g.closePath();
}
function strand(g, x0, y0, x1, y1, dip, n, r, col, edge) {
  const cx = (x0 + x1) / 2, cy = Math.max(y0, y1) + dip; g.strokeStyle = edge || S_GOLD; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
  for (let i = 0; i <= n; i++) { const t = i / n, x = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * cx + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * cy + t * t * y1; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = col; g.fill(); g.strokeStyle = 'rgba(255,245,210,.7)'; g.lineWidth = .9; g.stroke(); }
}
let S_GOLD = '#d9b65c';
function drawTorso(g, S, st, P, b) {
  S_GOLD = S.gold; const L = P.lean, sk = S.skin, sw = S.sw, ww = S.waist, f = S.female, br = 1 + Math.sin(st.t * 1.9 + (S.seed || 0)) * .008;
  g.save(); g.translate(L * .4, -330); g.scale(1, br); g.translate(-L * .4, 330);
  torsoPath(g, S, L, b); g.fillStyle = hgrad(g, -sw, sw, sk.d, sk.b, sk.l); g.fill();
  g.save(); torsoPath(g, S, L, b); g.clip();
  /* ambient occlusion: armpits, flanks, under the chin */
  for (const k of [-1, 1]) { const rg = g.createRadialGradient(k * sw * .98 + L, -452 + b, 2, k * sw * .98 + L, -452 + b, 62); rg.addColorStop(0, 'rgba(0,0,0,.42)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(k * sw - 70, -520, 140, 140); }
  const fl = g.createLinearGradient(-sw, 0, sw, 0); fl.addColorStop(0, 'rgba(0,0,0,.34)'); fl.addColorStop(.18, 'rgba(0,0,0,0)'); fl.addColorStop(.85, 'rgba(255,240,210,0)'); fl.addColorStop(1, 'rgba(255,240,210,.14)'); g.fillStyle = fl; g.fillRect(-sw - 10, -530, sw * 2 + 20, 240);
  const bare = !S.top;
  if (bare && !f && S.soft) { /* ordinary / older men: soft chest, no gym abs */
    const lc = rgba(shade(sk.d, -.5), .3);
    g.strokeStyle = lc; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(L, -488 + b); g.quadraticCurveTo(L * .9, -450 + b, L * .8, -392 + b); g.stroke();
    for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * sw * .34 + L * .85, -438 + b, sw * .3, 26, k * -.1, .2 * Math.PI, .8 * Math.PI); g.stroke(); const pg = g.createRadialGradient(k * sw * .3 + L, -452 + b, 4, k * sw * .3 + L, -452 + b, sw * .4); pg.addColorStop(0, rgba(sk.l, .22)); pg.addColorStop(1, rgba(sk.l, 0)); g.fillStyle = pg; g.fillRect(k * sw * .3 + L - sw * .4, -500 + b, sw * .8, 100); }
    const bg = g.createRadialGradient(L * .6, -350, 6, L * .6, -350, 78); bg.addColorStop(0, rgba(sk.l, .14)); bg.addColorStop(1, rgba(sk.l, 0)); g.fillStyle = bg; g.fillRect(-90, -420, 180, 130);
    g.strokeStyle = rgba(shade(sk.d, -.4), .22); g.lineWidth = 1.6; g.beginPath(); g.moveTo(-22 + L * .6, -330); g.quadraticCurveTo(L * .6, -318, 22 + L * .6, -330); g.stroke();
    g.beginPath(); g.ellipse(L * .6, -336, 3, 4.5, 0, 0, TAU); g.fillStyle = rgba(shade(sk.d, -.5), .5); g.fill();
  } else if (bare && !f) {
    const lc = rgba(shade(sk.d, -.5), .55);
    for (const k of [-1, 1]) { const cx = k * sw * .36 + L * .85, cy = -452 + b; g.save(); g.translate(cx, cy); g.rotate(k * -.12); const pg = g.createRadialGradient(k * 6, -10, 3, 0, 0, sw * .38); pg.addColorStop(0, rgba(sk.l, .38)); pg.addColorStop(1, rgba(sk.l, 0)); g.fillStyle = pg; g.beginPath(); g.ellipse(0, 0, sw * .36, 36, 0, 0, TAU); g.fill(); g.strokeStyle = lc; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, 0, sw * .36, 36, 0, .15 * Math.PI, .85 * Math.PI); g.stroke(); g.restore(); }
    g.strokeStyle = rgba(shade(sk.d, -.5), .4); g.lineWidth = 2; g.beginPath(); g.moveTo(L, -486 + b); g.quadraticCurveTo(L * .9, -460 + b, L * .8, -420 + b); g.stroke();
    g.strokeStyle = rgba(shade(sk.d, -.4), .34); g.lineWidth = 1.8; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 22 + L, -516 + b); g.quadraticCurveTo(k * sw * .52 + L, -504 + b, k * sw * .8 + L, -494 + b); g.stroke(); }
    g.lineWidth = 2; for (let r = 0; r < 3; r++) { const y = -402 + r * 29; for (const k of [-1, 1]) { g.beginPath(); g.roundRect(k > 0 ? 3 + L * .6 : -25 + L * .6, y + b * .4, 22, 24, 7); g.fillStyle = rgba(sk.l, .1); g.fill(); g.strokeStyle = rgba(shade(sk.d, -.4), .3); g.stroke(); } }
    g.strokeStyle = rgba(shade(sk.d, -.4), .3); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(k * (sw * .62) + L * .5, -430 + i * 20 + b * .5); g.quadraticCurveTo(k * (sw * .5) + L * .4, -424 + i * 20 + b * .5, k * (sw * .38) + L * .4, -434 + i * 20 + b * .5); g.stroke(); }
    g.beginPath(); g.ellipse(L * .6, -326, 3, 4.5, 0, 0, TAU); g.fillStyle = rgba(shade(sk.d, -.5), .6); g.fill();
  }
  if (f && bare === false && S.top.neckline !== false) { /* bare midriff of a woman: waist shading + navel */ g.beginPath(); g.ellipse(L * .6, -330, 3, 4.5, 0, 0, TAU); g.fillStyle = rgba(shade(sk.d, -.5), .55); g.fill(); }
  if (S.top) {
    const T = S.top, len = T.len ?? (f ? -402 : -340), top0 = -496 + b;
    g.beginPath(); if (f) { g.moveTo(-ww - 8, len); g.bezierCurveTo(-sw * .9 + L, len - 14, -sw + L, -440 + b, -sw + L, -492 + b); g.lineTo(sw + L, -492 + b); g.bezierCurveTo(sw + L, -440 + b, sw * .9 + L, len - 14, ww + 8, len); g.quadraticCurveTo(0, len + 12, -ww - 8, len); }
    else { g.moveTo(-ww - 6, len); g.bezierCurveTo(-sw * .8 + L, len - 30, -sw * 1.02 + L, -440 + b, -sw + L, -496 + b); g.lineTo(sw + L, -496 + b); g.bezierCurveTo(sw * 1.02 + L, -440 + b, sw * .8 + L, len - 30, ww + 6, len); g.closePath(); }
    g.closePath(); const tg = g.createLinearGradient(-sw, 0, sw, 0); tg.addColorStop(0, shade(T.color, -.4)); tg.addColorStop(.5, T.color); tg.addColorStop(1, shade(T.color, .2)); g.fillStyle = tg; g.fill(); g.strokeStyle = S.toon ? 'rgba(20,12,8,.9)' : (T.trim || S.gold); g.lineWidth = S.toon ? 3.2 : 3.4; g.stroke();
    if (T.plate) {
      const gc = rgba(T.trim || S.gold, .8); g.strokeStyle = gc; g.lineWidth = 2.6; g.beginPath(); g.moveTo(L, -490 + b); g.lineTo(L * .8, len); g.stroke();
      for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-sw * .78 + L, -472 + i * 38 + b * (1 - i * .3)); g.quadraticCurveTo(L, -444 + i * 38 + b * .5, sw * .78 + L, -472 + i * 38 + b * (1 - i * .3)); g.stroke(); }
      g.strokeStyle = rgba(T.trim || S.gold, .32); g.lineWidth = 1.6; for (let r = 0; r < 4; r++) for (let c = -4; c <= 4; c++) { if (c === 0) continue; g.beginPath(); g.arc(c * 15 + L * .8, -400 + r * 16 + b * .3, 7.5, .1 * Math.PI, .9 * Math.PI); g.stroke(); }
      for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * sw * .46 + L, -452 + b, sw * .3, 22, k * -.2, 0, TAU); g.strokeStyle = rgba(T.trim || S.gold, .55); g.lineWidth = 2; g.stroke(); const pg = g.createRadialGradient(k * sw * .46 + L + 8, -460 + b, 2, k * sw * .46 + L, -452 + b, 40); pg.addColorStop(0, 'rgba(255,255,255,.16)'); pg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = pg; g.fill(); }
      if (T.gem) { g.beginPath(); g.moveTo(L, -450 + b); g.lineTo(L + 14, -436 + b); g.lineTo(L, -420 + b); g.lineTo(L - 14, -436 + b); g.closePath(); g.fillStyle = T.gem; g.fill(); g.strokeStyle = S.gold; g.lineWidth = 2.4; g.stroke(); g.beginPath(); g.arc(L - 3, -440 + b, 3, 0, TAU); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill(); }
    }
    if (f) { g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 2; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * sw * .32 + L, -442 + b, sw * .3, 26, 0, .1 * Math.PI, .9 * Math.PI); g.stroke(); } g.fillStyle = rgba(shade(T.color, .3), .22); for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * sw * .34 + L + 6, -452 + b, sw * .2, 14, -.3, 0, TAU); g.fill(); } }
    if (T.neckline) { g.fillStyle = hgrad(g, -26, 26, sk.d, sk.b, sk.l); g.beginPath(); g.moveTo(-26 + L, -496 + b); g.quadraticCurveTo(-12 + L, -448 + b, L, -440 + b); g.quadraticCurveTo(12 + L, -448 + b, 26 + L, -496 + b); g.closePath(); g.fill(); g.strokeStyle = T.trim || S.gold; g.lineWidth = 2.6; g.stroke(); }
  }
  g.restore();
  g.save(); torsoPath(g, S, L, b); g.strokeStyle = rgba(S.rim, .5); g.lineWidth = 2.4; g.stroke(); g.restore();
  g.restore();
  /* jewellery */
  if (S.necklace !== false) {
    const gcol = S.beads || '#f3e6b4';
    strand(g, -27 + L, -520 + b, 27 + L, -520 + b, 22, 12, 2.6, S.gold);
    strand(g, -30 + L, -516 + b, 30 + L, -516 + b, 56, 15, 3.2, gcol);
    strand(g, -32 + L, -512 + b, 32 + L, -512 + b, 98, 18, 3.6, S.gold);
    const py = -420 + b; g.beginPath(); g.moveTo(L, py - 14); g.lineTo(L + 11, py); g.lineTo(L, py + 18); g.lineTo(L - 11, py); g.closePath(); g.fillStyle = S.pendant || '#cf3a30'; g.fill(); g.strokeStyle = S.gold; g.lineWidth = 2.4; g.stroke(); g.beginPath(); g.arc(L - 3, py - 3, 2.6, 0, TAU); g.fillStyle = 'rgba(255,255,255,.6)'; g.fill();
  }
  /* draped cloth over one shoulder (angavastra / pallu) */
  if (S.drape) {
    const D = S.drape, side = D.side || -1, sx = side * sw * .72 + L, top = -502 + b, w0 = D.w || 38, sy1 = Math.sin(st.t * 1.4 + (S.seed || 0)) * 7, sy2 = Math.sin(st.t * 1.1 + 1.3) * 11, hem = D.hem || -200;
    g.save(); g.beginPath(); g.moveTo(sx - w0 / 2, top); g.bezierCurveTo(sx - w0 / 2 - 8 + sy1 * .3, -430, sx - w0 / 2 - 16 + sy1 * .6, -330, sx - w0 / 2 - 10 + sy1, hem); g.quadraticCurveTo(sx + sy2 * .6, hem + 24, sx + w0 / 2 - 2 + sy2, hem - 6); g.bezierCurveTo(sx + w0 / 2 + 8 + sy1 * .6, -330, sx + w0 / 2 + 6, -430, sx + w0 / 2, top); g.closePath();
    const dg = g.createLinearGradient(sx - w0, 0, sx + w0, 0); dg.addColorStop(0, shade(D.color, -.4)); dg.addColorStop(.5, D.color); dg.addColorStop(1, shade(D.color, .22)); g.fillStyle = dg; g.globalAlpha = D.alpha ?? 1; g.fill(); g.globalAlpha = 1; g.strokeStyle = D.trim || S.gold; g.lineWidth = 2.6; g.stroke(); g.clip();
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(sx + i * 9, top + 20); g.quadraticCurveTo(sx + i * 12 + sy1 * .6, -330, sx + i * 14 + sy1, hem); g.stroke(); }
    g.strokeStyle = rgba(D.trim || S.gold, .7); g.lineWidth = 3; g.beginPath(); g.moveTo(sx - w0 / 2 - 10 + sy1, hem - 8); g.quadraticCurveTo(sx + sy2 * .5, hem + 16, sx + w0 / 2 - 2 + sy2, hem - 12); g.stroke(); g.restore();
  }
  if (S.sash) { g.strokeStyle = S.sash; g.lineWidth = S.sashW || 17; g.lineCap = 'butt'; g.beginPath(); g.moveTo(-sw * .74 + L, -494 + b); g.lineTo(sw * .5, -332); g.stroke(); g.strokeStyle = rgba(S.gold, .65); g.lineWidth = 2; g.beginPath(); g.moveTo(-sw * .74 + L + 8, -494 + b); g.lineTo(sw * .5 + 8, -332); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-sw * .74 + L - 7, -494 + b); g.lineTo(sw * .5 - 7, -332); g.stroke(); }
  if (S.strap) { g.strokeStyle = S.strap; g.lineWidth = 6; g.beginPath(); g.moveTo(sw * .72 + L, -490 + b); g.lineTo(-sw * .46, -334); g.stroke(); }
}

/* ------------------------------ face ------------------------------ */
function drawEye(g, S, k, st, P) {
  const H = S.head, fx = P.hdx * 5, ex = k * 17 + fx, ey = -8, lid = clamp(P.lid + st.blink, -1, 1);
  g.save(); g.translate(ex, ey);
  /* socket shade */
  g.beginPath(); g.ellipse(0, -2, 17, 11, 0, 0, TAU); g.fillStyle = 'rgba(0,0,0,.13)'; g.fill();
  const open = Math.max(0, 1 - Math.max(0, lid)); const top = -10 - (lid < 0 ? -lid * 3 : 0);
  g.beginPath(); g.moveTo(-12, 1.5); g.quadraticCurveTo(0, top * open + 1.5 * (1 - open), 12, 1.5); g.quadraticCurveTo(0, 7.5, -12, 1.5); g.closePath();
  g.fillStyle = H.eyeWhite || '#e8e4d8'; g.fill(); g.save(); g.clip();
  const ix = clamp(P.ex, -1, 1) * 4 + fx * .3 + Math.sin(st.t * .6 + k) * .6, iy = clamp(P.ey, -1, 1) * 2 + 0, ir = 5.3, ic = H.iris || '#1d1a17';
  const ig = g.createRadialGradient(ix - 1, iy - 1.5, .5, ix, iy, ir); ig.addColorStop(0, shade(ic, .35)); ig.addColorStop(.6, ic); ig.addColorStop(1, shade(ic, -.6)); g.beginPath(); g.arc(ix, iy, ir, 0, TAU); g.fillStyle = ig; g.fill();
  g.beginPath(); g.arc(ix, iy, 2.4, 0, TAU); g.fillStyle = '#050505'; g.fill(); g.beginPath(); g.arc(ix + 1.8, iy - 2, 1.5, 0, TAU); g.fillStyle = 'rgba(255,255,255,.92)'; g.fill(); g.beginPath(); g.arc(ix - 1.6, iy + 1.8, .8, 0, TAU); g.fillStyle = 'rgba(255,255,255,.5)'; g.fill();
  if (lid > 0) { g.fillStyle = S.skin.b; g.fillRect(-14, -16, 28, 16 * lid + 4 + lid * 8); }
  const sg = g.createLinearGradient(0, -12, 0, 2); sg.addColorStop(0, 'rgba(0,0,0,.4)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.fillRect(-14, -12, 28, 14);
  g.restore();
  g.strokeStyle = H.lash || '#16120f'; g.lineWidth = H.lashW || (S.female ? 3 : 2.6); g.lineCap = 'round'; g.beginPath(); g.moveTo(-13, 2); g.quadraticCurveTo(0, top * open - 1 + lid * 6, 13, 2); g.stroke();
  g.strokeStyle = rgba(shade(S.skin.d, -.4), .55); g.lineWidth = 1.5; g.beginPath(); g.moveTo(-11, -1 + (top + 10) * .25 - 5); g.quadraticCurveTo(0, top * open - 6, 11, -2 - 5 + 0); g.stroke();
  g.strokeStyle = rgba(shade(S.skin.d, -.3), .35); g.lineWidth = 1.2; g.beginPath(); g.moveTo(-10, 4.5); g.quadraticCurveTo(0, 9, 10, 4.5); g.stroke();
  if (S.female) { g.strokeStyle = H.lash || '#16120f'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(k * 10, 1); g.quadraticCurveTo(k * 15, -2, k * 17, -6); g.stroke(); }
  g.restore();
  if (H.glow) { const gr = g.createRadialGradient(ex, ey, 1, ex, ey, 26); gr.addColorStop(0, rgba(H.glow, .6)); gr.addColorStop(1, rgba(H.glow, 0)); g.fillStyle = gr; g.fillRect(ex - 28, ey - 28, 56, 56); }
}
function drawBrow(g, S, k, P) {
  const H = S.head, fx = P.hdx * 5, b = clamp(P.brow, -1, 1), bw = H.browW || (S.female ? 3.2 : 5);
  const ix = k * 5 + fx, ox = k * 30 + fx, iy = -21 - b * 5.5 + (b < 0 ? 3 : 0), oy = -22.5 + b * 4.5, my = Math.min(iy, oy) - 4 - (b > 0 ? b * 2 : 0) + (b < 0 ? -b * 1 : 0), mx = k * 17 + fx;
  g.strokeStyle = H.brow || '#15110e'; g.lineCap = 'round';
  let px = ix, py = iy + (b < 0 ? -b * 3 : 0); for (let i = 1; i <= 8; i++) { const t = i / 8, x = (1 - t) * (1 - t) * ix + 2 * t * (1 - t) * mx + t * t * ox, y = (1 - t) * (1 - t) * (iy + (b < 0 ? -b * 3 : 0)) + 2 * t * (1 - t) * my + t * t * oy; g.lineWidth = lerp(bw * 1.05, bw * .4, t); g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); px = x; py = y; }
}
/* ------------------------------ vanara (Hanuman) face, Dec 2026 ------------------------------ */
/* fur ruff around the face: a jagged ring of darker fur, drawn behind ears and face */
function drawVanaraMane(g, S, st, P) {
  const H = S.head, sk = S.skin, fx = P.hdx * 4, col = H.mane || shade(sk.d, -.15), n = 22, sw = Math.sin(st.t * 1.6 + (S.seed || 0)) * 1.4;
  g.beginPath();
  for (let i = 0; i <= n * 2; i++) {
    const a = i / (n * 2) * TAU + Math.PI / 2, big = i % 2 === 0, low = Math.sin(a - Math.PI / 2) > 0 ? 1 : 0; /* lower half hangs longer, like cheek fur */
    const rx = (big ? 66 : 54) + low * (big ? 8 : 4), ry = (big ? 78 : 64) + low * (big ? 14 : 6), x = fx * .5 + Math.cos(a) * rx + (big ? sw * Math.cos(a) : 0), y = -2 + Math.sin(a) * ry;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.closePath();
  const gr = g.createRadialGradient(0, -4, 20, 0, -4, 80); gr.addColorStop(0, shade(col, .08)); gr.addColorStop(1, shade(col, -.3)); g.fillStyle = gr; g.fill();
  g.strokeStyle = rgba(S.rim, .45); g.lineWidth = 2; g.lineJoin = 'round'; g.stroke();
}
function drawVanaraFace(g, S, st, P, o) {
  const H = S.head, fx = P.hdx * 5, sk = S.skin, muz = H.muzzle || mixc(sk.l, '#e4c08e', .45);
  facePath(g, S); g.fillStyle = hgrad(g, -44, 44, sk.d, sk.b, sk.l); g.fill();
  g.save(); facePath(g, S); g.clip();
  const sg = g.createLinearGradient(-44, 0, 44, 0); sg.addColorStop(0, 'rgba(0,0,0,.28)'); sg.addColorStop(.45, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(255,255,255,.08)'); g.fillStyle = sg; g.fillRect(-46, -70, 92, 140);
  const tg = g.createLinearGradient(0, -66, 0, -30); tg.addColorStop(0, 'rgba(0,0,0,.42)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = tg; g.fillRect(-46, -66, 92, 40);
  /* brow ridge: a darker heavy band over the eyes */
  g.fillStyle = rgba(shade(sk.d, -.35), .34); g.beginPath(); g.moveTo(-42, -26); g.quadraticCurveTo(fx, -38, 42, -26); g.lineTo(42, -14); g.quadraticCurveTo(fx, -22, -42, -14); g.closePath(); g.fill();
  /* pale muzzle */
  const mg = g.createRadialGradient(fx * .6 - 6, 14, 4, fx * .6, 22, 40); mg.addColorStop(0, shade(muz, .12)); mg.addColorStop(.7, muz); mg.addColorStop(1, shade(muz, -.22));
  g.beginPath(); g.moveTo(-30, 2); g.bezierCurveTo(-34, -6, -14, -10, fx * .6, -6); g.bezierCurveTo(14, -10, 34, -6, 30, 2); g.bezierCurveTo(40, 30, 28, 58, fx * .6, 62); g.bezierCurveTo(-28, 58, -40, 30, -30, 2); g.closePath(); g.fillStyle = mg; g.fill();
  g.strokeStyle = rgba(shade(sk.d, -.4), .38); g.lineWidth = 1.8; g.stroke();
  /* cheek fold lines */
  g.strokeStyle = rgba(shade(sk.d, -.4), .3); g.lineWidth = 1.6; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 12 + fx, 20); g.quadraticCurveTo(k * 24 + fx, 30, k * 20 + fx, 46); g.stroke(); }
  g.restore();
  g.strokeStyle = rgba(S.rim, .4); g.lineWidth = 2; facePath(g, S); g.stroke();
  drawEye(g, S, -1, st, P); drawEye(g, S, 1, st, P);
  /* heavy brows */
  drawBrow(g, S, -1, P); drawBrow(g, S, 1, P);
  /* flat nose with two curled nostrils */
  g.strokeStyle = rgba(shade(sk.d, -.55), .85); g.lineWidth = 2.6; g.lineCap = 'round';
  for (const k of [-1, 1]) { g.beginPath(); g.moveTo(fx + k * 3, 14); g.quadraticCurveTo(fx + k * 11, 12, fx + k * 10, 20); g.quadraticCurveTo(fx + k * 7, 25, fx + k * 4, 21); g.stroke(); }
  /* mouth: a long gentle line, opens while talking */
  const sm = clamp(P.smile, -1, 1), op = clamp(P.open + (st.talk ? .34 * Math.abs(Math.sin(st.t * 12.5)) + .06 : 0), 0, 1.2), my = 44, ye = my - sm * 3, cy = my + sm * 6.5;
  g.strokeStyle = rgba(shade(sk.d, -.6), .5); g.lineWidth = 1.6; g.beginPath(); g.moveTo(fx, 24); g.lineTo(fx, 34); g.stroke();
  if (op > .12) { g.fillStyle = '#2a0f0c'; g.beginPath(); g.ellipse(fx, my + 3, 13 + op * 3, 2.6 + op * 9, 0, 0, TAU); g.fill(); g.fillStyle = '#efe6d2'; if (op > .3) g.fillRect(fx - 10, my + 3 - op * 8, 20, 3); g.strokeStyle = rgba(shade(sk.d, -.55), .9); g.lineWidth = 2.4; g.beginPath(); g.ellipse(fx, my + 3, 13 + op * 3, 2.6 + op * 9, 0, 0, TAU); g.stroke(); }
  else { g.strokeStyle = rgba(shade(sk.d, -.65), .95); g.lineWidth = 2.6; g.beginPath(); g.moveTo(fx - 17, ye); g.quadraticCurveTo(fx, cy, fx + 17, ye); g.stroke(); g.lineWidth = 1.6; g.strokeStyle = rgba(shade(muz, .2), .5); g.beginPath(); g.moveTo(fx - 14, ye + 3); g.quadraticCurveTo(fx, cy + 4, fx + 14, ye + 3); g.stroke(); }
  /* vaishnava tilak: white U with a red line */
  if (H.tilak) { g.fillStyle = '#efe8d4'; g.beginPath(); g.moveTo(fx - 9, -62); g.lineTo(fx - 4, -34); g.lineTo(fx, -42); g.lineTo(fx + 4, -34); g.lineTo(fx + 9, -62); g.lineTo(fx + 5.5, -62); g.lineTo(fx, -47); g.lineTo(fx - 5.5, -62); g.closePath(); g.fill(); g.fillStyle = '#b3201e'; g.beginPath(); g.roundRect(fx - 1.8, -60, 3.6, 21, 1.8); g.fill(); }
}
/* ------------------------------ toon face (Dec 2026): big readable eyes, thick brows, dark outline, flat colour ------------------------------ */
function toonEye(g, S, k, st, P, fx) {
  const H = S.head, cx = k * 22 + fx, cy = -3, wide = P.lid < 0 ? -P.lid : 0, rx = 12.5 + wide * 1.5, ry = 14.5 + wide * 4, cover = clamp(.1 + Math.max(0, P.lid) * .62 + st.blink - wide * .2, 0, 1.1);
  g.save(); g.translate(cx, cy);
  g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fillStyle = H.eyeWhite || '#fbf8f0'; g.fill(); g.save(); g.clip();
  const gx = clamp(P.ex, -1, 1) * 4.5 + fx * .5, gy = clamp(P.ey, -1, 1) * 3.2 + Math.sin(st.t * .6 + k) * .5, pr = 8.6 - wide * 2.6;
  g.beginPath(); g.arc(gx, gy, pr, 0, TAU); g.fillStyle = H.iris || '#2a1a10'; g.fill(); g.beginPath(); g.arc(gx, gy, pr * .52, 0, TAU); g.fillStyle = '#0a0606'; g.fill();
  g.beginPath(); g.arc(gx - 2.4, gy - 2.8, 2.6, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(gx + 2.8, gy + 2.6, 1.2, 0, TAU); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill();
  if (cover > .02) { g.fillStyle = S.skin.b; g.fillRect(-rx - 2, -ry - 2, rx * 2 + 4, ry * 2 * Math.min(1, cover) + 2); }
  g.restore();
  g.strokeStyle = '#1c120c'; g.lineWidth = 2.6; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.stroke();
  const ly = -ry + ry * 2 * Math.min(1, cover); g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); if (cover > .04) { g.moveTo(-rx - 1, ly + 2); g.quadraticCurveTo(0, ly - 3, rx + 1, ly + 2); } else g.ellipse(0, 0, rx + .6, ry, 0, Math.PI * 1.06, Math.PI * 1.94); g.stroke();
  if (P.lid > .25) { g.strokeStyle = rgba(shade(S.skin.d, -.2), .55 * P.lid); g.lineWidth = 3; g.beginPath(); g.arc(0, ry + 6, rx * .8, .15 * Math.PI, .85 * Math.PI); g.stroke(); }
  g.restore();
}
function toonBrow(g, S, k, P, fx) {
  const H = S.head, b = clamp(P.brow, -1, 1), lift = P.lid < 0 ? -P.lid * 7 : 0, ix = k * 8 + fx, ox = k * 36 + fx, iy = -29 - b * 9 - lift, oy = -31 + b * 6 - lift, my = Math.min(iy, oy) - 4;
  g.strokeStyle = H.brow || H.hairCol || '#18110c'; g.lineCap = 'round'; g.lineWidth = H.browW ? H.browW + 2 : 7.5; g.beginPath(); g.moveTo(ix, iy); g.quadraticCurveTo(k * 22 + fx, my, ox, oy); g.stroke();
}
function toonHair(g, S, P, fx) {
  const H = S.head, st = H.toonHair; if (!st || st === 'none') return; const hc = H.hairCol || H.crop || '#1b140f';
  g.beginPath();
  if (st === 'quiff') { g.moveTo(-43, -14); g.bezierCurveTo(-54, -62, -24, -94, 12, -92); g.bezierCurveTo(42, -92, 56, -64, 44, -14); g.lineTo(38, -22); g.bezierCurveTo(36, -42, 22, -54, 4, -52); g.bezierCurveTo(-12, -52, -28, -44, -37, -22); g.closePath(); }
  else if (st === 'fringe') { g.moveTo(-44, -6); g.bezierCurveTo(-56, -62, -22, -90, 14, -88); g.bezierCurveTo(46, -86, 58, -52, 44, -6); g.bezierCurveTo(40, -26, 32, -42, 20, -48); g.bezierCurveTo(8, -30, -14, -36, -30, -30); g.bezierCurveTo(-36, -24, -41, -14, -44, -6); g.closePath(); }
  else { g.moveTo(-42, -16); g.bezierCurveTo(-52, -64, -22, -82, 6, -82); g.bezierCurveTo(36, -82, 53, -62, 43, -16); g.lineTo(38, -22); g.bezierCurveTo(34, -40, 18, -50, 0, -48); g.bezierCurveTo(-18, -50, -34, -40, -38, -22); g.closePath(); }
  g.fillStyle = hc; g.fill(); g.strokeStyle = '#140c08'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-28, -64); g.quadraticCurveTo(-6, -82, 22, -76); g.stroke();
}
function drawToonFace(g, S, st, P, o) {
  const H = S.head, fx = P.hdx * 5, sk = S.skin, ol = '#1c120c';
  facePath(g, S); g.fillStyle = sk.b; g.fill();
  g.save(); facePath(g, S); g.clip();
  g.fillStyle = rgba(sk.d, .38); g.beginPath(); g.ellipse(-46, 6, 24, 90, 0, 0, TAU); g.fill();
  const jg = g.createLinearGradient(0, 30, 0, 68); jg.addColorStop(0, 'rgba(0,0,0,0)'); jg.addColorStop(1, rgba(sk.d, .45)); g.fillStyle = jg; g.fillRect(-46, 30, 92, 40);
  g.fillStyle = rgba('#ff6a5a', .16 + Math.max(0, P.smile) * .12); for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 28 + fx, 18, 11, 7, 0, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(fx * .5, -58, 44, 14, 0, 0, TAU); g.fill();
  g.restore();
  g.strokeStyle = ol; g.lineWidth = 3.2; g.lineJoin = 'round'; facePath(g, S); g.stroke();
  toonEye(g, S, -1, st, P, fx); toonEye(g, S, 1, st, P, fx);
  if (H.glasses) { g.strokeStyle = H.glasses === true ? '#2a2018' : H.glasses; g.lineWidth = 3.4; for (const k of [-1, 1]) { g.beginPath(); g.roundRect(k * 22 + fx - 19, -22, 38, 36, 13); g.stroke(); g.fillStyle = 'rgba(180,220,255,.12)'; g.fill(); } g.beginPath(); g.moveTo(fx - 3, -8); g.lineTo(fx + 3, -8); g.stroke(); g.lineWidth = 2.6; g.beginPath(); g.moveTo(fx - 39, -8); g.lineTo(-43, -12); g.moveTo(fx + 39, -8); g.lineTo(43, -12); g.stroke(); }
  toonBrow(g, S, -1, P, fx); toonBrow(g, S, 1, P, fx);
  g.strokeStyle = rgba(shade(sk.d, -.5), .9); g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx + 1, 6); g.quadraticCurveTo(fx + 9, 14, fx, 19); g.stroke(); g.beginPath(); g.moveTo(fx - 7, 20); g.quadraticCurveTo(fx - 1, 23, fx + 5, 20); g.stroke();
  const sm = clamp(P.smile, -1, 1), op = clamp(P.open + (st.talk ? .4 * Math.abs(Math.sin(st.t * 12.5)) + .1 : 0), 0, 1.2), my = 40;
  if (H.moustache) { g.strokeStyle = H.hairCol || '#15110e'; g.lineWidth = H.moustache === 'big' ? 11 : 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx - 26, my - 3 - sm * 2); g.quadraticCurveTo(fx - 11, my - 14, fx, my - 9); g.quadraticCurveTo(fx + 11, my - 14, fx + 26, my - 3 - sm * 2); g.stroke(); }
  if (op > .12) { const w = 11 + op * 4, h = 4 + op * 13; g.beginPath(); g.ellipse(fx, my + 3, w, h, 0, 0, TAU); g.fillStyle = '#2a0c0c'; g.fill(); g.save(); g.clip(); g.fillStyle = '#e8605a'; g.beginPath(); g.ellipse(fx, my + 3 + h * .8, w * .8, h * .55, 0, 0, TAU); g.fill(); if (op > .3) { g.fillStyle = '#fbf8f0'; g.fillRect(fx - w, my + 3 - h, w * 2, 5); } g.restore(); g.strokeStyle = ol; g.lineWidth = 3; g.beginPath(); g.ellipse(fx, my + 3, w, h, 0, 0, TAU); g.stroke(); }
  else { g.strokeStyle = ol; g.lineWidth = 3.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx - 15, my - sm * 3 - 1); g.quadraticCurveTo(fx, my + sm * 13 + 2, fx + 15, my - sm * 3 - 1); g.stroke(); if (sm > .4) { g.fillStyle = '#fbf8f0'; g.beginPath(); g.moveTo(fx - 11, my - sm * 1.5 + 1); g.quadraticCurveTo(fx, my + sm * 10 + 2, fx + 11, my - sm * 1.5 + 1); g.quadraticCurveTo(fx, my + sm * 4, fx - 11, my - sm * 1.5 + 1); g.fill(); } }
  if (H.tilak === 'tri') { g.strokeStyle = '#eee8d6'; g.lineWidth = 3; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(fx - 16, -50 + i * 6); g.lineTo(fx + 16, -50 + i * 6); g.stroke(); } }
  if (S.female) { g.fillStyle = H.bindi || '#b3202a'; g.beginPath(); g.arc(fx, -46, 4.6, 0, TAU); g.fill(); }
  if (H.stubble) { g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.moveTo(-34, 16); g.quadraticCurveTo(0, 88, 34, 16); g.quadraticCurveTo(0, 44, -34, 16); g.fill(); }
  toonHair(g, S, P, fx);
}
function drawFace(g, S, st, P, o) {
  const H = S.head, fx = P.hdx * 5, sk = S.skin;
  if (H.toon) return drawToonFace(g, S, st, P, o);
  if (H.vanara) return drawVanaraFace(g, S, st, P, o);
  facePath(g, S); g.fillStyle = hgrad(g, -42, 42, sk.d, sk.b, sk.l); g.fill();
  g.save(); facePath(g, S); g.clip();
  const sg = g.createLinearGradient(-42, 0, 42, 0); sg.addColorStop(0, 'rgba(0,0,0,.3)'); sg.addColorStop(.42, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(255,255,255,.1)'); g.fillStyle = sg; g.fillRect(-44, -70, 88, 140);
  const tg = g.createLinearGradient(0, -66, 0, -36); tg.addColorStop(0, 'rgba(0,0,0,.38)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = tg; g.fillRect(-44, -66, 88, 32);
  const jg = g.createLinearGradient(0, 20, 0, 66); jg.addColorStop(0, 'rgba(0,0,0,0)'); jg.addColorStop(1, 'rgba(0,0,0,.34)'); g.fillStyle = jg; g.fillRect(-44, 20, 88, 48);
  g.fillStyle = rgba(sk.l, .26); for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 23 + fx, 12, 11, 8, k * .3, 0, TAU); g.fill(); }
  g.fillStyle = rgba(sk.l, .2); g.beginPath(); g.ellipse(fx * .5, -48, 21, 7, 0, 0, TAU); g.fill();
  g.strokeStyle = rgba(shade(sk.d, -.4), .3); g.lineWidth = 1.6; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 8 + fx, 22); g.quadraticCurveTo(k * 17 + fx, 26, k * 22 + fx, 18); g.stroke(); }
  if (H.warpaint) { g.fillStyle = H.warpaint; g.globalAlpha = .55; g.fillRect(-44, -4, 88, 5); g.globalAlpha = 1; }
  g.restore();
  g.strokeStyle = rgba(S.rim, .4); g.lineWidth = 2; facePath(g, S); g.stroke();
  drawEye(g, S, -1, st, P); drawEye(g, S, 1, st, P); drawBrow(g, S, -1, P); drawBrow(g, S, 1, P);
  /* nose: shaded side plane, highlight ridge, nostrils */
  g.fillStyle = rgba(shade(sk.d, -.45), .22); g.beginPath(); g.moveTo(fx - 3, -14); g.quadraticCurveTo(fx - 9, 4, fx - 11, 15); g.quadraticCurveTo(fx - 4, 21, fx + 1, 19); g.quadraticCurveTo(fx - 3, 4, fx - 1, -14); g.closePath(); g.fill();
  g.strokeStyle = rgba(sk.l, .5); g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx + 2, -12); g.quadraticCurveTo(fx + 4, 2, fx + 3.5, 12); g.stroke();
  g.strokeStyle = rgba(shade(sk.d, -.5), .8); g.lineWidth = 2.2; g.beginPath(); g.moveTo(fx - 8, 16); g.quadraticCurveTo(fx - 1, 21, fx + 8, 16); g.stroke();
  g.fillStyle = 'rgba(20,10,8,.55)'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(fx + k * 5, 18.5, 2.8, 1.7, k * .3, 0, TAU); g.fill(); }
  /* mouth with lips */
  const sm = clamp(P.smile, -1, 1), op = clamp(P.open + (st.talk ? .38 * Math.abs(Math.sin(st.t * 12.5)) + .1 : 0), 0, 1.2), my = 37, ye = my - sm * 3.6, cy = my + sm * 5.8, lipC = S.female ? (H.lip || '#8a2e38') : mixc(sk.b, '#5a2a2a', .42), Lx = fx - 11.5, Rx = fx + 11.5;
  if (H.moustache) { g.strokeStyle = H.hairCol || '#15110e'; g.lineWidth = H.moustache === 'big' ? 9.5 : 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx - 25, my - 3 + sm * -2); g.quadraticCurveTo(fx - 11, my - 12, fx, my - 8); g.quadraticCurveTo(fx + 11, my - 12, fx + 25, my - 3 + sm * -2); g.stroke(); }
  if (op > .12) { g.fillStyle = '#1a0d0b'; g.beginPath(); g.ellipse(fx, my + 3, 9.5 + op * 3, 2.5 + op * 9, 0, 0, TAU); g.fill(); g.fillStyle = '#e9e1d2'; if (op > .3) g.fillRect(fx - 7, my + 3 - op * 8, 14, 3); g.strokeStyle = lipC; g.lineWidth = 3; g.beginPath(); g.ellipse(fx, my + 3, 9.5 + op * 3, 2.5 + op * 9, 0, 0, TAU); g.stroke(); }
  else {
    g.beginPath(); g.moveTo(Lx, ye); g.quadraticCurveTo(fx - 4, ye - 5, fx, ye - 4); g.quadraticCurveTo(fx + 4, ye - 5, Rx, ye); g.quadraticCurveTo(fx, cy, Lx, ye); g.fillStyle = shade(lipC, -.15); g.fill();
    g.beginPath(); g.moveTo(Lx, ye); g.quadraticCurveTo(fx, cy, Rx, ye); g.quadraticCurveTo(fx + 1, cy + (S.female ? 10 : 7), Lx, ye); g.fillStyle = lipC; g.fill();
    g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(fx + 1, (ye + cy) / 2 + 4.2, 4.5, 1.5, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(25,8,8,.8)'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(Lx - 1, ye); g.quadraticCurveTo(fx, cy, Rx + 1, ye); g.stroke();
  }
  if (H.tusks) { g.fillStyle = '#e8e0cc'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(fx + k * 12, my + 6); g.lineTo(fx + k * 16, my - 15); g.lineTo(fx + k * 7, my + 4); g.closePath(); g.fill(); } }
  if (H.tilak === 'U') { g.fillStyle = '#e9e4d2'; g.beginPath(); g.moveTo(fx - 7, -44); g.lineTo(fx - 3, -27); g.lineTo(fx, -35); g.lineTo(fx + 3, -27); g.lineTo(fx + 7, -44); g.lineTo(fx + 4, -44); g.lineTo(fx, -35); g.lineTo(fx - 4, -44); g.closePath(); g.fill(); }
  if (H.tilak === 'line') { g.fillStyle = H.tilakCol || '#c8201e'; g.beginPath(); g.roundRect(fx - 2.8, -62, 5.6, 26, 2.8); g.fill(); g.fillStyle = 'rgba(255,210,200,.4)'; g.fillRect(fx - 1.2, -60, 1.4, 20); }
  if (H.tilak === 'dot') { g.fillStyle = H.tilakCol || '#b3202a'; g.beginPath(); g.arc(fx, -41, 5, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,200,190,.55)'; g.beginPath(); g.arc(fx - 1.5, -42.5, 1.6, 0, TAU); g.fill(); }
  if (H.tilak === 'tri') { g.strokeStyle = '#ddd7c5'; g.lineWidth = 2.8; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(fx - 17, -43 + i * 6); g.lineTo(fx + 17, -43 + i * 6); g.stroke(); } }
  if (H.tilak === 'eye') { g.fillStyle = '#b11d1d'; g.beginPath(); g.ellipse(fx, -39, 5, 7.5, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,200,180,.6)'; g.beginPath(); g.arc(fx - 1, -41, 1.6, 0, TAU); g.fill(); }
  if (S.female) { g.fillStyle = H.bindi || '#b3202a'; g.beginPath(); g.arc(fx, -37, 4.4, 0, TAU); g.fill(); }
  if (H.stubble) { g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(-34, 14); g.quadraticCurveTo(0, 90, 34, 14); g.quadraticCurveTo(0, 40, -34, 14); g.fill(); }
  /* short cropped hair for ordinary men (head.crop = colour) */
  if (H.crop && !S.female) { g.fillStyle = H.crop; g.beginPath(); g.moveTo(-41, -28); g.bezierCurveTo(-44, -60, -20, -69, fx * .5, -69); g.bezierCurveTo(20, -69, 44, -60, 41, -28); g.bezierCurveTo(38, -40, 32, -50, 22, -55); g.bezierCurveTo(10, -50, -10, -50, -22, -55); g.bezierCurveTo(-32, -50, -38, -40, -41, -28); g.closePath(); g.fill(); g.strokeStyle = rgba(S.rim, .22); g.lineWidth = 1.4; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-26, -58); g.quadraticCurveTo(-6, -66, 14, -62); g.stroke(); }
  /* hair line + parting for women */
  if (S.hair && S.female) { const hc = S.hair.color; g.fillStyle = hc; g.beginPath(); g.moveTo(-40, -30); g.bezierCurveTo(-42, -58, -20, -67, fx * .5, -67); g.bezierCurveTo(20, -67, 42, -58, 40, -30); g.bezierCurveTo(36, -42, 22, -53, 8 + fx, -55); g.quadraticCurveTo(fx, -49, -8 + fx, -55); g.bezierCurveTo(-22, -53, -36, -42, -40, -30); g.closePath(); g.fill(); g.strokeStyle = rgba(S.rim, .25); g.lineWidth = 1.4; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-30, -48); g.quadraticCurveTo(-10, -60, 8, -58); g.stroke(); }
}
function drawHead(g, S, st, P, o) {
  g.save(); g.translate(o.x, o.y); g.rotate(((o.rot || 0) + Math.sin(st.t * .9 + (S.seed || 0)) * 1.1) * Math.PI / 180); g.scale(o.s || 1, o.s || 1);
  if (S.head.glowAura) { const gr = g.createRadialGradient(0, 0, 20, 0, 0, 130); gr.addColorStop(0, rgba(S.head.glowAura, .22)); gr.addColorStop(1, rgba(S.head.glowAura, 0)); g.fillStyle = gr; g.fillRect(-140, -140, 280, 280); }
  if (S.halo) { const r = S.halo.r || 120, c = S.halo.color || '#fff4cf', gr = g.createRadialGradient(0, -10, r * .55, 0, -10, r * 1.35); gr.addColorStop(0, rgba(c, .5)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, -10, r * 1.35, 0, TAU); g.fill(); g.strokeStyle = rgba(c, .6); g.lineWidth = 3; g.beginPath(); g.arc(0, -10, r, 0, TAU); g.stroke(); g.strokeStyle = rgba(c, .25); g.lineWidth = 1.4; g.beginPath(); g.arc(0, -10, r * .88, 0, TAU); g.stroke(); }
  /* neck */
  const nw = S.female ? 13 : 17, sk = S.skin; g.beginPath(); g.moveTo(-nw, 36); g.bezierCurveTo(-nw - 1, 62, -nw - 6, 74, -nw - 20, 100); g.lineTo(nw + 20, 100); g.bezierCurveTo(nw + 6, 74, nw + 1, 62, nw, 36); g.closePath(); g.fillStyle = hgrad(g, -nw - 12, nw + 12, sk.d, sk.b, sk.l); g.fill();
  const ns = g.createLinearGradient(0, 38, 0, 84); ns.addColorStop(0, 'rgba(0,0,0,.5)'); ns.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ns; g.fill(); g.strokeStyle = rgba(S.rim, .3); g.lineWidth = 1.6; g.stroke();
  if (!S.female) { g.beginPath(); g.ellipse(2, 70, 3.4, 5, 0, 0, TAU); g.fillStyle = rgba(sk.l, .3); g.fill(); }
  /* ears + kundala earrings */
  if (S.head.vanara) drawVanaraMane(g, S, st, P);
  for (const k of [-1, 1]) {
    if (S.head.vanara) { /* big round vanara ears */
      g.beginPath(); g.ellipse(k * 52, -4, 15, 21, k * .18, 0, TAU); g.fillStyle = hgrad(g, k * 40, k * 66, sk.d, sk.b, sk.l); g.fill(); g.strokeStyle = rgba(S.rim, .4); g.lineWidth = 1.8; g.stroke();
      g.beginPath(); g.ellipse(k * 52, -3, 8, 13, k * .18, 0, TAU); g.fillStyle = mixc(sk.l, '#c88a60', .5); g.fill();
    } else {
    g.beginPath(); g.ellipse(k * 40, 2, 7, 14, k * .12, 0, TAU); g.fillStyle = hgrad(g, k * 33, k * 47, sk.d, sk.b, sk.l); g.fill(); g.strokeStyle = rgba(S.rim, .32); g.lineWidth = 1.5; g.stroke(); g.strokeStyle = rgba(shade(sk.d, -.4), .5); g.lineWidth = 1.4; g.beginPath(); g.ellipse(k * 40.5, 2, 3.2, 8, k * .12, -.5, 3.4); g.stroke(); }
    if (S.head.earring !== false) { const sw = Math.sin(st.t * 1.8 + k) * 2;
      if (S.head.vanara) { /* big gold hoop with a red bead */
        g.strokeStyle = S.gold; g.lineWidth = 5; g.beginPath(); g.arc(k * 56 + sw * .3, 40, 17, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(255,245,210,.7)'; g.lineWidth = 1.4; g.beginPath(); g.arc(k * 56 + sw * .3, 40, 19.5, .3, 2.2); g.stroke();
        g.beginPath(); g.arc(k * 56 + sw * .3, 58, 6.5, 0, TAU); g.fillStyle = S.pendant || '#9a2a24'; g.fill(); g.strokeStyle = S.gold; g.lineWidth = 2; g.stroke();
      } else { g.beginPath(); g.arc(k * 42, 18, 6, 0, TAU); g.fillStyle = S.gold; g.fill(); g.strokeStyle = S.gold; g.lineWidth = 3; g.beginPath(); g.arc(k * 42 + sw * .3, 30, 10, 0, TAU); g.stroke(); g.beginPath(); g.arc(k * 42 + sw, 44, 5.5, 0, TAU); g.fillStyle = S.pendant || '#c3392e'; g.fill(); g.strokeStyle = 'rgba(255,245,210,.85)'; g.lineWidth = 1.4; g.stroke(); } }
  }
  if (S.crown && S.crown.type === 'veil') drawVeilBack(g, S);
  /* neck drawn above, so the veil sits behind the face */
  drawFace(g, S, st, P, o); drawBeard(g, S, P); drawCrown(g, S, st);
  g.restore();
}
