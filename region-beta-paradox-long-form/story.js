/* "हल्की बूंदाबांदी" (Region-Beta Paradox). Long-form 16:9 on engine3 + Monsoon / Region-Beta pack (Dec 2026).
   Arc: drizzle vs storm -> life -> the Beta curve -> walk 1 km vs ride 3 km -> Rohan & Vikram -> the brain's two habits -> three ways -> shelter and rainbow.
   Tone map: calm -> dread (storm) -> wonder (curve) -> scheme -> despair (Rohan chained) -> reveal -> hope -> triumph. */
const L = (d, draw, extra) => Object.assign({ d, draw }, extra || {});
const BUB = (text, x, y, at, extra) => Object.assign({ text, x, y, at }, extra || {});
const CL = (layer, x0, x1) => Object.assign({}, layer, { draw(g, t, c) { g.save(); g.beginPath(); g.rect(x0, -900, x1 - x0, 3200); g.clip(); layer.draw(g, t, c); g.restore(); } });
const GOLDC = '#f0cf7a';

/* ---------- places ---------- */
const lane = (lv, o = {}) => [FX.sky(o.tone || 'monsoon', { stars: 0, glow: { x: 1300, y: 300, r: 1000, a: .25, color: '#cfe4e0' } }), FX.clouds({ y: 200, d: .08, n: 7, col: ['#8aa0a4', '#4a6068'], a: .7, speed: 8 }),
  FX.street({ y: 900, lamps: o.lamps || [300, 1000, 1700] }), FX.wetRoad({ y: 900, level: lv, lights: o.lamps || [300, 1000, 1700] }), ...(o.mid || []), FX.monsoon({ level: lv, flash: o.flash, bolt: o.bolt, d: .8 })];
const homeNight = (o = {}) => [FX.homeRoom(o), FX.homeExtras(o), FX.dust({ n: 22, color: '#ffd9a0', size: 5, d: .8 }), FX.fgPlants({ col: '#050a08' })];
const homeDay = (o = {}) => [FX.homeRoom(Object.assign({ wall0: '#8a6a50', wall1: '#d6b88c', lamp: [[0, .12]], win: { sky: ['#8ac4ec', '#cfe8f6', '#f6f2de'], moon: false, frame: '#5a4030' }, clock: [4, 10] }, o)), FX.homeExtras(o), FX.dust({ n: 24, color: '#fff2c8', size: 5, d: .8 }), FX.fgPlants({ col: '#2a4a24' })];
const officeDay = (o = {}) => [FX.office(Object.assign({}, o)), FX.officeExtras({ desks: o.late ? [1] : [0, 2] }), FX.dust({ n: 22, color: '#fffbe8', size: 5, d: .8 }), FX.fgPlants({ col: o.late ? '#08100c' : '#1c3a22', side: 'l' })];
const mind = (o = {}) => [FX.sky(o.tone || 'indigo', { stars: 150, glow: { x: o.gx ?? 960, y: o.gy ?? 520, r: 900, a: .35, color: o.gc || '#8a9aff' } }), FX.mandala({ x: o.gx ?? 960, y: o.gy ?? 520, r: 560, d: .2, a: .22, speed: .05, color: '#c8d0ff' }), FX.fog({ y: 940, a: .22, d: .5, color: '#6a7aa8' }), FX.motes({ n: 50, color: '#cfd8ff', size: 2.4, d: .66 })];
const dawnPath = (o = {}) => [FX.sky('dawn', { stars: 0, glow: { x: o.sunX ?? 1330, y: 470, r: 1000, a: .6, color: '#fff0c0' } }), FX.sun(o.sunX ?? 1330, 470, 78, .03, { color: '#fff4cf' }), FX.clouds({ y: 250, d: .08, n: 7, col: ['#f2ead2', '#a8a898'], a: .6, speed: 5 }),
  FX.ridge({ y: 760, amp: 150, c1: '#7a8a82', c2: '#4a5a58', d: .15, seed: 6, a: .9 }), FX.ridge({ y: 840, amp: 120, c1: '#4a5a4a', c2: '#2a3a2e', d: .26, seed: 9 }), FX.tree({ x: 220, y: 900, s: 1.3, color: '#1c2a1e', d: .36, seed: 3 }), FX.tree({ x: 1750, y: 900, s: 1.1, color: '#1c2a1e', d: .36, seed: 5, flip: true }),
  FX.path({ y0: 800, y1: 1250, wTop: 260, wBot: 2000, cx: 960, c0: '#b8a888', c1: '#6a5a44', d: .45 }), FX.fog({ y: 820, a: .2, d: .5, color: '#fff0d0' }), FX.motes({ n: 40, color: '#fff2c8', size: 2.4, d: .66 }), FX.grass({ y: 1100, col: '#2a4a2a', h: 130 })];
const clearSky = (o = {}) => [FX.sky('clear', { stars: 0, glow: { x: o.sx ?? 1400, y: 380, r: 1000, a: .5, color: '#fff0c0' } }), FX.sun(o.sx ?? 1400, 360, 80, .03, { color: '#fff6d8' }), FX.clouds({ y: 220, d: .08, n: 6, col: ['#ffffff', '#c8dce8'], a: .75, speed: 6 }), FX.ridge({ y: 780, amp: 120, c1: '#6a9a8a', c2: '#3a6a5a', d: .15, seed: 4 }), FX.ground({ y: 900, c1: '#7a8a5a', c2: '#2a3a22', d: .45 }), FX.grass({ y: 1100, col: '#3a6a3a', h: 140 }), FX.petals({ n: 14, d: .7, vx: 50, vy: 22 }), FX.motes({ n: 30, color: '#fff2c8', size: 2.4, d: .66 })];
const lectureBoard = FX.lectureHall({});

