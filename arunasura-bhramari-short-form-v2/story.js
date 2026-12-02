/* Arunasura and Bhramari Devi: v2 rebuilt in widescreen 16:9 (1920x1080) on engine3, same look as the long-form.
   26 short shots, each caption is one short line (max ~7 words), one idea per shot.
   Staging rules: cast x stays inside 260..1660 so nothing leaves the frame, characters are >= 380px apart. */
const L = (d, draw, extra) => Object.assign({ d, draw }, extra || {});
const cloudBank = (y, a, col, d = .5, seed = 4) => FX.clouds({ y, d, n: 13, scale: 1.5, spread: 90, speed: 7, col: col || ['#b7b8ae', '#3d403f'], a, seed });
const GOLDC = '#f0cf7a';
const iconRing = (x, y, rx, ry, d = .58) => L(d, (g, t) => {
  const n = 8; for (let i = 0; i < n; i++) { const a = t * .45 + i / n * TAU, px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry, dp = (Math.sin(a) + 1) / 2, s = .24 + .22 * dp, col = rgba(GOLDC, .32 + .55 * dp); (i % 2 ? drawQuad : drawBiped)(g, px, py + s * 90, s, col, false, t); }
});
/* reusable scenes */
const brahmaloka = (gx = 960, ly = 930, ls = .6) => [FX.sky('cosmos', { stars: 130, glow: { x: gx, y: 430, r: 950, a: .5, color: '#fff0c8' } }), FX.clouds({ y: 780, d: .1, n: 8, col: ['#8d908a', '#2a2d2d'], a: .5, speed: 5 }),
  FX.mandala({ x: gx, y: 450, r: 300, d: .3, a: .55, speed: .07 }), FX.rays({ x: gx, y: -120, spread: .9, n: 7, len: 1500, a: .16, d: .32 }),
  FX.lotus({ x: gx, y: ly, s: ls, d: .5 }), cloudBank(1010, .9, null, .52), FX.fog({ y: 930, a: .25, d: .56 }), FX.motes({ n: 70, color: '#ffe9a8', size: 2.4, d: .66 })];
const stormBoon = () => [FX.sky('storm', { stars: 0, glow: { x: 640, y: 560, r: 900, a: .3, color: '#ff6a3a' } }), FX.clouds({ y: 360, d: .12, n: 9, col: ['#4b4846', '#161515'], a: .8, speed: 6 }),
  FX.ridge({ y: 800, amp: 200, c1: '#0d0c0c', c2: '#050505', d: .2, seed: 3 }), FX.fog({ y: 880, a: .28, d: .5, color: '#a08070' }), FX.motes({ n: 50, color: '#ffb48a', size: 2, d: .66, rise: 20 })];
const duskShield = (x = 960, hits) => [FX.sky('dusk', { glow: { x, y: 520, r: 900, a: .45, color: '#ff8a40' } }), FX.clouds({ y: 300, d: .1, n: 9, col: ['#5a4038', '#1a1110'], a: .8, speed: 8 }),
  FX.mandala({ x, y: 560, r: 560, d: .3, a: .75, speed: .16, color: '#f3d58a' }), FX.ground({ y: 920, c1: '#150f0e', c2: '#050303', d: .45 }),
  FX.shield({ x, y: 580, r: 360, d: .64, color: '#ffcf7a', fade: [0, 1], hits: hits || [] }), FX.embers({ x, y: 900, n: 70, r: 340, rise: 340, spawn: 3, d: .66 })];
const svarga = (glowX = 1000) => [FX.sky('heaven', { glow: { x: glowX, y: 460, r: 1000, a: .6, color: '#fff0b0' } }), FX.clouds({ y: 520, d: .1, n: 10, col: ['#efe8cf', '#8e9087'], a: .7, speed: 6 }),
  FX.palace({ x: 1000, y: 760, s: .95, d: .22, color: '#c9ad6a', lit: '#fff2b0' }), FX.gate({ x: 1000, y: 900, w: 380, h: 440, d: .38, color: '#2a2417', glow: '#ffe7a0' }), cloudBank(1000, .95, ['#d9d6c4', '#5a5c58'], .45)];
const duskPalace = () => [FX.sky('dusk', { glow: { x: 1400, y: 500, r: 900, a: .35, color: '#ffc080' } }), FX.clouds({ y: 360, d: .1, n: 9, col: ['#5a4a42', '#1b1413'], a: .8, speed: 9 }),
  FX.palace({ x: 960, y: 880, s: .95, d: .2, color: '#3a3226', lit: '#d9a85a', a: .9 }), cloudBank(1000, .95, ['#8a7a6a', '#2a2423'], .5), FX.fog({ y: 930, a: .3, d: .56, color: '#b09a86' }), FX.motes({ n: 60, color: '#ffb87a', size: 2, d: .66, wind: -40 })];
const warField = () => [FX.sky('storm', { glow: { x: 1450, y: 480, r: 800, a: .3, color: '#ffb070' } }), FX.clouds({ y: 340, d: .1, n: 9, col: ['#4a4a46', '#121212'], a: .85, speed: 8 }), FX.ridge({ y: 860, amp: 150, c1: '#0e0e0d', c2: '#060606', d: .22, seed: 5 }), FX.ground({ y: 930, c1: '#171514', c2: '#060606', d: .45 }), FX.fog({ y: 940, a: .28, d: .56 })];
const nightMtn = (gx = 1000) => [FX.sky('night', { stars: 220, moon: { x: 760, y: 260, r: 80 }, glow: { x: gx, y: 330, r: 800, a: .5, color: '#ffe3a0' } }),
  FX.ridge({ y: 640, amp: 300, c1: '#202c2f', c2: '#0b1012', d: .08, seed: 12, peak: 380, a: .9 }), FX.ridge({ y: 760, amp: 240, c1: '#142022', c2: '#070a0b', d: .16, seed: 14, peak: 220 }),
  FX.glow(gx, 330, 380, '#ffe6a8', .8, .12), FX.rays({ x: gx, y: 330, angle: Math.PI / 2, spread: 1.6, n: 9, a: .18, d: .14, color: '#ffe6a8', len: 1300 }),
  FX.ridge({ y: 930, amp: 120, c1: '#0b1214', c2: '#050708', d: .4, seed: 21 }), FX.fog({ y: 880, a: .3, d: .5, color: '#a9b8b4' }), FX.motes({ n: 80, color: '#ffe9a8', size: 2.2, d: .66 })];
