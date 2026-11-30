/* अर्जुन का वनवास — Short, about 50 s. Words come exactly from my-script.md (the owner's own script, hook question first, then the story).
   Story (Mahabharata, Adi Parva): Draupadi, wife of the five Pandavas; Narad's rule (a brother who enters the room while another is with her
   goes into exile); thieves steal a brahmin's cows; Arjuna's weapons are in that very room; he enters, takes the bow, saves the cows,
   then goes into exile anyway, with the shloka "न व्याजेन चरेद्धर्मम्...".
   Look (mumma): wide shots, small full-body characters, sky / far / mid / art / near layers in every shot for parallax.
   Camera: smooth keyframes only. Every shot has characters except the shloka panel (shot 22), which is its own still section: fixed camera, golden frame, no captions.
   No slam-in hook text, no intro, no end card. After the fade to black a 1-second still THUMBNAIL (cfg.thumb) is shown, so the owner can pick that
   frame as the YouTube thumbnail in the YouTube app. */

/* ---------- own helpers (new for this video) ---------- */
const GL=(x,y,r,col,op)=>[1,.78,.56,.36,.2].map((k,i)=>`<ellipse cx="${x}" cy="${y}" rx="${r1(r*k)}" ry="${r1(r*k*.94)}" fill="${col}" opacity="${r1(op*(.12+i*.17))}"/>`).join('');
const FLAME=(x,y,s)=>A('flick:'+r1(1.3+(Math.abs(x)%7)*.12),`<ellipse cx="${x}" cy="${y}" rx="${r1(5*s)}" ry="${r1(10*s)}" fill="#ffae2a"/><ellipse cx="${x}" cy="${r1(y+2*s)}" rx="${r1(2.6*s)}" ry="${r1(5.4*s)}" fill="#fff2b4"/>`);
const DIYA=(x,y,s)=>GL(x,r1(y-10*s),r1(38*s),'#ffc060',.75)+`<path d="M${r1(x-17*s)} ${r1(y-6*s)} Q${x} ${r1(y+13*s)} ${r1(x+17*s)} ${r1(y-6*s)}Z" fill="#b8581f" stroke="#5a240a" stroke-width="${r1(1.6*s)}"/>`+FLAME(x,r1(y-15*s),s);
const MIST=(y,op,per)=>A(`drift:70:0:${per}`,`<ellipse cx="110" cy="${y}" rx="220" ry="30" fill="#fff4e6" opacity="${op}"/><ellipse cx="410" cy="${y+34}" rx="230" ry="34" fill="#fff4e6" opacity="${r1(op*.85)}"/>`);
const MOTES=(n,y1,y2,col,k)=>{ let o=''; for(let i=0;i<n;i++){ const x=(i*97+k*41)%520+10, y=y1+((i*61+k*17)%Math.max(10,y2-y1)); o+=A('drift:'+((i%2)?14:-14)+':-26:'+r1(5+(i%5)),`<circle cx="${x}" cy="${y}" r="${r1(1.4+(i%3)*.7)}" fill="${col}" opacity=".75"/>`); } return o; };

/* --- palaces and pillars --- */
const PALS={
  gold: {wall:'#f4deb0',shade:'#d6b070',roof:'#e8a93c',line:'#9a6a1c',win:'#8a4a22',flag:'#d4482a',hi:'#fff3c8'},
  pre:  {wall:'#6c5c92',shade:'#4a3e72',roof:'#7a6aa0',line:'#2a2050',win:'#ffc878',flag:'#c85a5a',hi:'#a898c8'},
  dusk: {wall:'#a88a86',shade:'#6e5668',roof:'#b8843c',line:'#3e2c44',win:'#ffc060',flag:'#c04a3a',hi:'#e8c8b8'},
  night:{wall:'#2c2e5c',shade:'#1c1e46',roof:'#3c3c6c',line:'#14153a',win:'#ffc060',flag:'#8a3a4a',hi:'#5c5e9a'},
  sun:  {wall:'#d89a78',shade:'#a8685a',roof:'#c8863a',line:'#5a2e38',win:'#ffd080',flag:'#c04a3a',hi:'#ffd8a8'}
};
const DOME=(x,y,r,p)=>`<path d="M${r1(x-r)} ${y} C${r1(x-r)} ${r1(y-r*1.5)} ${r1(x-r*.3)} ${r1(y-r*1.7)} ${x} ${r1(y-r*2)} C${r1(x+r*.3)} ${r1(y-r*1.7)} ${r1(x+r)} ${r1(y-r*1.5)} ${r1(x+r)} ${y}Z" fill="${p.roof}" stroke="${p.line}" stroke-width="2.5"/>`+
  `<path d="M${r1(x+r*.2)} ${r1(y-r*1.25)} Q${r1(x+r*.7)} ${r1(y-r*.9)} ${r1(x+r*.86)} ${y}" fill="none" stroke="${p.hi}" stroke-width="3" opacity=".5"/><path d="M${x} ${r1(y-r*2)} L${x} ${r1(y-r*2.45)}" stroke="${p.line}" stroke-width="3"/><circle cx="${x}" cy="${r1(y-r*2.5)}" r="${r1(r*.1+2)}" fill="${p.roof}" stroke="${p.line}" stroke-width="2"/>`;
const ARCHW=(x,y,w,h,p)=>`<path d="M${r1(x-w/2)} ${y} L${r1(x-w/2)} ${r1(y-h*.6)} Q${x} ${r1(y-h*1.2)} ${r1(x+w/2)} ${r1(y-h*.6)} L${r1(x+w/2)} ${y}Z" fill="${p.win}" stroke="${p.line}" stroke-width="2"/>`;
/* a wide Indraprastha palace: long colonnade base, two side towers, a tall central hall with a big dome, banners */
const PALACE=(cx,y,s,pk)=>{ const p=PALS[pk]||pk; let o=`<g transform="translate(${cx} ${y}) scale(${s})">`;
  o+=`<rect x="-270" y="-110" width="540" height="110" fill="${p.wall}" stroke="${p.line}" stroke-width="3"/><rect x="-270" y="-110" width="540" height="12" fill="${p.roof}" stroke="${p.line}" stroke-width="2"/>`;
  for(let i=-5;i<=5;i++) o+=ARCHW(i*48,-4,30,84,p);
  [-1,1].forEach(d=>{ const x=d*196; o+=`<rect x="${x-46}" y="-250" width="92" height="142" fill="${p.wall}" stroke="${p.line}" stroke-width="3"/><rect x="${x+(d>0?10:-46)}" y="-250" width="36" height="142" fill="${p.shade}" opacity=".55"/>`+ARCHW(x,-130,26,64,p)+ARCHW(x,-200,22,48,p)+DOME(x,-250,40,p);
    o+=`<rect x="${d*258-16}" y="-160" width="32" height="52" fill="${p.wall}" stroke="${p.line}" stroke-width="2.5"/>`+DOME(d*258,-160,22,p); });
  o+=`<rect x="-112" y="-296" width="224" height="190" fill="${p.wall}" stroke="${p.line}" stroke-width="3"/><rect x="40" y="-296" width="72" height="190" fill="${p.shade}" opacity=".5"/>`;
  [-70,0,70].forEach(x=>{ o+=ARCHW(x,-118,34,92,p)+ARCHW(x,-226,28,60,p); });
  o+=DOME(0,-296,72,p);
  o+=A('rock:5:1.8:0:-450',`<path d="M0 -452 L0 -486" stroke="${p.line}" stroke-width="3"/><path d="M0 -484 L46 -468 L0 -452Z" fill="${p.flag}" stroke="${p.line}" stroke-width="2"/>`);
  o+=`<rect x="-310" y="0" width="620" height="12" fill="${p.shade}" stroke="${p.line}" stroke-width="2"/><rect x="-340" y="12" width="680" height="12" fill="${p.wall}" stroke="${p.line}" stroke-width="2"/>`;
  return o+'</g>'; };
