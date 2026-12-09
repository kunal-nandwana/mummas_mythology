'use strict';
/* Arjuna and the overthinking mind. Scenes in script order; durations come from caption word counts
   (about 2.6 words per second, plus 0.35 s per caption). Retime later against the real voice-over. */
const GY = 850;
const U = (lt, sc) => clamp(lt / sc.dur);
const LIGHT = '#d8cdb0';
const _sc = [];
function scene(id, text, o) { _sc.push(Object.assign({ id, text }, o)); }
function wrap(s) {
  const w = s.split(' '); if (s.length <= 52 || w.length < 6) return [s];
  let acc = 0, best = 0, bd = 1e9;
  for (let i = 0; i < w.length - 1; i++) { acc += w[i].length + 1; const d = Math.abs(acc - s.length / 2); if (d < bd) { bd = d; best = i; } }
  return [w.slice(0, best + 1).join(' '), w.slice(best + 1).join(' ')];
}
function finish() {
  let t = 0; const caps = [];
  for (const sc of _sc) {
    sc.start = t; let a = t;
    for (const ch of sc.text) {
      const tx = typeof ch === 'string' ? ch : ch.t, d = (typeof ch === 'object' && ch.d) || tx.split(/\s+/).length / 2.6 + .35;
      caps.push({ a: a + .1, b: a + d - .05, lines: wrap(tx) }); a += d;
    }
    sc.dur = (a - t) + (sc.pad || 0); t += sc.dur;
    const z = sc.zoom || [1, 1.06, 960, 540];
    if (!sc.cam) sc.cam = lt => [lerp(z[0], z[1], E.smooth(clamp(lt / sc.dur))), z[2] + (z[4] || 0) * clamp(lt / sc.dur), z[3]];
    SCENES.push(sc);
  }
  setTimeline(t, caps);
}
function darkBG(a = '#0c0f20', b = '#1a1f38') { const gr = g.createLinearGradient(0, -300, 0, 1400); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(-W, -H, 3 * W, 3 * H); }
function diya(x, y, t, s = 1, lit = 1) {
  if (lit > 0) glowAt(x, y - 30 * s, 190 * s * lit, '255,190,90', .45 * lit);
  poly([[-34, -18], [34, -18], [28, -2], [0, 6], [-28, -2]].map(p => [x + p[0] * s, y + p[1] * s]), PAL.bronze, { stroke: 'rgba(23,19,15,.9)', lw: 2.5, n: 4 });
  if (lit > 0) { const f = 1 + .12 * Math.sin(t * 9) + .06 * Math.sin(t * 14); blob(x + Math.sin(t * 5) * 2 * s, y - 38 * s, 9 * s * f, 24 * s * f, 31, PAL.gold, lit); blob(x, y - 32 * s, 5 * s, 14 * s * f, 32, PAL.goldHi, lit); }
}
function tangle(x, y, r, t, seed, col = PAL.ink, alpha = .85) {
  for (let k = 0; k < 9; k++) {
    const a0 = hn(seed, k) * 6.28, rot = t * (.6 + hn(seed + 1, k)) * (k % 2 ? 1 : -1), pts = [];
    for (let i = 0; i <= 14; i++) { const a = a0 + i / 14 * 5.2 + rot; const rr = r * (.55 + .45 * Math.sin(i * 1.3 + k)); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * (.7 + .3 * hn(seed + 2, k))]); }
    S(pts, { w: 4, seed: 400 + k, color: col, alpha, taper: .3, dry: 0 }, 6);
  }
}
function bow(x, y, ang, len = 470, col = PAL.ink) {
  g.save(); g.translate(x, y); g.rotate(ang); const h = len / 2;
  S([[-48, -h], [-8, -h * .5], [0, 0], [-8, h * .5], [-48, h]], { w: 13, seed: 11, taper: .12, color: col }, 10);
  limb([[-6, -36], [0, 0], [-6, 36]], [12, 14, 12], PAL.gold, { bris: false });
  line(-48, -h, -48, h, 2, 'rgba(23,19,15,.45)'); g.restore();
}
function horse(x, y, s, t, col, run, a) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const lg = (hx, hy, ph) => { const sw = Math.sin(t * 8 * run + ph) * 26 * run, sl = Math.max(0, Math.cos(t * 8 * run + ph)) * 24 * run; limb([[hx, hy], [hx + sw * .4 + 4, hy * .45 - sl * .6], [hx + sw, -sl]], [17, 11, 8], col, { bris: false, taper: .1 }); };
  lg(-60, -80, a); lg(-40, -80, a + 2.2); lg(70, -80, a + 3.1); lg(88, -78, a + 1);
  S([[-86, -104], [-122, -96 + Math.sin(t * 3 + a) * 6], [-142, -52]], { w: 16, seed: 21, color: col, taper: .1, bris: false }, 8);
  poly([[-92, -92], [-76, -132], [0, -142], [64, -132], [96, -112], [112, -82], [92, -62], [40, -72], [-40, -70], [-88, -60]], col, { n: 5 });
  poly([[70, -125], [100, -176], [128, -190], [146, -168], [124, -122], [100, -88]], col, { n: 4 });
  poly([[128, -190], [168, -166], [190, -134], [176, -124], [150, -142], [134, -152]], col, { n: 4 });
  poly([[122, -190], [130, -216], [140, -190]], col, { n: 2 });
  S([[108, -186], [86, -178], [66, -150]], { w: 11, seed: 22, color: col, taper: .2, bris: false }, 6);
  S([[78, -132], [110, -118], [96, -92]], { w: 6, seed: 23, color: PAL.gold, taper: .2, dry: 0, bris: false }, 6);
  circ(160, -156, 3, PAL.goldHi);
  g.restore();
}
function chariot(x, y, s, t, o = {}) {
  const run = o.run || 0; g.save(); g.translate(x, y); g.scale(s, s);
  if (!o.nohorse) { horse(400, 0, 1.0, t, '#2c231a', run, 1.4); horse(350, 0, 1.04, t, PAL.ink, run, 0); }
  S([[80, -118], [300, -150], [440, -176]], { w: 10, seed: 24, taper: .05 }, 8);
  S([[-62, -200], [-62, -400]], { w: 7, seed: 25, taper: .05 });
  poly([[-62, -396], [70, -370], [-62, -330]], PAL.verm, { stroke: 'rgba(23,19,15,.9)', lw: 2.5, n: 2 });
  circ(-20, -366, 10, PAL.gold);
  poly([[-98, -108], [96, -108], [100, -204], [40, -214], [-98, -200]], PAL.verm, { stroke: 'rgba(23,19,15,.9)', lw: 3, n: 3 });
  S([[-98, -198], [0, -208], [100, -203]], { w: 9, seed: 26, color: PAL.gold, taper: .05, dry: 0 }, 6);
  for (let i = 0; i < 5; i++) S([[-80 + i * 38, -118], [-80 + i * 38, -190]], { w: 3, seed: 27 + i, color: PAL.goldHi, alpha: .55, dry: 0, taper: .3 }, 3);
  const rot = (o.roll || 0), cx = 4, cy = -64, r = 64;
  ring(cx, cy, r, 11, PAL.ink); ring(cx, cy, r - 12, 3, PAL.bronze);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + rot; line(cx, cy, cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6), 4, PAL.ink); }
  circ(cx, cy, 11, PAL.gold);
  g.restore();
  return { yoke: [x + s * 440, y - s * 176], deck: y - s * 108 };
}
function mandala(cx, cy, r, t, a = 1) {
  for (let i = 0; i < 12; i++) {
    const an = i / 12 * 6.283 + t * .06, c = Math.cos(an), sn = Math.sin(an), P = (k, off) => [cx + Math.cos(an + off) * r * k, cy + Math.sin(an + off) * r * k];
    poly([P(.25, 0), P(.65, .2), P(1, 0), P(.65, -.2)], PAL.gold, { alpha: .2 * a, stroke: PAL.gold, lw: 3, strokeAlpha: .85 * a, n: 5 });
  }
  ring(cx, cy, r * 1.14, 3, PAL.gold, a * .7, 18); ring(cx, cy, r * .22, 5, PAL.goldHi, a, 20);
  glowAt(cx, cy, r * 2.2, '255,209,106', .35 * a);
}
function army(x0, x1, y, face, seed) {
  for (let i = 0; i < 46; i++) {
    const x = lerp(x0, x1, i / 45) + (hn(seed, i) - .5) * 24, row = i % 3, yy = y + row * 16, h = 62 + hn(seed + 1, i) * 14, al = .9 - row * .18;
    S([[x, yy], [x, yy - h]], { w: 15, seed: seed + i, alpha: al, taper: .3, bris: false }, 3); circ(x, yy - h - 8, 8.5, PAL.ink, al);
    S([[x + face * 12, yy + 4], [x + face * 12, yy - h - 70]], { w: 3, seed: seed + i, alpha: al, dry: 0 }, 3);
    if (i % 9 === 4) { S([[x - face * 6, yy - h + 10], [x - face * 6, yy - h - 150]], { w: 5, seed: seed + i, alpha: al }, 3); poly([[x - face * 6, yy - h - 150], [x - face * 6 + face * 40, yy - h - 130], [x - face * 6, yy - h - 108]], i % 2 ? PAL.verm : PAL.gold, { alpha: .9, n: 2, sharp: true }); }
  }
}
const mod = (x, y, s, t, pose, extra) => fig(Object.assign({ x, y, s, kind: 'modern', t, pose }, extra));

