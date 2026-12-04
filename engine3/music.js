/* =====================================================================
   engine3/music.js (v2, Dec 2026): composes one original background score per video from the
   story's TONE MAP (cfg.music + each shot's mood / energy / cues / tone), entirely in code
   (no samples, no copyrighted music). Renders offline into an AudioBuffer so the preview and
   the MP4 renderer get exactly the same sound.

   What is in the score
   - tanpura drone (plucked-string model, Pa Sa Sa low-Sa), always on, very soft
   - warm string/pad bed that changes colour per SECTION (a run of shots with the same mood), not per shot
   - sitar/veena plucks that play real phrases in the raga (8-slot phrases that resolve on Sa / Pa)
   - bansuri (breathy flute with vibrato + scoop) phrases, hope / wonder / despair
   - tabla + dhol patterns for power / war, frame-drum heartbeat for dread, bells for divine / triumph
   - ambience beds chosen from each shot's `tone` (wind, crickets, birds, fire, rain, thunder, air, room)
   - cues: gong boom riser bell hit sting chime conch thunder shing
   - soft automatic accents when the mood changes (a chime into light, a low swell into darkness)

   cfg.music = { root:'D', bpm:52, seed:3, level:1, amb:1 }   (amb: ambience level, 0 = off)
   shot.mood   = one of MOODS below       shot.energy = 0..1 (how loud / dense)
   shot.buzz   = 0..1 swarm hum level      shot.cues = [{at, snd, v}]
   shot.amb    = ['wind','rain',...] or 'none' (overrides the tone's ambience)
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
  mystery: { sc: 'todi', pad: [0, 1, 7, 12], padG: .55, br: 1000, drum: 0, pluck: .45, flute: .35, bell: .2, heart: .3 },
  triumph: { sc: 'yaman', pad: [0, 4, 7, 12, 16], padG: .7, br: 2400, drum: .3, pluck: .25, flute: .5, bell: 1, heart: 0 },
};
/* ambience per tone (level 0..1 per layer) */
const TONE_AMB = {
  night: { wind: .35, crickets: .55 }, storm: { wind: .8, rain: .3, thunder: 1 }, heaven: { air: .5, birds: .45 }, dusk: { wind: .45, crickets: .25 },
  indigo: { wind: .3, crickets: .7 }, rose: { wind: .25, birds: .5 }, sunrise: { wind: .2, birds: .8 }, amber: { wind: .22, birds: .6 }, divine: { air: .8 }, hall: { room: .6, wind: .1 }, dawn: { wind: .22, birds: .75 }, ember: { fire: .75, wind: .3 }, cosmos: { air: 1 },
};
const NOTE = { C: 130.81, 'C#': 138.59, D: 146.83, 'D#': 155.56, E: 164.81, F: 174.61, 'F#': 185, G: 196, 'G#': 207.65, A: 220, 'A#': 233.08, B: 246.94 };

/* ---------- plucked string (Karplus-Strong) rendered to samples ---------- */
function ksPluck(sr, f, t60, bright, seed) {
  const N = Math.max(4, Math.round(sr / f - .5)), n = Math.floor(sr * Math.min(t60 * 1.15, 6)), out = new Float32Array(n), line = new Float32Array(N), r = rng(seed);
  let lp = 0, mx = 1e-6; for (let i = 0; i < N; i++) { lp += ((r() * 2 - 1) - lp) * bright; line[i] = lp; mx = Math.max(mx, Math.abs(lp)); }
  const dec = Math.pow(10, -3 * (N / sr) / t60); let idx = 0;
  for (let i = 0; i < n; i++) { const cur = line[idx], nx = line[(idx + 1) % N]; out[i] = cur / mx; line[idx] = (cur + nx) * .5 * dec; idx = (idx + 1) % N; }
  const fade = Math.min(n, Math.floor(sr * .05)); for (let i = 0; i < fade; i++) out[n - 1 - i] *= i / fade;
  return { data: out, fa: sr / (N + .5) };
}

