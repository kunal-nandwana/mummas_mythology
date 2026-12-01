/* =====================================================================
   ENGINE 2 — CORE2.js
   The runtime stage driver. Called when story2.js runs VIDEO2({...}).

   WHAT'S NEW vs engine v1:
   - Characters rendered as detailed path illustrations (chars.js)
   - 4 depth layers with Gaussian blur (sky/far/mid/art)
   - Atmospheric fog band at ground level
   - Rim glow on every character (archetype-matched colour)
   - Cinematic vignette + film grain overlay
   - Smooth slow camera breathe (handheld) on every shot
   - Story theme block drives music composition

   STORY API (story2.js):
     VIDEO2({
       title:    'अरुणासुर और भ्रामरी देवी',
       format:   'short',   // 'short' = 1080×1920, 'long' = 1920×1080
       target:   54,        // seconds
       theme: {
         world:   'celestial', // forest|celestial|battle|interior|cosmic|temple
         feeling: 'tension',   // melancholy|devotion|tension|wonder|triumph|grief
         tempo:   'slow',
       },
       shots: [ SHOT, ... ]
     })

     SHOT: {
       line:    'Hindi narration',
       dur:     optional fixed duration in seconds,
       scene:   'scene-name',          // for scene music
       mood:    'calm|anger|sad|divine|hope|shock',
       cam:     {keys:[[t,x,y,zoom],...]} | 'in'|'out'|'still',
       sky:     ()=>'<svg...>',         // sky layer (blurred 22px)
       far:     ()=>'<svg...>',         // far layer (blurred 14px)
       mid:     ()=>'<svg...>',         // mid layer (blurred 6px)
       art:     ()=>'<svg...>',         // art layer (no blur)
       near:    ()=>'<svg...>',         // near layer (no blur, in front)
       cast:    [{c: CH_WARRIOR, x:270, y:860, s:1.1, expr:'calm', pose:'stand'}],
       tr:      'fade'|'dissolve'|'wipe'|'iris'|'whip'|'flash',
       trAt:    [cx, cy],               // iris centre
       shake:   [startT, dur, amp],
       focus:   {at, sound, dur, duck},
       capTop:  number,                 // caption Y (default 820)
       nocap:   bool,
     }
   ===================================================================== */

