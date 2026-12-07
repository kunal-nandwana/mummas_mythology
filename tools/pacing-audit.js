#!/usr/bin/env node
/* =====================================================================
   PACING AUDIT (engine3):  node tools/pacing-audit.js <topic> [--strict] [--json]
   Free, instant, no render. Reads story.js and reports how often the picture changes:
     - visual changes: every cut/transition, pose act, character swap and layer fade-in
     - the longest stretch with no change, shot lengths, the cut/transition mix
     - shots with a still camera (steering: never a static pose on a static background)
     - caption share and speaking pace
   Warnings only (exit 0). --strict exits 2 when there is a WARN. Limits (per format) are in this file; tools/baseline3.json can override them.
   Idea taken from measuring reference Shorts: a change every ~2.6 s and never more than ~7 s without one.
   ===================================================================== */
const fs = require('fs'), path = require('path');
const L = require('./lib3');

/* limits per format (Shorts cut faster than long-form). tools/baseline3.json ("limits") overrides these. */
const DEFAULT_LIMITS = { short: { maxGap: 5, maxShot: 6, maxCutShare: 0.9, minTransitionKinds: 2 }, long: { maxGap: 10, maxShot: 15, maxCutShare: 0.9, minTransitionKinds: 2 } };
function limits(format) {
  let o = {}; try { o = JSON.parse(fs.readFileSync(path.join(__dirname, 'baseline3.json'), 'utf8')).limits || {}; } catch (e) { }
  const k = format === 'short' ? 'short' : 'long';
  return Object.assign({}, DEFAULT_LIMITS[k], o[k] || {});
}

function analyze(S) {
  const { CFG, plan, X } = S, lim = limits(CFG.format), warns = [], info = [];
  const narr = plan.narrEnd, total = plan.duration;
  /* visual change events */
  const ev = [{ t: 0, kind: 'start' }];
  const trs = [];
  plan.shots.forEach((P, i) => {
    const sh = CFG.shots[i];
    if (i > 0) { const tr = sh.tr || 'fade'; trs.push(tr); ev.push({ t: P.start, kind: tr === 'cut' ? 'cut' : 'transition' }); }
    L.inShotEvents(sh, P, X).forEach(e => ev.push(e));
  });
  ev.sort((a, b) => a.t - b.t);
  const times = ev.map(e => e.t).concat([narr]);
  const gaps = []; let maxGap = 0, maxGapAt = 0;
  for (let i = 1; i < times.length; i++) { const g = times[i] - times[i - 1]; gaps.push(g); if (g > maxGap) { maxGap = g; maxGapAt = times[i - 1]; } }
  /* shots */
  const durs = plan.shots.map(s => s.dur), longest = Math.max(...durs);
  /* camera */
  let movingT = 0; const still = [];
  plan.shots.forEach((P, i) => { const m = L.camMotion(CFG.shots[i], CFG.autoCam); if (m.moving) movingT += P.dur; else still.push(i + 1); });
  const movingShare = movingT / narr;
  /* transitions and captions */
  const kinds = {}; trs.forEach(t => kinds[t] = (kinds[t] || 0) + 1);
  const cutShare = trs.length ? (kinds.cut || 0) / trs.length : 0;
  const words = plan.shots.reduce((a, s) => a + s.words.length, 0);
  let capT = 0; plan.shots.forEach((P, i) => { if (!CFG.shots[i].nocap && P.words.length) capT += P.dur; });

  const m = {
    topic: S.topic, duration: +total.toFixed(1), narration: +narr.toFixed(1), shots: plan.shots.length,
    changesPerMin: +(ev.length / narr * 60).toFixed(1), medianGap: +L.median(gaps).toFixed(2), maxGap: +maxGap.toFixed(2),
    medianShot: +L.median(durs).toFixed(2), longestShot: +longest.toFixed(2), shotsPerMin: +(plan.shots.length / narr * 60).toFixed(1),
    cameraMovingShare: +movingShare.toFixed(2), stillCameraShots: still, transitions: kinds, cutShare: +cutShare.toFixed(2),
    wordsPerMin: +(words / narr * 60).toFixed(0), captionShare: +(capT / narr).toFixed(2),
  };
  if (maxGap > lim.maxGap) warns.push(`longest stretch with no visual change is ${maxGap.toFixed(1)}s (from ${maxGapAt.toFixed(1)}s). Add a pose act, a layer fade-in, a swap or a cut inside it (limit ${lim.maxGap}s).`);
  plan.shots.forEach((P, i) => { if (P.dur > lim.maxShot) warns.push(`shot ${i + 1} runs ${P.dur.toFixed(1)}s. Consider splitting it (limit ${lim.maxShot}s).`); });
  if (still.length) warns.push(`still camera in shot${still.length > 1 ? 's' : ''} ${still.join(', ')}. Give ${still.length > 1 ? 'them' : 'it'} cam keys (or set autoCam:true in VIDEO3).`);
  if (trs.length >= 6 && cutShare > lim.maxCutShare) warns.push(`${(cutShare * 100).toFixed(0)}% of joins are hard cuts. Mix in dissolves/fades.`);
  if (trs.length >= 6 && Object.keys(kinds).length < lim.minTransitionKinds) warns.push(`only one kind of transition used (${Object.keys(kinds).join(', ') || 'none'}). Vary them.`);
  info.push(`${m.shots} shots in ${m.narration}s (${m.shotsPerMin}/min), median shot ${m.medianShot}s, longest ${m.longestShot}s`);
  info.push(`visual changes ${m.changesPerMin}/min, median gap ${m.medianGap}s, longest gap ${m.maxGap}s`);
  info.push(`camera moving in ${(m.cameraMovingShare * 100).toFixed(0)}% of the time, joins: ${Object.entries(kinds).map(([k, v]) => k + ' ' + v).join(', ') || 'none'}`);
  info.push(`speech ${m.wordsPerMin} words/min, captions on ${(m.captionShare * 100).toFixed(0)}% of the time`);
  return { metrics: m, warns, info };
}

module.exports = { analyze, limits, DEFAULT_LIMITS };

if (require.main === module) {
  const args = process.argv.slice(2), topic = args.find(a => !a.startsWith('--'));
  if (!topic) { console.error('usage: node tools/pacing-audit.js <topic> [--strict] [--json]'); process.exit(1); }
  let S; try { S = L.loadStory(topic); } catch (e) { console.error('✗ ' + e.message); process.exit(1); }
  const r = analyze(S);
  if (args.includes('--json')) { console.log(JSON.stringify(r, null, 1)); process.exit(0); }
  console.log(`Pacing: ${S.topic}`); r.info.forEach(l => console.log('  · ' + l));
  r.warns.forEach(w => console.log('  WARN ' + w));
  console.log(r.warns.length ? `${r.warns.length} WARN` : '✓ pacing OK');
  process.exit(args.includes('--strict') && r.warns.length ? 2 : 0);
}
