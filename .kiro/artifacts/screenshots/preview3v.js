/* silent 9:16 preview: node preview3v.js <topic> <out.webm> [fps=12] */
const path = require('path'), fs = require('fs'), { spawn } = require('child_process');
const { chromium } = require('/inner_container/opt/toolchains/.nvm/versions/node/v22.23.4/lib/node_modules/@playwright/mcp/node_modules/playwright-core');
const [topic, out, fpsArg = '12'] = process.argv.slice(2), fps = +fpsArg, ROOT = path.resolve(__dirname, '../../..');
(async () => {
  const exe = fs.readdirSync('/inner_container/opt/playwright').filter(n => /^chromium_headless_shell-/.test(n)).map(n => `/inner_container/opt/playwright/${n}/chrome-headless-shell-linux64/chrome-headless-shell`)[0];
  const b = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] }), page = await b.newPage({ viewport: { width: 540, height: 960 } });
  await page.goto('file://' + path.join(ROOT, topic, 'index.html') + '?render=1'); await page.waitForFunction(() => window.__ENGINE); await page.evaluate(() => window.__ENGINE.ready);
  const D = await page.evaluate(() => window.__ENGINE.duration), el = await page.$('#stage'), n = Math.floor(D * fps);
  const ff = spawn('/inner_container/opt/playwright/ffmpeg-1011/ffmpeg-linux', ['-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', 'pipe:0', '-c:v', 'libvpx', '-b:v', '1.6M', '-an', out], { stdio: ['pipe', 'ignore', 'inherit'] });
  for (let i = 0; i < n; i++) { await page.evaluate(t => window.__ENGINE.seek(t), i / fps); const buf = await el.screenshot({ type: 'jpeg', quality: 88 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done', n, 'frames');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
