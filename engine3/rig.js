/* =====================================================================
   engine3/rig.js: front-facing 2D character rig drawn straight to canvas.
   A character = a spec object (see cast.js). State = pose vector + time.
   Origin is the feet, +y is down, a standing hero is about 700 px tall at scale 1.
   Arm angles: 0 = hanging down, 90 = out sideways, 180 = straight up, >180 = crossing inward.
   ===================================================================== */
const POSE_DEF = { aL: 8, bL: 6, aR: 8, bR: 6, lean: 0, tilt: 0, hdx: 0, ex: 0, ey: 0, brow: 0, smile: .12, open: 0, lid: 0, bob: 0, fanA: 40, fanS: 24, fanB: 24, crouch: 0 };
const mkPose = o => Object.assign({}, POSE_DEF, o);
const POSES = {
  idle: mkPose({}),
  proud: mkPose({ aL: 20, bL: 10, aR: 20, bR: 10, smile: .1, brow: -.15, bob: -4, lean: 0 }),
  stern: mkPose({ aL: 14, bL: 8, aR: 14, bR: 8, smile: -.2, brow: -.5, bob: -3 }),
  namaste: mkPose({ aL: 26, bL: 168, aR: 26, bR: 168, tilt: 3, smile: .3, fanA: 60, fanS: 20, bob: 4, lean: 0 }),
  bow: mkPose({ aL: 26, bL: 168, aR: 26, bR: 168, tilt: 10, ey: .8, smile: .3, lean: 0, bob: 22, crouch: 10 }),
  bless: mkPose({ aR: 98, bR: 80, aL: 14, bL: 10, smile: .5, fanA: 70, fanS: 24, brow: .1 }),
  cunning: mkPose({ aL: 36, bL: 120, aR: 36, bR: 112, tilt: 5, smile: .55, brow: -.35, lid: .25, ex: .3, hdx: .2 }),
  scheme: mkPose({ aL: 30, bL: 128, aR: 14, bR: 20, tilt: -5, smile: .45, brow: -.5, lid: .3, ex: -.5 }),
  rage: mkPose({ aL: 118, bL: 44, aR: 118, bR: 44, smile: -.9, brow: -1, open: .9, bob: -8, fanA: 120, fanS: 20 }),
  roar: mkPose({ aL: 150, bL: 20, aR: 150, bR: 20, smile: -.5, brow: -1, open: 1, bob: -10, tilt: -4, fanA: 130, fanS: 18 }),
  point: mkPose({ aR: 112, bR: 6, aL: 10, bL: 8, smile: 0, brow: -.3, ex: .5 }),
  hold: mkPose({ aR: 60, bR: 126, aL: 12, bL: 8, smile: .1, brow: -.2 }),
  holdBoth: mkPose({ aR: 52, bR: 120, aL: 52, bL: 120, smile: 0, brow: -.3 }),
  guard: mkPose({ aR: 50, bR: 100, aL: 60, bL: 96, smile: -.3, brow: -.6, lean: -6 }),
  strike: mkPose({ aR: 168, bR: 14, aL: 20, bL: 10, smile: -.6, brow: -.9, open: .7, lean: 8, bob: -6 }),
  plead: mkPose({ aL: 46, bL: 84, aR: 46, bR: 84, smile: -.5, brow: .9, ey: -.2, tilt: -4 }),
  grief: mkPose({ aL: 4, bL: 4, aR: 4, bR: 4, tilt: 8, ey: .8, brow: .8, smile: -.7, bob: 8, lean: 0 }),
  cower: mkPose({ aL: 62, bL: 178, aR: 62, bR: 178, smile: -.6, brow: .9, lean: -12, tilt: -6, bob: 6, open: .3 }),
  stagger: mkPose({ aL: 88, bL: 20, aR: 40, bR: 40, smile: -.8, brow: .6, lean: -22, tilt: -10, open: .8, bob: 4, lid: .3 }),
  victory: mkPose({ aL: 150, bL: 12, aR: 150, bR: 12, smile: .6, brow: .1, bob: -6, fanA: 110, fanS: 24 }),
  calm: mkPose({ aL: 14, bL: 12, aR: 14, bR: 12, smile: .22, brow: .05 }),
  seat: mkPose({ aL: 30, bL: 90, aR: 30, bR: 90, smile: .25 }),
  divine: mkPose({ aL: 54, bL: 16, aR: 54, bR: 16, smile: .35, brow: .05, fanA: 54, fanS: 26, bob: -4 }),
  command: mkPose({ aL: 20, bL: 10, aR: 124, bR: 40, smile: -.1, brow: -.5, open: .35, fanA: 100, fanS: 24, bob: -4 }),
  unleash: mkPose({ aL: 128, bL: 34, aR: 128, bR: 34, smile: .2, brow: -.6, open: .4, fanA: 112, fanS: 22, bob: -8 }),
  shock: mkPose({ aL: 40, bL: 40, aR: 40, bR: 40, smile: -.3, brow: .9, open: .6, lid: -.6, lean: -10, bob: 2 }),
  smirk: mkPose({ aL: 22, bL: 10, aR: 22, bR: 10, smile: .6, brow: -.45, lid: .28, tilt: 4, hdx: .15, bob: -3 }),
};
function lerpPose(a, b, k) { const o = {}; for (const key in POSE_DEF) o[key] = lerp(a[key], b[key], k); return o; }
function poseAt(entry, t) {
  let cur = POSES[entry.pose || 'idle'] || POSES.idle;
  const acts = entry.acts || [];
  for (const [at, name, dur = .7] of acts) {
    const tgt = POSES[name] || POSES.idle;
    if (t < at) break;
    const k = clamp((t - at) / dur);
    if (k < 1) return lerpPose(cur, tgt, EASE.io(k));
    cur = tgt;
  }
  return cur;
}

/* ------------------------- small drawing helpers ------------------------- */
function path(g, pts, close) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (close) g.closePath(); }
function limb(g, x1, y1, x2, y2, w1, w2, fill, edge, hi) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  g.beginPath();
  g.moveTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2); g.lineTo(x2 + nx * w2 / 2, y2 + ny * w2 / 2);
  g.arc(x2, y2, w2 / 2, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI, false);
  g.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2);
  g.arc(x1, y1, w1 / 2, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) + Math.PI, false);
  g.closePath();
  g.fillStyle = fill; g.fill();
  if (hi) { g.save(); g.clip(); g.strokeStyle = hi; g.lineWidth = Math.max(w1, w2) * .28; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1 + nx * w1 * .26, y1 + ny * w1 * .26); g.lineTo(x2 + nx * w2 * .26, y2 + ny * w2 * .26); g.stroke(); g.restore(); }
  if (edge) { g.strokeStyle = edge; g.lineWidth = 2.2; g.stroke(); }
}
function band(g, x, y, ang, w, h, col, edge) {
  g.save(); g.translate(x, y); g.rotate(ang); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 4); g.fillStyle = col; g.fill();
  if (edge) { g.strokeStyle = edge; g.lineWidth = 1.5; g.stroke(); } g.restore();
}
function hgrad(g, x0, x1, c0, c1, c2) { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, c0); gr.addColorStop(.55, c1); gr.addColorStop(1, c2 || c1); return gr; }

