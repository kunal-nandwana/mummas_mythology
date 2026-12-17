
    /* ───────── HABIT 3: finish what you start ───────── */
    { line: 'तीसरी: शुरू किया काम खत्म करने की आदत डालिए।', mood: 'scheme', energy: .45, tr: 'dip',
      layers: () => [...studio(), ...EAS([.42, .3, .55]), PT.dust({ n: 40, col: '#ffd890', a: .6, d: .8, vy: -3 }), PT.numeral({ n: NUMD(3), at: .5, out: [4.8, 5.6] }), PT.dim({ a: .55 })],
      cast: [ira({ x: 1620, flip: true, y: 990, s: 1.15, pose: 'pStand', acts: [[1.4, 'pBlank', 1.2]], opt: { lit: { x: 1, y: -.3, col: '#ffd890', k: .7 }, amb: '#2a1a1c' } })],
      cam: { keys: [[0, 1500, 520, 1.1, 'io'], [6, 700, 560, 1.0, 'io']] } },

    { line: 'हर बार बीच में रुककर नई चीज़ पर कूदने से आप दिमाग को छोड़ने की ट्रेनिंग देते हैं।', mood: 'dread', energy: .5, tr: 'fade',
      layers: () => [...studio({ k: 'b' }), PT.easel({ x: 330, y: 960, s: .95, prog: [[0, .42], [1.6, .5]], kind: 0, d: .55 }), PT.easel({ x: 720, y: 960, s: .95, prog: [[0, .3], [3.4, .3], [4.4, .38]], kind: 1, d: .55 }), PT.easel({ x: 1110, y: 960, s: .95, prog: [[0, .55], [6, .55], [7, .6]], kind: 2, d: .55 }), PT.dust({ n: 40, col: '#ffd890', a: .6, d: .8, vy: -3 }), PT.dim({ a: .55 })],
      cast: [ira({ y: 990, s: 1.15, x: [[0, 560], [1.8, 560], [2.8, 960], [4.6, 960], [5.6, 1340]], walk: [[0, 0], [1.9, 0], [2.0, 1], [2.7, 1], [2.8, 0], [4.6, 0], [4.7, 1], [5.5, 1], [5.6, 0]], pose: 'pReach', acts: [[2.8, 'pStand', .4], [3.2, 'pReach', .5], [5.6, 'pBlank', .6]], opt: { lit: { x: 1, y: -.3, col: '#ffd890', k: .7 }, amb: '#2a1a1c' } })],
      cam: { keys: [[0, 560, 560, 1.15, 'io'], [3, 900, 560, 1.1, 'io'], [6, 1200, 560, 1.15, 'io'], [8.4, 1100, 560, 1.05, 'io']] } },

    { line: 'अब उल्टा कीजिए।', mood: 'hope', energy: .5, tr: 'glow', dur: 2.6, paint: { warm: [[0, 0], [2.6, .6]] },
      layers: () => [...studio({ k: 'c' }), PT.easel({ x: 330, y: 960, s: .95, prog: [[0, .5], [2.4, .86]], kind: 0, d: .55 }), PT.easel({ x: 720, y: 960, s: .95, prog: .38, kind: 1, d: .55 }), PT.dust({ n: 40, col: '#ffd890', a: .7, d: .8, vy: -3 }), PT.dim({ a: .5 })],
      cast: [ira({ y: 990, s: 1.15, x: [[0, 640], [1, 560]], pose: 'pStand', walk: [[0, 1], [.9, 1], [1, 0]], acts: [[1, 'pReach', .6]], opt: { lit: { x: 1, y: -.3, col: '#ffe0a0', k: .9 }, amb: '#2a1a1c' } })],
      cam: { keys: [[0, 700, 560, 1.0, 'io'], [3, 520, 520, 1.3, 'io']] } },

    { line: 'दिन में पैंतालीस मिनट का समय तय कीजिए—सिर्फ़ एक काम, और फोन दूसरे कमरे में।', mood: 'scheme', energy: .5, tr: 'fade',
      layers: () => [PT.clipX(PT.room('tw1', { wall: ['#3a2a28', '#5a463a'], floor: ['#4a3422', '#1a1008'], shelf: { x: 120, y: 330, w: 300 }, lamp: { x: 560, y: 340, r: 800, a: .5 }, seed: 14 }), -300, 944), PT.clipX(PT.room('tw2', { wall: ['#0c1022', '#1c2240'], floor: ['#1c1824', '#08060c'], win: { x: 1380, y: 130, w: 400, h: 380, sky: ['#0a1030', '#3a3a70'], moon: true }, seed: 6 }), 944, 2300), PT.wall({ x: 930, w: 56, top: 260 }),
        PT.easel({ x: 640, y: 960, s: .95, prog: [[0, .5], [8, .78]], kind: 0, d: .55 }), PT.hangLamp({ x: 520, y: 210, a: .4, r: 520 }),
        PT.desk({ x: 1280, y: FY, w: 300, s: 1.1, items: [{ k: 'phone', x: 150, buzz: 1 }] }), PT.ripple({ x: 1445, y: 580, t0: 1, n: 3, r: 240, sq: .5, d: .86 }), PT.timerArc({ x: 790, y: 215, r: 84, t0: 1.2, dur: 6.5, d: .9 }), PT.dust({ n: 30, col: '#ffd890', a: .5, d: .8 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 360, y: 990, s: 1.15, pose: 'pReach', acts: [[2, 'pPoint', .8], [3.4, 'pReach', .8]], opt: { lit: WARM, amb: '#2a1a1c' } })],
      cam: { keys: [[0, 520, 540, 1.2, 'io'], [4, 960, 520, 1.0, 'io'], [8.4, 1300, 540, 1.1, 'io']] } },

    { line: 'कॉल या मैसेज ब्रेक में देखिए।', mood: 'calm', energy: .35, tr: 'fade', dur: 3.0,
      layers: () => [PT.clipX(PT.room('tw1', { wall: ['#3a2a28', '#5a463a'], floor: ['#4a3422', '#1a1008'], shelf: { x: 120, y: 330, w: 300 }, lamp: { x: 560, y: 340, r: 800, a: .5 }, seed: 14 }), -300, 944), PT.clipX(PT.room('tw2', { wall: ['#0c1022', '#1c2240'], floor: ['#1c1824', '#08060c'], win: { x: 1380, y: 130, w: 400, h: 380, sky: ['#0a1030', '#3a3a70'], moon: true }, seed: 6 }), 944, 2300), PT.wall({ x: 930, w: 56, top: 260 }), PT.easel({ x: 640, y: 960, s: .95, prog: .8, kind: 0, d: .55 }), PT.desk({ x: 1280, y: FY, w: 300, s: 1.1, items: [{ k: 'phone', x: 150, buzz: 0 }] }), PT.dim({ a: .5 })],
      cast: [ira({ y: 990, s: 1.15, x: [[0, 560], [2.4, 1180]], walk: [[0, 1], [2.2, 1], [2.5, 0]], pose: 'pStand', acts: [[2.2, 'pStandPhone', .8]], opt: { lit: WARM, amb: '#2a1a1c' } })],
      cam: { keys: [[0, 620, 540, 1.1, 'io'], [3, 1150, 540, 1.15, 'io']] } },

    { line: 'बीच में कोई नया आइडिया आए, तो तुरंत उस पर मत भागिए—', mood: 'scheme', energy: .5, tr: 'fade',
      layers: () => [...deskScene({ k: 'h3', items: [{ k: 'notebook', x: 110 }, { k: 'candle', x: 380, noflame: true }] }), PT.flame({ x: 1355, y: 463, s: 1.0, glow: 1.3, d: .7 }), PT.brightIcon({ x: 1500, y: 220, kind: 'bolt', col: '#ffc83a', at: 1.0, s: .75 }), PT.moth({ path: [[0, 1600, 130], [1.2, 1500, 260], [2.4, 1560, 330], [3.6, 1470, 250], [4.6, 1520, 300], [5.6, 1480, 270]], s: .9, d: .85, flap: 8 }), PT.dim({ a: .55 })],
      cast: [ira({ x: SITX, pose: 'pSitWrite', acts: [[1.2, 'pSitLook', .8], [3.8, 'pSitWrite', 1.0]], opt: { lit: WARM, amb: '#141a3a' } })],
      cam: { keys: [[0, 1100, 500, 1.15, 'io'], [5.8, 1040, 480, 1.3, 'io']] } },

    { line: 'कागज़ पर लिखकर खुद से पूछिए: "ये सच में ज़रूरी है, या मेरा दिमाग बोरियत से भाग रहा है?"', mood: 'reveal', energy: .55, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#1a120e'], [1, '#2e2018']]); PT.glow(g, 1500, 200, 900, '#ffb870', .35); } }, PT.notebook({ lines: [{ text: 'नया आइडिया: एक और ऑनलाइन कोर्स', at: .5, dur: 1.6, y: -190 }, { text: 'ये सच में ज़रूरी है,', at: 3.2, dur: 1.4, y: -40, size: 58, col: '#7a2a1c' }, { text: 'या मेरा दिमाग बोरियत से भाग रहा है?', at: 4.8, dur: 2.4, y: 50, size: 58, col: '#7a2a1c' }], x: 960, y: 560, rot: -.02 }), PT.moth({ path: [[0, 1700, 100], [2.6, 1500, 330], [4, 1260, 380], [5, 1120, 300], [6, 1090, 318], [9, 1090, 318]], s: 1.0, d: .85, flap: [[0, 8]] ? 7 : 7 }), PT.dust({ n: 24, col: '#ffd890', a: .5, d: .8 }), PT.dim({ a: .6 })],
      cast: [], cam: { keys: [[0, 960, 540, 1.1, 'io'], [9, 960, 500, 1.35, 'io']] } },

    /* ───────── HABIT 4: learn to be bored ───────── */
    { line: 'चौथी: दिमाग को थोड़ा बोर होना सिखाइए।', mood: 'calm', energy: .25, tr: 'dip',
      layers: () => [PT.sky('dk4', [[0, '#2a2a5a'], [.55, '#d8785a'], [1, '#ffc080']], { glows: [[1100, 800, 900, '#ffd890', .55, .5]] }), PT.skyline('dsl4', { y: 850, h: 280, col: '#2a2038', seed: 12, lit: .1, glow: '#ffb070', d: .12 }), PT.ground('dgr4', 880, '#3a2c3a', '#140e18', { d: .45, rim: '#ffcf90', rimA: .35 }), PT.tangle({ x: 960, y: 380, r: 220, n: 14, calm: [1.5, 6.5], d: .8 }), PT.birds({ y: 200, n: 6, col: '#3a2a40' }), PT.numeral({ n: NUMD(4), at: .5, out: [4.8, 5.6] }), PT.dust({ n: 30, col: '#ffe0a0', a: .5, d: .8 }), PT.dim({ a: .45 })],
      cast: [ira({ x: 960, y: 960, s: 1.2, pose: 'pCross', acts: [[3, 'pCross', 1]], opt: { lit: { x: 1, y: -.2, col: '#ffd0a0', k: .9 }, amb: '#2a2048' } })],
      cam: { keys: [[0, 960, 640, 1.0, 'io'], [6.6, 960, 560, 1.28, 'io']] } },

    { line: 'आज लाइन में खड़े हों या खाना खा रहे हों—', mood: 'scheme', energy: .4, tr: 'fade',
      layers: () => [PT.sky('dk5', [[0, '#1c2250'], [.6, '#8a5a6a'], [1, '#e89a68']], { glows: [[300, 700, 800, '#ffb070', .4, .5]] }), PT.skyline('dsl5', { y: 850, h: 260, col: '#1a1630', seed: 3, lit: .2, glow: '#ff9a60', d: .12 }), PT.ground('dgr5', 900, '#2a2230', '#0e0a12', { d: .45 }), PT.light({ x: 1100, y: 560, r: 900, col: '#8fd0ff', a: .16, d: .9 }), PT.dim({ a: .5 })],
      cast: [1540, 1270, 1000, 740].map((x, i) => ({ c: CAST[i % 2 ? 'ira' : 'kabir'], x: [[0, x + 60], [1.4, x]], y: 1000, s: 1.05, pose: 'pStandPhone', sil: i % 2 ? { color: '#150f22', a: .93 } : undefined, flip: false, opt: { item: 'phone', lit: COLD, amb: '#1a1a3a', shadow: true } })).concat([ira({ x: [[0, 330], [1.4, 460]], y: 1000, s: 1.05, pose: 'pStand', acts: [[1.8, 'pLookUp', 1.2]], walk: [[0, 1], [1.3, 1], [1.5, 0]], opt: { lit: { x: 1, y: -.3, col: '#ffcf90', k: .6 }, amb: '#1a1a3a' } })]),
      cam: { keys: [[0, 700, 560, 1.1, 'io'], [5.2, 1200, 560, 1.05, 'io']] } },

    { line: 'दो मिनट की चुप्पी भी लोगों से बर्दाश्त नहीं होती।', mood: 'despair', energy: .4, tr: 'fade',
      layers: () => [...tableRoom({ cold: 1 }), PT.chair({ x: 600, y: FY, s: 1.25 }), PT.desk({ x: 700, y: FY, w: 560, s: 1.25, items: [{ k: 'plate', x: 120 }, { k: 'phoneStand', x: 380 }, { k: 'mug', x: 480 }] }), PT.hangLamp({ x: 960, y: 250, a: .25 }), PT.dust({ n: 24, col: '#9fd8ff', a: .4, d: .8 }), PT.dim({ a: .62 })],
      cast: [kabir({ x: 600, pose: 'pSitWork', acts: [[1.4, 'pSitPhone', 1]], opt: { lit: COLD, amb: '#141a3a' } })],
      cam: { keys: [[0, 900, 520, 1.1, 'io'], [5, 1000, 500, 1.4, 'io']] } },

    { line: 'अगर एक दिन फोन दूर रखने से भीतर बेचैनी होने लगे,', mood: 'dread', energy: .55, tr: 'fade',
      layers: () => [...deskScene({ k: 'h4', items: [{ k: 'notebook', x: 110 }, { k: 'mug', x: 380 }] }), PT.shelfPhone ? null : null, PT.ripple({ x: SITX + 90, y: 640, t0: .3, n: 3, r: 190, sq: .8, col: '#ff7a5a', per: 1.0, d: .86 }), PT.light({ x: 300, y: 330, r: 420, col: '#8fd0ff', a: .3, flicker: true, d: .9 }), PT.dim({ a: .7 })].filter(Boolean),
      cast: [ira({ x: SITX, pose: 'pSitWork', acts: [[.8, 'pSitLost', 1], [2.6, 'pSitSlump', 1.2], [4.0, 'pSitLost', .8]], opt: { lit: { x: -1, y: -.2, col: '#8fd0ff', k: .6 }, amb: '#141a3a' } })],
      cam: { keys: [[0, 900, 480, 1.4, 'io'], [5.4, 840, 460, 1.7, 'io']], shake: 1.5 } },

    { line: 'तो साफ है कि फोन आपके हाथ में नहीं, आप फोन के हाथ में हैं।', mood: 'reveal', energy: .7, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#04060e'], [1, '#0e1430']]); } }, PT.stars('pst', { seed: 15, h: 800, n: 120 }), PT.ground('pgr', 960, '#0c1228', '#04060e', { d: .45 }), PT.puppet({ hand: [960, 200], pts: [[955, 300], [900, 520], [1020, 520], [820, 780], [1100, 790], [930, 900], [1000, 900]], d: .7, fade: [0, .6] }), PT.dim({ a: .4 })],
      cast: [ira({ x: 960, y: 1060, s: 1.1, pose: 'pWatch', acts: [[1.5, 'pBlank', 1]], opt: { lit: COLD, amb: '#101a3a' } })],
      cam: { keys: [[0, 960, 420, 2.0, 'io'], [3.2, 960, 420, 2.0, 'io'], [7, 960, 520, 1.0, 'io']] } },

    { line: 'हफ्ते में या दो हफ्ते में एक दिन स्क्रीन से दूरी रखिए।', mood: 'hope', energy: .45, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#06080f'], [1, '#101830']]); } }, PT.dayGrid({ pick: [10], sunAt: 3.2 }), PT.dim({ a: .5 })],
      cast: [], cam: { keys: [[0, 960, 540, 1.0, 'io'], [3, 960, 540, 1.04, 'io'], [6.4, 1000, 640, 1.8, 'io']] } },

    { line: 'कोई अच्छी किताब पढ़िए,', mood: 'calm', energy: .25, tr: 'fade', paint: { warm: .2 },
      layers: () => [...dayNook({ k: 'r' }), PT.chair({ x: 1000, y: FY, s: 1.25 }), PT.alpha(PT.shaft('nshR', { x0: 1180, y0: 140, w0: 400, x1: 1000, y1: 1000, w1: 700, col: '#ffe08a', a: .4, d: .36 }), [[0, 1]]), PT.dust({ n: 50, col: '#fff0c0', a: .8, d: .8, vy: -4 }), PT.dim({ a: .35 })],
      cast: [ira({ x: 1000, pose: 'pSitBook', opt: { item: 'book', lit: DAWN, amb: '#6a5a50' } })],
      cam: { keys: [[0, 1100, 520, 1.3, 'io'], [3.6, 1060, 480, 1.1, 'io']] } },

    { line: 'बिना हेडफोन टहलिए।', mood: 'hope', energy: .4, tr: 'fade', paint: { warm: .3, sat: 1.12 },
      layers: () => [PT.sky('wk', [[0, '#7aa0d8'], [.6, '#f0d4a8'], [1, '#fff0c8']], { glows: [[1500, 560, 900, '#fff0c0', .6, .6]], clouds: { y: 100, h: 300, cols: ['#ffffff', '#f4e0c0'], n: 40, a: .22 } }), PT.hills({ y: 760, amp: 160, c1: '#7a9a8a', c2: '#3a5a4a', d: .12, seed: 4, speed: 8 }), PT.hills({ y: 860, amp: 120, c1: '#4a6a4a', c2: '#2a4a32', d: .26, seed: 9, speed: 22 }), PT.ground('wkg', 930, '#5a7a4a', '#1a3022', { d: .45, rim: '#fff0c0', rimA: .3 }), PT.posts({ y: 980, speed: 190, gap: 380, d: .62, col: '#1a2c1a' }), PT.birds({ y: 160, n: 7, col: '#2a3a4a' }), PT.dust({ n: 30, col: '#fff2c0', a: .8, d: .8, vx: -40, vy: -10 })],
      cast: [ira({ x: 840, y: 1000, s: 1.15, pose: 'pLook', walk: 1, walkSpeed: 5, opt: { lit: { x: 1, y: -.3, col: '#fff0c0', k: .8 }, amb: '#4a5a6a' } })],
      cam: { keys: [[0, 900, 600, 1.05, 'io'], [4.2, 1000, 600, 1.1, 'io']] } },

    { line: 'जब दिमाग लगातार शोर से बाहर आता है,', mood: 'wonder', energy: .35, tr: 'fade',
      layers: () => [...tableRoom({ k: 'j' }), PT.light({ x: 1300, y: 300, r: 900, col: '#ffe0a0', a: .25, d: .5 }), PT.desk({ x: 560, y: FY + 40, w: 880, s: 1.25, items: [] }), PT.jar({ x: 960, y: 500, t0: .8, dur: 5.6 }), PT.dust({ n: 30, col: '#ffe0a0', a: .5, d: .8 }), PT.dim({ a: .5 })],
      cast: [], cam: { keys: [[0, 960, 520, 1.0, 'io'], [5.6, 960, 500, 1.4, 'io']] } },

    { line: 'तो साधारण काम भी वापस दिलचस्प लगने लगता है।', mood: 'triumph', energy: .6, tr: 'glow', paint: { sat: [[0, .5], [5.5, 1.28]], warm: [[0, 0], [5.5, .55]] },
      layers: () => [...dayNook({ k: 'f' }), PT.light({ x: 1100, y: 360, r: 900, col: '#fff0b0', a: [[0, .1], [5.5, .5]], d: .6 }), PT.dust({ n: 60, col: '#fff4c8', a: .9, d: .8, vy: -6 }), PT.birds({ y: 200, n: 5, col: '#6a4a3a', d: .3 })],
      cast: [ira({ x: 960, pose: 'pStand', acts: [[1, 'pLook', 1.2]], opt: { item: 'cup', lit: DAWN, amb: '#6a5a50', phoneGlow: 0 } })],
      cam: { keys: [[0, 960, 540, 1.2, 'io'], [6.4, 1020, 480, 1.0, 'io']] } },
