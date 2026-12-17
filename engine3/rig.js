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
  sleep: mkPose({ aL: 5, bL: 5, aR: 5, bR: 5, lid: 1, smile: .15, brow: .1, bob: 6 }),
  smirk: mkPose({ aL: 22, bL: 10, aR: 22, bR: 10, smile: .6, brow: -.45, lid: .28, tilt: 4, hdx: .15, bob: -3 }),
  /* Dec 2026: natural everyday poses (hands on hips, crossed, clasped, hand on heart, open palm, thinking, tired, listening, worried) */
  hips: mkPose({ aL: 40, bL: -78, aR: 40, bR: -78, smile: .05, brow: -.25, bob: -3 }),
  hipL: mkPose({ aL: 40, bL: -78, aR: 9, bR: 7, smile: .1, brow: -.15, tilt: -2 }),
  hipR: mkPose({ aR: 40, bR: -78, aL: 9, bL: 7, smile: .1, brow: -.15, tilt: 2 }),
  crossed: mkPose({ aL: 12, bL: -96, aR: 12, bR: -96, smile: -.1, brow: -.3, lean: 0 }),
  clasped: mkPose({ aL: 16, bL: -52, aR: 16, bR: -52, smile: .05, brow: .2, tilt: 2 }),
  chest: mkPose({ aR: 26, bR: -132, aL: 9, bL: 8, smile: .2, brow: .25, tilt: 3 }),
  explain: mkPose({ aR: 62, bR: 46, aL: 14, bL: 10, smile: .18, brow: .1, tilt: -2 }),
  explain2: mkPose({ aL: 46, bL: 52, aR: 46, bR: 52, smile: .15, brow: .15, bob: -2 }),
  think: mkPose({ aR: 22, bR: -150, aL: 40, bL: -64, smile: -.05, brow: -.2, tilt: 5, ex: .3, ey: -.3 }),
  weary: mkPose({ aL: 5, bL: 4, aR: 5, bR: 4, tilt: 7, smile: -.35, brow: .45, lid: .3, bob: 7, lean: 3 }),
  listen: mkPose({ aL: 12, bL: 8, aR: 12, bR: 8, tilt: 4, smile: .14, brow: .12, hdx: .1 }),
  worry: mkPose({ aL: 24, bL: -118, aR: 24, bR: -118, tilt: -4, smile: -.45, brow: .75, bob: 3, lean: -3 }),
  beg: mkPose({ aL: 60, bL: 110, aR: 60, bR: 110, smile: -.5, brow: .95, tilt: -6, bob: 6, ey: -.3 }),
  walk: mkPose({ aL: 6, bL: 8, aR: 6, bR: 8, smile: .08, brow: 0 }),
  /* Dec 2026 (Valmiki Short): japa = hands joined, eyes closed, calm (chanting / meditation) */
  /* lifeless bodies (eyes shut, limbs loose); use with still:true on the cast entry */
  limp1: mkPose({ aL: 14, bL: 10, aR: 34, bR: 6, tilt: 14, lid: 1, smile: -.35, brow: .5, bob: 8 }),
  limp2: mkPose({ aL: 40, bL: 24, aR: 10, bR: 8, tilt: -16, lid: 1, smile: -.3, brow: .4, bob: 8 }),
  limp3: mkPose({ aL: 22, bL: 6, aR: 46, bR: 20, tilt: 8, lid: 1, smile: -.4, brow: .6, bob: 8 }),
  limp4: mkPose({ aL: 8, bL: 4, aR: 28, bR: 30, tilt: -9, lid: 1, smile: -.3, brow: .5, bob: 8 }),
  japa: mkPose({ aL: 26, bL: 168, aR: 26, bR: 168, tilt: 2, lid: 1, smile: .18, brow: .1, bob: 4, fanA: 60, fanS: 20 }),
};
function lerpPose(a, b, k) { const o = {}; for (const key in POSE_DEF) o[key] = lerp(a[key] ?? POSE_DEF[key], b[key] ?? POSE_DEF[key], k); return o; }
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
  axe(g, S, t) { g.strokeStyle = '#3a2a1c'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 80); g.lineTo(0, -230); g.stroke(); g.strokeStyle = S.gold; g.lineWidth = 4; g.beginPath(); g.moveTo(-7, -20); g.lineTo(7, -20); g.moveTo(-7, 30); g.lineTo(7, 30); g.stroke();
    const gr = g.createLinearGradient(0, -240, 90, -120); gr.addColorStop(0, '#eef1f2'); gr.addColorStop(1, '#6f777b'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, -224); g.bezierCurveTo(70, -250, 112, -190, 84, -110); g.quadraticCurveTo(50, -150, 0, -150); g.closePath(); g.fill(); g.strokeStyle = rgba(S.gold, .9); g.lineWidth = 3; g.stroke(); g.beginPath(); g.moveTo(0, -232); g.lineTo(-34, -214); g.lineTo(0, -196); g.closePath(); g.fillStyle = '#9aa2a6'; g.fill(); g.stroke(); },
  staffK(g, S, t) { g.strokeStyle = '#241c2c'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 90); g.bezierCurveTo(14, -40, -14, -120, 0, -230); g.stroke(); const f = Math.sin(t * 7) * 4;
    const rg = g.createRadialGradient(0, -252, 2, 0, -252, 60); rg.addColorStop(0, 'rgba(210,255,140,.95)'); rg.addColorStop(.4, 'rgba(120,230,80,.5)'); rg.addColorStop(1, 'rgba(60,160,60,0)'); g.fillStyle = rg; g.fillRect(-64, -316, 128, 128);
    g.fillStyle = '#c9ff7a'; g.beginPath(); g.moveTo(-14, -240); g.quadraticCurveTo(-8 + f, -270, 0 + f, -296); g.quadraticCurveTo(10 + f, -266, 14, -240); g.quadraticCurveTo(0, -226, -14, -240); g.fill(); },
  /* Narada's veena held upright: long neck, two orange gourds, golden strings (Dec 2026) */
  veena(g, S, t) { g.lineCap = 'round'; g.strokeStyle = '#7a4a1c'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 150); g.lineTo(0, -290); g.stroke();
    g.strokeStyle = rgba(S.gold, .9); g.lineWidth = 2; g.beginPath(); g.moveTo(-3, 140); g.lineTo(-3, -280); g.moveTo(3, 140); g.lineTo(3, -280); g.stroke();
    for (const [y, r] of [[-312, 27], [120, 40]]) { const rg = g.createRadialGradient(-r * .3, y - r * .3, 3, 0, y, r); rg.addColorStop(0, '#f6a63c'); rg.addColorStop(1, '#b8601c'); g.beginPath(); g.arc(0, y, r, 0, TAU); g.fillStyle = rg; g.fill(); g.strokeStyle = rgba(S.gold, .9); g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(0, y, r * .55, 0, TAU); g.strokeStyle = rgba('#fff0c0', .35); g.lineWidth = 2; g.stroke(); } },
  /* Hanuman's gada (Dec 2026): ball at the +y end, so a hanging arm holds it upright with the ball above the hand. A studded melon-shaped head with ribs and a top spike */
  gada(g, S, t) { const go = S.gold, cy = 372, rx = 54, ry = 70; g.rotate(.42); g.lineCap = 'round';
    g.strokeStyle = '#6a5a2a'; g.lineWidth = 17; g.beginPath(); g.moveTo(0, -84); g.lineTo(0, cy - 40); g.stroke(); g.strokeStyle = shade('#b8a45a', .15); g.lineWidth = 5; g.beginPath(); g.moveTo(-4, -80); g.lineTo(-4, cy - 44); g.stroke();
    g.strokeStyle = go; g.lineWidth = 5; for (const y of [-40, 14, 238]) { g.beginPath(); g.moveTo(-11, y); g.lineTo(11, y); g.stroke(); }
    g.beginPath(); g.ellipse(0, -90, 13, 8, 0, 0, TAU); g.fillStyle = go; g.fill(); g.strokeStyle = 'rgba(255,245,210,.7)'; g.lineWidth = 1.6; g.stroke();
    g.beginPath(); g.moveTo(-14, cy - 62); g.lineTo(14, cy - 62); g.lineTo(10, cy - 74); g.lineTo(-10, cy - 74); g.closePath(); g.fillStyle = go; g.fill(); g.stroke();
    const gr = g.createRadialGradient(-rx * .35, cy - ry * .3, 6, 0, cy, ry * 1.1); gr.addColorStop(0, '#d2c070'); gr.addColorStop(.55, '#97873f'); gr.addColorStop(1, '#4a4220');
    g.beginPath(); g.ellipse(0, cy, rx, ry, 0, 0, TAU); g.fillStyle = gr; g.fill(); g.strokeStyle = rgba('#fff0c0', .75); g.lineWidth = 2.6; g.stroke();
    g.save(); g.beginPath(); g.ellipse(0, cy, rx, ry, 0, 0, TAU); g.clip(); g.strokeStyle = rgba('#3a3216', .55); g.lineWidth = 2.2; for (const k of [-.62, -.3, 0, .3, .62]) { g.beginPath(); g.moveTo(0, cy - ry); g.quadraticCurveTo(k * rx * 2.1, cy, 0, cy + ry); g.stroke(); } g.restore();
    g.fillStyle = '#a8322a'; for (const [x, y] of [[-22, 14], [22, 14], [-30, -22], [30, -22], [0, 34], [0, -34]]) { g.beginPath(); g.arc(x * .9, cy + y - 14, 4.6, 0, TAU); g.fill(); g.strokeStyle = rgba('#ffe0b0', .8); g.lineWidth = 1.2; g.stroke(); }
    g.beginPath(); g.moveTo(-9, cy + ry - 6); g.lineTo(0, cy + ry + 26); g.lineTo(9, cy + ry - 6); g.closePath(); g.fillStyle = go; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-8, cy - ry + 6); g.lineTo(0, cy - ry - 34); g.lineTo(8, cy - ry + 6); g.closePath(); g.fillStyle = go; g.fill(); g.stroke(); },
  /* a plain wooden staff (sanyasi's danda), long end up for a hanging arm */
  dand(g, S, t) { g.lineCap = 'round'; g.strokeStyle = '#4a3220'; g.lineWidth = 10; g.beginPath(); g.moveTo(0, -150); g.lineTo(0, 330); g.stroke(); g.strokeStyle = 'rgba(255,225,170,.28)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-3, -146); g.lineTo(-3, 326); g.stroke();
    g.strokeStyle = '#6a4a28'; g.lineWidth = 5; for (const y of [130, 300]) { g.beginPath(); g.moveTo(-8, y); g.lineTo(8, y); g.stroke(); } g.fillStyle = '#6a5a3a'; g.beginPath(); g.arc(0, 334, 8, 0, TAU); g.fill(); },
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
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 36, -56); g.bezierCurveTo(k * 60, -52, k * 68, -74, k * 57, -98); g.bezierCurveTo(k * 55, -80, k * 45, -71, k * 31, -73); g.closePath(); g.fillStyle = hgrad(g, k * 30, k * 68, shade(col, -.3), col, shade(col, .3)); g.fill(); g.stroke(); }
    const H = C.h || 100; const tiers = C.tiers || 5;
    for (let i = 0; i < tiers; i++) { const y0 = -54 - i * H / tiers, y1 = -54 - (i + 1) * H / tiers, w0 = 40 - i * (30 / tiers), w1 = 40 - (i + 1) * (30 / tiers);
      g.beginPath(); g.moveTo(-w0, y0); g.lineTo(-w1, y1); g.lineTo(w1, y1); g.lineTo(w0, y0); g.closePath(); g.fillStyle = hgrad(g, -w0, w0, shade(col, -.35), col, shade(col, .25)); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(0, -54 - H); g.lineTo(0, -54 - H - 26); g.strokeStyle = col; g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(0, -54 - H - 28, 5, 0, TAU); g.fillStyle = '#fff3c8'; g.fill();
    g.fillStyle = C.band || dk; g.strokeStyle = rim; g.lineWidth = 2; g.beginPath(); g.roundRect(-42, -62, 84, 15, 3); g.fill(); g.stroke();
    g.fillStyle = '#f6efd5'; for (let i = -3; i <= 3; i++) { g.beginPath(); g.arc(i * 11.5, -54.5, 2.8, 0, TAU); g.fill(); }
  } else if (C.type === 'jata') {
    const bx = 0, by = -110;
    g.save(); if (C.tall) { g.translate(0, -52); g.scale(1, C.tall); g.translate(0, 52); }
    g.fillStyle = C.hair || '#17130f'; g.beginPath(); g.moveTo(-34, -52); g.bezierCurveTo(-40, -90, -28, -150, 0, -158); g.bezierCurveTo(28, -150, 40, -90, 34, -52); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 2; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 9, -56); g.lineTo(i * 6, -150); g.stroke(); }
    g.fillStyle = col; for (const y of [-72, -98, -124]) for (let i = -3; i <= 3; i++) { g.beginPath(); g.arc(i * 8.5, y - Math.abs(i) * .5, 2.8, 0, TAU); g.fill(); }
    g.fillStyle = col; g.fillRect(-36, -58, 72, 6);
    g.restore();
    if (C.bands) { g.strokeStyle = rgba(C.bands, .55); g.lineWidth = 3; for (const y of C.bandY || [-88, -122, -156]) { const w = 30 - (y + 52) * -.1; g.beginPath(); g.moveTo(-w, y + 6); g.quadraticCurveTo(0, y - 8, w, y + 6); g.stroke(); } }
  } else if (C.type === 'knot') {
    /* vedic top-knot with a gold clasp and a slim forehead circlet with a hanging jewel (long hair comes from spec.hair) */
    g.fillStyle = C.hair || '#15110e'; g.beginPath(); g.ellipse(0, -98, 25, 27, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = hgrad(g, -20, 20, shade(col, -.3), col, shade(col, .3)); g.beginPath(); g.roundRect(-19, -76, 38, 9, 3); g.fill(); g.stroke();
    g.strokeStyle = col; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-42, -38); g.quadraticCurveTo(0, -66, 42, -38); g.stroke();
    g.strokeStyle = rgba('#fff6d0', .6); g.lineWidth = 1.6; g.beginPath(); g.moveTo(-40, -40); g.quadraticCurveTo(0, -68, 40, -40); g.stroke();
    g.fillStyle = C.gem || '#c8321f'; g.beginPath(); g.moveTo(0, -51); g.lineTo(-5, -43); g.lineTo(0, -34); g.lineTo(5, -43); g.closePath(); g.fill(); g.strokeStyle = col; g.lineWidth = 1.6; g.stroke();
  } else if (C.type === 'matted') {
    /* Ratnakar's wild hair: a rough dark mass with short dry sticks pushed into it */
    g.fillStyle = C.hair || '#120d0a'; g.beginPath(); g.moveTo(-46, -34); g.bezierCurveTo(-56, -76, -30, -98, 0, -94); g.bezierCurveTo(30, -98, 56, -76, 46, -34); g.bezierCurveTo(40, -52, 24, -62, 10, -60); g.quadraticCurveTo(0, -54, -10, -60); g.bezierCurveTo(-24, -62, -40, -52, -46, -34); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 11, -62); g.quadraticCurveTo(i * 12 + 4, -80, i * 9, -92); g.stroke(); }
    g.lineCap = 'round'; for (const [x0, y0, x1, y1] of [[-28, -86, -42, -124], [-12, -93, -17, -138], [6, -94, 14, -134], [24, -86, 40, -120], [-1, -95, 3, -142]]) { g.strokeStyle = C.stick || '#8a7a60'; g.lineWidth = 4.4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = 'rgba(255,240,200,.35)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x0 + 1, y0); g.lineTo(x1 + 1, y1); g.stroke(); }
    g.strokeStyle = C.band || '#6a3a20'; g.lineWidth = 6; g.beginPath(); g.moveTo(-42, -40); g.quadraticCurveTo(0, -62, 42, -40); g.stroke();
  } else if (C.type === 'spike') {
    const n = C.n || 9, H = C.h || 120;
    for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) / ((n - 1) / 2), h = H - Math.abs(u) * 46, x = u * 40; g.beginPath(); g.moveTo(x - 7, -54); g.lineTo(x + u * 6, -54 - h); g.lineTo(x + 7, -54); g.closePath(); g.fillStyle = hgrad(g, x - 7, x + 7, shade(col, -.3), col, shade(col, .2)); g.fill(); g.stroke(); }
    g.fillStyle = C.band || col; g.beginPath(); g.roundRect(-44, -62, 88, 14, 3); g.fill(); g.stroke(); g.fillStyle = '#f6efd5'; for (let i = -3; i <= 3; i++) { g.beginPath(); g.arc(i * 11.5, -55, 2.6, 0, TAU); g.fill(); }
  } else if (C.type === 'horn') {
    const horn = (k, len, curl, th, rot) => { g.save(); g.scale(k, 1); g.rotate(rot || 0); g.beginPath(); g.moveTo(26, -58); g.bezierCurveTo(70, -64, 90 + curl, -104, 82 + curl * 1.5, -60 - len); g.bezierCurveTo(64 + curl * .4, -96, 54, -92, 24, -84 - th); g.closePath(); g.fillStyle = hgrad(g, 20, 100, '#cfc6b4', '#6e665a', '#2a2622'); g.fill(); g.strokeStyle = rim; g.stroke(); g.restore(); };
    horn(-1, 120, 18, 0); horn(1, 120, 18, 0); horn(-1, 52, -8, 14, -.1); horn(1, 52, -8, 14, .1);
    g.fillStyle = dk; g.beginPath(); g.moveTo(-18, -58); g.lineTo(0, -144); g.lineTo(18, -58); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = col; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -70); g.lineTo(0, -128); g.stroke();
    g.fillStyle = dk; g.strokeStyle = rim; g.lineWidth = 2; g.beginPath(); g.roundRect(-44, -64, 88, 18, 3); g.fill(); g.stroke(); g.fillStyle = col; g.fillRect(-44, -57, 88, 3); g.beginPath(); g.arc(0, -55, 6, 0, TAU); g.fillStyle = C.gem || '#c33'; g.fill();
  } else if (C.type === 'turban') {
    const tc = C.color || '#c9b88a', h = C.h || 62;
    g.beginPath(); g.moveTo(-47, -48); g.bezierCurveTo(-58, -50 - h * .6, -34, -50 - h * 1.25, 0, -50 - h * 1.2); g.bezierCurveTo(34, -50 - h * 1.25, 58, -50 - h * .6, 47, -48); g.quadraticCurveTo(0, -40, -47, -48); g.closePath();
    g.fillStyle = hgrad(g, -50, 50, shade(tc, -.35), tc, shade(tc, .18)); g.fill(); g.stroke();
    g.save(); g.clip(); g.strokeStyle = rgba(shade(tc, -.45), .55); g.lineWidth = 2.4; for (let i = 0; i < 5; i++) { const y = -52 - i * h * .23; g.beginPath(); g.moveTo(-60, y + 16); g.quadraticCurveTo(0, y - 14, 60, y - 6); g.stroke(); g.strokeStyle = rgba(shade(tc, .3), .28); g.lineWidth = 1.6; g.beginPath(); g.moveTo(-60, y + 21); g.quadraticCurveTo(0, y - 9, 60, y - 1); g.stroke(); g.strokeStyle = rgba(shade(tc, -.45), .55); g.lineWidth = 2.4; } g.restore();
    g.fillStyle = C.band || shade(tc, -.25); g.beginPath(); g.roundRect(-47, -58, 94, 11, 4); g.fill(); g.stroke();
    if (C.tail) { g.beginPath(); g.moveTo(40, -62); g.quadraticCurveTo(70, -30 + Math.sin(st.t * 1.5) * 4, 62, 40); g.lineTo(46, 36); g.quadraticCurveTo(52, -20, 34, -52); g.closePath(); g.fillStyle = shade(tc, -.1); g.fill(); g.stroke(); }
  } else if (C.type === 'veil') {
    /* front edge of the head-cloth over the forehead (the cloth behind the face is drawn by drawVeilBack) */
    const vc = C.color || '#d8cfb8';
    g.beginPath(); g.moveTo(-43, -26); g.bezierCurveTo(-48, -62, -22, -72, 0, -72); g.bezierCurveTo(22, -72, 48, -62, 43, -26); g.bezierCurveTo(40, -44, 28, -55, 12, -58); g.quadraticCurveTo(0, -54, -12, -58); g.bezierCurveTo(-28, -55, -40, -44, -43, -26); g.closePath();
    g.fillStyle = hgrad(g, -44, 44, shade(vc, -.3), vc, shade(vc, .12)); g.fill(); g.strokeStyle = C.trim ? rgba(C.trim, .9) : rim; g.lineWidth = 2.4; g.stroke();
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
function drawVeilBack(g, S) {
  const C = S.crown, vc = C.color || '#d8cfb8', hem = C.hem ?? 118;
  g.beginPath(); g.moveTo(-50, -34); g.bezierCurveTo(-58, -92, -22, -104, 0, -104); g.bezierCurveTo(22, -104, 58, -92, 50, -34); g.bezierCurveTo(58, 20, 66, 70, 78, hem); g.quadraticCurveTo(0, hem + 16, -78, hem); g.bezierCurveTo(-66, 70, -58, 20, -50, -34); g.closePath();
  g.fillStyle = hgrad(g, -78, 78, shade(vc, -.4), vc, shade(vc, .15)); g.fill(); g.strokeStyle = C.trim ? rgba(C.trim, .9) : rgba(S.rim, .5); g.lineWidth = 2.4; g.stroke();
  g.save(); g.clip(); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 2; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 18, -96); g.quadraticCurveTo(i * 30, 20, i * 40, hem); g.stroke(); } g.restore();
}
function drawHair(g, S, st, P) {
  const Hh = S.hair; if (!Hh) return;
  const sw = Math.sin(st.t * 1.5 + 1) * 4;
  g.fillStyle = Hh.color; g.strokeStyle = rgba(S.rim, .3); g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(-42, -40); g.bezierCurveTo(-66, -10, -64 + sw, 70, -58 + sw, Hh.len || 150); g.quadraticCurveTo(0, (Hh.len || 150) + 22, 58 + sw, Hh.len || 150); g.bezierCurveTo(64 + sw, 70, 66, -10, 42, -40); g.closePath(); g.fill(); g.stroke();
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
  /* trousers (modern clothes): cloth.trouser = true */
  if (cl.trouser) {
    const tc = cl.dhoti, tw0 = S.waist + 8;
    for (const k of [-1, 1]) {
      const sw = Math.sin(ph + (k > 0 ? 0 : Math.PI)) * walkAmt, fx = k * (S.legSpread || 40) + sw * 34, lift = Math.max(0, Math.cos(ph + (k > 0 ? 0 : Math.PI))) * 20 * walkAmt;
      limb(g, k * 36, -330, fx, -46 - lift, 76, 54, tc, rim, null);
      g.beginPath(); g.ellipse(fx + k * 12, -26 - lift, 34, 14, k * .08, 0, TAU); g.fillStyle = '#17120e'; g.fill(); g.strokeStyle = rim; g.lineWidth = 1.6; g.stroke();
    }
    g.beginPath(); g.moveTo(-tw0 - 6, -352); g.lineTo(tw0 + 6, -352); g.lineTo(tw0 + 20, -250); g.lineTo(-tw0 - 20, -250); g.closePath(); g.fillStyle = tc; g.fill();
    g.fillStyle = cl.belt || '#222'; g.beginPath(); g.roundRect(-tw0 - 4, -356, tw0 * 2 + 8, 20, 5); g.fill();
    return;
  }
  /* dhoti */
  const wob = Math.sin(st.t * 1.7) * 3 + swayX, long = !!cl.long, hem = long ? -34 : -112, ww = S.waist + 10, fl = long ? 12 : 0;
  g.beginPath(); g.moveTo(-ww, -340); g.bezierCurveTo(-ww - 18, -280, -ww - 34 - fl, -200, -ww - 42 - fl + wob, hem); g.quadraticCurveTo(0, hem + 16 + Math.sin(ph * 2) * 5 * walkAmt, ww + 42 + fl + wob, hem); g.bezierCurveTo(ww + 34 + fl, -200, ww + 18, -280, ww, -340); g.closePath();
  const dg = g.createLinearGradient(-ww - 40, 0, ww + 40, 0); dg.addColorStop(0, shade(cl.dhoti, -.38)); dg.addColorStop(.55, cl.dhoti); dg.addColorStop(1, shade(cl.dhoti, .12)); g.fillStyle = dg; g.fill();
  g.save(); g.clip();
  if (long) { /* full-length pleated dhoti: alternating light/dark pleats, a fan of centre pleats and a border down the middle */
    const nP = 11; for (let i = -nP; i <= nP; i++) { const x0 = i * 8, x1 = i * (12 + fl * .4) + wob * .5; g.strokeStyle = i % 2 ? 'rgba(0,0,0,.2)' : rgba(shade(cl.dhoti, .35), .22); g.lineWidth = 3.2; g.beginPath(); g.moveTo(x0, -330); g.quadraticCurveTo(x0 * 1.3 + wob * .2, -200, x1, hem); g.stroke(); }
    const cg = g.createLinearGradient(-20, 0, 20, 0); cg.addColorStop(0, 'rgba(0,0,0,.22)'); cg.addColorStop(.5, rgba(shade(cl.dhoti, .25), .2)); cg.addColorStop(1, 'rgba(0,0,0,.22)'); g.fillStyle = cg; g.beginPath(); g.moveTo(-14, -330); g.lineTo(14, -330); g.lineTo(28 + wob * .3, hem); g.lineTo(-28 + wob * .3, hem); g.closePath(); g.fill();
    if (cl.fold) { g.strokeStyle = cl.fold; g.lineWidth = 3; g.beginPath(); g.moveTo(-9, -330); g.quadraticCurveTo(-12, -200, -17 + wob * .3, hem); g.moveTo(9, -330); g.quadraticCurveTo(12, -200, 17 + wob * .3, hem); g.stroke(); }
    const sh = g.createLinearGradient(0, -330, 0, hem); sh.addColorStop(0, 'rgba(0,0,0,.26)'); sh.addColorStop(.35, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(-ww - 60, -340, ww * 2 + 120, 340 + hem + 30);
  } else { g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 2.4; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 15, -330); g.quadraticCurveTo(i * 22 + wob * .3, -220, i * 28 + wob * .6, hem); g.stroke(); } }
  g.restore();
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

