#!/usr/bin/env node
/* =====================================================================
   RENDER (engine3):  node tools/render3.js <topic-folder> [--voice file] [--fps 30] [--draft] [--musicvol 0.45] [--music name] [--nomusic]
   Makes <topic>/<topic>.mp4 on the owner's Mac (needs ffmpeg + Playwright, same as tools/render.js).
   16:9 story.js (no format set) -> 1920x1080. story.js with VIDEO3({format:'short',...}) -> 1080x1920 (9:16 Short).
   Picture : every frame is drawn by __ENGINE.seek(t) and captured. Sound: the video's own composed music (from the tone map), plus
             your voice if a file is given (or voice.m4a / voice.mp3 / voice.wav sits in the topic folder). The music ducks under the voice.
   --draft = half size, fast check (never needs approval).
   The final (non-draft) render needs the owner's approval of the current story: node tools/approve3.js <topic> (make-video.command does it
   after you watch the draft). Any change to story.js / my-script.md asks again. --skip-approval overrides.   NOTE: first version, not yet run on a Mac; report problems and they will be fixed.
   ===================================================================== */
const fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), args = process.argv.slice(2), topic = (args.find(a => !a.startsWith('--')) || '').replace(/\/$/, '');
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? (args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true) : null; };
if (!topic) { console.log('Usage: node tools/render3.js <topic-folder> [--voice file] [--draft]'); process.exit(1); }
const DIR = path.join(ROOT, topic), HTML = path.join(DIR, 'index.html');
if (!fs.existsSync(HTML)) { console.error(`✗ run first: node tools/build3.js ${topic}`); process.exit(1); }
if (spawnSync('ffmpeg', ['-version']).status !== 0) { console.error('✗ ffmpeg missing. Run: brew install ffmpeg'); process.exit(1); }
if (!opt('draft') && !opt('skip-approval')) {
  const ap = require('./approve3').status(DIR);
  if (!ap.ok) { console.error(`✗ Final render needs approval (${ap.why}).\n  Make a draft first (node tools/render3.js ${topic} --draft), watch it, and when you are happy run:\n    node tools/approve3.js ${topic}`); process.exit(3); }
  console.log('✓ Approved ' + ap.at);
}
const { chromium } = require('playwright');
const FPS = +opt('fps') || 30, DRAFT = !!opt('draft'), DSF = DRAFT ? 1 : 2, MV = +opt('musicvol') || .45;
const SHORT = /format\s*:\s*['"]short['"]/.test(fs.readFileSync(HTML, 'utf8'));
const OW = SHORT ? 1080 : 1920, OH = SHORT ? 1920 : 1080;
let voice = opt('voice');
const AUDIO = /\.(m4a|mp3|wav|aac|ogg|opus|flac|aif|aiff|caf|qta)$/i;
if (voice === true || !voice) { const fl = fs.readdirSync(DIR).filter(f => AUDIO.test(f) && !f.startsWith('.')); const pick = fl.find(f => /^voice\./i.test(f)) || fl[0]; voice = pick ? path.join(DIR, pick) : null; } else voice = path.resolve(voice);
if (voice) console.log('Voice: ' + path.basename(voice));
/* fit the picture to the recording: the shots keep their text-length proportions but the narration is stretched/shrunk to the real voice length */
let VTARGET = null;
if (voice) { const pr = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voice]); const d = parseFloat(String(pr.stdout || '')); if (d > 5) { VTARGET = d; console.log('Voice length ' + d.toFixed(1) + ' s: shots are fitted to it'); } }
/* taps from tap-sync.command (voice-taps.json): each tap = start of that shot in the recording (minus 0.2 s reaction time) */
let ANCH = null;
if (voice && VTARGET) { try { const tf = path.join(DIR, 'voice-taps.json'), j = JSON.parse(fs.readFileSync(tf, 'utf8'));
  if (j.voice === path.basename(voice) && j.size === fs.statSync(voice).size && Object.keys(j.taps || {}).length) { ANCH = { 0: 0, end: +VTARGET.toFixed(2) }; Object.keys(j.taps).forEach(k => { ANCH[+k - 1] = Math.max(.3, +(j.taps[k] - 0.2).toFixed(2)); }); console.log('Using your taps for ' + Object.keys(j.taps).length + ' cuts'); }
  else console.log('voice-taps.json is for a different recording: ignoring it'); } catch (e) { } }
