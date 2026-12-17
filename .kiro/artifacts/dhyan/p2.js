
    /* ───────── 2. one table, one book, two worlds ───────── */
    { line: 'एक सीधा दृश्य सोचिए।', mood: 'calm', energy: .2, tr: 'dip', dur: 2.6,
      layers: () => [...tableRoom(), PT.desk(TABLE(true)), PT.hangLamp({ x: 960, y: 250 }), PT.dust({ n: 36, col: '#ffe0a0', a: .6, d: .8 }), PT.dim({ a: .55 })],
      cast: [], cam: { keys: [[0, 960, 640, 1.25, 'io'], [3.2, 960, 560, 1.0, 'io']] } },

    { line: 'एक ही मेज़ पर, एक ही किताब खोलकर दो लोग बैठे हैं।', mood: 'wonder', energy: .3, tr: 'fade',
      layers: () => [...tableRoom(), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.chair({ x: 1450, y: FY, s: 1.25, flip: true }), PT.desk(TABLE(true)), PT.hangLamp({ x: 960, y: 250 }), PT.dust({ n: 36, col: '#ffe0a0', a: .6, d: .8 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 470, pose: 'pSitWork', opt: { lit: WARM, amb: '#2a1a1c' } }), kabir({ x: 1450, flip: true, pose: 'pSitWork', opt: { lit: WARM, amb: '#2a1a1c' } })],
      cam: { keys: [[0, 960, 520, 1.0, 'io'], [5, 960, 540, 1.16, 'io']] } },

    { line: 'एक उसे गहराई से समझ रहा है,', mood: 'wonder', energy: .35, tr: 'fade',
      layers: () => [...tableRoom(), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.desk(TABLE(true)), PT.hangLamp({ x: 960, y: 250 }), PT.absorb({ from: [930, 540], to: [575, 330], n: 26, d: .8 }), PT.dust({ n: 36, col: '#ffe0a0', a: .6, d: .8 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 470, pose: 'pSitWork', acts: [[1, 'pSitWrite', 1.4]], opt: { lit: WARM, amb: '#2a1a1c' } })],
      cam: { keys: [[0, 700, 470, 1.5, 'io'], [4.4, 640, 430, 1.9, 'io']] } },

    { line: 'और दूसरा कल रात की किसी बहस में खोया है।', mood: 'dread', energy: .5, tr: 'fade',
      layers: () => [...tableRoom({ cold: 1 }), PT.chair({ x: 1450, y: FY, s: 1.25, flip: true }), PT.desk(TABLE(true)), PT.hangLamp({ x: 960, y: 250, a: .3 }), PT.thoughtStorm({ x: 1250, y: 150, s: 1.1, fade: [.5, 1.5] }), PT.light({ x: 1330, y: 360, r: 520, col: '#4a6aff', a: .2, flicker: true, d: .9 }), PT.dim({ a: .62 })],
      cast: [kabir({ x: 1450, flip: true, pose: 'pSitWork', acts: [[.6, 'pSitLost', 1.2]], opt: { lit: { x: 1, y: -.3, col: '#8aa0ff', k: .6 }, amb: '#141a3a' } })],
      cam: { keys: [[0, 1350, 400, 1.45, 'io'], [5, 1290, 330, 1.2, 'io']] } },

    { line: 'जगह वही, समय वही—पर दोनों की दुनिया बिल्कुल अलग।', mood: 'reveal', energy: .55, tr: 'fade',
      layers: () => [...tableRoom(), PT.clipX(PT.storm({ x0: 960, x1: 1920, d: .06 }), 960, 1920), { d: .07, draw(g, t) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(930, 0, 990, 0); gr.addColorStop(0, 'rgba(255,220,150,0)'); gr.addColorStop(.5, `rgba(255,226,170,${.5 + .15 * Math.sin(t * 2)})`); gr.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gr; g.fillRect(930, 0, 60, 1080); g.restore(); } }, PT.chair({ x: 470, y: FY, s: 1.25 }), PT.chair({ x: 1450, y: FY, s: 1.25, flip: true }), PT.desk(TABLE(true)), PT.hangLamp({ x: 960, y: 250, a: .35 }), PT.dust({ n: 30, col: '#ffe0a0', a: .6, d: .8 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 470, pose: 'pSitWrite', opt: { lit: WARM, amb: '#2a1a1c' } }), kabir({ x: 1450, flip: true, pose: 'pSitLost', opt: { lit: { x: 1, y: -.3, col: '#8aa0ff', k: .6 }, amb: '#141a3a' } })],
      cam: { keys: [[0, 960, 560, 1.25, 'io'], [6, 960, 520, 1.0, 'io']] } },

    /* ───────── 3. the film: attention makes it real ───────── */
    { line: 'जैसे दो घंटे की फिल्म देखते वक्त वह हमें असली लगती है,', mood: 'wonder', energy: .4, tr: 'fade',
      layers: () => [PT.cinema(), PT.projBeam(), PT.heads({ rows: 2, y: 930 }), PT.dust({ n: 30, col: '#fff0c8', a: .5, d: .8, vy: -4 }), PT.dim({ a: .55, y: 400 })],
      cast: [], cam: { keys: [[0, 960, 640, 1.0, 'io'], [6.2, 960, 420, 1.55, 'io']] } },

    { line: 'क्योंकि पूरा ध्यान वहीं अटका होता है।', mood: 'wonder', energy: .45, tr: 'fade',
      layers: () => [PT.cinema(), PT.projBeam(), PT.light({ x: 1100, y: 480, r: 900, col: '#ffe0b0', a: .28, flicker: true, d: .9 }), PT.heads({ rows: 1, y: 1160, seed: 8 }), PT.dim({ a: .6, x: 1000, y: 480 })],
      cast: [ira({ x: 640, y: 1250, s: 1.35, pose: 'pSitLook', acts: [[1.5, 'pLook', 1.2]], opt: { lit: { x: 1, y: -.2, col: '#ffe4b0', k: .95 }, amb: '#1a1428', shadow: false } })],
      cam: { keys: [[0, 740, 520, 1.5, 'io'], [4, 780, 440, 2.1, 'io']] } },
