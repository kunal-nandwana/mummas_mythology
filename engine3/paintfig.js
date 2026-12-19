/* =====================================================================
   engine3/paintfig.js: PAINTED profile figures (PF), part of the painted pack (Dec 2026).
   A real skeleton (hip, 2-part spine, neck, head, 2 arms, 2 legs) drawn as brushed shapes with a lit side and a rim light.
   They plug into the normal cast list:
     {c:CAST.ira, x, y(feet), s, flip, pose:'pStand', acts:[[t,'pSlump',1]], walk:1, talk:true,
      opt:{item:'phone', lit:{x:1,y:-.3,col:'#9fd8ff',k:.7}, amb:'#141a30', shadow:false}}
   Figures face +x (right); flip:true faces left. Limb angles: 0 = hangs straight down, + swings FORWARD (towards the face).
   lit.x: +1 = light arrives from the side the figure faces, -1 = from behind it (rim light); lit.y: -1 = from above; lit.k = strength 0..1.
   opt.item: 'phone' | 'pen' | 'book' | 'cup' | 'none'. opt.shadow:false hides the ground shadow. opt.phoneGlow = 0..1.
   opt.item also: 'marker'. Learning pack: CAST.aarav (glasses, rust kurta), CAST.sirji (teacher). Pose parameters (POSES pStand, pSlump, pSit..., all keys are listed in POSE_DEF below).
   ===================================================================== */
Object.assign(POSE_DEF, { py: 0, px: 0, hunch: 0, nk: 0, n1: 6, n2: 8, f1: 4, f2: 6, l1: 0, l2: 0, m1: 0, m2: 0, eo: 1, gx: 0, gy: 0, mo: 0, grip: 0, fgrip: 0, br: 0 });
const SIT = { py: 178, l1: 86, l2: 2, m1: 90, m2: 4 }, CROSS = { py: 338, px: -8, l1: 76, l2: -84, m1: 62, m2: -88 };
Object.assign(POSES, {
  pStand: mkPose({}),
  pSlump: mkPose({ lean: 6, hunch: 16, nk: 20, n1: 12, n2: 10, f1: 8, f2: 8, eo: .7, mo: -.4, br: .5 }),
  pSit: mkPose(Object.assign({ lean: 3, hunch: 6, nk: 6, n1: 26, n2: 66, f1: 22, f2: 70, mo: -.1 }, SIT)),
  pSitWork: mkPose(Object.assign({ lean: 10, hunch: 12, nk: 14, n1: 40, n2: 98, f1: 34, f2: 96, eo: .85, gy: .6 }, SIT)),
  pSitWrite: mkPose(Object.assign({ lean: 16, hunch: 16, nk: 22, n1: 44, n2: 104, f1: 30, f2: 80, eo: .8, gy: .8, grip: 1 }, SIT)),
  pSitPhone: mkPose(Object.assign({ lean: 8, hunch: 22, nk: 26, n1: 46, n2: 128, f1: 40, f2: 120, eo: .8, gy: .9, grip: 1, fgrip: 1 }, SIT)),
  pSitBack: mkPose(Object.assign({ lean: -8, hunch: -4, nk: -4, n1: 14, n2: 40, f1: 12, f2: 36, eo: .8, mo: .15 }, SIT)),
  pSitLook: mkPose(Object.assign({ lean: 2, hunch: 2, nk: -10, n1: 20, n2: 60, f1: 18, f2: 64, gy: -.4 }, SIT)),
  pSitLost: mkPose(Object.assign({ lean: 6, hunch: 14, nk: 10, n1: 30, n2: 86, f1: 28, f2: 80, eo: .7, gy: -.1, gx: .3, mo: -.25, br: .6 }, SIT)),
  pSitSlump: mkPose(Object.assign({ lean: 14, hunch: 30, nk: 34, n1: 40, n2: 100, f1: 30, f2: 96, eo: .25, mo: -.5, br: .6 }, SIT)),
  pSitBook: mkPose(Object.assign({ lean: 6, hunch: 12, nk: 24, n1: 44, n2: 112, f1: 40, f2: 108, grip: 1, fgrip: 1, eo: .75, gy: .85 }, SIT)),
  pStandPhone: mkPose({ lean: 3, hunch: 18, nk: 28, n1: 38, n2: 128, f1: 30, f2: 120, grip: 1, fgrip: 1, eo: .8, gy: .9 }),
  pLook: mkPose({ lean: -2, nk: -14, gy: -.5, mo: .1, br: -.2 }),
  pLookUp: mkPose({ lean: -4, hunch: -4, nk: -26, gy: -.8, mo: .15, br: -.3 }),
  pReach: mkPose({ lean: 8, nk: -8, n1: 78, n2: 100, f1: 20, f2: 24, gy: -.2, br: -.2 }),
  pReachUp: mkPose({ lean: 4, nk: -22, n1: 148, n2: 160, f1: 10, f2: 14, gy: -.7, mo: .1, br: -.3 }),
  pHoldBook: mkPose({ lean: 3, hunch: 8, nk: 20, n1: 48, n2: 118, f1: 44, f2: 112, grip: 1, fgrip: 1, eo: .75, gy: .8 }),
  pCross: mkPose(Object.assign({ lean: 0, hunch: 2, n1: 20, n2: 80, f1: 18, f2: 84, eo: .08, mo: .12, br: -.1 }, CROSS)),
  pCrossOpen: mkPose(Object.assign({ lean: 0, hunch: 2, n1: 20, n2: 80, f1: 18, f2: 84, eo: 1, mo: .15, br: -.1 }, CROSS)),
  pBlank: mkPose({ nk: 2, eo: .6, mo: -.15, br: .2, n1: 3, n2: 5, f1: 3, f2: 5 }),
  pTired: mkPose({ lean: 10, hunch: 24, nk: 24, n1: 6, n2: 6, f1: 10, f2: 8, eo: .45, mo: -.5, br: .6 }),
  pRelief: mkPose({ lean: -3, hunch: -6, nk: -6, n1: 10, n2: 8, f1: 8, f2: 8, eo: .85, mo: .55, br: -.2 }),
  pWatch: mkPose({ lean: 4, nk: 6, n1: 30, n2: 50, f1: 24, f2: 40, gy: .15, gx: .2, mo: .05 }),
  pPoint: mkPose({ lean: 2, nk: -4, n1: 86, n2: 88, f1: 10, f2: 14, br: -.1 }),
});