const divine = (x = 960, y = 480) => [FX.sky('divine', { stars: 50, glow: { x, y, r: 1000, a: .45, color: '#ffe6a0' } }), FX.mandala({ x, y, r: 560, d: .26, a: .6, speed: .12, color: '#ffe9a8' }), FX.rays({ x, y: -150, spread: 1.0, n: 7, a: .15, d: .3 }),
  cloudBank(1020, .92, ['#cfc7ad', '#4d4a42'], .5), FX.motes({ n: 90, color: '#fff0c0', size: 2.4, d: .66 })];
const nightField = (moonX = 1540) => [FX.sky('night', { stars: 100, moon: { x: moonX, y: 220, r: 90 }, glow: { x: 700, y: 480, r: 700, a: .3, color: '#ffd24a' } }), FX.ridge({ y: 790, amp: 160, c1: '#14191b', c2: '#060808', d: .2, seed: 8 }), FX.ground({ y: 930, c1: '#0e1213', c2: '#040506', d: .42 }), FX.fog({ y: 930, a: .26, d: .5 })];
const emberSky = (gx = 700) => [FX.sky('ember', { stars: 0, glow: { x: gx, y: 560, r: 800, a: .3, color: '#ff7a40' } }), FX.clouds({ y: 360, d: .1, n: 9, col: ['#5a3a30', '#150c0a'], a: .8, speed: 8 }), FX.ground({ y: 940, c1: '#170e0c', c2: '#050202', d: .45 })];
const bioIcons = (a1, a2) => L(.64, (g, t) => { const x1 = smooth(a1, a1 + .7, t), x2 = smooth(a2, a2 + .7, t);
  g.save(); g.globalAlpha = x1; drawBiped(g, 850, 330, .9, '#e9e2c9', x1 > .9, t); g.restore(); drawNumeral(g, '२', 850, 400, 56, GOLDC, x1);
  g.save(); g.globalAlpha = x2; drawQuad(g, 1090, 330, .85, '#e9e2c9', x2 > .9, t); g.restore(); drawNumeral(g, '४', 1100, 400, 56, GOLDC, x2); });

