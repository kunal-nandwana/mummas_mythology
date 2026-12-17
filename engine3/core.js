/* =====================================================================
   engine3/core.js: timing, camera, shot renderer, transitions, post effects,
   Hindi captions, controls and the music player. Widescreen 1920x1080.
   story.js calls VIDEO3({...}). window.__ENGINE.seek(t) draws one exact frame
   (used by screenshots and by the MP4 renderer).
   ===================================================================== */
const W = 1920, H = 1080;
/* Short (9:16) videos render the same 1920x1080 scene (no engine math changes) and show only a centred
   1080-wide vertical slice of it (CW x H), so every shot must keep its subject inside that centre column.
   Characters already stand on this x≈ (W-CW)/2 .. (W+CW)/2 column when a story.js sets up its cast that way. */
const CW = H * 9 / 16; /* 607.5 */
function tStrip(s) { return s.replace(/[.,!?'"‘’“”—\-–…:;।()]/g, ''); }
function tWords(line) { return (line || '').split(/\s+/).filter(w => w && !/^[—\-–…]+$/.test(w)); }

function planTiming(cfg) {
  const PACE = cfg.pace || (cfg.lang === 'en' ? 16 : 13), minShot = cfg.minShot || 2.2;
  const P = cfg.shots.map(s => { const w = tWords(s.line), wt = w.map(x => tStrip(x).length + 2), raw = w.length ? wt.reduce((a, b) => a + b, 0) / PACE + .5 : 2.2; return { w, wt, raw, fixed: s.dur || null }; });
  if (cfg.anchors) { /* {shotIndex:startTime, end:totalTime}: tap-synced cuts; shots between two anchors share the time by text length */
    const A = cfg.anchors, idx = Object.keys(A).map(k => k === 'end' ? P.length : +k).sort((a, b) => a - b), at = i => A[i] !== undefined ? A[i] : A.end;
    for (let a = 0; a < idx.length - 1; a++) { const i0 = idx[a], i1 = idx[a + 1], t0 = at(i0), t1 = at(i1); let w = 0; for (let i = i0; i < i1; i++) w += P[i].raw; for (let i = i0; i < i1; i++) P[i].fixed = Math.max(.6, (t1 - t0) * P[i].raw / w); }
    cfg.target = 0;
  }
  let scale = 1;
  if (cfg.target) for (let it = 0; it < 6; it++) { let fixed = 0, flex = 0; P.forEach(p => { if (p.fixed) fixed += p.fixed; else if (p.raw * scale < minShot) fixed += minShot; else flex += p.raw; }); if (flex <= 0) break; scale = Math.max(.4, (cfg.target - fixed) / flex); }
  let T = 0; const shots = [];
  P.forEach((p, i) => {
    const dur = p.fixed || Math.max(minShot, p.raw * scale), start = T; T += dur;
    const tot = p.wt.reduce((a, b) => a + b, 0) || 1, lead = .22, speak = Math.max(.6, dur - .6); let acc = 0;
    const words = p.w.map((w, k) => { const o = { text: w, t: start + lead + acc / tot * speak }; acc += p.wt[k]; o.e = start + lead + acc / tot * speak; return o; });
    shots.push({ i, start, end: T, dur, line: cfg.shots[i].line || '', words });
  });
  const ending = cfg.ending === undefined ? 3 : cfg.ending;
  return { shots, narrEnd: T, ending, duration: T + ending };
}

/* ------------------------------ canvases ------------------------------ */
let stage, cv, g, cvA, gA, cvB, gB, bloomCv, bloomG, grainCv, capEl, ui = {};
function mkCanvas(w = W, h = H) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

function evalCam(shot, t) {
  const c = shot._autoCam || (shot.cam && typeof shot.cam === 'object' ? shot.cam : {}), k = c.keys ? keyAt(c.keys.map(a => [a[0], [a[1], a[2], a[3]], a[4]]), t, [W / 2, H / 2, 1]) : [W / 2, H / 2, 1];
  let [fx, fy, Z] = Array.isArray(k) ? k : [W / 2, H / 2, 1];
  const sh = c.shake ? c.shake * (shot._shakeEnv ? shot._shakeEnv(t) : 1) : 0;
  if (sh) { fx += Math.sin(t * 47.3) * sh + Math.sin(t * 91.7) * sh * .5; fy += Math.cos(t * 53.1) * sh + Math.cos(t * 83.3) * sh * .5; }
  let roll = c.roll ? (Array.isArray(c.roll) ? keyAt(c.roll, t, 0) : c.roll) : 0;
  if (typeof CFG !== 'undefined' && CFG && CFG.handheld) { const hk = CFG.handheld === true ? 1 : CFG.handheld; fx += (Math.sin(t * .9 + 1) * 3.4 + Math.sin(t * 2.3) * 1.2) * hk; fy += (Math.cos(t * .7) * 2.8 + Math.cos(t * 1.9) * 1) * hk; roll += Math.sin(t * .5) * .16 * hk; }
  const dof = c.dof ? (Array.isArray(c.dof) ? keyAt(c.dof, t, 0) : c.dof) : 0;
  return { fx, fy, Z, roll, dof, focus: c.focus ?? .6 };
}
function applyLayerTransform(gg, cam, d) {
  const rel = d / .6, pf = .12 + .88 * rel, Zl = Math.pow(cam.Z, .3 + .7 * rel);
  gg.translate(W / 2, H / 2); if (cam.roll) gg.rotate(cam.roll * (.5 + .5 * rel) * Math.PI / 180); gg.scale(Zl, Zl);
  gg.translate(-(W / 2 + (cam.fx - W / 2) * pf), -(H / 2 + (cam.fy - H / 2) * pf));
}
function val(v, t, dflt) { return Array.isArray(v) ? keyAt(v, t, dflt) : (v === undefined ? dflt : v); }

function swapForms(e, t) {
  if (!e.swap || !e.swap.length) return [[e.c, 1]];
  let cur = e.c, prev = null, k = 1;
  for (const w of e.swap) { if (t >= w.t) { prev = cur; cur = w.c; k = clamp((t - w.t) / Math.max(.01, w.dur ?? .5)); } }
  return k >= 1 || !prev ? [[cur, 1]] : [[prev, 1 - EASE.io(k)], [cur, EASE.io(k)]];
}
function castItem(e) {
  return { d: e.d ?? .6, blur: e.blur, draw(gg, t) {
    const pop = e.pop !== undefined, x = val(e.x, t, 0), y = val(e.y, t, 0), s = val(e.s, t, 1) * (pop ? .86 + .14 * EASE.spring(clamp((t - e.pop) / .6)) : 1), al = val(e.alpha, t, 1) * (pop ? clamp((t - e.pop) / .16) : 1), rot = val(e.rot, t, 0), ol = e.outline ?? ((typeof CFG !== 'undefined' && CFG && CFG.outline) || 0);
    if (al <= .004) return;
    const pose = poseAt(e, t), wk = Array.isArray(e.walk) ? keyAt(e.walk, t, 0) : (e.walk ? 1 : 0);
    const st = { t: e.still ? (e.tOff || 0) : t + (e.tOff || 0), pose, walkAmt: wk, walkPh: t * (e.walkSpeed || 6.2), alpha: al, talk: !!e.talk && (e.talk === true || e.talk.some(([a, b]) => t >= a && t <= b)), props: e.props, blink: 0, hdx0: 0, mark: val(e.mark, t, 0), cover: val(e.cover, t, 0), opt: e.opt };
    /* swap: [{t,c,dur}] turns this actor into another character with a cross-fade (disguise, shape-shift); sil: {color,a} paints the actor as a flat silhouette */
    const forms = swapForms(e, t), silA = e.sil ? val(e.sil.a, t, 1) : 0;
    if (e.hdx !== undefined) pose.hdx = val(e.hdx, t, 0);
    gg.save(); gg.translate(x, y); gg.scale((e.flip ? -1 : 1) * s, s); if (rot) gg.rotate(rot * Math.PI / 180);
    if (e.shadow !== false && !e.c.seated && !e.c.custom) { const sr = 170 * (e.c.sw ? e.c.sw / 90 : 1), sg = gg.createRadialGradient(0, 0, 10, 0, 0, sr); sg.addColorStop(0, 'rgba(0,0,0,.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); gg.save(); gg.scale(1, .16); gg.fillStyle = sg; gg.beginPath(); gg.arc(0, 0, sr, 0, TAU); gg.fill(); gg.restore(); }
    if (e.glow) { const ga = val(e.glow.a, t, .35), rg = gg.createRadialGradient(0, -330, 40, 0, -330, e.glow.r || 420); rg.addColorStop(0, rgba(e.glow.color || '#fff0c0', ga)); rg.addColorStop(1, rgba(e.glow.color || '#fff0c0', 0)); gg.globalCompositeOperation = 'lighter'; gg.fillStyle = rg; gg.fillRect(-600, -900, 1200, 1200); gg.globalCompositeOperation = 'source-over'; }
    const draw1 = (target, c) => { if (c.custom) c.custom(target, c, st); else drawCharacter(target, c, st); };
    const draw = target => { if (forms.length === 1) draw1(target, forms[0][0]); else forms.forEach(([c, a]) => { if (a <= .004) return; target.save(); target.globalAlpha *= a; draw1(target, c); target.restore(); }); };
    if (silA > .004) { const oc = castItem._os || (castItem._os = mkCanvas(1600, 1500)), og = oc.getContext('2d'); og.setTransform(1, 0, 0, 1, 0, 0); og.clearRect(0, 0, 1600, 1500); og.translate(800, 1300); og.globalCompositeOperation = 'source-over'; draw(og);
      og.save(); og.globalCompositeOperation = 'source-atop'; og.globalAlpha = silA; og.fillStyle = e.sil.color || '#05070d'; og.fillRect(-800, -1300, 1600, 1500); og.restore();
      gg.globalAlpha = al; gg.drawImage(oc, -800, -1300); gg.globalAlpha = 1; }
    else if (ol > 0 || al < .995) { const oc = castItem._oc || (castItem._oc = mkCanvas(1600, 1500)), og = oc.getContext('2d'); og.setTransform(1, 0, 0, 1, 0, 0); og.clearRect(0, 0, 1600, 1500); og.translate(800, 1300); draw(og);
      if (ol > 0) { const o2 = castItem._os2 || (castItem._os2 = mkCanvas(1600, 1500)), sg = o2.getContext('2d'); sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, 1600, 1500); sg.drawImage(oc, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = e.outlineCol || '#140c08'; sg.fillRect(0, 0, 1600, 1500); sg.globalCompositeOperation = 'source-over'; gg.globalAlpha = al; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; gg.drawImage(o2, -800 + Math.cos(a) * ol, -1300 + Math.sin(a) * ol); } }
      gg.globalAlpha = al; gg.drawImage(oc, -800, -1300); gg.globalAlpha = 1; }
    else draw(gg);
    gg.restore();
  } };
}

/* autoCam (opt-in): a slow, deterministic camera move for shots that have no cam keys, so no shot is ever static.
   VIDEO3({autoCam:true}) turns it on for every shot without keys; a shot can use cam:'auto' to ask for it, or cam:{auto:false} to opt out.
   Pattern by shot number: even shots push in, odd shots pull out; every 3rd shot is pure zoom, then it rises, then it sinks.
   Zoom stays >= 1 and the sideways/vertical drift stays inside the margin the zoom creates, so no black edges appear. */
function autoCamFor(cfg, i) {
  const s = cfg.shots[i], c = s.cam;
  if (c && typeof c === 'object' && (c.keys || c.auto === false)) return null;
  if (!(cfg.autoCam || c === 'auto' || (c && c.auto))) return null;
  const P = PLAN.shots[i], d = (P ? P.dur : 3) + 1, z = Math.min(.16, .023 * d), z0 = i % 2 ? 1 + z : 1, z1 = i % 2 ? 1 : 1 + z;
  const room = (H / 2) * (1 - 1 / (1 + z)) * .8, dir = [0, -1, 1][i % 3], dy = dir * Math.min(room, 38), y0 = H / 2 - dy / 2, y1 = H / 2 + dy / 2;
  return Object.assign({}, typeof c === 'object' ? c : {}, { keys: [[0, W / 2, y0, z0, 'lin'], [d, W / 2, y1, z1, 'lin']] });
}

/* shot = prepared on first use */
function prepShot(cfg, i) {
  const s = cfg.shots[i]; if (s._items) return s;
  s._autoCam = autoCamFor(cfg, i);
  const layers = typeof s.layers === 'function' ? s.layers() : (s.layers || []);
  s._items = layers.concat((s.cast || []).map(castItem));
  s._items.forEach((it, k) => it._k = k);
  s._items.sort((a, b) => (a.d - b.d) || (a._k - b._k));
  return s;
}
function renderShot(gg, cfg, i, t) {
  const s = prepShot(cfg, i), cam = evalCam(s, t), T = TONES[s.tone] || TONES.night;
  gg.save(); gg.fillStyle = '#000'; gg.fillRect(0, 0, W, H);
  for (const it of s._items) {
    gg.save(); if (!it.screen) applyLayerTransform(gg, cam, it.d);
    const bl = (cam.dof ? Math.abs(it.d - cam.focus) * cam.dof * 26 : 0) + (typeof it.blur === 'function' ? it.blur(t) : (it.blur || 0));
    if (bl > .4) gg.filter = `blur(${bl.toFixed(1)}px)`;
    if (it.alpha !== undefined || it.fade) { const a = it.fade ? clamp((t - it.fade[0]) / Math.max(.01, it.fade[1] - it.fade[0])) * (it.fade[2] === undefined ? 1 : 1) : it.alpha; gg.globalAlpha = a; }
    it.draw(gg, t, cam); gg.restore();
  }
  /* tone grade */
  if (s.grade) { gg.save(); gg.globalCompositeOperation = s.grade.mode || 'soft-light'; gg.fillStyle = rgba(s.grade.color, s.grade.a ?? .35); gg.fillRect(0, 0, W, H); gg.restore(); }
  gg.restore();
}

/* ------------------------------ transitions ------------------------------ */
const TR_DUR = { fade: .8, dip: 1.1, flash: .55, whip: .5, wipe: .9, iris: .95, zoom: .75, cut: 0, glow: 1.0, slit: 1.2 };
function composite(main, A, B, k, type, shot) {
  main.save();
  if (type === 'fade' || type === 'glow') { main.drawImage(A, 0, 0); main.globalAlpha = 1 - EASE.io(k); main.drawImage(B, 0, 0); if (type === 'glow') { main.globalAlpha = Math.sin(k * Math.PI) * .5; main.globalCompositeOperation = 'lighter'; main.fillStyle = '#ffe9b0'; main.fillRect(0, 0, W, H); } }
  else if (type === 'dip' || type === 'flash') { const col = type === 'flash' ? '#fff3d0' : '#000'; if (k < .5) { main.drawImage(B, 0, 0); main.globalAlpha = EASE.in(k * 2); } else { main.drawImage(A, 0, 0); main.globalAlpha = EASE.out(1 - (k - .5) * 2); } main.fillStyle = col; main.fillRect(0, 0, W, H); }
  else if (type === 'whip') { const e = EASE.cub(k); for (let j = 0; j < 5; j++) { const o = (j - 2) * 38 * Math.sin(k * Math.PI); main.globalAlpha = j === 2 ? 1 : .35; main.drawImage(B, -e * W + o, 0); main.drawImage(A, (1 - e) * W + o, 0); } }
  else if (type === 'wipe') { main.drawImage(B, 0, 0); const x = EASE.io(k) * (W + 300) - 150; main.save(); main.beginPath(); main.rect(0, 0, x, H); main.clip(); main.drawImage(A, 0, 0); main.restore(); const gr = main.createLinearGradient(x - 150, 0, x + 150, 0); gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(.5, 'rgba(255,240,200,.25)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); main.fillStyle = gr; main.fillRect(x - 150, 0, 300, H); }
  else if (type === 'iris') { main.drawImage(B, 0, 0); const [cx, cy] = shot.trAt || [W / 2, H / 2], R = EASE.io(k) * Math.hypot(W, H); main.save(); main.beginPath(); main.arc(cx, cy, R, 0, TAU); main.clip(); main.drawImage(A, 0, 0); main.restore(); main.strokeStyle = 'rgba(255,235,180,.5)'; main.lineWidth = 4; main.beginPath(); main.arc(cx, cy, R, 0, TAU); main.stroke(); }
  else if (type === 'slit') { /* light-slit reveal: the old shot (B) dims to black, a bright vertical slit opens in the middle and widens to show the new shot (A), which pulls back from 1.07x */
    if (k < .22) { main.drawImage(B, 0, 0); main.fillStyle = '#000'; main.globalAlpha = EASE.in(k / .22); main.fillRect(0, 0, W, H); }
    else {
      main.fillStyle = '#000'; main.fillRect(0, 0, W, H);
      const e = EASE.io((k - .22) / .78), hw = 3 + Math.pow(e, 1.6) * (W / 2 + 80), sc = 1.07 - .07 * e;
      main.save(); main.beginPath(); main.rect(W / 2 - hw, 0, hw * 2, H); main.clip(); main.translate(W / 2, H / 2); main.scale(sc, sc); main.translate(-W / 2, -H / 2); main.drawImage(A, 0, 0); main.restore();
      const ga = (1 - e * .85) * .95; main.globalCompositeOperation = 'lighter';
      [-1, 1].forEach(sd => { const x = W / 2 + sd * hw, gr = main.createLinearGradient(x, 0, x + sd * 70, 0); gr.addColorStop(0, `rgba(255,238,196,${ga})`); gr.addColorStop(1, 'rgba(255,238,196,0)'); main.fillStyle = gr; main.fillRect(sd < 0 ? x - 70 : x, 0, 70, H); });
    }
  }
  else if (type === 'zoom') { const e = EASE.io(k); main.drawImage(A, 0, 0); main.globalAlpha = 1 - e; main.translate(W / 2, H / 2); const z = 1 + e * 1.4; main.scale(z, z); main.translate(-W / 2, -H / 2); main.drawImage(B, 0, 0); }
  else main.drawImage(A, 0, 0);
  main.restore();
}

/* ------------------------------ post ------------------------------ */
function post(main, t, plan, cfg, shot) {
  /* bloom */
  bloomG.clearRect(0, 0, 480, 270); bloomG.drawImage(cv, 0, 0, 480, 270);
  main.save(); main.globalCompositeOperation = 'screen'; main.globalAlpha = (shot && shot.bloom) ?? .22; main.filter = 'blur(10px)'; main.drawImage(bloomCv, -20, -20, W + 40, H + 40); main.restore();
  /* caption scrim: a soft dark floor under the text so lines stay readable over any background */
  { const sg = main.createLinearGradient(0, H - 300, 0, H); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(1, `rgba(0,0,0,${(shot && shot.scrim) ?? .5})`); main.fillStyle = sg; main.fillRect(0, H - 300, W, 300); }
  /* vignette */
  const vg = main.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, H * 1.05); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${(shot && shot.vignette) ?? .62})`); main.fillStyle = vg; main.fillRect(0, 0, W, H);
  /* grain */
  main.save(); main.globalAlpha = .07; const f = Math.floor(t * 24), ox = (f * 97) % 256, oy = (f * 53) % 256; main.globalCompositeOperation = 'overlay'; main.translate(-ox, -oy); main.fillStyle = main.createPattern(grainCv, 'repeat'); main.fillRect(0, 0, W + 256, H + 256); main.restore();
  /* start / end fades */
  const fi = clamp(t / (cfg.fadeIn ?? 1.1)); if (fi < 1) { main.fillStyle = `rgba(0,0,0,${1 - EASE.out(fi)})`; main.fillRect(0, 0, W, H); }
  const toEnd = plan.duration - t, fo = clamp(toEnd / (plan.ending * .8 || 1)); if (plan.ending > 0 && fo < 1) { main.fillStyle = `rgba(0,0,0,${1 - fo})`; main.fillRect(0, 0, W, H); }
}

/* ------------------------------ frame ------------------------------ */
let CFG, PLAN, curShot = -1;
function shotAt(t) { let i = 0; for (; i < PLAN.shots.length; i++) if (t < PLAN.shots[i].end) return i; return PLAN.shots.length - 1; }
function drawFrame(t) {
  t = clamp(t, 0, PLAN.duration - .001);
  const i = shotAt(t), P = PLAN.shots[i], local = t - P.start, s = CFG.shots[i];
  const type = s.tr || (i === 0 ? 'cut' : 'fade'), trd = s.trDur ?? TR_DUR[type] ?? .8;
  if (i > 0 && type !== 'cut' && local < trd) {
    const pi = i - 1, pl = local + PLAN.shots[pi].dur;
    renderShot(gA, CFG, i, local); renderShot(gB, CFG, pi, pl);
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H); composite(g, cvA, cvB, local / trd, type, s);
  } else renderShot(g, CFG, i, local);
  if (CFG.paint && typeof PT !== 'undefined') PT.apply(g, t, CFG, s, local); /* painted pack: oil-paint filter + canvas texture (opt-in) */
  post(g, t, PLAN, CFG, s);
  updateCaption(t, i, local);
  curShot = i;
}
function updateCaption(t, i, local) {
  const P = PLAN.shots[i], s = CFG.shots[i];
  if (CFG._noText || s.nocap || !P.words.length) { capEl.style.opacity = 0; return; }
  if (capEl._shot !== i) { capEl.innerHTML = P.words.map((w, k) => `<span data-k="${k}">${w.text}</span>`).join(' '); capEl._shot = i; capEl._spans = [...capEl.children]; }
  const a = Math.min(clamp(local / .3), clamp((P.dur - local) / .3)); capEl.style.opacity = a; if (s.capY !== undefined) { capEl.style.top = s.capY + 'px'; capEl.style.bottom = 'auto'; } else { capEl.style.top = 'auto'; capEl.style.bottom = ''; }
  /* capCurrent:true in VIDEO3 also marks the word being spoken right now (class "cur", gold) */
  const cur = CFG.capCurrent;
  capEl._spans.forEach((sp, k) => { const on = t >= P.words[k].t, c = cur && on && t < P.words[k].e, cls = c ? 'on cur' : on ? 'on' : ''; if (sp._cls !== cls) { sp._cls = cls; sp.className = cls; } });
}

/* ------------------------------ boot ------------------------------ */
let playing = false, tNow = 0, tStart = 0, tBase = 0, actx = null, musicBuf = null, srcNode = null, gainNode = null, muted = false;
function fit() {
  if (CFG && CFG.format === 'short') { const k = Math.min(innerWidth / CW, innerHeight / H); stage.style.transform = `translate(-50%,-50%) scale(${k})`; }
  else { const k = Math.min(innerWidth / W, innerHeight / H); stage.style.transform = `translate(-50%,-50%) scale(${k})`; }
}
function startAudio(at) {
  if (!musicBuf || muted || CFG._noMusic) return; stopAudio(); actx = actx || new (window.AudioContext || window.webkitAudioContext)();
  srcNode = actx.createBufferSource(); srcNode.buffer = musicBuf; gainNode = actx.createGain(); gainNode.gain.value = CFG.musicVol ?? 1; srcNode.connect(gainNode).connect(actx.destination); srcNode.start(0, clamp(at, 0, musicBuf.duration - .01));
}
function stopAudio() { try { srcNode && srcNode.stop(); } catch (e) { } srcNode = null; }
function play() { if (playing) return; if (tNow >= PLAN.duration - .05) tNow = 0; playing = true; tBase = tNow; tStart = performance.now(); if (actx && actx.state === 'suspended') actx.resume(); startAudio(tNow); ui.play && (ui.play.textContent = '❚❚'); loop(); }
function pause() { playing = false; stopAudio(); ui.play && (ui.play.textContent = '▶'); }
function seekTo(t) { tNow = clamp(t, 0, PLAN.duration); tBase = tNow; tStart = performance.now(); drawFrame(tNow); if (playing) startAudio(tNow); if (ui.bar) ui.bar.value = tNow / PLAN.duration * 1000; if (ui.time) ui.time.textContent = fmtT(tNow) + ' / ' + fmtT(PLAN.duration); }
const fmtT = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function loop() { if (!playing) return; tNow = tBase + (performance.now() - tStart) / 1000; if (tNow >= PLAN.duration) { tNow = PLAN.duration; pause(); } drawFrame(tNow); if (ui.bar) { ui.bar.value = tNow / PLAN.duration * 1000; ui.time.textContent = fmtT(tNow) + ' / ' + fmtT(PLAN.duration); } if (playing) requestAnimationFrame(loop); }

function VIDEO3(cfg) {
  CFG = cfg; const q = new URLSearchParams(location.search), render = q.has('render');
  if (q.has('target') && +q.get('target') > 5) { cfg.target = +q.get('target'); cfg.minShot = 1.3; } /* render3 passes the voice length */
  if (q.has('anchors')) { try { cfg.anchors = JSON.parse(q.get('anchors')); } catch (e) { } }
  PLAN = planTiming(cfg);
  CFG._noText = q.has('notext'); CFG._noMusic = q.has('nomusic') || render || cfg.music === false; /* music:false = no music track at all (the owner adds his own) */
  document.title = cfg.title || 'Mumma\'s Mythology';
  stage = document.createElement('div'); stage.id = 'stage'; document.body.appendChild(stage);
  if (cfg.format === 'short') { stage.style.width = CW + 'px'; stage.style.height = H + 'px'; stage.style.left = '50%'; stage.setAttribute('data-short', '1'); }
  cv = mkCanvas(); cv.id = 'cv'; if (cfg.format === 'short') cv.style.left = -(W - CW) / 2 + 'px'; stage.appendChild(cv); g = cv.getContext('2d');
  cvA = mkCanvas(); gA = cvA.getContext('2d'); cvB = mkCanvas(); gB = cvB.getContext('2d'); bloomCv = mkCanvas(480, 270); bloomG = bloomCv.getContext('2d');
  grainCv = mkCanvas(256, 256); { const gg = grainCv.getContext('2d'), id = gg.createImageData(256, 256), r = rng(99); for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (r() - .5) * 200; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } gg.putImageData(id, 0, 0); }
  capEl = document.createElement('div'); capEl.id = 'cap'; stage.appendChild(capEl);
  fit(); addEventListener('resize', fit);
  if (!render && !q.has('clean')) buildUI();
  const ready = (async () => {
    await document.fonts.ready; try { await Promise.all([document.fonts.load('56px Tiro'), document.fonts.load('700 56px Mukta')]); } catch (e) { }
    if (!CFG._noMusic && typeof buildMusic === 'function') { try { musicBuf = await buildMusic(CFG, PLAN); } catch (e) { console.error('music failed', e); } }
    if (ui.status) ui.status.textContent = '';
    const sh = +q.get('shot'); let t0 = q.has('t') ? +q.get('t') : (sh ? PLAN.shots[Math.min(PLAN.shots.length, sh) - 1].start : 0);
    seekTo(t0); if (ui.splash) ui.splash.style.display = 'flex'; return true;
  })();
  window.__ENGINE = { seek: t => { seekTo(t); return true; }, ready, get duration() { return PLAN.duration; }, plan: PLAN, cfg: CFG, drawFrame, musicBuffer: () => musicBuf, buildMusic: typeof buildMusic === 'function' ? buildMusic : null, setMuted: m => { muted = m; } };
  window.__ENGINE.musicWav = async () => { await ready; if (!musicBuf) return null; return wavBytes(musicBuf); };
}
function buildUI() {
  const bar = document.createElement('div'); bar.id = 'ui'; bar.innerHTML = `<button id="pl">▶</button><input id="br" type="range" min="0" max="1000" value="0"><span id="tm">0:00</span><button id="mu">♪</button><span id="st">${CFG._noMusic ? '' : 'Making music…'}</span>`; document.body.appendChild(bar);
  ui.play = bar.querySelector('#pl'); ui.bar = bar.querySelector('#br'); ui.time = bar.querySelector('#tm'); ui.status = bar.querySelector('#st');
  ui.play.onclick = () => playing ? pause() : play(); ui.bar.oninput = () => seekTo(ui.bar.value / 1000 * PLAN.duration);
  bar.querySelector('#mu').onclick = () => { muted = !muted; if (muted) stopAudio(); else if (playing) startAudio(tNow); };
  const sp = document.createElement('div'); sp.id = 'splash'; sp.innerHTML = '<div><div class="t">▶</div><div class="s">Click to play (sound on)</div></div>'; document.body.appendChild(sp); ui.splash = sp; sp.style.display = 'none';
  sp.onclick = () => { sp.style.display = 'none'; actx = actx || new (window.AudioContext || window.webkitAudioContext)(); play(); };
  addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); playing ? pause() : play(); } if (e.code === 'ArrowRight') seekTo(tNow + 2); if (e.code === 'ArrowLeft') seekTo(tNow - 2); if (e.key === 'm') bar.querySelector('#mu').click(); });
}
function wavBytes(buf) {
  const n = buf.length, ch = buf.numberOfChannels, sr = buf.sampleRate, out = new DataView(new ArrayBuffer(44 + n * ch * 2)); const w = (o, s) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); out.setUint32(4, 36 + n * ch * 2, true); w(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, ch, true); out.setUint32(24, sr, true); out.setUint32(28, sr * ch * 2, true); out.setUint16(32, ch * 2, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, n * ch * 2, true);
  const chs = []; for (let c = 0; c < ch; c++) chs.push(buf.getChannelData(c)); let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const v = clamp(chs[c][i], -1, 1); out.setInt16(o, v * 32767, true); o += 2; }
  return new Uint8Array(out.buffer);
}
