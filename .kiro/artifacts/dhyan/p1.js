const STORY = {
  title: 'ध्यान वापस लीजिए', ending: 3.4, fadeIn: 1.6, capCurrent: true, handheld: 1, music: false, lang: 'hi',
  paint: { radius: 2, tex: .55, mix: .93, sat: 1.05, contrast: 1.05, seed: 17 },
  shots: [
    /* ───────── 1. the glow of a phone in a dark room ───────── */
    { line: 'पिछले पाँच मिनट में क्या आपने कुछ नया देखे बिना एक भी काम पूरा किया है?', mood: 'calm', energy: .2, tr: 'cut',
      layers: () => [...nightRoom(), PT.desk({ x: 880, y: FY, w: 760, s: 1.25, items: [{ k: 'lamp', x: 560, on: 0 }, { k: 'mug', x: 120 }] }), PT.chair({ x: 660, y: FY, s: 1.25 }), PT.light({ x: 740, y: 400, r: 560, col: '#8fd0ff', a: .32, flicker: true, d: .9 }), PT.dust({ n: 26, col: '#9fd8ff', a: .55 }), PT.dim({ a: .6 })],
      cast: [ira({ x: 700, pose: 'pSitPhone', talk: false, opt: { item: 'phone', lit: COLD, amb: '#10163a', shadow: false } })],
      cam: { keys: [[0, 760, 420, 2.7, 'io'], [8.6, 960, 560, 1.06, 'io']] } },

    { line: 'सच बताना—शायद ये वीडियो सुनते हुए भी आपकी उंगली कमेंट्स खोलने के लिए मचल रही होगी।', mood: 'wonder', energy: .3, tr: 'dip',
      layers: () => [PT.vgrad ? { d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#06080f'], [1, '#121a30']]); } } : null, PT.thumbPhone({ thumb: [[0, 0], [3.8, .78], [6.2, .93], [8, .88]] }), PT.dust({ n: 30, col: '#9fd8ff', a: .5 }), PT.dim({ a: .55 })].filter(Boolean),
      cast: [], cam: { keys: [[0, 1100, 620, 1.0, 'io'], [8, 1340, 760, 1.5, 'io']] } },

    { line: 'और यही असली दिक्कत है।', mood: 'dread', energy: .4, tr: 'fade', dur: 2.8,
      layers: () => [...nightRoom({ k: 'b' }), PT.light({ x: 760, y: 470, r: 420, col: '#8fd0ff', a: .2, d: .9 }), PT.dim({ a: .75 })],
      cast: [ira({ x: 880, y: 1250, pose: 'pStand', acts: [[0, 'pBlank', 1.2]], opt: { lit: COLD, amb: '#10163a', shadow: false }, s: 1.5 })], cam: { keys: [[0, 900, 330, 1.5, 'io'], [3, 930, 270, 2.0, 'io']] } },

    { line: 'आपके पास वक्त है, दिमाग है, और सपने भी बड़े हैं।', mood: 'hope', energy: .35, tr: 'fade',
      layers: () => [PT.sky('sk1', [[0, '#080c24'], [.55, '#1e2a5a'], [1, '#6a4a6a']], { glows: [[1300, 780, 900, '#ff9a5a', .35, .5]] }), PT.stars('st1', { seed: 3, h: 700 }), PT.skyline('sl1', { y: 860, h: 300, col: '#0a0e22', seed: 4, glow: '#ffa060', d: .12 }), PT.ground('gr1', 880, '#10142a', '#06081a', { d: .45, rim: '#ffb070', rimA: .25 }), PT.absorb({ from: [860, 600], to: [1500, 120], n: 50, d: .8 }), PT.dust({ n: 40, col: '#ffe0a0', a: .6, vy: -26, d: .8 })],
      cast: [ira({ x: 860, y: 930, pose: 'pLookUp', opt: { lit: RIM, amb: '#1a2048', shadow: true }, s: 1.15 })],
      cam: { keys: [[0, 900, 600, 1.1, 'io'], [6.5, 1080, 400, 1.25, 'io']] } },

    { line: 'फिर भी पिछले कई महीनों से ज़िंदगी लगभग वहीं खड़ी है—', mood: 'despair', energy: .4, tr: 'fade',
      layers: () => [PT.sky('sk1', [[0, '#080c24'], [.55, '#1e2a5a'], [1, '#6a4a6a']], { glows: [[1300, 780, 900, '#ff9a5a', .35, .5]] }), PT.stars('st1', { seed: 3, h: 700 }), PT.moon({ x: [[0, 300], [6, 1500]], y: [[0, 520], [3, 200], [6, 460]], phase: [[0, 0], [6.2, 4.2, 'lin']], r: 68 }), PT.skyline('sl1', { y: 860, h: 300, col: '#0a0e22', seed: 4, glow: '#ffa060', d: .12 }), PT.ground('gr1', 880, '#10142a', '#06081a', { d: .45, rim: '#ffb070', rimA: .25 }), PT.dim({ a: .45 })],
      cast: [ira({ x: 900, y: 930, pose: 'pBlank', opt: { lit: RIM, amb: '#1a2048' }, s: 1.15 })],
      cam: { keys: [[0, 900, 560, 1.0], [6.2, 900, 560, 1.12]] } },

    { line: 'क्योंकि आपका ध्यान अब आपका नहीं रहा।', mood: 'dread', energy: .5, tr: 'fade',
      layers: () => [PT.sky('sk1', [[0, '#080c24'], [.55, '#1e2a5a'], [1, '#6a4a6a']], { glows: [[1300, 780, 900, '#ff9a5a', .35, .5]] }), PT.stars('st1', { seed: 3, h: 700 }), PT.skyline('sl1', { y: 860, h: 300, col: '#0a0e22', seed: 4, glow: '#ffa060', d: .12 }), PT.ground('gr1', 880, '#10142a', '#06081a', { d: .45, rim: '#ffb070', rimA: .25 }), PT.cards({ n: 14, seed: 4, area: [300, 60, 1700, 380], t0: .4, rise: -26, d: .8, spread: 2.4, a: .8 }), PT.threads({ from: [905, 500], to: [980, 220, 1300, 320], n: 12, t0: .3, dur: 2.2, d: .78 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 900, y: 930, pose: 'pLookUp', acts: [[2.4, 'pTired', 1.6]], opt: { lit: RIM, amb: '#1a2048' }, s: 1.15 })],
      cam: { keys: [[0, 900, 480, 1.25, 'io'], [5, 940, 360, 1.05, 'io']] } },