const STORY = {
  title: 'हल्की बूंदाबांदी — Region-Beta Paradox', ending: 3.4, fadeIn: 1.4, capCurrent: true, outline: 4.5, handheld: 1, autoCam: true,
  music: { root: 'D', bpm: 50, seed: 23, level: 1 },
  shots: [
    /* ───────── 1. HOOK: drizzle ───────── */
    { line: 'मान लीजिए आप घर से बाहर निकलते हैं और हल्की-हल्की बूंदाबांदी शुरू हो जाती है।', tone: 'monsoon', mood: 'calm', energy: .2, tr: 'cut',
      cues: [{ at: .3, snd: 'bell', n: 5, v: .5 }],
      layers: () => [FX.sky('monsoon', { stars: 0, glow: { x: 700, y: 300, r: 900, a: .3, color: '#d8ece8' } }), FX.bokeh({ n: 14, a: .16, d: .3, x0: 0, x1: 1920, y0: 100, y1: 800, color: '#cfe8e0', seed: 5 }), FX.leafDrop({ x: 900, y: 420, s: 1.15, per: 2.7, t0: .6 }), FX.monsoon({ level: [[0, .12], [7, .3]], gloom: false })],
      cast: [], cam: { keys: [[0, 880, 500, 1.35, 'io'], [8, 980, 560, 1.0, 'io']] } },

    { line: 'आप क्या करेंगे?', tone: 'drizzle', mood: 'wonder', energy: .25, tr: 'fade', dur: 2.6,
      layers: () => lane([[0, .3]], { tone: 'drizzle' }),
      cast: [{ c: CAST.pathik, x: [[0, 560], [2.6, 700]], y: 990, s: 1.06, walk: [[0, 1], [1.4, 0]], pose: 'idle', acts: [[1.4, 'think', .8]] }],
      cam: { keys: [[0, 900, 560, 1.15, 'io'], [2.6, 800, 560, 1.28, 'io']] } },

    { line: 'शायद आप अपना कॉलर ऊपर करेंगे, थोड़ा तेज़ चलेंगे, और भीगते हुए अपने रास्ते पर चलते रहेंगे।', tone: 'drizzle', mood: 'calm', energy: .28, tr: 'fade',
      layers: () => lane([[0, .3]], { tone: 'drizzle', lamps: [200, 900, 1600, 2300] }),
      cast: [{ c: CAST.pathik, x: [[0, 300], [8.5, 1500]], y: 995, s: 1.06, walk: 1, walkSpeed: 5.4, pose: 'chest', acts: [[.2, 'chest', 1.4], [2.4, 'walk', .6]] }],
      cam: { keys: [[0, 520, 560, 1.12, 'io'], [8.5, 1500, 560, 1.12, 'io']] } },

    /* ───────── 2. the storm ───────── */
    { line: 'लेकिन सोचिए, अगर अचानक मूसलाधार बारिश और तूफ़ान आ जाए, तो आप क्या करेंगे?', tone: 'thunder', mood: 'dread', energy: .6, tr: 'fade',
      cues: [{ at: 3.3, snd: 'boom', v: .9 }, { at: 3.3, snd: 'hit', v: .6 }],
      layers: () => lane([[0, .25], [3, .3], [3.6, 1]], { tone: 'monsoon', flash: [3.2, 4.4], bolt: [700, 1400] }),
      cast: [{ c: CAST.pathik, x: 880, y: 995, s: 1.1, pose: 'walk', walk: [[0, 1], [3.1, 1], [3.4, 0]], acts: [[3.3, 'shock', .5], [5.2, 'cower', 1]] }],
      cam: { keys: [[0, 900, 560, 1.1, 'io'], [3.2, 900, 560, 1.12, 'io'], [3.4, 900, 540, 1.4, 'spring'], [6.6, 900, 560, 1.3, 'io']], shake: 1.4 } },

    { line: 'आप एक सेकंड भी नहीं रुकेंगे—आप तुरंत भागकर किसी छत के नीचे शरण लेंगे।', tone: 'thunder', mood: 'power', energy: .72, tr: 'whip',
      cues: [{ at: 1.2, snd: 'boom', v: .7 }],
      layers: () => lane([[0, 1]], { tone: 'thunder', flash: [1.2], bolt: [1500], mid: [FX.shelter({ x: 1560, y: 935, s: 1.1, d: .5 })] }),
      cast: [{ c: CAST.chaiwala, x: 1560, y: 990, s: .98, flip: true, pose: 'bless', talk: [[3, 6]] }, { c: CAST.pathik, x: [[0, 140], [4.2, 1380]], y: 1000, s: 1.08, walk: [[0, 1], [4.2, 1], [4.6, 0]], walkSpeed: 10, pose: 'cower', acts: [[4.6, 'idle', .8]] }],
      cam: { keys: [[0, 360, 570, 1.12, 'io'], [4.4, 1250, 570, 1.18, 'out'], [7, 1350, 560, 1.28, 'io']] } },

    { line: 'ज़रा इस बात पर गौर कीजिए।', tone: 'thunder', mood: 'wonder', energy: .3, tr: 'fade', dur: 3,
      cues: [{ at: .3, snd: 'chime', v: .6 }],
      layers: () => lane([[0, .9], [3, .6]], { tone: 'thunder', mid: [FX.shelter({ x: 1300, y: 935, s: 1.1, d: .5 })] }),
      cast: [{ c: CAST.pathik, x: 1000, y: 1000, s: 1.1, pose: 'think', glow: { r: 400, color: '#ffc880', a: .18 } }],
      cam: { keys: [[0, 1100, 560, 1.0, 'io'], [3, 1050, 540, 1.3, 'io']] } },

    { line: 'हल्की बारिश में आप ज़्यादा देर तक भीगते रहे, और तेज़ तूफ़ान में आप जल्दी सुरक्षित हो गए।', tone: 'monsoon', mood: 'reveal', energy: .5, tr: 'wipe',
      cues: [{ at: 6, snd: 'chime', v: .7 }],
      layers: () => [CL(FX.sky('drizzle', { stars: 0 }), 0, 960), CL(FX.street({ y: 900, lamps: [200, 700] }), 0, 960), CL(FX.wetRoad({ y: 900, level: [[0, .3]], lights: [200, 700] }), 0, 960), CL(FX.monsoon({ level: [[0, .3]] }), 0, 960).draw ? CL(FX.monsoon({ level: [[0, .3]] }), 0, 960) : null,
        CL(FX.sky('thunder', { stars: 0 }), 960, 1920), CL(FX.street({ y: 900, lamps: [1200, 1700] }), 960, 1920), CL(FX.wetRoad({ y: 900, level: [[0, 1]], lights: [1200, 1700] }), 960, 1920), CL(FX.shelter({ x: 1500, y: 935, s: .9, d: .5 }), 960, 1920), CL(FX.monsoon({ level: [[0, 1]], flash: [3] }), 960, 1920),
        L(.97, (g, t) => { g.fillStyle = 'rgba(255,240,200,.9)'; g.fillRect(956, 0, 8, 1080); }, { screen: true }),
        FX.clockFace({ x: 150, y: 170, r: 80, t0: .6, dur: 5.5, mins: 10, label: '# मिनट भीगे', color: '#ff9a7a' }),
        FX.label({ text: 'सुरक्षित', x: 1440, y: 190, size: 62, at: 3.4, color: '#8ae0b0', box: false, glow: 18 }), FX.label({ text: 'कुछ ही सेकंड में', x: 1440, y: 270, size: 40, at: 3.8, color: '#d8f0d0', box: false, glow: 8 })].filter(Boolean),
      cast: [{ c: CAST.pathik, x: [[0, 220], [8, 760]], y: 1000, s: 1.0, walk: 1, walkSpeed: 3.2, pose: 'weary' }, { c: CAST.pathik, x: 1500, y: 1000, s: 1.0, flip: true, pose: 'calm', pop: 3.2 }],
      cam: { keys: [[0, 960, 540, 1.0, 'io'], [9, 960, 540, 1.05, 'io']] } },

    /* ───────── 3. life does the same ───────── */
    { line: 'हमारी ज़िंदगी में भी बिल्कुल यही होता है।', tone: 'drizzle', mood: 'wonder', energy: .35, tr: 'dip',
      cues: [{ at: .3, snd: 'bell', n: 5, v: .6 }],
      layers: () => [FX.sky('drizzle', { stars: 0, glow: { x: 960, y: 300, r: 1100, a: .3, color: '#e8f4ee' } }), FX.clouds({ y: 180, d: .08, n: 8, col: ['#9ab0b4', '#5a7078'], a: .8, speed: 8 }), FX.ground({ y: 880, c1: '#3a4a46', c2: '#10181a', d: .45 }), FX.wetRoad({ y: 880, level: [[0, .4]], lights: [] }),
        FX.wordRain({ items: [{ text: 'नौकरी', x: 520, at: .8, size: 34, col: '#9ad0ff', ground: 880, v: 160 }, { text: 'रिश्ते', x: 1380, at: 1.8, size: 34, col: '#9ad0ff', ground: 880, v: 160 }, { text: 'सेहत', x: 900, at: 2.8, size: 34, col: '#9ad0ff', ground: 880, v: 160 }, { text: 'पैसा', x: 1620, at: 3.6, size: 34, col: '#9ad0ff', ground: 880, v: 160 }] }), FX.monsoon({ level: [[0, .25]], gloom: false })],
      cast: [{ c: CAST.pathik, x: 960, y: 990, s: 1.1, pose: 'think' }], cam: { keys: [[0, 960, 600, 1.0, 'io'], [5, 960, 560, 1.2, 'io']] } },

    { line: 'जब हमारे साथ कोई बहुत बड़ा हादसा होता है—जैसे नौकरी छूट जाना, कोई बड़ा नुकसान होना, या किसी रिश्ते का टूट जाना—', tone: 'thunder', mood: 'dread', energy: .65, tr: 'flash',
      cues: [{ at: 1.2, snd: 'boom', v: .8 }, { at: 3.4, snd: 'boom', v: .8 }, { at: 5.6, snd: 'boom', v: .9 }],
      layers: () => [FX.sky('thunder', { stars: 0 }), FX.ground({ y: 880, c1: '#2a3438', c2: '#0a1012', d: .45 }), FX.fissure({ from: [960, 900], to: [1500, 1120], t0: 5.6, dur: 1.6, jag: 100, w: 2, d: .55 }),
        FX.wordRain({ items: [{ text: 'नौकरी छूटी', x: 480, at: 1, size: 60, col: '#ff9a8a', ground: 900, v: 700 }, { text: 'बड़ा नुकसान', x: 1360, at: 3.2, size: 60, col: '#ffc07a', ground: 900, v: 700 }, { text: 'रिश्ता टूटा', x: 960, at: 5.4, size: 60, col: '#ff8ab0', ground: 900, v: 700 }] }), FX.monsoon({ level: [[0, 1]], flash: [1.2, 3.4, 5.6], bolt: [480, 1360, 960] })],
      cast: [{ c: CAST.pathik, x: 960, y: 1000, s: 1.1, pose: 'cower', acts: [[1.2, 'shock', .4], [3.4, 'stagger', .8], [5.6, 'grief', 1]] }],
      cam: { keys: [[0, 960, 560, 1.0, 'io'], [8, 960, 580, 1.2, 'io']], shake: 2 } },

    { line: 'तो हम हिल जाते हैं।', tone: 'thunder', mood: 'despair', energy: .6, tr: 'cut', dur: 2.4,
      layers: () => [FX.sky('thunder', { stars: 0 }), FX.ground({ y: 880, c1: '#2a3438', c2: '#0a1012', d: .45 }), FX.monsoon({ level: [[0, 1]], flash: [.2] })],
      cast: [{ c: CAST.pathik, x: 960, y: 1030, s: 1.5, pose: 'stagger', acts: [[1, 'grief', 1]] }],
      cam: { keys: [[0, 960, 600, 1.3, 'io'], [2.4, 960, 540, 1.5, 'io']], shake: 3 } },

    { line: 'वह बड़ा दर्द हमें तुरंत एक्शन लेने पर मजबूर कर देता है।', tone: 'indigo', mood: 'power', energy: .72, tr: 'dip',
      cues: [{ at: 2.6, snd: 'gong', v: .8 }, { at: 2.6, snd: 'riser', dur: 2, v: .5 }],
      layers: () => [...mind({ gc: '#ff6a58', gy: 600 }), FX.painMeter({ x: 1480, y: 880, h: 600, level: [[0, .1], [1.2, .2], [2.6, .95]], th: .6, label: 'दर्द', at: .2, bell: 2.6, side: -1 })],
      cast: [{ c: CAST.pathik, x: [[0, 700], [2.4, 700], [5.4, 1150]], y: 1010, s: 1.1, pose: 'grief', walk: [[0, 0], [2.7, 0], [3, 1], [5.4, 1]], walkSpeed: 9, acts: [[2.6, 'shock', .4]] }],
      cam: { keys: [[0, 960, 560, 1, 'io'], [2.6, 960, 560, 1.12, 'snap'], [6.4, 1100, 560, 1.1, 'io']] } },

    /* ───────── 4. small pains ───────── */
    { line: 'लेकिन जब दर्द छोटा होता है—जैसे एक ऐसी नौकरी जो पसंद नहीं है पर सैलरी ठीक है,', tone: 'hall', mood: 'scheme', energy: .35, tr: 'fade',
      cues: [{ at: 4.6, snd: 'chime', v: .6 }],
      layers: () => [...officeDay({}), FX.painMeter({ x: 1560, y: 900, h: 520, level: [[0, .18], [6, .22]], th: .6, label: 'दर्द', at: .4, s: .8, side: -1, state: 'सहने लायक' }), FX.bubbles({ items: [BUB('सैलरी जमा हुई', 1100, 300, 4.4, { kind: 'chat', buzz: 1, side: -1, size: 34 })] })],
      cast: [{ c: CAST.rohan, x: 760, y: 1000, s: 1.06, pose: 'weary', acts: [[2, 'think', 1], [4, 'weary', 1]] }], cam: { keys: [[0, 900, 560, 1, 'io'], [7, 800, 560, 1.18, 'io']] } },

    { line: 'एक ऐसी आदत जो धीरे-धीरे सेहत खराब कर रही है,', tone: 'night', mood: 'scheme', energy: .38, tr: 'fade',
      layers: () => [...homeNight({ lamp: [[0, .3]] }), FX.battery({ x: 1400, y: 380, s: 1, level: [[0, .8], [6, .66]], label: 'सेहत' }), FX.bubbles({ items: [BUB('बस एक एपिसोड और...', 1300, 620, 1.2, { kind: 'chat', buzz: 1, side: -1, size: 34 })] })],
      cast: [{ c: CAST.pathik, x: 780, y: 1000, s: 1.06, pose: 'hold', props: { R: 'phone' }, acts: [[3, 'weary', 1.4]] }], cam: { keys: [[0, 1000, 560, 1, 'io'], [6, 900, 560, 1.15, 'io']] } },

    { line: 'या एक ऐसा रूटीन जिसमें कोई ग्रोथ नहीं है—', tone: 'indigo', mood: 'scheme', energy: .4, tr: 'fade',
      layers: () => [...mind({ gc: '#ffc060', gy: 560 }), FX.gears({ x: 1250, y: 520, s: 1.1, speed: [[0, .9]], label: 'रूटीन', at: .3 }), FX.pageFlip({ x: 520, y: 560, s: .8, per: .8, t0: .5, items: [{ big: 'सोम', small: 'दिन' }, { big: 'सोम', small: 'दिन' }, { big: 'सोम', small: 'दिन' }, { big: 'सोम', small: 'दिन' }, { big: 'सोम', small: 'दिन' }, { big: 'सोम', small: 'दिन' }] })],
      cast: [], cam: { keys: [[0, 960, 540, 1, 'io'], [5, 1000, 540, 1.1, 'io']] } },

    { line: 'तो हम उसे बदलते नहीं हैं। हम बस उसे सहते रहते हैं।', tone: 'drizzle', mood: 'despair', energy: .4, tr: 'dip',
      layers: () => [...lane([[0, .3]], { tone: 'drizzle' }), FX.painMeter({ x: 1560, y: 900, h: 560, level: [[0, .3], [3, .38], [6, .3]], th: .6, label: 'दर्द', at: .4, s: .8, side: -1, state: 'चलता है...' })],
      cast: [{ c: CAST.pathik, x: 900, y: 995, s: 1.08, pose: 'weary', acts: [[3, 'think', 1.4]] }], cam: { keys: [[0, 900, 560, 1.05, 'io'], [7, 900, 540, 1.3, 'io']] } },

    /* ───────── 5. naming it ───────── */
    { line: 'मनोविज्ञान की भाषा में इस अजीब से जाल को Region-Beta Paradox कहा जाता है।', tone: 'thunder', mood: 'reveal', energy: .62, tr: 'slit',
      cues: [{ at: .6, snd: 'gong', v: .9 }, { at: 2.4, snd: 'chime', v: .7 }],
      layers: () => [FX.sky('thunder', { stars: 0 }), FX.clouds({ y: 200, d: .08, n: 8, col: ['#4a5a70', '#1a2434'], a: .8, speed: 6 }), FX.mandala({ x: 960, y: 480, r: 620, d: .2, a: .16, speed: .05, color: '#9ab8ff' }), FX.monsoon({ level: [[0, .5]], flash: [.6] }), FX.bigWord({ text: 'Region-Beta', x: 960, y: 420, size: 190, at: .7, color: GOLDC }), FX.bigWord({ text: 'Paradox', x: 960, y: 620, size: 130, at: 1.5, color: '#e8ecff', s0: 1.15 }), FX.label({ text: 'एक अजीब-सा जाल', x: 960, y: 800, size: 54, at: 3.4, color: '#ffe9a8', box: false, glow: 18 })],
      cast: [], cam: { keys: [[0, 960, 540, 1.1, 'out'], [7, 960, 540, 1, 'io']] } },

    { line: 'आज के इस वीडियो में हम समझेंगे कि यह पैराडॉक्स चुपचाप हमारे कई साल कैसे बर्बाद कर देता है,', tone: 'drizzle', mood: 'dread', energy: .5, tr: 'fade',
      layers: () => [...lane([[0, .3]], { tone: 'drizzle', mid: [] }), FX.pageFlip({ x: 1450, y: 520, s: .9, per: 1.2, t0: .6, items: [{ big: '२०२७', small: 'साल' }, { big: '२०२८', small: 'साल' }, { big: '२०२९', small: 'साल' }, { big: '२०३०', small: 'साल' }, { big: '२०३१', small: 'साल' }, { big: '२०३२', small: 'साल' }], d: .7 })],
      cast: [{ c: CAST.pathik, x: 620, y: 995, s: 1.08, pose: 'weary', alpha: [[0, 1], [6.8, .45]], acts: [[3, 'think', 1.4]] }], cam: { keys: [[0, 960, 560, 1, 'io'], [7.4, 1000, 540, 1.12, 'io']] } },

    { line: 'और इससे बाहर निकलने का व्यावहारिक रास्ता क्या है।', tone: 'dawn', mood: 'hope', energy: .45, tr: 'glow',
      cues: [{ at: .4, snd: 'chime', v: .7 }],
      layers: () => [...dawnPath({ sunX: 1100 }), FX.rays({ x: 1100, y: 470, angle: Math.PI * .5, spread: 1.4, n: 8, a: .12, d: .3, color: '#fff0c0' })],
      cast: [{ c: CAST.pathik, x: [[0, 700], [5, 1000]], y: 1010, s: 1.0, walk: 1, walkSpeed: 4, pose: 'calm' }], cam: { keys: [[0, 960, 600, 1, 'io'], [5.4, 1000, 600, 1.15, 'io']] } },

    /* ───────── 6. Daniel Gilbert ───────── */
    { line: 'इस कॉन्सेप्ट को मशहूर हार्वर्ड साइकोलॉजिस्ट डैनियल गिल्बर्ट ने समझाया था।', tone: 'dawn', mood: 'wonder', energy: .35, tr: 'wipe',
      layers: () => [lectureBoard, FX.chalk({ board: lectureBoard.board, t0: .8, dur: 5, title: 'Region-Beta', sub: 'पैराडॉक्स' }), FX.label({ text: 'हार्वर्ड साइकोलॉजिस्ट — डैनियल गिल्बर्ट', x: 460, y: 880, size: 36, at: 1.2, color: '#ffe9a8', glow: 8 }), FX.shaft({ x: 210, w0: 40, w1: 240, a: .16, skew: 260, d: .4 })],
      cast: [{ c: CAST.prof, x: 460, y: 1000, s: 1.12, pose: 'explain', talk: [[.6, 5]], acts: [[2, 'explain2', 1], [4.4, 'explain', 1]] }], cam: { keys: [[0, 900, 560, 1, 'io'], [7, 760, 540, 1.2, 'io']] } },

    { line: 'उन्होंने एक बहुत ही सीधा उदाहरण दिया।', tone: 'dawn', mood: 'calm', energy: .3, tr: 'fade', dur: 3,
      layers: () => [lectureBoard, FX.chalk({ board: lectureBoard.board, t0: 0, dur: .4 }), FX.bubbles({ items: [BUB('एक सीधा-सा उदाहरण', 1060, 230, .5, { kind: 'speech', side: -1, size: 40 })] })],
      cast: [{ c: CAST.prof, x: 560, y: 1000, s: 1.14, pose: 'point', talk: [[.4, 2.6]] }], cam: { keys: [[0, 800, 560, 1.1, 'io'], [3, 700, 540, 1.3, 'io']] } },

    { line: 'मान लीजिए आपको अपने घर से एक किलोमीटर दूर किसी दुकान पर जाना है।', tone: 'dawn', mood: 'wonder', energy: .4, tr: 'iris', trAt: [960, 540],
      layers: () => [FX.sky('dawn', { stars: 0 }), FX.clouds({ y: 200, d: .08, n: 6, col: ['#f2ead2', '#a8a898'], a: .6, speed: 5 }), FX.ground({ y: 640, c1: '#6a7a5a', c2: '#2a3a28', d: .3 }), FX.routeRace({ t0: .3, dur: 6, show: [1, 0], ys: [560, 760], x0: 330, x1: 1620 })],
      cast: [], cam: { keys: [[0, 960, 540, 1.05, 'out'], [6, 960, 540, 1, 'io']] } },

    { line: 'दूरी कम है, तो आप सोचते हैं कि साइकिल या गाड़ी निकालने की क्या ज़रूरत है—आप पैदल ही चल पड़ते हैं।', tone: 'dawn', mood: 'calm', energy: .35, tr: 'fade',
      layers: () => [...dawnPath({ sunX: 1500 }), FX.bike({ x: 1080, y: 985, s: 1.05, rider: false, d: .62 }), FX.bubbles({ items: [BUB('साइकिल निकालूँ?', 560, 330, .8, { kind: 'thought', side: 1, size: 38, strike: 3 }), BUB('इतनी-सी दूरी है, पैदल ही चलता हूँ', 1250, 300, 3.8, { kind: 'speech', side: -1, size: 36 })] })],
      cast: [{ c: CAST.pathik, x: [[0, 640], [5.4, 640], [9, 1600]], y: 1000, s: 1.08, pose: 'think', walk: [[0, 0], [5.6, 0], [5.8, 1]], walkSpeed: 5, acts: [[3.4, 'calm', .6]] }], cam: { keys: [[0, 860, 580, 1.1, 'io'], [5.6, 860, 580, 1.2, 'io'], [9, 1300, 580, 1.1, 'io']] } },

    { line: 'इसमें आपको करीब पंद्रह मिनट लगते हैं।', tone: 'dawn', mood: 'calm', energy: .35, tr: 'fade',
      layers: () => [...dawnPath({ sunX: 1500 }), FX.clockFace({ x: 1640, y: 230, r: 120, t0: .3, dur: 4.2, mins: 15, label: '# मिनट', color: '#ffd890' })],
      cast: [{ c: CAST.pathik, x: [[0, 200], [5, 1700]], y: 1010, s: 1.06, walk: 1, walkSpeed: 4.2, pose: 'calm' }], cam: { keys: [[0, 500, 580, 1.05, 'io'], [5, 1500, 580, 1.05, 'io']] } },

    { line: 'अब मान लीजिए आपको तीन किलोमीटर दूर जाना है।', tone: 'dawn', mood: 'wonder', energy: .4, tr: 'dip',
      layers: () => [FX.sky('dawn', { stars: 0 }), FX.clouds({ y: 200, d: .08, n: 6, col: ['#f2ead2', '#a8a898'], a: .6, speed: 5 }), FX.ground({ y: 640, c1: '#6a7a5a', c2: '#2a3a28', d: .3 }), FX.routeRace({ t0: .3, dur: 5, show: [0, 1], ys: [560, 560], x0: 330, x1: 1620 })],
      cast: [], cam: { keys: [[0, 700, 540, 1.1, 'out'], [5, 1100, 540, 1, 'io']] } },

    { line: 'दूरी ज़्यादा है, इसलिए आप पैदल जाने के बारे में सोचते भी नहीं।', tone: 'dawn', mood: 'scheme', energy: .4, tr: 'fade',
      layers: () => [...dawnPath({ sunX: 1700 }), FX.bubbles({ items: [BUB('तीन किलोमीटर पैदल?', 760, 300, .8, { kind: 'thought', side: 1, size: 38, strike: 3 }), BUB('नामुमकिन!', 1150, 450, 3.2, { kind: 'speech', side: -1, size: 52 })] })],
      cast: [{ c: CAST.pathik, x: 700, y: 1005, s: 1.1, pose: 'worry', acts: [[3, 'cower', 1]] }], cam: { keys: [[0, 800, 580, 1.1, 'io'], [6, 760, 560, 1.3, 'io']] } },

    { line: 'आप तुरंत अपनी साइकिल या बाइक उठाते हैं, और सिर्फ़ सात मिनट में वहाँ पहुँच जाते हैं।', tone: 'dawn', mood: 'power', energy: .6, tr: 'whip',
      cues: [{ at: .3, snd: 'chime', v: .6 }],
      layers: () => [...dawnPath({ sunX: 1700 }), FX.bike({ x: [[0, -200], [5.4, 1900]], y: 1010, s: 1.5, spin: 14, rider: '#3f9a8a', d: .62 }), FX.clockFace({ x: 960, y: 250, r: 120, t0: .3, dur: 5, mins: 7, label: '# मिनट', color: '#6ad0c0' })],
      cast: [], cam: { keys: [[0, 300, 600, 1.15, 'io'], [5.4, 1700, 600, 1.15, 'io']] } },

    { line: 'यहाँ एक विरोधाभास है।', tone: 'thunder', mood: 'reveal', energy: .6, tr: 'flash', dur: 2.8,
      cues: [{ at: .3, snd: 'gong', v: .8 }],
      layers: () => [FX.sky('thunder', { stars: 0 }), FX.clouds({ y: 200, d: .08, n: 8, col: ['#4a5a70', '#1a2434'], a: .8, speed: 6 }), FX.monsoon({ level: [[0, .4]], flash: [.3] }), FX.bigWord({ text: 'विरोधाभास', x: 960, y: 560, size: 190, at: .3, color: GOLDC })],
      cast: [], cam: { keys: [[0, 960, 540, 1.1, 'out'], [2.8, 960, 540, 1, 'io']] } },

    { line: 'तीन किलोमीटर का सफ़र, एक किलोमीटर के सफ़र से कम समय में पूरा हो गया।', tone: 'indigo', mood: 'reveal', energy: .6, tr: 'fade',
      cues: [{ at: 3.6, snd: 'chime', v: .8 }, { at: 6.4, snd: 'gong', v: .9 }],
      layers: () => [...mind({ gc: '#6ad0c0', gy: 560 }), FX.routeRace({ t0: .3, dur: 6.4, ys: [440, 700] }), FX.bigWord({ text: '३ किमी  <  १ किमी', x: 960, y: 980, size: 90, at: 6.4, color: '#ffe9a8' })],
      cast: [], cam: { keys: [[0, 960, 540, 1, 'io'], [8.4, 960, 540, 1.06, 'io']] } },

    { line: 'क्योंकि जब तकलीफ़ या दूरी एक खास सीमा—यानी Beta Threshold—को पार करती है, तभी हम बेहतर साधन या समाधान ढूँढते हैं।', tone: 'indigo', mood: 'wonder', energy: .55, tr: 'dip',
      cues: [{ at: 5.2, snd: 'chime', v: .8 }],
      layers: () => [...mind({ gc: '#8ad0ff', gy: 540 }), FX.betaChart({ x: 330, y: 770, h: 500, t0: .3, draw: [.6, 3.4], th: .56, thAt: 3.8, zone: 1.8, xl: 'दूरी / तकलीफ़', yl: 'लगा समय', dot: [[0, 0], [4, .3], [5.2, .56], [6.4, .8], [9, 1]], marks: [{ x: .3, text: '१ किमी · १५ मिनट', at: 2.6, dy: -90 }, { x: .8, text: '३ किमी · ७ मिनट', at: 6.2, dy: -110, color: '#8ae0b0' }] })],
      cast: [], cam: { keys: [[0, 960, 540, 1.05, 'out'], [11, 960, 540, 1, 'io']] } },

    { line: 'जब तक समस्या उस सीमा से नीचे रहती है, हम पुराने और धीमे तरीकों से ही काम चलाते रहते हैं।', tone: 'indigo', mood: 'scheme', energy: .45, tr: 'fade',
      layers: () => [...mind({ gc: '#ffb040', gy: 540 }), FX.betaChart({ x: 330, y: 770, h: 500, t0: 0, draw: [0, .1], th: .56, thAt: 0, zone: 0, xl: 'समस्या का दर्द', yl: 'कितने समय तक सहते हैं', dot: [[0, .05], [8, .54]] , marks: [{ x: .3, text: 'पुराना, धीमा तरीका', at: 1.2, dy: -90, color: '#ffc880' }] })],
      cast: [], cam: { keys: [[0, 900, 540, 1, 'io'], [9, 1000, 540, 1.1, 'io']] } },

    { line: 'हम बदलाव नहीं करते, हम बस एडजस्ट करते रहते हैं।', tone: 'dawn', mood: 'despair', energy: .42, tr: 'fade',
      layers: () => [FX.sky('drizzle', { stars: 0 }), FX.ground({ y: 880, c1: '#6a5a46', c2: '#2a2218', d: .45 }), FX.wobbleTable({ x: 1250, y: 1000, s: .9, d: .58 }), FX.bubbles({ items: [BUB('थोड़ा एडजस्ट कर लेते हैं', 640, 330, 1, { kind: 'speech', side: 1, size: 40 })] })],
      cast: [{ c: CAST.pathik, x: 760, y: 1000, s: 1.08, pose: 'weary', acts: [[.8, 'explain', .6], [2.4, 'weary', .6], [3.6, 'explain', .6], [5, 'weary', .6]], talk: [[.8, 2.4]] }], cam: { keys: [[0, 980, 580, 1.05, 'io'], [6.6, 1020, 560, 1.15, 'io']] } },

    /* ───────── 7. Rohan and Vikram ───────── */
    { line: 'इसे दो दोस्तों की कहानी से समझते हैं—रोहन और विक्रम।', tone: 'thunder', mood: 'reveal', energy: .5, tr: 'dip',
      cues: [{ at: 1.4, snd: 'hit', v: .6 }, { at: 3, snd: 'hit', v: .6 }],
      layers: () => [L(.02, (g, t) => { const a = g.createLinearGradient(0, 0, 960, 0); a.addColorStop(0, '#1a2c48'); a.addColorStop(1, '#34507a'); g.fillStyle = a; g.fillRect(0, 0, 960, 1080); const b = g.createLinearGradient(960, 0, 1920, 0); b.addColorStop(0, '#5a2a1a'); b.addColorStop(1, '#2a120c'); g.fillStyle = b; g.fillRect(960, 0, 960, 1080); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 900, 1920, 180); g.strokeStyle = 'rgba(255,240,200,.85)'; g.lineWidth = 5; g.beginPath(); g.moveTo(960, 0); g.lineTo(960, 1080); g.stroke(); }, { screen: true }),
        FX.bigWord({ text: 'रोहन', x: 480, y: 300, size: 150, at: 1.4, color: '#9ad0ff' }), FX.bigWord({ text: 'विक्रम', x: 1440, y: 300, size: 150, at: 3, color: '#ffb878' }), FX.motes({ n: 40, color: '#fff2c8', size: 2.4, d: .66 })],
      cast: [{ c: CAST.rohan, x: 480, y: 1010, s: 1.1, pose: 'calm', pop: 1.4 }, { c: CAST.vikram, x: 1440, y: 1010, s: 1.1, flip: true, pose: 'proud', pop: 3 }], cam: { keys: [[0, 960, 540, 1.1, 'out'], [6, 960, 540, 1, 'io']] } },

    { line: 'दोनों एक ही कॉलेज से निकले', tone: 'sunrise', mood: 'hope', energy: .45, tr: 'glow', dur: 3.2,
      cues: [{ at: .6, snd: 'chime', v: .7 }],
      layers: () => [FX.sky('sunrise', { stars: 0, glow: { x: 960, y: 500, r: 1000, a: .6, color: '#ffe6a8' } }), FX.clouds({ y: 220, d: .08, n: 7, col: ['#ffe6c8', '#c89aa0'], a: .65, speed: 5 }), FX.ground({ y: 900, c1: '#8a9a62', c2: '#2a3a22', d: .45 }), FX.capsToss({ x: 960, y: 800, t0: .5, n: 14 }), FX.label({ text: 'एक ही कॉलेज', x: 960, y: 220, size: 64, at: .4, color: '#fff0c0', box: false, glow: 18 }), FX.petals({ n: 18, d: .7 })],
      cast: [{ c: CAST.rohan, x: 780, y: 1010, s: 1.08, pose: 'victory' }, { c: CAST.vikram, x: 1140, y: 1010, s: 1.08, flip: true, pose: 'victory' }], cam: { keys: [[0, 960, 600, 1.1, 'out'], [3.2, 960, 560, 1, 'io']] } },

    { line: 'और दोनों को अलग-अलग कंपनियों में नौकरी मिली।', tone: 'dawn', mood: 'hope', energy: .45, tr: 'whip',
      layers: () => [FX.sky('dawn', { stars: 0 }), FX.ground({ y: 900, c1: '#6a7a6a', c2: '#2a322c', d: .45 }), FX.tower({ x: 420, y: 900, w: 420, h: 760, color: '#3a5a8a', sign: 'कंपनी A', at: .2 }), FX.tower({ x: 1500, y: 900, w: 420, h: 620, color: '#b05a2e', sign: 'कंपनी B', at: .8, seed: 9 }), FX.bubbles({ items: [BUB('ऑफ़र लेटर', 420, 300, 1.4, { kind: 'chat', side: 1, size: 34 }), BUB('ऑफ़र लेटर', 1500, 330, 2, { kind: 'chat', side: -1, size: 34 })] })],
      cast: [{ c: CAST.rohan, x: [[0, 120], [4.8, 400]], y: 1000, s: .9, walk: [[0, 1], [4.8, 1], [5, 0]], walkSpeed: 5, pose: 'calm' }, { c: CAST.vikram, x: [[0, 1800], [4.8, 1520]], y: 1000, s: .9, flip: true, walk: [[0, 1], [4.8, 1], [5, 0]], walkSpeed: 5, pose: 'calm' }], cam: { keys: [[0, 960, 580, 1.05, 'io'], [6, 960, 540, 1, 'io']] } },

    { line: 'रोहन की नौकरी बुरी नहीं थी।', tone: 'hall', mood: 'calm', energy: .3, tr: 'fade', dur: 3.2,
      layers: () => [...officeDay({}), FX.label({ text: 'ठीक-ठाक', x: 1300, y: 300, size: 70, at: 1.2, color: '#ffe9a8', glow: 18, world: true })],
      cast: [{ c: CAST.rohan, x: 760, y: 1000, s: 1.08, pose: 'calm', acts: [[1, 'chest', 1]] }], cam: { keys: [[0, 900, 560, 1, 'io'], [3.2, 860, 560, 1.15, 'io']] } },

    { line: 'सैलरी समय पर आती थी, काम भी ज़्यादा मुश्किल नहीं था।', tone: 'hall', mood: 'calm', energy: .32, tr: 'fade',
      cues: [{ at: 1.4, snd: 'chime', v: .6 }, { at: 3.4, snd: 'chime', v: .6 }],
      layers: () => [...officeDay({}), FX.bubbles({ items: [BUB('सैलरी जमा — १ तारीख', 1330, 270, 1.2, { kind: 'chat', side: -1, size: 34 }), BUB('आज का काम: आसान', 1330, 410, 3.2, { kind: 'chat', side: -1, size: 34 })] })],
      cast: [{ c: CAST.rohan, x: 800, y: 1000, s: 1.08, pose: 'hold', props: { R: 'files' }, acts: [[3, 'calm', 1]] }], cam: { keys: [[0, 1000, 560, 1, 'io'], [6, 1060, 560, 1.12, 'io']] } },

    { line: 'लेकिन वहाँ सीखने के लिए कुछ नया नहीं बचा था।', tone: 'hall', mood: 'scheme', energy: .4, tr: 'fade',
      layers: () => [...officeDay({}), FX.bubbles({ items: [BUB('वही रिपोर्ट', 1260, 270, .6, { kind: 'chat', side: -1, size: 34 }), BUB('वही मीटिंग', 1400, 390, 1.6, { kind: 'chat', side: -1, size: 34 }), BUB('वही ईमेल', 1260, 510, 2.6, { kind: 'chat', side: -1, size: 34 }), BUB('वही रिपोर्ट', 1400, 630, 3.6, { kind: 'chat', side: -1, size: 34 })] }), FX.skillBars({ x: 1100, y: 780, w: 560, items: [{ text: 'नया सीखना', at: .6, level: .05, col: '#ff7a68' }] })],
      cast: [{ c: CAST.rohan, x: 700, y: 1000, s: 1.08, pose: 'weary', acts: [[2, 'think', 1.4]] }], cam: { keys: [[0, 960, 560, 1, 'io'], [6, 900, 560, 1.12, 'io']] } },

    { line: 'हर शाम रोहन घर आकर थका हुआ महसूस करता था।', tone: 'rose', mood: 'despair', energy: .38, tr: 'dip',
      layers: () => [...lane([[0, .25]], { tone: 'rose' })],
      cast: [{ c: CAST.rohan, x: [[0, 240], [5.2, 1500]], y: 1000, s: 1.08, walk: 1, walkSpeed: 3.2, pose: 'weary' }], cam: { keys: [[0, 520, 560, 1.12, 'io'], [5.4, 1500, 560, 1.12, 'io']] } },

    { line: 'उसे पता था कि वह अपनी पूरी क्षमता का इस्तेमाल नहीं कर रहा है।', tone: 'night', mood: 'despair', energy: .4, tr: 'fade',
      cues: [{ at: 2.8, snd: 'bell', n: 3, v: .6 }],
      layers: () => [...homeNight({ lamp: [[0, .4]] }), FX.battery({ x: 1450, y: 330, s: 1.1, level: [[0, .3], [6, .3]], label: 'क्षमता का उपयोग' }), FX.label({ text: 'पूरी क्षमता', x: 1000, y: 200, size: 54, at: 2.2, color: '#ffe9a8', glow: 18, world: true })],
      cast: [{ c: CAST.rohan, x: 1000, y: 985, s: 1.5, pose: 'idle', alpha: [[0, 0], [2.4, .35]], sil: { color: '#ffd890', a: .5 }, d: .5, glow: { r: 520, color: '#ffd890', a: .3 } }, { c: CAST.rohan, x: 900, y: 1000, s: 1.06, pose: 'weary', acts: [[3, 'grief', 1.4]] }], cam: { keys: [[0, 960, 560, 1, 'io'], [6.6, 960, 540, 1.1, 'io']] } },

    { line: 'लेकिन क्योंकि हालात "ज़्यादा बुरे" नहीं थे, रोहन ने कभी रिस्क नहीं लिया।', tone: 'indigo', mood: 'scheme', energy: .45, tr: 'dip',
      layers: () => [...mind({ gc: '#6a8aff' }), FX.painMeter({ x: 1480, y: 880, h: 560, level: [[0, .25], [6, .3]], th: .6, label: 'दर्द', at: .3, side: -1, state: 'ज़्यादा बुरा नहीं' }), FX.label({ text: 'रिस्क', x: 560, y: 230, size: 64, at: 1.2, color: '#ff9a8a', glow: 18, world: true })],
      cast: [{ c: CAST.rohan, x: 800, y: 1020, s: 1.08, pose: 'worry', acts: [[3.2, 'cower', 1], [5, 'weary', 1]] }], cam: { keys: [[0, 960, 560, 1, 'io'], [7.4, 920, 560, 1.12, 'io']] } },

    { line: 'वह खुद से कहता रहा—"अगले साल देखेंगे, अभी तो सब ठीक चल रहा है।"', tone: 'amber', mood: 'despair', energy: .45, tr: 'fade',
      layers: () => [...officeDay({}), FX.pageFlip({ x: 1450, y: 540, s: .85, per: 1.3, t0: .6, items: [{ big: '२०२७', small: 'साल' }, { big: '२०२८', small: 'साल' }, { big: '२०२९', small: 'साल' }, { big: '२०३०', small: 'साल' }, { big: '२०३१', small: 'साल' }] }), FX.bubbles({ items: [BUB('अगले साल देखेंगे...', 880, 270, .6, { kind: 'speech', side: 1, size: 40 }), BUB('अभी तो सब ठीक चल रहा है', 900, 270, 4, { kind: 'speech', side: 1, size: 36 })] })],
      cast: [{ c: CAST.rohan, x: 620, y: 1000, s: 1.08, pose: 'chest', talk: [[.6, 6]], acts: [[3, 'weary', 1.4]] }], cam: { keys: [[0, 960, 560, 1, 'io'], [7.8, 1000, 560, 1.12, 'io']] } },

    { line: 'दूसरी तरफ़, विक्रम की कंपनी अचानक बंद हो गई।', tone: 'thunder', mood: 'dread', energy: .6, tr: 'flash',
      cues: [{ at: 1.2, snd: 'boom', v: .8 }],
      layers: () => [...officeDay({ late: true }), FX.monsoon({ level: [[0, 1]], flash: [1.2], bolt: [1500] }), FX.bubbles({ items: [BUB('कंपनी बंद की जा रही है', 1300, 270, 1.4, { kind: 'chat', buzz: 1, side: -1, size: 36 })] })],
      cast: [{ c: CAST.vikram, x: 720, y: 1000, s: 1.08, pose: 'shock', acts: [[1.2, 'shock', .4], [3.4, 'grief', 1]] }], cam: { keys: [[0, 960, 560, 1, 'io'], [5.6, 900, 560, 1.2, 'snap']], shake: 1.4 } },

    { line: 'एक ही दिन में उसकी आमदनी रुक गई।', tone: 'hall', mood: 'despair', energy: .55, tr: 'fade',
      cues: [{ at: 2.6, snd: 'hit', v: .7 }],
      layers: () => [...officeDay({ late: true }), FX.battery({ x: 1450, y: 330, s: 1.1, level: [[0, .9], [2.4, .9], [3.2, 0]], label: 'आमदनी' }), FX.coins({ x: 1450, y: 700, n: 20, d: .6 })],
      cast: [{ c: CAST.vikram, x: 760, y: 1000, s: 1.08, pose: 'hold', props: { R: 'files' }, acts: [[2.6, 'grief', 1]] }], cam: { keys: [[0, 960, 560, 1, 'io'], [5, 1000, 560, 1.12, 'io']] } },

    { line: 'यह उसके लिए किसी झटके से कम नहीं था।', tone: 'storm', mood: 'dread', energy: .65, tr: 'flash',
      cues: [{ at: .3, snd: 'boom', v: .9 }],
      layers: () => [...mind({ gc: '#ff4a38', gy: 600, tone: 'storm' }), FX.fissure({ from: [960, 860], to: [960, 1120], t0: .4, dur: 1.4, jag: 120, w: 2.4, d: .55 }), FX.painMeter({ x: 1500, y: 880, h: 580, level: [[0, .2], [.8, 1]], th: .6, label: 'दर्द', at: 0, side: -1, bell: .8 })],
      cast: [{ c: CAST.vikram, x: 900, y: 1010, s: 1.12, pose: 'stagger', acts: [[1.6, 'grief', 1]] }], cam: { keys: [[0, 900, 560, 1.2, 'out'], [4, 900, 560, 1.05, 'io']], shake: 2.4 } },

    { line: 'शुरुआती कुछ दिन डर और तनाव में बीते,', tone: 'night', mood: 'despair', energy: .5, tr: 'dip',
      layers: () => [...homeNight({ lamp: [[0, .3], [5, .08]], clock: [3, 15], wall0: '#0a0e18', wall1: '#1a2030' }), FX.monsoon({ level: [[0, .8]], flash: [2.4] }), FX.bubbles({ items: [BUB('अब क्या होगा?', 1300, 280, .8, { kind: 'thought', side: -1, size: 40 }), BUB('किराया कैसे दूँगा?', 1450, 450, 2.4, { kind: 'thought', side: -1, size: 38 })] })],
      cast: [{ c: CAST.vikram, x: [[0, 560], [2.8, 1000], [5.4, 600]], y: 1000, s: 1.08, walk: 1, walkSpeed: 3, pose: 'worry' }], cam: { keys: [[0, 960, 560, 1, 'io'], [5.8, 900, 560, 1.12, 'io']] } },

    { line: 'लेकिन उस बड़े दर्द ने विक्रम के सारे बहाने खत्म कर दिए।', tone: 'dawn', mood: 'power', energy: .62, tr: 'dip',
      cues: [{ at: 1.2, snd: 'hit', v: .5 }, { at: 2, snd: 'hit', v: .5 }, { at: 2.8, snd: 'hit', v: .5 }],
      layers: () => [FX.sky('dawn', { stars: 0, glow: { x: 960, y: 500, r: 1000, a: .5, color: '#ffe6a8' } }), FX.ground({ y: 900, c1: '#7a6a52', c2: '#2a2218', d: .45 }), FX.excuses({ items: [{ text: 'कल देखूँगा', x: 560, y: 340, at: .3, breakAt: 1.2 }, { text: 'अभी टाइम नहीं है', x: 1000, y: 260, at: .5, breakAt: 2 }, { text: 'सब ठीक है', x: 1380, y: 360, at: .7, breakAt: 2.8 }] }), FX.motes({ n: 40, color: '#fff2c8', size: 2.6, d: .66 })],
      cast: [{ c: CAST.vikram, x: 960, y: 1010, s: 1.1, pose: 'stern', acts: [[3.2, 'proud', 1]], glow: { r: 460, color: '#ffe3a0', a: [[0, .05], [4, .3]] } }], cam: { keys: [[0, 960, 580, 1, 'io'], [6, 960, 560, 1.15, 'io']] } },

    { line: 'उसके पास "कल पर टालने" का विकल्प ही नहीं बचा था।', tone: 'amber', mood: 'reveal', energy: .55, tr: 'fade',
      cues: [{ at: 3.2, snd: 'hit', v: .6 }],
      layers: () => [FX.sky('amber', { stars: 0 }), FX.ground({ y: 900, c1: '#8a7658', c2: '#2a2218', d: .45 }), FX.pageFlip({ x: 1400, y: 540, s: .95, per: 1.6, t0: .5, items: [{ big: 'आज', small: 'तारीख' }, { big: '', small: '' }] }), FX.label({ text: 'कल  —  कोई पन्ना नहीं', x: 1400, y: 880, size: 46, at: 3.2, color: '#ff9a8a', glow: 14, world: true })],
      cast: [{ c: CAST.vikram, x: 640, y: 1010, s: 1.1, pose: 'stern', acts: [[3, 'point', 1]] }], cam: { keys: [[0, 960, 560, 1, 'io'], [6, 1000, 560, 1.12, 'io']] } },

    { line: 'उसने दिन-रात मेहनत की, नई स्किल्स सीखीं,', tone: 'night', mood: 'power', energy: .6, tr: 'dip',
      layers: () => [...homeNight({ lamp: [[0, .9]], clock: [1, 40] }), FX.skillBars({ x: 1130, y: 330, w: 600, items: [{ text: 'नई स्किल १', at: .8, level: .9, col: '#6ad09a' }, { text: 'नई स्किल २', at: 2, level: .75, col: '#6ab0e8' }, { text: 'नई स्किल ३', at: 3.2, level: .85, col: '#e8c04a' }] })],
      cast: [{ c: CAST.vikram, x: 740, y: 1000, s: 1.08, pose: 'hold', props: { R: 'phone' }, acts: [[3, 'explain', 1]] }], cam: { keys: [[0, 960, 560, 1, 'io'], [6, 920, 560, 1.12, 'io']] } },

    { line: 'और छह महीने के अंदर एक ऐसी कंपनी में जगह बनाई जहाँ उसका काम भी बेहतर था और ग्रोथ भी।', tone: 'sunrise', mood: 'hope', energy: .68, tr: 'glow',
      cues: [{ at: .3, snd: 'chime', v: .7 }, { at: 5.2, snd: 'chime', v: .8 }],
      layers: () => [...officeDay({}), FX.label({ text: '६ महीने', x: 1450, y: 250, size: 64, at: .5, color: '#ffe9a8', glow: 18, world: true }), FX.skillBars({ x: 1150, y: 360, w: 560, items: [{ text: 'काम', at: 1.4, level: .95, col: '#6ad09a' }, { text: 'ग्रोथ', at: 2.4, level: .9, col: '#e8c04a' }] }), FX.petals({ n: 16, d: .7 })],
      cast: [{ c: CAST.vikram, x: 700, y: 1000, s: 1.08, pose: 'proud', glow: { r: 420, color: '#ffe3a0', a: .25 } }, { c: CAST.boss, x: 1000, y: 990, s: 1.0, flip: true, pose: 'bless', pop: 3 }], cam: { keys: [[0, 960, 560, 1, 'io'], [9, 960, 560, 1.1, 'io']] } },

    { line: 'तीन साल बाद, विक्रम अपने करियर में बहुत आगे निकल चुका था,', tone: 'indigo', mood: 'triumph', energy: .75, tr: 'fade',
      cues: [{ at: 5, snd: 'chime', v: .8 }],
      layers: () => [...mind({ gc: '#ffb878', gy: 500 }), FX.lifeLines({ x: 330, y: 770, w: 1260, h: 500, t0: .3, dur: 6 })],
      cast: [], cam: { keys: [[0, 960, 560, 1.05, 'out'], [8, 960, 540, 1, 'io']] } },

    { line: 'जबकि रोहन आज भी उसी कुर्सी पर बैठकर "सही समय" का इंतज़ार कर रहा था।', tone: 'hall', mood: 'despair', energy: .55, tr: 'dip',
      layers: () => [...officeDay({}), FX.hourglass({ x: 1500, y: 560, s: .7, at: .8, level: [[0, 1], [8, .55]] }), FX.bubbles({ items: [BUB('सही समय', 1000, 270, 1, { kind: 'thought', side: 1, size: 44 })] }), FX.dust({ n: 40, color: '#d8d0b8', size: 6, d: .9, wind: 20 })],
      cast: [{ c: CAST.rohan, x: 760, y: 1000, s: 1.08, pose: 'weary', alpha: [[0, 1], [8, .8]], acts: [[3, 'think', 1.4], [5.4, 'weary', 1]] }], cam: { keys: [[0, 960, 560, 1.2, 'out'], [8, 960, 560, 1.0, 'io']] } },

    { line: 'रोहन को किसी दुश्मन ने नहीं रोका था—उसे उसकी "ठीक-ठाक" परिस्थिति ने रोक रखा था।', tone: 'storm', mood: 'despair', energy: .78, tr: 'dip',
      cues: [{ at: 1.2, snd: 'riser', dur: 4, v: .6 }, { at: 5.6, snd: 'gong', v: .9 }],
      layers: () => [...officeDay({ late: true }), FX.chainRing({ x: 760, y: 930, rx: 230, ry: 70, t0: 3.6, dur: 1.8, d: .7 }), FX.bigWord({ text: 'ठीक-ठाक', x: 1330, y: 520, size: 140, at: 3.2, color: '#ffe9a8', world: true }), FX.label({ text: 'दुश्मन नहीं', x: 1350, y: 300, size: 54, at: .4, until: 3, color: '#cfe0ff', glow: 14, world: true })],
      cast: [{ c: CAST.rohan, x: 760, y: 1000, s: 1.1, pose: 'grief', acts: [[5.6, 'cower', 1]] }], cam: { keys: [[0, 960, 560, 1, 'io'], [5.4, 900, 560, 1.15, 'io'], [5.6, 900, 560, 1.28, 'snap'], [10, 900, 560, 1.15, 'io']] } },

    /* ───────── 8. why: the brain ───────── */
    { line: 'सवाल यह है कि जब हमें पता होता है कि कोई चीज़ हमें पीछे खींच रही है, तब भी हम कदम क्यों नहीं उठाते?', tone: 'drizzle', mood: 'wonder', energy: .5, tr: 'fade',
      layers: () => [...lane([[0, .3]], { tone: 'drizzle' }), FX.elastic({ ax: 160, ay: 800, px: [[0, 700], [3, 1150], [4.2, 1250], [6, 760], [8, 700]], py: 800, at: .3 }), FX.bigWord({ text: '?', x: 1560, y: 480, size: 360, at: 4, color: 'rgba(255,233,168,.5)', world: true })],
      cast: [{ c: CAST.pathik, x: [[0, 700], [3, 1150], [4.2, 1250], [6, 760], [8, 700]], y: 1000, s: 1.08, walk: [[0, 0], [.2, 1], [4.2, 1], [4.6, 0]], walkSpeed: 3.4, pose: 'walk', acts: [[4.6, 'stagger', .8]] }], cam: { keys: [[0, 900, 560, 1, 'io'], [9, 900, 560, 1.1, 'io']] } },

    { line: 'इसके पीछे हमारे दिमाग की दो आदतें काम करती हैं।', tone: 'indigo', mood: 'reveal', energy: .5, tr: 'dip',
      cues: [{ at: 1.4, snd: 'chime', v: .7 }, { at: 2.6, snd: 'chime', v: .7 }],
      layers: () => [...mind({ gc: '#ff9ac0', gy: 520 }), FX.brain({ x: 960, y: 520, s: 1.05, energy: [[0, .5], [3, .9]], at: .2 }), FX.label({ text: 'आदत १', x: 520, y: 260, size: 60, at: 1.4, color: '#9ad0ff', glow: 16, world: true }), FX.label({ text: 'आदत २', x: 1400, y: 260, size: 60, at: 2.6, color: '#ffb878', glow: 16, world: true })],
      cast: [], cam: { keys: [[0, 960, 540, 1.1, 'out'], [5, 960, 540, 1, 'io']] } },

    { line: 'पहली आदत है Energy Conservation।', tone: 'indigo', mood: 'wonder', energy: .45, tr: 'fade', dur: 3.2,
      layers: () => [...mind({ gc: '#6ad09a', gy: 520 }), FX.brain({ x: 1250, y: 540, s: .9, color: '#8aff9a', energy: [[0, .6]], at: 0 }), FX.battery({ x: 560, y: 520, s: 1.1, level: [[0, .3], [3, .95]], label: 'ऊर्जा बचाओ' }), FX.bigWord({ text: 'Energy Conservation', x: 960, y: 220, size: 90, at: .3, color: '#bfffd0' })],
      cast: [], cam: { keys: [[0, 960, 540, 1, 'io'], [3.2, 960, 540, 1.08, 'io']] } },

    { line: 'हमारे दिमाग का मुख्य काम हमें खुश रखना नहीं, बल्कि हमें सुरक्षित रखना और ऊर्जा बचाना है।', tone: 'indigo', mood: 'scheme', energy: .45, tr: 'fade',
      cues: [{ at: 3.6, snd: 'chime', v: .7 }],
      layers: () => [...mind({ gc: '#8ad0ff', gy: 520 }), FX.brain({ x: 960, y: 540, s: 1.1, shield: [[0, 0], [3.4, 1]], energy: [[0, .7]], at: 0 }), FX.label({ text: 'खुश रखना', x: 480, y: 300, size: 54, at: .6, until: 2.8, color: '#ff9ab0', glow: 14, world: true }), FX.label({ text: 'सुरक्षित रखना · ऊर्जा बचाना', x: 960, y: 800, size: 56, at: 3.6, color: '#bfe8ff', glow: 16, world: true })],
      cast: [], cam: { keys: [[0, 960, 540, 1.05, 'io'], [8, 960, 540, 1.0, 'io']] } },

    { line: 'किसी भी बड़े बदलाव में अनिश्चितता होती है, मेहनत लगती है।', tone: 'dusk', mood: 'dread', energy: .5, tr: 'fade',
      layers: () => [FX.sky('dusk', { stars: 0 }), FX.peak({ x: 1500, y: 300, w: 900, h: 720, color: '#4a3a46', d: .1 }), FX.fog({ y: 640, a: .5, d: .3, color: '#caa8a0', h: 260 }), FX.ground({ y: 900, c1: '#5a463a', c2: '#1a120e', d: .45 }), FX.bigWord({ text: '?', x: 1200, y: 400, size: 320, at: .8, color: 'rgba(255,200,170,.5)', world: true }), FX.bigWord({ text: '?', x: 1560, y: 560, size: 220, at: 1.6, color: 'rgba(255,200,170,.4)', world: true }), FX.battery({ x: 1500, y: 180, s: .6, level: [[0, .9], [5, .3]], label: 'मेहनत' }), FX.fog({ y: 780, a: .2, d: .6, color: '#d8b8a8' })],
      cast: [{ c: CAST.pathik, x: 640, y: 1005, s: 1.1, pose: 'worry', acts: [[3, 'cower', 1]] }], cam: { keys: [[0, 900, 600, 1, 'io'], [6.4, 1100, 520, 1.15, 'io']] } },

    { line: 'इसलिए जब तक दर्द असहनीय न हो जाए, दिमाग बदलाव का विरोध करता है।', tone: 'indigo', mood: 'power', energy: .62, tr: 'dip',
      cues: [{ at: 1.4, snd: 'hit', v: .5 }, { at: 3, snd: 'hit', v: .5 }, { at: 6.2, snd: 'boom', v: .8 }],
      layers: () => [...mind({ gc: '#8ad0ff', gy: 520 }), FX.brain({ x: 780, y: 540, s: 1.0, shield: [[0, 1]], arrows: [{ at: 1, text: 'बदलाव' }, { at: 2.6, text: 'नौकरी बदलो', dir: -1 }, { at: 4.2, text: 'आदत छोड़ो' }], crackAt: 6.2, energy: [[0, .8]] }), FX.painMeter({ x: 1640, y: 880, h: 580, level: [[0, .15], [5.6, .45], [6.2, .95]], th: .6, label: 'दर्द', at: .3, side: -1, bell: 6.2 })],
      cast: [], cam: { keys: [[0, 960, 540, 1, 'io'], [8, 960, 540, 1.08, 'io']] } },

    { line: 'दूसरी आदत है Rationalization—यानी खुद को तसल्ली देने वाले बहाने बनाना।', tone: 'amber', mood: 'scheme', energy: .45, tr: 'fade',
      layers: () => [...homeDay({}), FX.bigWord({ text: 'Rationalization', x: 1250, y: 260, size: 100, at: .3, color: '#ffe9a8', world: true }), FX.excuses({ items: [{ text: 'चलता है', x: 1100, y: 480, at: 2, size: 36 }, { text: 'अभी ठीक है', x: 1350, y: 580, at: 2.8, size: 36 }, { text: 'देखा जाएगा', x: 1180, y: 690, at: 3.6, size: 36 }] })],
      cast: [{ c: CAST.pathik, x: 700, y: 1000, s: 1.08, pose: 'chest', talk: [[1.4, 6]], acts: [[4, 'calm', 1.4]] }], cam: { keys: [[0, 960, 560, 1, 'io'], [7, 1000, 560, 1.1, 'io']] } },

    { line: 'जब दर्द छोटा होता है, तो हम तुलना करना शुरू कर देते हैं।', tone: 'indigo', mood: 'scheme', energy: .45, tr: 'fade',
      layers: () => [...mind({ gc: '#ffc060', gy: 520 }), FX.balance({ x: 1120, y: 520, s: 1.0, tilt: [[0, 0], [2, -12], [4, -12]], left: 'मेरा छोटा दर्द', right: 'दूसरों का बड़ा दर्द', at: .3 })],
      cast: [{ c: CAST.pathik, x: 420, y: 1010, s: 1.0, pose: 'think' }], cam: { keys: [[0, 900, 540, 1, 'io'], [6.4, 960, 540, 1.1, 'io']] } },

    { line: 'हम सोचते हैं—"कम से कम मेरे पास नौकरी तो है," या "मेरी सेहत बाकियों जितनी खराब तो नहीं है।"', tone: 'amber', mood: 'calm', energy: .35, tr: 'fade',
      cues: [{ at: 1.6, snd: 'chime', v: .5 }, { at: 5.2, snd: 'chime', v: .5 }],
      layers: () => [...homeDay({}), FX.painMeter({ x: 1600, y: 900, h: 520, level: [[0, .5], [1.6, .5], [2.6, .22], [4.6, .22], [5.4, .5], [6.6, .2]], th: .6, label: 'बेचैनी', at: 0, s: .8, side: -1 }), FX.bubbles({ items: [BUB('कम से कम मेरे पास नौकरी तो है', 1020, 280, 1.2, { kind: 'thought', side: 1, size: 38, col: '#dff6e2' }), BUB('मेरी सेहत बाकियों जितनी खराब तो नहीं', 1060, 280, 4.8, { kind: 'thought', side: 1, size: 36, col: '#dff6e2' })] })],
      cast: [{ c: CAST.pathik, x: 640, y: 1000, s: 1.08, pose: 'worry', acts: [[1.4, 'calm', 1], [4.6, 'worry', .6], [5.2, 'calm', 1]] }], cam: { keys: [[0, 900, 560, 1, 'io'], [9, 980, 560, 1.1, 'io']] } },

    { line: 'ये वाक्य सुनने में सकारात्मक लगते हैं, लेकिन असल में ये एक मीठे ज़हर की तरह काम करते हैं।', tone: 'rose', mood: 'dread', energy: .6, tr: 'dip',
      cues: [{ at: 4.4, snd: 'riser', dur: 1.5, v: .5 }, { at: 5.8, snd: 'boom', v: .7 }],
      layers: () => [FX.sky('rose', { stars: 0 }), FX.bokeh({ n: 12, a: .14, d: .3, y0: 100, y1: 800, color: '#ffc8d8', seed: 4 }), FX.fog({ y: 760, a: .25, d: .5, color: '#e8b8c0' }), FX.sugarPill({ x: 960, y: 520, s: 1.5, text: 'कम से कम...', crack: 5.4, at: .2 }), FX.label({ text: 'मीठा ज़हर', x: 960, y: 800, size: 76, at: 3.2, color: '#ffe9a8', box: false, glow: 22 })],
      cast: [], cam: { keys: [[0, 960, 540, 1.1, 'out'], [5.4, 960, 540, 1.0, 'io'], [5.6, 960, 540, 1.2, 'snap'], [9, 960, 540, 1.1, 'io']] } },

    { line: 'ये हमारे अंदर की उस बेचैनी को शांत कर देते हैं जो हमें आगे बढ़ने के लिए ज़रूरी होती है।', tone: 'night', mood: 'despair', energy: .55, tr: 'fade',
      cues: [{ at: 2.6, snd: 'hit', v: .4 }, { at: 3.6, snd: 'hit', v: .4 }, { at: 4.6, snd: 'hit', v: .4 }],
      layers: () => [FX.sky('night', { stars: 60 }), FX.ground({ y: 880, c1: '#2a2420', c2: '#0a0806', d: .45 }), FX.flame({ x: 960, y: 740, s: 2.3, level: [[0, 1], [2.4, 1], [3.2, .72], [4.2, .4], [5.4, .08]], sugar: [2.4, 3.4, 4.4, 5], label: 'बेचैनी', d: .6, at: .2 }), FX.motes({ n: 30, color: '#ffc880', size: 3, d: .66, rise: 30 })],
      cast: [], cam: { keys: [[0, 960, 640, 1.0, 'io'], [8, 960, 700, 1.2, 'io']] } },

    /* ───────── 9. the three ways ───────── */
    { line: 'तो फिर सवाल यह है कि बिना किसी बड़े हादसे का इंतज़ार किए, हम अपनी ज़िंदगी में ज़रूरी बदलाव कैसे लाएं?', tone: 'dusk', mood: 'wonder', energy: .5, tr: 'dip',
      layers: () => [...lane([[0, .8], [6, .3], [9, .12]], { tone: 'monsoon', mid: [FX.shelter({ x: 1400, y: 935, s: 1, d: .5 })] }), FX.bigWord({ text: 'बिना हादसे के?', x: 1000, y: 280, size: 90, at: 3, color: '#ffe9a8', world: true })],
      cast: [{ c: CAST.pathik, x: 900, y: 1000, s: 1.1, pose: 'think', acts: [[5, 'chest', 1.4]] }], cam: { keys: [[0, 1000, 560, 1, 'io'], [10, 1100, 540, 1.15, 'io']] } },

    { line: 'इसके लिए आप तीन आसान तरीके अपना सकते हैं।', tone: 'dawn', mood: 'reveal', energy: .55, tr: 'fade',
      cues: [{ at: .8, snd: 'chime', v: .8 }, { at: 1.6, snd: 'chime', v: .8 }, { at: 2.4, snd: 'chime', v: .8 }],
      layers: () => [FX.sky('dawn', { stars: 0, glow: { x: 960, y: 400, r: 1000, a: .5, color: '#fff0c0' } }), FX.ridge({ y: 700, amp: 100, c1: '#7a8a82', c2: '#4a5a58', d: .15, seed: 6, a: .9 }), FX.stepStones({ labels: ['१', '२', '३'], at: .6, per: .8, y: 800, x0: 500, x1: 1420 }), FX.bigWord({ text: 'तीन आसान तरीके', x: 960, y: 300, size: 100, at: .2, color: '#fff0c8', s0: 1.1 }), FX.petals({ n: 14, d: .7 })],
      cast: [], cam: { keys: [[0, 960, 560, 1.06, 'out'], [4.6, 960, 560, 1, 'io']] } },

    { line: 'पहला: दो साल आगे का आईना देखिए।', tone: 'dawn', mood: 'wonder', energy: .5, tr: 'wipe',
      layers: () => [...homeDay({}), FX.ruleCard({ n: '१', title: 'दो साल आगे का आईना', sub: 'पहला तरीका', at: .2, w: 880 }), FX.mirror({ x: 1250, y: 600, part: 'back', at: 1 }), FX.mirror({ x: 1250, y: 600, part: 'front', at: 1 })],
      cast: [{ c: CAST.pathik, x: 640, y: 1010, s: 1.08, pose: 'calm', acts: [[2.4, 'point', 1]] }], cam: { keys: [[0, 960, 580, 1, 'io'], [4.4, 1000, 580, 1.1, 'io']] } },

    { line: 'अपने किसी भी रोज़मर्रा के काम, आदत या करियर को देखकर खुद से एक सीधा सवाल पूछिए—', tone: 'dawn', mood: 'calm', energy: .4, tr: 'fade',
      layers: () => [...homeDay({}), FX.mirror({ x: 1250, y: 600, part: 'back' }), FX.mirror({ x: 1250, y: 600, part: 'front' }), FX.label({ text: 'काम', x: 740, y: 280, size: 56, at: .8, color: '#ffe9a8', glow: 14, world: true }), FX.label({ text: 'आदत', x: 940, y: 220, size: 56, at: 1.6, color: '#ffe9a8', glow: 14, world: true }), FX.label({ text: 'करियर', x: 1140, y: 160, size: 56, at: 2.4, color: '#ffe9a8', glow: 14, world: true })],
      cast: [{ c: CAST.pathik, x: 640, y: 1010, s: 1.08, pose: 'think', acts: [[4, 'point', 1]] }], cam: { keys: [[0, 960, 580, 1, 'io'], [7, 1060, 560, 1.12, 'io']] } },

    { line: '"अगर मेरी ज़िंदगी अगले दो साल तक बिल्कुल ऐसी ही चलती रही, तो क्या मैं खुश रहूँगा?"', tone: 'dawn', mood: 'reveal', energy: .55, tr: 'fade',
      cues: [{ at: 2.2, snd: 'bell', n: 3, v: .6 }],
      layers: () => [...homeDay({}), FX.mirror({ x: 1250, y: 560, part: 'back' }), FX.mirror({ x: 1250, y: 560, part: 'front' }), FX.pageFlip({ x: 640, y: 380, s: .6, per: 1.4, t0: .6, items: [{ big: '२०२६', small: 'आज' }, { big: '२०२७', small: 'साल' }, { big: '२०२८', small: 'दो साल बाद' }] }), FX.bubbles({ items: [BUB('क्या मैं खुश रहूँगा?', 1000, 190, 4.4, { kind: 'thought', side: 1, size: 44 })] })],
      cast: [{ c: CAST.pathikF, x: 1250, y: 880, s: .72, d: .5, pose: 'weary', alpha: [[0, 0], [2.4, .9]] }, { c: CAST.pathik, x: 520, y: 1010, s: 1.1, pose: 'worry' }], cam: { keys: [[0, 960, 560, 1, 'io'], [9, 1100, 540, 1.18, 'io']] } },

    { line: 'अगर जवाब "नहीं" है, तो समझ जाइए कि छोटा दर्द आपका समय खा रहा है।', tone: 'dusk', mood: 'dread', energy: .6, tr: 'dip',
      cues: [{ at: 1.2, snd: 'hit', v: .7 }],
      layers: () => [...homeDay({ wall0: '#4a3a34', wall1: '#8a6a5a' }), FX.mirror({ x: 1250, y: 560, part: 'back' }), FX.mirror({ x: 1250, y: 560, part: 'front', crackAt: 1.4 }), FX.hourglass({ x: 640, y: 560, s: .8, level: [[0, 1], [7, .35]] }), FX.bigWord({ text: 'नहीं', x: 960, y: 300, size: 220, at: .5, until: 3.4, color: '#ff6a58', world: true }), FX.monsoon({ level: [[0, .22]], gloom: false })],
      cast: [{ c: CAST.pathikF, x: 1250, y: 880, s: .72, d: .5, pose: 'grief' }], cam: { keys: [[0, 960, 560, 1, 'io'], [7, 960, 540, 1.1, 'io']] } },

    { line: 'दूसरा: खुद के लिए एक डेडलाइन तय कीजिए।', tone: 'night', mood: 'reveal', energy: .55, tr: 'wipe',
      layers: () => [...homeNight({ lamp: [[0, .9]] }), FX.ruleCard({ n: '२', title: 'खुद की डेडलाइन', sub: 'दूसरा तरीका', at: .2, w: 800 }), FX.calendar60({ x: 1350, y: 560, days: 12, cols: 6, cell: 90, t0: .6, per: .12, title: 'डेडलाइन', world: true })],
      cast: [{ c: CAST.pathik, x: 640, y: 1000, s: 1.08, pose: 'calm', acts: [[2.4, 'point', 1]] }], cam: { keys: [[0, 960, 580, 1, 'io'], [4.6, 1000, 580, 1.1, 'io']] } },

    { line: 'जब हालात इमरजेंसी नहीं बनाते, तो आपको खुद एक सीमा तय करनी पड़ती है।', tone: 'indigo', mood: 'power', energy: .6, tr: 'dip',
      cues: [{ at: 3.8, snd: 'gong', v: .8 }],
      layers: () => [...mind({ gc: '#ffe9a8', gy: 560 }), FX.painMeter({ x: 1100, y: 900, h: 620, level: [[0, .3], [6, .34]], th: [[0, .78], [2.6, .78], [4, .38]], label: 'दर्द', at: .3, side: 1, bell: 3.9 }), FX.label({ text: 'खुद की सीमा', x: 1450, y: 540, size: 66, at: 3.8, color: '#ffe9a8', glow: 20, world: true })],
      cast: [{ c: CAST.pathik, x: 640, y: 1010, s: 1.08, pose: 'point', acts: [[2.2, 'command', 1.2], [4.4, 'proud', 1]] }], cam: { keys: [[0, 960, 560, 1, 'io'], [8, 1000, 560, 1.08, 'io']] } },

    { line: 'जैसे—"मैं अगले 60 दिनों में इस नई स्किल को सीखूँगा,"', tone: 'night', mood: 'hope', energy: .55, tr: 'fade',
      cues: [{ at: 6.4, snd: 'chime', v: .8 }],
      layers: () => [...homeNight({ lamp: [[0, .9]] }), FX.calendar60({ x: 1250, y: 520, days: 60, cols: 12, cell: 78, t0: .5, per: .08, title: 'मेरे ६० दिन', label: 'डेडलाइन', world: true }), FX.bubbles({ items: [BUB('अगले ६० दिनों में नई स्किल', 700, 250, .6, { kind: 'speech', side: 1, size: 34 })] })],
      cast: [{ c: CAST.pathik, x: 520, y: 1000, s: 1.06, pose: 'chest', talk: [[.6, 4]] }], cam: { keys: [[0, 1000, 560, 1, 'io'], [8.4, 1100, 540, 1.1, 'io']] } },

    { line: 'या "अगर अगले तीन महीनों में यहाँ ग्रोथ नहीं दिखी, तो मैं नए रास्ते तलाशूँगा।"', tone: 'dawn', mood: 'hope', energy: .55, tr: 'fade',
      layers: () => [...dawnPath({ sunX: 1500 }), FX.label({ text: '३ महीने', x: 760, y: 230, size: 64, at: .4, color: '#ffe9a8', glow: 18, world: true }), FX.label({ text: 'यहीं रुकें?', x: 520, y: 560, size: 40, at: 4.2, color: '#ff9a8a', glow: 8, world: true }), FX.label({ text: 'नया रास्ता', x: 1500, y: 560, size: 46, at: 4.6, color: '#8ae0b0', glow: 12, world: true })],
      cast: [{ c: CAST.pathik, x: [[0, 300], [4.2, 900]], y: 1010, s: 1.0, walk: [[0, 1], [4.2, 1], [4.6, 0]], walkSpeed: 4, pose: 'calm', acts: [[4.8, 'point', 1]] }], cam: { keys: [[0, 700, 600, 1, 'io'], [8, 1100, 600, 1.1, 'io']] } },

    { line: 'लिखित डेडलाइन दिमाग के ऑटोपायलट मोड को तोड़ती है।', tone: 'indigo', mood: 'triumph', energy: .68, tr: 'dip',
      cues: [{ at: 2.6, snd: 'hit', v: .9 }, { at: 3.4, snd: 'gong', v: .8 }],
      layers: () => [...mind({ gc: '#ffe9a8', gy: 500 }), FX.gears({ x: 640, y: 520, s: 1.0, speed: [[0, 1.2]], stopAt: 2.6, label: 'ऑटोपायलट', at: .2 }), FX.brain({ x: 1330, y: 520, s: .85, sleep: [[0, 1], [3, 1], [4, 0]], energy: [[0, .3], [3.4, .9]], at: .2 }), FX.label({ text: 'लिखित डेडलाइन', x: 960, y: 790, size: 70, at: 2.6, color: '#ffe9a8', glow: 22, world: true })],
      cast: [], cam: { keys: [[0, 960, 540, 1, 'io'], [2.5, 960, 540, 1.02, 'io'], [2.7, 960, 540, 1.14, 'snap'], [6, 960, 540, 1.06, 'io']], shake: 1 } },

    { line: 'तीसरा: पहला कदम इतना छोटा रखिए कि दिमाग बहाना न बना सके।', tone: 'dawn', mood: 'reveal', energy: .55, tr: 'wipe',
      layers: () => [FX.sky('dawn', { stars: 0, glow: { x: 1400, y: 400, r: 1000, a: .5, color: '#fff0c0' } }), FX.peak({ x: 1500, y: 150, w: 1000, h: 800, color: '#6a7a7c', d: .1 }), FX.fog({ y: 700, a: .4, d: .3, color: '#e8e4d0', h: 240 }), FX.ground({ y: 900, c1: '#8a7a5a', c2: '#2a2218', d: .45 }), FX.ruleCard({ n: '३', title: 'पहला कदम बहुत छोटा', sub: 'तीसरा तरीका', at: .2, w: 880 }), FX.stepStones({ labels: [''], n: 1, x0: 960, x1: 960, y: 960, at: 1.4, sizes: [60] }), FX.excuses({ items: [{ text: 'बहाना', x: 1180, y: 600, at: 2.4, breakAt: 3.2, size: 36 }] })],
      cast: [{ c: CAST.pathik, x: 740, y: 1000, s: 1.06, pose: 'calm', acts: [[3.4, 'proud', 1]] }], cam: { keys: [[0, 960, 580, 1, 'io'], [5.6, 960, 600, 1.1, 'io']] } },

    { line: 'अक्सर हम इसलिए नहीं बदलते क्योंकि हम पूरी मंज़िल एक साथ देखते हैं।', tone: 'dusk', mood: 'dread', energy: .5, tr: 'fade',
      layers: () => [FX.sky('dusk', { stars: 0 }), FX.peak({ x: 1100, y: -200, w: 1400, h: 1200, color: '#4a3a46', d: .1 }), FX.fog({ y: 640, a: .4, d: .3, color: '#caa8a0', h: 260 }), FX.ground({ y: 900, c1: '#5a463a', c2: '#1a120e', d: .45 }), FX.label({ text: 'पूरी मंज़िल', x: 1200, y: -60, size: 80, at: 1.4, color: '#ffe9a8', glow: 20, world: true })],
      cast: [{ c: CAST.pathik, x: 760, y: 1010, s: 1.0, pose: 'cower', acts: [[1, 'worry', 1]] }], cam: { keys: [[0, 900, 760, 1.0, 'io'], [3, 1100, 100, 1.0, 'io'], [6.4, 900, 700, 1.2, 'io']] } },

    { line: 'पूरी किताब पढ़ने के बजाय आज सिर्फ़ पाँच पन्ने पढ़िए।', tone: 'amber', mood: 'hope', energy: .5, tr: 'fade',
      cues: [{ at: 1.2, snd: 'chime', v: .6 }, { at: 1.9, snd: 'chime', v: .6 }, { at: 2.6, snd: 'chime', v: .6 }, { at: 3.3, snd: 'chime', v: .6 }, { at: 4, snd: 'chime', v: .7 }],
      layers: () => [...homeDay({}), FX.openBook({ x: 1100, y: 640, s: 1.0, t0: 1, per: .7, flips: 5 })],
      cast: [{ c: CAST.pathik, x: 520, y: 1000, s: 1.06, pose: 'listen', acts: [[4.2, 'proud', 1]] }], cam: { keys: [[0, 960, 580, 1, 'io'], [6, 1050, 600, 1.15, 'io']] } },

    { line: 'नया करियर बनाने के बजाय आज सिर्फ़ तीस मिनट रिसर्च कीजिए।', tone: 'night', mood: 'hope', energy: .52, tr: 'fade',
      layers: () => [...homeNight({ lamp: [[0, .9]] }), FX.clockFace({ x: 1300, y: 420, r: 170, t0: .6, dur: 4.4, mins: 30, label: '# मिनट', color: '#ffd890' }), FX.bubbles({ items: [BUB('सिर्फ़ रिसर्च', 640, 270, 1, { kind: 'speech', side: 1, size: 38 })] })],
      cast: [{ c: CAST.pathik, x: 640, y: 1000, s: 1.08, pose: 'hold', props: { R: 'phone' }, acts: [[3.6, 'proud', 1]] }], cam: { keys: [[0, 960, 580, 1, 'io'], [6, 1020, 580, 1.12, 'io']] } },

    { line: 'जैसे ही आप गति पकड़ते हैं, दिमाग का डर अपने आप कम होने लगता है।', tone: 'sunrise', mood: 'triumph', energy: .8, tr: 'glow',
      cues: [{ at: .4, snd: 'chime', v: .7 }, { at: 4, snd: 'gong', v: .7 }],
      layers: () => [...dawnPath({ sunX: 1200 }), FX.battery({ x: 1500, y: 200, s: .7, level: [[0, .9], [6, .1]], label: 'डर' }), FX.petals({ n: 30, d: .72, vx: 80, vy: 30 }), FX.rays({ x: 1200, y: 470, angle: Math.PI * .5, spread: 1.6, n: 9, a: .14, d: .3, color: '#fff0c0' })],
      cast: [{ c: CAST.pathik, x: [[0, 300], [7, 1500]], y: 1010, s: 1.06, walk: 1, walkSpeed: [[0, 3], [7, 10]], pose: 'proud', glow: { r: 460, color: '#ffe3a0', a: .25 } }], cam: { keys: [[0, 600, 600, 1.05, 'io'], [7, 1400, 600, 1.1, 'io']] } },

    /* ───────── 10. closing ───────── */
    { line: 'याद रखिए—ज़िंदगी में सबसे ज़्यादा नुकसान बड़े तूफ़ानों से नहीं होता,', tone: 'thunder', mood: 'wonder', energy: .5, tr: 'fade',
      cues: [{ at: 3, snd: 'boom', v: .5 }],
      layers: () => lane([[0, 1], [5, .6]], { tone: 'thunder', flash: [3], bolt: [1000], mid: [FX.shelter({ x: 1450, y: 935, s: 1, d: .5 })] }),
      cast: [{ c: CAST.pathik, x: 900, y: 1000, s: 1.1, pose: 'calm', acts: [[2, 'think', 1]] }], cam: { keys: [[0, 1000, 560, 1, 'io'], [6, 1000, 540, 1.15, 'io']] } },

    { line: 'बल्कि उस हल्की बूंदाबांदी से होता है जिसमें हम सालों तक भीगते रहते हैं', tone: 'drizzle', mood: 'despair', energy: .5, tr: 'dip',
      layers: () => [...lane([[0, .3]], { tone: 'drizzle' }), FX.pageFlip({ x: 1550, y: 500, s: .8, per: 1.1, t0: .5, items: [{ big: '२०२७', small: 'साल' }, { big: '२०२८', small: 'साल' }, { big: '२०२९', small: 'साल' }, { big: '२०३०', small: 'साल' }, { big: '२०३१', small: 'साल' }, { big: '२०३२', small: 'साल' }] }), FX.clockFace({ x: 300, y: 250, r: 100, t0: .3, dur: 6, mins: 55, color: '#9ac0d0' })],
      cast: [{ c: CAST.pathik, x: 900, y: 1000, s: 1.08, pose: 'weary', acts: [[3, 'grief', 1.4]], alpha: [[0, 1], [6.8, .55]] }], cam: { keys: [[0, 960, 560, 1, 'io'], [7.4, 920, 560, 1.15, 'io']] } },

    { line: 'और कभी छत नहीं ढूँढते।', tone: 'drizzle', mood: 'reveal', energy: .55, tr: 'fade', dur: 3.6,
      cues: [{ at: 1.6, snd: 'chime', v: .8 }],
      layers: () => lane([[0, .3]], { tone: 'drizzle', mid: [FX.shelter({ x: 1500, y: 935, s: 1.1, d: .5, lit: [[0, .1], [1.6, 1]] })] }),
      cast: [{ c: CAST.pathik, x: 760, y: 1000, s: 1.1, pose: 'weary', acts: [[2.4, 'listen', .8]] }], cam: { keys: [[0, 760, 560, 1.2, 'io'], [3.6, 1300, 560, 1.05, 'io']] } },

    { line: 'बड़े झटके का इंतज़ार मत कीजिए।', tone: 'drizzle', mood: 'hope', energy: .5, tr: 'glow', dur: 3.4,
      layers: () => [...lane([[0, .3], [3, 0]], { tone: 'drizzle', mid: [FX.shelter({ x: 1500, y: 935, s: 1.1, d: .5 })] })],
      cast: [{ c: CAST.pathik, x: [[0, 800], [3.4, 1160]], y: 1000, s: 1.1, walk: 1, walkSpeed: 3.4, pose: 'calm', glow: { r: 420, color: '#ffe3a0', a: .2 } }], cam: { keys: [[0, 1000, 560, 1.1, 'io'], [3.4, 1250, 560, 1.18, 'io']] } },

    { line: 'आज ही अपनी ज़िंदगी के उस एक हिस्से को पहचानिए जो "ठीक-ठाक" तो है, लेकिन आपको आगे बढ़ने से रोक रहा है।', tone: 'dawn', mood: 'reveal', energy: .62, tr: 'fade',
      cues: [{ at: 4, snd: 'chime', v: .8 }, { at: 6, snd: 'gong', v: .7 }],
      layers: () => [FX.sky('dawn', { stars: 0, glow: { x: 960, y: 400, r: 1100, a: .5, color: '#fff0c0' } }), FX.clouds({ y: 220, d: .08, n: 6, col: ['#f2ead2', '#a8a898'], a: .6, speed: 5 }), FX.ground({ y: 900, c1: '#7a8a5a', c2: '#2a3a22', d: .45 }), FX.lifeWheel({ x: 1180, y: 560, r: 300, labels: ['नौकरी', 'सेहत', 'रिश्ते', 'पैसा', 'सीखना', 'शौक'], pick: 0, tag: 'ठीक-ठाक', t0: .6, spin: 4.4, tagAt: .2, world: true }), FX.motes({ n: 36, color: '#fff2c8', size: 2.6, d: .66 })],
      cast: [{ c: CAST.pathik, x: 520, y: 1000, s: 1.08, pose: 'chest', acts: [[5.4, 'point', 1.2]] }], cam: { keys: [[0, 960, 560, 1, 'io'], [10, 1000, 560, 1.1, 'io']] } },

    { line: 'अगर इस वीडियो ने आपको सोचने पर मजबूर किया, तो कमेंट में लिखकर ज़रूर बताइए कि आप आज से किस एक आदत या स्थिति को बदलने वाले हैं।', tone: 'clear', mood: 'triumph', energy: .75, tr: 'glow',
      cues: [{ at: .4, snd: 'bell', n: 5, v: .7 }, { at: 7, snd: 'chime', v: .8 }],
      layers: () => [...clearSky({}), FX.rainbow({ x: 960, y: 1000, r: 880, at: .6 }), FX.comment({ x: 1200, y: 400, text: 'आज से मैं पहला छोटा कदम उठाऊँगा', t0: 1.2, cps: 4.6 }), FX.hearts({ x: 1200, y: 760, n: 16, t0: 7, spread: 620, rise: 170 })],
      cast: [{ c: CAST.pathik, x: 520, y: 1010, s: 1.1, pose: 'chest', acts: [[5.2, 'explain', 1], [8, 'namaste', 1]], glow: { r: 420, color: '#ffe3a0', a: .25 } }], cam: { keys: [[0, 960, 560, 1, 'io'], [11, 1000, 560, 1.08, 'io']] } },

    { line: 'मिलते हैं अगले वीडियो में।', tone: 'clear', mood: 'calm', energy: .35, tr: 'fade', dur: 4.4,
      cues: [{ at: .3, snd: 'bell', n: 9, v: .8 }],
      layers: () => [...clearSky({ sx: 1500 }), FX.rainbow({ x: 960, y: 1000, r: 880, at: 0, a: .6 }), FX.shelter({ x: 1450, y: 935, s: 1.0, d: .5 }), FX.birds({ y: 200, n: 7, color: '#3a5a6a', d: .1 })],
      cast: [{ c: CAST.pathik, x: 960, y: 1010, s: 1.1, pose: 'namaste', glow: { r: 460, color: '#ffe3a0', a: .3 } }, { c: CAST.chaiwala, x: 1450, y: 990, s: .98, flip: true, pose: 'bless' }], cam: { keys: [[0, 1100, 620, 1.2, 'out'], [4.4, 1100, 560, 1.0, 'io']] } },
  ]
};
VIDEO3(STORY);
