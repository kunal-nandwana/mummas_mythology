
    /* the lantern beam: what the light touches becomes real */
    { line: 'जिस चीज़ पर आपका ध्यान जाता है, वही आपकी असलियत बन जाती है—', mood: 'reveal', energy: .55, tr: 'fade',
      layers: () => [...voidNight({ gx: 1300, gy: 560, gc: '#6a5a8a' }), PT.beam({ key: 'village', x: 770, y: 500, ang: [[0, -16], [2.6, -3], [5.6, 7], [8.4, -2]], spread: 15, len: 1350, grow: [.2, 1.6], d: .3 }), PT.lantern({ x: 770, y: 500, s: .9, flame: 1, d: .7, glow: 1.6 }), PT.dust({ n: 36, col: '#ffe8b0', a: .6, d: .8 }), PT.dim({ a: .55 })],
      cast: [ira({ x: 480, y: 1020, s: 1.1, pose: 'pReach', opt: { lit: { x: 1, y: -.2, col: '#ffd28a', k: .9 }, amb: '#101a3a' } })],
      cam: { keys: [[0, 860, 560, 1.0, 'io'], [8.6, 1080, 520, 1.2, 'io']] } },

    { line: 'और हमने इसे दिन भर में सौ टुकड़ों में बाँट दिया है।', mood: 'dread', energy: .6, tr: 'flash', trDur: .35,
      layers: () => [...voidNight({ gx: 1100, gy: 500, gc: '#6a4a3a' }), PT.lantern({ x: 770, y: 500, s: .9, flame: 0, d: .7 }), PT.flameSwarm({ x: 770, y: 536, t0: .5, n: 80, s: 1, d: .8, fadeEnd: 4 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 480, y: 1020, s: 1.1, pose: 'pReach', acts: [[.7, 'pLook', 1.2], [2.6, 'pTired', 1.6]], opt: { lit: { x: 1, y: -.2, col: '#ffd28a', k: .9 }, amb: '#101a3a' } })],
      cam: { keys: [[0, 800, 520, 1.5, 'snap'], [6.2, 1000, 480, 1.0, 'io']] } },

    /* ───────── 4. apps, books, and the moths ───────── */
    { line: 'अपना फोन देखिए—कितने ऐप ऐसे हैं जो जोश में डाउनलोड किए गए, पर अब कोई नहीं खोलता?', mood: 'scheme', energy: .4, tr: 'dip',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#06080f'], [1, '#101830']]); } }, PT.appGrid({ dust: 1.5 }), PT.dim({ a: .6 })],
      cast: [], cam: { keys: [[0, 960, 380, 1.4, 'io'], [8.2, 960, 700, 1.15, 'io']] } },

    { line: 'कितनी किताबें चार पन्ने पढ़कर बंद हो गईं?', mood: 'scheme', energy: .4, tr: 'fade',
      layers: () => [...nightRoom({ k: 'bk', win: false, shelf: false }), PT.bookStack({ x: 340, y: 880 }), PT.ink({ text: '४', x: 960, y: 250, size: 210, at: 2.2, dur: 1.2, col: '#f4dc9a', glow: 26, glowCol: '#ffb060' }), PT.light({ x: 960, y: 500, r: 800, col: '#ffc880', a: .22, d: .9 }), PT.dust({ n: 40, col: '#c8c0a8', a: .5, d: .8, vy: 8 }), PT.dim({ a: .6 })],
      cast: [], cam: { keys: [[0, 700, 600, 1.2, 'io'], [5.4, 1000, 520, 1.0, 'io']] } },

    { line: 'शुरू में हर नई चीज़ अच्छी लगती है।', mood: 'wonder', energy: .45, tr: 'fade',
      layers: () => [...nightRoom({ k: 'sh', win: false }), PT.light({ x: 1180, y: 430, r: 900, col: '#ffcf70', a: .35, d: .9 }), PT.shiny({ x: 1230, y: 430, s: 1.1, at: .6, d: .8 }), PT.dust({ n: 40, col: '#ffe8a0', a: .8, d: .8 }), PT.dim({ a: .55, x: 1000 })],
      cast: [ira({ x: 760, y: 1200, s: 1.4, pose: 'pStand', acts: [[.6, 'pLook', 1], [1.6, 'pReach', 1.2]], opt: { lit: { x: 1, y: -.2, col: '#ffe090', k: 1 }, amb: '#1a1430', shadow: false } })],
      cam: { keys: [[0, 900, 480, 1.4, 'io'], [4.2, 1000, 450, 1.7, 'io']] } },

    { line: 'लेकिन जैसे ही काम थोड़ा बोरिंग होता है,', mood: 'despair', energy: .35, tr: 'fade',
      layers: () => [...deskScene({ k: 'd1', items: [{ k: 'notebook', x: 110 }, { k: 'candle', x: 330, noflame: true }] }), PT.flame({ x: 1292, y: 463, s: [[0, 1.1], [3.4, .42]], glow: 1.3, d: .7 }), PT.moth({ path: [[0, 1900, 120], [1.6, 1500, 340], [2.8, 1320, 400], [4.2, 1250, 360]], s: .9, d: .8, fade: [0, .4] }), PT.dust({ n: 22, col: '#ffd890', a: .4, d: .8 }), PT.dim({ a: .62 })],
      cast: [ira({ x: SITX, pose: 'pSitWrite', acts: [[1.2, 'pSitWork', .8], [2.2, 'pSitBack', 1.4]], opt: { lit: WARM, amb: '#141a3a' } })],
      cam: { keys: [[0, 1000, 560, 1.15, 'io'], [4.4, 1100, 520, 1.3, 'io']] } },

    { line: 'दिमाग तुरंत किसी चमकदार नई चीज़ की तरफ भागता है—नई रील, नया प्लान, नया शॉर्टकट।', mood: 'swarm', energy: .65, buzz: .6, tr: 'whip',
      layers: () => [...deskScene({ k: 'd2', items: [{ k: 'notebook', x: 110 }, { k: 'candle', x: 330, noflame: true }] }), PT.flame({ x: 1292, y: 463, s: .36, glow: 1.0, d: .7 }), PT.brightIcon({ x: 1180, y: 250, kind: 'play', col: '#ff5a6a', at: .4, s: .9 }), PT.brightIcon({ x: 1500, y: 430, kind: 'list', col: '#5ab0ff', at: 2.2, s: .9 }), PT.brightIcon({ x: 1700, y: 190, kind: 'bolt', col: '#ffc83a', at: 4.2, s: .9 }),
        PT.moth({ path: [[0, 1292, 400], [.8, 1240, 300], [1.4, 1200, 250], [2.0, 1180, 240], [2.6, 1330, 380], [3.4, 1500, 430], [4.2, 1560, 300], [4.6, 1640, 200], [5.4, 1700, 190], [6.4, 1660, 210]], s: 1, d: .85, flap: 9 }), PT.dim({ a: .5 })],
      cast: [ira({ x: SITX, pose: 'pSitBack', acts: [[.6, 'pSitLook', 1.2]], opt: { lit: { x: 1, y: -.3, col: '#ffb0b0', k: .6 }, amb: '#141a3a' } })],
      cam: { keys: [[0, 1100, 500, 1.1, 'io'], [6.8, 1400, 400, 1.25, 'io']] } },

    { line: 'इसी आदत को Shiny Object Syndrome कहते हैं।', mood: 'reveal', energy: .6, tr: 'fade',
      layers: () => [...voidNight({ gx: 960, gy: 560, gc: '#8a6a3a' }), PT.light({ x: 960, y: 520, r: 900, col: '#ffcf70', a: .3, d: .5 }), PT.ink({ text: 'Shiny Object Syndrome', x: 960, y: 560, size: 124, at: .5, dur: 2.2, col: '#ffe49a', glow: 34, glowCol: '#ff9a30', d: .6 }),
        PT.moth({ path: [[0, 300, 300], [1.6, 700, 380], [3.2, 1100, 330], [4.8, 1560, 420], [6, 1700, 300]], s: 1.1, d: .85 }), PT.moth({ path: [[0, 1650, 250], [1.8, 1200, 420], [3.4, 800, 300], [5, 400, 440], [6, 300, 360]], s: .9, d: .85, seed: 3 }), PT.moth({ path: [[0, 960, 800], [1.6, 1200, 700], [3, 760, 640], [4.5, 1100, 760], [6, 960, 700]], s: .7, d: .85, seed: 6 }), PT.dust({ n: 40, col: '#ffe8b0', a: .6, d: .8 }), PT.dim({ a: .5 })],
      cast: [], cam: { keys: [[0, 960, 540, 1.06, 'io'], [6.4, 960, 540, 1.0, 'io']] } },

    /* ───────── 5. the cost ───────── */
    { line: 'नुकसान सिर्फ़ उन दो मिनट का नहीं होता जो आप फोन पर बिताते हैं।', mood: 'scheme', energy: .45, tr: 'fade',
      layers: () => [...deskScene({ k: 'd3', items: [{ k: 'notebook', x: 110 }, { k: 'hourglass', x: 430, t0: 1, dur: 5, amt: .14 }, { k: 'phone', x: 640, buzz: 0 }] }), PT.ripple({ x: 1680, y: 540, t0: 1.6, n: 3, r: 260, sq: .5 }), PT.dust({ n: 22, col: '#9fd8ff', a: .4, d: .8 }), PT.dim({ a: .6 })],
      cast: [ira({ x: SITX, pose: 'pSitWork', acts: [[2.2, 'pSitLook', .9]], opt: { lit: WARM, amb: '#141a3a' } })],
      cam: { keys: [[0, 1100, 560, 1.1, 'io'], [6.4, 1420, 480, 1.7, 'io']] } },

    { line: 'काम के बीच एक नोटिफिकेशन आता है—आप सोचते हैं, "बस एक सेकंड देख लूँ।"', mood: 'dread', energy: .55, tr: 'fade',
      layers: () => [...deskScene({ k: 'd4', items: [{ k: 'notebook', x: 110 }, { k: 'lamp', x: 380 }, { k: 'phone', x: 700, buzz: 1 }] }), PT.ripple({ x: 1750, y: 540, t0: 2.4, n: 4, r: 380, sq: .5 }), PT.light({ x: 1740, y: 520, r: 600, col: '#9fd8ff', a: { 0: 0 }, d: .9 }), PT.dim({ a: .55 })],
      cast: [ira({ x: SITX, pose: 'pSitWrite', acts: [[3.4, 'pSitLook', .5], [5.2, 'pSitPhone', 1.0]], opt: { lit: WARM, amb: '#141a3a' } })],
      cam: { keys: [[0, 960, 520, 1.1, 'io'], [3.2, 1000, 520, 1.2, 'io'], [7.4, 1400, 500, 1.55, 'io']] } },

    { line: 'पर उसी पल दिमाग में एक लूप खुल जाता है—किसका मैसेज था, क्या जवाब दूँ?', mood: 'swarm', energy: .75, buzz: .8, tr: 'flash', trDur: .4,
      layers: () => [PT.vortex({ x: 960, y: 560 }), PT.dim({ a: .35, col: '#000010' })],
      cast: [ira({ x: 960, y: 760, s: .5, pose: 'pSitLook', sil: { color: '#04050e', a: .95 }, opt: { shadow: false } })],
      cam: { keys: [[0, 960, 560, 1.0, 'lin'], [7, 960, 560, 1.5, 'lin']], roll: [[0, 0], [7, 14]] } },

    { line: 'उस एक झटके के बाद वापस पुराने फोकस में लौटने में कई बार बीस मिनट से ज़्यादा लग जाते हैं।', mood: 'despair', energy: .5, tr: 'dip',
      layers: () => [...voidNight({ gx: 1700, gy: 640, gc: '#a07a3a' }), PT.posts({ y: 960, speed: 210, gap: 330, d: .62, col: '#080b1c' }), PT.flame({ x: 1710, y: 700, s: [[0, .5], [10, 1.6]], glow: 1.6, d: .35 }), PT.ink({ text: '२० मिनट', x: 960, y: 250, size: 96, at: 1.2, dur: 1.8, col: '#d8c8a0', glow: 18, glowCol: '#ffb860', d: .95 }), PT.dust({ n: 24, col: '#ffd890', a: .4, d: .8 }), PT.dim({ a: .55 })],
      cast: [ira({ x: 760, y: 990, s: 1.1, pose: 'pTired', walk: 1, walkSpeed: 5.2, opt: { lit: { x: 1, y: -.2, col: '#ffcf90', k: .6 }, amb: '#101a3a' } })],
      cam: { keys: [[0, 900, 600, 1.05, 'io'], [10, 1100, 600, 1.15, 'io']] } },

    { line: 'ऊपर से दर्जनों अधूरे काम बैकग्राउंड ऐप की तरह दिमाग की बैटरी चूसते रहते हैं।', mood: 'dread', energy: .65, tr: 'fade',
      layers: () => [{ d: 0, draw(g) { PT.vgrad(g, -50, -50, 2020, 1180, [[0, '#04050e'], [1, '#101634']]); } }, PT.stars('dst', { seed: 9, h: 900, n: 140 }), PT.drain({ x: 960, y: 560 }), PT.lantern({ x: 960, y: 560, s: 2.1, flame: [[0, 1.15], [8.6, .25]], glow: 2.6, d: .7 }), PT.dim({ a: .5 })],
      cast: [], cam: { keys: [[0, 960, 560, 1.0, 'io'], [8.6, 960, 560, 1.12, 'io']] } },

    { line: 'इसीलिए रात तक थकान पूरी होती है, पर असली काम कुछ नहीं होता।', mood: 'despair', energy: .3, tr: 'fade',
      layers: () => [...deskScene({ k: 'd5', items: [{ k: 'paper', x: 150 }, { k: 'candle', x: 420, noflame: true, s: .5 }, { k: 'mug', x: 640 }] }), PT.flame({ x: 1405, y: 463, s: [[0, .5], [6, .15]], glow: .8, d: .7 }), PT.dust({ n: 18, col: '#ffd890', a: .3, d: .8 }), PT.dim({ a: .75 })],
      cast: [ira({ x: SITX, pose: 'pSitWork', acts: [[.6, 'pSitSlump', 2.2]], opt: { lit: WARM, amb: '#141a3a', shadow: false } })],
      cam: { keys: [[0, 1000, 520, 1.5, 'io'], [6.4, 960, 540, 1.05, 'io']] } },

    /* ───────── 6. the turn: four habits ───────── */
    { line: 'अगर भीड़ से आगे निकलना है, तो बारह घंटे की भागदौड़ नहीं चाहिए।', mood: 'hope', energy: .5, tr: 'slit',
      layers: () => [PT.sky('dsk', [[0, '#3a3a6a'], [.5, '#e08a6a'], [1, '#ffd8a0']], { glows: [[1300, 760, 900, '#fff0c0', .6, .6]] }), PT.skyline('dsl', { y: 860, h: 320, col: '#3a2a46', seed: 7, lit: .04, glow: '#ffe0a0', d: .12 }), PT.ground('dgr', 900, '#4a3a4a', '#1a1420', { d: .45, rim: '#ffd8a0', rimA: .4 }), PT.streaks({ n: 46, col: '#2a2030', d: .7 }), PT.dust({ n: 30, col: '#fff0c8', a: .6, d: .8 })],
      cast: [...[[-300, 6.8, .9, 990], [-1100, 7.6, 1.05, 1010], [-1900, 9, .8, 975], [-2600, 8, 1, 1000]].map(([x0, sp, sc, y], i) => ({ c: CAST[i % 2 ? 'kabir' : 'ira'], x: [[0, x0 + 400], [8, x0 + 400 + 2800]], y, s: sc, walk: 1, walkSpeed: sp * 1.6, pose: 'pStandPhone', sil: { color: '#1a1424', a: .92 }, d: .58, opt: { shadow: false } })), ira({ x: 960, y: 1020, s: 1.1, pose: 'pStand', acts: [[1, 'pRelief', 1.4]], opt: { lit: DAWN, amb: '#3a2a48' } })],
      cam: { keys: [[0, 960, 600, 1.05, 'io'], [6.4, 960, 580, 1.15, 'io']] } },

    { line: 'बस चार सीधी आदतों से अपना ध्यान वापस लेना होगा।', mood: 'hope', energy: .55, tr: 'fade',
      layers: () => [...voidNight({ gx: 960, gy: 420, gc: '#8a6a3a' }), PT.cards({ n: 12, seed: 4, area: [200, 40, 1700, 300], t0: 0, d: .8, spread: 1, a: .5, rise: 0 }), PT.threads({ from: [860, 420], to: [960, 150, 1300, 220], n: 12, dir: -1, d: .78, a: 1 }), PT.candles({ xs: [560, 800, 1040, 1280], y: 1000, t0: 1.6, gap: .9, d: .85 }), PT.dust({ n: 36, col: '#ffe0a0', a: .6, d: .8 }), PT.dim({ a: .5 })],
      cast: [ira({ x: 860, y: 960, s: 1.15, pose: 'pLookUp', acts: [[1.4, 'pRelief', 1.6]], opt: { lit: RIM, amb: '#101a3a' } })],
      cam: { keys: [[0, 900, 520, 1.1, 'io'], [6, 920, 560, 1.0, 'io']] } },
