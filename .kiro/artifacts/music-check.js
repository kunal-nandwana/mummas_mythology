const path=require('path'),fs=require('fs');
const {chromium}=require('/inner_container/opt/toolchains/.nvm/versions/node/v22.23.4/lib/node_modules/@playwright/mcp/node_modules/playwright-core');
(async()=>{const exe=fs.readdirSync('/inner_container/opt/playwright').filter(n=>/^chromium_headless_shell-/.test(n)).map(n=>`/inner_container/opt/playwright/${n}/chrome-headless-shell-linux64/chrome-headless-shell`)[0];
const b=await chromium.launch({executablePath:exe,args:['--no-sandbox']}),p=await b.newPage();const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+path.resolve('indra-ahilya-short-form/index.html'));await p.waitForFunction(()=>window.__ENGINE);await p.evaluate(()=>window.__ENGINE.ready);
const r=await p.evaluate(()=>{const m=window.__ENGINE.musicBuffer();if(!m)return null;const d=m.getChannelData(0);let pk=0,sum=0;for(let i=0;i<d.length;i+=50){const a=Math.abs(d[i]);pk=Math.max(pk,a);sum+=a*a}return{dur:m.duration,ch:m.numberOfChannels,peak:pk,rms:Math.sqrt(sum/(d.length/50))}});
console.log(JSON.stringify(r),errs.slice(0,3));await b.close()})();