/* 1. calm outside */
scene('calm', ['If you stepped away from the noise and rush of your day to pause on this video...', 'trust me, it is not a coincidence.'], {
  fadeIn: true, zoom: [1, 1.1, 960, 560],
  draw(lt, sc) {
    sun(1450, 330, 170, .08); clouds(lt, 210, .14, 5, 70, 10); birds(lt, 260, 3, 71, 46); hills(690, .9); ground(lt, GY, E.out(seg(lt, 0, 1.8)));
    diya(1300, GY - 6, lt, 1.2, 1); goldMotes(lt, .6, 1300, GY - 90, 40, 20, 26, 90, 3.4, 81, sc.dur);
    const ph = lt * 1.3;
    mod(840, GY, 1, lt, { tilt: -2 + Math.sin(ph) * 1.4, smile: .8, footF: [22 + Math.sin(ph * .7) * 3, 0], footB: [-20 - Math.sin(ph * .7) * 3, 0], handF: [66 + Math.sin(ph * .9) * 6, -214], handB: [-66 - Math.sin(ph * .9) * 6, -214] });
  }
});

/* 2. storm at night */
scene('storm', ['All of us go through phases where everything on the outside looks calm,', 'yet a storm rages inside our minds that we cannot seem to quiet.', 'Even after lying down at night, thousands of questions —', '"What if things go wrong?", "Will all my hard work actually pay off?" —', 'refuse to let us sleep.'], {
  night: true, dark: () => 1, zoom: [1, 1.12, 800, 560],
  draw(lt, sc) {
    const u = U(lt, sc); darkBG(); stars(lt, 120, 5, .9);
    glowAt(1500, 260, 450, '240,225,180', .22); circ(1500, 260, 88, '#efe2bd', .96); circ(1530, 240, 14, '#d9cba0', .5); circ(1470, 295, 20, '#d9cba0', .4);
    g.fillStyle = '#0b0d1c'; g.fillRect(-W, GY, 4 * W, 500); S([[-60, GY], [900, GY - 3], [2000, GY]], { w: 4, color: '#3a4066', seed: 3, dry: 0 }, 8);
    glowAt(760, 640, 600, '255,180,110', .13);
    const a = mod(760, GY, 1.05, lt, { tilt: 12, lean: 4, handF: [22, -440], handB: [-62, -230], eyes: 'down' });
    window.SCRCOL = LIGHT; scribbles(lt, a.head[0], a.head[1] - 20, E.out(seg(u, .12, .85)), 1, 1.05, 3, 56, .6); window.SCRCOL = null;
    PHRASES.forEach((p, i) => { const st = .2 + i * .1, al = Math.sin(Math.PI * clamp((u - st) / .3)) * .85; if (al > 0) { const an = i * 1.05 + lt * .15; txt(p, a.head[0] + Math.cos(an) * 520 + (i % 2 ? 80 : 0), Math.max(90, a.head[1] - 60 + Math.sin(an) * 250), 34, PAL.paperTxt, { alpha: al }); } });
  }
});

/* 3. the chosen ones */
scene('chosen', ["It is said that millions of people hear Lord Krishna's teachings,", 'yet only a rare few truly understand them and weave them into their daily lives —', 'the ones Krishna chooses Himself.', 'Perhaps this message reached you today for one simple reason:', 'to bring stillness to the noise inside your head.'], {
  zoom: [1, 1.08, 960, 560],
  draw(lt, sc) {
    const u = U(lt, sc); clouds(lt, 180, .1, 4, 72, 8); hills(700, .8); ground(lt, GY);
    for (let i = 0; i < 110; i++) { const gold = i % 17 === 3, x = 40 + hn(7, i) * 1840, y = 40 + hn(8, i) * 440 * (.5 + .5 * hn(9, i)); circ(x, y, 3 + 4 * hn(10, i), gold ? PAL.gold : PAL.ink, (gold ? .45 : .14 + .1 * hn(11, i)) * (.8 + .2 * Math.sin(lt * 2 + i)), gold ? 12 : 0); }
    const sx = 1240, sy = 210, pul = 1 + .15 * Math.sin(lt * 3);
    glowAt(sx, sy, 150 * seg(u, .2, .4) + 40, '255,209,106', .6); circ(sx, sy, 15 * pul, PAL.goldHi, 1, 30);
    const a = mod(900, GY, 1, lt, { tilt: -9, smile: .6, footF: [22, 0], footB: [-20, 0] });
    goldLine([[sx, sy], [1180, 330], [1060, 380], [a.head[0] + 24, a.head[1] - 30]], E.io(seg(u, .3, .62)), 9);
    const h = E.out(seg(u, .62, .85)); halo(a.head[0] + 2, a.head[1] - 6, 98, h, h); goldMotes(lt, sc.dur * .6, a.head[0], a.head[1], 80, 60, 40, 60, 3.2, 83, 6);
  }
});

/* 4. chapter one */
scene('book', ['Have you ever paused to consider what the very first chapter of the Bhagavad Gita is actually about?', 'Most people assume the Gita is a story about war, righteousness, or victory and defeat.'], {
  zoom: [1.0, 1.14, 960, 540],
  draw(lt, sc) {
    const u = U(lt, sc); rays(960, 560, lt, .18 * E.out(seg(u, .1, .6)), 22, 1500);
    g.save(); g.translate(960, 600); g.rotate(-.03); g.translate(-960, -600);
    poly([[535, 800], [950, 845], [1385, 800], [1385, 392], [980, 422], [950, 432], [940, 422], [535, 392]], '#5a3a22', { sharp: true, alpha: .95 });
    poly([[570, 770], [942, 812], [942, 440], [570, 412]], '#f3e8cf', { stroke: 'rgba(23,19,15,.9)', lw: 3, n: 3, sharp: true });
    poly([[978, 812], [1350, 770], [1350, 412], [978, 440]], '#f3e8cf', { stroke: 'rgba(23,19,15,.9)', lw: 3, n: 3, sharp: true });
    for (let i = 0; i < 9; i++) S([[610, 470 + i * 34], [760 + hn(3, i) * 120, 476 + i * 34], [880, 480 + i * 34 - (i % 3)]], { w: 4, alpha: .28, seed: 50 + i, dry: 0, p: seg(u, .05 + i * .02, .4 + i * .02) }, 5);
    txtReveal('अध्याय १', 1164, 560, 74, PAL.ink, E.io(seg(u, .25, .5)), { deva: true });
    txtReveal('अर्जुनविषादयोग', 1164, 660, 54, PAL.verm, E.io(seg(u, .4, .7)), { deva: true });
    goldLine([[1040, 700], [1164, 712], [1290, 700]], E.io(seg(u, .55, .75)), 7);
    g.restore();
    const q = E.out(seg(u, .5, .8)); txt('?', 380, 560, 220, PAL.gold, { alpha: q * .8, glow: 30, glowColor: PAL.goldHi, weight: 700 }); txt('?', 1560, 480, 140, PAL.gold, { alpha: q * .6, glow: 24, glowColor: PAL.goldHi, weight: 700 });
  }
});