/* ----------------------------- props (in hand) ----------------------------- */
/* origin = grip, -y = the way the forearm points */
const PROPS = {
  mace(g, S, t) { const dk = '#26221e', go = S.gold; g.strokeStyle = dk; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 70); g.lineTo(0, -210); g.stroke(); g.strokeStyle = go; g.lineWidth = 4; g.beginPath(); g.moveTo(-6, -30); g.lineTo(6, -30); g.moveTo(-6, 20); g.lineTo(6, 20); g.stroke();
    const gr = g.createRadialGradient(-12, -250, 6, 0, -245, 52); gr.addColorStop(0, '#8a8782'); gr.addColorStop(1, '#2c2a28'); g.fillStyle = gr;
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; g.save(); g.translate(0, -245); g.rotate(a); g.beginPath(); g.moveTo(-9, -40); g.lineTo(0, -66); g.lineTo(9, -40); g.closePath(); g.fillStyle = '#4b4743'; g.fill(); g.restore(); }
    g.beginPath(); g.arc(0, -245, 42, 0, TAU); g.fillStyle = gr; g.fill(); g.strokeStyle = rgba(S.gold, .9); g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(0, -245, 24, 0, TAU); g.stroke(); },
  trident(g, S, t) { const go = S.gold; g.strokeStyle = '#3a2f22'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 130); g.lineTo(0, -270); g.stroke(); g.strokeStyle = go; g.lineWidth = 7; g.beginPath(); g.moveTo(-34, -300); g.quadraticCurveTo(-36, -262, 0, -262); g.quadraticCurveTo(36, -262, 34, -300); g.stroke();
    g.fillStyle = go; [[-34, -300], [0, -340], [34, -300]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x - 7, y + 10); g.lineTo(x, y - 40); g.lineTo(x + 7, y + 10); g.closePath(); g.fill(); }); g.beginPath(); g.moveTo(-7, -262); g.lineTo(0, -345); g.lineTo(7, -262); g.fill();
    g.strokeStyle = '#d33'; g.lineWidth = 5; g.beginPath(); g.moveTo(-3, -240); g.quadraticCurveTo(-24, -220 + Math.sin(t * 3) * 6, -10, -190); g.stroke(); },
  vajra(g, S, t) { const go = S.gold; g.fillStyle = go; g.strokeStyle = '#fff6d0'; g.lineWidth = 2.2; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(0, k * 12); g.bezierCurveTo(26, k * 24, 30, k * 62, 8, k * 78); g.lineTo(0, k * 96); g.lineTo(-8, k * 78); g.bezierCurveTo(-30, k * 62, -26, k * 24, 0, k * 12); g.fill(); g.stroke(); }
    g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fillStyle = '#e9d9a0'; g.fill(); g.stroke(); },
  sword(g, S) { g.fillStyle = '#c9ccce'; g.beginPath(); g.moveTo(-7, 10); g.lineTo(-9, -190); g.lineTo(0, -230); g.lineTo(9, -190); g.lineTo(7, 10); g.closePath(); g.fill(); g.strokeStyle = '#fff'; g.globalAlpha = .6; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -220); g.stroke(); g.globalAlpha = 1; g.fillStyle = S.gold; g.fillRect(-26, 4, 52, 9); g.fillRect(-5, 12, 10, 40); },
  chakra(g, S, t) { const r = 50; g.save(); g.translate(0, -48); g.rotate(t * 5); g.strokeStyle = S.gold; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r * .6, 0, TAU); g.stroke(); for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * TAU); g.fillStyle = '#f4e3a1'; g.beginPath(); g.moveTo(-5, -r); g.lineTo(0, -r - 14); g.lineTo(5, -r); g.fill(); g.restore(); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(i / 12 * TAU) * r * .6, Math.sin(i / 12 * TAU) * r * .6); g.stroke(); } g.restore(); },
  conch(g, S) { g.fillStyle = '#efe9d8'; g.strokeStyle = S.gold; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-34, -6, -30, -62, 0, -78); g.bezierCurveTo(30, -62, 34, -6, 0, 6); g.fill(); g.stroke(); g.strokeStyle = '#c8bda0'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-18 + i * 4, -14 - i * 12); g.quadraticCurveTo(0, -22 - i * 12, 18 - i * 4, -14 - i * 12); g.stroke(); } },
  lotus(g, S, t) { g.strokeStyle = '#4a5a3c'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 30); g.lineTo(0, -40); g.stroke(); g.save(); g.translate(0, -50); for (let i = -2; i <= 2; i++) { g.save(); g.rotate(i * .38); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-18, -14, -14, -44, 0, -58); g.bezierCurveTo(14, -44, 18, -14, 0, 0); g.fillStyle = i === 0 ? '#f6e9ee' : '#e9cfd6'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.5; g.stroke(); g.restore(); } g.restore(); },
  shield(g, S) { g.beginPath(); g.arc(0, -10, 62, 0, TAU); g.fillStyle = '#4a3f2e'; g.fill(); g.strokeStyle = S.gold; g.lineWidth = 6; g.stroke(); g.beginPath(); g.arc(0, -10, 40, 0, TAU); g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(0, -10, 12, 0, TAU); g.fillStyle = S.gold; g.fill(); },
  bell(g, S) { g.fillStyle = S.gold; g.strokeStyle = '#fff3c4'; g.lineWidth = 2; g.beginPath(); g.moveTo(-30, 0); g.bezierCurveTo(-30, -24, -20, -44, 0, -46); g.bezierCurveTo(20, -44, 30, -24, 30, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 4, 6, 0, TAU); g.fill(); },
  bow(g, S) { g.strokeStyle = '#17130f'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -150); g.bezierCurveTo(-90, -80, -90, 80, 0, 150); g.stroke(); g.strokeStyle = S.gold; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -150); g.lineTo(0, 150); g.stroke(); },
  veda(g, S) { g.fillStyle = '#e7d9ab'; g.strokeStyle = '#6b5a35'; g.lineWidth = 2; g.beginPath(); g.roundRect(-40, -34, 80, 46, 4); g.fill(); g.stroke(); g.strokeStyle = '#7a6a3f'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-34, -26 + i * 8); g.lineTo(34, -26 + i * 8); g.stroke(); } g.fillStyle = S.gold; g.fillRect(-24, -36, 6, 50); g.fillRect(18, -36, 6, 50); },
  kamandalu(g, S) { g.fillStyle = '#9b7b4c'; g.strokeStyle = S.gold; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-14, -52); g.bezierCurveTo(-46, -34, -40, 8, 0, 10); g.bezierCurveTo(40, 8, 46, -34, 14, -52); g.closePath(); g.fill(); g.stroke(); g.fillRect(-8, -74, 16, 24); },
  mala(g, S, t) { g.strokeStyle = '#6a4a2a'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, -26, 28, 0, TAU); g.stroke(); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; g.beginPath(); g.arc(Math.cos(a) * 28, -26 + Math.sin(a) * 28, 5, 0, TAU); g.fillStyle = '#7a4a22'; g.fill(); } },
  bee(g, S, t) { g.save(); g.translate(0, -34); g.scale(.9, .9); drawBeeDorsal(g, t, { glow: 1, legs: 6, legLit: -1, wing: 1 }); g.restore(); },
  diya(g, S, t) { g.fillStyle = '#c28a38'; g.beginPath(); g.moveTo(-26, -6); g.quadraticCurveTo(0, 22, 26, -6); g.closePath(); g.fill(); g.fillStyle = '#ffe9a8'; g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(-10 + Math.sin(t * 9) * 2, -26, 0, -44); g.quadraticCurveTo(10, -26, 0, -8); g.fill(); },
  none() { },
};

