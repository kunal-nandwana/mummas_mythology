/* node .kiro/artifacts/screenshots/obs-shot.js <topic> <out.png> <t1,t2,..|shots> [cols] [width] : 16:9 engine3 frames on one sheet.
   "shots" = one frame at 60% of every shot. Same as shot3.js but finds Playwright itself. */
const path=require('path'),fs=require('fs');
const NV='/inner_container/opt/toolchains/.nvm/versions/node/';
const PW=fs.readdirSync(NV).map(v=>NV+v+'/lib/node_modules/@playwright/mcp/node_modules/playwright-core').find(p=>fs.existsSync(p));
const {chromium}=require(PW);
const [topic,out,timesArg,colsArg='2',wArg='960']=process.argv.slice(2);
const ROOT=path.resolve(__dirname,'../../..');
(async()=>{
 const exe=fs.readdirSync('/inner_container/opt/playwright').filter(n=>/^chromium_headless_shell-/.test(n)).map(n=>`/inner_container/opt/playwright/${n}/chrome-headless-shell-linux64/chrome-headless-shell`)[0];
 const browser=await chromium.launch({executablePath:exe,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errs=[];page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await page.goto('file://'+path.join(ROOT,topic,'index.html')+'?render=1');
 await page.waitForFunction(()=>window.__ENGINE,null,{timeout:20000});await page.evaluate(()=>window.__ENGINE.ready);await page.waitForTimeout(300);
 let times;
 if(timesArg.startsWith('shots')){const [a,b]=(timesArg.split(':')[1]||'').split('-').map(Number);times=await page.evaluate(([a,b])=>window.__ENGINE.plan.shots.filter((s,i)=>(!a||i+1>=a)&&(!b||i+1<=b)).map(s=>s.start+s.dur*.62),[a,b]);}
 else times=timesArg.split(',').map(Number);
 const fr=[];
 for(const t of times){await page.evaluate(t=>window.__ENGINE.seek(t),t);fr.push((await page.screenshot({type:'jpeg',quality:84})).toString('base64'));}
 const w=+wArg,h=Math.round(w*9/16),cols=Math.min(+colsArg,fr.length),rows=Math.ceil(fr.length/cols);
 const sh=await browser.newPage({viewport:{width:cols*(w+4),height:rows*(h+4)}});
 await sh.setContent(`<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},${w}px);gap:4px">`+fr.map((b,i)=>`<div style="position:relative"><img width="${w}" height="${h}" src="data:image/jpeg;base64,${b}"><span style="position:absolute;left:4px;top:2px;color:#0f0;font:bold 14px monospace">${times[i].toFixed(1)}</span></div>`).join(''));
 await sh.waitForTimeout(300);fs.mkdirSync(path.dirname(path.resolve(out)),{recursive:true});await sh.screenshot({path:out});
 console.log('ok',fr.length,errs.length?'ERRORS '+[...new Set(errs)].slice(0,4).join(' | '):'no errors');await browser.close();
})();