/* 5. the silent war */
scene('armies', ['Yet its opening chapter is not about an external battle at all.', "It is about the silent war unfolding inside Arjuna's mind moments before the conch shells blew —", 'what we today call overthinking.'], {
  zoom: [1, 2.7, 960, 700, -30],
  draw(lt, sc) {
    const u = U(lt, sc); blob(960, 330, 120, 120, 3, PAL.verm, .07); hills(620, 1); ground(lt, 800);
    army(60, 760, 790, 1, 100); army(1160, 1860, 790, -1, 200);
    for (let i = 0; i < 16; i++) blob(hn(5, i) * W, 300 + hn(6, i) * 200, 160 + hn(7, i) * 120, 22, 40 + i, PAL.ink, .035);
    const ch = chariot(880, 800, .32, lt, { run: 0, roll: 0 });
    fig({ x: 906, y: ch.deck, s: .23, kind: 'arjuna', t: lt, pose: { tilt: 8, eyes: 'down', handF: [96, -300], handB: [-30, -230] } });
    window.SCRCOL = PAL.ink; scribbles(lt, 915, ch.deck - 100, E.out(seg(u, .4, .95)), seg(u, .35, .6), .2, 5, 30, .8);
  }
});

/* 6a. the greatest archer */
scene('warrior', ['Think about it for a second. Arjuna was no ordinary person.', 'He was the greatest archer of his era, a warrior who had defeated invincible rivals.'], {
  zoom: [1, 1.1, 860, 540],
  draw(lt, sc) {
    const u = U(lt, sc); clouds(lt, 160, .12, 4, 86, 9); hills(690, .9); ground(lt, GY);
    const a = fig({ x: 860, y: GY, s: 1.14, kind: 'arjuna', t: lt, pose: { handF: [112, -336], handB: [-50, -260], lean: -2, tilt: -3, smile: .5, footF: [30, 0], footB: [-26, 0] } });
    bow(a.handF[0] + 6, a.handF[1] + 4, .06, 480);
    const trophies = [[-700, -40, .25], [-520, 60, .32], [-340, -10, .28]];
    trophies.forEach(([dx, dy, p0], i) => { const al = E.out(seg(u, p0, p0 + .22)); if (al <= 0) return; glowAt(a.head[0] + dx, a.head[1] + dy, 60 * al, '255,209,106', .3 * al); circ(a.head[0] + dx, a.head[1] + dy, 10 * al, PAL.gold, .8 * al, 10); });
  }
});

/* 6b. Gandiva slips */
scene('slip', ['Still, standing right in the center of Kurukshetra, a moment arrived when the sheer weight of his own thoughts grew so heavy', 'that the Gandiva bow began slipping from his hands.', 'Emotions overwhelmed him, fear of the future clouded his vision,', 'and his mind came to a complete standstill.'], {
  zoom: [1, 1.14, 860, 560],
  dark: (lt, sc) => E.in(seg(lt / sc.dur, .55, 1)) * .75,
  hud(lt, sc) { vignetteDark(900, 520, E.in(seg(lt / sc.dur, .5, 1)) * .8); },
  draw(lt, sc) {
    const u = U(lt, sc), fu = seg(u, .25, .55); hills(690, .9); ground(lt, GY);
    glowAt(860, 560, 520 * (1 - seg(u, .15, .5)), '255,209,106', .22);
    const hold = [112, -336], drop = [80, -190];
    const hf = [lerp(hold[0], drop[0], E.io(fu)), lerp(hold[1], drop[1], E.io(fu))];
    const a = fig({ x: 860, y: GY, s: 1.12, kind: 'arjuna', t: lt, pose: { handF: hf, shDrop: 14 * E.io(seg(u, .3, .65)), lean: 8 * E.io(seg(u, .35, .75)), tilt: 10 * seg(u, .35, .75), eyes: fu > .5 ? 'down' : 'open', footF: [30, 0], footB: [-26, 0] } });
    const by = fu < .01 ? a.handF[1] : lerp(a.handF[1], GY - 16, fu * fu), bx = lerp(a.handF[0], a.handF[0] + 120, fu);
    bow(bx, by, fu * 1.5, 480);
    scribbles(lt, a.head[0], a.head[1] - 10, E.out(seg(u, .1, .9)), seg(u, .05, .3), 1.1, 9, 54, .8);
  }
});

/* 7. Krishna gives clarity */
scene('clarity', ['Now look closely at what Lord Krishna did in that exact moment.', "Krishna did not pick up the bow on Arjuna's behalf.", 'He did not say, "Close your eyes, Arjuna, and I will fight your battle for you."', 'Instead, Krishna gave him clarity.'], {
  zoom: [1, 1.12, 960, 570],
  draw(lt, sc) {
    const u = U(lt, sc); hills(690, .9); ground(lt, GY); bow(1030, GY - 10, 1.55, 470);
    const ar = fig({ x: 1280, y: GY, s: 1.05, dir: -1, kind: 'arjuna', t: lt, pose: { lean: 10, shDrop: 14, eyes: u > .75 ? 'open' : 'down', handF: [40 + Math.sin(lt * .8) * 4, -190], handB: [-50, -200], tilt: 6 * (1 - seg(u, .7, 1)), footF: [20, 0], footB: [-22, 0] } });
    const kr = fig({ x: 640, y: GY, s: 1.05, kind: 'krishna', t: lt, pose: { lean: -3, shift: 8, tilt: 7 + Math.sin(lt * .6) * 1.5, handF: [108 + Math.sin(lt * .7) * 5, -380], handB: [-40, -250], footF: [8, 0], footB: [-34, 0], smile: 2 } });
    halo(kr.head[0] + 6, kr.head[1] - 4, 100, E.out(seg(u, .1, .4)), E.out(seg(u, .1, .4)));
    const ra = .3 * E.out(seg(u, .55, .85)); if (ra > 0) rays(kr.handF[0], kr.handF[1], lt, ra, 16, 1000);
    glowAt(kr.handF[0], kr.handF[1], 150 * E.out(seg(u, .5, .85)), '255,209,106', .7);
    scribbles(lt, ar.head[0], ar.head[1] - 10, 1 - seg(u, .55, .95), 1 - seg(u, .6, .98), 1.0, 9, 50, .7);
    goldMotes(lt, sc.dur * .6, ar.head[0], ar.head[1] + 40, 90, 120, 50, 70, 3, 85, 5);
  }
});

