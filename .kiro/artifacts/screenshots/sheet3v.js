/* engine3 9:16 contact sheet (sandbox check, not part of the engine).
   node .kiro/artifacts/screenshots/shot3v.js <topic> <out.png> "<t1,t2,..>|shots|every:N" [cols] [thumbW]
   Loads <topic>/index.html?render=1, seeks every time, screenshots the stage and lays them on one sheet. */
const path = require('path'), fs = require('fs');
const PW = '/inner_container/opt/toolchains/.nvm/versions/node/v22.23.4/lib/node_modules/@playwright/mcp/node_modules/playwright-core';
const { chromium } = require(PW);
const [topic, out, timesArg = 'shots', colsArg = '6', thumbArg = '270'] = process.argv.slice(2);
const ROOT = path.resolve(__dirname, '../../..');
(async () => {
  const exe = fs.readdirSync('/inner_container/opt/playwright').filter(n => /^chromium_headless_shell-/.test(n)).map(n => `/inner_container/opt/playwright/${n}/chrome-headless-shell-linux64/chrome-headless-shell`)[0];
  const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto('file://' + path.join(ROOT, topic, 'index.html') + '?render=1');
  await page.waitForFunction(() => window.__ENGINE); await page.evaluate(() => window.__ENGINE.ready); await page.waitForTimeout(300);
  const info = await page.evaluate(() => ({ d: window.__ENGINE.duration, shots: window.__ENGINE.plan.shots.map(s => ({ s: s.start, e: s.end })) }));
  let times;
  if (timesArg === 'shots') times = info.shots.map(s => +(s.s + Math.min(s.e - s.s, 4) * 0.62).toFixed(2));
  else if (timesArg.startsWith('shot:')) { const [i, ...fr] = timesArg.slice(5).split(':'); const sh = info.shots[+i - 1]; times = (fr.length ? fr[0].split(',').map(Number) : [.15, .4, .7, .95]).map(f => +(sh.s + (sh.e - sh.s) * f).toFixed(2)); }
  else times = timesArg.split(',').map(Number);
  const frames = [];
  for (const t of times) { await page.evaluate(t => window.__ENGINE.seek(t), t); const el = await page.$('#stage'); frames.push((await el.screenshot({ type: 'png' })).toString('base64')); }
  const cols = +colsArg, tw = +thumbArg, th = Math.round(tw * 16 / 9), rows = Math.ceil(frames.length / cols);
  const sheet = await browser.newPage({ viewport: { width: cols * (tw + 6) + 6, height: rows * (th + 6) + 6 } });
  await sheet.setContent(`<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},${tw}px);gap:6px;padding:6px">` +
    frames.map((b, i) => `<div style="position:relative"><img width="${tw}" height="${th}" src="data:image/png;base64,${b}"><b style="position:absolute;left:0;top:0;background:#c22;color:#fff;font:11px sans-serif;padding:1px 4px">${times[i]}s #${info.shots.findIndex(s => times[i] < s.e) + 1}</b></div>`).join(''));
  await sheet.waitForTimeout(300);
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  await sheet.screenshot({ path: out });
  console.log('sheet', out, 'frames', frames.length, 'duration', info.d.toFixed(1), errs.length ? 'ERRORS: ' + errs.slice(0, 4).join(' | ') : 'no page errors');
  await browser.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
