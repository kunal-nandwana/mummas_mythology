
    /* ───────── HABIT 1: empty the mind onto paper ───────── */
    { line: 'पहली: दिमाग का कचरा कागज़ पर उतारिए।', mood: 'scheme', energy: .45, tr: 'dip',
      layers: () => [...deskScene({ k: 'h1', items: [{ k: 'notebook', x: 110 }, { k: 'lamp', x: 420 }, { k: 'mug', x: 640 }] }), PT.tangle({ x: 830, y: 190, r: 170, drain: { t0: 2.4, dur: 3.2, to: [1017, 545] }, d: .85 }), PT.dust({ n: 24, col: '#ffd890', a: .5, d: .8 }), PT.numeral({ n: NUMD(1), at: .5, out: [4.8, 5.6] }), PT.dim({ a: .6 })],
      cast: [ira({ x: SITX, pose: 'pSitWork', acts: [[1.6, 'pSitWrite', 1.0]], opt: { lit: WARM, amb: '#141a3a' } })],
      cam: { keys: [[0, 900, 420, 1.3, 'io'], [6.2, 1000, 480, 1.1, 'io']] } },

    { line: 'एक नोटबुक में हर वो अधूरा काम और आइडिया लिख दीजिए जो आपके दिमाग में घूम रहा है।', mood: 'calm', energy: .35, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#1a120e'], [1, '#2e2018']]); PT.glow(g, 1500, 200, 900, '#ffb870', .35); } }, PT.notebook({ lines: L1.map((text, i) => ({ text, at: .6 + i * 1.05, dur: .95 })), x: 960, y: 560, rot: -.025 }), PT.dust({ n: 26, col: '#ffd890', a: .5, d: .8 }), PT.dim({ a: .6 })],
      cast: [], cam: { keys: [[0, 900, 480, 1.25, 'io'], [9.6, 1010, 600, 1.1, 'io']] } },

    { line: 'फिर खुद से पूछिए—अगर अगले छह महीने में सिर्फ़ एक ही चीज़ पूरी करनी हो, तो वो क्या होगी?', mood: 'reveal', energy: .55, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#1a120e'], [1, '#2e2018']]); PT.glow(g, 1500, 200, 900, '#ffb870', .35); } }, PT.notebook({ lines: L1.map((text, i) => ({ text, at: -9, dur: .1 })), dimAt: 3.0, keep: 3, circleAt: 4.4, pen: false, x: 960, y: 560, rot: -.025 }), PT.dust({ n: 26, col: '#ffd890', a: .5, d: .8 }), PT.dim({ a: .6 })],
      cast: [], cam: { keys: [[0, 960, 560, 1.05, 'io'], [5.8, 900, 470, 1.55, 'io'], [8.4, 900, 470, 1.6, 'io']] } },

    { line: 'और हर रात सोने से पहले', mood: 'calm', energy: .3, tr: 'fade',
      layers: () => [...deskScene({ k: 'h1n', items: [{ k: 'notebook', x: 110 }, { k: 'lamp', x: 420 }] }), PT.light({ x: 1330, y: 360, r: 520, col: '#ffcf90', a: .3, d: .9, flicker: true }), PT.dust({ n: 24, col: '#ffd890', a: .5, d: .8 }), PT.dim({ a: .62 })],
      cast: [ira({ x: SITX, pose: 'pSitWrite', opt: { lit: WARM, amb: '#141a3a' } })],
      cam: { keys: [[0, 1100, 500, 1.15, 'io'], [3.2, 960, 540, 1.05, 'io']] } },

    { line: 'कल के सिर्फ़ तीन ज़रूरी काम लिख लीजिए।', mood: 'hope', energy: .4, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#1a120e'], [1, '#2e2018']]); PT.glow(g, 1500, 200, 900, '#ffb870', .35); } }, PT.notebook({ lines: ['१   प्रोजेक्ट का पहला ड्राफ़्ट', '२   एक घंटा पढ़ाई', '३   शाम की सैर'].map((text, i) => ({ text, at: .5 + i * 1.3, dur: 1.1, size: 56, y: -140 + i * 120 })), x: 960, y: 560, rot: -.02 }), PT.dust({ n: 26, col: '#ffd890', a: .5, d: .8 }), PT.dim({ a: .6 })],
      cast: [], cam: { keys: [[0, 980, 520, 1.2, 'io'], [4.6, 940, 560, 1.1, 'io']] } },

    { line: 'वरना सुबह उठते ही हर नोटिफिकेशन और फालतू मैसेज आपको ज़रूरी लगने लगेगा।', mood: 'swarm', energy: .6, buzz: .5, tr: 'flash', trDur: .4,
      layers: () => [...nightRoom({ k: 'mor', sky: ['#6a7ab0', '#ffd0a0'], moon: false, frame: '#3a2a22', wall: ['#2a2a48', '#4a3a48'] }), PT.desk({ x: 880, y: FY, w: 760, s: 1.25, items: [{ k: 'phone', x: 250, buzz: 1 }, { k: 'mug', x: 560 }] }), PT.chair({ x: SITX, y: FY, s: 1.25 }), PT.cards({ n: 34, seed: 9, area: [300, 60, 1800, 700], t0: 1, spread: 5, d: .8, a: .85, rise: -14 }), PT.dim({ a: .5 })],
      cast: [ira({ x: SITX, pose: 'pSitBack', acts: [[2.2, 'pSitPhone', 1.0]], opt: { lit: { x: 1, y: -.2, col: '#bfe0ff', k: .7 }, amb: '#2a2a48' } })],
      cam: { keys: [[0, 1000, 520, 1.1, 'io'], [7.4, 1100, 450, 1.3, 'io']] } },

    /* ───────── HABIT 2: change the room, not your willpower ───────── */
    { line: 'दूसरी: इच्छाशक्ति से मत लड़िए,', mood: 'war', energy: .6, tr: 'fade',
      layers: () => [...voidNight({ gx: 1500, gy: 560, gc: '#4a7ab0' }), PT.streaks({ n: 40, col: '#9fd8ff', dir: -1, d: .7 }), PT.cards({ n: 46, seed: 3, area: [1700, 100, 2400, 900], t0: 0, spread: .5, wind: -620, d: .8, a: .85 }), PT.numeral({ n: NUMD(2), at: .4, out: [3.6, 4.4] }), PT.dim({ a: .55 })],
      cast: [ira({ x: 760, y: 1000, s: 1.15, pose: 'pReach', walk: 1, walkSpeed: 8, opt: { lit: COLD, amb: '#101a3a' } })],
      cam: { keys: [[0, 900, 560, 1.1, 'io'], [4.6, 880, 560, 1.2, 'io']], shake: 2 } },

    { line: 'माहौल बदलिए।', mood: 'hope', energy: .4, tr: 'glow', dur: 2.6, paint: { warm: [[0, 0], [2.6, .7]] },
      layers: () => [...voidNight({ gx: 1300, gy: 600, gc: '#ffb070', rim: '#ffcf90' }), PT.cards({ n: 46, seed: 3, area: [1700, 100, 2400, 900], t0: -2, spread: .5, wind: -620, d: .8, a: .85, fadeOut: [.1, 1.2] }), PT.light({ x: 1300, y: 640, r: 900, col: '#ffb870', a: [[0, 0], [2.4, .5]], d: .5 }), PT.dust({ n: 30, col: '#ffe0a0', a: .6, d: .8 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 760, y: 1000, s: 1.15, pose: 'pReach', acts: [[.3, 'pRelief', 1.2]], opt: { lit: DAWN, amb: '#101a3a' } })],
      cam: { keys: [[0, 880, 560, 1.2, 'io'], [3, 960, 560, 1.0, 'io']] } },

    { line: 'काम के वक्त इंटरनेट बंद रखिए, या कम से कम सारी नोटिफिकेशंस म्यूट कर दीजिए।', mood: 'scheme', energy: .4, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#060810'], [1, '#12183a']]); } }, PT.muteIcons({ x0: 600, x1: 1320, t0: .8 }), PT.dust({ n: 30, col: '#9fd8ff', a: .4, d: .8 }), PT.dim({ a: .55 })],
      cast: [], cam: { keys: [[0, 960, 540, 1.0, 'io'], [8.4, 960, 540, 1.1, 'io']] } },

    { line: 'जिन ऐप्स पर हाथ अपने आप जाता है, उन्हें छिपा दीजिए।', mood: 'scheme', energy: .45, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#06080f'], [1, '#101830']]); } }, PT.appGrid({ dust: 0, dead: false, hide: [1.6, 4.4], hideSet: [0, 1, 2, 4, 5, 6, 9, 10, 13], s: 1.15, rot: .04 }), PT.dim({ a: .6 })],
      cast: [], cam: { keys: [[0, 960, 540, 1.2, 'io'], [6, 960, 600, 1.05, 'io']] } },

    { line: 'और काम के लिए एक ही साफ जगह चुनिए—', mood: 'hope', energy: .4, tr: 'fade', paint: { warm: .25 },
      layers: () => [...dayNook(), PT.desk({ x: 880, y: FY, w: 760, s: 1.25, items: [{ k: 'notebook', x: 120 }, { k: 'plant', x: 640 }] }), PT.chair({ x: SITX, y: FY, s: 1.25 }), PT.dust({ n: 40, col: '#fff0c0', a: .7, d: .8, vy: -5 }), PT.dim({ a: .35 })],
      cast: [ira({ x: [[0, 120], [2.8, SITX], [8, SITX]], walk: [[0, 1], [2.5, 1], [3, 0]], pose: 'pStand', acts: [[2.7, 'pSitWork', 1.3]], opt: { lit: DAWN, amb: '#6a5a50' } })],
      cam: { keys: [[0, 700, 560, 1.05, 'io'], [5, 940, 520, 1.15, 'io']] } },

    { line: 'उस कुर्सी पर कभी स्क्रॉल मत कीजिए।', mood: 'calm', energy: .35, tr: 'fade', paint: { warm: .25 },
      layers: () => [...dayNook({ k: 'b' }), PT.desk({ x: 880, y: FY, w: 760, s: 1.25, items: [{ k: 'notebook', x: 120 }, { k: 'plant', x: 640 }] }), PT.chair({ x: SITX, y: FY, s: 1.25 }), PT.light({ x: 760, y: 600, r: 520, col: '#ffe8a8', a: .28, d: .9 }), PT.dust({ n: 40, col: '#fff0c0', a: .7, d: .8, vy: -5 }), PT.dim({ a: .35 })],
      cast: [ira({ x: SITX, pose: 'pSitWork', acts: [[1, 'pSitWrite', 1.2]], opt: { lit: DAWN, amb: '#6a5a50' } })],
      cam: { keys: [[0, 800, 480, 1.5, 'io'], [3.6, 900, 520, 1.1, 'io']] } },

    { line: 'धीरे-धीरे दिमाग उस जगह को सीधे फोकस से जोड़ लेगा।', mood: 'triumph', energy: .6, tr: 'fade', paint: { warm: [[0, .1], [6, .5]] },
      layers: () => [...dayNook({ k: 'c' }), PT.alpha(PT.shaft('nshB', { x0: 1180, y0: 140, w0: 400, x1: 1000, y1: 1000, w1: 700, col: '#ffe08a', a: .4, d: .36 }), [[0, 0], [2, 1], [5, 1], [6.4, 0]]), PT.desk({ x: 880, y: FY, w: 760, s: 1.25, items: [{ k: 'notebook', x: 120 }, { k: 'plant', x: 640 }, { k: 'mug', x: 420 }] }), PT.chair({ x: SITX, y: FY, s: 1.25 }), PT.threads({ from: [SITX + 110, 360], to: [1040, 540, 260, 30], n: 7, t0: 1, dur: 2.4, col: '#ffd070', d: .78 }), PT.dust({ n: 50, col: '#fff0c0', a: .8, d: .8, vy: -5 }), PT.dim({ a: .35 })],
      cast: [ira({ x: SITX, pose: 'pSitWrite', opt: { lit: DAWN, amb: '#6a5a50' } })],
      cam: { keys: [[0, 900, 520, 1.05, 'io'], [7, 1000, 480, 1.25, 'io']] } },
