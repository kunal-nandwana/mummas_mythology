/* node cdpshot.js <topic> <out.png> <t1,t2,..> [cols]  : same as shot3.js but talks to chrome-headless-shell over CDP (no playwright needed).
   env TW = tile width (default 640). Prints page errors. */
const path = require('path'), fs = require('fs'), { spawn } = require('child_process');
const [topic, out, timesArg, colsArg = '2'] = process.argv.slice(2);
const ROOT = path.resolve(__dirname, '../../..');
const exe = fs.readdirSync('/inner_container/opt/playwright').filter(n => /^chromium_headless_shell-/.test(n)).map(n => `/inner_container/opt/playwright/${n}/chrome-headless-shell-linux64/chrome-headless-shell`)[0];
const sleep = ms => new Promise(r => setTimeout(r, ms));
class CDP {
  constructor(ws) { this.ws = ws; this.id = 0; this.cb = {}; this.ev = []; ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && this.cb[d.id]) { this.cb[d.id](d); delete this.cb[d.id]; } else if (d.method) this.ev.push(d); }; }
  send(method, params = {}) { return new Promise((res, rej) => { const id = ++this.id; this.cb[id] = d => d.error ? rej(new Error(method + ': ' + JSON.stringify(d.error))) : res(d.result); this.ws.send(JSON.stringify({ id, method, params })); }); }
}
async function open(port, url) {
  const t = await (await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r); return new CDP(ws);
}
(async () => {
  const port = 9300 + Math.floor(Math.random() * 500);
  const ch = spawn(exe, ['--no-sandbox', '--disable-gpu', `--remote-debugging-port=${port}`, '--hide-scrollbars', '--force-device-scale-factor=1', 'about:blank'], { stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { try { await fetch(`http://127.0.0.1:${port}/json/version`); break; } catch (e) { await sleep(200); } }
  try {
    const p = await open(port, 'about:blank'); await p.send('Page.enable'); await p.send('Runtime.enable');
    await p.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
    await p.send('Page.navigate', { url: 'file://' + path.join(ROOT, topic, 'index.html') + '?render=1' });
    for (let i = 0; i < 100; i++) { const r = await p.send('Runtime.evaluate', { expression: '!!window.__ENGINE' }); if (r.result.value) break; await sleep(200); }
    await p.send('Runtime.evaluate', { expression: 'window.__ENGINE.ready', awaitPromise: true }); await sleep(400);
    const times = timesArg.split(',').map(Number), fr = [];
    for (const t of times) { const r = await p.send('Runtime.evaluate', { expression: `window.__ENGINE.seek(${t})`, awaitPromise: true }); if (r.exceptionDetails) console.log('seek error', t, JSON.stringify(r.exceptionDetails).slice(0, 400)); const s = await p.send('Page.captureScreenshot', { format: 'jpeg', quality: 86 }); fr.push(s.data); }
    const errs = p.ev.filter(e => e.method === 'Runtime.exceptionThrown').map(e => (e.params.exceptionDetails.exception && e.params.exceptionDetails.exception.description || e.params.exceptionDetails.text).split('\n').slice(0, 3).join(' | '));
    const w = +process.env.TW || 640, h = Math.round(w * 9 / 16), cols = Math.min(+colsArg, fr.length), rows = Math.ceil(fr.length / cols);
    const q = await open(port, 'about:blank'); await q.send('Page.enable');
    await q.send('Emulation.setDeviceMetricsOverride', { width: cols * (w + 4), height: rows * (h + 4), deviceScaleFactor: 1, mobile: false });
    const html = `<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:4px">` + fr.map(b => `<img width="${w}" height="${h}" src="data:image/jpeg;base64,${b}">`).join('');
    await q.send('Page.navigate', { url: 'data:text/html;base64,' + Buffer.from(html).toString('base64') }); await sleep(800);
    const s = await q.send('Page.captureScreenshot', { format: 'png' }); fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true }); fs.writeFileSync(out, Buffer.from(s.data, 'base64'));
    console.log('ok', fr.length, errs.length ? 'ERRORS ' + [...new Set(errs)].slice(0, 4).join(' || ') : 'no errors');
  } catch (e) { console.log('FAIL', e.message); }
  ch.kill();
  process.exit(0);
})();