const PIL=(x,col,hi,top)=>`<rect x="${x-32}" y="${top}" width="64" height="${1000-top}" fill="${col}"/><rect x="${x-32}" y="${top}" width="15" height="${1000-top}" fill="${hi}" opacity=".45"/><rect x="${x-46}" y="${top-6}" width="92" height="26" rx="6" fill="${col}"/><rect x="${x-44}" y="${top+20}" width="88" height="8" fill="${hi}" opacity=".35"/>`;
const STEPS=(y,c1,c2)=>`<rect x="-20" y="${y}" width="580" height="14" fill="${c1}"/><rect x="-20" y="${y+14}" width="580" height="16" fill="${c2}"/><rect x="-20" y="${y+30}" width="580" height="18" fill="${c1}"/><rect x="-20" y="${y+48}" width="580" height="1000" fill="${c2}"/>`;
const BANN=(x,y,h,col)=>A('rock:5:1.7:'+x+':'+y,`<path d="M${x} ${y} L${x} ${y+h}" stroke="#8a5a14" stroke-width="3"/><path d="M${x} ${y+4} L${x+44} ${r1(y+22)} L${x} ${y+40}Z" fill="${col}" stroke="#8a5a14" stroke-width="2"/>`);
const SUNRAYS=(cx,cy,op,n)=>A(`spin:120:${cx}:${cy}`,[...Array(n||12)].map((_,i)=>{ const a=i*6.2832/(n||12); return `<path d="M${cx} ${cy} L${r1(cx+Math.cos(a)*900)} ${r1(cy+Math.sin(a)*900)} L${r1(cx+Math.cos(a+.1)*900)} ${r1(cy+Math.sin(a+.1)*900)}Z" fill="#fff4cc" opacity="${op}"/>`; }).join(''));
const SHAFTS=(op)=>`<path d="M150 -20 L300 -20 L130 980 L-60 980Z" fill="#fff0c0" opacity="${op}"/><path d="M360 -20 L450 -20 L330 980 L190 980Z" fill="#fff0c0" opacity="${r1(op*.8)}"/><path d="M500 -20 L580 -20 L560 980 L440 980Z" fill="#fff0c0" opacity="${r1(op*.6)}"/>`;
const TREE=(x,y,s,c1,c2)=>`<path d="M${r1(x-7*s)} ${y} Q${r1(x-3*s)} ${r1(y-120*s)} ${r1(x-4*s)} ${r1(y-200*s)} L${r1(x+5*s)} ${r1(y-200*s)} Q${r1(x+6*s)} ${r1(y-120*s)} ${r1(x+9*s)} ${y}Z" fill="#4a3626"/>`+
  [[0,-240,64,44,c1],[-46,-200,48,34,c2],[48,-206,50,36,c2],[4,-290,40,30,c1],[-18,-166,40,26,c2]].map(([dx,dy,rx,ry,c])=>`<ellipse cx="${r1(x+dx*s)}" cy="${r1(y+dy*s)}" rx="${r1(rx*s)}" ry="${r1(ry*s)}" fill="${c}"/>`).join('');

/* --- skies --- */
const SKY_PRE=()=>skyBand([[0,'#1c1c52'],[.32,'#4a3a7e'],[.58,'#c6708e'],[.8,'#ffae7e'],[1,'#ffd9a0']]);
const SKY_DAY=()=>skyBand([[0,'#86b0e0'],[.3,'#f2d6ac'],[.55,'#ffd88a'],[.8,'#ffe9b8'],[1,'#fff4d8']]);
const SKY_DIV=()=>skyBand([[0,'#3a4a9a'],[.38,'#9a94d2'],[.68,'#ffd4a4'],[1,'#fff0d0']]);
const SKY_NIGHT=()=>skyBand([[0,'#050820'],[.45,'#101c46'],[.8,'#27285a'],[1,'#473a62']]);
const SKY_SUNSET=()=>skyBand([[0,'#34264e'],[.3,'#94406a'],[.55,'#ee7a48'],[.78,'#ffb458'],[1,'#ffdc98']]);
const SKY_DUSK2=()=>skyBand([[0,'#150f2e'],[.35,'#4a2850'],[.62,'#b44c4a'],[.85,'#e88a4c'],[1,'#f6b868']]);
const NSTARS=(n,h,k)=>{ let o=''; for(let i=0;i<n;i++){ const x=(i*149+k*53)%520+10, y=(i*83+k*29)%h+6; o+=A('flick:'+r1(1.4+(i%5)*.5),`<circle cx="${x}" cy="${y}" r="${i%9?.9:1.5}" fill="#f0f0e0" opacity="${r1(.4+(i%4)*.12)}"/>`); } return o; };
const NMOON=(x,y,r)=>GL(x,y,r*3.2,'#c8d4ff',.35)+`<circle cx="${x}" cy="${y}" r="${r}" fill="#f4eed4"/><circle cx="${r1(x-r*.3)}" cy="${r1(y-r*.2)}" r="${r1(r*.22)}" fill="#d8d0b0" opacity=".6"/><circle cx="${r1(x+r*.32)}" cy="${r1(y+r*.28)}" r="${r1(r*.16)}" fill="#d8d0b0" opacity=".6"/>`;
const SUNDISC=(x,y,r,col)=>GL(x,y,r*3.4,col||'#fff0b0',.8)+`<circle cx="${x}" cy="${y}" r="${r}" fill="#fffae0"/>`;
const HILLS=(y,col,amp)=>`<path d="M-20 ${y} Q70 ${y-(amp||70)} 180 ${y-18} Q290 ${y-(amp||70)*1.2} 410 ${y-30} Q500 ${y-(amp||70)*.8} 560 ${y-8} L560 1000 L-20 1000Z" fill="${col}"/>`;
const FOREST=(y,col,n,k,hmin,hmax)=>{ let o=`<path d="M-20 ${y} L560 ${y} L560 1000 L-20 1000Z" fill="${col}"/>`; for(let i=0;i<n;i++){ const x=-20+i*(580/(n-1))+((i*37+k)%30)-15, h=hmin+((i*53+k*7)%(hmax-hmin)), r=22+((i*29+k)%22); o+=`<rect x="${x-4}" y="${y-h*.55}" width="8" height="${h*.55}" fill="${col}"/><ellipse cx="${x}" cy="${y-h*.62}" rx="${r*1.15}" ry="${r*1.4}" fill="${col}"/><ellipse cx="${x-r*.7}" cy="${y-h*.42}" rx="${r*.8}" ry="${r}" fill="${col}"/><ellipse cx="${x+r*.7}" cy="${y-h*.44}" rx="${r*.8}" ry="${r}" fill="${col}"/>`; } return o; };

/* --- village, cows, dust, arrows --- */
const HUT=(x,y,s,lit,wall,roof)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-34" y="-46" width="68" height="46" fill="${wall}"/><path d="M-46 -44 L0 -92 L46 -44Z" fill="${roof}"/>`+(lit?`<rect x="-8" y="-34" width="16" height="22" rx="3" fill="#ffc060"/>`+GL(0,-24,26,'#ffb050',.45):'')+`</g>`;
const COW=(x,y,s,col,flip,dark)=>`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})" fill="${col}"><ellipse cx="0" cy="-50" rx="52" ry="26"/><ellipse cx="-34" cy="-62" rx="22" ry="20"/>`+
  [-34,-18,22,38].map((lx,i)=>`<rect x="${lx-4}" y="-34" width="9" height="${i%2?34:32}" rx="3"/>`).join('')+
  `<ellipse cx="60" cy="-66" rx="25" ry="15" transform="rotate(24 60 -66)"/><path d="M62 -78 Q68 -94 82 -90" fill="none" stroke="${dark}" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="46" cy="-76" rx="9" ry="5" transform="rotate(-30 46 -76)"/><path d="M-50 -58 Q-74 -44 -68 -14" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"/><ellipse cx="76" cy="-58" rx="5" ry="3.4" fill="${dark}"/></g>`;
