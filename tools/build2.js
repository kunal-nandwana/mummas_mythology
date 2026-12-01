#!/usr/bin/env node
/* =====================================================================
   BUILD2: node tools/build2.js <topic-folder>
   For story2.js videos using engine2.
   Reads <topic>/story2.js and writes:
     <topic>/index.html  — self-contained video page
     <topic>/script.md   — recording script
   ===================================================================== */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), ENG = path.join(ROOT, 'engine2'), ENG1 = path.join(ROOT, 'engine');

const topic = (process.argv[2] || '').replace(/\/$/, '');
if (!topic) { console.error('usage: node tools/build2.js <topic-folder>'); process.exit(1); }

const dir = path.join(ROOT, topic);
const storyPath = path.join(dir, 'story2.js');
if (!fs.existsSync(storyPath)) { console.error('missing ' + storyPath + ' (engine2 stories use story2.js)'); process.exit(1); }

const read = f => fs.readFileSync(f, 'utf8');
const story = read(storyPath);

/* 1) timing + script.md (runs story in a VM with stub helpers) */
const ctx = { console, module: undefined, r1: n => Math.round(n * 10) / 10, A: (s, i) => i, lerp: (a, b, t) => a + (b - a) * t };
vm.createContext(ctx);
// load timing + character registry (chars.js needs r1/A/lerp which are stubbed)
vm.runInContext(read(path.join(ENG1, 'timing.js')), ctx);
// stub out all draw functions so VIDEO2 can run safely for timing
vm.runInContext(`
function mkRimGlow(){''}; function mkCrown(){''}; function mkFace(){''}; function mkArm(){''}; function mkLeg(){''}
function mkNecklace(){''}; function mkDhoti(){''}; function mkSash(){''}; function mkBow(){''}; function mkMace(){''}
function mkTrishul(){''}; function mkPothiProp(){''}; function mkChakra(){''}
function drawWarrior(o){return ''} function drawSage(o){return ''} function drawDeity4(o){return ''} function drawDemon(o){return ''} function drawGoddess(o){return ''}
function bgCircles(){return ''} function bgSunrays(){return ''} function bgMoon(){return ''} function bgStars(){return ''}
function bgMist(){return ''} function bgMountains(){return ''} function bgForest(){return ''} function bgTree(){return ''}
function bgGround(){return ''} function bgTufts(){return ''} function bgMotes(){return ''} function bgDiya(){return ''}
function bgDoorway(){return ''} function bgSpire(){return ''} function bgWindow(){return ''} function bgPothi(){return ''}
function bgBeam(){return ''} function bgMoonArc(){return ''} function bgClouds(){return ''} function bgPetals(){return ''}
function renderChar(){return ''}
function planTiming(c){ return require('${path.join(ENG,'timing.js').replace(/\\/g,'/')}').planTiming ? require('${path.join(ENG,'timing.js').replace(/\\/g,'/')}').planTiming(c) : {shots:[],duration:0}; }
const CH_WARRIOR={draw:drawWarrior,archetype:'warrior',defaultOpts:{}};
const CH_WARRIOR_DARK={draw:drawWarrior,archetype:'warrior',defaultOpts:{}};
const CH_SAGE={draw:drawSage,archetype:'sage',defaultOpts:{}};
const CH_DEITY4={draw:drawDeity4,archetype:'deity',defaultOpts:{}};
const CH_DEMON={draw:drawDemon,archetype:'demon',defaultOpts:{}};
const CH_GODDESS={draw:drawGoddess,archetype:'goddess',defaultOpts:{}};
const CH_ARUNASURA={draw:drawDemon,archetype:'demon',defaultOpts:{}};
const CH_BHRAMARI={draw:drawGoddess,archetype:'goddess',defaultOpts:{}};
const CH_BRAHMA_SIT={draw:drawSage,archetype:'deity',defaultOpts:{}};
const CH_DEVA={draw:drawWarrior,archetype:'warrior',defaultOpts:{}};
`, ctx);