const PF = {};
const dirv = a => [Math.sin(a * Math.PI / 180), Math.cos(a * Math.PI / 180)]; /* limb direction: 0 = down, + = forward */
const addv = (p, d, L) => [p[0] + d[0] * L, p[1] + d[1] * L];

/* outline of a tapered limb along points P with widths W */
function pfOutline(P, W, nocap) {
  const L = [], R = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    L.push([P[i][0] + nx * W[i] / 2, P[i][1] + ny * W[i] / 2]); R.push([P[i][0] - nx * W[i] / 2, P[i][1] - ny * W[i] / 2]);
  }
  /* round cap at the end */
  const e = P[P.length - 1], pe = P[P.length - 2] || P[0], ang = Math.atan2(e[1] - pe[1], e[0] - pe[0]), cap = [];
  for (let k = 1; k < 4; k++) { const a = ang - Math.PI / 2 + k * Math.PI / 4; cap.push([e[0] + Math.cos(a) * W[W.length - 1] / 2, e[1] + Math.sin(a) * W[W.length - 1] / 2]); }
  return L.concat(nocap ? [] : cap, R.reverse());
}
/* fill a shape: base colour with shadow on the side away from the light, a lit tone on the near side and a thin rim light.
   pathFn(g) must build the path (it is called more than once). bb = [cx, cy, radius] of the shape. */