function VIDEO2(cfg) {
  /* ── SETUP ─────────────────────────────────────────── */
  const LONG = cfg.format === 'long';
  const W = LONG ? 960 : 540, H = LONG ? 540 : 960;
  document.documentElement.style.setProperty('--W', W + 'px');
  document.documentElement.style.setProperty('--H', H + 'px');

  const qs = new URLSearchParams(location.search);
  const RENDER = qs.has('render'), NOTEXT = qs.has('notext');
  document.title = cfg.title || "Mumma's Mythology";

  document.body.innerHTML = `
<div id="e2wrap">
  <div id="e2stage">
    <svg id="e2defs" width="0" height="0" style="position:absolute"></svg>
    <div id="e2scenes"></div>
    <svg id="e2overlay" viewBox="0 0 ${W} ${H}" style="position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none"></svg>
    <svg id="e2trfx" viewBox="0 0 ${W} ${H}" style="position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none"></svg>
    <div id="e2grain"></div>
    <div id="e2vignette"></div>
    <div id="e2cap"></div>
    <div id="e2shade"></div>
  </div>
</div>`;

  const $ = id => document.getElementById(id);
  $('e2defs').innerHTML = E2_DEFS; // from defs.js

  /* ── TIMING ────────────────────────────────────────── */
  const SY = window.__SYNC || null;
  if (SY && SY.durs) {
    cfg.shots = cfg.shots.map((s, i) =>
      SY.durs[i] > 0 ? Object.assign({}, s, { dur: SY.durs[i], speech: SY.speech?.[i] }) : s);
  }
  const plan = planTiming(cfg);
  const SH = cfg.shots.map((s, i) => Object.assign({}, s, plan.shots[i]));
  const DURATION = plan.duration + (plan.ending || 0);
  const CAPTOP = cfg.captionTop || 820;

  /* ── BUILD SHOTS ───────────────────────────────────── */
  const scenesEl = $('e2scenes');
  const capEl = $('e2cap');
  const KEY = cfg.keywords || [];
  capEl.style.top = CAPTOP + 'px';

  SH.forEach((sc, si) => {
    /* render characters */
    const castSvg = (sc.cast || []).map(entry => renderChar(entry)).join('');

    /* build layer SVGs */
    const layerSvg = `
<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
  <!-- SKY layer: blurred 22px -->
  <g class="e2layer" data-blur="22" data-parallax=".25">
    ${sc.sky ? sc.sky() : `<rect width="${W}" height="${H}" fill="url(#e2SkyNight)"/>`}
  </g>
  <!-- FAR layer: blurred 14px -->
  <g class="e2layer" data-blur="14" data-parallax=".55">
    ${sc.far ? sc.far() : ''}
  </g>
  <!-- MID layer: blurred 6px -->
  <g class="e2layer" data-blur="6" data-parallax=".80">
    ${sc.mid ? sc.mid() : ''}
  </g>
  <!-- ART layer: no blur — characters + foreground -->
  <g class="e2layer" data-blur="0" data-parallax="1">
    ${sc.art ? sc.art() : ''}
    ${castSvg}
  </g>
  <!-- NEAR layer: in front of characters -->
  <g class="e2layer" data-blur="0" data-parallax="1.35">
    ${sc.near ? sc.near() : ''}
  </g>
  <!-- title overlay -->
  ${sc.title ? `<text x="${W / 2}" y="${sc.title.y || 160}" text-anchor="middle"
    font-family="Mukta,sans-serif" font-weight="800" font-size="${sc.title.size || 72}"
    fill="${sc.title.color || '#f0d070'}" paint-order="stroke"
    stroke="#18100c" stroke-width="${Math.round((sc.title.size || 72) * 0.09)}" stroke-linejoin="round"
    data-a="fadein:${sc.title.delay || 0.5}:.6">${sc.title.text || ''}</text>` : ''}
</svg>`;

    const div = document.createElement('div');
    div.className = 'e2scene';
    div.innerHTML = layerSvg;
    scenesEl.appendChild(div);
    sc.el = div;

    /* store layer elements for parallax/blur */
    sc.layers = [...div.querySelectorAll('.e2layer')].map(el => ({
      el,
      blur: parseFloat(el.dataset.blur || 0),
      parallax: parseFloat(el.dataset.parallax || 1),
    }));

    /* collect animated elements */
    sc.anims = [...div.querySelectorAll('[data-a]')].map(el => {
      const p = el.dataset.a.split(':');
      return { el, type: p[0], a: p.slice(1).map(Number), ph: (si * 1.37 + p[0].length * 0.23) % 6.28 };
    });

    /* captions */
    if (!sc.nocap && !NOTEXT && sc.words && sc.words.length) {
      const chunks = captionChunks(sc.words, cfg.captionChars || 30);
      sc.chunks = chunks.map(ch => {
        const el = document.createElement('div');
        el.className = 'e2chunk';
        ch.forEach(w => {
          const sp = document.createElement('span');
          sp.className = 'e2w' + (KEY.some(k => tStrip(w.text).includes(k)) ? ' e2hl' : '');
          sp.textContent = w.text;
          w.el = sp;
          el.appendChild(sp);
          el.appendChild(document.createTextNode(' '));
        });
        capEl.appendChild(el);
        return { el, words: ch, t: ch[0].t };
      });
    } else {
      sc.chunks = [];
    }
  });

  /* ── CAMERA ────────────────────────────────────────── */
  const CX = W / 2, CY = H / 2;
  const HAND = cfg.handheld === undefined ? 0.5 : cfg.handheld;

  const easeIO = k => { k = Math.max(0, Math.min(1, k)); return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; };
  const easeSnap = k => { k = Math.max(0, Math.min(1, k)); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };

  const CAM_PRESETS = {
    in:    { from: [CX, CY, 1.0], to: [CX, CY, 1.1] },
    out:   { from: [CX, CY, 1.1], to: [CX, CY, 1.0] },
    still: { from: [CX, CY, 1.02], to: [CX, CY, 1.02] },
  };

  function camState(sc, lt, t) {
    let x, y, z;
    const c = typeof sc.cam === 'object' ? sc.cam : (CAM_PRESETS[sc.cam] || CAM_PRESETS.in);
    if (c.keys) {
      const K = c.keys;
      let i = 0;
      while (i + 1 < K.length && K[i + 1][0] <= lt) i++;
      if (i + 1 >= K.length) { [, x, y, z] = K[K.length - 1]; }
      else {
        const a = K[i], b = K[i + 1];
        const u = (lt - a[0]) / (b[0] - a[0]);
        const k = b[4] === 'snap' ? easeSnap(u) : easeIO(u);
        x = lerp(a[1], b[1], k); y = lerp(a[2], b[2], k); z = lerp(a[3], b[3], k);
      }
    } else {
      const k = easeIO(Math.max(0, Math.min(1, lt / sc.dur)));
      x = lerp(c.from[0], c.to[0], k);
      y = lerp(c.from[1], c.to[1], k);
      z = lerp(c.from[2], c.to[2], k);
    }
    /* shake */
    if (sc.shake) {
      const [st, du, amp] = sc.shake;
      const e = Math.max(0, Math.min(1, (lt - st) / du));
      if (e > 0 && e < 1) { x += Math.sin(lt * 68) * amp * (1 - e); y += Math.cos(lt * 55) * amp * (1 - e); }
    }
    /* handheld breathe */
    if (HAND) {
      x += Math.sin(t * 0.79) * HAND * 1.3 + Math.sin(t * 2.2) * HAND * 0.3;
      y += Math.cos(t * 0.65) * HAND * 1.1 + Math.sin(t * 1.9) * HAND * 0.25;
    }
    /* clamp */
    const mx = W / 2 / z, my = H / 2 / z;
    x = Math.max(mx, Math.min(W - mx, x));
    y = Math.max(my, Math.min(H - my, y));
    return { x, y, z };
  }

  /* ── MOOD GRADE ────────────────────────────────────── */
  const MOOD_GRADES = {
    calm:   { sat: '1.02', bri: '1',    con: '1.03' },
    divine: { sat: '1.06', bri: '1.02', con: '1.04' },
    hope:   { sat: '1.08', bri: '1.04', con: '1.04' },
    anger:  { sat: '1.2',  bri: '.92',  con: '1.18' },
    sad:    { sat: '.68',  bri: '.90',  con: '1.06' },
    shock:  { sat: '.72',  bri: '1.05', con: '1.22' },
  };
  function applyMood(sc) {
    const m = MOOD_GRADES[sc.mood] || MOOD_GRADES.calm;
    scenesEl.style.filter = `saturate(${m.sat}) brightness(${m.bri}) contrast(${m.con})`;
  }

  /* ── TRANSITIONS ────────────────────────────────────── */
  const TRDUR = { fade: 0.5, dissolve: 1.0, wipe: 0.55, iris: 0.7, whip: 0.4, flash: 0.3 };
  const trfxEl = $('e2trfx');

  function applyTransition(sc, lt) {
    if (!sc.tr || !TRDUR[sc.tr]) { trfxEl.style.display = 'none'; return; }
    const d = TRDUR[sc.tr];
    const p = Math.max(0, Math.min(1, lt / d));
    const e = easeIO(p);
    if (p >= 1) { trfxEl.style.display = 'none'; return; }
    trfxEl.style.display = 'block';
    if (sc.tr === 'fade' || sc.tr === 'dissolve') {
      trfxEl.innerHTML = `<rect width="${W}" height="${H}" fill="#0a0a0e" opacity="${(1 - e).toFixed(3)}"/>`;
    } else if (sc.tr === 'flash') {
      trfxEl.innerHTML = `<rect width="${W}" height="${H}" fill="#f0eed8" opacity="${(Math.sin(Math.PI * p)).toFixed(3)}"/>`;
    } else if (sc.tr === 'whip') {
      trfxEl.innerHTML = `<rect width="${W}" height="${H}" fill="#0a0a0e" opacity="${(Math.sin(Math.PI * p) * 0.6).toFixed(3)}"/>`;
    } else if (sc.tr === 'iris') {
      const c = sc.trAt || [W / 2, H * 0.4];
      const r = e * Math.hypot(W, H);
      trfxEl.innerHTML = `<defs><clipPath id="irisClip"><circle cx="${c[0]}" cy="${c[1]}" r="${r.toFixed(1)}"/></clipPath></defs>
<rect width="${W}" height="${H}" fill="#0a0a0e" clip-path="url(#irisClip)" opacity="0"/>
<rect width="${W}" height="${H}" fill="#0a0a0e"/>
<use href="#irisClip"/>`;
      // iris: show current scene only inside circle
      scenesEl.style.clipPath = `circle(${r.toFixed(1)}px at ${c[0]}px ${c[1]}px)`;
    } else {
      trfxEl.style.display = 'none';
    }
  }

  /* ── PER-FRAME ANIMATION ─────────────────────────────── */
  function clamp01(k) { return Math.max(0, Math.min(1, k)); }
  const easeOut3 = k => 1 - Math.pow(1 - clamp01(k), 3);

  function animateEl(anim, lt, t) {
    const { el, type, a, ph } = anim;
    let tr = '', op = null;
    switch (type) {
      case 'flick': op = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * a[0] + ph)); break;
      case 'pulse': op = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * a[0] + ph)); break;
      case 'bob':   tr = `translate(0 ${r1(-a[0] * Math.sin(t * a[1] * 6.28 + ph))})`; break;
      case 'spin':  tr = `rotate(${r1((t / a[0]) * 360)} ${a[1] || 0} ${a[2] || 0})`; break;
      case 'drift': { const u = ((lt / a[2] + ph / 6.28) % 1 + 1) % 1; tr = `translate(${r1(u * a[0])} ${r1(u * a[1])})`; op = Math.sin(Math.PI * u); break; }
      case 'fadein': op = clamp01((lt - a[0]) / a[1]); break;
      case 'fadeout': op = 1 - clamp01((lt - a[0]) / a[1]); break;
      case 'pop':  { const k = easeOut3((lt - a[0]) / 0.6); op = k; tr = `translate(0 ${r1((1 - k) * 20)})`; break; }
      case 'slide': { const k = easeOut3((lt - a[3]) / a[2]); tr = `translate(${r1((1 - k) * a[0])} ${r1((1 - k) * a[1])})`; op = lt < a[3] ? 0 : 1; break; }
      case 'orbit': { const ang = (lt / a[4]) * 6.283; const ox = a[2] + a[0] * Math.cos(ang), oy = a[3] + a[1] * Math.sin(ang); tr = `translate(${r1(ox)} ${r1(oy)})`; break; }
    }
    if (tr) el.setAttribute('transform', tr);
    if (op !== null) el.setAttribute('opacity', op.toFixed(3));
  }

  /* ── CAPTIONS ────────────────────────────────────────── */
  function updateCaptions(sc, lt) {
    if (!sc.chunks || NOTEXT) return;
    sc.chunks.forEach((chunk, ci) => {
      const show = ci < sc.chunks.length && chunk.t <= lt + 0.08;
      chunk.el.style.display = show ? 'block' : 'none';
      if (show) {
        chunk.words.forEach(w => {
          const lit = w.t <= lt + 0.1;
          w.el.style.opacity = lit ? '1' : '0.35';
        });
      }
    });
  }

  /* ── SEEK — main per-frame update ─────────────────────── */
  let currentShotIdx = -1;

  function seek(t) {
    t = Math.max(0, Math.min(DURATION - 0.001, t));
    const idx = Math.max(0, SH.findIndex(s => t >= s.start && t < s.start + s.dur + 0.5));
    const sc = SH[Math.min(idx, SH.length - 1)];
    const lt = t - sc.start;

    /* switch active scene */
    if (idx !== currentShotIdx) {
      SH.forEach((s, i) => { if (s.el) s.el.style.display = i === idx ? 'block' : 'none'; });
      currentShotIdx = idx;
      applyMood(sc);
      // reset iris clip
      scenesEl.style.clipPath = '';
    }

    /* camera */
    const cam = camState(sc, lt, t);
    const tf = `translate(${r1(W / 2)}px,${r1(H / 2)}px) scale(${cam.z.toFixed(4)}) translate(${r1(-cam.x)}px,${r1(-cam.y)}px)`;
    scenesEl.style.transform = tf;

    /* parallax layers */
    sc.layers.forEach(({ el, blur, parallax }) => {
      const zf = 1 + (cam.z - 1) * parallax;
      const sc2 = zf / cam.z;
      const tx = cam.x - sc2 * (W / 2 + (cam.x - W / 2) * parallax);
      const ty = cam.y - sc2 * (H / 2 + (cam.y - H / 2) * parallax);
      el.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${sc2.toFixed(4)})`;
      el.style.filter = blur > 0 ? `blur(${blur}px)` : '';
    });

    /* per-element animations */
    sc.anims.forEach(anim => animateEl(anim, lt, t));

    /* captions */
    updateCaptions(sc, lt);

    /* transition */
    applyTransition(sc, lt);
  }

  /* ── EXPOSE ENGINE FOR RENDER.JS ─────────────────────── */
  const musicInfo = { theme: cfg.theme, scenes: SH.map(s => ({ scene: s.scene, mood: s.mood, start: s.start, dur: s.dur })) };
  window.__ENGINE = {
    seek,
    duration: DURATION,
    shots: SH.length,
    music: cfg.theme ? 'theme' : (cfg.music || 'none'),
    musicLevels: SH.map((s, i) => ({ scene: s.scene || `shot${i}`, mood: s.mood || 'calm', start: s.start, end: s.start + s.dur, g: 1, g0: 1, g1: 1, focus: s.focus ? [{ t: s.start + s.focus.at, sound: s.focus.sound, dur: s.focus.dur, duck: s.focus.duck }] : [] })),
    voiceAt: plan.voiceAt || 0,
    audioEnd: plan.narrEnd || DURATION,
    sfx: buildSfxEvents(SH),
    musicInfo,
    ready: Promise.resolve(),
  };

  /* ── SIMPLE PLAYER (non-render mode) ─────────────────── */
  if (!RENDER) {
    let playing = false, t0 = 0, base = 0, rafId = null;
    const ui = document.createElement('div');
    ui.id = 'e2ui';
    ui.innerHTML = '<button id="e2play">▶ Play</button><span id="e2time"></span>';
    document.body.appendChild(ui);
    document.getElementById('e2play').onclick = () => {
      if (playing) { playing = false; cancelAnimationFrame(rafId); document.getElementById('e2play').textContent = '▶ Play'; }
      else { playing = true; base = parseFloat(document.getElementById('e2time').textContent) || 0; t0 = performance.now(); document.getElementById('e2play').textContent = '⏸ Pause'; loop(); }
    };
    function loop() {
      if (!playing) return;
      const t = base + (performance.now() - t0) / 1000;
      if (t >= DURATION) { playing = false; document.getElementById('e2play').textContent = '▶ Play'; seek(0); return; }
      seek(t);
      document.getElementById('e2time').textContent = t.toFixed(1) + 's';
      rafId = requestAnimationFrame(loop);
    }
    seek(0);
  }
}

/* ── SFX EVENT LIST (for render.js / audiograph.js) ──── */
function buildSfxEvents(shots) {
  const events = [];
  let t = 0;
  shots.forEach((sc, i) => {
    if (i > 0) {
      const isLight = ['calm', 'hope', 'divine'].includes(sc.mood);
      events.push({ t: Math.max(0, t - 0.05), name: isLight ? 'beepUp' : 'beepDown', vol: 0.3 });
    }
    if (sc.focus) {
      const fArr = Array.isArray(sc.focus) ? sc.focus : [sc.focus];
      fArr.forEach(f => events.push({ t: t + f.at, name: f.sound || 'shimmer', vol: f.vol || 0.9, dur: f.dur, duck: f.duck, dom: true }));
    }
    t += sc.dur;
  });
  return events;
}