/* 8. the root */
scene('root', ["He went straight to the root of Arjuna's paralysis and showed him", 'that his suffering did not come from the battlefield in front of him —', 'it came from trying to control outcomes that were never in his hands.'], {
  zoom: [1, 1.1, 960, 560],
  draw(lt, sc) {
    const u = U(lt, sc); hills(690, .9); ground(lt, GY);
    const ox = 1520, oy = 330, pl = 1 + .1 * Math.sin(lt * 2);
    glowAt(ox, oy, 230, '255,209,106', .4); circ(ox, oy, 52 * pl, PAL.gold, .9, 30); txt('?', ox, oy + 26, 80, PAL.ink, { alpha: .6, weight: 700 });
    const reach = 1 - E.io(seg(u, .55, .75));
    const a = fig({ x: 600, y: GY, s: 1.1, kind: 'arjuna', t: lt, pose: { lean: 6 * reach, handF: [lerp(70, 160, reach), lerp(-210, -400, reach)], eyes: u > .72 ? 'down' : 'open', tilt: -4 * reach + 6 * (1 - reach), footF: [30, 0], footB: [-26, 0] } });
    const hx = a.handF[0], hy = a.handF[1], tight = seg(u, .1, .5), snap = seg(u, .52, .6);
    if (snap < 1) {
      const mid = [lerp(hx, ox, .5), lerp(hy, oy, .5) + 70 * (1 - tight) + Math.sin(lt * 20) * 3 * tight];
      const p2 = snap > 0 ? snap : 0;
      S([[hx, hy], [lerp(hx, mid[0], .5), lerp(hy, mid[1], .5)], [mid[0] - 40 * p2, mid[1] + 60 * p2]], { w: 3.5, seed: 44, dry: 0, taper: .1, alpha: 1 - p2 }, 6);
      S([[mid[0] + 40 * p2, mid[1] - 60 * p2], [lerp(mid[0], ox, .5), lerp(mid[1], oy, .5)], [ox, oy]], { w: 3.5, seed: 45, dry: 0, taper: .1, alpha: 1 - p2 }, 6);
    }
    if (u > .6) { const a2 = E.out(seg(u, .6, .9)); glowAt(a.handF[0], a.handF[1] + 20, 130 * a2, '255,209,106', .5); }
  }
});

/* 9. the verse */
scene('verse', ['Right there, Krishna gave humanity its timeless anchor:', { t: 'Karmanye vadhikaraste ma phaleshu kadachana,', d: 4.6 }, { t: "ma karma-phala-hetur bhur ma te sango 'stv akarmani.", d: 5.4 }, 'You have a right to perform your prescribed duty, but you are not entitled to the fruits of your actions.', 'Never let the outcome be your motive, nor become attached to inaction.'], {
  night: true, dark: () => 1, fadeIn: true, zoom: [1, 1.05, 960, 540],
  draw(lt, sc) {
    const u = U(lt, sc); darkBG('#080808', '#14100a'); rays(960, 520, lt, .1 * E.out(seg(u, .05, .3)), 26, 1600);
    glowAt(960, 520, 900, '224,169,58', .28 * E.out(seg(u, .05, .3)));
    ring(960, 520, 430, 2, PAL.gold, .35, 14); ring(960, 520, 450, 1.5, PAL.gold, .25);
    goldLine([[560, 330], [960, 318], [1360, 330]], E.io(seg(u, .08, .2)), 4);
    const o = { deva: true, glow: 28, glowColor: PAL.goldHi };
    txtReveal('कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।', 960, 490, 70, PAL.goldHi, E.io(seg(u, .2, .4)), o);
    txtReveal('मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥', 960, 610, 70, PAL.goldHi, E.io(seg(u, .38, .6)), o);
    goldLine([[560, 690], [960, 702], [1360, 690]], E.io(seg(u, .6, .72)), 4);
    txt('Bhagavad Gita 2.47', 960, 770, 34, PAL.gold, { alpha: E.out(seg(u, .62, .8)) * .85 });
    goldMotes(lt, 1, 960, 600, 700, 200, 90, 60, 4.5, 86, sc.dur - 6);
  }
});

/* 10. worth measured by metrics (puppet strings) / 11. the break */
function metrics(lt, sc, mode) {
  const u = U(lt, sc); clouds(lt, 160, mode ? .06 : .12, 4, 73, 7); hills(700, .8); ground(lt, GY);
  const labels = ['Salary', 'Promotion', 'Grades', 'What people say'], pos = [[470, 290], [760, 190], [1160, 190], [1450, 290]];
  const broke = mode === 1;
  const a = mod(960, GY, 1.05, lt, { tilt: broke ? 10 : -2, shDrop: broke ? 12 * E.io(seg(u, .25, .5)) : 0, eyes: broke && u > .3 ? 'down' : 'open', lean: broke ? 6 * seg(u, .3, .6) : 0, footF: [20, 0], footB: [-20, 0], handF: [66, -214] });
  const crown = [a.head[0] - 6, a.head[1] - 34];
  const anc = [crown, crown, crown, a.handF];
  labels.forEach((l, i) => {
    const st = broke ? 0 : .08 + i * .13, al = broke ? 1 : E.out(seg(u, st, st + .2)); if (al <= 0) return;
    const maxFall = Math.min(760, 760 - pos[i][1]);
    const fall = broke ? E.in(seg(u, .12 + i * .06, .5 + i * .04)) * maxFall : 0, rot = .07 * Math.sin(lt * 1.4 + i) + fall * .0006 * (i % 2 ? 1 : -1);
    const x = pos[i][0], y = pos[i][1] + fall + Math.sin(lt * 1.2 + i) * 6, w = 250, h = 84;
    if (fall < 4) S([[x, y - h / 2], [lerp(x, anc[i][0], .5) + 10, lerp(y - h / 2, anc[i][1], .5) - 40], [anc[i][0], anc[i][1]]], { w: 2.8, seed: 60 + i, dry: 0, taper: .08, alpha: al * (1 - seg(fall, 0, 4)) }, 8);
    g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = al * (1 - seg(fall, 500, 740));
    poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], '#f3e8cf', { stroke: 'rgba(23,19,15,.9)', lw: 3, sharp: true }); circ(0, -h / 2 + 12, 5, PAL.ink);
    txt(l, 0, 14, l.length > 12 ? 30 : 36, PAL.ink, { alpha: 1 }); g.restore();
  });
  if (broke) {
    const c = a.chest, cp = E.out(seg(u, .3, .55));
    glowAt(c[0], c[1], 70 + 120 * cp, '255,209,106', .5 * cp);
    S([[c[0] - 8, c[1] - 70], [c[0] + 14, c[1] - 30], [c[0] - 10, c[1] + 6], [c[0] + 18, c[1] + 46], [c[0] - 2, c[1] + 86]], { w: 6, seed: 66, color: PAL.ink, p: cp, dry: 0, taper: .2 }, 6);
    scribbles(lt, a.head[0], a.head[1] - 10, E.out(seg(u, .45, .98)), seg(u, .4, .6), 1.0, 12, 44, .75);
  }
}
scene('metrics', ["Our biggest struggle today is that we live in a world where a person's worth is measured almost entirely by external metrics —", 'how much money you earn, whether you landed that promotion,', 'what grades appear on a sheet, or what people around you say.'], { zoom: [1, 1.08, 960, 560], draw: (lt, sc) => metrics(lt, sc, 0) });
scene('break', ['When we pour everything into our efforts and the result still falls short of what we hoped for, something inside us breaks.', 'Self-doubt creeps in, and our mind traps itself in endless loops of overthinking.'], {
  zoom: [1, 1.12, 960, 560], dark: (lt, sc) => E.in(seg(lt / sc.dur, .5, 1)) * .6,
  hud(lt, sc) { vignetteDark(960, 520, E.in(seg(lt / sc.dur, .5, 1)) * .55); }, draw: (lt, sc) => metrics(lt, sc, 1)
});

