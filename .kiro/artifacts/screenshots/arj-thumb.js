/* node .kiro/artifacts/screenshots/arj-thumb.js : frames around the black screen + the thumbnail */
const path=require('path'),fs=require('fs');const {chromium}=require('/inner_container/opt/toolchains/.nvm/versions/node/v22.23.4/lib/node_modules/@playwright/mcp/node_modules/playwright-core');
(async()=>{const exe=fs.readdirSync('/inner_container/opt/playwright').filter(n=>/^chromium_headless_shell-/.test(n)).map(n=>`/inner_container/opt/playwright/${n}/chrome-headless-shell-linux64/chrome-headless-shell`)[0];
const b=await chromium.launch({executablePath:exe,args:['--no-sandbox']});const p=await b.newPage({viewport:{width:540,height:960}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../../../arjuna-vanvas-short-form/index.html')+'?render=1');await p.waitForFunction(()=>window.__ENGINE);await p.evaluate(()=>window.__ENGINE.ready);await p.waitForTimeout(300);
const E=await p.evaluate(()=>({d:window.__ENGINE.duration,a:window.__ENGINE.audioEnd,n:window.__ENGINE.shots.length}));console.log(JSON.stringify(E));
const ts=[E.a-2.2,E.a-0.8,E.a+0.1,E.a+0.5,E.a+1.0,E.d-0.01];
for(let i=0;i<ts.length;i++){await p.evaluate(t=>window.__ENGINE.seek(t),ts[i]);await p.waitForTimeout(150);await p.screenshot({path:path.join(__dirname,`arj-t${i}.png`)});}
console.log('ok',errs.join('|'));await b.close()})();