/* --------------------------------- face --------------------------------- */
function facePath(g, S) {
  const jw = S.head.jaw || 22, fw = S.head.fw || 40;
  g.beginPath(); g.moveTo(-fw + 2, -30);
  g.bezierCurveTo(-fw, -56, -18, -66, 0, -66); g.bezierCurveTo(18, -66, fw, -56, fw - 2, -30);
  g.bezierCurveTo(fw - 2, 0, fw - 6, 26, jw, 46); g.bezierCurveTo(jw - 8, 58, 6, 64, 0, 64);
  g.bezierCurveTo(-6, 64, -(jw - 8), 58, -jw, 46); g.bezierCurveTo(-(fw - 6), 26, -(fw - 2), 0, -fw + 2, -30); g.closePath();
}
function drawEye(g, S, k, st, P) {
  const H = S.head, fx = P.hdx * 5, ex = k * 17 + fx, ey = -8;
  g.save(); g.translate(ex, ey);
  const lid = clamp(P.lid + st.blink, -1, 1);
  g.beginPath(); g.moveTo(-11, 1); g.quadraticCurveTo(0, -10 - (lid < 0 ? -lid * 3 : 0), 11, 1); g.quadraticCurveTo(0, 7, -11, 1); g.closePath();
  g.fillStyle = H.eyeWhite || '#e8e4d8'; g.fill(); g.save(); g.clip();
  const ix = clamp(P.ex, -1, 1) * 4 + fx * .3 + (H.look || 0) * 0, iy = clamp(P.ey, -1, 1) * 2;
  g.beginPath(); g.arc(ix, iy, 4.6, 0, TAU); g.fillStyle = H.iris || '#1d1a17'; g.fill(); g.beginPath(); g.arc(ix + 1.2, iy - 1.2, 1.2, 0, TAU); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill();
  if (lid > 0) { g.fillStyle = S.skin.b; g.fillRect(-14, -14, 28, 14 * lid + 2 + lid * 8); }
  g.restore();
  g.strokeStyle = H.lash || '#16120f'; g.lineWidth = H.lashW || 2.2; g.beginPath(); g.moveTo(-12, 1.5); g.quadraticCurveTo(0, -11 + lid * 8, 12, 1.5); g.stroke();
  if (S.female) { g.lineWidth = 2; g.beginPath(); g.moveTo(k * 10, .5); g.lineTo(k * 15, -3); g.stroke(); }
  g.restore();
  /* eye glow for glowing-eyed beings */
  if (H.glow) { const gr = g.createRadialGradient(ex, ey, 1, ex, ey, 22); gr.addColorStop(0, rgba(H.glow, .55)); gr.addColorStop(1, rgba(H.glow, 0)); g.fillStyle = gr; g.fillRect(ex - 24, ey - 24, 48, 48); }
}
function drawBrow(g, S, k, P) {
  const H = S.head, fx = P.hdx * 5, b = clamp(P.brow, -1, 1);
  const ix = k * 5 + fx, ox = k * 29 + fx, iy = -21 + b * -5.5 + (b < 0 ? 4 : 0) * 0, oy = -23 + b * 4;
  g.strokeStyle = H.brow || '#15110e'; g.lineWidth = H.browW || (S.female ? 3 : 4.6); g.lineCap = 'round';
  g.beginPath(); g.moveTo(ix, iy + (b < 0 ? -b * 4 : 0)); g.quadraticCurveTo(k * 17 + fx, Math.min(iy, oy) - 4 - (b > 0 ? b * 2 : 0), ox, oy - (b < 0 ? -b * 4 : 0) * 0); g.stroke();
}
function drawFace(g, S, st, P, o) {
  const H = S.head, fx = P.hdx * 5;
  facePath(g, S);
  g.fillStyle = hgrad(g, -42, 42, S.skin.d, S.skin.b, S.skin.l); g.fill();
  g.save(); facePath(g, S); g.clip();
  /* side shade */
  const sg = g.createLinearGradient(-42, 0, 42, 0); sg.addColorStop(0, 'rgba(0,0,0,.28)'); sg.addColorStop(.45, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(255,255,255,.1)'); g.fillStyle = sg; g.fillRect(-44, -70, 88, 140);
  /* cheek / brow shadow under crown */
  const tg = g.createLinearGradient(0, -66, 0, -38); tg.addColorStop(0, 'rgba(0,0,0,.35)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = tg; g.fillRect(-44, -66, 88, 30);
  if (H.warpaint) { g.fillStyle = H.warpaint; g.globalAlpha = .55; g.fillRect(-44, -4, 88, 5); g.globalAlpha = 1; }
  g.restore();
  g.strokeStyle = rgba(S.rim, .38); g.lineWidth = 2; facePath(g, S); g.stroke();
  drawEye(g, S, -1, st, P); drawEye(g, S, 1, st, P);
  drawBrow(g, S, -1, P); drawBrow(g, S, 1, P);
  /* nose */
  g.strokeStyle = rgba(shade(S.skin.d, -.45), .85); g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx - 1, -6); g.quadraticCurveTo(fx + 5, 8, fx + 3, 16); g.quadraticCurveTo(fx - 2, 20, fx - 7, 17); g.stroke();
  g.fillStyle = rgba(S.skin.l, .35); g.beginPath(); g.ellipse(fx + 3, 6, 2.5, 8, .1, 0, TAU); g.fill();
  /* mouth */
  const sm = clamp(P.smile, -1, 1), op = clamp(P.open + (st.talk ? .38 * Math.abs(Math.sin(st.t * 12.5)) + .1 : 0), 0, 1.2), my = 36;
  if (H.moustache) { g.strokeStyle = H.hairCol || '#15110e'; g.lineWidth = H.moustache === 'big' ? 9 : 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(fx - 24, my - 2 + sm * -2); g.quadraticCurveTo(fx - 10, my - 11, fx, my - 7); g.quadraticCurveTo(fx + 10, my - 11, fx + 24, my - 2 + sm * -2); g.stroke(); }
  if (op > .12) { g.fillStyle = '#1a0d0b'; g.beginPath(); g.ellipse(fx, my + 3, 9 + op * 3, 2 + op * 9, 0, 0, TAU); g.fill(); g.fillStyle = '#e9e1d2'; if (op > .3) g.fillRect(fx - 7, my + 3 - op * 8, 14, 3); }
  else { g.strokeStyle = S.female ? (H.lip || '#7a2b36') : rgba(shade(S.skin.d, -.55), .95); g.lineWidth = S.female ? 4 : 3; g.beginPath(); g.moveTo(fx - 10, my - sm * 4); g.quadraticCurveTo(fx, my + sm * 6 + 1, fx + 10, my - sm * 4); g.stroke(); }
  if (H.tusks) { g.fillStyle = '#e8e0cc'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(fx + k * 12, my + 6); g.lineTo(fx + k * 16, my - 14); g.lineTo(fx + k * 7, my + 4); g.closePath(); g.fill(); } }
  if (H.tilak === 'U') { g.fillStyle = '#e9e4d2'; g.beginPath(); g.moveTo(fx - 7, -42); g.lineTo(fx - 3, -26); g.lineTo(fx, -34); g.lineTo(fx + 3, -26); g.lineTo(fx + 7, -42); g.lineTo(fx + 4, -42); g.lineTo(fx, -34); g.lineTo(fx - 4, -42); g.closePath(); g.fill(); }
  if (H.tilak === 'tri') { g.strokeStyle = '#ddd7c5'; g.lineWidth = 2.6; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(fx - 17, -42 + i * 6); g.lineTo(fx + 17, -42 + i * 6); g.stroke(); } }
  if (H.tilak === 'eye') { g.fillStyle = '#b11d1d'; g.beginPath(); g.ellipse(fx, -38, 5, 7, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,200,180,.6)'; g.beginPath(); g.arc(fx - 1, -40, 1.6, 0, TAU); g.fill(); }
  if (S.female) { g.fillStyle = H.bindi || '#b3202a'; g.beginPath(); g.arc(fx, -36, 4.2, 0, TAU); g.fill(); }
  if (H.stubble) { g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(-34, 14); g.quadraticCurveTo(0, 90, 34, 14); g.quadraticCurveTo(0, 40, -34, 14); g.fill(); }
}
function drawBeard(g, S, P) {
  const H = S.head, fx = P.hdx * 5, st = H.beard; if (!st) return;
  const col = H.beardCol || H.hairCol || '#15110e';
  g.fillStyle = col; g.strokeStyle = rgba(S.rim, .35); g.lineWidth = 1.6; g.beginPath();
  if (st === 'full') { g.moveTo(-38, 4); g.bezierCurveTo(-42, 46, -22, 74, fx, 92); g.bezierCurveTo(22, 74, 42, 46, 38, 4); g.bezierCurveTo(30, 30, 18, 32, fx, 30); g.bezierCurveTo(-18, 32, -30, 30, -38, 4); }
  else if (st === 'long') { g.moveTo(-38, 2); g.bezierCurveTo(-46, 60, -30, 112, fx, 168); g.bezierCurveTo(30, 112, 46, 60, 38, 2); g.bezierCurveTo(30, 28, 16, 30, fx, 28); g.bezierCurveTo(-16, 30, -30, 28, -38, 2); }
  else if (st === 'goatee') { g.moveTo(-14, 40); g.bezierCurveTo(-18, 60, -6, 74, fx, 88); g.bezierCurveTo(6, 74, 18, 60, 14, 40); g.bezierCurveTo(6, 48, -6, 48, -14, 40); }
  g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = rgba(shade(col, col === '#15110e' ? .22 : -.18), .6); g.lineWidth = 1.6;
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(fx + i * 8, 40); g.quadraticCurveTo(fx + i * 9, 80, fx + i * 5, st === 'long' ? 150 : 82); g.stroke(); }
}
function drawCrown(g, S, st) {
  const C = S.crown; if (!C || C.type === 'none') return;
  const col = C.color || S.gold, dk = C.dark || '#17130f', rim = rgba(S.rim, .55);
  g.lineWidth = 2; g.strokeStyle = rim;
  if (C.type === 'cone') {
    g.fillStyle = C.flare || dk;
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 30, -54); g.bezierCurveTo(k * 62, -58, k * 74, -92, k * 62, -120); g.bezierCurveTo(k * 54, -96, k * 44, -86, k * 24, -86); g.closePath(); g.fill(); g.stroke(); }
    const H = C.h || 100; const tiers = C.tiers || 5;
    for (let i = 0; i < tiers; i++) { const y0 = -54 - i * H / tiers, y1 = -54 - (i + 1) * H / tiers, w0 = 40 - i * (30 / tiers), w1 = 40 - (i + 1) * (30 / tiers);
      g.beginPath(); g.moveTo(-w0, y0); g.lineTo(-w1, y1); g.lineTo(w1, y1); g.lineTo(w0, y0); g.closePath(); g.fillStyle = hgrad(g, -w0, w0, shade(col, -.35), col, shade(col, .25)); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(0, -54 - H); g.lineTo(0, -54 - H - 26); g.strokeStyle = col; g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(0, -54 - H - 28, 5, 0, TAU); g.fillStyle = '#fff3c8'; g.fill();
    g.fillStyle = C.band || dk; g.strokeStyle = rim; g.lineWidth = 2; g.beginPath(); g.roundRect(-42, -62, 84, 15, 3); g.fill(); g.stroke();
    g.fillStyle = '#f6efd5'; for (let i = -3; i <= 3; i++) { g.beginPath(); g.arc(i * 11.5, -54.5, 2.8, 0, TAU); g.fill(); }
  } else if (C.type === 'jata') {
    const bx = 0, by = -110;
    g.fillStyle = C.hair || '#17130f'; g.beginPath(); g.moveTo(-34, -52); g.bezierCurveTo(-40, -90, -28, -150, 0, -158); g.bezierCurveTo(28, -150, 40, -90, 34, -52); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 2; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 9, -56); g.lineTo(i * 6, -150); g.stroke(); }
    g.fillStyle = col; for (const y of [-72, -98, -124]) for (let i = -3; i <= 3; i++) { g.beginPath(); g.arc(i * 8.5, y - Math.abs(i) * .5, 2.8, 0, TAU); g.fill(); }
    g.fillStyle = col; g.fillRect(-36, -58, 72, 6);
  } else if (C.type === 'spike') {
    const n = C.n || 9, H = C.h || 120;
    for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) / ((n - 1) / 2), h = H - Math.abs(u) * 46, x = u * 40; g.beginPath(); g.moveTo(x - 7, -54); g.lineTo(x + u * 6, -54 - h); g.lineTo(x + 7, -54); g.closePath(); g.fillStyle = hgrad(g, x - 7, x + 7, shade(col, -.3), col, shade(col, .2)); g.fill(); g.stroke(); }
    g.fillStyle = C.band || col; g.beginPath(); g.roundRect(-44, -62, 88, 14, 3); g.fill(); g.stroke(); g.fillStyle = '#f6efd5'; for (let i = -3; i <= 3; i++) { g.beginPath(); g.arc(i * 11.5, -55, 2.6, 0, TAU); g.fill(); }
  } else if (C.type === 'horn') {
    const horn = (k, len, curl, th, rot) => { g.save(); g.scale(k, 1); g.rotate(rot || 0); g.beginPath(); g.moveTo(26, -58); g.bezierCurveTo(70, -64, 90 + curl, -104, 82 + curl * 1.5, -60 - len); g.bezierCurveTo(64 + curl * .4, -96, 54, -92, 24, -84 - th); g.closePath(); g.fillStyle = hgrad(g, 20, 100, '#cfc6b4', '#6e665a', '#2a2622'); g.fill(); g.strokeStyle = rim; g.stroke(); g.restore(); };
    horn(-1, 120, 18, 0); horn(1, 120, 18, 0); horn(-1, 52, -8, 14, -.1); horn(1, 52, -8, 14, .1);
    g.fillStyle = dk; g.beginPath(); g.moveTo(-18, -58); g.lineTo(0, -144); g.lineTo(18, -58); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = col; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -70); g.lineTo(0, -128); g.stroke();
    g.fillStyle = dk; g.strokeStyle = rim; g.lineWidth = 2; g.beginPath(); g.roundRect(-44, -64, 88, 18, 3); g.fill(); g.stroke(); g.fillStyle = col; g.fillRect(-44, -57, 88, 3); g.beginPath(); g.arc(0, -55, 6, 0, TAU); g.fillStyle = C.gem || '#c33'; g.fill();
  } else if (C.type === 'bun') {
    g.fillStyle = C.hair || '#15110e'; g.beginPath(); g.ellipse(0, -80, 24, 28, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = col; g.fillRect(-26, -62, 52, 6);
  } else if (C.type === 'bee') {
    /* Bhramari crown: tall gold band with two curled antennae ending in tiny bees */
    g.fillStyle = hgrad(g, -42, 42, shade(col, -.3), col, shade(col, .2)); g.beginPath(); g.moveTo(-40, -52); g.lineTo(-30, -92); g.lineTo(-14, -78); g.lineTo(0, -122); g.lineTo(14, -78); g.lineTo(30, -92); g.lineTo(40, -52); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = dk; for (let i = -2; i <= 2; i++) g.fillRect(i * 14 - 3, -58 - Math.abs(i) * -2, 6, 6);
    g.strokeStyle = col; g.lineWidth = 4; g.lineCap = 'round';
    for (const k of [-1, 1]) { const sw = Math.sin(st.t * 2.4 + k) * 4; g.beginPath(); g.moveTo(k * 8, -112); g.bezierCurveTo(k * 20, -150, k * 56 + sw, -166, k * 60 + sw, -138); g.stroke(); g.beginPath(); g.arc(k * 60 + sw, -134, 7, 0, TAU); g.fillStyle = '#ffe58a'; g.fill(); g.strokeStyle = dk; g.lineWidth = 2; g.stroke(); g.strokeStyle = col; g.lineWidth = 4; }
    g.fillStyle = dk; g.strokeStyle = rim; g.lineWidth = 2; g.beginPath(); g.roundRect(-42, -62, 84, 14, 3); g.fill(); g.stroke(); g.fillStyle = col; for (let i = -3; i <= 3; i++) { g.beginPath(); g.arc(i * 12, -55, 2.6, 0, TAU); g.fill(); }
  } else if (C.type === 'flame') {
    for (let i = -3; i <= 3; i++) { const h = 110 - Math.abs(i) * 18 + Math.sin(st.t * 7 + i * 2) * 8; g.beginPath(); g.moveTo(i * 12 - 9, -54); g.quadraticCurveTo(i * 12 - 4, -54 - h * .5, i * 12 + Math.sin(st.t * 5 + i) * 6, -54 - h); g.quadraticCurveTo(i * 12 + 6, -54 - h * .45, i * 12 + 9, -54); g.fillStyle = i % 2 ? '#f2a54a' : '#ffd77a'; g.fill(); }
    g.fillStyle = col; g.beginPath(); g.roundRect(-42, -62, 84, 14, 3); g.fill();
  }
}
function drawHair(g, S, st, P) {
  const Hh = S.hair; if (!Hh) return;
  const sw = Math.sin(st.t * 1.5 + 1) * 4;
  g.fillStyle = Hh.color; g.strokeStyle = rgba(S.rim, .3); g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(-42, -40); g.bezierCurveTo(-66, -10, -64 + sw, 70, -58 + sw, Hh.len || 150); g.quadraticCurveTo(0, (Hh.len || 150) + 22, 58 + sw, Hh.len || 150); g.bezierCurveTo(64 + sw, 70, 66, -10, 42, -40); g.closePath(); g.fill(); g.stroke();
}
function drawHead(g, S, st, P, o) {
  g.save(); g.translate(o.x, o.y); g.rotate((o.rot || 0) * Math.PI / 180); g.scale(o.s || 1, o.s || 1);
  if (S.head.glowAura) { const gr = g.createRadialGradient(0, 0, 20, 0, 0, 130); gr.addColorStop(0, rgba(S.head.glowAura, .22)); gr.addColorStop(1, rgba(S.head.glowAura, 0)); g.fillStyle = gr; g.fillRect(-140, -140, 280, 280); }
  if (S.halo) { const r = S.halo.r || 120; const gr = g.createRadialGradient(0, -10, r * .55, 0, -10, r * 1.35); gr.addColorStop(0, rgba(S.halo.color || '#fff4cf', .5)); gr.addColorStop(1, rgba(S.halo.color || '#fff4cf', 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, -10, r * 1.35, 0, TAU); g.fill(); g.strokeStyle = rgba(S.halo.color || '#fff4cf', .6); g.lineWidth = 3; g.beginPath(); g.arc(0, -10, r, 0, TAU); g.stroke(); }
  /* neck */
  g.fillStyle = hgrad(g, -16, 16, S.skin.d, S.skin.b, S.skin.l); g.fillRect(-15, 40, 30, 60);
  /* ears */
  for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 40, 2, 6.5, 13, k * .12, 0, TAU); g.fillStyle = S.skin.b; g.fill(); g.strokeStyle = rgba(S.rim, .3); g.lineWidth = 1.5; g.stroke();
    if (S.head.earring !== false) { g.beginPath(); g.arc(k * 42, 27 + Math.sin(st.t * 1.8 + k) * 1.5, 10.5, 0, TAU); g.strokeStyle = S.gold; g.lineWidth = 3.4; g.stroke(); } }
  drawFace(g, S, st, P, o);
  drawBeard(g, S, P);
  drawCrown(g, S, st);
  g.restore();
}