const timing = require(path.join(ENG1, 'timing.js'));
ctx.planTiming = timing.planTiming;

let CFG = null;
ctx.VIDEO2 = c => { CFG = c; };
try { vm.runInContext(story, ctx); } catch (e) { console.error('Error parsing story2.js:', e.message); process.exit(1); }
if (!CFG) { console.error('story2.js must call VIDEO2({...})'); process.exit(1); }

const plan = ctx.planTiming(CFG);

/* scene music: create entries in scene library for music:'scenes' */
if (CFG.music === 'scenes') {
  try {
    const made = require('./scene-audio').ensureForStory(CFG);
    made.forEach(m => console.log(`✚ new scene sound saved: ${m.name} (${m.mood})`));
  } catch (e) { /* scene-audio not needed for theme-based music */ }
}

/* script.md */
const fmt = s => Math.floor(s / 60) + ':' + (s % 60).toFixed(1).padStart(4, '0');
let md = `# ${CFG.title || topic} — Recording script\n\n`
  + `Total length: **${fmt(plan.duration)}** · ${plan.shots.length} shots · engine: v2\n\n`
  + `| # | Start | Length | Line |\n|---|---|---|---|\n`;
plan.shots.forEach((s, i) => {
  md += `| ${i + 1} | ${fmt(s.start)} | ${s.dur.toFixed(1)}s | ${s.line ? s.line.replace(/\|/g, '/') : '(silent)'} |\n`;
});
md += `\n## Full narration\n\n` + plan.shots.map(s => s.line).filter(Boolean).join(' |\n') + '\n';
fs.writeFileSync(path.join(dir, 'script.md'), md);

/* 2) build standalone index.html */
const font = (fam, file, w) => `@font-face{font-family:'${fam}';font-weight:${w};font-display:block;src:url(data:font/ttf;base64,${fs.readFileSync(path.join(ENG, 'fonts', file)).toString('base64')}) format('truetype')}`;
const fonts = [
  font('Mukta', 'Mukta-Medium.ttf', 500),
  font('Mukta', 'Mukta-Bold.ttf', 700),
  font('Mukta', 'Mukta-ExtraBold.ttf', 800),
  font('Tiro', 'TiroDevanagariHindi-Regular.ttf', 400),
].join('\n');

/* engine2 files in dependency order */
const eng2Files = ['timing.js', 'defs.js', 'bg.js', 'chars.js', 'core2.js'];
const js = eng2Files.map(f => `/* ---- engine2/${f} ---- */\n` + read(path.join(ENG, f))).join('\n');

/* timing also needs to be available as module for the browser */
const timingExport = `
/* make planTiming available globally */
if(typeof module !== 'undefined' && module.exports && module.exports.planTiming)
  window._planTiming = module.exports.planTiming;
`;

const html = `<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${(CFG.title || topic).replace(/</g, '')}</title>
<!-- Built by tools/build2.js from ${topic}/story2.js — Engine 2 -->
<!-- Fonts: Mukta & Tiro Devanagari Hindi (SIL OFL 1.1) -->
<style>
${fonts}
${read(path.join(ENG, 'engine2.css'))}
</style>
</head>
<body>
<script>
(function(){
/* ---- engine2 bundle ---- */
${js}
/* ---- ${topic}/story2.js ---- */
${story}
})();
</script>
</body>
</html>
`;

fs.writeFileSync(path.join(dir, 'index.html'), html);
const kb = (html.length / 1024).toFixed(0);
console.log(`built ${topic}/index.html (${kb} KB) and script.md — ${plan.shots.length} shots, ${plan.duration.toFixed(1)}s`);

/* print theme info */
if (CFG.theme) {
  console.log(`  theme: world=${CFG.theme.world}, feeling=${CFG.theme.feeling}`);
}