const DUSTC=(x,y,s,op,per)=>A(`drift:${r1(70*s)}:${r1(-16*s)}:${per||2.6}`,`<ellipse cx="${x}" cy="${y}" rx="${r1(60*s)}" ry="${r1(22*s)}" fill="#d8c8a4" opacity="${op}"/><ellipse cx="${r1(x-34*s)}" cy="${r1(y-12*s)}" rx="${r1(38*s)}" ry="${r1(18*s)}" fill="#e6d8b4" opacity="${r1(op*.8)}"/>`);
const ARROWS=(x,y,delay)=>A(`fadeout:${r1(delay+.7)}:.3`,A(`slide:-380:-10:.3:${delay}`,`<line x1="${x-70}" y1="${y}" x2="${x+30}" y2="${y}" stroke="#ffe39a" stroke-width="10" opacity=".3" filter="url(#b4)"/><line x1="${x-60}" y1="${y}" x2="${x+28}" y2="${y}" stroke="#fff0c0" stroke-width="3" stroke-linecap="round"/><polygon points="${x+28},${y-6} ${x+44},${y} ${x+28},${y+6}" fill="#fff0c0"/>`));

/* --- veena (Narad) --- */
const VEENA=(x,y,s)=>`<g transform="translate(${x} ${y}) rotate(-50) scale(${s})"><rect x="-70" y="-5" width="210" height="10" rx="4" fill="#7a4a22" stroke="#3a200c" stroke-width="2"/>`+[-30,0,30,60,90].map(f=>`<path d="M${f} -5 L${f} 5" stroke="#e6c070" stroke-width="2"/>`).join('')+`<ellipse cx="-86" cy="0" rx="34" ry="28" fill="#a8602a" stroke="#3a200c" stroke-width="3"/><ellipse cx="-92" cy="-4" rx="14" ry="10" fill="#d89a52" opacity=".6"/><circle cx="140" cy="0" r="16" fill="#a8602a" stroke="#3a200c" stroke-width="3"/><path d="M-60 0 L150 0" stroke="#fff0c0" stroke-width="1.4"/></g>`;

/* --- interiors: layered halls --- */
const HALLP={
  warm:{wall:'#8a4a30',arch:'#5e2a1c',inner:'#ffd78a',floor:'#c98a4a',floor2:'#a8683a',col:'#e6b060',hi:'#fff0c0',glow:'#ffc060'},
  gold:{wall:'#c89a60',arch:'#8a5a30',inner:'#fff0c0',floor:'#ecc78a',floor2:'#d0a468',col:'#f0cc78',hi:'#fff8d8',glow:'#ffe0a0'},
  blue:{wall:'#26305e',arch:'#161c40',inner:'#6a78b8',floor:'#323c70',floor2:'#242c56',col:'#4a5890',hi:'#9aa8e0',glow:'#8a98d8'},
  maroon:{wall:'#4a1420',arch:'#2a0a12',inner:'#ffc060',floor:'#6a2a20',floor2:'#4a1c16',col:'#d8a04a',hi:'#ffe2a0',glow:'#ffb050'}
};
const L=f=>typeof f==='function'?f():(f||'');
const HALL=(pk,o)=>{ const p=HALLP[pk]; o=o||{};
  return {
    sky:()=>`<rect x="-20" y="-20" width="580" height="1000" fill="${p.wall}"/>`,
    far:()=>[[40,170],[190,160],[345,160]].map(([x,w])=>`<path d="M${x} 790 L${x} 470 Q${x+w/2} 360 ${x+w} 470 L${x+w} 790Z" fill="${p.arch}"/><path d="M${x+10} 790 L${x+10} 480 Q${x+w/2} 384 ${x+w-10} 480 L${x+w-10} 790Z" fill="${p.inner}" opacity=".9"/>`).join('')+`<rect x="0" y="780" width="540" height="12" fill="${p.col}"/>`+GL(270,640,300,p.glow,.35)+L(o.back),
    mid:()=>[0,1].map(i=>PIL(i?500:40,p.col,p.hi,360)).join('')+[[110,300],[270,250],[430,300]].map(([x,h])=>A('rock:1.4:3:'+x+':0',`<path d="M${x} 0 L${x} ${h-30}" stroke="${p.col}" stroke-width="2"/>`)+DIYA(x,h,1.1)).join('')+L(o.mid),
    art:()=>`<path d="M-20 800 L560 800 L560 1000 L-20 1000Z" fill="${p.floor}"/>`+[0,1,2,3,4,5].map(i=>`<path d="M${i*110-30} 800 L${i*190-210} 1000" stroke="${p.floor2}" stroke-width="3" opacity=".7"/>`).join('')+`<path d="M-20 868 L560 868 M-20 940 L560 940" stroke="${p.floor2}" stroke-width="3" opacity=".6"/>`+`<path d="M230 800 L310 800 L430 1000 L110 1000Z" fill="${p.arch}" opacity=".35"/>`+L(o.art),
    near:()=>MOTES(10,260,820,'#ffe2a0',3)+`<rect x="-20" y="-20" width="580" height="1000" fill="${p.glow}" opacity=".04"/>`+L(o.near)
  }; };

/* --- the chamber door (shot 1, shot 8) --- */
const DOORWAY=(cx,fy,w,h,p)=>{ const x0=cx-w/2, x1=cx+w/2;
  return `<path d="M${x0-26} ${fy} L${x0-26} ${fy-h*.62} Q${cx} ${fy-h*1.28} ${x1+26} ${fy-h*.62} L${x1+26} ${fy}Z" fill="${p.frame}" stroke="${p.line}" stroke-width="4"/>`+
    `<path d="M${x0} ${fy} L${x0} ${fy-h*.6} Q${cx} ${fy-h*1.18} ${x1} ${fy-h*.6} L${x1} ${fy}Z" fill="${p.inner}"/>`+
    GL(cx,r1(fy-h*.45),r1(w*.9),'#ffd078',.5)+
    `<path d="M${x0} ${fy-h*.35} L${x1} ${fy-h*.35}" stroke="#c8903a" stroke-width="3" opacity=".5"/>`+
    DIYA(x0+30,fy-118,1.4)+DIYA(x1-30,fy-118,1.4)+
    `<rect x="${x0-10}" y="${fy-120}" width="14" height="120" fill="${p.frame}"/><rect x="${x1-4}" y="${fy-120}" width="14" height="120" fill="${p.frame}"/>`; };

/* --- costumes --- */
const NARAD_W={head:'jata2', hair:'none', beard:'white', beardLen:.7, top:'#f3ead0', bottom:'#f6f0de', sash:'#e0a640', mala:['#f6f2e4','#ffffff','#f6f2e4'], tilak:'namam', skin:'#b98a60', jewel:false, trim:null, aura:'gw'};
const NARAD=(o)=>Object.assign({c:RISHI, with:NARAD_W, gesture:false}, o);
const BRAHMIN_W={head:'none', hair:'bun', beard:'grey', beardLen:.4, top:'#e0d4b4', bottom:'#ddd2b8', sash:'#b8803a', tilak:true};
const THIEF_W={skin:'#171320', top:'#171320', bottom:'#171320', shin:'#171320', foot:'#171320', head:'turban', turban:'#171320', jewel:false, trim:null, sash:'#171320'};
const SIL_W={skin:'#120d14', top:'#120d14', bottom:'#120d14', shin:'#120d14', foot:'#120d14', sash:'#120d14', cape:'#120d14', garland:null, mala:null, trim:null, jewel:false, earring:false, aura:null};
const P=(c,x,y,s,o)=>Object.assign({c, x, y, s, gesture:false, life:.8}, o||{});