/* life: idle drift, talking gestures, arm swing when walking. Only touches arms that are near their resting position, so props/battle poses stay exactly as authored. */
function livePose(S, st) {
  const P0 = st.pose || POSES.idle, t = st.t, sd = S.seed || 0, wa = st.walkAmt || 0, ph = st.walkPh || 0, P = Object.assign({}, P0);
  const restL = 1 - clamp(Math.abs(P0.aL - 10) / 40), restR = 1 - clamp(Math.abs(P0.aR - 10) / 40), gk = st.talk ? 1 : .45;
  const e1 = Math.pow(Math.max(0, Math.sin(t * 1.9 + sd * 1.3)), 2), e2 = Math.pow(Math.max(0, Math.sin(t * 1.5 + sd * 2.1 + 1.7)), 2);
  P.aR += (e1 * 13 + Math.sin(t * .8 + sd) * 2.5) * gk * restR; P.bR += (e1 * 26 + Math.sin(t * 1.1 + sd) * 4) * gk * restR;
  P.aL += (e2 * 8 + Math.sin(t * .9 + sd * 3) * 2) * gk * restL; P.bL += (e2 * 16 + Math.sin(t * 1.3 + sd) * 3) * gk * restL;
  P.tilt += Math.sin(t * .43 + sd * 2) * 1.5 + (st.talk ? Math.sin(t * 3.1 + sd) * 1.2 : 0); P.lean += Math.sin(t * .5 + sd) * 1.1; P.hdx += Math.sin(t * .31 + sd * 1.7) * .08;
  P.brow += st.talk ? e1 * .22 : 0; P.ex += Math.sin(t * .37 + sd) * .25;
  if (wa > 0) { const sw = Math.sin(ph) * 16 * wa; P.aL += sw * restL; P.aR -= sw * restR; P.bL += Math.max(0, sw) * .6 * restL; P.bR += Math.max(0, -sw) * .6 * restR; }
  return P;
}

