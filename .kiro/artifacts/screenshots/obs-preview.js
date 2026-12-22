/* silent 16:9 preview: node obs-preview.js <topic> <out.webm> [fps=24] [from=0] [to=end] [width=960] */
const path = require('path'), fs = require('fs'), { spawn } = require('child_process');
const NV = '/inner_container/opt/toolchains/.nvm/versions/node/', PW = fs.readdirSync(NV).map(v => NV + v + '/lib/node_modules/@playwright/mcp/node_modules/playwright-core').find(p => fs.existsSync(p));
const { chromium } = require(PW);
const [topic, out, fpsA = '24', fromA = '0', toA = '', wA = '960'] = process.argv.slice(2), fps = +fpsA, ROOT = path.resolve(__dirname, '../../..'), w = +wA, h = Math.round(w * 9 / 16);
(async () => {
  const exe = fs.readdirSync('/inner_container/opt/playwright').filter(n => /^chromium_headless_shell-/.test(n)).map(n => `/inner_container/opt/playwright/${n}/chrome-headless-shell-linux64/chrome-headless-shell`)[0];
  const ffx = fs.readdirSync('/inner_container/opt/playwright').filter(n => /^ffmpeg-/.test(n)).map(n => `/inner_container/opt/playwright/${n}/ffmpeg-linux`)[0];
  const b = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] }), page = await b.newPage({ viewport: { width: w, height: h } });
  await page.goto('file://' + path.join(ROOT, topic, 'index.html') + '?render=1'); await page.waitForFunction(() => window.__ENGINE); await page.evaluate(() => window.__ENGINE.ready);
  const D = await page.evaluate(() => window.__ENGINE.duration), t0 = +fromA, t1 = toA ? Math.min(+toA, D) : D, n = Math.floor((t1 - t0) * fps);
  const ff = spawn(ffx, ['-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', 'pipe:0', '-c:v', 'libvpx', '-b:v', '1.3M', '-an', out], { stdio: ['pipe', 'ignore', 'inherit'] });
  for (let i = 0; i < n; i++) { await page.evaluate(t => window.__ENGINE.seek(t), t0 + i / fps); const buf = await page.screenshot({ type: 'jpeg', quality: 86 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done', n, 'frames');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