/* ------------------------------- the body ------------------------------- */
function drawBeeDorsal(g, t, o) {
  /* a bee seen from above, about 120 px long; o.legLit = index (1..6) of glowing leg, or 7 = all, -1 none */
  const flap = Math.sin(t * 70) * .18;
  g.save();
  /* wings */
  for (const k of [-1, 1]) {
    g.save(); g.translate(k * 14, -26); g.rotate(k * (.8 + flap) + (k < 0 ? 0 : 0)); g.beginPath(); g.ellipse(0, -34, 20, 52, 0, 0, TAU); g.fillStyle = 'rgba(235,245,255,.34)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.4; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, -84); g.moveTo(0, -20); g.lineTo(-10, -56); g.moveTo(0, -20); g.lineTo(10, -56); g.stroke(); g.restore();
    g.save(); g.translate(k * 12, -14); g.rotate(k * (1.15 - flap)); g.beginPath(); g.ellipse(0, -26, 13, 34, 0, 0, TAU); g.fillStyle = 'rgba(235,245,255,.26)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2; g.stroke(); g.restore();
  }
  /* legs: 3 per side, each 3 segments */
  const legs = [[-1, 0], [-1, 1], [-1, 2], [1, 0], [1, 1], [1, 2]];
  legs.forEach(([k, j], idx) => {
    const n = idx + 1, y0 = -22 + j * 18, ang = [-.55, .15, .8][j], len = [34, 38, 42][j], lit = (o.legLit === 7) || (o.legLit === n);
    const x1 = k * 16, x2 = k * (16 + Math.cos(ang) * len * .9) + 0, y2 = y0 + Math.sin(ang) * len * .9 - (j === 0 ? 14 : 0), x3 = x2 + k * 14, y3 = y2 + (j === 0 ? -6 : 18) + j * 6;
    if (lit) { g.shadowColor = '#ffd36a'; g.shadowBlur = 16; }
    g.strokeStyle = lit ? '#ffe9a0' : '#241a10'; g.lineWidth = lit ? 5 : 3.8; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x1, y0); g.lineTo(x2, y2); g.lineTo(x3, y3); g.stroke(); g.shadowBlur = 0;
  });
  /* abdomen */
  g.beginPath(); g.ellipse(0, 40, 24, 46, 0, 0, TAU); g.fillStyle = '#d8a52a'; g.fill(); g.save(); g.clip();
  g.fillStyle = '#1c140c'; for (let i = 0; i < 4; i++) g.fillRect(-30, 14 + i * 20, 60, 9); g.restore(); g.strokeStyle = 'rgba(255,240,200,.5)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, 40, 24, 46, 0, 0, TAU); g.stroke();
  /* thorax (fuzzy) */
  g.beginPath(); g.arc(0, -8, 22, 0, TAU); g.fillStyle = '#6a4a1c'; g.fill(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.strokeStyle = 'rgba(230,190,90,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(Math.cos(a) * 18, -8 + Math.sin(a) * 18); g.lineTo(Math.cos(a) * 25, -8 + Math.sin(a) * 25); g.stroke(); }
  /* head */
  g.beginPath(); g.ellipse(0, -40, 17, 14, 0, 0, TAU); g.fillStyle = '#1d150d'; g.fill(); g.fillStyle = '#0c0805'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 11, -42, 6, 9, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(k * 10, -45, 1.8, 0, TAU); g.fill(); g.fillStyle = '#0c0805'; }
  g.strokeStyle = '#241a10'; g.lineWidth = 2.2; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 5, -52); g.quadraticCurveTo(k * 16, -72, k * 28, -66); g.stroke(); }
  if (o.glow) { const gr = g.createRadialGradient(0, 10, 4, 0, 10, 90); gr.addColorStop(0, 'rgba(255,220,120,.55)'); gr.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = gr; g.fillRect(-100, -90, 200, 200); }
  g.restore();
}