/* round gold shoulder discs (vedic warrior look). st.mark 0..1 glows a rune on the viewer's left disc, st.cover 0..1 hides it under a cloth */
function pauldronDiscs(g, S, st, sw, shY, L) {
  const gold = S.gold, t = st.t;
  for (const k of [-1, 1]) {
    g.save(); g.translate(k * (sw * .98) + L, shY + 2); g.rotate(k * .18);
    const rg = g.createRadialGradient(-k * 10, -10, 4, 0, 0, 52); rg.addColorStop(0, shade(gold, .35)); rg.addColorStop(.55, shade(gold, -.12)); rg.addColorStop(1, shade(gold, -.5));
    g.beginPath(); g.ellipse(0, 0, 50, 42, 0, 0, TAU); g.fillStyle = rg; g.fill(); g.strokeStyle = rgba('#fff0c8', .85); g.lineWidth = 3; g.stroke();
    g.strokeStyle = rgba(shade(gold, -.55), .55); g.lineWidth = 2.4; g.beginPath(); g.ellipse(0, 0, 33, 27, 0, 0, TAU); g.stroke();
    if (k < 0 && (st.mark || 0) > 0.01) { const m = st.mark, pulse = .75 + .25 * Math.sin(t * 7);
      g.save(); g.shadowColor = '#ffe9a0'; g.shadowBlur = 26 * m * pulse; g.strokeStyle = rgba('#fffbe8', m); g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round';
      g.translate(-22, -16); g.scale(.7, .7); g.lineWidth = 7; g.beginPath(); g.moveTo(-17, -14); g.lineTo(14, -14); g.lineTo(-14, 15); g.lineTo(17, 15); g.stroke(); g.restore(); }
    if (k < 0 && (st.cover || 0) > 0.01) { const c = st.cover; g.save(); g.globalAlpha = c; g.translate(0, (1 - c) * -30); g.beginPath(); g.moveTo(-58, -34); g.bezierCurveTo(-20, -52, 30, -52, 60, -30); g.lineTo(66, 34); g.bezierCurveTo(30, 52, -30, 50, -62, 30); g.closePath();
      g.fillStyle = hgrad(g, -60, 60, shade(S.sash || '#2a6a60', -.4), S.sash || '#2a6a60', shade(S.sash || '#2a6a60', .2)); g.fill(); g.strokeStyle = rgba(S.rim, .6); g.lineWidth = 2.4; g.stroke();
      g.strokeStyle = rgba('#000', .22); g.lineWidth = 2; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 18, -40); g.quadraticCurveTo(i * 24, 0, i * 20, 38); g.stroke(); } g.restore(); }
    g.restore();
  }
}
function drawCharacter(g, S, st) {
  const P = livePose(S, st), t = st.t;
  const ph = (st.walkPh || 0), wa = st.walkAmt || 0;
  const breath = Math.sin(t * 1.9 + (S.seed || 0)) * 2.2, sway = Math.sin(t * 1.3 + (S.seed || 0) * 2) * 1.6;
  const blinkT = (t + (S.seed || 0) * 1.7) % 3.6, blink = blinkT < .14 ? Math.sin(blinkT / .14 * Math.PI) * 1.1 : 0; st.blink = blink; st.t = t;
  const b = P.bob + breath * .5 + (Math.abs(Math.sin(ph)) * -6 * wa);
  const seatDrop = S.seated ? 150 : 0;
  g.save();
  g.translate(0, seatDrop + P.crouch);
  g.translate(Math.sin(t * .7 + (S.seed || 0)) * 3, 0); g.rotate(Math.sin(t * .55 + (S.seed || 0) * 2) * .008);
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
  if (S.seated) { if (!S.noLegs) { g.save(); g.translate(0, -150); drawSeatedLegs(g, S); g.restore(); } } else drawLower(g, S, st, P, wa, ph, sway);
  if (S.seated) { /* torso sits on the folded legs */ }
  drawTorso(g, S, st, P, b);
  if (S.pauldrons === 'disc') pauldronDiscs(g, S, st, sw, shY, L);
  else if (S.pauldrons) { for (const k of [-1, 1]) { g.save(); g.translate(k * (sw * .98) + L, shY - 4); g.rotate(k * .35); g.beginPath(); g.moveTo(-k * 8, 12); g.quadraticCurveTo(k * 40, -34, k * 58, 6); g.lineTo(k * 66, 44); g.quadraticCurveTo(k * 30, 52, -k * 18, 40); g.closePath(); g.fillStyle = hgrad(g, -20, 70, '#1b1815', '#3a342d', '#1b1815'); g.fill(); g.strokeStyle = rgba(S.gold, .9); g.lineWidth = 3; g.stroke(); g.fillStyle = '#2a2622'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(k * (20 + i * 16), -12 + i * 2); g.lineTo(k * (28 + i * 16), -52 + i * 10); g.lineTo(k * (36 + i * 16), -8 + i * 2); g.fill(); g.stroke(); } g.restore(); } }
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