const CFG0 = {
  title: 'अरुणासुर और भ्रामरी देवी — v2', format: 'short', target: 80, ending: 3.2, fadeIn: .15, minShot: 2.4,
  music: { root: 'D', bpm: 54, seed: 7, level: 1 },
  shots: [
    /* 1 ─ HOOK: the cunning asura, big, in the first frame */
    { line: 'एक असुर इतना चालाक था कि उसने', tone: 'cosmos', mood: 'scheme', energy: .55, tr: 'cut',
      cues: [{ at: .05, snd: 'bell', n: 19, v: .9 }, { at: .1, snd: 'riser', dur: 2.2, v: .7 }],
      layers: () => brahmaloka(960),
      cast: [{ c: CAST.arunasura, x: 960, y: 960, s: .95, pose: 'proud', acts: [[.2, 'cunning', .9]], glow: { r: 480, color: '#fff0c0', a: .3 }, talk: [[.2, 2.6]], fixed: 1 }],
      cam: { keys: [[0, 960, 540, 1.12, 'out'], [2.8, 960, 540, 1.0, 'io']] } },
    /* 2 ─ stacked: Brahma above, Arunasura below */
    { line: 'ब्रह्मा जी से ऐसा वरदान मांगा', tone: 'cosmos', mood: 'scheme', energy: .45, tr: 'fade', trDur: .35,
      cues: [{ at: 1.2, snd: 'chime', v: .5 }],
      layers: () => brahmaloka(960, 470, .5),
      cast: [{ c: CAST.brahma, x: 960, y: 470, s: .52, pose: 'seat', acts: [[1.8, 'bless', 1]], glow: { r: 380, color: '#fff0c0', a: .32 }, fixed: 1 },
        { c: CAST.arunasura, x: 960, y: 985, s: .7, pose: 'namaste', acts: [[2.2, 'cunning', .9]], talk: [[.3, 3]], fixed: 1 }],
      cam: { keys: [[0, 960, 540, 1.0, 'io'], [3.6, 960, 540, 1.05, 'io']] } },
    /* 3 ─ two legs, four legs */
    { line: 'कि दो पैर या चार पैर', tone: 'storm', mood: 'scheme', energy: .5, tr: 'fade',
      cues: [{ at: .8, snd: 'hit', v: .4 }, { at: 1.8, snd: 'hit', v: .4 }],
      layers: () => [...stormBoon(), bioIcons(.6, 1.6)],
      cast: [{ c: CAST.arunasura, x: 520, y: 1010, s: .8, pose: 'scheme', talk: [[.2, 3]] }],
      cam: { keys: [[0, 880, 540, 1.0, 'io'], [3.2, 940, 540, 1.04, 'io']] } },
    /* 4 ─ no creature can kill him */
    { line: 'वाला कोई भी जीव उसे कभी मार न सके।', tone: 'dusk', mood: 'power', energy: .6, tr: 'wipe',
      cues: [{ at: 1.2, snd: 'hit', v: .5 }, { at: 2.6, snd: 'gong', v: .7 }],
      layers: () => [...duskShield(960, [{ t: 1.2, ang: -.9 }, { t: 2.0, ang: .6 }]), iconRing(960, 560, 270, 130, .58)],
      cast: [{ c: CAST.arunasura, x: 960, y: 960, s: .98, pose: 'proud', acts: [[2.6, 'smirk', .8]], talk: [[.3, 3.6]] }],
      cam: { keys: [[0, 960, 560, 1.15, 'io'], [4.2, 960, 540, 1.0, 'io']] } },
    /* 5 ─ almost immortal: bolts bounce */
    { line: 'इस वरदान ने उसे', tone: 'dusk', mood: 'power', energy: .72, tr: 'zoom',
      cues: [{ at: .1, snd: 'boom', v: .8 }],
      layers: () => [...duskShield(960, [{ t: 1.0, ang: -.9 }, { t: 1.6, ang: .4 }, { t: 2.2, ang: 2.4 }]),
        FX.bolt({ t0: .9, dur: .3, from: [330, 100], to: [700, 420], color: '#ffd9a0', d: .7 }), FX.bolt({ t0: 1.5, dur: .3, from: [1650, 200], to: [1290, 580], color: '#ffd9a0', d: .7 })],
      cast: [{ c: CAST.arunasura, x: 960, y: 960, s: 1.0, pose: 'proud', acts: [[1.2, 'roar', .9]], glow: { r: 480, color: '#ff7a3a', a: .2 } }],
      cam: { keys: [[0, 960, 600, 1.0, 'io'], [2.6, 960, 540, 1.15, 'io']] } },
    /* 6 ─ amar */
    { line: 'लगभग अमर बना दिया।', tone: 'ember', mood: 'power', energy: .8, tr: 'cut',
      cues: [{ at: .2, snd: 'gong', v: .8 }],
      layers: () => [FX.sky('ember', { stars: 0 }), FX.moon(960, 330, 210, .06, { color: '#e8a780' }), FX.clouds({ y: 540, d: .14, n: 11, col: ['#5a3a30', '#150c0a'], a: .85, speed: 12 }),
        FX.mandala({ x: 960, y: 520, r: 300, d: .3, a: .5, speed: .2, color: '#f3d58a' }), FX.ground({ y: 940, c1: '#1a0f0c', c2: '#050202', d: .4, rim: '#ff9060' }), FX.embers({ x: 960, y: 940, n: 90, r: 700, rise: 520, spawn: 2, d: .66 })],
      cast: [{ c: CAST.arunasura, x: 960, y: 1000, s: 1.15, pose: 'roar', acts: [[.3, 'roar', .9]], glow: { r: 520, color: '#ff6a30', a: .25 } }],
      cam: { keys: [[0, 960, 640, 1.3, 'out'], [2.6, 960, 560, 1.0, 'out']] } },
    /* 7 ─ the name */
    { line: 'उसका नाम था—अरुणासुर।', tone: 'ember', mood: 'power', energy: .88, tr: 'flash',
      cues: [{ at: .05, snd: 'gong', v: 1 }],
      layers: () => [FX.sky('ember', { stars: 0 }), FX.moon(960, 330, 210, .06, { color: '#e8a780' }), FX.clouds({ y: 540, d: .14, n: 11, col: ['#5a3a30', '#150c0a'], a: .85, speed: 12 }),
        FX.ridge({ y: 880, amp: 160, c1: '#120a08', c2: '#050202', d: .25, seed: 9, peak: 220 }), FX.ground({ y: 940, c1: '#1a0f0c', c2: '#050202', d: .4, rim: '#ff9060' }),
        FX.rays({ x: 960, y: 330, angle: Math.PI / 2, spread: 2.4, n: 11, a: .18, color: '#ff9a60', d: .3, len: 1400 }), FX.embers({ x: 960, y: 940, n: 90, r: 700, rise: 520, spawn: 2, d: .66 })],
      cast: [{ c: CAST.arunasura, x: 960, y: 1010, s: 1.12, pose: 'proud', acts: [[.3, 'roar', .8]], glow: { r: 520, color: '#ff6a30', a: .25 }, talk: [[.4, 1.9]] }],
      cam: { keys: [[0, 960, 700, 1.5, 'out'], [2.6, 960, 560, 1.0, 'out']] } },
    /* 8 ─ army marches */
    { line: 'वरदान मिलने के बाद वह इतना शक्तिशाली हो गया', tone: 'heaven', mood: 'war', energy: .85, tr: 'whip',
      cues: [{ at: .1, snd: 'riser', dur: 3, v: .8 }],
      layers: () => [FX.sky('storm', { glow: { x: 900, y: 460, r: 1000, a: .4, color: '#ff9a50' } }), FX.clouds({ y: 400, d: .1, n: 10, col: ['#4a3a34', '#151010'], a: .85, speed: 9 }), FX.ridge({ y: 850, amp: 170, c1: '#150d0b', c2: '#060303', d: .22, seed: 6 }),
        FX.ground({ y: 930, c1: '#191010', c2: '#060303', d: .45 }), FX.army({ x: -400, y: 930, n: 14, span: 1400, vx: 170, step: 5, s: .8, color: '#0a0707', eyes: '#ff5a2a', d: .52, rowGap: 26 }), FX.embers({ x: 800, y: 900, n: 80, r: 600, rise: 420, spawn: 5, d: .66, color: '#ff8a40' })],
      cast: [{ c: CAST.arunasura, x: 900, y: 970, s: 1.05, pose: 'proud', acts: [[1.4, 'command', .9]], talk: [[.5, 4.4]], shadow: true }],
      cam: { keys: [[0, 760, 580, 1.0, 'io'], [5.2, 1050, 560, 1.1, 'io']] } },
    /* 9 ─ assault on Svarga */
    { line: 'कि उसने स्वर्ग पर आक्रमण कर दिया', tone: 'heaven', mood: 'war', energy: .92, tr: 'whip',
      cues: [{ at: 1.4, snd: 'hit', v: .9 }, { at: 3.0, snd: 'hit', v: .8 }],
      layers: () => [...svarga(), Object.assign(FX.sky('storm'), { fade: [.2, 3.6] }), FX.army({ x: -500, y: 930, n: 14, span: 1400, vx: 190, step: 5, s: .8, color: '#0a0707', eyes: '#ff5a2a', d: .52, rowGap: 26 }),
        FX.bolt({ t0: 1.4, dur: .35, from: [700, -100], to: [900, 360], color: '#fff2c0', d: .7 }), FX.bolt({ t0: 3.0, dur: .35, from: [1200, -100], to: [1350, 300], color: '#fff2c0', d: .7 }), FX.embers({ x: 600, y: 900, n: 80, r: 600, rise: 420, spawn: 5, d: .66, color: '#ff8a40' })],
      cast: [{ c: CAST.arunasura, x: 760, y: 960, s: .98, pose: 'proud', acts: [[.3, 'command', .9], [2.8, 'roar', .8]], talk: [[.3, 3.4]], shadow: true }],
      cam: { keys: [[0, 900, 560, 1.0, 'io'], [4.0, 1200, 540, 1.08, 'io']] } },
    /* 10 ─ the devas at their palace, alarmed */
    { line: 'और सभी देवताओं को', tone: 'dusk', mood: 'dread', energy: .55, tr: 'cut',
      cues: [{ at: .2, snd: 'boom', v: .6 }],
      layers: () => duskPalace(),
      cast: [{ c: CAST.indra, x: 640, y: 940, s: .85, pose: 'shock', shadow: true },
        { c: CAST.agni, x: 920, y: 950, s: .82, pose: 'cower' },
        { c: CAST.vayu, x: 1200, y: 945, s: .8, pose: 'grief' }],
      cam: { keys: [[0, 1000, 570, 1.0, 'io'], [2.6, 1060, 560, 1.06, 'io']] } },
    /* 11 ─ driven out */
    { line: 'खदेड़ कर बाहर निकाल दिया।', tone: 'dusk', mood: 'dread', energy: .62, tr: 'fade',
      cues: [{ at: .2, snd: 'boom', v: .6 }],
      layers: () => duskPalace(),
      cast: [{ c: CAST.indra, x: [[0, 600], [3.4, 300]], y: 940, s: .78, flip: true, walk: 1, walkSpeed: 7, pose: 'stagger', shadow: true },
        { c: CAST.agni, x: [[0, 860], [3.4, 560]], y: 950, s: .74, flip: true, walk: 1, walkSpeed: 7.4, pose: 'grief' },
        { c: CAST.vayu, x: [[0, 1120], [3.4, 820]], y: 945, s: .72, flip: true, walk: 1, walkSpeed: 6.8, pose: 'cower' }],
      cam: { keys: [[0, 1060, 570, 1.0, 'io'], [3.6, 820, 560, 1.06, 'io']] } },
    /* 12 ─ devas strike */
    { line: 'देवता उसके वरदान की वजह से', tone: 'storm', mood: 'war', energy: .76, tr: 'cut',
      cues: [{ at: .95, snd: 'hit', v: .8 }, { at: 1.95, snd: 'hit', v: .8 }],
      layers: () => [...warField(), FX.shield({ x: 1110, y: 620, r: 290, d: .68, color: '#ffcf7a', hits: [{ t: 1, ang: Math.PI }, { t: 2, ang: Math.PI * .85 }] }),
        FX.bolt({ t0: .7, dur: .3, from: [830, 420], to: [1020, 620], color: '#a8d4ff', d: .7 }), FX.bolt({ t0: 1.7, dur: .3, from: [840, 470], to: [1020, 580], color: '#ff9a4a', d: .7 })],
      cast: [{ c: CAST.indra, x: 560, y: 940, s: .92, pose: 'hold', acts: [[.35, 'strike', .35], [2.0, 'strike', .35]], props: { R: 'vajra' } },
        { c: CAST.arunasura, x: 1420, y: 950, s: 1.0, flip: true, pose: 'smirk', talk: false }],
      cam: { keys: [[0, 880, 560, 1.0, 'io'], [3.4, 940, 560, 1.08, 'io']] } },
    /* 13 ─ cannot defeat him */
    { line: 'उसे हरा नहीं पा रहे थे।', tone: 'storm', mood: 'despair', energy: .5, tr: 'cut',
      cues: [{ at: .5, snd: 'hit', v: .9 }, { at: 1.8, snd: 'sting', v: .5 }],
      layers: () => [...warField(), FX.shield({ x: 1110, y: 620, r: 290, d: .68, color: '#ffcf7a', hits: [{ t: .5, ang: Math.PI }] }), FX.bolt({ t0: .3, dur: .3, from: [830, 420], to: [1020, 640], color: '#a8d4ff', d: .7 })],
      cast: [{ c: CAST.indra, x: 520, y: 940, s: .95, pose: 'hold', acts: [[.2, 'strike', .3], [1.4, 'grief', .7]], props: { R: 'vajra' } },
        { c: CAST.arunasura, x: 1330, y: 950, s: 1.0, flip: true, pose: 'smirk', acts: [[1.8, 'roar', .6]] }],
      cam: { keys: [[0, 900, 560, 1.12, 'io'], [3.0, 960, 550, 1.0, 'io']] } },
    /* 14 ─ devas walk */
    { line: 'इसीलिए वे मदद के लिए', tone: 'night', mood: 'hope', energy: .4, tr: 'dip',
      layers: () => nightMtn(),
      cast: [{ c: CAST.indra, ns: 1, x: [[0, 300], [3.2, 700]], y: 930, s: .8, walk: 1, walkSpeed: 5, pose: 'idle', props: { R: 'diya' } },
        { c: CAST.agni, ns: 1, x: [[0, 100], [3.2, 400]], y: 930, s: .78, walk: 1, walkSpeed: 5.3, pose: 'grief', props: { R: 'diya' } },
        ],
      cam: { keys: [[0, 800, 700, 1, 'io'], [3.4, 1000, 520, 1.08, 'io']] } },
    /* 15 ─ they reach Durga's light */
    { line: 'मां दुर्गा के पास गए।', tone: 'night', mood: 'hope', energy: .5, tr: 'fade',
      cues: [{ at: 1.6, snd: 'chime', v: .6 }],
      layers: () => [...nightMtn(1110), L(.5, (g, t) => { const a = smooth(.8, 2.2, t); const rg = g.createRadialGradient(1110, 760, 0, 1110, 760, 340); rg.addColorStop(0, `rgba(255,236,170,${.55 * a})`); rg.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = rg; g.fillRect(700, 340, 800, 840); })],
      cast: [{ c: CAST.indra, ns: 1, fx: 760, x: [[0, 500], [2.8, 780]], y: 940, s: .72, pose: 'idle', props: { R: 'diya' } },
        { c: CAST.durga, fx: 1110, x: 1400, y: 950, s: .7, pose: 'divine', alpha: [[0, 0], [1.2, 0], [2.4, .9]], glow: { r: 520, color: '#ffe3a0', a: .3 } }],
      cam: { keys: [[0, 900, 600, 1.0, 'io'], [3.4, 1050, 560, 1.1, 'io']] } },
    /* 16 ─ Durga */
    { line: 'और मां दुर्गा को एक ऐसी कमजोरी मिल गई,', tone: 'divine', mood: 'divine', energy: .5, tr: 'glow',
      cues: [{ at: .3, snd: 'bell', n: 24, v: .8 }],
      layers: () => [...divine(960, 440), FX.lotus({ x: 960, y: 960, s: .72, d: .52 })],
      cast: [{ c: CAST.durga, x: 960, y: 950, s: .85, pose: 'divine', acts: [[1.4, 'calm', 1]], glow: { r: 520, color: '#ffe3a0', a: .28 } }],
      cam: { keys: [[0, 960, 560, 1.0, 'io'], [3.8, 960, 500, 1.25, 'io']] } },
    /* 17 ─ the overlooked weakness: a tiny bee near the shield of icons */
    { line: 'जिसे अरुणासुर पूरी तरह नजरअंदाज कर चुका था।', tone: 'divine', mood: 'divine', energy: .56, tr: 'fade',
      cues: [{ at: 1.0, snd: 'chime', v: .8 }],
      layers: () => [...divine(960, 440), FX.lotus({ x: 960, y: 960, s: .72, d: .52 }), FX.shield({ x: 1150, y: 330, r: 130, d: .62, color: '#ffcf7a', a: .9, fade: [.6, 1.6], hits: [] }),
        L(.64, (g, t) => { const a = smooth(1, 1.8, t); g.save(); g.globalAlpha = a; drawBiped(g, 1100, 380, .3, rgba(GOLDC, .8), false, t); drawQuad(g, 1210, 380, .3, rgba(GOLDC, .8), false, t); g.restore();
          const b = smooth(2.2, 3.2, t); if (b > 0) { const x = lerp(1180, 1260, EASE.out(b)), y = lerp(300, 150, EASE.out(b)) + Math.sin(t * 4) * 6, rg = g.createRadialGradient(x, y, 0, x, y, 60); rg.addColorStop(0, `rgba(255,236,170,${.9 * b})`); rg.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = rg; g.fillRect(x - 60, y - 60, 120, 120); g.fillStyle = `rgba(255,255,255,${b})`; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); } })],
      cast: [{ c: CAST.durga, x: 960, y: 950, s: .85, pose: 'divine', acts: [[.8, 'bless', 1]], glow: { r: 520, color: '#ffe3a0', a: .28 } }],
      cam: { keys: [[0, 760, 560, 1.0, 'io'], [4.4, 1100, 460, 1.15, 'io']] } },
    /* 18 ─ transformation */
    { line: 'उन्होंने भ्रामरी देवी का रूप धारण किया', tone: 'divine', mood: 'reveal', energy: .82, tr: 'glow',
      cues: [{ at: .1, snd: 'riser', dur: 1.6, v: .9 }, { at: 1.8, snd: 'hit', v: .7 }, { at: 1.8, snd: 'chime', v: .8 }],
      layers: () => [FX.sky('divine', { stars: 40, glow: { x: 960, y: 480, r: 1000, a: .42, color: '#ffdf8a' } }), FX.mandala({ x: 960, y: 480, r: 300, d: .26, a: .6, speed: .3, color: '#ffe9a8' }), FX.rays({ x: 960, y: 480, angle: Math.PI / 2, spread: 6, n: 16, a: .09, d: .3, color: '#ffe08a', len: 1500 }),
        cloudBank(1020, .9, ['#d6c9a4', '#5b523c'], .5), FX.orbit({ x: 960, y: 500, r: 380, n: 160, size: 4.5, speed: 1.6, fade: [.3, 1.2], d: .66 }), FX.motes({ n: 80, color: '#ffe08a', size: 2.4, d: .7 }), Object.assign(FX.glow(960, 500, 700, '#fff3c0', .55, .7), { fade: [1.2, 1.7] })],
      cast: [{ c: CAST.durga, x: 960, y: 960, s: .98, pose: 'divine', acts: [[.8, 'unleash', .8]], alpha: [[0, 1], [1.4, 1], [1.9, 0]], glow: { r: 520, color: '#ffe3a0', a: .3 } },
        { c: CAST.bhramari, x: 960, y: 960, s: .98, pose: 'divine', acts: [[2.0, 'unleash', 1]], alpha: [[0, 0], [1.4, 0], [2.1, 1]], glow: { r: 560, color: '#ffd24a', a: .34 } }],
      cam: { keys: [[0, 960, 520, 1.0, 'io'], [3.6, 960, 450, 1.2, 'io']] } },
    /* 19 ─ she sends the bees at the army */
    { line: 'और उस पर तथा उसकी सेना पर', tone: 'night', mood: 'swarm', energy: .85, buzz: .7, tr: 'whip',
      cues: [{ at: .5, snd: 'boom', v: .9 }],
      layers: () => [...nightField(), FX.army({ x: 1060, y: 930, n: 5, span: 200, vx: 30, step: 6, s: .5, color: '#0a0707', eyes: '#ff5a2a', d: .5, rowGap: 26 }),
        FX.swarm({ from: [920, 560], to: [1140, 800], n: 700, t0: .6, travel: 2.2, loop: true, spread: 220, size: 4.4, d: .68, glow: true, arc: 110, seed: 3 }), FX.orbit({ x: 800, y: 520, r: 230, n: 90, size: 4, speed: 1.3, d: .66 })],
      cast: [{ c: CAST.bhramari, fx: 880, x: 560, y: 950, s: .9, pose: 'divine', acts: [[.4, 'unleash', .7]], glow: { r: 560, color: '#ffd24a', a: .32 }, talk: [[.4, 3]] }],
      cam: { keys: [[0, 760, 560, 1.0, 'io'], [3.4, 1000, 580, 1.05, 'io']], shake: 2 } },
    /* 20 ─ millions of bees over Arunasura's army */
    { line: 'लाखों मधुमक्खियां छोड़ दीं।', tone: 'night', mood: 'swarm', energy: .95, buzz: .9, tr: 'cut',
      cues: [{ at: .3, snd: 'boom', v: .8 }],
      layers: () => [...nightField(1000), FX.army({ x: 1060, y: 930, n: 5, span: 200, vx: 20, step: 6, s: .55, color: '#0a0707', eyes: '#ff5a2a', d: .5, rowGap: 26 }),
        FX.swarm({ from: [900, 480], to: [1150, 800], n: 1100, t0: 0, travel: 1.6, loop: true, spread: 170, size: 4.4, d: .68, glow: true, arc: 140, seed: 3 }), FX.swarm({ from: [780, 380], to: [1150, 720], n: 450, t0: .4, travel: 2.0, loop: true, spread: 200, size: 3.4, d: .56, arc: 190, seed: 8 })],
      cast: [{ c: CAST.bhramari, fx: 880, x: 360, y: 950, s: .9, pose: 'unleash', glow: { r: 560, color: '#ffd24a', a: .32 } }],
      cam: { keys: [[0, 800, 560, 1.0, 'io'], [3.0, 1150, 580, 1.04, 'io']], shake: 3 } },
    /* 21 ─ weapons protect him */
    { line: 'अरुणासुर ने खुद को हथियारों', tone: 'dusk', mood: 'scheme', energy: .5, tr: 'wipe',
      layers: () => [FX.sky('dusk', { glow: { x: 960, y: 520, r: 900, a: .38, color: '#ff8a40' } }), FX.clouds({ y: 330, d: .1, n: 9, col: ['#4a3430', '#150e0d'], a: .85, speed: 7 }), FX.ridge({ y: 850, amp: 170, c1: '#150d0b', c2: '#060303', d: .22, seed: 6 }),
        FX.ground({ y: 930, c1: '#191010', c2: '#060303', d: .45 }), FX.mandala({ x: 960, y: 560, r: 300, d: .3, a: .55, speed: .1, color: GOLDC }), FX.shield({ x: 960, y: 570, r: 290, d: .64, color: '#ffcf7a', a: .8 })],
      cast: [{ c: CAST.arunasura, x: 960, y: 960, s: 1.0, pose: 'proud', acts: [[1.2, 'command', .9]], props: { R: 'mace' }, talk: [[.3, 2.4]] }],
      cam: { keys: [[0, 960, 560, 1.25, 'io'], [3.0, 960, 540, 1.0, 'io']] } },
    /* 22 ─ two/four legged guards */
    { line: 'और दो या चार पैर वाले जीवों से ही सुरक्षित कर लिया था,', tone: 'dusk', mood: 'scheme', energy: .52, tr: 'cut',
      cues: [{ at: 3.4, snd: 'sting', v: .5 }],
      layers: () => [FX.sky('dusk', { glow: { x: 960, y: 520, r: 900, a: .38, color: '#ff8a40' } }), FX.clouds({ y: 330, d: .1, n: 9, col: ['#4a3430', '#150e0d'], a: .85, speed: 7 }), FX.ridge({ y: 850, amp: 170, c1: '#150d0b', c2: '#060303', d: .22, seed: 6 }),
        FX.ground({ y: 930, c1: '#191010', c2: '#060303', d: .45 }), FX.mandala({ x: 960, y: 560, r: 300, d: .3, a: .55, speed: .1, color: GOLDC }), iconRing(960, 560, 270, 130, .58), FX.shield({ x: 960, y: 570, r: 290, d: .64, color: '#ffcf7a', a: .8 }),
        FX.swarm({ from: [-80, 330], to: [760, 470], n: 300, t0: 2.8, travel: 3.2, loop: true, spread: 120, size: 2.2, d: .3, seed: 5 })],
      cast: [{ c: CAST.arunasura, x: 960, y: 960, s: 1.0, pose: 'proud', acts: [[2.4, 'smirk', .8]], talk: [[.3, 4.6]] }],
      cam: { keys: [[0, 960, 560, 1.0, 'io'], [5.4, 960, 540, 1.15, 'io']] } },
    /* 23 ─ forgot a small thing */
    { line: 'लेकिन वह एक बहुत छोटी सी बात भूल गया था—', tone: 'storm', mood: 'reveal', energy: .34, tr: 'iris',
      cues: [{ at: 2.5, snd: 'bell', n: 28, v: .7 }],
      layers: () => [FX.sky('storm', { glow: { x: 960, y: 380, r: 800, a: .4, color: '#ff8a40' } }), FX.clouds({ y: 300, d: .1, n: 8, col: ['#4a3430', '#150e0d'], a: .8, speed: 5 }), FX.ground({ y: 940, c1: '#150f0e', c2: '#050303', d: .45 }), FX.motes({ n: 40, color: '#ffb48a', size: 2, d: .66 }),
        L(.82, (g, t) => { const u = clamp(t / 3.0), e = EASE.io(u), x = lerp(2000, 1180, e) + Math.sin(t * 2.2) * 24 * (1 - u), y = lerp(120, 330, e) + Math.cos(t * 2.7) * 18 * (1 - u), s = lerp(.5, 1.05, e); g.save(); g.translate(x, y); g.rotate(lerp(-.9, -.15, e) + Math.sin(t * 5) * .08); g.scale(s, s); drawBeeDorsal(g, t, { legLit: -1, glow: 1 }); g.restore(); }, { screen: true, blur: t => Math.max(0, 7 - t * 2.6) })],
      cast: [{ c: CAST.arunasura, x: 960, y: 960, s: 1.0, pose: 'smirk', acts: [[2.5, 'shock', .5]], shadow: false }],
      cam: { keys: [[0, 960, 540, 1.0, 'io'], [3.9, 960, 540, 1.1, 'io']], dof: 0 } },
    /* 24 ─ six legs */
    { line: 'मधुमक्खियों के छह पैर होते हैं।', tone: 'cosmos', mood: 'divine', energy: .8, tr: 'zoom',
      cues: [{ at: .25, snd: 'chime', v: .8 }, { at: 1.9, snd: 'bell', n: 31, v: .9 }],
      layers: () => [FX.sky('cosmos', { stars: 50, glow: { x: 960, y: 500, r: 900, a: .55, color: '#ffd77a' } }), FX.mandala({ x: 960, y: 500, r: 300, d: .3, a: .7, speed: .2, color: '#ffe9a8' }), FX.motes({ n: 70, color: '#ffe9a8', size: 2.4, d: .66 }),
        L(.6, (g, t) => { const S = 2.3, cx = 960, cy = 520 + Math.sin(t * 2) * 6, lit = t < .3 ? -1 : (t >= 1.95 ? 7 : Math.min(6, Math.floor((t - .3) / .27) + 1));
          g.save(); g.translate(cx, cy); g.scale(S, S); drawBeeDorsal(g, t, { legLit: lit, glow: 1 }); g.restore();
          const num = ['१', '२', '३', '४', '५', '६'];
          for (let i = 0; i < 6; i++) { const a = smooth(.3 + i * .27, .55 + i * .27, t); if (a <= 0) continue; const [lx, ly] = beeLegTip(i), k = i < 3 ? -1 : 1; drawNumeral(g, num[i], cx + lx * S + k * 45, cy + ly * S + 14, 56, '#ffe9a8', a); } })],
      cast: [],
      cam: { keys: [[0, 960, 540, 1.0, 'io'], [3.2, 960, 520, 1.12, 'io']] } },
    /* 25 ─ bees strike Arunasura, Bhramari far to the right */
    { line: 'और इसी तरह मां दुर्गा ने', tone: 'ember', mood: 'triumph', energy: .8, buzz: .7, tr: 'flash',
      cues: [{ at: .2, snd: 'hit', v: .8 }, { at: 1.6, snd: 'boom', v: .9 }],
      layers: () => [...emberSky(560), FX.swarm({ from: [1150, 80], to: [820, 560], n: 800, t0: 0, travel: 1.7, loop: true, spread: 170, size: 4.2, d: .68, arc: 140, seed: 21 }), FX.swarm({ from: [1000, 120], to: [820, 560], n: 400, t0: .4, travel: 1.4, loop: true, spread: 140, size: 3.6, d: .7, seed: 22 })],
      cast: [{ c: CAST.arunasura, x: 600, y: 960, s: 1.0, pose: 'roar', acts: [[.2, 'stagger', .5], [1.4, 'cower', .5]], talk: false },
        { c: CAST.bhramari, x: 1450, y: 950, s: .9, pose: 'unleash', glow: { r: 560, color: '#ffd24a', a: .3 } }],
      cam: { keys: [[0, 960, 560, 1.0, 'io'], [3.0, 900, 540, 1.06, 'io']], shake: 3 } },
    /* 26 ─ the end */
    { line: 'अरुणासुर का वध किया।', tone: 'ember', mood: 'triumph', energy: .84, buzz: .4, tr: 'cut',
      cues: [{ at: .2, snd: 'hit', v: .8 }, { at: 1.4, snd: 'chime', v: 1 }, { at: 1.4, snd: 'bell', n: 26, v: .8 }],
      layers: () => [...emberSky(700), Object.assign(FX.glow(1110, 440, 900, '#ffe08a', .75, .12), { fade: [1.0, 2.4] }), Object.assign(FX.rays({ x: 1110, y: -100, spread: 1.0, n: 8, a: .24, d: .3, color: '#fff0b0', len: 1500 }), { fade: [1.2, 2.4] }),
        FX.swarm({ from: [1200, 80], to: [820, 580], n: 600, t0: 0, travel: 1.7, loop: true, spread: 170, size: 4, d: .68, arc: 140, seed: 21 }), FX.embers({ x: 810, y: 820, n: 140, r: 140, rise: 520, spawn: 1.4, t0: 1.0, color: '#ffd68a', d: .66 }), FX.orbit({ x: 1110, y: 520, r: 260, n: 70, size: 3.6, speed: .8, fade: [1.4, 2.4], d: .6 })],
      cast: [{ c: CAST.arunasura, x: 700, y: 960, s: 1.0, pose: 'roar', acts: [[.2, 'cower', .5]], rot: [[0, 0], [.6, 0], [1.8, 82, 'in']], alpha: [[0, 1], [1.4, 1], [2.4, 0]], talk: false },
        { c: CAST.bhramari, x: 1330, y: 950, s: .96, pose: 'unleash', acts: [[1.2, 'victory', 1]], glow: { r: 560, color: '#ffd24a', a: .35 } }],
      cam: { keys: [[0, 960, 560, 1.0, 'io'], [3.0, 1080, 520, 1.1, 'io']], shake: 2 } },
  ],
};

