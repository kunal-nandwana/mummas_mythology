/* =====================================================================
   engine3/music.js: composes one original background track per video from the
   story's TONE MAP (cfg.music + each shot's mood / energy / cues), entirely in code
   (no samples, no copyrighted music). Renders offline into an AudioBuffer so
   the preview and the MP4 renderer get exactly the same sound.

   cfg.music = { root:'D', bpm:52, seed:3, level:1 }
   shot.mood   = one of MOODS below       shot.energy = 0..1 (how loud / dense)
   shot.buzz   = 0..1 swarm hum level      shot.cues = [{at, snd:'gong'|'boom'|'riser'|'bell'|'hit'|'sting', v}]
   ===================================================================== */
const SCALES = {
  bhairav: [0, 1, 4, 5, 7, 8, 11], bhairavi: [0, 1, 3, 5, 7, 8, 10], yaman: [0, 2, 4, 6, 7, 9, 11],
  marwa: [0, 1, 4, 6, 7, 9, 11], todi: [0, 1, 3, 6, 7, 8, 11], major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10],
};
/* every mood: scale, pad chord (semitones), brightness, and how much of each layer it uses */
const MOODS = {
  calm: { sc: 'bhairav', pad: [0, 7, 12], padG: .55, br: 900, drum: 0, pluck: .35, flute: .25, bell: 0, heart: 0 },
  wonder: { sc: 'yaman', pad: [0, 7, 16], padG: .6, br: 1500, drum: 0, pluck: .35, flute: .45, bell: .35, heart: 0 },
  scheme: { sc: 'todi', pad: [0, 1, 7], padG: .5, br: 700, drum: 0, pluck: .5, flute: 0, bell: 0, heart: .5 },
  dread: { sc: 'marwa', pad: [0, 1, 6, 7], padG: .6, br: 600, drum: 0, pluck: .15, flute: 0, bell: 0, heart: 1 },
  power: { sc: 'bhairav', pad: [-12, 0, 7], padG: .75, br: 1100, drum: .55, pluck: .1, flute: 0, bell: 0, heart: 0 },
  war: { sc: 'bhairavi', pad: [-12, 0, 6, 7], padG: .7, br: 1500, drum: 1, pluck: .2, flute: 0, bell: 0, heart: 0 },
  despair: { sc: 'bhairavi', pad: [0, 3, 10], padG: .55, br: 700, drum: 0, pluck: 0, flute: .75, bell: 0, heart: .2 },
  hope: { sc: 'bhairav', pad: [0, 7, 12, 16], padG: .6, br: 1300, drum: 0, pluck: .3, flute: .6, bell: .15, heart: 0 },
  divine: { sc: 'yaman', pad: [0, 7, 12, 16], padG: .65, br: 2200, drum: 0, pluck: .2, flute: .3, bell: .8, heart: 0 },
  swarm: { sc: 'marwa', pad: [-12, 0, 6, 7], padG: .6, br: 1700, drum: .6, pluck: .1, flute: 0, bell: 0, heart: .4 },
  reveal: { sc: 'yaman', pad: [0, 7, 14], padG: .5, br: 1800, drum: 0, pluck: .1, flute: 0, bell: .5, heart: 0 },
  triumph: { sc: 'yaman', pad: [0, 4, 7, 12, 16], padG: .7, br: 2400, drum: .3, pluck: .25, flute: .5, bell: 1, heart: 0 },
};
const NOTE = { C: 130.81, 'C#': 138.59, D: 146.83, 'D#': 155.56, E: 164.81, F: 174.61, 'F#': 185, G: 196, 'G#': 207.65, A: 220, 'A#': 233.08, B: 246.94 };