function beeLegTip(idx) { const legs = [[-1, 0], [-1, 1], [-1, 2], [1, 0], [1, 1], [1, 2]], [k, j] = legs[idx], y0 = -22 + j * 18, ang = [-.55, .15, .8][j], len = [34, 38, 42][j], x2 = k * (16 + Math.cos(ang) * len * .9), y2 = y0 + Math.sin(ang) * len * .9 - (j === 0 ? 14 : 0); return [x2 + k * 14, y2 + (j === 0 ? -6 : 18) + j * 6]; }
function drawArm(g, S, st, sh, k, a, b, prop, o) {
  /* sh = [x,y] shoulder; k = -1 (screen left) / +1 ; a,b degrees */
  const L1 = (S.arm && S.arm.u) || 118, L2 = (S.arm && S.arm.f) || 108, w1 = (S.arm && S.arm.w) || 34, w2 = w1 * .82;
  const A = a * Math.PI / 180, A2 = (a + b) * Math.PI / 180;
  const ex = sh[0] + k * Math.sin(A) * L1, ey = sh[1] + Math.cos(A) * L1;
  const wx = ex + k * Math.sin(A2) * L2, wy = ey + Math.cos(A2) * L2;
  const skin = S.skin, edge = rgba(S.rim, .5), hi = rgba(skin.l, .55);
  g.beginPath(); g.arc(sh[0], sh[1] + 4, w1 * .66, 0, TAU); g.fillStyle = skin.b; g.fill();
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = edge; g.lineWidth = w1 + 4.5; g.beginPath(); g.moveTo(sh[0], sh[1]); g.lineTo(ex, ey); g.stroke();
  g.lineWidth = w2 + 4.5; g.beginPath(); g.moveTo(ex, ey); g.lineTo(wx, wy); g.stroke();
  g.strokeStyle = skin.b; g.lineWidth = w1; g.beginPath(); g.moveTo(sh[0], sh[1]); g.lineTo(ex, ey); g.stroke();
  g.lineWidth = w2; g.beginPath(); g.moveTo(ex, ey); g.lineTo(wx, wy); g.stroke();
  g.strokeStyle = hi; g.lineWidth = w1 * .22; { const nx = -(ey - sh[1]), ny = (ex - sh[0]), nl = Math.hypot(nx, ny) || 1, o = k * w1 * .22; g.beginPath(); g.moveTo(sh[0] + nx / nl * o * k, sh[1] + ny / nl * o * k); g.lineTo(ex + nx / nl * o * k, ey + ny / nl * o * k); g.stroke(); }
  if (S.sleeve) { limb(g, sh[0], sh[1], sh[0] + (ex - sh[0]) * .5, sh[1] + (ey - sh[1]) * .5, w1 + 4, w1 + 3, S.sleeve, edge); }
  /* armlet + bracelet */
  const am = .3, ax = lerp(sh[0], ex, am), ay = lerp(sh[1], ey, am);
  if (S.armlet !== false) { band(g, ax, ay, Math.atan2(ey - sh[1], ex - sh[0]) + Math.PI / 2, w1 + 8, S.armletH || 30, S.armlet || S.gold, 'rgba(255,245,210,.75)'); }
  const bx = lerp(ex, wx, .86), by = lerp(ey, wy, .86);
  band(g, bx, by, Math.atan2(wy - ey, wx - ex) + Math.PI / 2, w2 + 5, 8, S.gold, 'rgba(255,245,210,.7)');
  if (S.vambrace) { limb(g, lerp(ex, wx, .2), lerp(ey, wy, .2), lerp(ex, wx, .8), lerp(ey, wy, .8), w1 * .95, w2 * 1.0, S.vambrace, edge); }
  /* prop first (so fingers wrap over), then hand */
  if (prop && PROPS[prop]) { g.save(); g.translate(wx, wy); g.rotate(Math.PI - k * (a + b) * Math.PI / 180); g.rotate(((o && o.propRot) || 0) * k * Math.PI / 180); PROPS[prop](g, S, st.t); g.restore(); }
  /* hand */
  g.save(); g.translate(wx, wy); g.rotate(Math.PI - k * (a + b) * Math.PI / 180 + Math.PI);
  g.beginPath(); g.ellipse(0, 12, w2 * .5, w2 * .66, 0, 0, TAU); g.fillStyle = skin.b; g.fill(); g.strokeStyle = edge; g.lineWidth = 1.6; g.stroke();
  if (!prop || prop === 'none') { g.beginPath(); g.ellipse(k * 9, 8, 4.2, 9, k * .5, 0, TAU); g.fill(); g.stroke(); }
  g.restore();
  return [wx, wy];
}