function pfFill(g, S, base, bb, pathFn, o = {}) {
  const L = S.lit, ln = Math.hypot(L.x, L.y) || 1, ux = L.x / ln, uy = L.y / ln, [cx, cy, rad] = bb, k = L.k * (o.k ?? 1);
  const gr = g.createLinearGradient(cx - ux * rad, cy - uy * rad, cx + ux * rad, cy + uy * rad);
  gr.addColorStop(0, shade(mixc(base, S.amb, .3), o.dark ?? -.4)); gr.addColorStop(.5, base); gr.addColorStop(1, mixc(shade(base, .1), L.col, .5 * k));
  pathFn(g); g.fillStyle = gr; g.fill();
  if (o.line !== false) { g.lineJoin = 'round'; g.strokeStyle = rgba(S.line, o.lineA ?? .5); g.lineWidth = o.lineW ?? 2.4; g.stroke(); }
  if (k > .02 && o.rim !== false) { g.save(); pathFn(g); g.clip(); g.translate(-ux * (o.rimD ?? 4), -uy * (o.rimD ?? 4)); pathFn(g); g.strokeStyle = rgba(L.col, .6 * k); g.lineWidth = o.rimW ?? 8; g.stroke(); g.restore(); }
}
const pfBB = pts => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; pts.forEach(p => { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); return [(x0 + x1) / 2, (y0 + y1) / 2, Math.max(10, Math.hypot(x1 - x0, y1 - y0) / 2)]; };
function pfLimb(g, S, P, W, base, o) { const ol = pfOutline(P, W, o && o.nocap); pfFill(g, S, base, pfBB(ol), gg => { gg.beginPath(); PT.smoothClosed(gg, ol); }, o); }
function pfShape(g, S, pts, base, o) { pfFill(g, S, base, pfBB(pts), gg => { gg.beginPath(); PT.smoothClosed(gg, pts); }, o); }

/* hand at wrist p, forearm direction angle a (deg); a closed grip is a small fist, an open hand has a palm and a thumb */
function pfHand(g, S, p, a, grip, sk, sc = 1) {
  g.save(); g.translate(p[0], p[1]); g.rotate(-a * Math.PI / 180); /* local +y points along the forearm */
  const h = (grip ? 17 : 30) * sc, w = (grip ? 17 : 14) * sc;
  pfFill(g, S, sk, [0, h * .4, 30], gg => { gg.beginPath(); gg.ellipse(0, h * .45, w, h, 0, 0, TAU); }, { rim: false, lineW: 2 });
  pfFill(g, S, sk, [0, 0, 20], gg => { gg.beginPath(); gg.ellipse(w * .75, h * .25, 6 * sc, (grip ? 12 : 18) * sc, grip ? -.9 : -.35, 0, TAU); }, { rim: false, lineW: 1.8 });
  g.restore();
}