/* ---- Everyday India pack props (Dec 2026): a heavy boulder, a phone, a full and an empty water glass, a file stack, a chai cup ---- */
PROPS.stone = function (g, S, t) {
  const gr = g.createRadialGradient(-26, -150, 8, 0, -110, 120); gr.addColorStop(0, '#a8aaa4'); gr.addColorStop(.6, '#6b6d68'); gr.addColorStop(1, '#3a3b38');
  g.beginPath(); g.moveTo(-70, -40); g.bezierCurveTo(-96, -90, -80, -170, -26, -190); g.bezierCurveTo(30, -214, 96, -170, 100, -100); g.bezierCurveTo(104, -50, 60, -22, 0, -26); g.bezierCurveTo(-30, -24, -56, -28, -70, -40); g.closePath(); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(20,20,18,.7)'; g.lineWidth = 3; g.stroke();
  g.strokeStyle = 'rgba(30,30,28,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-40, -150); g.lineTo(-6, -120); g.lineTo(-20, -84); g.moveTo(50, -168); g.lineTo(36, -126); g.lineTo(70, -94); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(-30, -160, 34, 14, -.5, 0, TAU); g.fill();
};
PROPS.phone = function (g, S, t) {
  g.save(); g.rotate(-.12); g.fillStyle = '#16181c'; g.beginPath(); g.roundRect(-24, -88, 48, 90, 8); g.fill(); g.strokeStyle = '#4a4f58'; g.lineWidth = 2; g.stroke();
  const f = .75 + .25 * Math.sin(t * 7); g.fillStyle = rgba('#8ad0ff', .85 * f); g.beginPath(); g.roundRect(-20, -82, 40, 74, 4); g.fill();
  g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 3; i++) g.fillRect(-14, -74 + i * 18, 28 - (i % 2) * 8, 8);
  g.save(); g.globalCompositeOperation = 'lighter'; const rg = g.createRadialGradient(0, -44, 4, 0, -44, 120); rg.addColorStop(0, 'rgba(120,200,255,.28)'); rg.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = rg; g.fillRect(-130, -170, 260, 260); g.restore(); g.restore();
};
function glassShape(g, full, t) {
  const lv = full ? 1 : 0, top = -92, bot = 6, w1 = 25, w0 = 19;
  g.beginPath(); g.moveTo(-w1, top); g.lineTo(-w0, bot); g.quadraticCurveTo(0, bot + 8, w0, bot); g.lineTo(w1, top); g.closePath();
  if (lv) { g.save(); g.clip(); const wy = top + 14 + Math.sin(t * 3) * 1.2, wg = g.createLinearGradient(0, wy, 0, bot); wg.addColorStop(0, 'rgba(140,210,245,.85)'); wg.addColorStop(1, 'rgba(70,150,210,.9)'); g.fillStyle = wg; g.fillRect(-40, wy, 80, 120); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(0, wy, w1 - 3, 4, 0, 0, TAU); g.fill(); g.restore(); }
  g.beginPath(); g.moveTo(-w1, top); g.lineTo(-w0, bot); g.quadraticCurveTo(0, bot + 8, w0, bot); g.lineTo(w1, top); g.fillStyle = lv ? 'rgba(220,240,255,.12)' : 'rgba(220,240,255,.18)'; g.fill();
  g.strokeStyle = 'rgba(235,248,255,.85)'; g.lineWidth = 2.6; g.stroke(); g.beginPath(); g.ellipse(0, top, w1, 5, 0, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-w1 + 7, top + 12); g.lineTo(-w0 + 5, bot - 12); g.stroke();
}
PROPS.glassF = function (g, S, t) { glassShape(g, true, t); };
PROPS.glassE = function (g, S, t) { glassShape(g, false, t); };
PROPS.files = function (g, S, t) {
  const cols = ['#c9a85a', '#8aa0b8', '#b8786a', '#9ab88a'];
  for (let i = 0; i < 4; i++) { g.save(); g.translate(0, -i * 14 - 6); g.rotate((i - 1.5) * .04); g.fillStyle = cols[i]; g.fillRect(-46, -12, 92, 14); g.strokeStyle = 'rgba(30,20,10,.55)'; g.lineWidth = 2; g.strokeRect(-46, -12, 92, 14); g.fillStyle = '#f2ecdc'; g.fillRect(-42, -6, 84, 4); g.restore(); }
};
PROPS.chai = function (g, S, t) {
  g.fillStyle = '#e8e0cc'; g.beginPath(); g.moveTo(-20, -44); g.lineTo(-15, -2); g.lineTo(15, -2); g.lineTo(20, -44); g.closePath(); g.fill(); g.strokeStyle = '#8a6a3a'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#a8662a'; g.beginPath(); g.ellipse(0, -44, 20, 4, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 3; g.lineCap = 'round';
  for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 8, -52); g.bezierCurveTo(i * 8 + 8 * Math.sin(t * 2 + i), -66, i * 8 - 8 * Math.sin(t * 2.4 + i), -80, i * 8 + 4 * Math.sin(t * 2), -96); g.stroke(); }
};
