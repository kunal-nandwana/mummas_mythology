/* Cut-out source for the channel art: hero + crowd on flat green (#00ff00). compose.html keys the green out. */
const L = (d, draw, extra) => Object.assign({ d, draw }, extra || {});
const SIL = { color: '#0b0b0b', a: 1 };
VIDEO3({
  title: 'channel-art hero', ending: 0, fadeIn: 0, outline: 7,
  shots: [
    { line: '', nocap: true, tone: 'indigo', mood: 'dread', energy: .5, scrim: 0, vignette: 0, bloom: 0, dur: 6,
      layers: () => [L(0, (g) => { g.fillStyle = '#00ff00'; g.fillRect(0, 0, 1920, 1080); })],
      cast: [
        { c: CAST.dost, x: 1500, y: 1180, s: 1.2, flip: true, pose: 'plead', sil: SIL, d: .4, outline: 0, shadow: false },
        { c: CAST.aunty, x: 1790, y: 1200, s: 1.15, flip: true, pose: 'point', sil: SIL, d: .4, outline: 0, shadow: false },
        { c: CAST.boss, x: 330, y: 1230, s: 1.1, pose: 'point', sil: SIL, d: .36, outline: 0, shadow: false },
        { c: CAST.aman, x: 960, y: 1690, s: 2.1, pose: 'shock', shadow: false }],
      cam: { keys: [[0, 960, 540, 1, 'lin']] } },
  ]
});