/* 12. value vs expectations */
scene('weight', ['Yet the Bhagavad Gita reveals a completely different truth.', 'Your value is never defined by your results; it is defined by your sincerity and your effort.', 'The real secret is this: people do not grow exhausted from working hard —', 'they grow exhausted from carrying the weight of their expectations.'], {
  zoom: [1, 1.08, 900, 560],
  draw(lt, sc) {
    const u = U(lt, sc); clouds(lt, 170, .12, 4, 74, 9); hills(700, .8); ground(lt, GY);
    const fx = lerp(560, 1280, E.io(u)), ph = lt * 3.2, sk = E.out(seg(u, .5, .62)), load = seg(u, .55, .7);
    const sy = GY - 360 - 700 * (1 - sk), sxx = fx - 82;
    if (u > .48) {
      blob(sxx, sy, 150, 110, 90, '#6b5030', 1); poly([[sxx - 40, sy - 96], [sxx + 40, sy - 98], [sxx + 10, sy - 136], [sxx - 20, sy - 134]], '#6b5030', { n: 3 });
      S([[sxx - 70, sy - 96], [sxx, sy - 76], [sxx + 70, sy - 98]], { w: 6, color: PAL.ink, seed: 91, dry: 0 }, 6);
      txt('expectations', sxx, sy + 8, 22, PAL.paperTxt, { alpha: .95 }); txt('what if...', sxx + 10, sy + 48, 18, PAL.paperTxt, { alpha: .6 });
    }
    const pose = Object.assign(walkPose(ph, 42), { lean: 20 * load, shDrop: 8 * load, tilt: 8 * load, eyes: load > .5 ? 'down' : 'open', smile: 1.5 * (1 - load) });
    const a = fig({ x: fx, y: GY, s: 1.05, kind: 'modern', t: lt, pose });
    const gl = E.out(seg(u, .12, .4)) * (1 - seg(u, .5, .66));
    if (gl > 0) { glowAt(a.chest[0], a.chest[1], 150 + 40 * Math.sin(lt * 3), '255,209,106', .6 * gl); goldMotes(lt, 1.5, a.chest[0], a.chest[1], 60, 80, 36, 60, 3, 87, 8); }
  }
});

/* 13. endless exam */
scene('exam', ['The moment we tie a rigid expectation to every task we perform,', 'daily life stops being lived and turns into an endless exam.', 'We forget how to stay present.', 'We stop enjoying the blessings already sitting right in front of us', 'because our minds are permanently hostage to tomorrow.'], {
  zoom: [1, 1.1, 960, 560],
  draw(lt, sc) {
    const u = U(lt, sc); clouds(lt, 140, .08, 3, 85, 5); hills(560, .5);
    for (let i = -5; i <= 5; i++) S([[960 + i * 40, 520], [960 + i * 260, GY + 30], [960 + i * 440, 1200]], { w: 3, alpha: .22, seed: 30 + i, dry: 0, taper: .05 }, 6);
    for (let i = 6; i >= 1; i--) {
      const k = 1 / (1 + i * .55), y = 520 + (GY - 520) * k, dx = 480 * k;
      for (const sd of [-1, 1]) { const x = 960 + sd * (dx + 40 * k), w = 240 * k, h = 62 * k; poly([[x - w / 2, y - 120 * k], [x + w / 2, y - 120 * k], [x + w / 2, y - 120 * k + h], [x - w / 2, y - 120 * k + h]], '#d9c9a4', { stroke: 'rgba(23,19,15,.8)', lw: 2.5 * k + .5, sharp: true, alpha: .9 }); S([[x - w / 2 + 8 * k, y - 120 * k + h], [x - w / 2 + 8 * k, y]], { w: 5 * k + 1, alpha: .6, seed: 33 + i }, 3); S([[x + w / 2 - 8 * k, y - 120 * k + h], [x + w / 2 - 8 * k, y]], { w: 5 * k + 1, alpha: .6, seed: 34 + i }, 3); poly([[x - 30 * k, y - 120 * k - 3], [x + 30 * k, y - 120 * k - 3], [x + 26 * k, y - 120 * k - 12 * k - 3], [x - 26 * k, y - 120 * k - 12 * k - 3]], '#fff6e0', { alpha: .95, sharp: true }); }
    }
    txt('tomorrow', 960, 500, 34, PAL.ink, { alpha: .3 });
    poly([[1080, 600], [1500, 600], [1500, 660], [1080, 660]], '#d9c9a4', { stroke: 'rgba(23,19,15,.9)', lw: 3, sharp: true }); S([[1110, 660], [1110, GY]], { w: 12, seed: 36 }); S([[1470, 660], [1470, GY]], { w: 12, seed: 37 });
    poly([[1190, 596], [1390, 596], [1380, 560], [1200, 560]], '#fff6e0', { stroke: 'rgba(23,19,15,.8)', lw: 2.5, sharp: true });
    for (let i = 0; i < 5; i++) S([[1215, 574 + i * 0], [1370, 574]].map(p => [p[0], p[1] - i * 0]), { w: 0.1, alpha: 0 });
    const bl = E.out(seg(u, .55, .8));
    if (bl > 0) { diya(1190, 592, lt, .6, bl); circ(1400, 580, 16 * bl, PAL.gold, .95, 18); S([[1400, 596], [1400, 640]], { w: 4, color: PAL.teal, seed: 38, dry: 0 }, 3); goldMotes(lt, sc.dur * .55, 1300, 560, 120, 30, 30, 70, 3.2, 88, 6); }
    const a = mod(780, GY, 1.05, lt, { lean: 10, shDrop: 10, tilt: u < .55 ? 10 : -14, eyes: u < .55 ? 'down' : 'open', handF: [150, -250], handB: [-60, -230], footF: [26, 0], footB: [-22, 0] });
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], di = Math.floor(lt * 1.5) % 7, fl = (lt * 1.5) % 1;
    g.save(); g.translate(1620, 200); g.rotate(.05); poly([[-90, -80], [90, -80], [90, 80], [-90, 80]], '#f3e8cf', { stroke: 'rgba(23,19,15,.9)', lw: 3, sharp: true }); poly([[-90, -80], [90, -80], [90, -50], [-90, -50]], PAL.verm, { sharp: true });
    txt(days[di], 0, 40, 64, PAL.ink, { alpha: 1 - seg(fl, .85, 1) }); g.restore();
    scribbles(lt, a.head[0], a.head[1] - 10, (1 - seg(u, .5, .75)) * E.out(seg(u, .05, .4)), 1, .9, 14, 30, .65);
  }
});

/* 14. the road into mist */
scene('mist', ['Ask yourself honestly for one moment — can you decide what will happen tomorrow morning?', 'Forget tomorrow; can any of us control what unfolds one hour from now, or even ten minutes from now?', { t: 'Not at all.', d: 2.6 }], {
  zoom: [1, 1.1, 960, 580],
  draw(lt, sc) {
    const u = U(lt, sc); hills(560, .7); ground(lt, GY, 1, .5);
    poly([[860, 520], [1060, 520], [1500, GY + 120], [420, GY + 120]], '#d9c9a4', { alpha: .9, sharp: true }); S([[860, 520], [420, GY + 120]], { w: 6, seed: 40, alpha: .8 }, 8); S([[1060, 520], [1500, GY + 120]], { w: 6, seed: 41, alpha: .8 }, 8);
    for (let i = 0; i < 8; i++) { const k = i / 8, y = lerp(540, GY + 100, k * k); S([[lerp(950, 940, k), y], [lerp(970, 980, k), y + 4]], { w: 3 + 8 * k, alpha: .5, seed: 42 + i, dry: 0 }, 2); }
    mod(560, GY, 1.0, lt, { tilt: -4, lean: 3, footF: [20, 0], footB: [-20, 0], handF: [66, -214] });
    const fr = lerp(130, 1150, E.in(u)); const gr = g.createRadialGradient(960, 520, 0, 960, 520, fr);
    gr.addColorStop(0, 'rgba(234,223,195,1)'); gr.addColorStop(.6, 'rgba(234,223,195,.88)'); gr.addColorStop(1, 'rgba(234,223,195,0)'); g.fillStyle = gr; g.fillRect(-W, -H, 3 * W, 3 * H);
    [['tomorrow morning ?', 800, 440, .08], ['one hour from now ?', 1180, 560, .36], ['ten minutes from now ?', 780, 690, .6]].forEach(([s, x, y, st]) => { const al = Math.sin(Math.PI * clamp((u - st) / .34)); if (al > 0) txt(s, x, y, 42, PAL.ink, { alpha: al * .85 }); });
  }
});

