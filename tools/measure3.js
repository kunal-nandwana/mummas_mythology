#!/usr/bin/env node
/* =====================================================================
   MEASURE (engine3):  node tools/measure3.js [--no-audio] [topic ...]
   Measures our own engine3 videos (pacing, captions, tone map, and the loudness of the composed music) and writes
   tools/baseline3.json: per-video numbers, a summary per format (median and p10-p90), and the "limits" that
   tools/pacing-audit.js uses. Re-run it after finishing a video you are proud of, to keep the targets ours.
   Loudness = ITU-R BS.1770 integrated loudness of the music alone (K-weighted, gated), measured in headless Chromium.
   If Playwright is not installed the loudness part is skipped (--no-audio skips it on purpose).
   The "limits" block is kept by hand: this tool never overwrites it.
   ===================================================================== */
const fs = require('fs'), path = require('path');
const L = require('./lib3'), { analyze, limits } = require('./pacing-audit'), { lint } = require('./story-lint');

const OUT = path.join(__dirname, 'baseline3.json');
const args = process.argv.slice(2), noAudio = args.includes('--no-audio'), wanted = args.filter(a => !a.startsWith('--'));

function loadPlaywright() {
  for (const p of ['playwright', '/inner_container/opt/toolchains/.nvm/versions/node/v22.23.4/lib/node_modules/@playwright/mcp/node_modules/playwright-core']) { try { return require(p); } catch (e) { } }
  return null;
}
function chromeExe() {
  try { const d = '/inner_container/opt/playwright', n = fs.readdirSync(d).find(x => /^chromium_headless_shell-/.test(x)); return n ? `${d}/${n}/chrome-headless-shell-linux64/chrome-headless-shell` : undefined; } catch (e) { return undefined; }
}

/* runs inside the page: integrated loudness (LUFS) and true-ish peak (dBFS, sample peak) of the composed music */
function pageLoudness() {
  const buf = window.__ENGINE.musicBuffer(); if (!buf) return null;
  const fs_ = buf.sampleRate, nch = buf.numberOfChannels;
  /* BS.1770 K-weighting: high-shelf (+4 dB at ~1.68 kHz) then high-pass (38 Hz), coefficients derived for any sample rate */
  const shelf = (() => { const f0 = 1681.974450955533, G = 3.999843853973347, Q = 0.7071752369554196, K = Math.tan(Math.PI * f0 / fs_), Vh = Math.pow(10, G / 20), Vb = Math.pow(Vh, 0.4996667741545416), a0 = 1 + K / Q + K * K; return { b: [(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0], a: [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0] }; })();
  const hp = (() => { const f0 = 38.13547087602444, Q = 0.5003270373238773, K = Math.tan(Math.PI * f0 / fs_), a0 = 1 + K / Q + K * K; return { b: [1, -2, 1], a: [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0] }; })();
  const bq = (x, c) => { const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = c.b[0] * x[i] + c.b[1] * x1 + c.b[2] * x2 - c.a[1] * y1 - c.a[2] * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
  const chans = []; let peak = 0;
  for (let c = 0; c < nch; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i])); chans.push(bq(bq(d, shelf), hp)); }
  const blk = Math.round(0.4 * fs_), hop = Math.round(0.1 * fs_), ms = []; const n = chans[0].length;
  for (let s = 0; s + blk <= n; s += hop) { let sum = 0; for (let c = 0; c < nch; c++) { const d = chans[c]; let a = 0; for (let i = s; i < s + blk; i++) a += d[i] * d[i]; sum += a / blk; } ms.push(sum); }
  const lk = z => -0.691 + 10 * Math.log10(z), abs = ms.filter(z => z > 0 && lk(z) > -70); if (!abs.length) return null;
  const rel = lk(abs.reduce((a, b) => a + b, 0) / abs.length) - 10, gated = abs.filter(z => lk(z) > rel);
  return { lufs: +lk(gated.reduce((a, b) => a + b, 0) / gated.length).toFixed(1), peakDb: +(20 * Math.log10(peak || 1e-9)).toFixed(1), seconds: +(n / fs_).toFixed(0) };
}

(async () => {
  const topics = wanted.length ? wanted : L.engine3Topics().filter(t => !/^engine3-test/.test(t));
  let pw = noAudio ? null : loadPlaywright(), browser = null;
  if (pw) { try { browser = await pw.chromium.launch({ executablePath: chromeExe(), args: ['--no-sandbox'] }); } catch (e) { console.log('(no browser available, loudness skipped: ' + e.message.split('\n')[0] + ')'); } }
  const rows = [];
  for (const t of topics) {
    const S = L.loadStory(t), a = analyze(S), ln = lint(S), m = a.metrics;
    const row = Object.assign({ format: S.CFG.format === 'short' ? 'short' : 'long' }, m, { moods: [...new Set(S.CFG.shots.map(s => s.mood).filter(Boolean))].length, pacingWarns: a.warns.length, storyWarns: ln.warns.length });
    if (browser) {
      try {
        const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
        await page.goto('file://' + path.join(S.dir, 'index.html') + '?clean=1'); await page.waitForFunction(() => window.__ENGINE, null, { timeout: 30000 });
        await page.evaluate(() => window.__ENGINE.ready);
        row.music = await page.evaluate(pageLoudness); await page.close();
      } catch (e) { row.music = null; console.log(`  ${t}: loudness failed (${e.message.split('\n')[0]}). Build it first: node tools/build3.js ${t}`); }
    }
    rows.push(row); console.log(`✓ ${t}: ${m.shots} shots, ${m.changesPerMin} changes/min, longest gap ${m.maxGap}s` + (row.music ? `, music ${row.music.lufs} LUFS` : ''));
  }
  if (browser) await browser.close();
  const fmt = f => {
    const r = rows.filter(x => x.format === f); if (!r.length) return null; const sum = {};
    ['changesPerMin', 'medianGap', 'maxGap', 'medianShot', 'longestShot', 'shotsPerMin', 'wordsPerMin', 'captionShare', 'cutShare'].forEach(k => { const v = r.map(x => x[k]); sum[k] = { median: +L.median(v).toFixed(2), p10: +L.pct(v, .1).toFixed(2), p90: +L.pct(v, .9).toFixed(2) }; });
    const lu = r.map(x => x.music && x.music.lufs).filter(v => typeof v === 'number'); if (lu.length) sum.musicLufs = { median: +L.median(lu).toFixed(1), min: Math.min(...lu), max: Math.max(...lu) };
    return Object.assign({ videos: r.length }, sum);
  };
  let old = {}; try { old = JSON.parse(fs.readFileSync(OUT, 'utf8')); } catch (e) { }
  const out = { note: 'Measured from our own finished engine3 videos by tools/measure3.js. "limits" is edited by hand and used by tools/pacing-audit.js.', measured: new Date().toISOString().slice(0, 10), summary: { short: fmt('short'), long: fmt('long') }, limits: old.limits || { short: limits('short'), long: limits('long') }, videos: rows };
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n'); console.log('✓ wrote tools/baseline3.json');
})();
