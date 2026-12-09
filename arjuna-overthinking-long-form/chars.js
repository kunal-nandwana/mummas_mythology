'use strict';
/* Character rig, Indian-miniature construction: profile head, broad frontal chest, profile legs.
   Local coords: ground at y=0, up is negative y, +x is the way the figure faces. Height about 520. */
const hex2 = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mixc = (a, b, t) => { const A = hex2(a), B = hex2(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };
function skinGrad(c) { const gr = g.createLinearGradient(-70, -400, 80, -150); gr.addColorStop(0, mixc(c, '#ffffff', .16)); gr.addColorStop(.5, c); gr.addColorStop(1, mixc(c, '#000000', .25)); return gr; }
function arm2(sx, sy, hx, hy, pref, L1 = 98, L2 = 90) {
  let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy); const mx = L1 + L2 - 1;
  if (d > mx) { hx = sx + dx * mx / d; hy = sy + dy * mx / d; dx = hx - sx; dy = hy - sy; d = mx; }
  d = Math.max(d, 24);
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)), mxp = sx + dx * a / d, myp = sy + dy * a / d, px = -dy / d, py = dx / d;
  const c1 = [mxp + px * h, myp + py * h], c2 = [mxp - px * h, myp - py * h];
  const sc = c => c[1] + .6 * pref * (c[0] - sx);
  return { e: sc(c1) > sc(c2) ? c1 : c2, h: [hx, hy] };
}
function leg2(hx, hy, fx, fy, L1 = 130, L2 = 128) {
  let dx = fx - hx, dy = fy - hy, d = Math.hypot(dx, dy); const mx = L1 + L2 - 1; if (d > mx) { fx = hx + dx * mx / d; fy = hy + dy * mx / d; dx = fx - hx; dy = fy - hy; d = mx; }
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)), mxp = hx + dx * a / d, myp = hy + dy * a / d, px = -dy / d, py = dx / d;
  const c1 = [mxp + px * h, myp + py * h], c2 = [mxp - px * h, myp - py * h];
  return { k: c1[0] > c2[0] ? c1 : c2, f: [fx, fy] };
}
const FACE = [[-36, 0], [-34, -22], [-20, -38], [2, -43], [22, -36], [31, -22], [33, -13], [35, -3], [45, 9], [36, 13], [38, 18], [35, 22], [37, 26], [34, 37], [14, 40], [-8, 33], [-26, 23]];
const KIND = {
  arjuna: { skin: PAL.skinA, lower: 'dhoti', cloth: PAL.cloth, band: PAL.verm },
  krishna: { skin: PAL.skinK, lower: 'dhoti', cloth: PAL.ochre, band: PAL.verm },
  modern: { skin: PAL.skinM, lower: 'trousers', cloth: PAL.cloth, band: PAL.ink },
  farmer: { skin: '#6a4630', lower: 'dhoti', cloth: PAL.clothShade, band: PAL.ochre },
};
const POSE0 = { lean: 0, tilt: 0, hipY: -250, shift: 0, shDrop: 0, footF: [26, 0], footB: [-22, 0], handF: [66, -214], handB: [-66, -214], eyes: 'open', smile: 0, sway: 1, bow: 0 };

