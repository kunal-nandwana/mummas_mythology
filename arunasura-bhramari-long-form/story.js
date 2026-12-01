/* Arunasura and Bhramari Devi: first video on engine3 (16:9, 1920x1080).
   Tone map: every shot has mood + energy (drives the composed music), cues (sound hits) and buzz (swarm hum). */
const L = (d, draw, extra) => Object.assign({ d, draw }, extra || {});
const cloudBank = (y, a, col, d = .5, seed = 4) => FX.clouds({ y, d, n: 13, scale: 1.5, spread: 90, speed: 7, col: col || ['#b7b8ae', '#3d403f'], a, seed });
const GOLDC = '#f0cf7a';

/* ring of "two-legged / four-legged" protection symbols orbiting a centre */
const iconRing = (x, y, rx, ry, d = .58) => L(d, (g, t) => {
  const n = 8; for (let i = 0; i < n; i++) { const a = t * .45 + i / n * TAU, px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry, dp = (Math.sin(a) + 1) / 2, s = .24 + .22 * dp, col = rgba(GOLDC, .32 + .55 * dp); (i % 2 ? drawQuad : drawBiped)(g, px, py + s * 90, s, col, false, t); }
});

VIDEO3({
  title: 'अरुणासुर और भ्रामरी देवी', target: 66, ending: 3.2, fadeIn: 1.2,
  music: { root: 'D', bpm: 54, seed: 7, level: 1 },
  shots: [
    /* 1 ─ Brahmaloka: the cunning request */
    { line: 'एक असुर इतना चालाक था कि उसने ब्रह्मा जी से ऐसा वरदान मांगा', tone: 'cosmos', mood: 'wonder', energy: .38, tr: 'cut',
      cues: [{ at: .2, snd: 'bell', n: 19, v: .8 }, { at: 3.4, snd: 'chime', v: .5 }],
      layers: () => [FX.sky('cosmos', { stars: 130, glow: { x: 1290, y: 430, r: 950, a: .5, color: '#fff0c8' } }), FX.clouds({ y: 780, d: .1, n: 8, col: ['#8d908a', '#2a2d2d'], a: .5, speed: 5 }),
        FX.mandala({ x: 1290, y: 450, r: 470, d: .3, a: .55, speed: .07 }), FX.rays({ x: 1290, y: -120, spread: .9, n: 7, len: 1500, a: .16, d: .32 }),
        FX.lotus({ x: 1290, y: 930, s: .78, d: .5 }), cloudBank(1010, .9, null, .52), FX.fog({ y: 930, a: .25, d: .56 }), FX.motes({ n: 70, color: '#ffe9a8', size: 2.4, d: .66 })],
      cast: [{ c: CAST.brahma, x: 1290, y: 930, s: .88, pose: 'seat', acts: [[2.6, 'bless', 1]], glow: { r: 520, color: '#fff0c0', a: .32 } },
        { c: CAST.arunasura, x: 560, y: 940, s: .86, pose: 'idle', acts: [[.2, 'namaste', 1], [3.4, 'cunning', .9]], talk: [[.6, 4.6]] }],
      cam: { keys: [[0, 1060, 560, 1, 'io'], [5.1, 1010, 520, 1.14, 'io']] } },

    /* 2 ─ the boon: no two-legged, no four-legged creature */
    { line: 'कि दो पैर या चार पैर वाला कोई भी जीव उसे कभी मार न सके।', tone: 'storm', mood: 'scheme', energy: .5, tr: 'fade',
      cues: [{ at: 1.3, snd: 'hit', v: .4 }, { at: 2.4, snd: 'hit', v: .4 }, { at: 3.7, snd: 'gong', v: .7 }],
      layers: () => [FX.sky('storm', { stars: 0, glow: { x: 640, y: 560, r: 900, a: .3, color: '#ff6a3a' } }), FX.clouds({ y: 360, d: .12, n: 9, col: ['#4b4846', '#161515'], a: .8, speed: 6 }),
        FX.ridge({ y: 800, amp: 200, c1: '#0d0c0c', c2: '#050505', d: .2, seed: 3 }), FX.fog({ y: 880, a: .28, d: .5, color: '#a08070' }),
        L(.64, (g, t) => { const a1 = smooth(.7, 1.4, t), a2 = smooth(1.9, 2.6, t), lit1 = a1 > .9, lit2 = a2 > .9;
          g.save(); g.globalAlpha = a1; drawBiped(g, 1190, 700, 1.3, '#e9e2c9', lit1, t); g.restore(); drawNumeral(g, '२', 1190, 780, 74, GOLDC, a1);
          g.save(); g.globalAlpha = a2; drawQuad(g, 1470, 700, 1.15, '#e9e2c9', lit2, t); g.restore(); drawNumeral(g, '४', 1500, 780, 74, GOLDC, a2); }),
        FX.mandala({ x: 1340, y: 520, r: 380, d: .62, a: .8, speed: .25, fade: [3.4, 4.3], color: GOLDC }), FX.motes({ n: 50, color: '#ffb48a', size: 2, d: .66, rise: 20 })],
      cast: [{ c: CAST.arunasura, x: 520, y: 1230, s: 1.62, pose: 'scheme', talk: [[.2, 4.6]], acts: [[3.4, 'smirk', .8]], shadow: false }],
      cam: { keys: [[0, 740, 520, 1, 'io'], [5, 780, 510, 1.06, 'io']] } },

    /* 3 ─ almost immortal */
    { line: 'इस वरदान ने उसे लगभग अमर बना दिया।', tone: 'dusk', mood: 'power', energy: .72, tr: 'zoom',
      cues: [{ at: .1, snd: 'boom', v: .8 }],
      layers: () => [FX.sky('dusk', { glow: { x: 960, y: 520, r: 900, a: .45, color: '#ff8a40' } }), FX.clouds({ y: 300, d: .1, n: 9, col: ['#5a4038', '#1a1110'], a: .8, speed: 8 }),
        FX.mandala({ x: 960, y: 560, r: 560, d: .3, a: .75, speed: .16, color: '#f3d58a' }), FX.ground({ y: 920, c1: '#150f0e', c2: '#050303', d: .45 }),
        FX.shield({ x: 960, y: 580, r: 360, d: .64, color: '#ffcf7a', fade: [0, 1], hits: [{ t: 1.1, ang: -.9 }, { t: 1.7, ang: .4 }, { t: 2.3, ang: 2.4 }] }),
        FX.bolt({ t0: 1, dur: .3, from: [330, 100], to: [700, 420], color: '#ffd9a0', d: .7 }), FX.bolt({ t0: 1.6, dur: .3, from: [1650, 200], to: [1290, 580], color: '#ffd9a0', d: .7 }),
        FX.embers({ x: 960, y: 900, n: 70, r: 340, rise: 340, spawn: 3, d: .66 })],
      cast: [{ c: CAST.arunasura, x: 960, y: 960, s: 1.0, pose: 'proud', acts: [[1.4, 'roar', .9]], glow: { r: 480, color: '#ff7a3a', a: .2 } }],
      cam: { keys: [[0, 960, 600, 1.0, 'io'], [3.1, 960, 520, 1.22, 'io']] } },

    /* 4 ─ the name */
    { line: 'उसका नाम था—अरुणासुर।', tone: 'ember', mood: 'power', energy: .86, tr: 'flash',
      cues: [{ at: .05, snd: 'gong', v: 1 }],
      layers: () => [FX.sky('ember', { stars: 0 }), FX.moon(960, 330, 210, .06, { color: '#e8a780' }), FX.clouds({ y: 540, d: .14, n: 11, col: ['#5a3a30', '#150c0a'], a: .85, speed: 12 }),
        FX.ridge({ y: 880, amp: 160, c1: '#120a08', c2: '#050202', d: .25, seed: 9, peak: 220 }), FX.ground({ y: 940, c1: '#1a0f0c', c2: '#050202', d: .4, rim: '#ff9060' }),
        FX.rays({ x: 960, y: 330, angle: Math.PI / 2, spread: 2.4, n: 11, a: .16, color: '#ff9a60', d: .3, len: 1400 }), FX.embers({ x: 960, y: 940, n: 90, r: 700, rise: 520, spawn: 2, d: .66 })],
      cast: [{ c: CAST.arunasura, x: 960, y: 1010, s: 1.12, pose: 'proud', acts: [[.3, 'roar', .8]], glow: { r: 520, color: '#ff6a30', a: .25 }, talk: [[.4, 1.9]] }],
      cam: { keys: [[0, 960, 640, 1.3, 'out'], [2.2, 960, 560, 1.0, 'out']] } },

    /* 5 ─ the assault on Svarga */
    { line: 'वरदान मिलने के बाद वह इतना शक्तिशाली हो गया कि उसने स्वर्ग पर आक्रमण कर दिया', tone: 'heaven', mood: 'war', energy: .92, tr: 'whip',
      cues: [{ at: .1, snd: 'riser', dur: 3, v: .8 }, { at: 2.7, snd: 'hit', v: .9 }, { at: 4.4, snd: 'hit', v: .8 }],
      layers: () => [FX.sky('heaven', { glow: { x: 1450, y: 460, r: 1000, a: .6, color: '#fff0b0' } }), Object.assign(FX.sky('storm'), { fade: [.4, 5.2] }),
        FX.clouds({ y: 520, d: .1, n: 10, col: ['#efe8cf', '#8e9087'], a: .7, speed: 6 }), FX.palace({ x: 1500, y: 760, s: 1.7, d: .22, color: '#c9ad6a', lit: '#fff2b0' }),
        FX.gate({ x: 1480, y: 900, w: 560, h: 560, d: .38, color: '#2a2417', glow: '#ffe7a0' }), cloudBank(1000, .95, ['#d9d6c4', '#5a5c58'], .45),
        FX.army({ x: -600, y: 930, n: 15, span: 1500, vx: 175, step: 5, s: .8, color: '#0a0707', eyes: '#ff5a2a', d: .52, rowGap: 26 }),
        FX.bolt({ t0: 2.7, dur: .35, from: [700, -100], to: [900, 360], color: '#fff2c0', d: .7 }), FX.bolt({ t0: 4.4, dur: .35, from: [1200, -100], to: [1350, 300], color: '#fff2c0', d: .7 }),
        FX.embers({ x: 600, y: 900, n: 80, r: 600, rise: 420, spawn: 5, d: .66, color: '#ff8a40' })],
      cast: [{ c: CAST.arunasura, x: 600, y: 960, s: .98, pose: 'proud', acts: [[1.2, 'command', .9], [4.2, 'roar', .8]], talk: [[1, 6]], shadow: true }],
      cam: { keys: [[0, 760, 560, 1.0, 'io'], [6.4, 1200, 540, 1.06, 'io']] } },

    /* 6 ─ the devas are driven out */
    { line: 'और सभी देवताओं को खदेड़ कर बाहर निकाल दिया।', tone: 'dusk', mood: 'dread', energy: .6, tr: 'fade',
      cues: [{ at: .2, snd: 'boom', v: .6 }],
      layers: () => [FX.sky('dusk', { glow: { x: 1400, y: 500, r: 900, a: .35, color: '#ffc080' } }), FX.clouds({ y: 360, d: .1, n: 9, col: ['#5a4a42', '#1b1413'], a: .8, speed: 9 }),
        FX.palace({ x: 1450, y: 880, s: 1.6, d: .2, color: '#3a3226', lit: '#d9a85a', a: .9 }), FX.rays({ x: 1500, y: 200, angle: Math.PI / 2 + .3, spread: 1.2, n: 7, a: .12, d: .3, color: '#ffd9a0' }), cloudBank(1000, .95, ['#8a7a6a', '#2a2423'], .5), FX.fog({ y: 930, a: .3, d: .56, color: '#b09a86' }),
        FX.motes({ n: 60, color: '#ffb87a', size: 2, d: .66, wind: -40 })],
      cast: [{ c: CAST.arunasura, x: 1520, y: 1000, s: 2.0, d: .42, alpha: .6, blur: 5, flip: true, pose: 'roar', shadow: false },
        { c: CAST.indra, x: [[0, 1200], [3.8, 260]], y: 940, s: .78, flip: true, walk: 1, walkSpeed: 7, pose: 'stagger', shadow: true },
        { c: CAST.agni, x: [[0, 1450], [3.8, 520]], y: 950, s: .74, flip: true, walk: 1, walkSpeed: 7.4, pose: 'grief' },
        { c: CAST.vayu, x: [[0, 1700], [3.8, 780]], y: 945, s: .72, flip: true, walk: 1, walkSpeed: 6.8, pose: 'cower' },
        { c: CAST.varuna, x: [[0, 1950], [3.8, 1040]], y: 955, s: .7, flip: true, walk: 1, walkSpeed: 7.2, pose: 'grief' }],
      cam: { keys: [[0, 1080, 570, 1.0, 'io'], [3.8, 860, 560, 1.08, 'io']] } },

    /* 7 ─ the boon shield: nothing the devas throw can hurt him */
    { line: 'देवता उसके वरदान की वजह से उसे हरा नहीं पा रहे थे।', tone: 'storm', mood: 'war', energy: .78, tr: 'cut',
      cues: [{ at: .95, snd: 'hit', v: .8 }, { at: 1.95, snd: 'hit', v: .8 }, { at: 2.95, snd: 'hit', v: .9 }],
      layers: () => [FX.sky('storm', { glow: { x: 1450, y: 480, r: 800, a: .3, color: '#ffb070' } }), FX.clouds({ y: 340, d: .1, n: 9, col: ['#4a4a46', '#121212'], a: .85, speed: 8 }), FX.ridge({ y: 860, amp: 150, c1: '#0e0e0d', c2: '#060606', d: .22, seed: 5 }),
        FX.ground({ y: 930, c1: '#171514', c2: '#060606', d: .45 }), FX.fog({ y: 940, a: .28, d: .56 }),
        FX.shield({ x: 1400, y: 620, r: 360, d: .68, color: '#ffcf7a', hits: [{ t: 1, ang: Math.PI }, { t: 2, ang: Math.PI * .85 }, { t: 3, ang: Math.PI * 1.15 }] }),
        FX.bolt({ t0: .7, dur: .3, from: [560, 420], to: [1050, 620], color: '#a8d4ff', d: .7 }), FX.bolt({ t0: 1.7, dur: .3, from: [650, 470], to: [1060, 580], color: '#ff9a4a', d: .7 }), FX.bolt({ t0: 2.7, dur: .3, from: [560, 420], to: [1050, 660], color: '#a8d4ff', d: .7 }),
        FX.embers({ x: 1060, y: 620, n: 60, r: 80, rise: 160, spawn: 3, t0: .9, d: .7, color: '#ffe0a0' })],
      cast: [{ c: CAST.indra, x: 460, y: 940, s: .92, pose: 'hold', acts: [[.35, 'strike', .35], [1.5, 'hold', .5], [2.35, 'strike', .35], [3.5, 'grief', .6]], props: { R: 'vajra' } },
        { c: CAST.agni, x: 250, y: 950, s: .82, pose: 'idle', acts: [[1.4, 'strike', .4], [2.6, 'cower', .5]] },
        { c: CAST.arunasura, x: 1420, y: 950, s: 1.0, flip: true, pose: 'smirk', acts: [[3.4, 'roar', .6]], talk: false }],
      cam: { keys: [[0, 880, 560, 1.0, 'io'], [4.4, 960, 560, 1.1, 'io']] } },

    /* 8 ─ the devas climb to Maa Durga */
    { line: 'इसीलिए वे मदद के लिए मां दुर्गा के पास गए।', tone: 'night', mood: 'hope', energy: .42, tr: 'dip',
      cues: [{ at: 2.6, snd: 'chime', v: .6 }],
      layers: () => [FX.sky('night', { stars: 220, moon: { x: 300, y: 260, r: 80 }, glow: { x: 1560, y: 330, r: 800, a: .5, color: '#ffe3a0' } }),
        FX.ridge({ y: 640, amp: 300, c1: '#202c2f', c2: '#0b1012', d: .08, seed: 12, peak: 380, a: .9 }), FX.ridge({ y: 760, amp: 240, c1: '#142022', c2: '#070a0b', d: .16, seed: 14, peak: 220 }),
        FX.glow(1560, 330, 380, '#ffe6a8', .8, .12), FX.rays({ x: 1560, y: 330, angle: Math.PI / 2, spread: 1.6, n: 9, a: .18, d: .14, color: '#ffe6a8', len: 1300 }),
        FX.ridge({ y: 930, amp: 120, c1: '#0b1214', c2: '#050708', d: .4, seed: 21 }), FX.fog({ y: 880, a: .3, d: .5, color: '#a9b8b4' }), FX.motes({ n: 80, color: '#ffe9a8', size: 2.2, d: .66 })],
      cast: [{ c: CAST.indra, x: [[0, -60], [3.8, 760]], y: 930, s: .5, walk: 1, walkSpeed: 5, pose: 'idle', props: { R: 'diya' } },
        { c: CAST.agni, x: [[0, -190], [3.8, 630]], y: 930, s: .48, walk: 1, walkSpeed: 5.3, pose: 'grief', props: { R: 'diya' } },
        { c: CAST.vayu, x: [[0, -320], [3.8, 510]], y: 932, s: .47, walk: 1, walkSpeed: 4.8, pose: 'grief' },
        { c: CAST.varuna, x: [[0, -440], [3.8, 390]], y: 934, s: .46, walk: 1, walkSpeed: 5.1, pose: 'grief' }],
      cam: { keys: [[0, 900, 720, 1, 'io'], [3.8, 1060, 470, 1.08, 'io']] } },

    /* 9 ─ Durga sees the overlooked weakness */
    { line: 'और मां दुर्गा को एक ऐसी कमजोरी मिल गई, जिसे अरुणासुर पूरी तरह नजरअंदाज कर चुका था।', tone: 'divine', mood: 'divine', energy: .56, tr: 'fade',
      cues: [{ at: .3, snd: 'bell', n: 24, v: .8 }, { at: 3.6, snd: 'chime', v: .9 }],
      layers: () => [FX.sky('divine', { stars: 60, glow: { x: 760, y: 440, r: 1000, a: .5, color: '#ffe6a0' } }), FX.mandala({ x: 760, y: 440, r: 520, d: .26, a: .6, speed: .06 }), FX.rays({ x: 760, y: -150, spread: 1.0, n: 7, a: .15, d: .3 }),
        cloudBank(1020, .95, ['#cfc7ad', '#4d4a42'], .5), FX.lotus({ x: 760, y: 960, s: .72, d: .52 }), FX.motes({ n: 90, color: '#fff0c0', size: 2.4, d: .66 }),
        FX.shield({ x: 1470, y: 380, r: 210, d: .62, color: '#ffcf7a', a: .9, fade: [2.0, 2.9], hits: [] }),
        L(.64, (g, t) => { const a = smooth(2.3, 3.1, t); g.save(); g.globalAlpha = a; drawBiped(g, 1400, 450, .46, rgba(GOLDC, .8), false, t); drawQuad(g, 1540, 450, .46, rgba(GOLDC, .8), false, t); g.restore();
          const b = smooth(3.6, 4.4, t); if (b > 0) { const x = lerp(1590, 1760, EASE.out(b)), y = lerp(300, 150, EASE.out(b)) + Math.sin(t * 4) * 6, rg = g.createRadialGradient(x, y, 0, x, y, 60); rg.addColorStop(0, `rgba(255,236,170,${.9 * b})`); rg.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = rg; g.fillRect(x - 60, y - 60, 120, 120); g.fillStyle = `rgba(255,255,255,${b})`; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); } })],
      cast: [{ c: CAST.lion, x: 1230, y: 960, s: .6, flip: true },
        { c: CAST.durga, x: 760, y: 950, s: .98, pose: 'divine', acts: [[2.2, 'calm', 1], [3.4, 'bless', 1]], glow: { r: 520, color: '#ffe3a0', a: .28 } }],
      cam: { keys: [[0, 960, 560, 1.0, 'io'], [6.8, 880, 470, 1.4, 'io']] } },

    /* 10 ─ Durga becomes Bhramari */
    { line: 'उन्होंने भ्रामरी देवी का रूप धारण किया', tone: 'divine', mood: 'reveal', energy: .82, tr: 'glow',
      cues: [{ at: .1, snd: 'riser', dur: 1.6, v: .9 }, { at: 1.8, snd: 'hit', v: .7 }, { at: 1.8, snd: 'chime', v: .8 }],
      layers: () => [FX.sky('divine', { stars: 40, glow: { x: 960, y: 480, r: 1000, a: .42, color: '#ffdf8a' } }), FX.mandala({ x: 960, y: 480, r: 600, d: .26, a: .6, speed: .3, color: '#ffe9a8' }), FX.rays({ x: 960, y: 480, angle: Math.PI / 2, spread: 6, n: 16, a: .09, d: .3, color: '#ffe08a', len: 1500 }),
        cloudBank(1020, .9, ['#d6c9a4', '#5b523c'], .5), FX.orbit({ x: 960, y: 500, r: 380, n: 160, size: 4.5, speed: 1.6, fade: [.3, 1.2], d: .66 }), FX.motes({ n: 80, color: '#ffe08a', size: 2.4, d: .7 }),
        Object.assign(FX.glow(960, 500, 700, '#fff3c0', .55, .7), { fade: [1.2, 1.7] })],
      cast: [{ c: CAST.durga, x: 960, y: 960, s: .98, pose: 'divine', acts: [[.8, 'unleash', .8]], alpha: [[0, 1], [1.4, 1], [1.9, 0]], glow: { r: 520, color: '#ffe3a0', a: .3 } },
        { c: CAST.bhramari, x: 960, y: 960, s: .98, pose: 'divine', acts: [[2.0, 'unleash', 1]], alpha: [[0, 0], [1.4, 0], [2.1, 1]], glow: { r: 560, color: '#ffd24a', a: .34 } }],
      cam: { keys: [[0, 960, 520, 1.0, 'io'], [3.4, 960, 450, 1.2, 'io']], roll: [[0, 0], [3.4, 0]] } },

    /* 11 ─ millions of bees */
    { line: 'और उस पर तथा उसकी सेना पर लाखों मधुमक्खियां छोड़ दीं।', tone: 'night', mood: 'swarm', energy: .95, buzz: .85, tr: 'whip',
      cues: [{ at: .5, snd: 'boom', v: .9 }],
      layers: () => [FX.sky('night', { stars: 100, moon: { x: 1540, y: 220, r: 90 }, glow: { x: 700, y: 480, r: 700, a: .3, color: '#ffd24a' } }), FX.ridge({ y: 790, amp: 160, c1: '#14191b', c2: '#060808', d: .2, seed: 8 }),
        FX.ground({ y: 930, c1: '#0e1213', c2: '#040506', d: .42 }), FX.fog({ y: 930, a: .26, d: .5 }),
        FX.army({ x: 1000, y: 930, n: 14, span: 1000, vx: 150, step: 6, s: .78, color: '#0a0707', eyes: '#ff5a2a', d: .5, rowGap: 26 }),
        FX.swarm({ from: [740, 520], to: [1560, 700], n: 1100, t0: .5, travel: 2.2, loop: true, spread: 230, size: 4.4, d: .68, glow: true, arc: 110, seed: 3 }),
        FX.swarm({ from: [700, 380], to: [1400, 640], n: 500, t0: 1, travel: 2.6, loop: true, spread: 300, size: 3.4, d: .56, arc: 190, seed: 8 }),
        FX.orbit({ x: 660, y: 520, r: 300, n: 90, size: 4, speed: 1.3, d: .66 })],
      cast: [{ c: CAST.bhramari, x: 640, y: 950, s: .96, pose: 'divine', acts: [[.4, 'unleash', .7]], glow: { r: 560, color: '#ffd24a', a: .32 }, talk: [[.4, 3.6]] }],
      cam: { keys: [[0, 880, 560, 1.0, 'io'], [2.4, 1060, 580, 1.04, 'io'], [4.6, 1220, 590, 1.1, 'io']], shake: 2 } },

    /* 12 ─ his protections: weapons, two-legged and four-legged guards */
    { line: 'अरुणासुर ने खुद को हथियारों और दो या चार पैर वाले जीवों से ही सुरक्षित कर लिया था,', tone: 'dusk', mood: 'scheme', energy: .52, tr: 'wipe',
      cues: [{ at: 3.4, snd: 'sting', v: .5 }],
      layers: () => [FX.sky('dusk', { glow: { x: 960, y: 520, r: 900, a: .38, color: '#ff8a40' } }), FX.clouds({ y: 330, d: .1, n: 9, col: ['#4a3430', '#150e0d'], a: .85, speed: 7 }), FX.ridge({ y: 850, amp: 170, c1: '#150d0b', c2: '#060303', d: .22, seed: 6 }),
        FX.ground({ y: 930, c1: '#191010', c2: '#060303', d: .45 }), FX.mandala({ x: 960, y: 560, r: 520, d: .3, a: .55, speed: .1, color: GOLDC }), iconRing(960, 560, 520, 150, .58),
        FX.shield({ x: 960, y: 570, r: 400, d: .64, color: '#ffcf7a', a: .8 }),
        FX.swarm({ from: [-80, 330], to: [760, 470], n: 300, t0: 3.2, travel: 3.4, loop: true, spread: 120, size: 2.2, d: .3, seed: 5 })],
      cast: [{ c: CAST.arunasura, x: 960, y: 960, s: 1.0, pose: 'proud', acts: [[2.6, 'smirk', .8], [5.2, 'roar', .8]], talk: [[.5, 6.4]] }],
      cam: { keys: [[0, 960, 560, 1.18, 'io'], [6.9, 960, 540, 1.0, 'io']] } },

    /* 13 ─ the forgotten small thing: face close-up, a bee arrives */
    { line: 'लेकिन वह एक बहुत छोटी सी बात भूल गया था—', tone: 'storm', mood: 'reveal', energy: .34, tr: 'iris',
      cues: [{ at: 2.5, snd: 'bell', n: 28, v: .7 }],
      layers: () => [FX.sky('storm', { glow: { x: 960, y: 380, r: 800, a: .4, color: '#ff8a40' } }), FX.clouds({ y: 300, d: .1, n: 8, col: ['#4a3430', '#150e0d'], a: .8, speed: 5 }), FX.ground({ y: 940, c1: '#150f0e', c2: '#050303', d: .45 }), FX.motes({ n: 40, color: '#ffb48a', size: 2, d: .66 }),
        L(.82, (g, t) => { const u = clamp(t / 3.0), e = EASE.io(u), x = lerp(2000, 1180, e) + Math.sin(t * 2.2) * 24 * (1 - u), y = lerp(120, 330, e) + Math.cos(t * 2.7) * 18 * (1 - u), s = lerp(.5, 1.05, e); g.save(); g.translate(x, y); g.rotate(lerp(-.9, -.15, e) + Math.sin(t * 5) * .08); g.scale(s, s); drawBeeDorsal(g, t, { legLit: -1, glow: 1 }); g.restore(); }, { screen: true, blur: t => Math.max(0, 7 - t * 2.6) })],
      cast: [{ c: CAST.arunasura, x: 960, y: 960, s: 1.0, pose: 'smirk', acts: [[2.5, 'shock', .5]], shadow: false }],
      cam: { keys: [[0, 960, 420, 1.9, 'io'], [3.7, 960, 380, 2.9, 'io']], dof: 0 } },

    /* 14 ─ six legs */
    { line: 'मधुमक्खियों के छह पैर होते हैं।', tone: 'cosmos', mood: 'divine', energy: .8, tr: 'zoom',
      cues: [{ at: .25, snd: 'chime', v: .8 }, { at: 1.9, snd: 'bell', n: 31, v: .9 }],
      layers: () => [FX.sky('cosmos', { stars: 50, glow: { x: 960, y: 500, r: 900, a: .55, color: '#ffd77a' } }), FX.mandala({ x: 960, y: 500, r: 520, d: .3, a: .7, speed: .2, color: '#ffe9a8' }), FX.motes({ n: 70, color: '#ffe9a8', size: 2.4, d: .66 }),
        L(.6, (g, t) => { const S = 4.3, cx = 960, cy = 520 + Math.sin(t * 2) * 6, lit = t < .3 ? -1 : (t >= 1.95 ? 7 : Math.min(6, Math.floor((t - .3) / .27) + 1));
          g.save(); g.translate(cx, cy); g.scale(S, S); drawBeeDorsal(g, t, { legLit: lit, glow: 1 }); g.restore();
          const num = ['१', '२', '३', '४', '५', '६'];
          for (let i = 0; i < 6; i++) { const a = smooth(.3 + i * .27, .55 + i * .27, t); if (a <= 0) continue; const [lx, ly] = beeLegTip(i), k = i < 3 ? -1 : 1; drawNumeral(g, num[i], cx + lx * S + k * 70, cy + ly * S + 18, 70, '#ffe9a8', a); } })],
      cast: [],
      cam: { keys: [[0, 960, 540, 1.0, 'io'], [2.8, 960, 520, 1.12, 'io']] } },

    /* 15 ─ the end of Arunasura; Bhramari stands in light */
    { line: 'और इसी तरह मां दुर्गा ने अरुणासुर का वध किया।', tone: 'ember', mood: 'triumph', energy: .84, buzz: .55, tr: 'flash',
      cues: [{ at: .2, snd: 'hit', v: .8 }, { at: 1.6, snd: 'boom', v: .9 }, { at: 2.7, snd: 'chime', v: 1 }, { at: 2.7, snd: 'bell', n: 26, v: .8 }],
      layers: () => [FX.sky('ember', { stars: 0, glow: { x: 700, y: 560, r: 800, a: .3, color: '#ff7a40' } }), FX.clouds({ y: 360, d: .1, n: 9, col: ['#5a3a30', '#150c0a'], a: .8, speed: 8 }), FX.ground({ y: 940, c1: '#170e0c', c2: '#050202', d: .45 }),
        Object.assign(FX.glow(1330, 440, 1100, '#ffe08a', .75, .12), { fade: [2.3, 3.6] }), Object.assign(FX.rays({ x: 1330, y: -100, spread: 1.0, n: 8, a: .24, d: .3, color: '#fff0b0', len: 1500 }), { fade: [2.4, 3.6] }),
        FX.swarm({ from: [1700, 80], to: [700, 580], n: 900, t0: 0, travel: 1.7, loop: true, spread: 260, size: 4.2, d: .68, arc: 140, seed: 21 }), FX.swarm({ from: [1000, 120], to: [700, 560], n: 500, t0: .4, travel: 1.4, loop: true, spread: 200, size: 3.6, d: .7, seed: 22 }),
        FX.embers({ x: 700, y: 820, n: 140, r: 140, rise: 520, spawn: 1.4, t0: 2.0, color: '#ffd68a', d: .66 }), FX.orbit({ x: 1330, y: 520, r: 330, n: 70, size: 3.6, speed: .8, fade: [2.6, 3.6], d: .6 })],
      cast: [{ c: CAST.arunasura, x: [[0, 700], [1.4, 700], [3, 760]], y: 960, s: 1.0, pose: 'roar', acts: [[.3, 'stagger', .5], [1.1, 'cower', .5]], rot: [[0, 0], [1.5, 0], [2.7, 82, 'in']], alpha: [[0, 1], [2.3, 1], [3.5, 0]], talk: false },
        { c: CAST.bhramari, x: 1330, y: 950, s: .96, pose: 'unleash', acts: [[2.2, 'victory', 1]], glow: { r: 560, color: '#ffd24a', a: .35 } }],
      cam: { keys: [[0, 960, 560, 1.0, 'io'], [3.4, 1080, 520, 1.08, 'io'], [4.0, 1100, 500, 1.12, 'io']], shake: 3 } },
  ],
});