(async () => {
  const VPW = SHORT ? 540 : 960, VPH = SHORT ? 960 : 540;
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: VPW, height: VPH }, deviceScaleFactor: DSF });
  await page.goto('file://' + HTML + '?clean=1' + (VTARGET ? '&target=' + VTARGET.toFixed(2) : '') + (ANCH ? '&anchors=' + encodeURIComponent(JSON.stringify(ANCH)) : '')); await page.waitForFunction(() => window.__ENGINE); await page.evaluate(() => window.__ENGINE.ready);
  const dur = await page.evaluate(() => window.__ENGINE.duration), wavPath = path.join(DIR, '.music.wav');
  /* send the music wav as base64 text (an Array.from() of ~10M numbers crashes the page on a Mac) */
  const wav = await page.evaluate(async () => { const b = await window.__ENGINE.musicWav(); if (!b) return null; let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); });
  if (wav) fs.writeFileSync(wavPath, Buffer.from(wav, 'base64'));
  const out = path.join(DIR, topic + (DRAFT ? '-draft' : '') + '.mp4'), n = Math.ceil(dur * FPS);
  /* YOUR background track from music/ (first file, or --music <part of name>; --nomusic = none). Used when the story has no composed music (music:false).
     tools/bgm.js loops it to the video length with cross-fades, levels it and fades it in/out. */
  let bgmWav = null;
  if (!wav && !opt('nomusic') && !opt('noextmusic')) {
    const bgm = require('./bgm'), name = bgm.findTrack(opt('music'));
    if (name) { try { bgmWav = path.join(DIR, '.bgm.wav'); const r = bgm.make(path.join(bgm.MDIR, name), dur, bgmWav);
        console.log(`♫ your music: ${name} (${r.trackLen.toFixed(0)} s) looped x${r.copies} with ${r.xfade} s cross-fades to fill ${dur.toFixed(0)} s`); }
      catch (e) { console.log('♫ music skipped: ' + e.message); bgmWav = null; } }
    else console.log('♫ no music in music/ (put an mp3/m4a there to add background music)');
  }
  const inA = []; if (wav) inA.push('-i', wavPath); if (bgmWav) inA.push('-i', bgmWav); if (voice) inA.push('-i', voice);
  let filt = [], map = [];
  if (wav && voice) { filt = ['-filter_complex', `[1:a]volume=${MV}[m];[2:a]highpass=f=70,loudnorm=I=-16[v];[v]asplit[v1][v2];[m][v2]sidechaincompress=threshold=0.04:ratio=8:attack=20:release=500[md];[v1][md]amix=inputs=2:duration=longest:normalize=0[a]`]; map = ['-map', '0:v', '-map', '[a]']; }
  else if (bgmWav && voice) { const BV = +opt('musicvol') || 1; filt = ['-filter_complex', `[1:a]volume=${BV}[m];[2:a]highpass=f=70,loudnorm=I=-16:TP=-1.5[v];[v]asplit[v1][v2];[m][v2]sidechaincompress=threshold=0.03:ratio=6:attack=30:release=700:makeup=1[md];[v1][md]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.89[a]`]; map = ['-map', '0:v', '-map', '[a]']; }
  else if (bgmWav) { filt = ['-filter_complex', `[1:a]volume=${(+opt('musicvol') || 1) * 1.8}[a]`]; map = ['-map', '0:v', '-map', '[a]']; }
  else if (wav) { filt = ['-filter_complex', `[1:a]volume=${MV * 1.6}[a]`]; map = ['-map', '0:v', '-map', '[a]']; }
  else if (voice) { map = ['-map', '0:v', '-map', '1:a']; }
  const fullScale = DRAFT ? `scale=${OW / 2}:${OH / 2}` : `scale=${OW}:${OH}`;
  const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', ...inA, ...filt, ...map, '-c:v', 'libx264', '-preset', 'medium', '-crf', DRAFT ? '26' : '17', '-pix_fmt', 'yuv420p', '-vf', fullScale, '-c:a', 'aac', '-b:a', '192k', '-t', String(dur), out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) { await page.evaluate(t => window.__ENGINE.seek(t), i / FPS); const buf = await page.screenshot({ type: 'jpeg', quality: 95 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 60 === 0) process.stdout.write(`\r${(i / n * 100).toFixed(0)}%`); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close(); if (fs.existsSync(wavPath)) fs.unlinkSync(wavPath); if (bgmWav && fs.existsSync(bgmWav)) fs.unlinkSync(bgmWav); console.log(`\n✓ ${out}`);
})();