function torsoPath(g, S, L, b) {
  const sw = S.sw, ww = S.waist, f = S.female;
  g.beginPath();
  g.moveTo(-ww, -300);
  g.bezierCurveTo(-ww - 6, -360, -sw * (f ? .62 : .88) + L * .3, -400 + b, -sw + L, -486 + b);
  g.quadraticCurveTo(-sw * .55 + L, -514 + b, -22 + L, -520 + b);
  g.lineTo(22 + L, -520 + b);
  g.quadraticCurveTo(sw * .55 + L, -514 + b, sw + L, -486 + b);
  g.bezierCurveTo(sw * (f ? .62 : .88) + L * .3, -400 + b, ww + 6, -360, ww, -300);
  g.closePath();
}
function drawTorso(g, S, st, P, b) {
  const L = P.lean, sk = S.skin, rim = rgba(S.rim, .5);
  const bare = S.top === undefined || S.top === null;
  torsoPath(g, S, L, b); g.fillStyle = hgrad(g, -S.sw, S.sw, sk.d, sk.b, sk.l); g.fill();
  g.save(); torsoPath(g, S, L, b); g.clip();
  /* muscle hints */
  if (bare && !S.female) {
    g.strokeStyle = rgba(shade(sk.d, -.4), .55); g.lineWidth = 2.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(L, -500 + b); g.lineTo(L * .6, -330); g.stroke();
    g.beginPath(); g.moveTo(-S.sw * .62 + L, -452 + b); g.quadraticCurveTo(-S.sw * .28 + L, -416 + b, L - 3, -430 + b); g.moveTo(S.sw * .62 + L, -452 + b); g.quadraticCurveTo(S.sw * .28 + L, -416 + b, L + 3, -430 + b); g.stroke();
    g.strokeStyle = rgba(shade(sk.d, -.4), .38); for (let i = 0; i < 3; i++) { const y = -400 + i * 28; g.beginPath(); g.moveTo(-22 + L * .7, y + b * .5); g.quadraticCurveTo(L * .7, y + 5, 22 + L * .7, y + b * .5); g.stroke(); }
    const bg = g.createRadialGradient(L + S.sw * .4, -450 + b, 4, L + S.sw * .4, -450 + b, 90); bg.addColorStop(0, rgba(sk.l, .28)); bg.addColorStop(1, rgba(sk.l, 0)); g.fillStyle = bg; g.fillRect(-S.sw, -520, S.sw * 2, 240);
  }
  if (S.top) { /* cloth / blouse / armour covering chest */
    const T = S.top; g.beginPath(); g.moveTo(-S.waist - 2, -340); g.bezierCurveTo(-S.sw * .8 + L, -380, -S.sw + L, -440 + b, -S.sw + L, -490 + b); g.lineTo(S.sw + L, -490 + b); g.bezierCurveTo(S.sw + L, -440 + b, S.sw * .8 + L, -380, S.waist + 2, -340); g.closePath();
    g.fillStyle = hgrad(g, -S.sw, S.sw, shade(T.color, -.3), T.color, shade(T.color, .18)); g.fill(); g.strokeStyle = T.trim || S.gold; g.lineWidth = 4; g.stroke();
    if (T.plate) { g.strokeStyle = rgba(T.trim || S.gold, .8); g.lineWidth = 3; g.beginPath(); g.moveTo(L, -486 + b); g.lineTo(L * .8, -345); g.stroke(); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-S.sw * .74 + L, -470 + i * 38 + b * (1 - i * .3)); g.quadraticCurveTo(L, -448 + i * 38 + b * .5, S.sw * .74 + L, -470 + i * 38 + b * (1 - i * .3)); g.stroke(); } if (T.gem) { g.beginPath(); g.arc(L, -438 + b, 12, 0, TAU); g.fillStyle = T.gem; g.fill(); g.strokeStyle = S.gold; g.stroke(); } }
    if (T.neckline) { g.fillStyle = sk.b; g.beginPath(); g.moveTo(-24 + L, -492 + b); g.quadraticCurveTo(L, -440 + b, 24 + L, -492 + b); g.closePath(); g.fill(); }
  }
  g.restore();
  g.save(); torsoPath(g, S, L, b); g.strokeStyle = rim; g.lineWidth = 2.4; g.stroke(); g.restore();
  /* jewellery */
  if (S.necklace !== false) { g.strokeStyle = S.gold; g.lineWidth = 3.2; g.beginPath(); g.moveTo(-26 + L, -520 + b); g.quadraticCurveTo(L, -456 + b, 26 + L, -520 + b); g.stroke(); g.lineWidth = 2.4; g.beginPath(); g.moveTo(-28 + L, -516 + b); g.quadraticCurveTo(L, -420 + b, 28 + L, -516 + b); g.stroke(); if (S.pendant) { g.beginPath(); g.arc(L * .96, -436 + b, 6, 0, TAU); g.fillStyle = S.pendant; g.fill(); } }
  if (S.beads) { for (let i = 0; i < 16; i++) { const u = i / 15, x = lerp(-26, 26, u) + L, y = -520 + b + Math.sin(u * Math.PI) * 74; g.beginPath(); g.arc(x, y, 3.8, 0, TAU); g.fillStyle = S.beads; g.fill(); } }
  /* sash (upavita) */
  if (S.sash) { g.strokeStyle = S.sash; g.lineWidth = 17; g.lineCap = 'butt'; g.beginPath(); g.moveTo(-S.sw * .74 + L, -492 + b); g.lineTo(S.sw * .5, -330); g.stroke(); g.strokeStyle = rgba(S.gold, .65); g.lineWidth = 2; g.beginPath(); g.moveTo(-S.sw * .74 + L + 7, -492 + b); g.lineTo(S.sw * .5 + 7, -330); g.stroke(); }
  if (S.strap) { g.strokeStyle = S.strap; g.lineWidth = 6; g.beginPath(); g.moveTo(S.sw * .72 + L, -490 + b); g.lineTo(-S.sw * .46, -334); g.stroke(); }
}
function drawLower(g, S, st, P, walkAmt, ph, swayX) {
  const sk = S.skin, rim = rgba(S.rim, .5), cl = S.cloth;
  const bob = Math.abs(Math.sin(ph)) * 6 * walkAmt;
  if (S.skirt) {
    const hw = S.skirt.w || 150, top = -330, hem = -6 + bob * 0, wob = Math.sin(st.t * 1.9) * 4 + swayX;
    g.beginPath(); g.moveTo(-S.waist - 2, top); g.bezierCurveTo(-S.waist - 16, -200, -hw + 20, -80, -hw + wob, hem); g.quadraticCurveTo(0, hem + 20 + Math.sin(ph) * 6 * walkAmt, hw + wob, hem); g.bezierCurveTo(hw - 20, -80, S.waist + 16, -200, S.waist + 2, top); g.closePath();
    const gr = g.createLinearGradient(-hw, 0, hw, 0); gr.addColorStop(0, shade(S.skirt.color, -.45)); gr.addColorStop(.5, S.skirt.color); gr.addColorStop(1, shade(S.skirt.color, .15)); g.fillStyle = gr; g.fill();
    g.save(); g.clip();
    if (S.skirt.stripes) { g.fillStyle = S.skirt.stripes; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-hw - 20, -270 + i * 44); g.quadraticCurveTo(0, -240 + i * 44 + 24, hw + 20, -270 + i * 44); g.lineTo(hw + 20, -250 + i * 44); g.quadraticCurveTo(0, -222 + i * 44 + 24, -hw - 20, -250 + i * 44); g.fill(); } }
    g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 2.4; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 14, -320); g.quadraticCurveTo(i * 26, -170, i * 38 + wob * .5, hem); g.stroke(); }
    g.restore();
    g.strokeStyle = S.skirt.trim || S.gold; g.lineWidth = 6; g.beginPath(); g.moveTo(-hw + wob, hem - 2); g.quadraticCurveTo(0, hem + 18 + Math.sin(ph) * 6 * walkAmt, hw + wob, hem - 2); g.stroke();
    g.strokeStyle = rim; g.lineWidth = 2; g.beginPath(); g.moveTo(-S.waist - 2, top); g.bezierCurveTo(-S.waist - 16, -200, -hw + 20, -80, -hw + wob, hem); g.moveTo(S.waist + 2, top); g.bezierCurveTo(S.waist + 16, -200, hw - 20, -80, hw + wob, hem); g.stroke();
    /* feet peek */
    for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 40 + Math.sin(ph + (k > 0 ? 0 : Math.PI)) * 22 * walkAmt, hem + 10, 20, 8, 0, 0, TAU); g.fillStyle = sk.b; g.fill(); }
    return;
  }
  /* legs */
  for (const k of [-1, 1]) {
    const sw = Math.sin(ph + (k > 0 ? 0 : Math.PI)) * walkAmt, fx = k * (S.legSpread || 40) + sw * 34, lift = Math.max(0, Math.cos(ph + (k > 0 ? 0 : Math.PI))) * 20 * walkAmt;
    limb(g, k * 36, -140, fx, -26 - lift, 40, 28, sk.b, rim, rgba(sk.l, .5));
    if (S.boots) { limb(g, fx - k * 0, -80 - lift * .5, fx, -20 - lift, 36, 30, S.boots, rim); }
    band(g, fx, -30 - lift, 0, 32, 8, S.gold, 'rgba(255,245,210,.7)');
    g.beginPath(); g.ellipse(fx + k * 9, -12 - lift, 26, 11, k * .1, 0, TAU); g.fillStyle = sk.b; g.fill(); g.strokeStyle = rim; g.lineWidth = 1.8; g.stroke();
  }
  /* dhoti */
  const wob = Math.sin(st.t * 1.7) * 3 + swayX, hem = -112, ww = S.waist + 10;
  g.beginPath(); g.moveTo(-ww, -340); g.bezierCurveTo(-ww - 18, -280, -ww - 34, -200, -ww - 42 + wob, hem); g.quadraticCurveTo(0, hem + 16 + Math.sin(ph * 2) * 5 * walkAmt, ww + 42 + wob, hem); g.bezierCurveTo(ww + 34, -200, ww + 18, -280, ww, -340); g.closePath();
  const dg = g.createLinearGradient(-ww - 40, 0, ww + 40, 0); dg.addColorStop(0, shade(cl.dhoti, -.38)); dg.addColorStop(.55, cl.dhoti); dg.addColorStop(1, shade(cl.dhoti, .12)); g.fillStyle = dg; g.fill();
  g.save(); g.clip(); g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 2.4; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 15, -330); g.quadraticCurveTo(i * 22 + wob * .3, -220, i * 28 + wob * .6, hem); g.stroke(); } g.restore();
  g.strokeStyle = rim; g.lineWidth = 2.2; g.stroke();
  g.strokeStyle = cl.trim || S.gold; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-ww - 42 + wob, hem - 2); g.quadraticCurveTo(0, hem + 14, ww + 42 + wob, hem - 2); g.stroke();
  /* belt + front panel */
  g.fillStyle = cl.belt || S.gold; g.beginPath(); g.roundRect(-ww - 4, -352, ww * 2 + 8, 22, 5); g.fill(); g.strokeStyle = 'rgba(255,245,210,.7)'; g.lineWidth = 1.6; g.stroke();
  if (cl.pouch) { g.beginPath(); g.roundRect(-17, -334, 34, 130 + Math.sin(st.t * 1.6) * 3, 14); g.fillStyle = cl.pouch; g.fill(); g.strokeStyle = S.gold; g.lineWidth = 2.4; g.stroke(); }
}

