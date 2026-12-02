const path=require('path'),fs=require('fs');const PW='/inner_container/opt/toolchains/.nvm/versions/node/v22.23.4/lib/node_modules/@playwright/mcp/node_modules/playwright-core';
const {chromium}=require(PW);const ROOT=path.resolve(__dirname,'../../..');const topic=process.argv[2];
(async()=>{const exe=fs.readdirSync('/inner_container/opt/playwright').filter(n=>/^chromium_headless_shell-/.test(n)).map(n=>`/inner_container/opt/playwright/${n}/chrome-headless-shell-linux64/chrome-headless-shell`)[0];
const b=await chromium.launch({executablePath:exe,args:['--no-sandbox']});const p=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.join(ROOT,topic,'index.html')+'?render=1');await p.waitForFunction(()=>window.__ENGINE);await p.evaluate(()=>window.__ENGINE.ready);
const dur=await p.evaluate(()=>window.__ENGINE.duration);let t0=Date.now(),n=0;for(let t=0.1;t<dur;t+=1.7){await p.evaluate(t=>window.__ENGINE.seek(t),t);await p.screenshot({type:'jpeg',quality:90});n++;}
console.log('frames',n,'ms/frame',((Date.now()-t0)/n).toFixed(0),'errors',errs.length?errs.slice(0,3):'none');await b.close();})();