async function buildMusic(cfg, plan) {
  const M = cfg.music || {}; if (cfg.music === false) return null;
  const sr = 32000, dur = plan.duration + .5, oc = new OfflineAudioContext(2, Math.ceil(dur * sr), sr), R = rng(M.seed || 3);
  const root = NOTE[M.root || 'D'], bpm = M.bpm || 52, beat = 60 / bpm, F = s => root * Math.pow(2, s / 12), AMBL = M.amb ?? 1;
  const pick = a => a[Math.floor(R() * a.length) % a.length];

  /* ---- master chain: soft high end, gentle glue compressor ---- */
  const master = oc.createGain(); master.gain.value = (M.level ?? 1) * .9;
  const hs = oc.createBiquadFilter(); hs.type = 'highshelf'; hs.frequency.value = 5200; hs.gain.value = -4;
  const lpM = oc.createBiquadFilter(); lpM.type = 'lowpass'; lpM.frequency.value = 11000; lpM.Q.value = .5;
  const hp = oc.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 32; hp.Q.value = .5;
  const comp = oc.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3; comp.attack.value = .03; comp.release.value = .4;
  master.connect(hs).connect(lpM).connect(hp).connect(comp).connect(oc.destination);
  const dry = oc.createGain(); dry.connect(master);
  /* reverb: early reflections + a tail that darkens as it decays (like a stone hall) */
  const rev = oc.createConvolver(); { const len = Math.floor(sr * 3.6), ib = oc.createBuffer(2, len, sr); for (let c = 0; c < 2; c++) { const d = ib.getChannelData(c), r = rng(40 + c * 7); let lp = 0;
    for (let i = 0; i < len; i++) { const u = i / len, k = .08 + .5 * Math.pow(1 - u, 2); lp += ((r() * 2 - 1) - lp) * k; d[i] = lp * Math.pow(1 - u, 2.3) * Math.min(1, i / (sr * .012)) * 2.2; }
    for (const [ms, g2] of [[11, .5], [19, .38], [31, .3], [43, .22], [61, .16]]) { const p = Math.floor(sr * (ms + c * 3) / 1000); d[p] += g2 * (c ? -1 : 1); } }
    rev.buffer = ib; }
  const wet = oc.createGain(); wet.gain.value = .5; rev.connect(wet).connect(master);
  const send = oc.createGain(); send.gain.value = 1; send.connect(rev);
  const noiseBuf = (() => { const b = oc.createBuffer(1, sr * 2, sr), d = b.getChannelData(0), r = rng(5); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1; return b; })();
  /* energy bus: follows every shot's energy, smooth across cuts */
  const eg = oc.createGain(); eg.connect(dry); eg.connect(send);
  const sh = plan.shots.map((p, i) => { const s = cfg.shots[i], m = MOODS[s.mood] || MOODS.calm; return { p, s, m, e: s.energy ?? .5, st: p.start, en: p.end, i, tone: s.tone || 'night' }; });
  eg.gain.setValueAtTime(.0001, 0);
  sh.forEach(x => { const v = .24 + x.e * .76; eg.gain.linearRampToValueAtTime(v, Math.max(.01, x.st + Math.min(1.6, x.p.dur * .4))); eg.gain.linearRampToValueAtTime(v, Math.max(.02, x.en - .4)); });
  eg.gain.linearRampToValueAtTime(.0001, dur - .05);

  /* ---- voice helpers (every sound goes through a cached pan/reverb bus) ---- */
  const buses = new Map();
  const busFor = (rv, pn) => { const k = rv.toFixed(2) + '|' + pn.toFixed(2); let b = buses.get(k); if (b) return b; const gi = oc.createGain(), p = oc.createStereoPanner(); p.pan.value = pn; gi.connect(p); p.connect(eg); const sd = oc.createGain(); sd.gain.value = rv; p.connect(sd); sd.connect(send); buses.set(k, gi); return gi; };
  const env = (gn, t, a, d, pk, rel) => { gn.gain.cancelScheduledValues(t); gn.gain.setValueAtTime(.0001, t); gn.gain.linearRampToValueAtTime(pk, t + a); gn.gain.setValueAtTime(pk, t + Math.max(a, d - rel)); gn.gain.exponentialRampToValueAtTime(.0001, t + d); };
  const voice = (type, f, t, d, gain, o = {}) => {
    const os = oc.createOscillator(); os.type = type; os.frequency.value = f; if (o.det) os.detune.value = o.det;
    if (o.bend) { os.frequency.setValueAtTime(f * o.bend, t); os.frequency.exponentialRampToValueAtTime(f, t + (o.bt || .08)); }
    const gn = oc.createGain(); let node = os;
    if (o.lp) { const fl = oc.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; if (o.lpEnd) { fl.frequency.setValueAtTime(o.lp, t); fl.frequency.exponentialRampToValueAtTime(o.lpEnd, t + d); } fl.Q.value = o.q || .7; os.connect(fl); node = fl; }
    node.connect(gn); env(gn, t, o.a ?? .01, d, gain, o.rel ?? Math.min(d * .8, 1.2)); gn.connect(busFor(o.rv ?? .4, o.pan ?? 0));
    if (o.vib) { const l = oc.createOscillator(), lg = oc.createGain(); l.frequency.value = o.vibF || 5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(o.vib, t + (o.vibIn ?? .01) + .01); l.connect(lg).connect(os.frequency); l.start(t); l.stop(t + d + .1); }
    os.start(t); os.stop(t + d + .1); return gn;
  };
  const noise = (t, d, gain, o = {}) => {
    const s = oc.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = oc.createBiquadFilter(); f.type = o.type || 'bandpass'; f.frequency.value = o.f || 1200; f.Q.value = o.q || 1;
    if (o.fEnd) { f.frequency.setValueAtTime(o.f, t); f.frequency.exponentialRampToValueAtTime(o.fEnd, t + d); }
    const gn = oc.createGain(); s.connect(f).connect(gn); env(gn, t, o.a ?? .005, d, gain, o.rel ?? d * .9); gn.connect(busFor(o.rv ?? .25, o.pan ?? 0)); s.start(t, R() * 1.5); s.stop(t + d + .05);
  };
  /* sampled plucked strings (cached by pitch + kind) */
  const ksCache = new Map();
  const KS = { tanpura: [4.8, .62], sitar: [1.5, .9], veena: [2.4, .5] };
  const pluck = (kind, f, t, gain, o = {}) => {
    const key = kind + Math.round(f * 10); let b = ksCache.get(key);
    if (!b) { const [t60, br] = KS[kind], k = ksPluck(sr, f, t60, br, Math.round(f * 7)), ab = oc.createBuffer(1, k.data.length, sr); ab.getChannelData(0).set(k.data); b = { ab, fa: k.fa }; ksCache.set(key, b); }
    const s = oc.createBufferSource(); s.buffer = b.ab; const base = f / b.fa;
    if (o.glide) { s.playbackRate.setValueAtTime(base * o.glide, t); s.playbackRate.exponentialRampToValueAtTime(base, t + (o.gt || .12)); } else s.playbackRate.value = base;
    const gn = oc.createGain(); gn.gain.value = gain; s.connect(gn).connect(busFor(o.rv ?? .45, o.pan ?? 0)); s.start(t); s.stop(t + b.ab.duration / base + .05);
  };
  /* bansuri: scooped attack, breath noise, vibrato that blooms after the note starts */
  const flute = (f, t, len, g, pan) => {
    const gn = oc.createGain(); gn.connect(busFor(.6, pan));
    const a = Math.min(.28, len * .3), rel = Math.min(.5, len * .45);
    gn.gain.setValueAtTime(.0001, t); gn.gain.linearRampToValueAtTime(g, t + a); gn.gain.setValueAtTime(g * (.92 + R() * .1), t + Math.max(a, len - rel)); gn.gain.exponentialRampToValueAtTime(.0001, t + len);
    [[1, 1], [2, .2], [3, .06]].forEach(([h, q]) => { const os = oc.createOscillator(); os.type = 'sine'; os.frequency.setValueAtTime(f * h * .965, t); os.frequency.exponentialRampToValueAtTime(f * h, t + .12);
      const l = oc.createOscillator(), lg = oc.createGain(); l.frequency.value = 5 + R() * .6; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * h * .0045, t + Math.min(len * .8, .7)); l.connect(lg).connect(os.frequency);
      const hg = oc.createGain(); hg.gain.value = q; os.connect(hg).connect(gn); os.start(t); os.stop(t + len + .1); l.start(t); l.stop(t + len + .1); });
    const bn = oc.createBufferSource(); bn.buffer = noiseBuf; bn.loop = true; const bf = oc.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = Math.min(5200, f * 3.2); bf.Q.value = 1.4; const bg = oc.createGain(); bg.gain.value = .11;
    bn.connect(bf).connect(bg).connect(gn); bn.start(t, R() * 1.4); bn.stop(t + len + .1);
  };
  /* tabla / dhol strokes */
  const STR = {
    ge: (t, v, p) => { voice('sine', 82, t, .5, .3 * v, { bend: 1.5, bt: .14, a: .003, rel: .55, rv: .2, pan: p }); noise(t, .05, .07 * v, { f: 170, q: .7, pan: p }); },
    na: (t, v, p) => { voice('sine', 392, t, .24, .26 * v, { bend: 1.12, bt: .02, a: .001, rel: .22, rv: .3, pan: p }); voice('sine', 784, t, .12, .09 * v, { a: .001, rel: .1, rv: .3, pan: p }); noise(t, .025, .1 * v, { f: 3400, q: 2, pan: p }); },
    tin: (t, v, p) => { voice('sine', 524, t, .55, .2 * v, { bend: 1.04, bt: .05, a: .001, rel: .5, rv: .4, pan: p }); voice('sine', 1048, t, .2, .05 * v, { a: .001, rel: .18, rv: .4, pan: p }); },
    dha: (t, v, p) => { STR.ge(t, v, p); STR.na(t, v * .9, p); },
    dhol: (t, v, p) => { voice('sine', 70, t, .6, .24 * v, { bend: 2, bt: .1, a: .002, rel: .5, rv: .3, pan: p }); voice('triangle', 190, t, .26, .16 * v, { bend: 1.8, bt: .05, a: .002, rel: .22, rv: .3, pan: p }); noise(t, .09, .2 * v, { f: 420, q: .7, pan: p }); voice('triangle', 140, t, .3, .1 * v, { bend: 1.6, bt: .06, a: .002, rel: .25, rv: .3, pan: p }); noise(t, .16, .26 * v, { f: 1000, q: .8, pan: p }); noise(t, .06, .12 * v, { f: 2800, q: 1.5, pan: p }); },
  };

  /* ---- sections: runs of shots with the same mood (max 60 s), so the harmony moves slowly instead of restarting every cut ---- */
  const secs = []; sh.forEach(x => { const L = secs[secs.length - 1], mood = x.s.mood || 'calm'; if (L && L.mood === mood && x.en - L.st < 60) { L.en = x.en; L.shots.push(x); } else secs.push({ mood, m: x.m, st: x.st, en: x.en, shots: [x] }); });
  secs.forEach((c, k) => { c.k = k; c.e = c.shots.reduce((a, x) => a + x.e * x.p.dur, 0) / Math.max(.1, c.en - c.st); });

  /* 1. tanpura drone for the whole video: Pa, Sa, Sa, low Sa, each string plucked in turn */
  { const per = Math.max(1.35, beat * 1.55); for (let t = .2, k = 0; t < dur - 1; t += per, k++) { const f = [F(-5), F(0), F(0), F(-12)][k % 4]; pluck('tanpura', f, t, (k % 4 === 3 ? .15 : .27) * (.94 + R() * .1), { rv: .55, pan: (k % 4 - 1.5) * .1 }); } }
  voice('sine', F(-24), 0, dur, .016, { a: 3, rel: 3, rv: .1 });

  /* 2. per section: warm pad bed that changes colour with each section */
  secs.forEach(c => {
    const { m, e, st, en } = c, d = en - st, sc = SCALES[m.sc], deg = n => { const o = Math.floor(n / sc.length); return sc[((n % sc.length) + sc.length) % sc.length] + 12 * o; };
    const A = Math.min(2.6, d * .45), colour = [2, 4, 1, 5, 3, 0, 4, 6][c.k % 8], chord = m.pad.map(n => [n, 1]).concat([[deg(colour), .55]]);
    chord.forEach(([n, q], j) => { const f = F(n), g = .03 * m.padG * (.45 + e * .7) * q * (n < 0 ? .4 : 1), fc = m.br * (.55 + e * .7), pn = (j - 2) * .16;
      for (const det of [-7, 7]) voice('sawtooth', f, st, d + 2.8, g * .55, { lp: fc, lpEnd: fc * .55, a: A, rel: 2.8, det, rv: .7, pan: pn + det * .012, q: .5 });
      voice('triangle', f, st, d + 2.8, g * .8, { a: A, rel: 2.8, rv: .6, pan: pn });
      voice('triangle', f * 2, st + .3, d + 2.4, g * .7, { lp: fc * 1.6, a: A * 1.2, rel: 2.6, rv: .7, pan: -pn }); voice('sine', f * 3, st + .6, d + 2.2, g * .22, { a: A * 1.4, rel: 2.6, rv: .75, pan: pn * .5 }); });
  });

  /* 3. per shot layers */
  secs.forEach(c => {
    const { m } = c, sc = SCALES[m.sc], deg = n => { const o = Math.floor(n / sc.length); return sc[((n % sc.length) + sc.length) % sc.length] + 12 * o; };
    let n = 4 + (c.k % 3);   /* melodic position in the raga, carried across the whole section */
    let slot = 0;
    c.shots.forEach(x => {
      const { e, st, en, s, i } = x, d = en - st;
      /* heartbeat (frame drum) */
      if (m.heart) { const per = 1.15 - e * .4; for (let t = st + .2; t < en; t += per) for (const [o, g2] of [[0, 1], [.2, .7]]) voice('sine', 62, t + o, .34, .46 * m.heart * g2 * (.5 + e * .6), { bend: 2.2, bt: .06, a: .004, rel: .3, rv: .15 }); }
      /* tabla (keherwa) and dhol */
      if (m.drum) {
        const fast = m.drum > .8, step = beat / (fast ? 2 : 1), tab = [['dha', 1], 0, ['na', .5], ['tin', .4], ['na', .5], ['ge', .55], ['na', .55], ['tin', .4]], dh = [1, 0, 0, .55, 0, 0, 1, 0, .8, 0, 0, .55, 0, .7, 0, 0];
        let k = 0; for (let t = st + .05; t < en - .1; t += step, k++) { const v = (.5 + e * .7) * m.drum, p = ((k % 8) - 3.5) * .04, h = tab[k % 8]; if (h) STR[h[0]](t, h[1] * v, p); if (fast || m.drum > .5) { const dv = dh[k % 16]; if (dv && (fast || k % 4 === 0)) STR.dhol(t, dv * v * (fast ? 1 : .7), 0); } }
      }
      /* sitar / veena phrases in the raga: 8-slot phrases that resolve on Sa or Pa */
      if (m.pluck) {
        const per = beat * (.9 - e * .3), rhythm = [1, 0, .7, 0, .9, .5, 0, .8]; let t = st + .3;
        while (t < en - .4) {
          const pos = slot % 8, prob = m.pluck * (.55 + e * .5) * (rhythm[pos] || .1);
          if (R() < prob) { if (pos === 7) n = pick([0, 0, 4, 7]); else if (pos === 0) n = pick([n, 0, 2, 4]); else n = clamp(n + pick([-2, -1, -1, 0, 1, 1, 2]), 0, 10);
            pluck(R() < .5 ? 'sitar' : 'veena', F(deg(n) + 12), t, .16 * (.6 + e * .4) * (pos % 4 === 0 ? 1.15 : 1), { glide: R() < .22 ? (R() < .5 ? .944 : 1.059) : 0, gt: .1, pan: .22 + R() * .2, rv: .5 }); }
          t += per * (pos === 7 && R() < .5 ? 2 : 1); slot++;
        }
      }
      /* bansuri phrases */
      if (m.flute) {
        let t = st + .6; while (t < en - .8) {
          if (R() > m.flute * (.6 + e * .5)) { t += beat * 2; continue; }
          const cnt = 3 + Math.floor(R() * 3); let q = pick([4, 5, 7]); const pn = -.25 + R() * .1;
          for (let j = 0; j < cnt && t < en - .5; j++) { q = j === cnt - 1 ? pick([0, 4, 7]) : clamp(q + pick([-2, -1, 1, 1, 2]), 0, 11); const len = beat * (j === cnt - 1 ? 3 + R() * 2 : 1 + R() * 1.4); flute(F(deg(q) + 12), t, Math.min(len, en - t + 1), .15 * (.55 + e * .5), pn); t += len * .92; }
          t += beat * (2 + R() * 3);
        }
      }
      /* temple bells */
      if (m.bell) { for (let t = st + .15; t < en - .2; t += beat * (e > .6 ? 1 : 2)) { if (R() > m.bell * .75) continue; const f = F(deg(Math.floor(R() * 8)) + 24), pn = (R() - .5) * .8; [[1, 1], [2.76, .4], [5.4, .2], [8.93, .08]].forEach(([r, v]) => voice('sine', f * r, t, 3.4 / Math.sqrt(r), .06 * v * m.bell, { a: .003, rel: 3 / Math.sqrt(r), rv: .8, pan: pn })); } }
      /* swarm hum */
      if (s.buzz) { const b = s.buzz; const bz = (f, gain, ty) => { const os = oc.createOscillator(); os.type = ty; os.frequency.setValueAtTime(f * .9, st); os.frequency.linearRampToValueAtTime(f * (1 + b * .25), en); const am = oc.createGain(), lf = oc.createOscillator(), lg = oc.createGain(); lf.frequency.value = 38 + b * 40; lg.gain.value = .5; am.gain.value = .5; lf.connect(lg).connect(am.gain); const fl = oc.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = 700 + b * 900; fl.Q.value = 1.2; const gn = oc.createGain(); os.connect(am).connect(fl).connect(gn); gn.gain.setValueAtTime(.0001, st); gn.gain.linearRampToValueAtTime(gain * b, st + Math.min(1.2, d * .5)); gn.gain.setValueAtTime(gain * b, Math.max(st + 1.3, en - .5)); gn.gain.linearRampToValueAtTime(.0001, en + .9); gn.connect(busFor(.3, 0)); os.start(st); lf.start(st); os.stop(en + 1); lf.stop(en + 1); }; bz(172, .08, 'sawtooth'); bz(259, .05, 'square'); noise(st, d + .8, .04 * b, { f: 2800, q: .8, a: 1, rel: .8 }); }
      /* cues */
      (s.cues || []).forEach(q => cue(q, st + q.at));
    });
  });

  /* ---- cues ---- */
  function cue(c, t) {
    const v = c.v ?? 1;
    if (c.snd === 'gong') { [[1, 1], [1.5, .6], [2.01, .5], [2.76, .35], [4.1, .2]].forEach(([r, q]) => voice('sine', 74 * r, t, 6 / Math.sqrt(r), .42 * q * v, { a: .01, rel: 5.2 / Math.sqrt(r), rv: .8 })); noise(t, 1.2, .14 * v, { f: 900, q: .5, rel: 1, rv: .5 }); }
    else if (c.snd === 'boom') { voice('sine', 48, t, 2.4, .7 * v, { bend: 3, bt: .25, a: .004, rel: 2, rv: .5 }); noise(t, .5, .24 * v, { f: 120, q: .6 }); }
    else if (c.snd === 'riser') { const D = c.dur || 2.4; noise(t, D, .2 * v, { f: 300, fEnd: 4200, q: 2, a: D, rel: .15, rv: .4 }); voice('sawtooth', 80, t, D, .08 * v, { lp: 400, lpEnd: 2800, a: D, rel: .1, rv: .4 }); }
    else if (c.snd === 'bell') { const f = F(c.n ?? 24); [[1, 1], [2.76, .45], [5.4, .25]].forEach(([r, q]) => voice('sine', f * r, t, 4 / Math.sqrt(r), .22 * q * v, { a: .003, rel: 3.5 / Math.sqrt(r), rv: .85 })); }
    else if (c.snd === 'hit') { voice('sine', 90, t, .6, .7 * v, { bend: 2.4, bt: .1, a: .002, rel: .5, rv: .3 }); noise(t, .18, .3 * v, { f: 400, q: .6 }); }
    else if (c.snd === 'sting') { [0, 3, 7, 10].forEach((n, j) => voice('sawtooth', F(n + 12), t + j * .06, 2.6, .05 * v, { lp: 1800, lpEnd: 400, a: .01, rel: 2.2, rv: .7, pan: (j - 1.5) * .25 })); }
    else if (c.snd === 'chime') { [0, 4, 7, 12, 16].forEach((n, j) => voice('sine', F(n + 24), t + j * .11, 3.2, .085 * v, { a: .003, rel: 3, rv: .85, pan: (j - 2) * .18 })); }
    else if (c.snd === 'conch') { const f = F(-5); [[1, 1], [2, .5], [3, .3], [4, .12]].forEach(([h, q]) => voice('sawtooth', f * h, t, 3.4, .06 * q * v, { lp: 1400, a: .35, rel: 1.6, rv: .7, vib: f * h * .004, vibF: 5.2, vibIn: .6 })); noise(t, 3, .03 * v, { f: 700, q: 1.2, a: .4, rel: 1.5 }); }
    else if (c.snd === 'thunder') { noise(t, .12, .3 * v, { type: 'highpass', f: 1800, q: .5, rv: .5 }); noise(t + .05, 4.8, .5 * v, { type: 'lowpass', f: 420, fEnd: 70, q: .7, a: .25, rel: 4, rv: .6 }); voice('sine', 44, t + .1, 3.4, .35 * v, { bend: 1.6, bt: 1.2, a: .2, rel: 3, rv: .3 }); }
    else if (c.snd === 'shing') { noise(t, .9, .18 * v, { type: 'bandpass', f: 4200, fEnd: 9000, q: 4, a: .01, rel: .8, rv: .5 }); voice('sine', 2640, t, 1.2, .04 * v, { a: .005, rel: 1.1, rv: .6 }); }
  }
  /* soft automatic accents where the mood changes (chime into light, low swell into darkness); never closer than 14 s */
  { let last = -99; const LIGHT = { divine: 1, hope: 1, triumph: 1, reveal: 1, wonder: 1 }, DARK = { dread: 1, war: 1, power: 1, swarm: 1, despair: 1 };
    secs.forEach((c, k) => { if (!k || c.st - last < 14) return; const prev = secs[k - 1];
      const hasCue = c.shots[0].s.cues && c.shots[0].s.cues.some(q => q.at < 1.5); if (hasCue) { last = c.st; return; }
      if (LIGHT[c.mood] && !LIGHT[prev.mood]) { cue({ snd: 'chime', v: .45 }, c.st + .1); last = c.st; }
      else if (DARK[c.mood] && !DARK[prev.mood]) { voice('sine', 46, c.st, 3, .45, { bend: 1.8, bt: .5, a: .25, rel: 2.4, rv: .5 }); noise(c.st, 2.4, .08, { f: 140, q: .6, a: .5, rel: 1.8 }); last = c.st; } }); }

  /* ---- ambience: beds that follow each shot's tone (wind, crickets, birds, fire, rain, air, room, thunder) ---- */
  if (AMBL > 0) {
    const mk = (len, ch, fn) => { const b = oc.createBuffer(ch, Math.floor(sr * len), sr); for (let c = 0; c < ch; c++) fn(b.getChannelData(c), c, rng(900 + c * 13 + len)); return b; };
    const AB = {};
    AB.crickets = mk(8, 2, (d, c, r) => { for (let k = 0; k < 4; k++) { const cf = 4300 + r() * 700, rate = 30 + r() * 12, per = .55 + r() * .5; for (let st = r() * per; st < 8; st += per * (.8 + r() * .5)) { const np = 3 + Math.floor(r() * 3), amp = (.25 + r() * .5) * (c ? (k % 2 ? 1 : .6) : (k % 2 ? .6 : 1)); for (let p = 0; p < np; p++) { const t0 = st + p / rate * 1.4, i0 = Math.floor(t0 * sr), L = Math.floor(sr * .016); for (let i = 0; i < L && i0 + i < d.length; i++) d[i0 + i] += Math.sin(TAU * cf * i / sr) * Math.sin(Math.PI * i / L) * amp * .05; } } } });
    AB.rain = mk(6, 2, (d, c, r) => { let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const x = r() * 2 - 1; a += (x - a) * .6; b += (a - b) * .04; d[i] = (a - b) * .5; } const x = Math.floor(sr * .05); for (let i = 0; i < x; i++) { d[d.length - 1 - i] *= i / x; } });
    AB.fire = mk(7, 2, (d, c, r) => { let lp = 0; for (let i = 0; i < d.length; i++) { lp += ((r() * 2 - 1) - lp) * .012; d[i] = lp * .5; } for (let k = 0; k < 90; k++) { const i0 = Math.floor(r() * (d.length - 4000)), amp = (r() < .15 ? .5 : .12) * (.5 + r()), L = 160 + Math.floor(r() * 900), f = 1200 + r() * 3000; for (let i = 0; i < L; i++) d[i0 + i] += (r() * 2 - 1) * amp * Math.exp(-i / (L * .22)) * (i % 2 ? .7 : 1) * Math.cos(i * f / sr * 6); } });
    AB.birds = mk(14, 2, (d, c, r) => { for (let k = 0; k < 7; k++) { const t0 = 1 + r() * 11, f0 = 2400 + r() * 1800, reps = 2 + Math.floor(r() * 3), amp = .05 + r() * .06 * (c ? .7 : 1); for (let q = 0; q < reps; q++) { const L = Math.floor(sr * (.07 + r() * .09)), i0 = Math.floor((t0 + q * .16) * sr), up = r() < .5 ? 1 : -1; let ph = 0; for (let i = 0; i < L && i0 + i < d.length; i++) { const u = i / L; ph += TAU * (f0 * (1 + up * .35 * u) + Math.sin(u * 40) * 90) / sr; d[i0 + i] += Math.sin(ph) * Math.sin(Math.PI * u) * amp; } } } });
    const stoneTone = (x) => { const T = x.tone, o = Object.assign({}, TONE_AMB[T] || {}); if (x.s.amb === 'none') return {}; if (Array.isArray(x.s.amb)) { const q = {}; x.s.amb.forEach(k => q[k] = .6); return q; } return o; };
    /* runs of shots with the same ambience recipe */
    const runs = []; sh.forEach(x => { const a = stoneTone(x), key = JSON.stringify(a), L = runs[runs.length - 1]; if (L && L.key === key) L.en = x.en; else runs.push({ key, a, st: x.st, en: x.en }); });
    /* a bed that would last under 18 s is folded into the previous one, so the ambience does not flicker between tones */
    for (let k = runs.length - 1; k > 0; k--) if (runs[k].en - runs[k].st < 18) { runs[k - 1].en = runs[k].en; runs.splice(k, 1); }
    runs.forEach(rn => {
      const fi = 1.8, fo = 2.2;
      const bed = (kind, lvl, gain) => {
        const g0 = oc.createGain(); g0.gain.setValueAtTime(0, Math.max(0, rn.st - .01)); g0.gain.linearRampToValueAtTime(lvl * gain * AMBL, rn.st + fi); g0.gain.setValueAtTime(lvl * gain * AMBL, Math.max(rn.st + fi, rn.en - .2)); g0.gain.linearRampToValueAtTime(0, rn.en + fo); g0.connect(master);
        return g0;
      };
      const loopSrc = (buf, dest, rate = 1) => { const s = oc.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate; s.connect(dest); s.start(Math.max(0, rn.st - .01), R() * buf.duration * .5); s.stop(rn.en + fo + .1); return s; };
      const a = rn.a;
      for (const k of ['crickets', 'rain', 'fire', 'birds']) if (a[k]) loopSrc(AB[k], bed(k, a[k], { crickets: .5, rain: .16, fire: .22, birds: .45 }[k]));
      for (const k of ['wind', 'air', 'room']) if (a[k]) {
        const g0 = bed(k, a[k], { wind: .2, air: .1, room: .15 }[k]), s = oc.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = oc.createBiquadFilter(); f.type = k === 'room' ? 'lowpass' : 'bandpass';
        f.frequency.value = { wind: 360, air: 1250, room: 140 }[k]; f.Q.value = { wind: .55, air: 2.2, room: .4 }[k]; const mod = oc.createGain(); mod.gain.value = .6; s.connect(f).connect(mod).connect(g0);
        const l = oc.createOscillator(), lg = oc.createGain(), l2 = oc.createOscillator(), lg2 = oc.createGain(); l.frequency.value = .06 + R() * .05; lg.gain.value = .35; l.connect(lg).connect(mod.gain); l2.frequency.value = .11 + R() * .07; lg2.gain.value = f.frequency.value * .35; l2.connect(lg2).connect(f.frequency);
        s.start(Math.max(0, rn.st - .01), R() * 1.5); s.stop(rn.en + fo + .1); l.start(Math.max(0, rn.st - .01)); l2.start(Math.max(0, rn.st - .01)); l.stop(rn.en + fo + .1); l2.stop(rn.en + fo + .1);
      }
      if (a.thunder) for (let t = rn.st + 5 + R() * 8; t < rn.en - 3; t += 22 + R() * 20) cue({ snd: 'thunder', v: .5 * a.thunder * AMBL }, t);
    });
  }

  const buf = await oc.startRendering();
  /* level: target a steady RMS (so one loud gong cannot make the whole track quiet), then softly limit peaks */
  let sq = 0, cnt = 0; for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i += 3) { sq += d[i] * d[i]; cnt++; } }
  const rms = Math.sqrt(sq / Math.max(1, cnt)) || 1, k = clamp(.085 / rms, .1, 40), KN = .62;
  for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i++) { let v = d[i] * k; const a = Math.abs(v); if (a > KN) v = Math.sign(v) * (KN + (1 - KN) * Math.tanh((a - KN) / (1 - KN))); d[i] = v * .94; } }
  return buf;
}
