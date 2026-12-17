// node snap.js out.png shot:frac,shot:frac,... [cols]   e.g. 1:.1,1:.9,2:.5   (shot numbers are 1-based; frac = position inside the shot)
const fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const root='/projects/sandbox/mummas_mythology',md=fs.readFileSync(root+'/dhyan-wapas-long-form/script.md','utf8').split('\n').filter(l=>/^\| \d+ \|/.test(l)).map(l=>{const c=l.split('|').map(s=>s.trim());const [m,s]=c[2].split(':');return{start:+m*60+ +s,dur:parseFloat(c[3])}});
const [out,spec,cols='2']=process.argv.slice(2);
const times=spec.split(',').map(x=>{const [n,f]=x.split(':');const s=md[+n-1];return (s.start+s.dur*(+f||.5)).toFixed(2)});
execSync(`node ${root}/.kiro/artifacts/screenshots/pshot.js dhyan-wapas-long-form ${out} ${times.join(',')} ${cols}`,{cwd:root,stdio:'inherit',env:Object.assign({},process.env,{TW:process.env.TW||'960'})});