/* ---------- new pieces for v2 ---------- */
/* the rule as a golden seal: rings + five lamps (five brothers) round a centre lamp; slowly turning */
const SEAL_RING=(cx,cy,r)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#ffd98a" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="${r1(r*.82)}" fill="none" stroke="#ffcf6a" stroke-width="2" stroke-dasharray="10 8"/><circle cx="${cx}" cy="${cy}" r="${r1(r*.62)}" fill="#ffcf6a" opacity=".12" stroke="#ffe7a8" stroke-width="2"/>`+
  [0,1,2,3,4].map(k=>{ const a=-1.5708+k*1.2566, x=r1(cx+Math.cos(a)*r*.82), y=r1(cy+Math.sin(a)*r*.82); return GL(x,y,22,'#ffd070',.7)+`<circle cx="${x}" cy="${y}" r="7" fill="#fff2c0"/>`; }).join('');
const SEAL=(cx,cy,r)=>GL(cx,cy,r*1.5,'#ffc060',.45)+A(`spin:40:${cx}:${cy}`,SEAL_RING(cx,cy,r))+GL(cx,cy,r*.35,'#fff0b0',.8)+`<circle cx="${cx}" cy="${cy}" r="${r1(r*.12)}" fill="#fffae0"/>`;
/* the seal breaks: a crack draws across it, then shards fly out and the seal fades */
const SEAL_BREAK=(cx,cy,r,at)=>A(`fadeout:${r1(at+.35)}:.35`,SEAL(cx,cy,r))+
  A(`draw:${at}:.35`,`<path pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M${cx-r*1.1} ${cy-r*.3} L${cx-r*.4} ${cy+r*.1} L${cx-r*.1} ${cy-r*.35} L${cx+r*.3} ${cy+r*.2} L${cx+r*1.1} ${cy-r*.1}" fill="none" stroke="#fff6dc" stroke-width="6" stroke-linejoin="round" filter="url(#b4)"/>`)+
  A(`fadeout:${r1(at+1.1)}:.6`,[...Array(9)].map((_,k)=>{ const a=k*.698+.2, d=r*(1.1+(k%3)*.25), x=r1(cx+Math.cos(a)*d), y=r1(cy+Math.sin(a)*d);
    return A(`slide:${r1(cx-x)}:${r1(cy-y)}:.6:${r1(at+.3)}`,`<polygon points="${x},${y-10} ${x+12},${y+6} ${x-8},${y+9}" fill="#ffe08a" stroke="#fff6dc" stroke-width="1.5"/>`); }).join(''));
/* the weapon stand: Gandiva bow and quiver, with a soft glow */
const RACK=(x,y,s)=>GL(x,y-110*s,150*s,'#ffd890',.45)+`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="-230" width="12" height="230" fill="#5a2a14"/><rect x="58" y="-230" width="12" height="230" fill="#5a2a14"/><rect x="-80" y="-236" width="160" height="14" rx="4" fill="#7a3e1c"/><rect x="-80" y="-60" width="160" height="12" rx="4" fill="#7a3e1c"/>`+
  `<path d="M-40 -215 Q30 -130 -40 -45" fill="none" stroke="#e6b45a" stroke-width="7" stroke-linecap="round"/><path d="M-40 -215 L-40 -45" stroke="#fff0c8" stroke-width="1.6"/>`+
  `<rect x="18" y="-200" width="26" height="120" rx="8" fill="#8a3a1a" stroke="#3a1608" stroke-width="2"/>`+[22,30,38].map(ax=>`<path d="M${ax} -200 L${ax} -232" stroke="#d8c8a0" stroke-width="2.5"/><path d="M${ax-4} -232 L${ax} -240 L${ax+4} -232Z" fill="#e8e0c8"/>`).join('')+`</g>`;
/* a low desk + manuscript for Vyasa (drawn in front of him, so he looks seated behind it) */
const DESK=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-150" y="-14" width="300" height="20" rx="6" fill="#8a4a22" stroke="#3a1a08" stroke-width="3"/><rect x="-130" y="6" width="260" height="70" fill="#6a3418"/><rect x="-140" y="-34" width="280" height="22" rx="5" fill="#e8cc8a" stroke="#8a5a28" stroke-width="2"/>`+
  [0,1,2].map(k=>`<path d="M-120 ${-27+k*6} L120 ${-27+k*6}" stroke="#8a5a28" stroke-width="1.2" opacity=".6" stroke-dasharray="${10+k*4} 5"/>`).join('')+`</g>`;
/* the shloka panel: dark red-maroon cloth, ornate double gold frame, lotus at the top and bottom (no text in the art) */
const LOTUS=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">`+[-2,-1,0,1,2].map(k=>`<ellipse cx="${k*14}" cy="${-Math.abs(k)*-3-12}" rx="9" ry="22" transform="rotate(${k*24} ${k*14} 0)" fill="${k?'#f0a0a8':'#ffc4c8'}" stroke="#a8404c" stroke-width="1.5"/>`).join('')+`<ellipse cx="0" cy="4" rx="34" ry="6" fill="#6a8a3a"/></g>`;
const FRAME=(x0,y0,x1,y1)=>`<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" rx="22" fill="#2a0a14" opacity=".85" stroke="#e8b84a" stroke-width="4"/><rect x="${x0+12}" y="${y0+12}" width="${x1-x0-24}" height="${y1-y0-24}" rx="14" fill="none" stroke="#e8b84a" stroke-width="1.6" stroke-dasharray="3 6"/>`+
  [[x0,y0],[x1,y0],[x0,y1],[x1,y1]].map(([cx,cy])=>`<circle cx="${cx}" cy="${cy}" r="14" fill="#2a0a14" stroke="#ffd98a" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="5" fill="#ffd98a"/>`).join('');
const VYASA_W={beard:'white', beardLen:.9, head:'jata', top:'#e8a040', bottom:'#d88a2a', sash:'#fff0d0', mala:['#7a3a1a','#a85a2a','#7a3a1a'], tilak:true, skin:'#7a4e34'};
function WRITE(t0,n){ const o=[]; for(let i=0;i<n;i++){ const k=i%4; o.push([t0+i*.45,{rArmOut:20+k*3.4, rArmFwd:30, rElbow:70+((i*7)%5)*2.6-k*4, rHand:'fist', lArmOut:16, lArmFwd:26, lElbow:46, lHand:'open', headTilt:-10},.4]); } return o; }
const NIGHT_FIELD=(k)=>({ sky:()=>SKY_NIGHT()+NSTARS(46,520,k)+NMOON(420,180,34), far:()=>HILLS(640,'#2a3568',90)+HUT(60,690,.8,true,'#2a2e5a','#1a1c3c')+HUT(480,684,.7,true,'#2a2e5a','#1a1c3c'),
  mid:()=>TREE(30,780,.9,'#16203e','#1c2848')+TREE(520,770,.8,'#16203e','#1c2848')+`<path d="M-20 790 Q270 760 560 790 L560 1000 L-20 1000Z" fill="#232c52"/>` });
const CHAMBER=(o)=>HALL('warm',Object.assign({mid:()=>RACK(110,800,1.1)},o||{}));