/* 15a. one way to break free */
scene('equilibrium', ['There is only one way to break free from overthinking, and that is equilibrium.', 'Picture the entire design of life like this: on one side stands human effort, and on the other stands the Divine.'], {
  zoom: [1, 1.08, 960, 540],
  draw(lt, sc) {
    const u = U(lt, sc); clouds(lt, 160, .1, 4, 87, 7); hills(700, .75); ground(lt, GY);
    const lx = 620, rx = 1300, y0 = 420, ph = lt * 1.1;
    const al = E.out(seg(u, .2, .55));
    mod(lx, GY, 1.0, lt, { tilt: -4, smile: .8, footF: [20, 0], footB: [-20, 0] });
    glowAt(rx, y0, 220 * al, '255,209,106', .45 * al); circ(rx, y0 + Math.sin(ph) * 8, 46 * al, PAL.gold, al, 26);
    goldLine([[lx + 60, y0 + 40], [960, y0 - 30], [rx - 60, y0]], E.io(seg(u, .35, .6)), 6);
    txt('EFFORT', lx, 300, 36, PAL.bronze, { alpha: E.out(seg(u, .1, .3)), weight: 700 });
    txt('THE DIVINE', rx, 300, 36, PAL.gold, { alpha: E.out(seg(u, .3, .5)), weight: 700 });
  }
});

/* 15b. the scale itself */
scene('scale', ["As human beings, we hold authority over only one thing — action.", 'Our dedication, our attitude, and how we respond to life belong to us.', 'Meanwhile, the outcome rests entirely in God\'s hands.'], {
  zoom: [1, 1.06, 960, 560],
  draw(lt, sc) {
    const u = U(lt, sc); clouds(lt, 150, .1, 4, 75, 8); hills(700, .7); ground(lt, GY);
    const ang = lerp(-.2, 0, E.out(seg(u, .12, .5))) + Math.sin(lt * 2.2) * .02 * (1 - seg(u, .12, .6)), cx = 960, cy = 330, L = 340;
    S([[cx, cy], [cx, GY]], { w: 20, seed: 50, taper: .02 }, 4); poly([[cx - 90, GY + 4], [cx + 90, GY + 4], [cx + 50, GY - 24], [cx - 50, GY - 24]], PAL.ink, { n: 2, sharp: true });
    const le = [cx - Math.cos(ang) * L, cy - Math.sin(ang) * L], re = [cx + Math.cos(ang) * L, cy + Math.sin(ang) * L];
    S([le, [cx, cy - 4], re], { w: 16, seed: 51, taper: .03 }, 6); circ(cx, cy, 16, PAL.gold, 1, 14);
    const pan = (e, col, lab, deva, gold) => {
      const py = e[1] + 250; S([e, [e[0] - 120, py - 20]], { w: 3, seed: 52, dry: 0 }, 3); S([e, [e[0] + 120, py - 20]], { w: 3, seed: 53, dry: 0 }, 3);
      poly([[e[0] - 150, py - 20], [e[0] + 150, py - 20], [e[0] + 110, py + 16], [e[0] - 110, py + 16]], PAL.bronze, { stroke: 'rgba(23,19,15,.9)', lw: 3, n: 3 });
      txt(lab, e[0], py + 70, 38, gold ? PAL.bronze : PAL.ink, { alpha: E.out(seg(u, .2, .4)), weight: 700 }); txt(deva, e[0], py + 124, 46, gold ? PAL.gold : PAL.ink, { deva: true, alpha: E.out(seg(u, .3, .5)), glow: gold ? 14 : 0 });
      return py - 20;
    };
    const ly = pan(le, 0, 'ACTION', 'कर्म', false), ry = pan(re, 0, 'OUTCOME', 'फल', true);
    mod(le[0], ly, .3, lt, { footF: [20, 0], footB: [-20, 0], smile: 1 });
    glowAt(re[0], ry - 70, 200, '255,209,106', .6); circ(re[0], ry - 70, 54, PAL.gold, 1, 30); circ(re[0], ry - 70, 30, PAL.goldHi, 1);
    for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283 + lt * .3; line(re[0] + Math.cos(an) * 66, ry - 70 + Math.sin(an) * 66, re[0] + Math.cos(an) * 92, ry - 70 + Math.sin(an) * 92, 4, PAL.gold, .8); }
    if (u > .6) goldMotes(lt, sc.dur * .6, cx, cy + 100, 400, 100, 40, 40, 3, 89, 6);
  }
});

/* 16. farmer */
scene('farmer', ['Think of a farmer who prepares the soil with care, sows the seeds on time, and tends the field faithfully —', 'yet leaves the rain and the harvest to nature.', 'Until you do your part with complete honesty and surrender the result to God,', 'the burden on your mind will never truly lift.'], {
  zoom: [1, 1.08, 960, 580],
  draw(lt, sc) {
    const u = U(lt, sc); sun(1680, 200, 130, .07); hills(660, .9); ground(lt, GY);
    for (let i = 0; i < 6; i++) S([[-40, GY + 28 + i * 24], [900, GY + 22 + i * 24 + (i % 2) * 5], [2000, GY + 28 + i * 24]], { w: 5, alpha: .2, seed: 70 + i, dry: .6, taper: .1 }, 8);
    const walking = u < .46, fx = lerp(380, 1480, E.io(seg(u, 0, .46))), ph = lt * 3;
    for (let i = 0; i < 16; i++) {
      const xi = 480 + i * 66, d = fx - xi; if (d <= 0) continue;
      const gh = clamp(d / 220) * .3 + .7 * E.out(seg(u, .5, .72)), sw = Math.sin(lt * 1.6 + i) * 6 * gh, col = mixc(PAL.ink, PAL.gold, seg(u, .72, .92)), h = 150 * gh;
      S([[xi, GY + 6], [xi + sw * .5, GY - h * .5], [xi + sw, GY - h]], { w: 5, color: col, seed: 100 + i, dry: 0, taper: .2 }, 5);
      S([[xi + sw * .5, GY - h * .45], [xi + sw * .5 + 28 * gh, GY - h * .75]], { w: 4, color: col, seed: 130 + i, dry: 0, taper: .3 }, 3); S([[xi + sw * .5, GY - h * .6], [xi + sw * .5 - 26 * gh, GY - h * .88]], { w: 4, color: col, seed: 160 + i, dry: 0, taper: .3 }, 3);
      if (u > .72) blob(xi + sw, GY - h - 12, 8, 22 * seg(u, .72, .9), 170 + i, PAL.gold, .95, 0);
    }
    const pose = walking ? Object.assign(walkPose(ph, 36), { lean: 16, eyes: 'down', handF: [90 + 60 * Math.sin(lt * 2.2), -250 + 40 * Math.cos(lt * 2.2)], handB: [-40, -200] }) : { handF: [34, -338], handB: [16, -330], tilt: -8, eyes: 'open', smile: 1, footF: [20, 0], footB: [-18, 0] };
    const a = fig({ x: walking ? fx : 1480, y: GY, s: 1.05, kind: 'farmer', t: lt, pose });
    if (walking) for (let j = 0; j < 9; j++) { const age = ((lt * 1.4 + j * .11) % 1), px = a.handF[0] + age * 90, py = a.handF[1] - 40 * age + 150 * age * age; circ(px, py, 3.5, PAL.ink, 1 - age * .3); }
    const rain = seg(u, .62, .74);
    if (rain > 0) {
      for (let i = 0; i < 4; i++) blob(480 + i * 330, 170 + 18 * (i % 2), 240, 56, 180 + i, PAL.ink, .2 * rain);
      for (let j = 0; j < 70; j++) { const x = 100 + hn(1, j) * 1750, y = ((lt * 420 * (.7 + hn(2, j)) + hn(3, j) * 900) % 620) + 220; line(x, y, x - 7, y + 38, 3, PAL.gold, .65 * rain); }
      glowAt(1500, 160, 500 * rain, '255,209,106', .3);
    }
  }
});