/* ---- 9:16 fitting: the scene is 1920x1080 and only the centre column x 656..1264 is seen. ---- */
const SPLIT = {
  'उन्होंने भ्रामरी देवी का रूप धारण किया': ['उन्होंने भ्रामरी देवी का', 'रूप धारण किया'], /* first line | second line (second part = same scene, new camera) */
  'वरदान मिलने के बाद वह इतना शक्तिशाली हो गया': ['वरदान मिलने के बाद', 'वह इतना शक्तिशाली हो गया'],
  'और मां दुर्गा को एक ऐसी कमजोरी मिल गई,': ['और मां दुर्गा को', 'एक ऐसी कमजोरी मिल गई,'],
  'जिसे अरुणासुर पूरी तरह नजरअंदाज कर चुका था।': ['जिसे अरुणासुर पूरी तरह', 'नजरअंदाज कर चुका था।'],
  'और दो या चार पैर वाले जीवों से ही सुरक्षित कर लिया था,': ['और दो या चार पैर वाले', 'जीवों से ही सुरक्षित कर लिया था,'],
  'लेकिन वह एक बहुत छोटी सी बात भूल गया था—': ['लेकिन वह एक बहुत छोटी सी', 'बात भूल गया था—'] };
const fitShort = cfg => {
  const out = [];
  cfg.shots.forEach(sh => {
    const sp = SPLIT[sh.line];
    if (!sp) { out.push(sh); return; }
    const keys = sh.cam.keys, last = keys[keys.length - 1];
    const ALT = ['roar', 'command', 'smirk', 'point', 'stern', 'proud'];
    const b = Object.assign({}, sh, { line: sp[1], tr: 'flash', trDur: .2, cues: [{ at: .05, snd: 'hit', v: .5 }, { at: .1, snd: 'chime', v: .4 }], mood: sh.mood,
      cast: (sh.cast || []).map((e, k) => Object.assign({}, e, { flip: !e.flip, acts: [[.15, e.c === CAST.arunasura ? ALT[(k + out.length) % ALT.length] : (e.c === CAST.durga || e.c === CAST.bhramari ? 'bless' : 'point'), .9]] })),
      cam: { keys: [[0, 1000, 540, 1.0, 'io'], [3.2, 925, 540, 1.06, 'io']], roll: [[0, .02], [3.2, -.02]] } });
    out.push(Object.assign({}, sh, { line: sp[0] }), b);
  });
  cfg.shots = out;
  cfg.shots.forEach(sh => {
    sh.capY = 965;
    const free = !sh.cast || !sh.cast.length;
    const cast = (sh.cast || []).filter(e => !e.d), n = cast.length;
    const lastX = e => Array.isArray(e.x) ? e.x[e.x.length - 1][1] : e.x;
    const xs = cast.map(lastX), mean = xs.reduce((a, b) => a + b, 0) / (n || 1), span = Math.max(1, Math.max(...xs) - Math.min(...xs));
    const kk = n < 2 ? .5 : Math.min(.75, (n === 2 ? 300 : (n - 1) * 190) / span), sc = n === 2 ? .58 : n >= 3 ? .45 : 1;
    const mx = v => 960 + (v - mean) * kk;
    (sh.cast || []).forEach(e => {
      if (e.fixed) return;
      if (e.fx !== undefined) e.x = e.fx;
      if (e.d) return;
      if (e.fx === undefined) e.x = Array.isArray(e.x) ? e.x.map(k => [k[0], mx(k[1])].concat(k.slice(2))) : mx(e.x);
      const big = e.c === CAST.durga ? .55 : e.c === CAST.bhramari ? (n > 1 ? .46 : .55) : e.c === CAST.arunasura && n === 1 ? .82 : 9;
      e.y = Array.isArray(e.y) ? e.y : e.y - 50;
      if (n > 1 && !e.ns && e.c !== CAST.durga && e.c !== CAST.bhramari) e.s = e.s * sc;
      e.s = Math.min(e.s, big);
    });
    const dir = (cfg.shots.indexOf(sh) % 2 ? -1 : 1) * 24;
    if (!sh.cam.roll) sh.cam.roll = [[0, -dir / 1600], [4, dir / 1600]];
    sh.cam.keys.forEach((k, ki) => { k[1] = 960 + (ki ? dir : -dir); if (!free) { k[2] = 540; k[3] = Math.min(k[3], 1.06); } });
  });
  return cfg;
};
VIDEO3(fitShort(CFG0));