/* ---------- the story ---------- */
VIDEO({
  title:'अर्जुन का वनवास', format:'short', target:58,
  keywords:['द्रौपदी','पांडव','नारद','नियम','वनवास','अर्जुन','युधिष्ठिर','ब्राह्मण','गायें','हथियार','धर्म','सत्य','महाभारत','आदिपर्व','चोर'],
  look:'mumma', sfx:true, transitionSound:'none', minShot:1.8, ending:3.0, handheld:.4,

  /* 1-second thumbnail after the fade to black: Arjuna with the bow in front of the breaking golden seal, Draupadi behind him, red-gold dusk, big title */
  thumb:{ dur:1, blank:.35, mood:{base:'neutral',vig:.05},
    cam:{keys:[[0,270,480,1.0],[1,270,480,1.0]]},
    sky:()=>skyBand([[0,'#2a0610'],[.35,'#8a1420'],[.65,'#e0502a'],[1,'#ffb04a']]), far:()=>SUNRAYS(270,640,.16,18)+SUNDISC(270,660,120,'#ffd890')+HILLS(800,'#5a1420',50),
    mid:()=>GL(270,620,300,'#ffc060',.5)+SEAL_RING(270,640,190)+`<path d="M90 580 L200 650 L250 590 L330 690 L460 620" fill="none" stroke="#fff6dc" stroke-width="8" stroke-linejoin="round" filter="url(#b4)"/>`,
    art:()=>`<path d="M-20 900 Q270 870 560 900 L560 1000 L-20 1000Z" fill="#3a0a14"/>`,
    near:()=>MOTES(20,500,950,'#ffd890',3),
    cast:[ P(DRAUPADI,110,1010,1.0,{expr:'sad',acts:[[0,'stand']],life:0}), P(ARJUNA,330,1000,1.3,{expr:'angry',props:{front:'bow'},acts:[[0,'heroic']],life:0}) ],
    front:()=>{ const T=(y,fs,fill,t)=>`<text x="270" y="${y}" text-anchor="middle" font-size="${fs}" fill="${fill}" style="font-family:'Mukta',sans-serif;font-weight:800;paint-order:stroke;stroke:#1a0508;stroke-width:${r1(fs*.22)}px;stroke-linejoin:round">${t}</text>`;
      return `<rect x="70" y="92" width="400" height="66" rx="33" fill="#c81e1e" stroke="#1a0508" stroke-width="5"/>`+T(140,40,'#ffffff','द्रौपदी का नियम')+T(275,108,'#ffd21f','अर्जुन ने')+T(405,124,'#ff6a2a','तोड़ा!'); } },

  shots:[
    /* 1 — Draupadi on the palace terrace at sunrise; the five Pandavas appear behind her one by one */
    { line:'द्रौपदी पाँच पतियों के साथ', scene:'av-palace', mood:'joy', fx:'petals', capTop:130,
      cam:{keys:[[0,270,640,1.0],[2.6,270,660,1.12]]},
      sky:SKY_DAY, far:()=>SUNRAYS(270,520,.1,14)+SUNDISC(400,500,44)+PALACE(270,760,.7,'gold'),
      mid:()=>BANN(40,470,120,'#d4482a')+BANN(500,470,120,'#e8a93c'),
      art:()=>`<rect x="-20" y="800" width="580" height="260" fill="#ecd29a"/>`+STEPS(810,'#f6e2b8','#ddb878'),
      near:()=>PIL(-10,'#e6c078','#fff0c0',520)+PIL(550,'#e6c078','#fff0c0',520),
      cast:[ P(YUDHISHTHIRA,270,850,.42,{expr:'serene',acts:[[0,'stand']],enter:{fade:.4,delay:.2,rise:20}}),
        P(BHIMA,190,856,.44,{expr:'smile',acts:[[0,'stand']],enter:{fade:.4,delay:.5,rise:20}}), P(ARJUNA,350,856,.42,{expr:'calm',acts:[[0,'heroic']],enter:{fade:.4,delay:.8,rise:20}}),
        P(NAKULA,110,862,.4,{expr:'smile',acts:[[0,'stand']],enter:{fade:.4,delay:1.1,rise:20}}), P(SAHADEVA,430,862,.4,{expr:'smile',acts:[[0,'stand']],enter:{fade:.4,delay:1.4,rise:20}}),
        P(DRAUPADI,270,960,.66,{expr:'serene',acts:[[0,'stand'],[1.6,'namaste',.6]]}) ] },

    /* 2 — close on Draupadi: she glances left and right at her husbands */
    { line:'कैसे रहीं?', dur:2, scene:'av-palace', mood:'calm', tr:'cut', capTop:130,
      cam:{keys:[[0,270,700,1.5],[2,270,690,1.75]]},
      sky:SKY_DAY, far:()=>SUNRAYS(270,520,.1,14)+PALACE(270,760,.7,'gold'), art:()=>`<rect x="-20" y="800" width="580" height="260" fill="#ecd29a"/>`,
      cast:[ P(DRAUPADI,270,1000,.9,{expr:'surprise',exprKeys:[[0,'surprise'],[1.2,'serene']],acts:[[0,'stand'],[.3,'lookL',.4],[1.0,'lookR',.4],[1.6,'stand',.3]]}) ] },

    /* 3 — the strict rule: a golden seal appears above the five brothers, who join their hands */
    { line:'उन्होंने एक सख़्त नियम बनाया था,', scene:'av-rule', mood:'divine', tr:'glow', fx:'sparks', capTop:130,
      cam:{keys:[[0,270,620,1.0],[3,270,600,1.1]]},
      sky:()=>`<rect x="-20" y="-20" width="580" height="1000" fill="#24081a"/>`, far:()=>SUNRAYS(270,430,.07,16),
      mid:()=>A('sscale:.2:.8',`<g transform="translate(270 430)">${SEAL(0,0,120)}</g>`),
      art:()=>`<rect x="-20" y="860" width="580" height="200" fill="#3a1020"/><rect x="-20" y="860" width="580" height="6" fill="#d8a040"/>`,
      near:()=>MOTES(16,300,880,'#ffdc90',2),
      cast:[ P(NAKULA,70,900,.46,{expr:'serene',acts:[[0,'stand'],[.9,'namaste',.5]]}), P(BHIMA,170,890,.5,{expr:'calm',acts:[[0,'stand'],[.7,'namaste',.5]]}),
        P(YUDHISHTHIRA,270,884,.5,{expr:'serene',acts:[[0,'stand'],[.5,'namaste',.5]]}), P(ARJUNA,370,890,.5,{expr:'calm',acts:[[0,'stand'],[.7,'namaste',.5]]}),
        P(SAHADEVA,470,900,.46,{expr:'serene',acts:[[0,'stand'],[.9,'namaste',.5]]}) ] },

    /* 4 — Arjuna in front; the seal behind him cracks and shatters */
    { line:'और अर्जुन ने उसे तोड़ दिया।', scene:'av-break', mood:'anger', tr:'cut', fx:'embers', capTop:130, shake:[1.1,.8,6], focus:{at:1.0,sound:'hit',dur:1.6,duck:.35},
      cam:{keys:[[0,270,640,1.15],[1.1,270,620,1.3,'snap'],[3,270,610,1.4]]},
      sky:()=>`<rect x="-20" y="-20" width="580" height="1000" fill="#1c0610"/>`+GL(270,500,320,'#ff5a2a',.3),
      mid:()=>SEAL_BREAK(270,470,130,1.0),
      art:()=>`<rect x="-20" y="880" width="580" height="200" fill="#2a0a14"/>`,
      near:()=>MOTES(18,300,900,'#ffb060',4),
      cast:[ P(ARJUNA,270,1000,.95,{expr:'calm',exprKeys:[[0,'calm'],[.9,'angry']],props:{front:'bow'},acts:[[0,'carry'],[.9,'heroic',.3]]}) ] },

    /* 5 — Narad arrives in divine light; the Pandavas join their hands */
    { line:'ऋषि नारद की सलाह पर', scene:'av-narad', mood:'divine', tr:'glow', fx:'sparks', capTop:130,
      cam:{keys:[[0,220,660,1.1],[2.6,280,660,1.0]]},
      sky:SKY_DIV, far:()=>SUNRAYS(270,430,.12,14)+PALACE(400,720,.5,'gold')+HILLS(740,'#b8aada',50), mid:()=>SHAFTS(.12)+TREE(486,816,.8,'#7a9a8a','#9ab8a0'),
      art:()=>`<rect x="-20" y="812" width="580" height="260" fill="#d8c8b0"/>`,
      near:()=>MOTES(22,300,900,'#fff0b0',5)+MIST(950,.3,14),
      cast:[ NARAD({x:200,y:900,s:.6,expr:'serene',life:.8,walk:{from:-260,dur:2.0},acts:[[0,'stand'],[2.0,'bless',.5]]}),
        P(YUDHISHTHIRA,400,870,.46,{flip:true,expr:'serene',acts:[[0,'stand'],[1.6,'namaste',.5]]}), P(ARJUNA,470,880,.46,{flip:true,expr:'calm',acts:[[0,'stand'],[1.8,'namaste',.5]]}) ],
      front:()=>A('walk:-260:2.0:0',VEENA(210,760,.5)) },

    /* 6 — Narad explains; the Pandavas and Draupadi listen, Yudhishthira nods */
    { line:'पांडवों ने नियम यह बनाया कि', scene:'av-narad', mood:'calm', tr:'dissolve', capTop:130,
      cam:{keys:[[0,320,700,1.0],[2.8,260,690,1.12]]},
      ...HALL('gold'),
      cast:[ NARAD({x:140,y:900,s:.62,expr:'serene',talk:true,life:.8,acts:[[0,'stand'],[.3,'explain',.5],[1.6,'point',.5]]}),
        P(YUDHISHTHIRA,320,860,.42,{flip:true,expr:'serene',talk:true,acts:[[0,'stand'],[1.2,'namaste',.5]]}), P(BHIMA,388,866,.44,{flip:true,expr:'calm',acts:[[0,'stand']]}),
        P(ARJUNA,452,858,.42,{flip:true,expr:'calm',acts:[[0,'stand'],[1.0,'lookL',.5]]}), P(NAKULA,350,904,.4,{flip:true,expr:'calm',acts:[[0,'stand']]}),
        P(SAHADEVA,420,908,.4,{flip:true,expr:'calm',acts:[[0,'stand']]}), P(DRAUPADI,494,912,.44,{flip:true,expr:'serene',acts:[[0,'stand']]}) ],
      front:()=>VEENA(150,760,.52) },

    /* 7 — the chamber: Draupadi and Yudhishthira inside, framed by the lit doorway; camera pushes in */
    { line:'द्रौपदी के साथ किसी भाई के रहते', scene:'av-door', mood:'calm', tr:'iris', trAt:[270,640], capTop:130,
      cam:{keys:[[0,270,660,1.0],[3,270,640,1.25]]},
      sky:()=>`<rect x="-20" y="-20" width="580" height="1000" fill="#1a0a16"/>`+GL(270,640,360,'#ffb050',.25), far:()=>DOORWAY(270,860,230,420,{frame:'#6a3a18',line:'#240e06',inner:'#ffd88a'}),
      mid:()=>[40,500].map(x=>PIL(x,'#6a3a28','#c88a58',380)).join(''), art:()=>`<rect x="-20" y="860" width="580" height="200" fill="#2a1018"/><rect x="-20" y="860" width="580" height="6" fill="#d8a040"/>`,
      near:()=>[70,470].map(x=>DIYA(x,935,1.5)).join('')+MOTES(16,300,880,'#ffdc90',2),
      cast:[ P(YUDHISHTHIRA,225,858,.5,{expr:'smile',talk:true,acts:[[0,'stand'],[.6,'explain',.6]]}), P(DRAUPADI,318,862,.5,{flip:true,expr:'smile',acts:[[0,'stand'],[1.4,'lookL',.5]]}) ] },

    /* 8 — another brother walks up to the door; the light turns red as a warning */
    { line:'दूसरा अंदर गया,', dur:2.2, scene:'av-door', mood:'shock', tr:'cut', capTop:130,
      cam:{keys:[[0,200,700,1.15],[2.2,260,690,1.25]]},
      sky:()=>`<rect x="-20" y="-20" width="580" height="1000" fill="#1a0a16"/>`, far:()=>DOORWAY(330,860,200,400,{frame:'#6a3a18',line:'#240e06',inner:'#ffd88a'})+A('fadein:1.0:.5',GL(330,700,200,'#ff3a2a',.5)),
      art:()=>`<rect x="-20" y="860" width="580" height="200" fill="#2a1018"/><rect x="-20" y="860" width="580" height="6" fill="#d8a040"/>`,
      near:()=>MOTES(10,300,880,'#ffdc90',5),
      cast:[ P(BHIMA,250,920,.62,{expr:'calm',walk:{from:-240,dur:1.4},acts:[[0,'stand'],[1.5,'shock',.4]],exprKeys:[[0,'calm'],[1.5,'surprise']]}) ] },

    /* 9 — the price: a lone brother walks into the forest at dusk, long shadow */
    { line:'तो उसे वनवास जाना होगा।', scene:'av-exit', mood:'sad', tr:'dip', fx:'embers', capTop:130,
      cam:{keys:[[0,270,640,1.2],[2.8,270,620,1.0]]},
      sky:SKY_DUSK2, far:()=>SUNDISC(270,610,52,'#ffd890')+HILLS(730,'#6a3050',60), mid:()=>FOREST(800,'#2c1634',9,5,160,270),
      art:()=>`<path d="M-20 850 Q270 826 560 856 L560 1000 L-20 1000Z" fill="#3a1c3c"/><path d="M150 1000 Q250 900 270 850" stroke="#e6a070" stroke-width="34" fill="none" opacity=".3"/>`,
      near:()=>FOREST(1040,'#150a1c',6,2,90,150),
      cast:[ P(ARJUNA,270,870,.5,{with:SIL_W,expr:'calm',walk:{from:-120,dur:2.8},acts:[[0,'stand']]}) ] },

    /* 10 — night: two thieves creep up to the brahmin's cow pen */
    { line:'एक दिन चोर', dur:2, scene:'av-night', mood:'shock', tr:'dip', fx:'flies', capTop:130,
      cam:{keys:[[0,330,680,1.25],[2,290,680,1.15]]},
      ...NIGHT_FIELD(2),
      art:()=>`<path d="M-20 836 Q270 808 560 840 L560 1000 L-20 1000Z" fill="#3e4a7a"/>`+[300,350,400,450,500].map(x=>`<rect x="${x}" y="830" width="6" height="70" fill="#5a4a38"/>`).join('')+`<path d="M296 846 L506 846 M296 876 L506 876" stroke="#6a5a46" stroke-width="5"/>`+
        COW(360,900,.5,'#bfae92',false,'#6a5a46')+COW(450,890,.46,'#a89880',true,'#5a4a38'),
      near:()=>MIST(950,.18,16),
      cast:[ P(SOLDIER,130,900,.5,{with:THIEF_W,expr:'calm',walk:{from:-200,dur:1.8},acts:[[0,'stand']]}), P(SOLDIER,220,890,.46,{with:THIEF_W,expr:'calm',walk:{from:-220,dur:1.8,delay:.15},acts:[[0,'stand'],[1.6,'point',.4]]}) ] },

    /* 11 — the thieves drive the cows away in dust; the brahmin runs after them, arm raised */
    { line:'ब्राह्मण की गायें चुरा ले गए', scene:'av-night', mood:'sad', tr:'whip', fx:'dust', capTop:130,
      cam:{keys:[[0,190,650,1.12],[3,350,650,1.0]]},
      ...NIGHT_FIELD(5),
      art:()=>`<path d="M-20 836 Q270 808 560 840 L560 1000 L-20 1000Z" fill="#3e4a7a"/>`+
        A('walk:-260:3.2:0',COW(250,880,.62,'#bfae92',false,'#6a5a46')+COW(330,860,.55,'#a89880',false,'#5a4a38')+COW(410,884,.6,'#b8a88c',false,'#5a4a38'))+DUSTC(220,888,1.2,.4,2.4)+DUSTC(380,890,1.0,.35,2.9),
      cast:[ P(SOLDIER,470,860,.34,{with:THIEF_W,expr:'calm',walk:{from:-260,dur:3.2},acts:[[0,'stand']]}),
        P(BRAHMIN,110,920,.54,{with:BRAHMIN_W,expr:'sad',talk:true,walk:{from:-160,dur:2.4,delay:.4},acts:[[0,'armUp'],[2.6,'plead',.5]]}) ] },

    /* 12 — Arjuna outside the chamber; through the door his bow glows on the stand */
    { line:'और अर्जुन के हथियार उसी कक्ष में थे', scene:'av-door', mood:'calm', tr:'fade', capTop:130,
      cam:{keys:[[0,200,690,1.0],[3.2,300,680,1.2]]},
      sky:()=>`<rect x="-20" y="-20" width="580" height="1000" fill="#262e5a"/>`,
      mid:()=>`<rect x="-20" y="360" width="580" height="500" fill="#3a4478"/>`+DOORWAY(330,820,190,380,{frame:'#c89a50',line:'#5a3a14',inner:'#ffe6a8'})+RACK(330,810,.7)+`<rect x="-20" y="820" width="580" height="14" fill="#6a5a8a"/>`+PIL(30,'#2e3868','#8a98d8',330)+PIL(510,'#2e3868','#8a98d8',330),
      art:()=>`<rect x="-20" y="834" width="580" height="200" fill="#202850"/>`+GL(330,836,170,'#ffcf80',.28),
      near:()=>MOTES(12,300,860,'#ffe0a0',9),
      cast:[ P(ARJUNA,140,920,.6,{expr:'sad',acts:[[0,'stand'],[.6,'lookR',.5],[1.8,'point',.5]]}) ] },

    /* 13 — inside: Yudhishthira and Draupadi sit and talk, the bow on its stand behind them */
    { line:'जहाँ युधिष्ठिर द्रौपदी के साथ थे।', scene:'av-hall', mood:'calm', tr:'dissolve', capTop:130,
      cam:{keys:[[0,300,700,1.05],[3,320,690,1.18]]},
      ...CHAMBER(),
      cast:[ P(YUDHISHTHIRA,290,900,.62,{expr:'smile',talk:true,acts:[[0,'stand'],[.5,'explain',.6],[2,'stand',.5]]}), P(DRAUPADI,420,906,.62,{flip:true,expr:'smile',acts:[[0,'stand'],[1.6,'namaste',.5]]}) ] },

    /* 14 — close on Arjuna: the dilemma, then the decision (looks down, then up, jaw set) */
    { line:'धर्म निभाने के लिए', dur:2.4, scene:'av-face', mood:'anger', tr:'zoom', capTop:130,
      cam:{keys:[[0,270,640,1.6],[2.4,270,610,1.9]]},
      ...HALL('blue',{back:()=>GL(130,600,150,'#e08a7a',.25)}),
      cast:[ P(ARJUNA,270,940,1.1,{expr:'sad',exprKeys:[[0,'sad'],[1.2,'angry']],acts:[[0,'lookDown'],[1.2,'lookUp',.6]]}) ] },

    /* 15 — Arjuna strides to the door and through it into the light */
    { line:'अर्जुन अंदर गए,', dur:2.2, scene:'av-door', mood:'shock', tr:'cut', capTop:130,
      cam:{keys:[[0,220,690,1.05],[2.2,320,680,1.3]]},
      sky:()=>`<rect x="-20" y="-20" width="580" height="1000" fill="#262e5a"/>`,
      mid:()=>`<rect x="-20" y="360" width="580" height="500" fill="#3a4478"/>`+DOORWAY(340,820,190,380,{frame:'#c89a50',line:'#5a3a14',inner:'#ffe6a8'})+A('fadein:1.2:.6',GL(340,640,220,'#fff0c0',.7))+PIL(30,'#2e3868','#8a98d8',330),
      art:()=>`<rect x="-20" y="834" width="580" height="200" fill="#202850"/>`,
      cast:[ P(ARJUNA,330,860,.5,{expr:'angry',walk:{from:-230,dur:1.4},exit:{at:1.5,fade:.5},acts:[[0,'stand']]}) ] },

    /* 16 — he takes the bow from the stand; Yudhishthira and Draupadi are startled */
    { line:'हथियार उठाए', dur:2, scene:'av-hall', mood:'shock', tr:'cut', capTop:130,
      cam:{keys:[[0,200,700,1.15],[2,220,690,1.3]]},
      ...CHAMBER({mid:()=>A('fadeout:.5:.2',RACK(110,800,1.1))+`<g transform="translate(110 0)">${GL(0,690,150,'#ffd890',.3)}</g>`}),
      cast:[ P(ARJUNA,150,900,.7,{expr:'angry',props:{front:'bow'},enter:{fade:.3,delay:.4},acts:[[0,'heroic']]}),
        P(YUDHISHTHIRA,340,890,.56,{flip:true,expr:'surprise',acts:[[0,'stand'],[.6,'shock',.4]]}), P(DRAUPADI,450,896,.56,{flip:true,expr:'surprise',acts:[[0,'stand'],[.8,'recoil',.4]]}) ] },

    /* 17 — the chase under the moon: arrows fly, the thieves scatter */
    { line:'और गायें', dur:2.4, scene:'av-chase', mood:'anger', tr:'whip', fx:'dust', capTop:130, shake:[.5,1.6,2.2], focus:{at:.6,sound:'bowshot',dur:1.8,duck:.3},
      cam:{keys:[[0,140,650,1.3],[1.2,300,650,1.2],[2.4,360,650,1.1]]},
      sky:()=>SKY_NIGHT()+NSTARS(50,520,4)+NMOON(150,170,36), far:()=>HILLS(640,'#1c2450',90)+HILLS(700,'#242d5a',60),
      mid:()=>TREE(40,770,.8,'#16203e','#1c2848')+TREE(500,764,.8,'#16203e','#1c2848'),
      art:()=>`<path d="M-20 820 Q270 796 560 826 L560 1000 L-20 1000Z" fill="#2e3862"/>`+COW(480,860,.46,'#d4c4a6',false,'#6a5a46')+
        DUSTC(160,894,1.5,.5,1.4)+DUSTC(330,880,1.2,.45,1.7)+ARROWS(380,780,.5)+ARROWS(430,810,1.0)+ARROWS(400,760,1.5),
      cast:[ P(ARJUNA,200,900,.56,{expr:'angry',props:{front:'bow'},walk:{from:-300,dur:1.6},acts:[[0,'heroic'],[1.7,'point',.3]]}),
        P(SOLDIER,430,840,.3,{with:THIEF_W,walk:{from:-60,dur:1.6},exit:{at:1.6,fade:.7},acts:[[0,'shock']]}), P(SOLDIER,490,830,.28,{with:THIEF_W,walk:{from:-70,dur:1.6,delay:.1},exit:{at:1.5,fade:.7},acts:[[0,'recoil']]}) ] },

    /* 18 — the cows are safe; the brahmin folds his hands to Arjuna */
    { line:'बचा लीं।', dur:2, scene:'av-chase', mood:'hope', tr:'dissolve', capTop:130,
      cam:{keys:[[0,270,700,1.0],[2,270,690,1.1]]},
      sky:()=>SKY_NIGHT()+NSTARS(46,520,8)+NMOON(400,180,40), far:()=>HILLS(650,'#1c2450',80)+GL(270,700,300,'#ffd890',.18),
      mid:()=>TREE(40,780,.9,'#16203e','#1c2848')+COW(120,806,.4,'#b8a88c',false,'#5a4a38')+COW(420,810,.42,'#cdbda0',true,'#6a5a46'),
      art:()=>`<path d="M-20 830 Q270 806 560 836 L560 1000 L-20 1000Z" fill="#2e3862"/>`+COW(250,862,.5,'#c4b496',false,'#6a5a46'),
      near:()=>MOTES(14,420,900,'#ffe2a0',4),
      cast:[ P(BRAHMIN,180,910,.58,{with:BRAHMIN_W,expr:'smile',acts:[[0,'stand'],[.3,'namaste',.5]]}), P(ARJUNA,370,910,.58,{flip:true,expr:'calm',props:{front:'bow'},acts:[[0,'carry'],[.8,'bless',.5]]}) ] },

    /* 19 — Yudhishthira forgives and stops him with an open hand; Arjuna bows his head */
    { line:'युधिष्ठिर ने माफ़ी देकर रोका,', scene:'av-hall', mood:'sad', tr:'dip', capTop:130,
      cam:{keys:[[0,270,700,1.05],[2.8,270,660,1.35]]},
      ...HALL('warm'),
      cast:[ P(ARJUNA,150,920,.92,{expr:'sad',props:{front:'bow'},acts:[[0,'carry'],[.3,'bowHead',.6]]}), P(YUDHISHTHIRA,392,920,.94,{flip:true,expr:'serene',talk:true,acts:[[0,'stand'],[.6,'give',.5],[1.8,'bless',.5]]}) ] },

    /* 20 — Arjuna shakes his head: he will not accept */
    { line:'पर अर्जुन नहीं माने।', dur:2.4, scene:'av-face', mood:'hope', tr:'cut', capTop:130,
      cam:{keys:[[0,270,640,1.55],[2.4,270,620,1.8]]},
      ...HALL('warm'),
      cast:[ P(ARJUNA,270,950,1.1,{expr:'serene',props:{front:'bow'},acts:[[0,'carry'],[.3,'carry+lookL',.3],[.7,'carry+lookR',.3],[1.1,'carry+lookL',.3],[1.5,'heroic',.4]]}) ] },

    /* 21 — the source: Vyasa writes the Mahabharata by lamp light (no on-screen text: the caption carries the words) */
    { line:'महाभारत के आदिपर्व, अध्याय 205, श्लोक 29 में आता है—', scene:'av-shloka', mood:'divine', tr:'glow', capTop:130,
      cam:{keys:[[0,270,700,1.1],[4,270,680,1.3]]},
      sky:()=>skyBand([[0,'#1c1236'],[.5,'#3a1c40'],[1,'#6a3040']]), far:()=>SUNRAYS(270,620,.06,14)+GL(270,640,300,'#ffc870',.35),
      mid:()=>`<rect x="-20" y="900" width="580" height="200" fill="#2a1428"/>`+DIYA(110,900,1.6)+DIYA(430,900,1.6),
      near:()=>MOTES(18,300,900,'#ffdf8a',6),
      cast:[ P(RISHI,270,960,.75,{with:VYASA_W,expr:'serene',props:{front:'pen'},propTilt:-30,acts:[[0,'stand'],...WRITE(.2,8)]}) ],
      front:()=>DESK(270,880,1.0) },

    /* 22 — THE SHLOKA: its own still section. Fixed camera, golden frame, lines appear one by one and stay; no captions */
    { line:'न व्याजेन चरेद्धर्ममिति मे भवतः श्रुतम् । न सत्याद्विचलिष्यामि सत्येनायुधमालभे ॥', nocap:true, scene:'av-shloka', mood:'divine', tr:'fade', fx:'stars',
      cam:{keys:[[0,270,480,1.0],[1,270,480,1.0]]},
      sky:()=>skyBand([[0,'#14040c'],[.5,'#3a0a1c'],[1,'#1c0610']]), far:()=>GL(270,470,300,'#ffb050',.25),
      mid:()=>FRAME(40,250,500,700)+LOTUS(270,250,1.1)+LOTUS(270,712,.9)+DIYA(70,820,1.6)+DIYA(470,820,1.6),
      near:()=>MOTES(16,200,900,'#ffdf8a',6),
      calli:{lines:['न व्याजेन चरेद्धर्ममिति','मे भवतः श्रुतम् ।','न सत्याद्विचलिष्यामि','सत्येनायुधमालभे ॥'], source:'महाभारत · आदिपर्व 205.29', y:380, size:40, col:'#ffe9a8', delay:.5, gap:1.1, write:1.0, glow:true, scrim:false} },

    /* 23 — the meaning: Arjuna speaks to Yudhishthira, hand on heart */
    { line:'इसका अर्थ है कि धर्म का पालन किसी बहाने से नहीं होना चाहिए,', scene:'av-hall', mood:'calm', tr:'dip', capTop:130,
      cam:{keys:[[0,230,690,1.1],[4,250,660,1.35]]},
      ...HALL('maroon'),
      cast:[ P(ARJUNA,170,920,.9,{expr:'serene',talk:true,props:{front:'bow'},acts:[[0,'carry'],[.6,'explain',.5],[2.4,'carry',.5]]}), P(YUDHISHTHIRA,410,920,.9,{flip:true,expr:'sad',acts:[[0,'stand'],[2,'lookDown',.6]]}) ] },

    /* 24 — "I will not leave the truth": Arjuna heroic against a rising sun */
    { line:'मैं सत्य नहीं छोड़ूँगा—', dur:2.4, scene:'av-shloka', mood:'hope', tr:'glow', capTop:130,
      cam:{keys:[[0,270,640,1.4],[2.4,270,620,1.6]]},
      sky:()=>skyBand([[0,'#2a1a3e'],[.5,'#6a3a48'],[1,'#c0704a']]), far:()=>GL(270,560,320,'#ffd890',.55)+SUNRAYS(270,560,.09,14), mid:()=>`<rect x="-20" y="900" width="580" height="200" fill="#3a1a2a"/>`,
      near:()=>MOTES(14,300,900,'#ffe6a0',9),
      cast:[ P(ARJUNA,270,960,1.1,{expr:'serene',talk:true,props:{front:'bow'},acts:[[0,'carry'],[.8,'heroic',.5]]}) ] },

    /* 25 — Arjuna walks alone to the forest at sunset; Draupadi and Yudhishthira watch from the palace steps */
    { line:'और अर्जुन वनवास चले गए।', scene:'av-exit', mood:'sad', tr:'wipe', fx:'embers', capTop:130, dur:5,
      cam:{keys:[[0,150,640,1.45],[5,290,620,1.0]]},
      sky:SKY_SUNSET, far:()=>SUNDISC(360,560,64,'#ffe2a0')+SUNRAYS(360,560,.07,14)+HILLS(700,'#c0605a',60)+PALACE(96,730,.5,'sun'), mid:()=>FOREST(790,'#5a2c40',9,3,150,260)+MIST(790,.22,16),
      art:()=>`<path d="M-20 830 Q270 800 560 836 L560 1000 L-20 1000Z" fill="#7a3a48"/><path d="M60 1000 Q220 900 330 850 Q420 816 470 800" stroke="#e6a070" stroke-width="40" fill="none" opacity=".35"/>`,
      near:()=>FOREST(1000,'#2a1428',6,9,110,190),
      cast:[ P(YUDHISHTHIRA,70,870,.36,{expr:'sad',acts:[[0,'stand'],[1,'namaste',.6]]}), P(DRAUPADI,124,874,.36,{expr:'sad',acts:[[0,'stand'],[1.4,'weep',.6]]}),
        P(ARJUNA,380,884,.5,{expr:'sad',props:{front:'bow'},walk:{from:-230,dur:4.6},acts:[[0,'carry'],[3.8,'carry+lookL',.5]]}) ] }
  ]
});
