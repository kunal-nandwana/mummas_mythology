
    /* ───────── outro: moderation, the thesis, the ask ───────── */
    { line: 'मैं यह नहीं कह रहा कि सोशल मीडिया छोड़ दो या मज़ा करना बंद कर दो।', mood: 'calm', energy: .35, tr: 'fade',
      layers: () => [...tableRoom(), PT.chair({ x: 470, y: FY, s: 1.25 }), PT.chair({ x: 1450, y: FY, s: 1.25, flip: true }), PT.desk(TABLE(true)), PT.hangLamp({ x: 960, y: 250, a: .4 }), PT.dust({ n: 30, col: '#ffe0a0', a: .55, d: .8 }), PT.dim({ a: .4 })],
      cast: [ira({ x: 470, pose: 'pStandPhone', acts: [[1.6, 'pLook', 1.4]], opt: { item: 'phone', lit: WARM, amb: '#2a1a1c' } }), kabir({ x: 1450, flip: true, pose: 'pStand', acts: [[1.2, 'pRelief', 1.6]], opt: { lit: WARM, amb: '#2a1a1c' } })],
      cam: { keys: [[0, 960, 520, 1.1, 'io'], [5, 960, 540, 1.0, 'io']] } },

    { line: 'दोस्तों से बात कीजिए, रील्स भी देखिए—बस उनके लिए दिन का एक वक्त तय कीजिए,', mood: 'hope', energy: .4, tr: 'fade',
      layers: () => [...dayNook({ k: 'frn' }), PT.chair({ x: 760, y: FY, s: 1.2 }), PT.chair({ x: 1180, y: FY, s: 1.2, flip: true }), PT.dust({ n: 36, col: '#fff0c0', a: .6, d: .8, vy: -4 }), PT.dim({ a: .35 })],
      cast: [ira({ x: 760, s: 1.2, pose: 'pStandPhone', acts: [[1.6, 'pRelief', 1.8]], opt: { item: 'phone', lit: DAWN, amb: '#6a5a50' } }), kabir({ x: 1180, flip: true, s: 1.2, pose: 'pStand', acts: [[1, 'pPoint', 1.2], [2.4, 'pRelief', 1.6]], opt: { lit: DAWN, amb: '#6a5a50' } })],
      cam: { keys: [[0, 960, 540, 1.1, 'io'], [5.6, 960, 540, 1.0, 'io']] } },

    { line: 'ताकि वो आपकी ज़िंदगी पर राज न करें।', mood: 'reveal', energy: .45, tr: 'fade',
      layers: () => [...voidNight({ gx: 960, gy: 500, gc: '#6a5a3a' }), PT.lantern({ x: 960, y: 500, s: 1.0, flame: 1, d: .7, glow: 1.5 }), PT.ripple({ x: 1130, y: 500, t0: .6, n: 2, r: 160, sq: .5, d: .4, col: '#8a6a3a' }), PT.dust({ n: 30, col: '#ffe8b0', a: .55, d: .8 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 660, y: 1020, s: 1.1, pose: 'pStand', acts: [[1, 'pCross', 1.6]], opt: { lit: { x: 1, y: -.2, col: '#ffd28a', k: .85 }, amb: '#101a3a' } })],
      cam: { keys: [[0, 900, 520, 1.1, 'io'], [4.6, 960, 500, 1.0, 'io']] } },

    { line: 'आज की इस भटकी हुई दुनिया में सबसे आगे वही नहीं निकल रहा जो ज़्यादा मेहनत कर रहा है—', mood: 'scheme', energy: .5, tr: 'fade',
      layers: () => [...voidNight({ gx: 1000, gy: 560, gc: '#5a5a3a' }), PT.flameSwarm({ x: 960, y: 560, t0: 0, n: 50, s: .8, d: .7, fadeEnd: 10 }), PT.dim({ a: .5 })],
      cast: [], cam: { keys: [[0, 900, 480, 1.3, 'io'], [5.6, 1000, 480, 1.3, 'io']] } },

    { line: 'बल्कि वही जो एक चीज़ पर टिक पा रहा है।', mood: 'triumph', energy: .55, tr: 'glow', paint: { sat: [[0, .9], [5, 1.22]], warm: [[0, .1], [5, .5]] },
      layers: () => [...voidNight({ gx: 960, gy: 500, gc: '#8a6a3a' }), PT.lantern({ x: 960, y: 500, s: 1.3, flame: 1, d: .7, glow: 2.0 }), PT.dust({ n: 36, col: '#ffe8b0', a: .7, d: .8, vy: -4 }), PT.dim({ a: [[0, .5], [5, .3]] })],
      cast: [], cam: { keys: [[0, 960, 540, 1.3, 'io'], [5.4, 960, 500, 1.05, 'io']] } },

    { line: 'कमेंट में सिर्फ़ इतना लिखिए—कल से आप किस एक भटकाव को काम के वक्त दूर रखेंगे?', mood: 'hope', energy: .5, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#1a120e'], [1, '#2e2018']]); PT.glow(g, 960, 540, 900, '#ffb870', .3); } },
        PT.ink({ text: 'कमेंट में लिखिए:', x: 960, y: 420, size: 72, at: .3, dur: 1.4, col: '#ffe49a', glow: 22, glowCol: '#ff9a30', d: .9 }),
        PT.ink({ text: 'कल से कौन सा भटकाव दूर रखेंगे?', x: 960, y: 560, size: 84, at: 1.8, dur: 1.8, col: '#fff0c8', glow: 28, glowCol: '#ffb060', d: .9 }),
        PT.dust({ n: 30, col: '#ffd890', a: .5, d: .8 })],
      cast: [], cam: { keys: [[0, 960, 540, 1.05, 'io'], [6.4, 960, 540, 1.0, 'io']] } },

    { line: 'मिलते हैं अगले वीडियो में।', mood: 'calm', energy: .3, tr: 'fade', dur: 3.4,
      layers: () => [...voidNight({ gx: 960, gy: 500, gc: '#8a6a3a' }), PT.lantern({ x: 960, y: 500, s: 1.1, flame: 1, d: .7, glow: 1.6 }), PT.dust({ n: 26, col: '#ffe8b0', a: .55, d: .8 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 700, y: 1020, s: 1.1, pose: 'pStand', acts: [[.6, 'pRelief', 2.2]], opt: { lit: { x: 1, y: -.2, col: '#ffd28a', k: .85 }, amb: '#101a3a' } })],
      cam: { keys: [[0, 960, 520, 1.1, 'io'], [3.4, 960, 500, 1.0, 'io']] } },