/* 17a. the sixty second reset */
scene('sixty', ['So the next time your mind begins spiraling into needless worry', 'and that familiar loop of overthinking starts up again,', 'pause for just sixty seconds and walk through this simple reset:'], {
  zoom: [1, 1.08, 960, 560],
  draw(lt, sc) {
    const u = U(lt, sc); clouds(lt, 160, .1, 4, 76, 8); hills(700, .8); ground(lt, GY);
    const a = mod(620, GY, 1.05, lt, { tilt: 8, handF: [20, -440], eyes: 'down', footF: [22, 0], footB: [-20, 0] });
    const sc2 = 1 - seg(u, .45, .9);
    scribbles(lt, a.head[0], a.head[1] - 10, sc2, 1, 1.0, 21, 50, .75);
    const cx = 1300, cy = 480, p = E.io(seg(u, .35, .95)); ring(cx, cy, 170, 3, PAL.gold, .25 * seg(u, .3, .45));
    halo(cx, cy, 170, p, seg(u, .3, .45)); glowAt(cx, cy, 300, '255,209,106', .22 * seg(u, .35, .6));
    txt('60', cx, cy + 40, 150, PAL.gold, { weight: 700, alpha: E.out(seg(u, .3, .5)), glow: 24, glowColor: PAL.goldHi, italic: false }); txt('seconds', cx, cy + 100, 40, PAL.bronze, { alpha: E.out(seg(u, .4, .6)) });
  }
});

/* 17b. step one */
scene('step1', ['Step one: Close your eyes gently and place your right hand over your heart.'], {
  fadeIn: true, pad: 3.6, zoom: [1, 1.16, 800, 520],
  draw(lt, sc) {
    const u = U(lt, sc); sun(1450, 400, 260, .06, PAL.gold); clouds(lt, 200, .08, 3, 77, 6); hills(720, .7, 1); ground(lt, GY);
    txt('1', 1420, 600, 400, PAL.gold, { alpha: .95 * E.out(seg(u, .05, .3)), glow: 36, glowColor: PAL.goldHi, weight: 700, italic: false }); txt('Hand on heart', 1420, 690, 44, PAL.bronze, { alpha: E.out(seg(u, .25, .5)) });
    const a = mod(800, GY, 1.22, lt, { handF: [18, -340], eyes: 'closed', tilt: 7, smile: 1.5, footF: [22, 0], footB: [-20, 0] });
    const r = E.out(seg(u, .25, .8)); glowAt(a.chest[0] + 8, a.chest[1], 60 + 230 * r, '255,209,106', .6 * r);
  }
});

/* 17c. step two, three breaths */
scene('step2', ['Step two: Take three slow, deep breaths.', { t: 'Breathe in slowly...', d: 4.2 }, { t: 'and let every bit of tension leave with your exhale.', d: 4.8 }], {
  pad: 3.2, zoom: [1, 1.08, 960, 540],
  draw(lt, sc) {
    const u = U(lt, sc); clouds(lt, 200, .08, 3, 78, 6); hills(720, .7, 2); ground(lt, GY);
    const ph = clamp((lt - 1.2) / 13) * 3, f = ph % 1, br = ph >= 3 ? 0 : (1 - Math.cos(f * 6.283)) / 2, r = lerp(95, 185, br);
    const a = mod(600, GY, 1.1, lt, { handF: [18, -340], eyes: 'closed', shDrop: -6 * br, tilt: 4, smile: 1.5, footF: [22, 0], footB: [-20, 0] });
    mandala(1280, 480, r, lt, E.out(seg(u, .02, .12)));
    if (ph < 3 && lt > 1.2) { txt(f < .5 ? 'breathe in' : 'breathe out', 1280, 780, 48, PAL.bronze, { alpha: .9 * Math.sin(Math.PI * ((f * 2) % 1)) }); txt(String(Math.min(3, Math.floor(ph) + 1)), 1280, 490 + 30, 88, PAL.goldHi, { alpha: .75, weight: 700, italic: false, glow: 20 }); }
    goldMotes(lt, 1.2, 1280, 520, 200, 120, 44, 50, 4, 90, 12);
  }
});

/* 17d. step three, affirmation */
scene('step3', ['Step three: Speak quietly to yourself within:', '"These are only my thoughts, and they hold no power over me.', 'My only responsibility is my action, and I will give it my sincerest effort.', 'Everything else I surrender to God — I trust Him completely to take care of me."'], {
  zoom: [1, 1.12, 900, 520],
  draw(lt, sc) {
    const u = U(lt, sc); sun(1500, 380, 240, .07, PAL.gold); clouds(lt, 200, .08, 3, 79, 6); hills(720, .7, 3); ground(lt, GY);
    const a = mod(900, GY, 1.15, lt, { handF: [18, -340], eyes: 'closed', tilt: 6, smile: 2, footF: [22, 0], footB: [-20, 0] });
    window.SCRCOL = PAL.ink; scribbles(lt, a.head[0], a.head[1] - 10, 1 - E.io(seg(u, .08, .6)), 1 - seg(u, .5, .7), 1.0, 31, 40, .6);
    const r = E.out(seg(u, .2, .9)); glowAt(a.chest[0] + 8, a.chest[1], 100 + 260 * r, '255,209,106', .6 * r); halo(a.head[0], a.head[1], 110, E.out(seg(u, .4, .8)), E.out(seg(u, .4, .8)));
    goldMotes(lt, 1, a.head[0], a.head[1] + 20, 150, 150, 70, 60, 4.2, 91, sc.dur - 4);
  }
});

/* 17e. final breath */
scene('exhale', [{ t: 'Take one final deep breath...', d: 4 }, { t: 'and let your shoulders drop.', d: 3.6 }], {
  fadeIn: true, pad: 1, zoom: [1, 1.1, 960, 560],
  draw(lt, sc) {
    const u = U(lt, sc); const rise = E.io(seg(u, 0, 1)); blob(960, lerp(980, 560, rise), 250, 250, 3, PAL.gold, .35); glowAt(960, lerp(980, 560, rise), 700, '255,209,106', .3 * rise); rays(960, lerp(980, 560, rise), lt, .18 * rise, 20, 1500);
    clouds(lt, 190, .07, 3, 80, 5); hills(720, .9, 4); ground(lt, GY);
    const inh = Math.sin(Math.PI * seg(u, .05, .45)), dn = E.io(seg(u, .45, .8));
    mod(960, GY, 1.15, lt, { handF: [66, -214], eyes: u < .7 ? 'closed' : 'open', shDrop: -8 * inh + 14 * dn, tilt: 3, smile: 1 + 2 * seg(u, .7, 1), footF: [22, 0], footB: [-20, 0] });
    goldMotes(lt, 0, 960, 700, 500, 120, 50, 40, 4, 92, sc.dur);
  }
});