async function buildMusic(cfg, plan) {
  const M = cfg.music || {}; if (M === false || cfg.music === false) return null;
  const sr = 32000, dur = plan.duration + .5, oc = new OfflineAudioContext(2, Math.ceil(dur * sr), sr), R = rng(M.seed || 3);
  const root = NOTE[M.root || 'D'], bpm = M.bpm || 52, beat = 60 / bpm, F = s => root * Math.pow(2, s / 12);
  /* buses */
  const master = oc.createGain(); master.gain.value = (M.level ?? 1) * .9;
  const comp = oc.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3.5; comp.attack.value = .02; comp.release.value = .3; master.connect(comp).connect(oc.destination);
  const dry = oc.createGain(); dry.connect(master);
  const rev = oc.createConvolver(); { const len = sr * 3.4, ib = oc.createBuffer(2, len, sr); for (let c = 0; c < 2; c++) { const d = ib.getChannelData(c), r = rng(40 + c); for (let i = 0; i < len; i++) d[i] = (r() * 2 - 1) * Math.pow(1 - i / len, 2.6); } rev.buffer = ib; }
  const wet = oc.createGain(); wet.gain.value = .55; rev.connect(wet).connect(master);
  const send = oc.createGain(); send.gain.value = 1; send.connect(rev);
  const noiseBuf = (() => { const b = oc.createBuffer(1, sr * 2, sr), d = b.getChannelData(0), r = rng(5); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1; return b; })();
  /* scene energy: a gain curve that follows every shot's energy, smooth across cuts */
  const eg = oc.createGain(); eg.connect(dry); eg.connect(send);
  const sh = plan.shots.map((p, i) => { const s = cfg.shots[i], m = MOODS[s.mood] || MOODS.calm; return { p, s, m, e: s.energy ?? .5, st: p.start, en: p.end }; });
  eg.gain.setValueAtTime(.0001, 0);
  sh.forEach((x, i) => { const v = .22 + x.e * .78; eg.gain.linearRampToValueAtTime(v, Math.max(.01, x.st + Math.min(1.2, x.p.dur * .35))); eg.gain.linearRampToValueAtTime(v, Math.max(.02, x.en - .3)); });
  eg.gain.linearRampToValueAtTime(.0001, dur - .05);
  const out = (node, rv = .4) => { const a = oc.createGain(); a.gain.value = 1; node.connect(a); a.connect(eg); const s = oc.createGain(); s.gain.value = rv; node.connect(s); s.connect(send); return a; };
  const env = (gn, t, a, d, pk, rel) => { gn.gain.cancelScheduledValues(t); gn.gain.setValueAtTime(.0001, t); gn.gain.linearRampToValueAtTime(pk, t + a); gn.gain.setValueAtTime(pk, t + Math.max(a, d - rel)); gn.gain.exponentialRampToValueAtTime(.0001, t + d); };
  const osc = (type, f, t, d, gain, o = {}) => { const os = oc.createOscillator(); os.type = type; os.frequency.value = f; if (o.det) os.detune.value = o.det; if (o.bend) { os.frequency.setValueAtTime(f * o.bend, t); os.frequency.exponentialRampToValueAtTime(f, t + (o.bt || .08)); } const gn = oc.createGain(); let node = os; if (o.lp) { const fl = oc.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; if (o.lpEnd) { fl.frequency.setValueAtTime(o.lp, t); fl.frequency.exponentialRampToValueAtTime(o.lpEnd, t + d); } fl.Q.value = o.q || .7; os.connect(fl); node = fl; } node.connect(gn); env(gn, t, o.a ?? .01, d, gain, o.rel ?? Math.min(d * .8, 1.2)); gn.connect(o.dest || master); if (o.vib) { const l = oc.createOscillator(), lg = oc.createGain(); l.frequency.value = o.vibF || 5; lg.gain.value = o.vib; l.connect(lg).connect(os.frequency); l.start(t); l.stop(t + d + .1); } os.start(t); os.stop(t + d + .1); return gn; };
  const noise = (t, d, gain, o = {}) => { const s = oc.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = oc.createBiquadFilter(); f.type = o.type || 'bandpass'; f.frequency.value = o.f || 1200; f.Q.value = o.q || 1; if (o.fEnd) { f.frequency.setValueAtTime(o.f, t); f.frequency.exponentialRampToValueAtTime(o.fEnd, t + d); } const gn = oc.createGain(); s.connect(f).connect(gn); env(gn, t, o.a ?? .005, d, gain, o.rel ?? d * .9); gn.connect(o.dest || eg); s.start(t, R() * 1.5); s.stop(t + d + .05); };
  const busFor = new Map(); const dst = (rv) => { const k = rv; if (!busFor.has(k)) busFor.set(k, out(oc.createGain(), 0)); return null; };
  /* helper that routes an oscillator voice into the energy bus with a reverb send */
  const voice = (type, f, t, d, gain, o = {}) => { const bus = oc.createGain(); bus.gain.value = 1; bus.connect(eg); const sd = oc.createGain(); sd.gain.value = o.rv ?? .4; bus.connect(sd); sd.connect(send); return osc(type, f, t, d, gain, Object.assign({}, o, { dest: bus })); };

  /* 1. tanpura-like drone, the whole video (Pa Sa Sa Sa) */
  for (let t = 0, k = 0; t < dur; t += 1.9, k++) { const f = [F(-5), F(0), F(0), F(-12)][k % 4]; voice('sawtooth', f, t, 4.2, .05, { lp: 900, lpEnd: 260, a: .02, rel: 3.5, rv: .5 }); voice('sine', f * 2, t, 3.4, .018, { rv: .5 }); }
  voice('sine', F(-24), 0, dur, .1, { a: 3, rel: 3, rv: .1 });
  /* 2. per shot layers */
  sh.forEach((x, i) => {
    const { m, e, st, en, s } = x, d = en - st, sc = SCALES[m.sc], deg = n => { const o = Math.floor(n / sc.length); return sc[((n % sc.length) + sc.length) % sc.length] + 12 * o; };
    /* pad chord per shot, with a degree shift for movement */
    const shift = (s.padShift ?? ((i % 3) * 0)) | 0; const A = Math.min(1.8, d * .5), D = d + 2.2;
    m.pad.forEach((n, j) => { for (const det of [-9, 0, 9]) voice('sawtooth', F(n + shift), st, D, .026 * m.padG * (.4 + e * .7), { lp: m.br * (.6 + e * .8), a: A, rel: 2.2, det, rv: .7 }); });
    /* heartbeat */
    if (m.heart) { const per = 1.15 - e * .4; for (let t = st + .2; t < en; t += per) { for (const [o, g2] of [[0, 1], [.2, .7]]) { voice('sine', 62, t + o, .32, .5 * m.heart * g2 * (.5 + e * .6), { bend: 2.2, bt: .06, a: .004, rel: .28, rv: .15 }); } } }
    /* drums (dhol-like) */
    if (m.drum) { const step = beat / (m.drum > .8 ? 2 : 1), pat = m.drum > .8 ? [1, 0, .5, 1, 0, .6, 1, .5] : [1, 0, 0, .55, 0, 0, 1, 0]; let k = 0; for (let t = st; t < en; t += step, k++) { const v = pat[k % pat.length]; if (!v) continue; voice('sine', 74, t, .5, .6 * v * m.drum * (.5 + e * .7), { bend: 2.6, bt: .09, a: .003, rel: .45, rv: .25 }); noise(t, .08, .22 * v * m.drum, { f: 180, q: .7 }); if (k % 2) noise(t + step * .5, .05, .09 * m.drum, { f: 3000, q: 2 }); } }
    /* sitar-ish plucks walking the raga */
    if (m.pluck) { let n = 4 + (i % 3), t = st + .3; const per = beat * (.9 - e * .35); while (t < en - .2) { if (R() < m.pluck * (.5 + e * .5)) { n += Math.round((R() - .5) * 3); n = clamp(n, 0, 11); voice('sawtooth', F(deg(n) + 12), t, 1.1, .075 * (.6 + e * .4), { lp: 2600, lpEnd: 500, a: .004, bend: 1.02, bt: .05, rel: .9, rv: .45 }); voice('triangle', F(deg(n) + 24), t, .6, .03, { a: .004, rel: .5, rv: .5 }); } t += per * (R() < .3 ? 2 : 1); } }
    /* flute */
    if (m.flute) { let t = st + .5, n = 7 + (i % 2); while (t < en - .6) { if (R() < m.flute) { n = clamp(n + Math.round((R() - .5) * 4), 4, 11); const len = 1.1 + R() * 1.3; voice('sine', F(deg(n) + 12), t, len, .11 * (.55 + e * .5), { a: .22, rel: .6, vib: 6, vibF: 5.2, rv: .6 }); noise(t, len, .016, { f: 4200, q: 1.2, a: .2, rel: len * .6 }); t += len * .9 + R() * .8; } else t += .8; } }
    /* bells */
    if (m.bell) { for (let t = st + .15; t < en - .2; t += beat * (e > .6 ? 1 : 2)) { if (R() > m.bell * .8) continue; const f = F(deg(Math.floor(R() * 8)) + 24); [[1, 1], [2.76, .4], [5.4, .22], [8.93, .1]].forEach(([r, v]) => voice('sine', f * r, t, 3.2 / Math.sqrt(r), .075 * v * m.bell, { a: .003, rel: 2.8 / Math.sqrt(r), rv: .75 })); } }
    /* swarm hum: a rising buzz */
    if (s.buzz) { const b = s.buzz; const bz = (f, gain, ty) => { const os = oc.createOscillator(); os.type = ty; os.frequency.setValueAtTime(f * .9, st); os.frequency.linearRampToValueAtTime(f * (1 + b * .25), en); const am = oc.createGain(), lf = oc.createOscillator(), lg = oc.createGain(); lf.frequency.value = 38 + b * 40; lg.gain.value = .5; am.gain.value = .5; lf.connect(lg).connect(am.gain); const fl = oc.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = 700 + b * 900; fl.Q.value = 1.2; const gn = oc.createGain(); os.connect(am).connect(fl).connect(gn); gn.gain.setValueAtTime(.0001, st); gn.gain.linearRampToValueAtTime(gain * b, st + Math.min(1.2, d * .5)); gn.gain.setValueAtTime(gain * b, Math.max(st + 1.3, en - .5)); gn.gain.linearRampToValueAtTime(.0001, en + .9); gn.connect(eg); const sd = oc.createGain(); sd.gain.value = .3; gn.connect(sd); sd.connect(send); os.start(st); lf.start(st); os.stop(en + 1); lf.stop(en + 1); }; bz(172, .1, 'sawtooth'); bz(259, .06, 'square'); noise(st, d + .8, .05 * b, { f: 2800, q: .8, a: 1, rel: .8 }); }
    /* cues */
    (s.cues || []).forEach(c => {
      const t = st + c.at, v = c.v ?? 1;
      if (c.snd === 'gong') { [[1, 1], [1.5, .6], [2.01, .5], [2.76, .35], [4.1, .2]].forEach(([r, q]) => voice('sine', 74 * r, t, 6 / Math.sqrt(r), .5 * q * v, { a: .01, rel: 5.2 / Math.sqrt(r), rv: .8 })); noise(t, 1.2, .18 * v, { f: 900, q: .5, rel: 1 }); }
      else if (c.snd === 'boom') { voice('sine', 48, t, 2.4, .8 * v, { bend: 3, bt: .25, a: .004, rel: 2, rv: .5 }); noise(t, .5, .3 * v, { f: 120, q: .6 }); }
      else if (c.snd === 'riser') { noise(t, c.dur || 2.4, .26 * v, { f: 300, fEnd: 5200, q: 2, a: c.dur || 2.4, rel: .15 }); voice('sawtooth', 80, t, c.dur || 2.4, .1 * v, { lp: 400, lpEnd: 3600, a: c.dur || 2.4, rel: .1 }); }
      else if (c.snd === 'bell') { const f = F(c.n ?? 24); [[1, 1], [2.76, .45], [5.4, .25]].forEach(([r, q]) => voice('sine', f * r, t, 4 / Math.sqrt(r), .26 * q * v, { a: .003, rel: 3.5 / Math.sqrt(r), rv: .85 })); }
      else if (c.snd === 'hit') { voice('sine', 90, t, .6, .8 * v, { bend: 2.4, bt: .1, a: .002, rel: .5, rv: .3 }); noise(t, .18, .4 * v, { f: 400, q: .6 }); }
      else if (c.snd === 'sting') { [0, 3, 7, 10].forEach((n, j) => voice('sawtooth', F(n + 12), t + j * .06, 2.6, .07 * v, { lp: 2400, lpEnd: 400, a: .01, rel: 2.2, rv: .7 })); }
      else if (c.snd === 'chime') { [0, 4, 7, 12, 16].forEach((n, j) => voice('sine', F(n + 24), t + j * .11, 3.2, .1 * v, { a: .003, rel: 3, rv: .85 })); }
    });
  });
  const buf = await oc.startRendering();
  /* gentle normalise to about -3 dB peak */
  let pk = 0; for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i])); } const k = pk > 0 ? .7 / pk : 1; for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= k; }
  return buf;
}