function fig(o) {
  const { x, y, s = 1, dir = 1, kind = 'arjuna', t = 0 } = o, P = Object.assign({}, POSE0, o.pose || {}), K = KIND[kind], skin = K.skin;
  const dyH = P.hipY, la = P.lean * Math.PI / 180, cs = Math.cos(la), sn = Math.sin(la);
  const up = (px, py) => { const rx = px, ry = py + 250; return [rx * cs - ry * sn + P.shift, rx * sn + ry * cs + dyH]; };
  const sw = (Math.sin(t * 1.6 + 1) * 3 + Math.sin(t * 2.7) * 2) * P.sway, br = Math.sin(t * 1.9) * 1.6;
  // idle breathing: a slow chest rise/fall so held poses never go fully static
  const breathe = Math.sin(t * .95 + (x || 0) * .01) * 2.4;
  const dropY = P.shDrop - breathe;
  // blink: closes briefly every few seconds unless the pose forces eyes open/closed/down
  const blinkCycle = (t + (x || 0) * .013) % 3.4;
  const blinking = P.eyes === 'open' && blinkCycle > 3.18;
  const shF = up(56, -392 + dropY), shB = up(-56, -392 + dropY);
  const aF = arm2(shF[0], shF[1], P.handF[0], P.handF[1], 1), aB = arm2(shB[0], shB[1], P.handB[0], P.handB[1], -1);
  const hipF = [12, dyH], hipB = [-12, dyH];
  const lF = leg2(hipF[0], hipF[1], P.footF[0], P.footF[1]), lB = leg2(hipB[0], hipB[1], P.footB[0], P.footB[1]);
  const neck = up(2, -410 + dropY), hc0 = up(8, -456 + dropY * 1.1);
  g.save(); g.translate(x, y); g.scale(dir * s, s);
  const sk = skinGrad(skin), outl = 'rgba(23,19,15,.9)';
  const modern = K.lower === 'trousers', trous = '#2d2a27', shirt = PAL.cloth;
  const limbCol = (isArm) => (modern && isArm) ? shirt : skin;
  /* --- hand drawing --- */
  const hand = (e, h, col) => { const an = Math.atan2(h[1] - e[1], h[0] - e[0]); blob(h[0] + Math.cos(an) * 8, h[1] + Math.sin(an) * 8, 15, 10, 77, col, 1, an); const th = an + .9; limb([[h[0] + Math.cos(an) * 2, h[1] + Math.sin(an) * 2], [h[0] + Math.cos(th) * 14 + Math.cos(an) * 6, h[1] + Math.sin(th) * 14 + Math.sin(an) * 6]], [8, 6], col, { taper: .3 }); };
  const drawArm = (a, sh, isF) => {
    const col = limbCol(true), wU = modern ? [31, 25] : [28, 21], wL = modern ? [24, 20] : [21, 14];
    limb([sh, a.e], wU, col); limb([a.e, a.h], wL, col);
    if (modern) { /* sleeves end at the wrist: skin hand */ hand(a.e, a.h, skin); }
    else { hand(a.e, a.h, skin); }
    if (!modern && kind !== 'farmer') { // armlet and bangle
      const mx = lerp(sh[0], a.e[0], .55), my = lerp(sh[1], a.e[1], .55), an = Math.atan2(a.e[1] - sh[1], a.e[0] - sh[0]);
      limb([[mx - Math.sin(an) * 14, my + Math.cos(an) * 14], [mx + Math.sin(an) * 14, my - Math.cos(an) * 14]], [8, 8], kind === 'krishna' ? PAL.gold : PAL.bronze, { taper: .2 });
      const bx = lerp(a.e[0], a.h[0], .86), by = lerp(a.e[1], a.h[1], .86), bn = Math.atan2(a.h[1] - a.e[1], a.h[0] - a.e[0]);
      limb([[bx - Math.sin(bn) * 9, by + Math.cos(bn) * 9], [bx + Math.sin(bn) * 9, by - Math.cos(bn) * 9]], [5, 5], PAL.gold, { taper: .2 });
    }
  };
  /* --- far arm, legs --- */
  drawArm(aB, shB, false);
  const legCol = modern ? trous : sk, legW = modern ? [44, 33, 22] : [40, 28, 17];
  const foot = (l, col) => { const f = l.f; limb([[f[0] - 4, f[1] - 22], [f[0] + 6, f[1] - 6], [f[0] + 36, f[1] - 3]], [17, 16, 9], modern ? PAL.ink : col, { taper: .2 }); };
  limb([hipB, lB.k, [lB.f[0], lB.f[1] - 20]], legW, legCol); foot(lB, skin);
  limb([hipF, lF.k, [lF.f[0], lF.f[1] - 20]], legW, legCol); foot(lF, skin);
  /* --- lower garment --- */
  if (K.lower === 'dhoti') {
    const hemY = kind === 'farmer' ? -170 : -92, cut = kind === 'farmer';
    const pts = [[-46, -292], [46, -292], [52, -250], [60, hemY + (cut ? 20 : -78)], [64 + sw * 1.4, hemY], [40 + sw, hemY + 8], [18 + sw, hemY - 4], [0 + sw * .6, hemY + 10], [-20 + sw * .6, hemY - 4], [-42, hemY + 8], [-62 - sw * 1.2, hemY - 2], [-58, hemY - 78], [-52, -250]].map(p => [p[0] + dyH * 0 + (p[1] < -292 ? 0 : 0), p[1] + (dyH + 250)]);
    // when seated/lowered, keep dhoti attached to the pelvis and let it drape
    poly(pts, K.cloth, { stroke: outl, lw: 3, n: 5 });
    const cl = kind === 'krishna' ? '#9a7220' : PAL.clothShade;
    poly([[-46, -292], [-2, -292], [10, hemY - 6 + (dyH + 250) * 0], [-26, hemY + 4], [-58, hemY - 2], [-56, -240]].map(p => [p[0], p[1] + (dyH + 250)]), cl, { alpha: .55, n: 4 });
    for (let i = 0; i < 5; i++) { const ox = -30 + i * 17, fx = ox * 1.15 + sw * (i / 4); S([[ox * .6, -282 + dyH + 250], [ox * .9 + wob(t, i) * 2, (-200 + (hemY + 92) * .3) + dyH + 250], [fx, hemY - 4 + dyH + 250]], { w: 3, seed: 90 + i, alpha: .5, dry: 0, taper: .3 }, 5); }
    limb([[-48, -288 + dyH + 250], [0, -280 + dyH + 250], [50, -290 + dyH + 250]], [17, 17, 17], K.band, { taper: .06, bris: false });
    limb([[6, -282 + dyH + 250], [14 + sw * .5, -236 + dyH + 250], [10 + sw, -190 + dyH + 250]], [12, 10, 5], K.band, { taper: .2, bris: false });
  }
  /* --- torso --- */
  const tp = [[-14, -410], [-42, -400], [-58, -388], [-52, -350], [-35, -292], [-44, -252], [44, -252], [35, -292], [50, -350], [58, -388], [42, -400], [14, -410]].map(p => up(p[0], p[1] + (p[1] < -300 ? dropY * (p[1] < -380 ? 1 : .5) : 0)));
  if (modern) {
    poly(tp, shirt, { stroke: outl, lw: 3, n: 5 });
    S([up(-12, -408), up(0, -372), up(12, -408)], { w: 4, seed: 71, alpha: .8, dry: 0, taper: .3 }, 4);
    for (let i = 0; i < 3; i++) S([up(-26 + i * 24, -340), up(-20 + i * 24, -300), up(-24 + i * 24, -262)], { w: 3, seed: 72 + i, alpha: .35, dry: 0, taper: .3 }, 4);
  } else {
    poly(tp, sk, { n: 5 });
    // chest and belly shading, structure hints
    for (const sgn of [-1, 1]) S([up(sgn * 6, -372), up(sgn * 26, -362), up(sgn * 46, -374)], { w: 5, seed: 73 + sgn, alpha: .16, color: '#fff2d0', dry: 0, taper: .35 }, 5);
    S([up(0, -352), up(0, -300), up(1, -262)], { w: 3, seed: 74, alpha: .13, color: '#fff2d0', dry: 0 }, 4);
  }
  /* --- ornaments, scarves --- */
  if (kind === 'arjuna' || kind === 'krishna') {
    const gold = kind === 'krishna' ? PAL.gold : PAL.bronze;
    S([up(-24, -404), up(-16, -372), up(0, -356), up(16, -372), up(24, -404)], { w: 7, seed: 75, color: gold, dry: 0, taper: .1 }, 6);
    const pd = up(0, -352); circ(pd[0], pd[1], 6, kind === 'krishna' ? PAL.goldHi : PAL.verm);
  }
  if (kind === 'arjuna') {
    S([up(-42, -400), up(-10, -340), up(30, -262)], { w: 4, seed: 76, color: '#f3e8cf', alpha: .75, dry: 0, taper: .1 }, 6);
    // angavastra scarf over the shoulders, hanging and swaying
    limb([up(-52, -392), up(-30, -404), up(10, -408), up(48, -394)], [16, 14, 14, 14], PAL.verm, { taper: .1 });
    limb([up(48, -394), [up(60, -340)[0] + sw, up(60, -340)[1]], [up(66, -270)[0] + sw * 2.4, up(66, -270)[1]], [up(58, -190)[0] + sw * 3.2, up(58, -190)[1]]], [15, 13, 12, 6], PAL.verm, { taper: .12 });
  }
  if (kind === 'krishna') { // vaijayanti garland to the knees, uttariya scarf
    limb([up(-34, -402), up(-40, -330), up(-30, -250), [-14 + sw * .5, -168 + dyH + 250]], [8, 8, 9, 9], '#f4e9cf', { taper: .06, bris: false });
    for (let i = 0; i < 7; i++) { const u = up(-34 - 4 * Math.sin(i), -380 + i * 34); circ(u[0] + (i === 0 ? 0 : -2), u[1], 4.5, i % 2 ? PAL.gold : PAL.teal, .95); }
    limb([up(-50, -392), up(-24, -410), up(24, -410), up(56, -394)], [13, 12, 12, 12], PAL.verm, { taper: .1 });
    limb([up(56, -394), [up(70, -330)[0] + sw * 1.5, up(70, -330)[1]], [up(74, -250)[0] + sw * 3, up(74, -250)[1]]], [12, 10, 4], PAL.verm, { taper: .12 });
  }
  if (kind === 'farmer') limb([up(-50, -398), up(0, -380), up(44, -330), up(40, -270)], [12, 11, 11, 8], PAL.cloth, { taper: .1 });
  /* --- neck and head --- */
  limb([up(2, -396), [neck[0] + 2, neck[1] - 6], [hc0[0] - 2, hc0[1] + 28]], [34, 28, 26], sk, { taper: .08, bris: false });
  const idleTilt = Math.sin(t * .7 + (x || 0) * .02) * 1.1; // slow head wobble so held poses keep breathing
  g.save(); g.translate(hc0[0], hc0[1]); g.rotate((P.tilt + P.lean * .35 + idleTilt) * Math.PI / 180);
  const hairCol = kind === 'krishna' ? '#0e1226' : PAL.ink;
  // hair behind
  if (kind === 'arjuna') { limb([[-20, -32], [-44, 0], [-50, 46], [-40, 80]], [32, 28, 22, 8], hairCol, { taper: .1, bris: false }); blob(-20, -50, 18, 17, 55, hairCol); }
  if (kind === 'krishna') { limb([[-20, -30], [-42, 6], [-42, 50]], [28, 24, 8], hairCol, { taper: .1, bris: false }); }
  poly(FACE, sk, { n: 5 });
  // face details
  const closed = P.eyes === 'closed' || blinking, down = P.eyes === 'down';
  if (closed || down) S([[14, -7 + (down ? 2 : 0)], [21, -4 + (down ? 2 : 0)], [29, -7 + (down ? 2 : 0)]], { w: 3, seed: 61, color: '#0b0907', dry: 0, taper: .3, alpha: .95 }, 4);
  else { poly([[13, -6], [21, -10], [30, -7], [21, -3]], '#f3e8cf', { n: 4 }); circ(22, -6.5, 2.8, '#0b0907'); }
  S([[10, -17], [21, -20], [32, -15]], { w: 3.4, seed: 62, color: '#0b0907', dry: 0, taper: .3, alpha: .9 }, 4);
  const sm = P.smile; S([[31, 21 - sm * 1], [36, 22 + sm * 2.5], [40, 20 - sm * 3]], { w: 2.6, seed: 63, color: '#0b0907', dry: 0, taper: .3, alpha: .8 }, 4);
  if (kind !== 'modern') circ(-3, 12, 5.5, PAL.gold, .95);   // earring
  if (kind === 'arjuna') {
    poly([[-27, -30], [-25, -58], [-13, -52], [-9, -86], [2, -58], [13, -92], [19, -58], [31, -64], [31, -32]], PAL.bronze, { stroke: outl, lw: 2.5, n: 4 });
    limb([[-28, -34], [2, -38], [32, -34]], [10, 10, 10], PAL.gold, { bris: false, taper: .05 }); circ(2, -38, 4.5, PAL.verm);
  } else if (kind === 'krishna') {
    poly([[-24, -36], [-21, -58], [-7, -52], [2, -72], [11, -52], [25, -56], [29, -36]], PAL.gold, { stroke: outl, lw: 2.5, n: 4 });
    limb([[-26, -36], [2, -40], [30, -36]], [8, 8, 8], PAL.goldHi, { bris: false, taper: .05 });
    limb([[0, -70], [-12, -104], [-34, -128]], [4, 4, 3], PAL.teal, { bris: false, taper: .1 });
    blob(-36, -134, 15, 10, 56, PAL.teal, 1, -.9); blob(-36, -134, 9, 6, 57, PAL.goldHi, 1, -.9); blob(-36, -134, 4.5, 3.5, 58, PAL.indigo, 1, -.9);
    S([[22, -34], [26, -24], [20, -16]], { w: 4, seed: 59, color: hairCol, dry: 0, taper: .3 }, 4);   // curl on the forehead
  } else if (kind === 'modern') {
    poly([[-37, -2], [-36, -26], [-20, -42], [4, -48], [24, -40], [31, -26], [20, -30], [6, -26], [-12, -14], [-24, 6]], PAL.ink, { n: 4 });
  } else if (kind === 'farmer') {
    poly([[-38, -8], [-34, -40], [-12, -58], [18, -54], [34, -34], [36, -20], [10, -24], [-14, -18], [-30, 4]], PAL.cloth, { stroke: outl, lw: 2.5, n: 4 });
    for (let i = 0; i < 4; i++) S([[-30 + i * 2, -36 + i * 9], [0, -46 + i * 9], [30, -34 + i * 8]], { w: 2.6, seed: 64 + i, alpha: .5, dry: 0, taper: .3 }, 4);
    blob(-38, -26, 12, 14, 67, PAL.cloth, 1); // knot of turban
  }
  g.restore();
  /* --- front arm on top --- */
  drawArm(aF, shF, true);
  g.restore();
  const WP = p => [x + dir * s * p[0], y + s * p[1]];
  return { head: WP(hc0), handF: WP(aF.h), handB: WP(aB.h), elbowF: WP(aF.e), elbowB: WP(aB.e), shF: WP(shF), shB: WP(shB), neck: WP(neck), hip: WP([0, dyH]), footF: WP(lF.f), footB: WP(lB.f), chest: WP(up(0, -350)), top: WP([hc0[0], hc0[1] - 70]) };
}
const walkPose = (ph, stride = 62, lift = 22) => ({ footF: [26 + Math.sin(ph) * stride, -Math.max(0, Math.cos(ph)) * lift], footB: [-22 - Math.sin(ph) * stride, -Math.max(0, -Math.cos(ph)) * lift], handF: [66 - Math.sin(ph) * 26, -214 - Math.abs(Math.sin(ph)) * 8], handB: [-66 + Math.sin(ph) * 26, -214 - Math.abs(Math.sin(ph)) * 8], hipY: -250 + Math.abs(Math.cos(ph)) * 5 });
