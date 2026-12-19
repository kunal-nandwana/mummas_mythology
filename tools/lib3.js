/* Shared loader for the engine3 check tools (pacing-audit, story-lint, measure3, approve3).
   Runs <topic>/story.js against the engine in a stub sandbox (no browser needed) and returns the config and the timing plan. */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), ENG = path.join(ROOT, 'engine3');
const FILES = ['util.js', 'rig.js', 'body.js', 'cast.js', 'fx.js', 'paint.js', 'paintfig.js', 'paintscenes.js', 'paintlayers.js', 'paintlayers2.js', 'music.js', 'core.js'];
const read = f => fs.readFileSync(f, 'utf8');

function engine3Topics() {
  return fs.readdirSync(ROOT).filter(d => /-(short|long)-form(-v\d+)?$|^engine3-/.test(d) && fs.existsSync(path.join(ROOT, d, 'story.js')) && /VIDEO3\(/.test(read(path.join(ROOT, d, 'story.js')))).sort();
}

function loadStory(topic) {
  topic = topic.replace(/\/$/, '');
  const dir = path.join(ROOT, topic), storyFile = path.join(dir, 'story.js');
  if (!fs.existsSync(storyFile)) throw new Error(`${topic}/story.js not found`);
  const story = read(storyFile);
  if (!/VIDEO3\(/.test(story)) throw new Error(`${topic} is not an engine3 video (no VIDEO3 call)`);
  const js = FILES.map(f => read(path.join(ENG, f))).join('\n');
  let CFG = null;
  const ctx = { console, window: {}, document: { createElement: () => ({ getContext: () => ({}), style: {} }) } };
  vm.createContext(ctx);
  vm.runInContext(js.replace(/\bconst (W|H) =/g, 'var $1 =') + '\n;this.__x={planTiming,POSES,CAST,TONES,MOODS,FX};', ctx, { filename: 'engine3' });
  ctx.VIDEO3 = c => { CFG = c; };
  vm.runInContext(story, ctx, { filename: topic + '/story.js' });
  if (!CFG) throw new Error('story.js must call VIDEO3({...})');
  const X = ctx.__x, plan = X.planTiming(CFG);
  return { topic, dir, story, CFG, plan, X };
}

/* every moment the picture visibly changes inside a shot: pose acts, character swaps, layers that fade in */
function inShotEvents(sh, P, X) {
  const ev = [];
  (sh.cast || []).forEach(e => {
    (e.acts || []).forEach(a => { if (a[0] > 0.05 && a[0] < P.dur - 0.2) ev.push({ t: P.start + a[0], kind: 'pose' }); });
    (e.swap || []).forEach(w => { if (w.t > 0.05 && w.t < P.dur - 0.2) ev.push({ t: P.start + w.t, kind: 'swap' }); });
  });
  try {
    const layers = typeof sh.layers === 'function' ? sh.layers() : (sh.layers || []);
    layers.forEach(l => { if (l && Array.isArray(l.fade) && l.fade[0] > 0.3 && l.fade[0] < P.dur - 0.2) ev.push({ t: P.start + l.fade[0], kind: 'layer' }); });
  } catch (e) { /* layers need a real canvas for some helpers: skip them in the stub */ }
  return ev;
}

/* how much the camera moves in a shot: {moving:boolean, zoom: total zoom change, pan: focus travel in px} */
function camMotion(sh, autoCam) {
  const c = sh.cam;
  if (c === 'auto' || (c && c.auto) || ((!c || !c.keys) && autoCam && !(c && c.auto === false))) return { moving: true, auto: true, zoom: 0, pan: 0 };
  if (!c || !c.keys || c.keys.length < 2) return { moving: !!(c && (c.shake || c.roll)), zoom: 0, pan: 0 };
  let zoom = 0, pan = 0;
  for (let i = 1; i < c.keys.length; i++) { zoom += Math.abs(c.keys[i][3] - c.keys[i - 1][3]) / (c.keys[i - 1][3] || 1); pan += Math.hypot(c.keys[i][1] - c.keys[i - 1][1], c.keys[i][2] - c.keys[i - 1][2]); }
  return { moving: zoom > 0.015 || pan > 20, zoom, pan };
}

const median = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const pct = (a, p) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.max(0, Math.round(p * (s.length - 1))))]; };

/* fingerprint of what the owner approved: story.js and his script (not the engine, so engine updates don't void approvals) */
function approvalHash(dir) {
  const h = crypto.createHash('sha256');
  ['story.js', 'my-script.md'].forEach(f => { const p = path.join(dir, f); if (fs.existsSync(p)) { h.update(f + '\0'); h.update(fs.readFileSync(p)); } });
  return h.digest('hex');
}

module.exports = { ROOT, ENG, loadStory, engine3Topics, inShotEvents, camMotion, median, pct, approvalHash };
