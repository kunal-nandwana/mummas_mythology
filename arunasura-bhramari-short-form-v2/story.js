/* Arunasura and Bhramari Devi: engine3, 9:16 Short. Same script, same tone-map music approach as the
   long-form (engine3/arunasura-bhramari-long-form), re-staged into fewer, tighter, centre-framed shots.
   format:'short' crops to the centre 1080x1920 column of the normal 1920x1080 scene — keep every
   cast x inside roughly 656..1264 so nothing is cropped off; wide backgrounds are fine as-is. */
const L = (d, draw, extra) => Object.assign({ d, draw }, extra || {});
const cloudBank = (y, a, col, d = .5, seed = 4) => FX.clouds({ y, d, n: 13, scale: 1.5, spread: 90, speed: 7, col: col || ['#b7b8ae', '#3d403f'], a, seed });
const GOLDC = '#f0cf7a';
const CX = 960; /* centre of the safe column */

VIDEO3({
  title: 'अरुणासुर और भ्रामरी देवी — Short', format: 'short', target: 48, ending: 2.6, fadeIn: 1.0,
  music: { root: 'D', bpm: 58, seed: 7, level: 1 },
  shots: [
    /* 1 ─ the cunning boon */
    { line: 'एक असुर इतना चालाक था कि उसने ब्रह्मा जी से ऐसा वरदान मांगा कि दो पैर या चार पैर वाला कोई भी जीव उसे कभी मार न सके।', tone: 'cosmos', mood: 'wonder', energy: .4, tr: 'cut',
      cues: [{ at: .2, snd: 'bell', n: 19, v: .8 }, { at: 4.2, snd: 'chime', v: .5 }],
      layers: () => [FX.sky('cosmos', { stars: 110, glow: { x: CX, y: 440, r: 1000, a: .5, color: '#fff0c8' } }), FX.clouds({ y: 800, d: .1, n: 7, col: ['#8d908a', '#2a2d2d'], a: .5, speed: 5 }),
        FX.mandala({ x: CX, y: 470, r: 480, d: .3, a: .55, speed: .07 }), FX.rays({ x: CX, y: -120, spread: .9, n: 7, len: 1500, a: .16, d: .32 }),
        FX.lotus({ x: CX, y: 1120, s: .8, d: .5 }), cloudBank(1150, .9, null, .52), FX.fog({ y: 1120, a: .25, d: .56 }), FX.motes({ n: 60, color: '#ffe9a8', size: 2.4, d: .66 })],
      cast: [{ c: CAST.brahma, x: CX, y: 1120, s: .96, pose: 'seat', acts: [[3.2, 'bless', 1]], glow: { r: 520, color: '#fff0c0', a: .32 } },
        { c: CAST.arunasura, x: CX, y: 1660, s: 1.04, pose: 'idle', acts: [[.2, 'namaste', 1], [4.2, 'cunning', .9]], talk: [[.6, 6.6]] }],
      cam: { keys: [[0, 960, 1420, 1, 'io'], [7, 960, 1340, 1.1, 'io']] } },

    /* 2 ─ almost immortal, his name */
    { line: 'इस वरदान ने उसे लगभग अमर बना दिया। उसका नाम था—अरुणासुर।', tone: 'dusk', mood: 'power', energy: .74, tr: 'zoom',
      cues: [{ at: .1, snd: 'boom', v: .8 }, { at: 2.6, snd: 'gong', v: 1 }],
      layers: () => [FX.sky('dusk', { glow: { x: CX, y: 1000, r: 1000, a: .45, color: '#ff8a40' } }), FX.clouds({ y: 700, d: .1, n: 7, col: ['#5a4038', '#1a1110'], a: .8, speed: 8 }),
        FX.mandala({ x: CX, y: 1040, r: 600, d: .3, a: .75, speed: .16, color: '#f3d58a' }), FX.ground({ y: 1600, c1: '#150f0e', c2: '#050303', d: .45 }),
        FX.shield({ x: CX, y: 1060, r: 420, d: .64, color: '#ffcf7a', fade: [0, 1], hits: [{ t: 1.1, ang: -.9 }, { t: 1.7, ang: .4 }] }),
        FX.bolt({ t0: 1, dur: .3, from: [500, 400], to: [800, 820], color: '#ffd9a0', d: .7 }), FX.bolt({ t0: 1.6, dur: .3, from: [1400, 500], to: [1100, 900], color: '#ffd9a0', d: .7 }),
        FX.embers({ x: CX, y: 1500, n: 70, r: 340, rise: 340, spawn: 3, d: .66 })],
      cast: [{ c: CAST.arunasura, x: CX, y: 1560, s: 1.14, pose: 'proud', acts: [[1.4, 'roar', .9], [2.7, 'roar', .7]], glow: { r: 480, color: '#ff7a3a', a: .2 }, talk: [[2.8, 4.3]] }],
      cam: { keys: [[0, 960, 1250, 1.1, 'io'], [4.6, 960, 1150, 1.3, 'io']] } },

    /* 3 ─ the assault on Svarga, devas driven out */
    { line: 'वरदान मिलने के बाद वह इतना शक्तिशाली हो गया कि उसने स्वर्ग पर आक्रमण कर दिया और सभी देवताओं को खदेड़ कर बाहर निकाल दिया।', tone: 'heaven', mood: 'war', energy: .9, tr: 'whip',
      cues: [{ at: .1, snd: 'riser', dur: 2.6, v: .8 }, { at: 2.4, snd: 'hit', v: .9 }, { at: 3.6, snd: 'boom', v: .7 }],
      layers: () => [FX.sky('heaven', { glow: { x: CX, y: 760, r: 1000, a: .55, color: '#fff0b0' } }), Object.assign(FX.sky('storm'), { fade: [.3, 4.6] }),
        FX.clouds({ y: 700, d: .1, n: 8, col: ['#efe8cf', '#8e9087'], a: .7, speed: 6 }), FX.palace({ x: CX, y: 1200, s: 1.5, d: .22, color: '#c9ad6a', lit: '#fff2b0' }),
        FX.gate({ x: CX, y: 1340, w: 560, h: 560, d: .38, color: '#2a2417', glow: '#ffe7a0' }), cloudBank(1360, .95, ['#d9d6c4', '#5a5c58'], .45),
        FX.army({ x: 300, y: 1600, n: 10, span: 900, vx: 110, step: 5, s: .72, color: '#0a0707', eyes: '#ff5a2a', d: .52, rowGap: 24 }),
        FX.bolt({ t0: 2.4, dur: .35, from: [700, 300], to: [900, 760], color: '#fff2c0', d: .7 }),
        FX.embers({ x: CX, y: 1420, n: 60, r: 500, rise: 380, spawn: 5, d: .66, color: '#ff8a40' })],
      cast: [{ c: CAST.arunasura, x: CX, y: 1660, s: 1.1, pose: 'proud', acts: [[.9, 'command', .9], [3.3, 'roar', .8]], talk: [[.8, 5.8]], shadow: true },
        { c: CAST.indra, x: [[0, 1180], [3.4, 760]], y: 1560, s: .62, flip: true, walk: 1, walkSpeed: 7, pose: 'stagger', shadow: true },
        { c: CAST.agni, x: [[0, 760], [3.4, 1160]], y: 1570, s: .6, walk: 1, walkSpeed: 7.4, pose: 'grief' }],
      cam: { keys: [[0, 960, 1300, 1.0, 'io'], [5, 960, 1260, 1.08, 'io']] } },

    /* 4 ─ devas can't win, go to Durga */
    { line: 'देवता उसके वरदान की वजह से उसे हरा नहीं पा रहे थे। इसीलिए वे मदद के लिए मां दुर्गा के पास गए।', tone: 'night', mood: 'hope', energy: .42, tr: 'dip',
      cues: [{ at: .6, snd: 'hit', v: .6 }, { at: 3.4, snd: 'chime', v: .6 }],
      layers: () => [FX.sky('night', { stars: 180, moon: { x: 1250, y: 420, r: 80 }, glow: { x: CX, y: 500, r: 900, a: .4, color: '#ffe3a0' } }),
        FX.ridge({ y: 1100, amp: 260, c1: '#202c2f', c2: '#0b1012', d: .08, seed: 12, peak: 320, a: .9 }), FX.ridge({ y: 1300, amp: 220, c1: '#142022', c2: '#070a0b', d: .16, seed: 14, peak: 200 }),
        FX.glow(CX, 560, 420, '#ffe6a8', .7, .12), FX.rays({ x: CX, y: 560, angle: Math.PI / 2, spread: 1.6, n: 7, a: .16, d: .14, color: '#ffe6a8', len: 1300 }),
        FX.fog({ y: 1420, a: .3, d: .5, color: '#a9b8b4' }), FX.motes({ n: 70, color: '#ffe9a8', size: 2.2, d: .66 })],
      cast: [{ c: CAST.indra, x: [[0, 760], [4.2, 1000]], y: 1500, s: .58, walk: 1, walkSpeed: 5, pose: 'idle', props: { R: 'diya' } },
        { c: CAST.agni, x: [[0, 1140], [4.2, 920]], y: 1502, s: .56, walk: 1, walkSpeed: 5.3, pose: 'grief', props: { R: 'diya' } }],
      cam: { keys: [[0, 960, 1300, 1, 'io'], [5.4, 960, 1000, 1.1, 'io']] } },

    /* 5 ─ Durga finds the weakness, becomes Bhramari, unleashes bees */
    { line: 'और मां दुर्गा को एक ऐसी कमजोरी मिल गई, जिसे अरुणासुर पूरी तरह नजरअंदाज कर चुका था। उन्होंने भ्रामरी देवी का रूप धारण किया और उस पर तथा उसकी सेना पर लाखों मधुमक्खियां छोड़ दीं।', tone: 'divine', mood: 'reveal', energy: .85, buzz: .85, tr: 'glow',
      cues: [{ at: .3, snd: 'bell', n: 24, v: .8 }, { at: 3.6, snd: 'riser', dur: 1.6, v: .9 }, { at: 5.3, snd: 'hit', v: .7 }, { at: 5.3, snd: 'chime', v: .8 }],
      layers: () => [FX.sky('divine', { stars: 60, glow: { x: CX, y: 1000, r: 1100, a: .5, color: '#ffe6a0' } }), FX.mandala({ x: CX, y: 1000, r: 600, d: .26, a: .6, speed: .25, color: '#ffe9a8' }), FX.rays({ x: CX, y: 1000, angle: Math.PI / 2, spread: 5, n: 14, a: .1, d: .3, color: '#ffe08a', len: 1600 }),
        cloudBank(1550, .9, ['#d6c9a4', '#5b523c'], .5), FX.lotus({ x: CX, y: 1620, s: .76, d: .52 }), FX.motes({ n: 90, color: '#fff0c0', size: 2.4, d: .66 }),
        Object.assign(FX.glow(CX, 1020, 760, '#fff3c0', .5, .7), { fade: [3.3, 3.8] }), FX.orbit({ x: CX, y: 1040, r: 400, n: 130, size: 4.2, speed: 1.4, fade: [3.8, 4.5], d: .66 }),
        FX.swarm({ from: [740, 1080], to: [1180, 1260], n: 900, t0: 3.8, travel: 2.2, loop: true, spread: 230, size: 4.2, d: .68, glow: true, arc: 100, seed: 3 })],
      cast: [{ c: CAST.durga, x: CX, y: 1640, s: 1.08, pose: 'divine', acts: [[1.4, 'calm', 1], [2.6, 'bless', 1]], alpha: [[0, 1], [3.1, 1], [3.6, 0]], glow: { r: 520, color: '#ffe3a0', a: .28 } },
        { c: CAST.bhramari, x: CX, y: 1640, s: 1.08, pose: 'divine', acts: [[3.8, 'unleash', 1]], alpha: [[0, 0], [3.1, 0], [3.8, 1]], glow: { r: 560, color: '#ffd24a', a: .34 }, talk: [[3.9, 7.4]] }],
      cam: { keys: [[0, 960, 1360, 1.1, 'io'], [3.4, 960, 1150, 1.5, 'io'], [6, 960, 1150, 1.4, 'io']] } },

    /* 6 ─ his protections, the forgotten six legs, his end */
    { line: 'अरुणासुर ने खुद को हथियारों और दो या चार पैर वाले जीवों से ही सुरक्षित कर लिया था, लेकिन वह एक बहुत छोटी सी बात भूल गया था—मधुमक्खियों के छह पैर होते हैं। और इसी तरह मां दुर्गा ने अरुणासुर का वध किया।', tone: 'dusk', mood: 'triumph', energy: .8, buzz: .6, tr: 'wipe',
      cues: [{ at: 3.2, snd: 'bell', n: 28, v: .7 }, { at: 5.2, snd: 'chime', v: .8 }, { at: 6.4, snd: 'hit', v: .8 }, { at: 7.4, snd: 'boom', v: .9 }],
      layers: () => [FX.sky('dusk', { glow: { x: CX, y: 1060, r: 1000, a: .4, color: '#ff8a40' } }), FX.clouds({ y: 700, d: .1, n: 8, col: ['#4a3430', '#150e0d'], a: .85, speed: 7 }), FX.ground({ y: 1600, c1: '#191010', c2: '#060303', d: .45 }),
        FX.mandala({ x: CX, y: 1060, r: 560, d: .3, a: .5, speed: .1, color: GOLDC }), FX.shield({ x: CX, y: 1070, r: 440, d: .64, color: '#ffcf7a', a: .75, fade: [0, 1] }),
        L(.82, (g, t) => { const u = clamp((t - 5.0) / 2.6), e = EASE.io(u), x = lerp(1500, 940, e) + Math.sin(t * 2.2) * 20 * (1 - u), y = lerp(500, 820, e) + Math.cos(t * 2.7) * 16 * (1 - u), s = lerp(.5, 1.0, e); if (t < 4.8) return; g.save(); g.translate(x, y); g.rotate(lerp(-.9, -.15, e)); g.scale(s, s); drawBeeDorsal(g, t, { legLit: 7, glow: 1 }); g.restore(); }),
        Object.assign(FX.glow(CX, 1200, 1100, '#ffe08a', .7, .12), { fade: [6.6, 7.6] }), FX.swarm({ from: [1350, 300], to: [760, 1200], n: 700, t0: 0, travel: 1.9, loop: true, spread: 260, size: 4.2, d: .68, arc: 140, seed: 21 }),
        FX.embers({ x: CX, y: 1460, n: 110, r: 180, rise: 460, spawn: 1.4, t0: 6.2, color: '#ffd68a', d: .66 })],
      cast: [{ c: CAST.arunasura, x: CX, y: 1660, s: 1.08, pose: 'proud', acts: [[.2, 'smirk', .8], [3.0, 'shock', .6], [4.9, 'stagger', .5], [5.8, 'cower', .5]], talk: [[.4, 4.8]], rot: [[0, 0], [5.9, 0], [6.9, 82, 'in']], alpha: [[0, 1], [6.6, 1], [7.6, 0]] },
        { c: CAST.bhramari, x: CX, y: 1620, s: 1.02, pose: 'unleash', acts: [[6.0, 'victory', 1]], alpha: [[0, 0], [5.8, 0], [6.2, 1]], glow: { r: 560, color: '#ffd24a', a: .35 } }],
      cam: { keys: [[0, 960, 1300, 1.0, 'io'], [3.0, 960, 850, 1.7, 'io'], [5.0, 960, 1300, 1.05, 'io'], [7.4, 960, 1260, 1.1, 'io']], shake: 2 } },
  ],
});