/* ----------------------------- main entry ----------------------------- */
function drawSeatedLegs(g, S) {
  const sk = S.skin, cl = S.cloth;
  g.beginPath(); g.moveTo(-140, -10); g.bezierCurveTo(-170, -70, -80, -118, 0, -112); g.bezierCurveTo(80, -118, 170, -70, 140, -10); g.bezierCurveTo(80, 14, -80, 14, -140, -10); g.closePath();
  g.fillStyle = hgrad(g, -150, 150, shade(cl.dhoti, -.4), cl.dhoti, shade(cl.dhoti, .14)); g.fill(); g.strokeStyle = rgba(S.rim, .5); g.lineWidth = 2.4; g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2.4; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 30, -104); g.quadraticCurveTo(i * 34, -50, i * 44, 6); g.stroke(); }
  for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 62, -2, 24, 11, k * -.1, 0, TAU); g.fillStyle = sk.b; g.fill(); g.strokeStyle = rgba(S.rim, .5); g.lineWidth = 1.8; g.stroke(); }
}

function drawCharacter(g, S, st) {
  const P = st.pose || POSES.idle, t = st.t;
  const ph = (st.walkPh || 0), wa = st.walkAmt || 0;
  const breath = Math.sin(t * 1.9 + (S.seed || 0)) * 2.2, sway = Math.sin(t * 1.3 + (S.seed || 0) * 2) * 1.6;
  const blinkT = (t + (S.seed || 0) * 1.7) % 3.6, blink = blinkT < .14 ? Math.sin(blinkT / .14 * Math.PI) * 1.1 : 0; st.blink = blink; st.t = t;
  const b = P.bob + breath * .5 + (Math.abs(Math.sin(ph)) * -6 * wa);
  const seatDrop = S.seated ? 150 : 0;
  g.save();
  g.translate(0, seatDrop + P.crouch);
  if (S.back) S.back(g, S, st);
  const L = P.lean, sw = S.sw, shY = -488 + b;
  const shL = [-sw * .92 + L, shY], shR = [sw * .92 + L, shY];
  /* extra arms behind body */
  const nx = S.extraArms || 0;
  if (nx) {
    for (const k of [-1, 1]) for (let i = 0; i < nx; i++) {
      const a = P.fanA + i * P.fanS + Math.sin(t * 1.6 + i + k) * 3 + (i % 2) * 6, bb = P.fanB + (i % 2 ? 22 : -4) + Math.sin(t * 2 + i * 1.7) * 4;
      const prop = S.extraProps ? S.extraProps[(k < 0 ? 0 : nx) + i] : null;
      drawArm(g, S, st, [k * sw * .84 + L, shY + 6 + i * 3], k, a, bb, prop, { propRot: i % 2 ? 8 : -6 });
    }
  }
  if (S.seated) { g.save(); g.translate(0, -0); g.restore(); }
  if (S.hair) { g.save(); g.translate(L * .95, -580 + b); g.rotate(P.tilt * Math.PI / 180); drawHair(g, S, st, P); g.restore(); }
  /* legs + lower garment */
  if (S.seated) { g.save(); g.translate(0, -150); drawSeatedLegs(g, S); g.restore(); } else drawLower(g, S, st, P, wa, ph, sway);
  if (S.seated) { /* torso sits on the folded legs */ }
  drawTorso(g, S, st, P, b);
  if (S.pauldrons) { for (const k of [-1, 1]) { g.save(); g.translate(k * (sw * .98) + L, shY - 4); g.rotate(k * .35); g.beginPath(); g.moveTo(-k * 8, 12); g.quadraticCurveTo(k * 40, -34, k * 58, 6); g.lineTo(k * 66, 44); g.quadraticCurveTo(k * 30, 52, -k * 18, 40); g.closePath(); g.fillStyle = hgrad(g, -20, 70, '#1b1815', '#3a342d', '#1b1815'); g.fill(); g.strokeStyle = rgba(S.gold, .9); g.lineWidth = 3; g.stroke(); g.fillStyle = '#2a2622'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(k * (20 + i * 16), -12 + i * 2); g.lineTo(k * (28 + i * 16), -52 + i * 10); g.lineTo(k * (36 + i * 16), -8 + i * 2); g.fill(); g.stroke(); } g.restore(); } }
  /* primary arms */
  const props = st.props || S.props || {};
  const hL = drawArm(g, S, st, shL, -1, P.aL + sway, P.bL, props.L, null);
  const hR = drawArm(g, S, st, shR, 1, P.aR - sway, P.bR, props.R, null);
  st.hands = { L: hL, R: hR };
  /* head(s) */
  const hx = L * .95 + (S.head.shift || 0), hy = -580 + b;
  st.hdx0 = 0;
  const Hh = S.heads || 1;
  if (Hh >= 3) { drawHead(g, S, st, P, { x: hx - 74, y: hy + 10, s: .8, rot: -16, back: true }); drawHead(g, S, st, P, { x: hx + 74, y: hy + 10, s: .8, rot: 16, back: true }); }
  drawHead(g, S, st, P, { x: hx, y: hy, rot: P.tilt, s: S.head.s || 1 });
  if (S.front) S.front(g, S, st);
  g.restore();
}
