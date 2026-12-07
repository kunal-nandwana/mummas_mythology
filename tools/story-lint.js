#!/usr/bin/env node
/* =====================================================================
   STORY LINT (engine3):  node tools/story-lint.js <topic> [--strict]
   Free and instant. Checks the shape of the story, not the owner's words (those are never touched):
     - HOOK   the first shot is short and punchy (a paradox or a question works best)
     - TWIST  a "but / yet" turn lands in the 45-90% part of the narration
     - MORAL  the closing line is one short, quotable sentence
     - ARC    the tone map (mood + energy) builds: the peak is not in the first third, the energy actually changes
   Warnings only (exit 0); --strict exits 2 on any WARN. Shape taken from the measured reference Shorts:
   paradox hook within 4 s -> fast story -> twist at 60-80% -> one-line moral. No intro/outro/CTA card is required (owner rule).
   ===================================================================== */
const L = require('./lib3');

const TWIST = ['पर', 'लेकिन', 'मगर', 'परंतु', 'परन्तु', 'किंतु', 'किन्तु', 'तभी', 'अचानक', 'but', 'yet', 'however'];
const QUESTION = ['क्यों', 'कैसे', 'क्या', 'कौन', 'कहाँ', 'कहां', 'कब', 'why', 'how', 'what', 'who'];
const strip = w => w.replace(/[.,!?'"‘’“”—\-–…:;।()]/g, '').toLowerCase();

function lint(S) {
  const { CFG, plan } = S, warns = [], info = [], short = CFG.format === 'short';
  const shots = plan.shots, narr = plan.narrEnd;
  const lines = CFG.shots.map(s => s.line || '');
  const wc = s => s.split(/\s+/).filter(w => strip(w)).length;

  /* HOOK */
  const hook = shots[0], hw = wc(lines[0]);
  const isQ = /\?|？/.test(lines[0]) || lines[0].split(/\s+/).some(w => QUESTION.includes(strip(w)));
  info.push(`hook: shot 1 is ${hook.dur.toFixed(1)}s, ${hw} words${isQ ? ', a question' : ''}`);
  if (hook.dur > (short ? 5 : 8)) warns.push(`hook: shot 1 runs ${hook.dur.toFixed(1)}s. Open with a short line (about ${short ? 4 : 6}s) that states a paradox or asks a question.`);
  if (hw > 16) warns.push(`hook: shot 1 has ${hw} words. Cut it to one punchy sentence (about 12 words or fewer).`);

  /* TWIST */
  const hits = [];
  shots.forEach((P, i) => { const pos = P.start / narr; lines[i].split(/\s+/).forEach(w => { if (TWIST.includes(strip(w))) hits.push({ shot: i + 1, pos }); }); });
  const inWin = hits.filter(h => h.pos >= 0.45 && h.pos <= 0.9);
  if (inWin.length) info.push(`twist: ${hits.length} turn word(s); first in the window at shot ${inWin[0].shot} (${(inWin[0].pos * 100).toFixed(0)}% of the story)`);
  else warns.push(hits.length ? `twist: turn words appear only at ${hits.map(h => (h.pos * 100).toFixed(0) + '%').join(', ')}. Move the "but…" turn to 60-80% of the story.` : 'twist: no turn word (पर / लेकिन / मगर / तभी / अचानक / but) found. Add a "but…" turn at 60-80% of the story.');

  /* MORAL */
  let last = shots.length - 1; while (last > 0 && !lines[last].trim()) last--;
  const mw = wc(lines[last]);
  info.push(`moral: closing line (shot ${last + 1}) has ${mw} words`);
  if (mw > 18) warns.push(`moral: the closing line has ${mw} words. End on one short quotable sentence (about 14 words or fewer).`);

  /* ARC from the tone map */
  const en = CFG.shots.map(s => s.energy), have = en.filter(e => typeof e === 'number');
  if (have.length < shots.length * 0.8) warns.push(`arc: ${shots.length - have.length} of ${shots.length} shots have no energy value. The music is composed from mood + energy.`);
  if (have.length >= 4) {
    const mx = Math.max(...have), mn = Math.min(...have), pk = shots.findIndex((_, i) => CFG.shots[i].energy === mx), pos = shots[pk].start / narr;
    info.push(`arc: energy ${mn.toFixed(2)}..${mx.toFixed(2)}, peak at shot ${pk + 1} (${(pos * 100).toFixed(0)}%)`);
    if (mx - mn < 0.3) warns.push('arc: energy barely changes (range under 0.3). Raise the climax and lower the quiet moments so the music can build.');
    if (pos < 0.33) warns.push(`arc: the energy peak is at ${(pos * 100).toFixed(0)}% of the story. Save the biggest moment for the later half.`);
    const moods = new Set(CFG.shots.map(s => s.mood).filter(Boolean));
    if (narr > 40 && moods.size < 3) warns.push(`arc: only ${moods.size} mood(s) used. Use 3 or more for a story this long.`);
  }
  return { warns, info };
}

module.exports = { lint };

if (require.main === module) {
  const args = process.argv.slice(2), topic = args.find(a => !a.startsWith('--'));
  if (!topic) { console.error('usage: node tools/story-lint.js <topic> [--strict]'); process.exit(1); }
  let S; try { S = L.loadStory(topic); } catch (e) { console.error('✗ ' + e.message); process.exit(1); }
  const r = lint(S);
  console.log(`Story shape: ${S.topic}`); r.info.forEach(l => console.log('  · ' + l)); r.warns.forEach(w => console.log('  WARN ' + w));
  console.log(r.warns.length ? `${r.warns.length} WARN` : '✓ story shape OK');
  process.exit(args.includes('--strict') && r.warns.length ? 2 : 0);
}
