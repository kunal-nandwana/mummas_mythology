#!/usr/bin/env node
/* =====================================================================
   BUILD (engine3):  node tools/build3.js <topic-folder>   16:9 (1920x1080) by default; VIDEO3({format:'short',...}) in story.js makes a 9:16 Short.
   Reads <topic>/story.js (calls VIDEO3({...})) and writes
     <topic>/index.html   standalone video page (engine3 + Hindi fonts inlined, music is composed in the browser)
     <topic>/script.md    recording script with shot times
   It also checks that the Hindi lines in story.js are word-for-word the owner's <topic>/my-script.md.
   ===================================================================== */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), ENG = path.join(ROOT, 'engine3');
const topic = (process.argv[2] || '').replace(/\/$/, '');
if (!topic) { console.error('usage: node tools/build3.js <topic-folder>'); process.exit(1); }
const dir = path.join(ROOT, topic), read = f => fs.readFileSync(f, 'utf8');
const story = read(path.join(dir, 'story.js'));
const FILES = ['util.js', 'rig.js', 'body.js', 'cast.js', 'fx.js', 'paint.js', 'paintfig.js', 'paintscenes.js', 'paintlayers.js', 'paintlayers2.js', 'music.js', 'core.js'];
const js = FILES.map(f => `/* ---- engine3/${f} ---- */\n` + read(path.join(ENG, f))).join('\n');

/* 1) syntax check + timing + script.md, by running the story with the engine in a stub sandbox */
let CFG = null;
const ctx = { console, window: {}, document: { createElement: () => ({ getContext: () => ({}), style: {} }) }, VIDEO3x: null };
vm.createContext(ctx);
try {
  vm.runInContext(js.replace(/\bconst (W|H) =/g, 'var $1 =') + '\n;this.__x={planTiming,POSES,CAST,PROPS,TONES,MOODS,FX,TR_DUR};', ctx, { filename: 'engine3' });
  ctx.VIDEO3 = c => { CFG = c; };
  vm.runInContext(story, ctx, { filename: topic + '/story.js' });
} catch (e) { console.error('✗ ' + e.stack.split("\n").slice(0, 8).join('\n')); process.exit(1); }
if (!CFG) { console.error('✗ story.js must call VIDEO3({...})'); process.exit(1); }
const X = ctx.__x, plan = X.planTiming(CFG);
let bad = 0;
const warn = m => { console.log('✗ ' + m); bad++; };
CFG.shots.forEach((s, i) => {
  (s.cast || []).forEach(e => { if (!e.c) warn(`shot ${i + 1}: cast entry without character`); (e.acts || []).forEach(a => { if (!X.POSES[a[1]]) warn(`shot ${i + 1}: unknown pose "${a[1]}"`); }); if (e.pose && !X.POSES[e.pose]) warn(`shot ${i + 1}: unknown pose "${e.pose}"`); });
  if (s.mood && !X.MOODS[s.mood]) warn(`shot ${i + 1}: unknown mood "${s.mood}"`);
  if (s.tone && !X.TONES[s.tone]) warn(`shot ${i + 1}: unknown tone "${s.tone}"`);
  if (s.tr && !(s.tr in X.TR_DUR)) warn(`shot ${i + 1}: unknown transition "${s.tr}" (use ${Object.keys(X.TR_DUR).join(' ')})`);
  if (typeof s.cam === 'string' && s.cam !== 'auto') warn(`shot ${i + 1}: cam must be {keys:[...]} or 'auto', not "${s.cam}"`);
});
const mine = path.join(dir, 'my-script.md');
if (fs.existsSync(mine)) {
  const norm = t => t.replace(/[#\[\]\d:|]/g, ' ').replace(/[\s,.!?'"‘’“”—\-–…;।]+/g, '');
  const a = norm(read(mine)), b = norm(CFG.shots.map(s => s.line || '').join(' '));
  if (a !== b) { let k = 0; while (k < a.length && a[k] === b[k]) k++; warn(`story.js lines differ from my-script.md near: «${a.slice(Math.max(0, k - 12), k + 14)}» vs «${b.slice(Math.max(0, k - 12), k + 14)}»`); } else console.log('✓ lines match my-script.md word for word');
}
const fmt = s => Math.floor(s / 60) + ':' + (s % 60).toFixed(1).padStart(4, '0');
let md = `# ${CFG.title || topic} — Recording script\n\nTotal length: **${fmt(plan.duration)}** · ${plan.shots.length} shots · ${CFG.format === 'short' ? '9:16' : '16:9'}\n\n| # | Start | Length | Line (Hindi) |\n|---|---|---|---|\n`;
plan.shots.forEach((s, i) => { md += `| ${i + 1} | ${fmt(s.start)} | ${s.dur.toFixed(1)}s | ${(s.line || '').replace(/\|/g, '/')} |\n`; });
fs.writeFileSync(path.join(dir, 'script.md'), md);

/* 2) index.html */
const font = (fam, file, w) => `@font-face{font-family:'${fam}';font-weight:${w};font-display:block;src:url(data:font/ttf;base64,${fs.readFileSync(path.join(ENG, 'fonts', file)).toString('base64')}) format('truetype')}`;
const fonts = [font('Mukta', 'Mukta-Medium.ttf', 500), font('Mukta', 'Mukta-Bold.ttf', 700), font('Tiro', 'TiroDevanagariHindi-Regular.ttf', 400)].join('\n');
const html = `<!DOCTYPE html>
<html lang="${CFG.lang === 'en' ? 'en' : 'hi'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${(CFG.title || topic).replace(/</g, '')}</title>
<!-- Built by tools/build3.js from ${topic}/story.js (engine3). Edit story.js, not this file. Fonts: Mukta & Tiro Devanagari Hindi (SIL OFL 1.1). -->
<style>
${fonts}
${read(path.join(ENG, 'engine3.css'))}
</style></head><body>
<script>
(function(){
${js}
/* ---- ${topic}/story.js ---- */
${story}
})();
</script>
</body></html>
`;
fs.writeFileSync(path.join(dir, 'index.html'), html);
console.log(`${bad ? '⚠' : '✓'} built ${topic}/index.html (${(html.length / 1e6).toFixed(2)} MB), script.md — ${plan.shots.length} shots, ${plan.duration.toFixed(1)}s${bad ? ` — ${bad} problem(s)` : ''}`);
/* 3) free story checks: pacing and story shape (warnings only, they never fail the build). Run on their own: node tools/pacing-audit.js <topic>, node tools/story-lint.js <topic> */
try {
  const S = require('./lib3').loadStory(topic), notes = [...require('./pacing-audit').analyze(S).warns.map(w => 'pacing: ' + w), ...require('./story-lint').lint(S).warns];
  if (notes.length) { console.log(`ℹ ${notes.length} suggestion(s) (not errors):`); notes.forEach(n => console.log('  - ' + n)); } else console.log('✓ pacing and story shape look good');
} catch (e) { console.log('ℹ pacing/story checks skipped: ' + e.message); }
process.exit(bad ? 2 : 0);