/* ---- the head (head-local units, origin = head centre, the face looks towards +x) ---- */
const PF_HEAD = [[-8, -58], [28, -53], [46, -36], [51, -19], [47, -7], [64, 12], [52, 18], [53, 25], [58, 31], [52, 37], [52, 49], [40, 60], [10, 60], [-18, 44], [-40, 30], [-54, 2], [-46, -38]];
const PF_HEAD_F = PF_HEAD.map((p, i) => i === 5 ? [60, 11] : i === 10 ? [49, 49] : i === 11 ? [36, 59] : i === 4 ? [46, -6] : p);
function pfHead(g, S, def, P, t, talk) {
  const sk = def.skin, eo = clamp(P('eo') - (S.blink ? .95 : 0), 0, 1), fem = !!def.fem, hp = fem ? PF_HEAD_F : PF_HEAD, hair = def.hair, hc = hair.col;
  /* back hair mass */
  if (hair.style === 'braid') pfShape(g, S, [[-4, -64], [-50, -46], [-66, -2], [-60, 34], [-36, 48], [-12, 22], [8, -20]], shade(hc, -.1), { rim: true, rimW: 5 });
  if (hair.style === 'short') pfShape(g, S, [[-6, -62], [-48, -44], [-58, -6], [-48, 18], [-24, 12], [4, -22]], shade(hc, -.1), { rim: true, rimW: 5 });
  pfFill(g, S, sk, [0, 0, 70], gg => { gg.beginPath(); PT.smoothClosed(gg, hp); }, { rimW: 6, dark: -.34 });
  /* ear, cheek warmth, nose shade */
  pfFill(g, S, shade(sk, -.1), [-10, 8, 16], gg => { gg.beginPath(); gg.ellipse(-10, 8, 9, 14, .15, 0, TAU); }, { rim: false, lineW: 1.6 });
  PT.glow(g, 26, 30, 28, '#d0603c', .15);
  g.beginPath(); g.moveTo(46, -2); g.quadraticCurveTo(56, 8, 54, 16); g.strokeStyle = rgba(shade(sk, -.45), .5); g.lineWidth = 3; g.stroke();
  /* eye */
  const gx = P('gx'), gy = P('gy'), ey = -8, ex = 27;
  g.beginPath(); g.moveTo(14, ey + 1); g.quadraticCurveTo(26, ey - 10 * eo - 1, 40, ey + 1); g.quadraticCurveTo(26, ey + 6 * eo + 1, 14, ey + 1); g.closePath();
  if (eo > .14) { g.save(); g.fillStyle = '#efe6d6'; g.fill(); g.clip(); g.beginPath(); g.arc(ex + 4 + gx * 4, ey + gy * 3.2, 6.8, 0, TAU); g.fillStyle = def.eye || '#1c120c'; g.fill(); g.beginPath(); g.arc(ex + 6 + gx * 4, ey + gy * 3.2 - 2.2, 1.9, 0, TAU); g.fillStyle = 'rgba(255,255,255,.85)'; g.fill(); g.restore(); }
  g.beginPath(); g.moveTo(13, ey + 1.5); g.quadraticCurveTo(26, ey - 11 * eo - 2 + (eo < .15 ? 9 : 0), 41, ey + 2); g.strokeStyle = '#140c08'; g.lineWidth = fem ? 3.6 : 3.2; g.lineCap = 'round'; g.stroke();
  if (def.glasses) { g.save(); g.strokeStyle = def.glasses === true ? '#1a1410' : def.glasses; g.lineWidth = 3.4; g.beginPath(); g.ellipse(28, ey + 2, 19, 16, 0, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(9, ey + 1); g.lineTo(-14, ey - 2); g.stroke(); g.fillStyle = 'rgba(200,230,255,.16)'; g.fill(); g.restore(); }
  const br = P('br'); g.beginPath(); g.moveTo(11, ey - 14 - br * 4); g.quadraticCurveTo(27, ey - 22 - (br < 0 ? -br * 7 : 0), 44, ey - 16 + br * 4); g.strokeStyle = shade(hc, -.05); g.lineWidth = def.brow || 4.4; g.stroke();
  /* mouth */
  const mo = P('mo'), mx = 53, my = 38, op = talk ? .5 + .5 * Math.sin(t * 17) : 0;
  g.beginPath(); g.moveTo(mx - 11, my + 1 - mo * 2); g.quadraticCurveTo(mx - 2, my + 3 + op * 7 - mo * 2, mx + 2, my - mo * 5); g.strokeStyle = fem ? '#8a2f3a' : '#4a1c14'; g.lineWidth = fem ? 4.2 : 3.2; g.stroke();
  if (op > .3) { g.beginPath(); g.ellipse(mx - 5, my + 5, 5, 2 + op * 3.5, 0, 0, TAU); g.fillStyle = '#2a0c0c'; g.fill(); }
  /* hair on top of the head */
  if (hair.style === 'short') pfShape(g, S, [[-12, -66], [30, -62], [50, -42], [42, -31], [24, -36], [6, -28], [-8, -10], [-22, 4], [-42, 12], [-56, -10], [-52, -44]], hc, { rimW: 6 });
  else if (hair.style === 'braid') { pfShape(g, S, [[-14, -68], [30, -63], [52, -43], [43, -28], [22, -38], [4, -26], [-4, 6], [-22, 28], [-46, 36], [-60, 10], [-60, -30], [-44, -56]], hc, { rimW: 6 }); g.beginPath(); g.moveTo(40, -52); g.quadraticCurveTo(8, -50, -30, -26); g.strokeStyle = rgba(shade(hc, .35), .45); g.lineWidth = 3; g.stroke(); }
}

/* a braid hanging from the nape, swinging with gravity (world space) */
function pfBraid(g, S, from, t, ph, col, tie, len = 9) {
  let p = from.slice(), a = -4 + Math.sin(t * 1.3 + ph) * 3;
  for (let i = 0; i < len; i++) {
    a = -4 + Math.sin(t * 1.35 - i * .5 + ph) * (2 + i * 1.5);
    const d = dirv(a), w = 26 - i * 1.5, q = addv(p, d, 24);
    g.save(); g.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); g.rotate(-a * Math.PI / 180);
    pfFill(g, S, i % 2 ? shade(col, .08) : shade(col, -.12), [0, 0, 20], gg => { gg.beginPath(); gg.ellipse(0, 0, w / 2, 15, 0, 0, TAU); }, { lineW: 1.6, rimW: 4, rimD: 3 }); g.restore(); p = q;
  }
  g.beginPath(); g.arc(p[0], p[1] + 3, 7, 0, TAU); g.fillStyle = tie || '#b02a22'; g.fill();
}