/* 18. reins to Krishna */
scene('reins', ['On the battlefield of Kurukshetra, Arjuna placed the reins of his chariot into Lord Krishna\'s hands —', 'and the world knows what followed.'], {
  zoom: [1, 1.2, 860, 560, 100], pad: 2.2,
  draw(lt, sc) {
    const u = U(lt, sc), go = E.io(seg(u, .6, .9)); clouds(lt, 180, .1, 4, 81, 10); hills(690, .9); ground(lt, GY);
    const roll = lt * 4 * go;
    const ch = chariot(620, GY, .95, lt, { run: go, roll }), dk = ch.deck;
    const give = E.io(seg(u, .35, .55)), back = E.io(seg(u, .55, .75));
    const ar = fig({ x: 585, y: dk, s: .72, kind: 'arjuna', t: lt, pose: { handF: [lerp(100, 150, give) - 60 * back, lerp(-230, -270, give) + 70 * back], handB: [-40, -200], eyes: u < .6 ? 'down' : 'closed', shDrop: u < .6 ? 8 : 0, smile: 2 * seg(u, .6, .9), footF: [20, 0], footB: [-20, 0] } });
    const kr = fig({ x: 670, y: dk, s: .72, kind: 'krishna', t: lt, pose: { handF: [96, -275], handB: [-30, -210], tilt: 4, smile: 2, footF: [18, 0], footB: [-18, 0] } });
    const hp = [lerp(ar.handF[0], kr.handF[0], give), lerp(ar.handF[1], kr.handF[1], give)];
    for (const off of [-8, 8]) S([ch.yoke, [lerp(ch.yoke[0], hp[0], .5), lerp(ch.yoke[1], hp[1], .5) + 50 + off * 2], [hp[0], hp[1] + off * .4]], { w: 5, color: PAL.bronze, seed: 80 + off, dry: 0, taper: .05 }, 8);
    scribbles(lt, ar.head[0], ar.head[1] - 4, (1 - seg(u, .45, .7)) * seg(u, .0, .15), 1, .5, 41, 28, .7);
    const gl = E.out(seg(u, .55, .95)); halo(kr.head[0] + 3, kr.head[1], 66, gl, gl); glowAt(kr.handF[0], kr.handF[1], 220 * gl, '255,209,106', .55); rays(kr.head[0], kr.head[1], lt, .2 * gl, 18, 1200);
    if (go > 0) for (let i = 0; i < 6; i++) { const age = (lt * 1.2 + i / 6) % 1; blob(300 - age * 260, GY - 6 - hn(4, i) * 20, 30 + age * 50, 8 + age * 14, 300 + i, PAL.ink, .12 * go * (1 - age)); }
  }
});

/* 19. hand over your reins */
scene('handover', ['In that exact same spirit, hand over the reins of your worries and your tomorrow to Him today.', 'Trust that whenever you call upon Him with a sincere heart, whenever you genuinely need direction,', 'help will find its way to you in one form or another.', 'Your only job is to stay anchored in today and focus on your action.'], {
  zoom: [1, 1.1, 960, 560],
  draw(lt, sc) {
    const u = U(lt, sc); const rise = E.out(seg(u, .0, .5)); glowAt(1560, lerp(800, 420, rise), 800, '255,209,106', .3 * rise); clouds(lt, 170, .1, 4, 82, 8); hills(700, .8); ground(lt, GY);
    const kr = fig({ x: 1480, y: GY, s: 1.08, dir: -1, kind: 'krishna', t: lt, pose: { lean: -2, shift: 6, tilt: 6, handF: [108, -370], handB: [-40, -230], footF: [8, 0], footB: [-34, 0], smile: 2 } });
    halo(kr.head[0] + 4, kr.head[1], 100, E.out(seg(u, .0, .25)), E.out(seg(u, .0, .25)));
    const hold = 1 - seg(u, .0, .12), give = E.io(seg(u, .12, .42));
    const a = mod(560, GY, 1.08, lt, { handF: [lerp(66, 140, seg(u, .0, .12)), lerp(-214, -300, seg(u, 0, .12))], eyes: u < .5 ? 'open' : 'closed', tilt: u < .5 ? -4 : 5, smile: seg(u, .5, .8) * 2, footF: [22, 0], footB: [-20, 0] });
    if (u < .62) {
      const bx = lerp(a.handF[0] + 40, kr.handF[0], give), by = lerp(a.handF[1] - 20, kr.handF[1], give) - 80 * Math.sin(Math.PI * give), unr = seg(u, .38, .62);
      tangle(bx, by, 48 * (1 - unr * .7), lt, 7, PAL.ink, .9 * (1 - unr));
    }
    if (u > .4) { goldLine([kr.handF, [lerp(kr.handF[0], a.chest[0], .5), lerp(kr.handF[1], a.chest[1], .5) - 120], a.chest], E.io(seg(u, .4, .7)), 8); glowAt(a.chest[0], a.chest[1], 200 * E.out(seg(u, .6, .9)), '255,209,106', .55); }
    goldMotes(lt, sc.dur * .4, 1000, 560, 400, 120, 70, 50, 4, 93, sc.dur * .5);
  }
});

/* 20. call to action */
scene('cta', ['If this message brought even a moment of peace to your mind today,', 'write "Krishna is with me" in the comments below —', 'and share this video with someone close to you who might be silently fighting this same battle.'], {
  night: true, dark: () => 1, fadeIn: true, zoom: [1, 1.05, 960, 540], pad: 1.5,
  draw(lt, sc) {
    const u = U(lt, sc); darkBG('#0a0a0c', '#16110a'); rays(960, 440, lt, .2, 26, 1600); glowAt(960, 440, 800, '224,169,58', .25);
    halo(960, 440, 330, E.io(seg(u, .05, .35)), .6);
    txt('कृष्ण मेरे साथ हैं', 960, 400, 100, PAL.goldHi, { deva: true, glow: 30, glowColor: PAL.goldHi, alpha: E.out(seg(u, .2, .42)) });
    txtReveal('Krishna is with me', 960, 530, 84, PAL.goldHi, E.io(seg(u, .3, .55)), { glow: 24, glowColor: PAL.goldHi });
    const ic = E.out(seg(u, .55, .8));
    g.save(); g.globalAlpha = ic; g.translate(760, 760);
    poly([[-70, -50], [70, -50], [70, 30], [-20, 30], [-50, 60], [-45, 30], [-70, 30]], null, { stroke: PAL.gold, lw: 5, sharp: true }); for (let i = 0; i < 3; i++) circ(-30 + i * 30, -10, 6, PAL.gold); txt('comment', 0, 130, 38, PAL.paperTxt, { alpha: .9 }); g.restore();
    g.save(); g.globalAlpha = ic; g.translate(1160, 760);
    S([[-60, 30], [-10, -50], [50, -20]], { w: 6, color: PAL.gold, seed: 77, dry: 0, taper: .1 }, 5); S([[10, -60], [58, -20], [18, 24]], { w: 6, color: PAL.gold, seed: 78, dry: 0, taper: .1 }, 5); txt('share', 0, 130, 38, PAL.paperTxt, { alpha: .9 }); g.restore();
    goldMotes(lt, 0, 960, 700, 800, 200, 80, 60, 4.5, 94, sc.dur);
  }
});

/* 21. sign off */
scene('signoff', [{ t: 'Take care of yourself,', d: 3 }, { t: 'and I will see you in the next story.', d: 4 }], {
  pad: 2.2, fadeIn: true, zoom: [1, 1.12, 960, 700],
  draw(lt, sc) {
    const u = U(lt, sc); clouds(lt, 210, .08, 3, 83, 5); hills(720, .8, 5); ground(lt, GY);
    diya(960, GY - 6, lt, 1.8, E.out(seg(u, .05, .3))); goldMotes(lt, .5, 960, GY - 120, 60, 30, 36, 120, 4, 95, sc.dur);
    birds(lt, 240, 2, 84, 40);
    txt('', 960, 400, 10, PAL.ink);
  }
});

finish();
