/* अर्जुन का वनवास — Short, about 60 s. Words come exactly from my-script.md.
   Build: node tools/build.js arjuna-vanvas-short-form
   Story (Mahabharata, Adi Parva): Draupadi, wife of the five Pandavas; Narad's rule (a brother who enters the room while another is with her
   goes into 12 years of exile); thieves steal a brahmin's cows; Arjuna's weapons are in that very room; he enters, takes the bow, saves the cows,
   then goes into exile anyway, with the shloka "न व्याजेन चरेद्धर्मम्...".
   Look (mumma): wide shots, small full-body characters, sky / far / mid / art / near layers in every shot for parallax.
   Camera: smooth keyframes only (no 'spring'/'snap'). Close-ups only on shots 7a/7b (Arjuna), 11 (forgiveness), 12a/12b (the shloka).
   Characters: standing figures hold still (breath, blink, mouth, one purposeful gesture). Walking only for Narad (4a), the brahmin running (6b),
   the chase (10a) and Arjuna leaving (13). Hair, cloth, banners and flames move in the wind.
   Hook text is ON for this video (the user asked for it). No intro, no end card. */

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
const P=(c,x,y,s,o)=>Object.assign({c, x, y, s, gesture:false}, o||{});

/* ---------- the story ---------- */
VIDEO({
  title:'अर्जुन का वनवास', format:'short', target:60,
  keywords:['द्रौपदी','पांडव','नारद','नियम','वनवास','अर्जुन','युधिष्ठिर','ब्राह्मण','गायें','धनुष','धर्म','सत्य','इंद्रप्रस्थ','चोर','बारह'],
  look:'mumma', music:'scenes', sfx:true, minShot:1.8, ending:3.0, handheld:.4,
  hook:{at:.2, hold:1.5, words:[
    {text:'पाँच पति,', size:96, y:350, delay:0},
    {text:'एक द्रौपदी...', size:78, y:470, delay:.45},
    {text:'और एक सख़्त नियम।', size:52, y:566, delay:.9}]},
  shots:[
    /* 1 — HOOK. Pre-dawn, a closed chamber door glowing from within, five diyas on the sill. Hook text slams in over it. */
    { line:'पाँच पति, एक द्रौपदी... और एक सख़्त नियम।', nocap:true, scene:'av-hook', mood:'hope', fx:'embers', dur:3.4,
      cam:{keys:[[0,270,560,1.0],[3.4,270,540,1.12]]},
      sky:SKY_PRE, far:()=>GL(270,520,260,'#ffcf80',.4)+PALACE(270,760,.8,'pre'),
      mid:()=>`<rect x="-20" y="740" width="580" height="300" fill="#2a2050"/>`+DOORWAY(270,860,150,330,{frame:'#7a4a22',line:'#2a1408',inner:'#ffd88a'}),
      art:()=>`<rect x="-20" y="860" width="580" height="200" fill="#1c1640"/><rect x="-20" y="860" width="580" height="8" fill="#e6b060"/>`,
      near:()=>[70,170,270,370,470].map((x,i)=>DIYA(x,930-(i%2)*6,1.9)).join('')+MOTES(14,300,900,'#ffdc90',1) },

    /* 2 — WIDE establishing: Indraprastha's huge palace at sunrise, golden light, slow push-in */
    { line:'यह है इंद्रप्रस्थ का विशाल राजमहल, सुबह की सुनहरी रोशनी में।', scene:'av-palace', mood:'joy', tr:'glow', fx:'petals', capTop:130,
      cam:{keys:[[0,270,610,1.0],[5,270,560,1.14]]},
      sky:SKY_DAY, far:()=>SUNRAYS(270,540,.1,14)+SUNDISC(380,520,46)+HILLS(740,'#e6c898',60)+A('drift:60:0:30',`<ellipse cx="90" cy="230" rx="110" ry="20" fill="#fff" opacity=".6"/><ellipse cx="400" cy="310" rx="130" ry="22" fill="#fff" opacity=".5"/>`),
      mid:()=>PALACE(270,810,.98,'gold')+BANN(40,430,120,'#d4482a')+BANN(500,430,120,'#e8a93c'),
      art:()=>`<rect x="-20" y="810" width="580" height="260" fill="#ecd29a"/>`+STEPS(822,'#f6e2b8','#ddb878')+`<path d="M-20 900 L560 900" stroke="#c89a50" stroke-width="3" opacity=".6"/>`,
      near:()=>PIL(-10,'#e6c078','#fff0c0',520)+PIL(550,'#e6c078','#fff0c0',520)+MIST(930,.25,18) },

    /* 3 — WIDE: the five Pandavas and Draupadi together, seen from far across the courtyard (depth: Draupadi in front) */
    { line:'द्रौपदी पाँचों पांडव भाइयों की पत्नी थीं।', scene:'av-court', mood:'calm', tr:'dissolve', capTop:130,
      cam:{keys:[[0,270,660,1.0],[4.2,270,700,1.16]]},
      sky:SKY_DAY, far:()=>SUNRAYS(270,500,.08,14)+HILLS(700,'#e8d0a0',50)+PALACE(270,740,.62,'gold'), mid:()=>TREE(40,812,.8,'#8aa86a','#a4c080')+TREE(500,806,.7,'#8aa86a','#a4c080')+BANN(110,560,100,'#d4482a')+BANN(430,560,100,'#e8a93c'),
      art:()=>`<rect x="-20" y="800" width="580" height="260" fill="#efd8a2"/><path d="M-20 830 Q270 800 560 830" stroke="#d4b070" stroke-width="3" fill="none"/>`+[0,1,2,3,4,5,6].map(i=>`<path d="M${i*90-20} 830 L${i*130-190} 1000" stroke="#d8b478" stroke-width="2" opacity=".5"/>`).join(''),
      near:()=>PIL(-16,'#dcb468','#fff0c0',560)+PIL(556,'#dcb468','#fff0c0',560)+A('drift:50:-10:12',`<ellipse cx="270" cy="960" rx="300" ry="30" fill="#fff4e0" opacity=".3"/>`),
      cast:[
        P(YUDHISHTHIRA,92,846,.4,{expr:'serene',acts:[[0,'stand']]}), P(BHIMA,170,852,.42,{expr:'calm',acts:[[0,'stand']]}),
        P(ARJUNA,376,852,.4,{expr:'calm',acts:[[0,'stand']]}), P(NAKULA,448,848,.38,{expr:'calm',acts:[[0,'stand']]}), P(SAHADEVA,512,846,.38,{expr:'calm',acts:[[0,'stand']]}),
        P(DRAUPADI,272,902,.46,{expr:'serene',acts:[[0,'stand']]})] },

    /* 4a — Narad arrives: divine light shafts, golden glow transition, a steady walk */
    { line:'तभी ऋषि नारद वहाँ पधारे।', scene:'av-narad', mood:'divine', tr:'glow', fx:'sparks', capTop:130,
      cam:{keys:[[0,230,660,1.1],[3.2,300,660,1.0]]},
      sky:SKY_DIV, far:()=>SUNRAYS(270,430,.12,14)+PALACE(400,720,.5,'gold')+HILLS(740,'#b8aada',50), mid:()=>SHAFTS(.12)+TREE(70,820,.9,'#7a9a8a','#9ab8a0')+TREE(486,816,.8,'#7a9a8a','#9ab8a0'),
      art:()=>`<rect x="-20" y="812" width="580" height="260" fill="#d8c8b0"/><path d="M-20 900 Q270 850 560 890" stroke="#b8a488" stroke-width="30" fill="none" opacity=".4"/>`,
      near:()=>MOTES(22,300,900,'#fff0b0',5)+MIST(950,.3,14),
      cast:[ NARAD({x:290,y:880,s:.56,expr:'serene',walk:{from:-300,dur:3.0},acts:[[0,'stand']]}) ],
      front:()=>VEENA(300,740,.5) },

    /* 4b — Narad advises the brothers so they will not quarrel (hall, warm light) */
    { line:'उन्होंने सलाह दी, ताकि भाइयों में आपस में झगड़ा न हो।', scene:'av-narad', mood:'calm', tr:'dissolve', capTop:130,
      cam:{keys:[[0,320,700,1.0],[4.4,260,690,1.14]]},
      ...HALL('gold'),
      cast:[ NARAD({x:140,y:900,s:.62,expr:'serene',talk:true,acts:[[0,'stand'],[.6,'explain',.6]]}),
        P(YUDHISHTHIRA,320,860,.42,{flip:true,expr:'serene',acts:[[0,'stand']]}), P(BHIMA,388,866,.44,{flip:true,expr:'calm',acts:[[0,'stand']]}),
        P(ARJUNA,452,858,.42,{flip:true,expr:'calm',acts:[[0,'stand']]}), P(NAKULA,350,904,.4,{flip:true,expr:'calm',acts:[[0,'stand']]}),
        P(SAHADEVA,420,908,.4,{flip:true,expr:'calm',acts:[[0,'stand']]}), P(DRAUPADI,494,912,.44,{flip:true,expr:'serene',acts:[[0,'stand']]}) ],
      front:()=>VEENA(150,760,.52) },

    /* 5a — the rule begins: Narad, one hand raised (wide hall, different light) */
    { line:'नियम यह बना: जब द्रौपदी किसी एक भाई के साथ हों, और दूसरा भाई उस कक्ष में जाए,', scene:'av-rule', mood:'divine', tr:'wipe', fx:'embers', capTop:130,
      cam:{keys:[[0,200,690,1.0],[5.2,300,670,1.12]]},
      ...HALL('maroon'),
      cast:[ NARAD({x:330,y:900,s:.66,expr:'serene',talk:true,acts:[[0,'stand'],[.8,'point',.6]]}),
        P(YUDHISHTHIRA,110,868,.4,{expr:'serene',acts:[[0,'stand']]}), P(ARJUNA,176,872,.4,{expr:'calm',acts:[[0,'stand']]}), P(BHIMA,462,872,.42,{flip:true,expr:'calm',acts:[[0,'stand']]}) ],
      front:()=>VEENA(340,762,.55) },

    /* 5b — the rule written in golden calligraphy over a glowing door and five lamps */
    { line:'तो उसे बारह वर्ष का वनवास भुगतना होगा।', scene:'av-rule', mood:'divine', tr:'iris', trAt:[270,640], fx:'sparks', capTop:130,
      cam:{keys:[[0,270,600,1.0],[5,270,570,1.1]]},
      sky:()=>`<rect x="-20" y="-20" width="580" height="1000" fill="#1a0a16"/>`+GL(270,640,360,'#ffb050',.25), far:()=>SUNRAYS(270,660,.06,16)+DOORWAY(270,860,120,260,{frame:'#6a3a18',line:'#240e06',inner:'#ffd88a'}),
      mid:()=>[60,480].map(x=>PIL(x,'#6a3a28','#c88a58',380)).join(''), art:()=>`<rect x="-20" y="860" width="580" height="200" fill="#2a1018"/><rect x="-20" y="860" width="580" height="6" fill="#d8a040"/>`,
      near:()=>[100,190,270,350,440].map((x,i)=>DIYA(x,935,1.5)).join('')+MOTES(16,300,880,'#ffdc90',2),
      calli:{lines:['द्रौपदी के साथ एक भाई हो,','और दूसरा कक्ष में आए,','तो बारह वर्ष का वनवास।'], silent:true, y:330, size:36, col:'#ffdf8a', delay:.5, gap:1.3, write:1.1, glow:true, scrim:true} },

    /* 6a — a moonlit night: thieves herd a brahmin's cows away across the plain, dust (wide, pan) */
    { line:'एक रात, गाँव के पास चोर एक ब्राह्मण की गायें हाँककर भाग रहे थे।', scene:'av-night', mood:'sad', tr:'dip', fx:'flies', capTop:130,
      cam:{keys:[[0,190,650,1.12],[5.2,350,650,1.0]]},
      sky:()=>SKY_NIGHT()+NSTARS(46,520,2)+NMOON(420,190,34), far:()=>HILLS(640,'#2a3568',90)+HUT(60,690,.8,true,'#2a2e5a','#1a1c3c')+HUT(150,700,.6,false,'#2a2e5a','#1a1c3c')+HUT(480,684,.7,true,'#2a2e5a','#1a1c3c'),
      mid:()=>TREE(30,780,.9,'#16203e','#1c2848')+TREE(520,770,.8,'#16203e','#1c2848')+`<path d="M-20 790 Q270 760 560 790 L560 1000 L-20 1000Z" fill="#232c52"/>`,
      art:()=>`<path d="M-20 836 Q270 808 560 840 L560 1000 L-20 1000Z" fill="#3e4a7a"/><path d="M-20 900 Q270 870 560 904" stroke="#6a76a8" stroke-width="26" fill="none" opacity=".4"/>`+
        A('walk:-260:3.6:0',COW(250,880,.62,'#bfae92',false,'#6a5a46')+COW(330,860,.55,'#a89880',false,'#5a4a38')+COW(190,858,.5,'#cdbda0',false,'#6a5a46')+COW(410,884,.6,'#b8a88c',false,'#5a4a38'))+DUSTC(220,888,1.2,.4,2.4)+DUSTC(380,890,1.0,.35,2.9),
      near:()=>MIST(950,.18,16)+MOTES(8,500,900,'#cdd6ff',7),
      cast:[ P(SOLDIER,150,870,.34,{with:THIEF_W,expr:'calm',walk:{from:-260,dur:3.6},acts:[[0,'stand']]}), P(SOLDIER,470,860,.32,{with:THIEF_W,expr:'calm',walk:{from:-260,dur:3.6,delay:.1},acts:[[0,'stand']]}) ] },

    /* 6b — the brahmin runs towards the palace, calling out (low track, dust) */
    { line:'ब्राह्मण महल की ओर दौड़ता हुआ पुकारने लगा।', scene:'av-run', mood:'shock', tr:'whip', fx:'dust', capTop:130,
      cam:{keys:[[0,200,650,1.18],[3.4,330,650,1.04]]},
      sky:()=>SKY_NIGHT()+NSTARS(40,520,6)+NMOON(110,170,30), far:()=>HILLS(650,'#1c2450',80)+PALACE(420,716,.48,'night')+GL(420,600,170,'#ffb860',.3),
      mid:()=>TREE(60,790,.9,'#16203e','#1c2848')+TREE(500,786,.7,'#16203e','#1c2848')+`<path d="M-20 780 Q270 756 560 780 L560 1000 L-20 1000Z" fill="#232c52"/>`,
      art:()=>`<path d="M-20 830 Q270 806 560 836 L560 1000 L-20 1000Z" fill="#2e3862"/><path d="M-20 900 Q270 860 560 880" stroke="#4a547c" stroke-width="30" fill="none" opacity=".45"/>`+DUSTC(210,890,1.1,.35,1.8),
      near:()=>MIST(955,.16,13),
      cast:[ P(BRAHMIN,340,896,.52,{with:BRAHMIN_W,expr:'surprise',talk:true,walk:{from:-300,dur:3.0},acts:[[0,'armUp']]}) ] },

    /* 7a — CLOSE-UP: Arjuna hears the cry. mood shock (calm face, head turns toward the sound) */
    { line:'अर्जुन ने वह पुकार सुनी।', dur:2.4, scene:'av-face', mood:'shock', tr:'cut', capTop:130,
      cam:{keys:[[0,270,640,1.6],[2.4,270,610,1.9]]},
      ...HALL('blue',{back:()=>GL(130,600,150,'#9aa8e0',.25)}),
      cast:[ P(ARJUNA,270,900,1.1,{expr:'surprise',acts:[[0,'stand'],[.5,'lookR',.7]]}) ] },

    /* 7b — CLOSE-UP: the dilemma turns to anger (mood anger), he looks down, then up toward the door */
    { line:'उनके चेहरे पर दुविधा थी।', dur:2.8, scene:'av-face', mood:'anger', tr:'zoom', capTop:130,
      cam:{keys:[[0,270,610,1.9],[2.8,270,590,2.25]]},
      ...HALL('blue',{back:()=>GL(130,600,150,'#e08a7a',.25)}),
      cast:[ P(ARJUNA,270,900,1.1,{expr:'angry',exprKeys:[[0,'sad'],[1.4,'angry']],acts:[[0,'lookDown'],[1.5,'lookUp',.8]]}) ] },

    /* 8 — WIDE: the door is the centre; Arjuna outside, lamp light inside with Yudhishthira and Draupadi */
    { line:'अर्जुन के हथियार उसी कक्ष में थे, जहाँ युधिष्ठिर और द्रौपदी थे।', scene:'av-door', mood:'calm', tr:'fade', capTop:130,
      cam:{keys:[[0,270,680,1.0],[6,270,670,1.2]]},
      sky:()=>`<rect x="-20" y="-20" width="580" height="1000" fill="#262e5a"/>`, far:()=>[0,1,2,3].map(i=>`<rect x="${-10+i*140}" y="360" width="30" height="440" fill="#323c70"/>`).join('')+`<rect x="-20" y="320" width="580" height="30" fill="#3a4580"/>`,
      mid:()=>`<rect x="-20" y="360" width="580" height="500" fill="#3a4478"/>`+DOORWAY(270,820,190,380,{frame:'#c89a50',line:'#5a3a14',inner:'#ffe6a8'})+`<rect x="-20" y="820" width="580" height="14" fill="#6a5a8a"/>`+PIL(30,'#2e3868','#8a98d8',330)+PIL(510,'#2e3868','#8a98d8',330),
      art:()=>`<rect x="-20" y="834" width="580" height="200" fill="#202850"/><path d="M-20 900 L560 900" stroke="#323c70" stroke-width="3"/>`+GL(270,836,170,'#ffcf80',.28),
      near:()=>MOTES(12,300,860,'#ffe0a0',9)+MIST(960,.15,15),
      cast:[ P(YUDHISHTHIRA,236,822,.3,{expr:'serene',acts:[[0,'stand']]}), P(DRAUPADI,306,826,.31,{expr:'serene',acts:[[0,'stand']]}),
        P(ARJUNA,100,900,.56,{expr:'sad',acts:[[0,'stand'],[.8,'lookR',.8]]}) ] },

    /* 9 — Arjuna goes in for the bow (dharma first). Draupadi and Yudhishthira are startled */
    { line:'धर्म निभाने के लिए अर्जुन भीतर गए और धनुष उठा लिया। द्रौपदी और युधिष्ठिर चकित रह गए।', scene:'av-door', mood:'shock', tr:'iris', trAt:[270,700], capTop:130,
      cam:{keys:[[0,230,700,1.0],[6,250,690,1.2]]},
      ...HALL('warm',{mid:()=>`<g transform="translate(70 0)"><rect x="-26" y="560" width="92" height="250" rx="6" fill="#5a2a1c"/><path d="M-14 590 Q26 720 -14 800 M10 590 Q50 720 10 800" stroke="#e6c070" stroke-width="4" fill="none"/><path d="M40 600 L40 800" stroke="#d8c8a0" stroke-width="3"/></g>`}),
      cast:[ P(ARJUNA,170,890,.62,{expr:'calm',acts:[[0,'point']],exit:{at:2.4,fade:.3}}),
        P(ARJUNA,170,890,.62,{expr:'angry',props:{front:'bow'},enter:{fade:.3,delay:2.4},acts:[[0,'heroic']]}),
        P(YUDHISHTHIRA,360,870,.5,{expr:'surprise',acts:[[0,'stand'],[3.2,'shock',.5]]}), P(DRAUPADI,448,876,.52,{expr:'surprise',acts:[[0,'stand'],[3.5,'recoil',.5]]}) ] },

    /* 10a — THE BIG SHOT: the chase. Fast camera, dust, arrows, thieves scatter, cows stay. */
    { line:'अर्जुन ने चोरों का पीछा किया और तीर चलाए। चोर भाग गए और गायें बच गईं।', scene:'av-chase', mood:'anger', tr:'whip', fx:'dust', capTop:130, shake:[.2,3.4,2.2], focus:{at:1.2,sound:'bowshot',dur:2.4,duck:.3},
      cam:{keys:[[0,120,650,1.35],[1.4,300,650,1.2],[2.8,380,650,1.25],[4.6,330,650,1.0]]},
      sky:()=>SKY_NIGHT()+NSTARS(50,520,4)+NMOON(150,170,36), far:()=>HILLS(640,'#1c2450',90)+HILLS(700,'#242d5a',60)+MIST(660,.12,10),
      mid:()=>TREE(40,770,.8,'#16203e','#1c2848')+TREE(500,764,.8,'#16203e','#1c2848')+COW(250,790,.34,'#8a7e6a',false,'#4a3e30')+COW(330,780,.3,'#7a7060',true,'#4a3e30'),
      art:()=>`<path d="M-20 820 Q270 796 560 826 L560 1000 L-20 1000Z" fill="#2e3862"/>`+
        A('walk:-120:2.4:.6',COW(420,880,.5,'#c4b496',false,'#6a5a46'))+A('walk:-40:2:1.4',COW(300,900,.55,'#b8a88c',true,'#5a4a38'))+COW(480,860,.46,'#d4c4a6',false,'#6a5a46')+
        DUSTC(160,894,1.5,.5,1.4)+DUSTC(330,880,1.2,.45,1.7)+DUSTC(440,872,1.0,.4,1.5)+ARROWS(380,780,1.2)+ARROWS(430,810,1.7)+ARROWS(400,760,2.2),
      near:()=>A('drift:160:0:1.6',`<ellipse cx="260" cy="960" rx="260" ry="26" fill="#d8c8a4" opacity=".28"/>`)+MOTES(10,520,900,'#e6d8b4',8),
      cast:[ P(ARJUNA,200,880,.5,{expr:'angry',props:{front:'bow'},walk:{from:-340,dur:2.8},acts:[[0,'heroic']]}),
        P(SOLDIER,430,830,.28,{with:THIEF_W,walk:{from:-60,dur:2.2},exit:{at:2.6,fade:1.0},acts:[[0,'stand']]}), P(SOLDIER,480,820,.26,{with:THIEF_W,walk:{from:-70,dur:2.2,delay:.1},exit:{at:2.4,fade:1.0},acts:[[0,'stand']]}) ] },

    /* 10b — the cows are safe; the brahmin folds his hands to Arjuna (soft warm moonlight, hope) */
    { line:'ब्राह्मण ने हाथ जोड़ दिए।', dur:2.6, scene:'av-chase', mood:'hope', tr:'dissolve', capTop:130,
      cam:{keys:[[0,270,700,1.0],[2.6,270,690,1.1]]},
      sky:()=>SKY_NIGHT()+NSTARS(46,520,8)+NMOON(400,180,40), far:()=>HILLS(650,'#1c2450',80)+GL(270,700,300,'#ffd890',.18),
      mid:()=>TREE(40,780,.9,'#16203e','#1c2848')+TREE(506,776,.8,'#16203e','#1c2848')+COW(120,806,.4,'#b8a88c',false,'#5a4a38')+COW(420,810,.42,'#cdbda0',true,'#6a5a46'),
      art:()=>`<path d="M-20 830 Q270 806 560 836 L560 1000 L-20 1000Z" fill="#2e3862"/>`+COW(250,862,.5,'#c4b496',false,'#6a5a46')+COW(70,896,.56,'#a89880',false,'#5a4a38'),
      near:()=>MIST(955,.18,15)+MOTES(14,420,900,'#ffe2a0',4),
      cast:[ P(BRAHMIN,190,900,.56,{with:BRAHMIN_W,expr:'serene',acts:[[0,'stand'],[.7,'namaste',.6]]}), P(ARJUNA,370,900,.56,{expr:'calm',props:{front:'bow'},acts:[[0,'carry']]}) ] },

    /* 11 — CLOSE: Arjuna stands before Yudhishthira; he forgives and stops him (push-in from wide to close) */
    { line:'लौटकर अर्जुन युधिष्ठिर के सामने आए। युधिष्ठिर ने माफ़ी देकर रोका, कहा, तुमने तो धर्म निभाया।', scene:'av-hall', mood:'sad', tr:'dip', capTop:130,
      cam:{keys:[[0,270,700,1.05],[3.0,270,680,1.3],[8,270,640,1.75]]},
      ...HALL('warm'),
      cast:[ P(ARJUNA,150,900,.98,{expr:'sad',acts:[[0,'bowHead']]}), P(YUDHISHTHIRA,392,900,1.0,{flip:true,expr:'serene',talk:true,acts:[[0,'stand'],[3.4,'give',.6]]}) ] },

    /* 12a — the shloka in golden calligraphy over Arjuna (medium close, glow in) */
    { line:'न व्याजेन चरेद्धर्ममिति मे भवतः श्रुतम् । न सत्याद्विचलिष्यामि सत्येनायुधमालभे ॥', nocap:true, scene:'av-shloka', mood:'divine', tr:'glow', fx:'stars',
      cam:{keys:[[0,270,610,1.2],[8,270,590,1.4]]},
      sky:()=>skyBand([[0,'#1c1236'],[.5,'#3a1c40'],[1,'#6a3040']]), far:()=>SUNRAYS(270,600,.08,16)+GL(270,620,330,'#ffc870',.4), mid:()=>`<rect x="-20" y="820" width="580" height="300" fill="#2a1428"/>`, art:()=>``,
      near:()=>MOTES(18,300,900,'#ffdf8a',6),
      cast:[ P(ARJUNA,270,930,1.0,{expr:'serene',acts:[[0,'stand'],[1.2,'lookUp',.8]]}) ],
      calli:{lines:['न व्याजेन चरेद्धर्ममिति','मे भवतः श्रुतम् ।','न सत्याद्विचलिष्यामि','सत्येनायुधमालभे ॥'], source:'महाभारत · आदिपर्व', y:210, size:32, col:'#ffdf8a', delay:.6, gap:1.2, write:1.1, glow:true, scrim:true} },

    /* 12b — the meaning, spoken: tight close-up of Arjuna's resolve */
    { line:'अर्जुन बोले, धर्म का पालन किसी बहाने से नहीं होना चाहिए। मैं सत्य नहीं छोड़ूँगा।', scene:'av-shloka', mood:'hope', tr:'cut', capTop:130,
      cam:{keys:[[0,270,610,1.85],[7,270,598,2.15]]},
      sky:()=>skyBand([[0,'#2a1a3e'],[.5,'#6a3a48'],[1,'#c0704a']]), far:()=>GL(270,560,320,'#ffd890',.55)+SUNRAYS(270,560,.07,14), mid:()=>`<rect x="-20" y="860" width="580" height="200" fill="#3a1a2a"/>`, art:()=>``,
      near:()=>MOTES(14,300,900,'#ffe6a0',9),
      cast:[ P(ARJUNA,270,920,1.1,{expr:'serene',talk:true,acts:[[0,'stand'],[2.4,'hold',.7]]}) ] },

    /* 13 — WIDE: Arjuna walks alone towards the forest at sunset; the palace behind him shrinks as the camera pulls out */
    { line:'फिर अर्जुन अकेले वन की ओर चल पड़े, और पीछे राजमहल छोटा होता गया।', scene:'av-exit', mood:'sad', tr:'wipe', fx:'embers', capTop:130,
      cam:{keys:[[0,150,640,1.55],[6.4,300,620,1.0]]},
      sky:SKY_SUNSET, far:()=>SUNDISC(360,560,64,'#ffe2a0')+SUNRAYS(360,560,.07,14)+HILLS(700,'#c0605a',60)+PALACE(96,730,.5,'sun'), mid:()=>FOREST(790,'#5a2c40',9,3,150,260)+MIST(790,.22,16),
      art:()=>`<path d="M-20 830 Q270 800 560 836 L560 1000 L-20 1000Z" fill="#7a3a48"/><path d="M60 1000 Q220 900 330 850 Q420 816 470 800" stroke="#e6a070" stroke-width="40" fill="none" opacity=".35"/>`,
      near:()=>FOREST(1000,'#2a1428',6,9,110,190)+A('drift:80:-8:10',`<ellipse cx="200" cy="930" rx="260" ry="26" fill="#ffd8a0" opacity=".2"/>`),
      cast:[ P(ARJUNA,360,884,.5,{expr:'sad',props:{front:'bow'},walk:{from:-250,dur:5.8},acts:[[0,'carry']]}) ] },

    /* 14 — the question that stops the viewer: Arjuna a small silhouette at the forest edge, the words glow over the dusk */
    { line:'क्या आप नियम की जगह अर्जुन होते?', nocap:true, dur:4.2, scene:'av-exit', mood:'hope', tr:'fade',
      cam:{keys:[[0,270,620,1.0],[4.2,270,600,1.1]]},
      sky:SKY_DUSK2, far:()=>SUNDISC(270,610,52,'#ffd890')+SUNRAYS(270,610,.06,14)+HILLS(730,'#6a3050',60), mid:()=>FOREST(800,'#2c1634',9,5,160,270),
      art:()=>`<path d="M-20 850 Q270 826 560 856 L560 1000 L-20 1000Z" fill="#3a1c3c"/><path d="M150 1000 Q250 900 270 850" stroke="#e6a070" stroke-width="34" fill="none" opacity=".3"/>`,
      near:()=>FOREST(1000,'#150a1c',6,2,300,460)+MOTES(16,300,900,'#ffd890',3),
      cast:[ P(ARJUNA,270,884,.46,{with:SIL_W,props:{front:'bow'},expr:'calm',acts:[[0,'carry']]}) ],
      front:()=>big(270,250,40,'#ffe7a8','क्या आप नियम की जगह',.5)+big(270,322,64,'#ffd25e','अर्जुन होते?',1.3) }
  ]
});