/* the things people hold */
function pfItem(g, S, kind, wrist, fa, t, o = {}) {
  if (!kind || kind === 'none') return;
  g.save(); g.translate(wrist[0], wrist[1]); g.rotate(-fa * Math.PI / 180);
  if (kind === 'phone') { /* hand local +y runs along the forearm; the phone is held across the fingers */
    g.translate(8, 30); g.rotate(-.35);
    pfFill(g, S, '#14181f', [0, 0, 50], gg => { gg.beginPath(); gg.roundRect(-20, -38, 40, 76, 7); }, { rim: false, lineW: 2 });
    g.beginPath(); g.roundRect(-17, -35, 34, 70, 5); const gr = g.createLinearGradient(0, -35, 0, 35); gr.addColorStop(0, '#e8f6ff'); gr.addColorStop(1, '#8cc4ee'); g.fillStyle = gr; g.fill();
    g.fillStyle = 'rgba(30,70,120,.35)'; for (let i = 0; i < 3; i++) g.fillRect(-12, -26 + i * 18 + Math.sin(t * 1.5 + i) * 2, 24, 8);
    g.globalCompositeOperation = 'lighter'; PT.glow(g, 0, 0, 300 * (o.phoneGlow ?? 1), '#8fd0ff', .34 * (o.phoneGlow ?? 1));
  } else if (kind === 'pen') { g.translate(4, 30); g.rotate(.9); g.fillStyle = '#16161a'; g.fillRect(-3, -34, 6, 64); g.fillStyle = '#d8b44a'; g.fillRect(-3, -34, 6, 9); g.beginPath(); g.moveTo(-3, 30); g.lineTo(3, 30); g.lineTo(0, 40); g.fill(); }
  else if (kind === 'book') { g.translate(14, 26); g.rotate(-.5); pfFill(g, S, '#7a2f2a', [0, 0, 70], gg => { gg.beginPath(); gg.roundRect(-52, -38, 104, 76, 5); }, { rim: false }); g.fillStyle = '#e8dcc0'; g.fillRect(-48, -34, 48, 68); g.fillStyle = '#d8ccae'; g.fillRect(2, -34, 46, 68); g.strokeStyle = 'rgba(60,40,30,.35)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-42, -24 + i * 10); g.lineTo(-8, -24 + i * 10); g.moveTo(8, -24 + i * 10); g.lineTo(42, -24 + i * 10); g.stroke(); } }
  else if (kind === 'marker') { g.translate(4, 30); g.rotate(.9); g.fillStyle = '#2a2a30'; g.fillRect(-5, -30, 10, 56); g.fillStyle = '#ffe84a'; g.fillRect(-5, -30, 10, 14); g.beginPath(); g.moveTo(-5, 26); g.lineTo(5, 26); g.lineTo(2, 38); g.lineTo(-2, 38); g.fill(); }
  else if (kind === 'cup') { g.translate(10, 28); pfFill(g, S, '#e8e0d0', [0, 0, 30], gg => { gg.beginPath(); gg.roundRect(-16, -20, 32, 40, 5); }, { lineW: 2 }); g.fillStyle = '#6a3a1c'; g.fillRect(-14, -18, 28, 7); }
  g.restore();
}

/* ------------------------------ the figure factory ------------------------------ */
/* def: {skin, fem, hair:{style:'braid'|'short', col}, top:{col, trim, hem}, pants, shoe, scarf:{col}|null, eye, headS, w (body width scale), phase} */
PF.make = def => {
  def = Object.assign({ hem: 96, headS: 1, w: 1.2, phase: 0, shoe: '#1f1a18', pants: '#2a2f3c' }, def);
  const T = def.top, TL = T.col, TT = T.trim || shade(T.col, -.3);
  return { custom: true, pf: true, name: def.name || 'pf', sw: 90, custom(g, c, st) {
    const P = k => st.pose[k] ?? POSE_DEF[k], t = st.t, o = st.opt || {}, wk = st.walkAmt || 0, ph = st.walkPh, W = def.w, FL = (a, b) => lerp(a, b, wk);
    const lit = Object.assign({ x: -.6, y: -.5, col: '#ffd9a0', k: .5 }, o.lit), S = { lit, amb: o.amb || '#1a2036', line: '#120c0a', blink: ((t + def.phase) % 4.7) < .13 };
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha *= 1;
    /* ---- skeleton ---- */
    let l1 = P('l1'), l2 = P('l2'), m1 = P('m1'), m2 = P('m2'), n1 = P('n1'), n2 = P('n2'), f1 = P('f1'), f2 = P('f2'), lean = P('lean'), bob = 0;
    if (wk > .001) {
      const s = Math.sin(ph), s2 = Math.sin(ph + Math.PI), fl = u => 46 * Math.pow(Math.max(0, Math.cos(u)), .8) + 6;
      l1 = FL(l1, 30 * s); l2 = FL(l2, 30 * s - fl(ph)); m1 = FL(m1, 30 * s2); m2 = FL(m2, 30 * s2 - fl(ph + Math.PI));
      n1 = FL(n1, -24 * s); n2 = FL(n2, -24 * s + 14 + 10 * Math.max(0, -s)); f1 = FL(f1, -24 * s2); f2 = FL(f2, -24 * s2 + 14 + 10 * Math.max(0, -s2)); lean += 4 * wk; bob = -Math.abs(Math.cos(ph)) * 9 * wk + 4 * wk;
    }
    const breath = Math.sin(t * 1.15 + def.phase) * 2.2, hip = [P('px'), -370 + P('py') + bob], hunch = P('hunch'), nk = P('nk');
    const wAng = lean, cAng = lean + hunch, waist = addv(hip, [Math.sin(wAng * Math.PI / 180), -Math.cos(wAng * Math.PI / 180)], 105), shoulder = addv(waist, [Math.sin(cAng * Math.PI / 180), -Math.cos(cAng * Math.PI / 180)], 112 + breath);
    const hAng = cAng + nk, neckAng = cAng + nk * .5, neckTop = addv(shoulder, [Math.sin(neckAng * Math.PI / 180), -Math.cos(neckAng * Math.PI / 180)], 40);
    const hs = def.headS, ra = hAng * Math.PI / 180, rot = (x, y) => [x * Math.cos(ra) - y * Math.sin(ra), x * Math.sin(ra) + y * Math.cos(ra)];
    const ap = rot(-14 * hs, 50 * hs), hc = [neckTop[0] - ap[0], neckTop[1] - ap[1]];
    const knee = (h, a1) => addv(h, dirv(a1), 180), ankle = (k, a2) => addv(k, dirv(a2), 160);
    const kN = knee(hip, l1), aN = ankle(kN, l2), kF = knee([hip[0] + 6, hip[1] - 2], m1), aF = ankle(kF, m2);
    const shN = [shoulder[0] + 4, shoulder[1] + 6], shF = [shoulder[0] - 4, shoulder[1] + 4];
    const elN = addv(shN, dirv(n1), 120), wrN = addv(elN, dirv(n2), 104), elF = addv(shF, dirv(f1), 120), wrF = addv(elF, dirv(f2), 104);
    /* ---- ground shadow ---- */
    if (o.shadow !== false) { g.save(); g.translate((aN[0] + aF[0]) / 2 * .6, 6); g.scale(1, .13); const sr = 170, sg = g.createRadialGradient(0, 0, 10, 0, 0, sr); sg.addColorStop(0, 'rgba(0,0,0,.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.beginPath(); g.arc(0, 0, sr, 0, TAU); g.fill(); g.restore(); }
    const FAR = .28;
    const foot = (a, ang, col) => { g.save(); g.translate(a[0], a[1]); g.rotate(ang * Math.PI / 180); pfShape(g, S, [[-18, -10], [8, -16], [34, -6], [64, 14], [60, 31], [-16, 31]], col, { rimW: 5, rim: true }); g.restore(); };
    const leg = (h, k, a, col, shoe, far, ang2) => { const sh = far ? FAR : 0; pfLimb(g, S, [h, k, a], [64 * W, 50 * W, 36 * W], far ? shade(col, -sh) : col, far ? { k: .5 } : {}); foot(a, ang2 * .5, far ? shade(shoe, -sh) : shoe); };
    /* far side first */
    const armP = (s0, e0, w0, far) => { const sl = far ? shade(TL, -FAR) : TL; pfLimb(g, S, [s0, e0, w0], [40 * W, 34 * W, 25 * W], sl, { k: far ? .4 : 1 }); };
    armP(shF, elF, wrF, true); pfHand(g, S, wrF, f2, P('fgrip') > .5, shade(def.skin, -FAR), .95);
    leg(hip, kF, aF, def.pants, def.shoe, true, m2);
    leg(hip, kN, aN, def.pants, def.shoe, false, l2);
    /* kurta hem over the thighs */
    if (T.hem !== 0) { const hl = def.hem * .85, e1 = addv(hip, dirv(l1), hl); pfLimb(g, S, [addv(hip, dirv(l1), -6), e1], [74 * W, 66 * W], TL, { dark: -.35, nocap: true }); const t1 = addv(hip, dirv(m1), hl * .9); }
    /* neck then torso */
    pfLimb(g, S, [addv(shoulder, [0, 0], 0), neckTop], [34, 30], shade(def.skin, -.08), { rim: false });
    const sp = [hip, waist, shoulder], nrm = i => { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(2, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; }; /* front-facing normal (spine points up: front = +x) */
    const nH = nrm(0), nW = nrm(1), nS = nrm(2), fem = def.fem ? 1 : 0, chest = addv(waist, [shoulder[0] - waist[0], shoulder[1] - waist[1]], .5 > 0 ? 1 : 0);
    const mid = [(waist[0] + shoulder[0]) / 2, (waist[1] + shoulder[1]) / 2], nM = [(nW[0] + nS[0]) / 2, (nW[1] + nS[1]) / 2];
    const at = (p, n, off) => [p[0] + n[0] * off, p[1] + n[1] * off];
    const bw = def.tw || 1, torso = [at(shoulder, nS, -30 * bw), at(mid, nM, -40 * bw), at(waist, nW, -33 * bw), at(hip, nH, -48 * bw), at(addv(hip, [0, 1], 24), nH, -40 * bw), at(addv(hip, [0, 1], 24), nH, 40 * bw), at(hip, nH, 40 * bw), at(waist, nW, 31 * bw - fem * 2), at(mid, nM, (42 + fem * 9) * bw), at(shoulder, nS, 32 * bw), at(addv(shoulder, [0, -1], 14), nS, 16)];
    pfShape(g, S, torso, TL, { dark: -.4, rimW: 9 });
    /* a few brushed folds and a trim line */
    g.save(); g.beginPath(); PT.smoothClosed(g, torso); g.clip(); g.lineCap = 'round';
    g.strokeStyle = rgba(shade(TL, -.5), .28); g.lineWidth = 6; [[.18, .1], [.45, -.08], [.72, .12]].forEach(([u, v]) => { const a = at(lerpPt(hip, waist, u), nW, -26), b = at(lerpPt(hip, waist, u + .2), nW, 24 * (1 + v)); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2 + 6, (a[1] + b[1]) / 2 + 10, b[0], b[1]); g.stroke(); });
    g.strokeStyle = rgba(TT, .85); g.lineWidth = 8; g.beginPath(); g.moveTo(...at(addv(shoulder, [0, -1], 10), nS, 26)); g.quadraticCurveTo(...at(mid, nM, 14), ...at(waist, nW, 4)); g.stroke(); g.restore();
    /* head */
    g.save(); g.translate(hc[0], hc[1]); g.rotate(ra); g.scale(hs, hs); pfHead(g, S, def, P, t, st.talk); g.restore();
    /* braid hangs from the nape */
    if (def.hair.style === 'braid') { const nape = rot(-50 * hs, 24 * hs); pfBraid(g, S, [hc[0] + nape[0], hc[1] + nape[1]], t, def.phase, def.hair.col, def.hair.tie); }
    /* scarf (dupatta): a band over the shoulder and a swinging tail */
    if (def.scarf) { const sc = def.scarf.col, sw = Math.sin(t * 1.5 + def.phase); pfLimb(g, S, [at(shoulder, nS, 4), at(mid, nM, -44), at(waist, nW, -48 + sw * 4), addv(at(hip, nH, -52 + sw * 8), [-.06, 1], 70 + sw * 6), addv(at(hip, nH, -50 + sw * 14), [-.1, 1], 150)], [46, 36, 30, 26, 18], sc, { dark: -.4 }); pfLimb(g, S, [at(shoulder, nS, -26), at(shoulder, nS, 30)], [42, 40], shade(sc, .05), { rim: false }); }
    /* near arm and its hand over the body */
    armP(shN, elN, wrN, false);
    pfHand(g, S, wrN, n2, P('grip') > .5, def.skin);
    pfItem(g, S, o.item, wrN, n2, t, o);
    g.restore();
  } };
};
const lerpPt = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];

/* ------------------------------ painted cast ------------------------------ */
CAST.ira = PF.make({ name: 'ira', fem: true, skin: '#a9683f', hair: { style: 'braid', col: '#171110', tie: '#b02a22' }, top: { col: '#c98a2f', trim: '#7a3a22' }, pants: '#232838', shoe: '#2a1d18', scarf: { col: '#a8402c' }, phase: .4, hem: 100 });
CAST.kabir = PF.make({ name: 'kabir', skin: '#b4744a', hair: { style: 'short', col: '#120d0b' }, top: { col: '#5d7391', trim: '#34465e' }, pants: '#2b2a30', shoe: '#1c1816', phase: 1.7, hem: 70, w: 1.28, headS: 1.02 });
/* learning pack (Dec 2026): male leads of desirable-difficulties-long-form */
CAST.aarav = PF.make({ name: 'aarav', skin: '#9a6038', hair: { style: 'short', col: '#0e0b0a' }, top: { col: '#b8643a', trim: '#7a3a22' }, pants: '#2a2a38', shoe: '#1c1612', phase: .9, hem: 70, w: 1.24, headS: 1.0, glasses: true });
CAST.sirji = PF.make({ name: 'sirji', skin: '#a8704a', hair: { style: 'short', col: '#cfcac0' }, top: { col: '#e4dcc8', trim: '#8a7a5a' }, pants: '#3a3630', shoe: '#2a2018', phase: 2.3, hem: 80, w: 1.34, headS: 1.04, glasses: '#6a5a3a', brow: 5 });
