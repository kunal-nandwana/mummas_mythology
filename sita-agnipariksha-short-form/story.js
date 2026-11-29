/* सीता की अग्निपरीक्षा — Short, about 2 minutes (9:16). Words come exactly from my-script.md (long sentences are split over several shots).
   Build: node tools/build.js sita-agnipariksha-short-form
   Look: look:'mumma' (rim light, bokeh, motes, diya glow) + depth layers (sky/far/mid/art/near) with parallax in every shot, camera keys, face close-ups
         at the 4 emotional beats (Ram's harsh words, Sita's tears, Sita walking into the fire, Agni bringing her out). Front rig.
   SOUND (owner, Nov 2026): this video has NO music and NO sound effects at all (no scene music, no beeps at scene changes, no key-moment sounds): voice only.
   Eight scenes, each with its own background (the sa-* scene music recipes stay in the library, unused here):
     1 Lanka at dusk after the war (burning ruins, smoke, vanar sena far away)   2 Ram and Sita face to face (cold, tense light)
     3 Sita's sorrow, then calm (dark, still sky)   4 the agni-kund (huge flames, Lakshman building it)   5 divine sky (Brahma, devas, Vishnu + Lakshmi)
     6 Agni Dev lifts Sita out (rays, petals)   7 Ram explains (warm, soft light)   8 Pushpak Vimana over the sea and Ram Setu (golden evening).
   No hook text, no intro, no end card (the hook is the opening picture: a burning banner fills the frame, then the camera springs back over burning Lanka).
   New engine characters: AGNI, LAKSHMI (engine/characters.js). All helper art below is new for this video (prefix sa / names in capitals). */

/* ---------- small helpers ---------- */
const saGlow=(x,y,r,col,op)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" opacity="${r1(op*.25)}"/><circle cx="${x}" cy="${y}" r="${r1(r*.62)}" fill="${col}" opacity="${r1(op*.45)}"/><circle cx="${x}" cy="${y}" r="${r1(r*.3)}" fill="${col}" opacity="${op}"/>`;
/* one tongue of fire: three nested flames that flicker at different speeds. (x,y) = base, s = scale (1 = about 150 px tall), k = seed */
const saFlame=(x,y,s,k)=>`<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(s)})">`+
  A('flick:'+(3.1+(k%4)*.7).toFixed(1),`<path d="M0 0 C-36 -8 -42 -72 -16 -112 C-14 -84 -4 -78 0 -62 C6 -98 26 -122 20 -156 C48 -112 44 -38 0 0Z" fill="#ff4a12"/>`)+
  A('flick:'+(5.3+(k%3)*.9).toFixed(1),`<path d="M0 0 C-24 -6 -28 -48 -9 -82 C-4 -60 2 -56 5 -42 C13 -64 22 -78 15 -102 C34 -72 30 -24 0 0Z" fill="#ff9b26"/>`)+
  A('flick:'+(7.7+(k%5)*.6).toFixed(1),`<path d="M0 0 C-12 -3 -15 -26 -3 -46 C3 -32 12 -28 10 -9Z" fill="#fff1b0"/>`)+`</g>`;
const saFlameRow=(x1,x2,y,n,s,k0)=>{ let o=''; for(let i=0;i<n;i++){ const x=x1+(x2-x1)*(n===1?.5:i/(n-1)); o+=saFlame(x,y+((i*7)%3)*5,s*(.8+((i*5)%4)*.14),k0+i); } return o; };
const saSmoke=(y,op,per,dx,col)=>A(`drift:${dx}:-60:${per}`,`<ellipse cx="120" cy="${y}" rx="200" ry="34" fill="${col||'#1a0a0e'}" opacity="${op}"/><ellipse cx="420" cy="${y+40}" rx="220" ry="38" fill="${col||'#1a0a0e'}" opacity="${r1(op*.9)}"/>`);
const saCloud=(x,y,s,col,op)=>`<g opacity="${op}" fill="${col}"><ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(70*s)}" ry="${r1(26*s)}"/><ellipse cx="${r1(x-44*s)}" cy="${r1(y+8*s)}" rx="${r1(46*s)}" ry="${r1(20*s)}"/><ellipse cx="${r1(x+50*s)}" cy="${r1(y+6*s)}" rx="${r1(52*s)}" ry="${r1(22*s)}"/><ellipse cx="${r1(x+6*s)}" cy="${r1(y-18*s)}" rx="${r1(42*s)}" ry="${r1(24*s)}"/></g>`;
const saCloudBank=(y,col,op,sc,off)=>{ let o=''; for(let i=0;i<6;i++) o+=saCloud((off||0)+i*104-20,y+((i*37)%5)*9,sc*(.85+((i*3)%4)*.16),col,op); return o; };
const saRays=(cx,cy,n,len,col,op,per)=>A(`spin:${per||140}:${cx}:${cy}`,[...Array(n)].map((_,i)=>{ const a=i*6.2832/n, w=.07; return `<path d="M${cx} ${cy} L${r1(cx+Math.cos(a)*len)} ${r1(cy+Math.sin(a)*len)} L${r1(cx+Math.cos(a+w)*len)} ${r1(cy+Math.sin(a+w)*len)}Z" fill="${col}" opacity="${op}"/>`; }).join(''));

/* ---------- scene 1: Lanka at dusk after the war ---------- */
const saTower=(x,y,w,h,col,kind,k)=>{ let o=`<rect x="${x}" y="${y-h}" width="${w}" height="${h}" fill="${col}"/>`;
  if(kind==='dome') o+=`<path d="M${x-4} ${y-h} Q${x+w/2} ${r1(y-h-w*.9)} ${x+w+4} ${y-h}Z" fill="${col}"/><rect x="${r1(x+w/2-1.5)}" y="${r1(y-h-w*.9-16)}" width="3" height="18" fill="${col}"/>`;
  else if(kind==='spire') o+=`<path d="M${x-3} ${y-h} L${r1(x+w/2)} ${r1(y-h-w*1.5)} L${x+w+3} ${y-h}Z" fill="${col}"/>`;
  else o+=`<path d="M${x} ${y-h} L${r1(x+w*.2)} ${y-h-14} L${r1(x+w*.42)} ${y-h+6} L${r1(x+w*.65)} ${y-h-20} L${r1(x+w*.85)} ${y-h+2} L${x+w} ${y-h-8} L${x+w} ${y-h}Z" fill="${col}"/>`+saGlow(r1(x+w/2),y-h,46,'#ff7a1a',.5)+saFlame(x+w/2,y-h+6,.42,k);
  for(let i=0;i<3;i++) o+=A('flick:'+(2+i*1.3+(k%3)*.4).toFixed(1),`<rect x="${r1(x+w*.3)}" y="${r1(y-h*.82+i*h*.22)}" width="${r1(w*.16)}" height="${r1(w*.2)}" fill="#ff8a2a" opacity=".85"/>`);
  return o; };
const saSkyline=(col)=>[[8,830,56,210,'dome'],[70,830,44,300,'spire'],[124,830,70,180,'broken'],[200,830,52,330,'broken'],[262,830,80,230,'dome'],[350,830,46,290,'spire'],[404,830,64,200,'broken'],[476,830,58,260,'dome']].map((a,i)=>saTower(a[0],a[1],a[2],a[3],col,a[4],i)).join('');
/* a vanar warrior far away: dark figure, raised club, curled tail */
const saVanar=(x,y,s,k)=>`<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(s)})" fill="#1b0a0f" stroke="#1b0a0f"><circle cx="0" cy="-34" r="7" stroke="none"/><path d="M-8 -28 L8 -28 L10 0 L-10 0Z" stroke="none"/><path d="M10 -22 Q40 -14 36 12 Q30 -6 8 -10" fill="none" stroke-width="3"/>`+
  `<path d="M-6 -26 L${k%2?-14:-22} ${k%2?-62:-52}" fill="none" stroke-width="4"/><line x1="${k%2?-14:-22}" y1="${k%2?-62:-52}" x2="${k%2?-14:-22}" y2="${k%2?-94:-86}" stroke-width="4"/></g>`;
const saSena=(x1,x2,y,n,s)=>{ let o=''; for(let i=0;i<n;i++) o+=saVanar(x1+(x2-x1)*i/(n-1),y+((i*13)%5)*3,s*(.8+((i*7)%4)*.12),i); return o; };
const LANKA_SKY=()=>skyBand([[0,'#14070e'],[.2,'#4a1216'],[.45,'#a52c19'],[.68,'#e5651b'],[.86,'#ffa244'],[1,'#ffc974']])+saGlow(390,640,230,'#ffb45a',.55)+`<circle cx="390" cy="650" r="62" fill="#ffd98a" opacity=".92"/><ellipse cx="390" cy="626" rx="150" ry="13" fill="#7a2410" opacity=".6"/>`+
  A('drift:60:0:26',`<ellipse cx="80" cy="470" rx="230" ry="26" fill="#2a0a10" opacity=".55"/><ellipse cx="400" cy="540" rx="250" ry="30" fill="#2a0a10" opacity=".5"/>`)+A('drift:-50:0:32',`<ellipse cx="300" cy="380" rx="260" ry="30" fill="#1c070d" opacity=".5"/>`);
const LANKA_FAR=()=>`<path d="M-20 800 Q120 750 260 790 Q380 760 560 800 L560 1000 L-20 1000Z" fill="#2a0d14"/>`+saSkyline('#240a11')+
  A('drift:26:-150:10',`<path d="M222 520 Q200 470 230 420 Q250 380 226 330 Q256 380 252 430 Q266 480 240 520Z" fill="#1a0a0e" opacity=".6"/>`)+A('drift:-22:-170:12',`<path d="M436 560 Q416 500 446 450 Q464 410 442 360 Q474 410 468 460 Q480 510 456 560Z" fill="#1a0a0e" opacity=".55"/>`)+
  `<path d="M-20 872 Q80 838 190 868 Q250 880 300 900 L300 1000 L-20 1000Z" fill="#190a10"/>`+saSena(10,230,872,10,.62)+banner(40,870,92,'#e0762a')+banner(150,872,78,'#c8442a')+banner(214,880,70,'#e0762a');
const LANKA_MID=()=>`<path d="M300 880 L300 800 L318 790 L330 812 L352 780 L378 806 L398 770 L430 800 L452 784 L560 800 L560 1000 L300 1000Z" fill="#2c1114"/>`+
  saGlow(370,800,90,'#ff7a1a',.4)+saFlameRow(330,520,800,4,.7,3)+saSmoke(700,.45,14,30)+saSmoke(640,.4,18,-26);
const LANKA_ART=()=>`<path d="M-20 900 Q270 868 560 892 L560 1000 L-20 1000Z" fill="#1d0b10"/><path d="M-20 900 Q270 868 560 892" fill="none" stroke="#ff8a2a" stroke-width="3" opacity=".6"/>`+
  `<g fill="#120609"><path d="M20 930 L52 904 L96 920 L120 942 L20 950Z"/><path d="M400 940 L440 912 L498 928 L520 950 L400 956Z"/></g>`+
  `<g transform="translate(450 930)" stroke="#2a1014" fill="none" stroke-width="5"><circle r="30"/><circle r="6"/><path d="M-30 0H30M0 -30V30M-21 -21L21 21M21 -21L-21 21" stroke-width="3"/></g>`;
const LANKA_NEAR=()=>saSmoke(900,.5,12,50)+`<path d="M-20 1000 L-20 948 Q60 930 110 960 L150 1000Z" fill="#0c0508"/><path d="M560 1000 L560 940 Q500 928 460 962 L420 1000Z" fill="#0c0508"/>`;
const LANKA=()=>({sky:LANKA_SKY, far:LANKA_FAR, mid:LANKA_MID, art:LANKA_ART, near:LANKA_NEAR});
/* the burning banner of Ravan in the foreground of shot 1 (the opening picture) */
const BURN_BANNER=()=>`<g transform="translate(120 930) rotate(-12)"><rect x="-5" y="-250" width="10" height="260" fill="#3a1a12"/><path d="M5 -246 Q70 -236 110 -214 Q86 -190 108 -160 Q60 -170 5 -150Z" fill="#7a1418"/></g>`+
  saGlow(150,820,150,'#ff7a1a',.7)+saFlameRow(110,190,930,3,1.5,5)+saFlame(150,780,1.1,9)+saFlame(185,760,.8,2);

/* ---------- scene 2: Ram and Sita face to face (cold, tense) ---------- */
const COLD_SKY=()=>skyBand([[0,'#0e1220'],[.35,'#27324a'],[.7,'#566986'],[1,'#8798b0']])+`<ellipse cx="60" cy="600" rx="280" ry="50" fill="#c8381a" opacity=".3"/>`+A('drift:40:0:30',`<ellipse cx="300" cy="420" rx="260" ry="30" fill="#9db0cc" opacity=".22"/>`)+A('drift:-34:0:36',`<ellipse cx="160" cy="300" rx="240" ry="26" fill="#9db0cc" opacity=".18"/>`);
const COLD_FAR=()=>`<g transform="translate(0 70)" opacity=".85">${saSkyline('#1d2638')}</g><path d="M-20 820 Q140 780 300 812 Q440 790 560 820 L560 1000 L-20 1000Z" fill="#1a2234"/>`+saGlow(70,820,120,'#c8381a',.3);
const PILLAR_C=(x,w,h)=>`<rect x="${x}" y="${900-h}" width="${w}" height="${h}" fill="#0f1524"/><rect x="${x}" y="${900-h}" width="${r1(w*.22)}" height="${h}" fill="#7f93b4" opacity=".35"/><path d="M${x-8} ${900-h} L${x+w+8} ${900-h} L${x+w+2} ${900-h-18} L${x-2} ${900-h-18}Z" fill="#141c2e"/>`;
const COLD_MID=()=>PILLAR_C(-10,70,520)+PILLAR_C(478,72,600)+`<path d="M60 600 Q110 560 170 590 L190 640 L40 660Z" fill="#0f1524" opacity=".7"/>`;
const COLD_ART=()=>`<path d="M-20 880 Q270 850 560 876 L560 1000 L-20 1000Z" fill="#2a3448"/><path d="M-20 880 Q270 850 560 876" fill="none" stroke="#a6b6d0" stroke-width="3" opacity=".55"/>`+
  [[40,950],[170,968],[330,956],[470,972]].map(([x,y])=>`<path d="M${x-90} ${y} L${x+90} ${y}" stroke="#141c2c" stroke-width="3" opacity=".7"/>`).join('')+`<ellipse cx="150" cy="892" rx="90" ry="10" fill="#0a0f1c" opacity=".5"/><ellipse cx="390" cy="892" rx="90" ry="10" fill="#0a0f1c" opacity=".5"/>`;
const ASH=(op)=>{ let o=''; for(let i=0;i<22;i++){ const x=(i*89)%540, y=(i*131)%820; o+=A(`drift:${(i%2?18:-18)}:150:${(6+(i%5)).toFixed(1)}`,`<circle cx="${x}" cy="${y}" r="${(1.4+(i%3)*.8).toFixed(1)}" fill="#dfe6f2" opacity="${op}"/>`); } return o; };
const COLD=()=>({sky:COLD_SKY, far:COLD_FAR, mid:COLD_MID, art:COLD_ART, near:()=>saSmoke(960,.28,15,40,'#8da0bc')+ASH(.55)});
/* three faint ways leading far away (Bharat, Sugriv, Vibhishan) */
const WAYS=()=>[[470,712],[500,690],[516,730]].map(([x,y],i)=>A(`fadein:${1.6+i*.5}:.6`,saGlow(x,y,26,'#9fb4d8',.5)+`<g fill="#0a0f1c" transform="translate(${x} ${y+34}) scale(${.5-i*.04})"><circle cx="0" cy="-34" r="7"/><path d="M-8 -28 L8 -28 L10 0 L-10 0Z"/></g>`)).join('');

/* ---------- scene 3: Sita's sorrow, then calm (dark, still sky) ---------- */
const SOR_SKY=()=>skyBand([[0,'#04060c'],[.45,'#0d1426'],[.8,'#1b2540'],[1,'#2a3552']])+stars(46,520)+`<ellipse cx="270" cy="800" rx="340" ry="60" fill="#5a6a90" opacity=".18"/>`;
const SOR_FAR=()=>`<path d="M-20 780 Q90 730 200 770 Q320 720 440 768 Q510 744 560 770 L560 1000 L-20 1000Z" fill="#0a0f1c"/><path d="M-20 830 Q150 790 300 826 Q440 800 560 830 L560 1000 L-20 1000Z" fill="#0d1424"/>`;
const SOR_MID=()=>`<g stroke="#05070d" fill="none" stroke-linecap="round"><path d="M70 900 Q74 760 66 640 Q64 560 80 470" stroke-width="14"/><path d="M68 700 Q30 650 10 600 M72 640 Q120 600 150 540 M78 540 Q40 500 30 440 M74 520 Q110 470 130 430" stroke-width="7"/></g>`+saSmoke(820,.3,20,30,'#6a7aa0');
const SOR_ART=()=>`<path d="M-20 890 Q270 860 560 884 L560 1000 L-20 1000Z" fill="#0c1220"/><path d="M-20 890 Q270 860 560 884" fill="none" stroke="#4a5a80" stroke-width="3" opacity=".5"/>`;
const SOR=()=>({sky:SOR_SKY, far:SOR_FAR, mid:SOR_MID, art:SOR_ART, near:()=>saSmoke(950,.3,18,36,'#6a7aa0')});
/* the doubting crowd: dark heads and shoulders round the edge, a few pale eyes */
const CROWD=()=>{ let o='<g fill="#04060b">'; const P=[[20,930,1.1],[100,950,1.3],[200,938,1.0],[330,944,1.2],[430,934,1.1],[510,952,1.4],[60,880,.7],[470,884,.7],[250,872,.6],[160,868,.6],[360,870,.6]];
  P.forEach(([x,y,s],i)=>{ o+=`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-70" rx="26" ry="31"/><path d="M-52 20 Q-50 -34 0 -38 Q50 -34 52 20Z"/></g>`; });
  o+='</g>'; P.forEach(([x,y,s],i)=>{ if(i%2===0) o+=A('pulse:'+(1.2+i*.2).toFixed(1),`<g fill="#d8e4ff" opacity=".7"><circle cx="${r1(x-9*s)}" cy="${r1(y-72*s)}" r="2.2"/><circle cx="${r1(x+9*s)}" cy="${r1(y-72*s)}" r="2.2"/></g>`); }); return o; };

/* ---------- scene 4: the agni-kund ---------- */
const KUND_SKY=()=>skyBand([[0,'#0a0508'],[.42,'#2b0e0a'],[.76,'#8a2a10'],[1,'#d8601c']])+saGlow(270,640,430,'#ff7a1a',.5)+stars(26,300);
const KUND_FAR=()=>`<path d="M-20 820 Q140 780 300 812 Q440 786 560 820 L560 1000 L-20 1000Z" fill="#1a0a0c"/>`+
  `<g fill="#0e0507" opacity=".95">${[20,64,110,432,478,524].map((x,i)=>`<g transform="translate(${x} ${846+(i%3)*8}) scale(.8)"><circle cx="0" cy="-60" r="14"/><path d="M-22 6 Q-20 -44 0 -48 Q20 -44 22 6Z"/></g>`).join('')}</g>`+banner(24,850,110,'#e0762a')+banner(520,850,100,'#c8442a',true);
const saKund=(cx,y,w)=>`<path d="M${cx-w/2-30} ${y+40} L${cx+w/2+30} ${y+40} L${cx+w/2+6} ${y+10} L${cx-w/2-6} ${y+10}Z" fill="#2a1612"/><path d="M${cx-w/2-6} ${y+10} L${cx+w/2+6} ${y+10} L${cx+w/2-14} ${y-22} L${cx-w/2+14} ${y-22}Z" fill="#3a1e18"/><path d="M${cx-w/2-30} ${y+40} L${cx+w/2+30} ${y+40}" stroke="#ff9a3a" stroke-width="3" opacity=".6"/><path d="M${cx-w/2-6} ${y+10} L${cx+w/2+6} ${y+10}" stroke="#ff9a3a" stroke-width="3" opacity=".6"/>`;
const saLogs=(cx,y,w,n,delay,dy)=>{ let o=''; for(let i=0;i<n;i++){ const row=Math.floor(i/3), col=i%3, lx=cx-w*.3+col*w*.3+(row%2)*10, ly=y-12-row*17;
  o+=A(`rise:${-dy}:.5:${(delay+i*.38).toFixed(2)}`,`<g transform="translate(${r1(lx)} ${r1(ly)}) rotate(${(i%2?-4:3)})"><rect x="-${r1(w*.17)}" y="-8" width="${r1(w*.34)}" height="16" rx="8" fill="#7a4a22" stroke="#ffb060" stroke-width="1.5"/><rect x="-${r1(w*.15)}" y="-6" width="${r1(w*.3)}" height="4" rx="2" fill="#c88a4a"/><circle cx="${r1(w*.17)}" cy="0" r="8" fill="#c8945a" stroke="#ffb060" stroke-width="1.5"/></g>`); } return o; };
const KUND_ART=(logsFn)=>`<path d="M-20 880 Q270 856 560 878 L560 1000 L-20 1000Z" fill="#1c0b0a"/>`+saKund(270,812,300)+saGlow(270,830,260,'#ff7a1a',.55)+(logsFn?logsFn():'');
const KUND_BLAZE=()=>saGlow(270,700,300,'#ff7a1a',.6)+saFlameRow(120,420,812,7,2.6,3)+saFlame(270,812,3.9,4)+A('pulse:3',saGlow(270,560,150,'#ffd27a',.5))+wsparks(110,430,420,820,22,'#ffc860');
const KUND=(logsFn,blaze)=>({sky:KUND_SKY, far:KUND_FAR, mid:blaze?KUND_BLAZE:()=>'', art:()=>KUND_ART(logsFn), near:()=>saSmoke(960,.4,12,40)+`<path d="M-20 1000 L-20 960 Q80 944 140 976 L170 1000Z" fill="#080304"/><path d="M560 1000 L560 954 Q480 940 430 976 L400 1000Z" fill="#080304"/>`});

/* ---------- scene 5: divine sky ---------- */
const DIV_SKY=()=>skyBand([[0,'#3a2a6e'],[.22,'#a77ab8'],[.5,'#ffc890'],[.8,'#ffe6a8'],[1,'#fff4d2']])+saGlow(270,470,330,'#fff0c0',.7)+saRays(270,470,14,900,'#fff6d0',.14,150);
const DIV_FAR=()=>`<g fill="none" stroke="#ffe9a8" stroke-width="3">${A('ripple:5:270:470',`<circle cx="270" cy="470" r="230" opacity=".5"/>`)}<circle cx="270" cy="470" r="150" opacity=".45"/><circle cx="270" cy="470" r="96" opacity=".6"/></g>`+A('drift:40:0:30',saCloudBank(640,'#fff1cc',.8,1.5,0));
const DIVINE=()=>({sky:DIV_SKY, far:DIV_FAR, mid:()=>A('drift:-46:0:26',saCloudBank(780,'#ffeab8',.9,1.7,40)), art:()=>saCloudBank(930,'#fff7e0',.95,2.0,0), near:()=>A('drift:90:0:17',saCloudBank(1004,'#ffffff',.6,2.1,10))});
const saMandala=(cx,cy,r)=>A(`spin:90:${cx}:${cy}`,[...Array(12)].map((_,i)=>`<g transform="rotate(${i*30} ${cx} ${cy})"><path d="M${cx} ${cy-r*.3} Q${cx+r*.16} ${cy-r*.62} ${cx} ${cy-r} Q${cx-r*.16} ${cy-r*.62} ${cx} ${cy-r*.3}Z" fill="#ffe9a8" opacity=".5" stroke="#fff6d0" stroke-width="2"/></g>`).join(''))+`<circle cx="${cx}" cy="${cy}" r="${r*.26}" fill="#fff6d0" opacity=".8"/>`;
const saLotusSeat=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="120" ry="24" fill="#ffd27a" opacity=".35"/>`+[-70,-36,0,36,70].map((dx,i)=>`<path d="M${dx} 6 Q${dx+(dx<0?-18:18)} -24 ${dx*.6} -52 Q${dx*.2} -22 ${dx*.4} 6Z" fill="${i%2?'#ffb4c8':'#ffd0dc'}" stroke="#fff6e8" stroke-width="2"/>`).join('')+`</g>`;

/* ---------- scene 6: Agni Dev lifts Sita out ---------- */
const AG_SKY=()=>skyBand([[0,'#2a0e1c'],[.3,'#8a2c24'],[.6,'#f08a2a'],[.85,'#ffd27a'],[1,'#fff0c0']])+saGlow(270,520,360,'#fff0c0',.65)+saRays(270,520,16,900,'#fff6d0',.16,120);
const saFireLotus=(cx,cy,r)=>A('pulse:4',[...Array(10)].map((_,i)=>`<g transform="rotate(${i*36} ${cx} ${cy})"><path d="M${cx} ${cy-r*.28} Q${cx+r*.2} ${cy-r*.62} ${cx} ${cy-r} Q${cx-r*.2} ${cy-r*.62} ${cx} ${cy-r*.28}Z" fill="${i%2?'#ff9b26':'#ff5a14'}" opacity=".6"/></g>`).join(''))+`<circle cx="${cx}" cy="${cy}" r="${r*.3}" fill="#fff1b0" opacity=".7"/>`;
const AGNI_BG=()=>({sky:AG_SKY, far:()=>saFireLotus(270,560,330)+saFlameRow(10,530,900,9,1.7,2), mid:()=>saGlow(270,760,240,'#fff0c0',.5), art:()=>`<path d="M-20 900 Q270 872 560 894 L560 1000 L-20 1000Z" fill="#7a3418"/><path d="M-20 900 Q270 872 560 894" fill="none" stroke="#ffd27a" stroke-width="3" opacity=".7"/>`, near:()=>A('drift:-30:-100:9',saGlow(80,980,70,'#ffb04a',.45))+A('drift:30:-110:11',saGlow(470,990,70,'#ffb04a',.45))});

/* ---------- scene 7: Ram explains (warm, soft light) ---------- */
const WARM_SKY=()=>skyBand([[0,'#f2b27a'],[.35,'#ffd2a0'],[.7,'#ffe8c4'],[1,'#fff4de']])+saGlow(300,560,300,'#fff0c8',.7);
const WARM_FAR=()=>`<g transform="translate(0 60)" opacity=".7">${saSkyline('#c89a8c')}</g><path d="M-20 840 Q140 810 300 836 Q440 816 560 842 L560 1000 L-20 1000Z" fill="#d6a88a"/>`+
  `<g fill="#9a6450" opacity=".8">${[[40,850],[84,844],[130,852],[420,846],[470,850],[510,844]].map(([x,y],i)=>`<g transform="translate(${x} ${y}) scale(.5)"><circle cx="0" cy="-34" r="7"/><path d="M-8 -28 L8 -28 L10 0 L-10 0Z"/><path d="M-6 -26 L-18 -64 M6 -26 L18 -64" stroke="#9a6450" stroke-width="4"/></g>`).join('')}</g>`;
const WARM_MID=()=>`<g stroke="#b8803a" fill="none" stroke-width="3" opacity=".8"><path d="M-10 420 Q135 500 270 430 Q405 500 550 420"/></g>`+[40,110,180,260,340,410,480].map((x,i)=>`<circle cx="${x}" cy="${r1(448+Math.sin(i*1.1)*26)}" r="7" fill="${i%2?'#ffb24a':'#ff8a3a'}"/>`).join('');
const WARM=()=>({sky:WARM_SKY, far:WARM_FAR, mid:WARM_MID, art:()=>`<path d="M-20 884 Q270 860 560 880 L560 1000 L-20 1000Z" fill="#e8bf96"/><path d="M-20 884 Q270 860 560 880" fill="none" stroke="#fff0d0" stroke-width="3" opacity=".8"/>`, near:()=>A('drift:30:-90:12',saGlow(90,940,60,'#ffe4a8',.5))+A('drift:-30:-100:14',saGlow(450,950,60,'#ffe4a8',.5))});
/* the three worlds: three soft rings of light */
const TRILOKA=()=>[[110,'#ffd27a'],[270,'#9fd0ff'],[430,'#c9a0ff']].map(([x,c],i)=>A(`fadein:${.6+i*.5}:.8`,A('pulse:'+(3+i*.5),saGlow(x,400,60,c,.55))+`<circle cx="${x}" cy="400" r="30" fill="none" stroke="${c}" stroke-width="3" opacity=".9"/><circle cx="${x}" cy="400" r="14" fill="${c}" opacity=".9"/>`)).join('');

/* ---------- scene 8: Pushpak Vimana over the sea and Ram Setu, golden evening ---------- */
const SEA_SKY=()=>skyBand([[0,'#8a5aa0'],[.2,'#e08a8a'],[.4,'#ffb870'],[.58,'#ffd88a'],[.66,'#ffe6b0'],[1,'#ffe6b0']])+saGlow(330,610,300,'#fff0c0',.8)+`<circle cx="330" cy="612" r="46" fill="#fffae0"/>`+A('drift:50:0:30',saCloud(120,300,2.0,'#ffd0b0',.7))+A('drift:-40:0:36',saCloud(420,230,1.7,'#ffc0a8',.6));
const SEA_FAR=()=>`<rect x="-20" y="640" width="580" height="360" fill="#e9a55e"/>`+[[640,'#f6c27a',.9],[672,'#e29a5e',.9],[720,'#c27a5a',.9],[790,'#8c5a64',.9],[880,'#5e4a68',.95]].map(([y,c,o])=>`<rect x="-20" y="${y}" width="580" height="${1000-y}" fill="${c}" opacity="${o}"/>`).join('')+
  `<path d="M-20 640 L560 640" stroke="#fff4c8" stroke-width="2" opacity=".8"/>`+[[40,0],[110,1],[220,2],[360,3],[430,4]].map(([x,i])=>A('flick:'+(2+i*.4).toFixed(1),`<rect x="${300+(x-270)*.15}" y="${648+i*12}" width="${40+i*16}" height="3" rx="1.5" fill="#fff4c8"/>`)).join('')+
  `<path d="M-20 636 Q40 612 110 636 Z" fill="#6a4a64" opacity=".8"/>`;
const SETU=()=>`<path d="M-20 1000 L-20 930 Q120 770 352 650 L372 650 Q290 770 170 1000Z" fill="#d4a47a"/><path d="M-20 1000 L-20 930 Q120 770 352 650 L360 650 Q150 790 20 1000Z" fill="#f0c694" opacity=".85"/>`+
  [[60,930],[110,880],[170,820],[230,770],[286,724],[326,688]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="${r1(30-i*3.8)}" ry="${r1(8-i*.9)}" fill="#b4825a" opacity=".8"/>`).join('')+
  A('flick:2.6',`<path d="M-20 940 Q120 790 352 654" fill="none" stroke="#fff6e0" stroke-width="5" opacity=".7" stroke-dasharray="14 18"/>`)+A('flick:3.3',`<path d="M170 1000 Q290 770 372 654" fill="none" stroke="#fff6e0" stroke-width="4" opacity=".6" stroke-dasharray="10 16"/>`);
const SEA=()=>({sky:SEA_SKY, far:SEA_FAR, mid:SETU, art:()=>'', near:()=>A('drift:60:0:20',saCloudBank(1010,'#ffd2a0',.45,2.2,0))});
/* Pushpak Vimana: golden lotus-prow flying chariot with a pillared canopy. (0,0) = middle of the deck; hull below, canopy above. */
const saPushBack=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">`+
  A('bob:5:.3',saGlow(0,-60,300,'#fff0c0',.4)+
  [-150,-50,50,150].map(px=>`<rect x="${px-9}" y="-330" width="18" height="332" fill="url(#gold)" stroke="#8a5a14" stroke-width="2"/>`).join('')+
  `<path d="M-190 -330 Q0 -420 190 -330 L190 -352 Q0 -446 -190 -352Z" fill="url(#gold)" stroke="#8a5a14" stroke-width="3"/>`+
  [-110,0,110].map((dx,i)=>`<path d="M${dx-46} -352 Q${dx} ${-460-(i===1?36:0)} ${dx+46} -352Z" fill="url(#gold)" stroke="#8a5a14" stroke-width="3"/><rect x="${dx-2}" y="${-488-(i===1?36:0)}" width="4" height="30" fill="#f7da7e"/>`).join('')+
  `<path d="M-190 -336 Q-206 -270 -192 -214" fill="none" stroke="#e8508a" stroke-width="6"/><path d="M190 -336 Q206 -270 192 -214" fill="none" stroke="#e8508a" stroke-width="6"/>`+
  `<path d="M200 -40 L330 -190 L296 -40Z" fill="#e8508a" opacity=".85" stroke="#fff0b0" stroke-width="2"/></g>`)+`</g>`;
const saPushFront=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">`+A('bob:5:.3',
  `<path d="M-206 -64 L206 -64 Q226 -64 238 -92 L274 -150 Q250 -60 214 24 Q160 96 60 100 L-80 100 Q-190 92 -228 20 Q-254 -40 -240 -96Z" fill="url(#gold)" stroke="#8a5a14" stroke-width="4"/>`+
  `<path d="M-206 -64 L206 -64" stroke="#fff4c0" stroke-width="5" opacity=".8"/>`+
  [-170,-100,-30,40,110,176].map((dx,i)=>`<path d="M${dx-26} 8 Q${dx} -38 ${dx+26} 8Z" fill="${i%2?'#e8508a':'#fff0b0'}" opacity=".9"/>`).join('')+
  `<path d="M-224 24 Q-100 76 40 68 Q150 62 226 8" fill="none" stroke="#8a5a14" stroke-width="3" opacity=".6"/></g>`)+`</g>`;
const saPushpak=(x,y,s)=>({back:saPushBack(x,y,s), front:saPushFront(x,y,s)});

/* ---------- Mata Sita: the hand-drawn sitaDevi() piece (engine/scenes.js), not the jointed rig ----------
   SD(x,y,s,opts,move): move = {walk:[dx,dur,delay], inAt, inDur, outAt, outDur}. A shot's sita:()=>SD(..) is drawn on top of its art layer (same depth as the actors). */
const SD=(x,y,s,o,m)=>{ m=m||{}; let g=sitaDevi(x,y,s,o);
  if(m.walk) g=A(`walk:${m.walk[0]}:${m.walk[1]}:${m.walk[2]||0}`,g);
  if(m.inAt!==undefined) g=A(`fadein:${m.inAt}:${m.inDur||.7}`,g);
  if(m.outAt!==undefined) g=A(`fadeout:${m.outAt}:${m.outDur||.7}`,g); return g; };
/* Agni Dev carries Sita in his arms: she lies across them, eyes closed, then opens them */
const CARRIED=()=>A('fadein:.5:.7',A('rise:40:.9:.4',`<g transform="rotate(-80 352 684)">${sitaDevi(352,684,.62,{pose:'heart',expr:'serene',eyes:'closed',openAt:3,glow:true,veil:true})}</g>`));

/* ---------- costume tweaks ---------- */
const SITA_PURE={aura:'gw', halo:[0,-282,40]};        // Sita after the fire: glowing
const RAM_DIVINE={aura:'gw', halo:[0,-282,50]};       // the memory of his divine form
const DEVA_B=Object.assign({},{top:'#8ab4ff'}), DEVA_P={top:'#ffb4c0'};

/* ---------- the story ---------- */
/* every shot's sita:()=>svg is drawn on top of its art layer (same depth as the actors) */
const WITHSITA=shots=>shots.map(sh=>{ if(!sh.sita) return sh; const a=sh.art, f=sh.sita; return Object.assign({},sh,{art:()=>(a?a():'')+f()}); });
VIDEO({
  title:'सीता की अग्निपरीक्षा', format:'short', target:116,
  keywords:['सीता','श्रीराम','रावण','लंका','लक्ष्मण','अग्निदेव','अग्नि','ब्रह्मा','विष्णु','लक्ष्मी','पवित्रता','आँसू','पुष्पक','सेतु','निष्कलंक','संदेह','भरत','सुग्रीव','विभीषण','देवता','दिव्य','कठोर'],
  look:'mumma', music:false, sfx:false, transitionSound:'none', minShot:2.2, ending:3.2, handheld:.5, captionChars:24,
  shots:WITHSITA([
    /* ===== scene 1: Lanka at dusk after the war ===== */
    /* 1 — HOOK: a burning banner fills the frame (embers, a shake), then the camera springs back to burning Lanka and the vanar sena far away */
    { line:'लंका में रावण के वध के बाद', scene:'sa-lanka-dusk', mood:'anger', fx:'embers', capTop:130, ...LANKA(), shake:[0,.7,2.6],
      cam:{keys:[[0,140,772,2.7],[1.5,140,772,2.6],[2.4,270,640,1.35,'spring'],[3.8,270,600,1.1]]},
      front:BURN_BANNER },

    /* 2 — Sita comes before Ram (Ram waits, back straight; Sita walks in from the right, veiled, sad) */
    { line:'जब माता सीता श्रीराम के सामने आईं,', scene:'sa-lanka-dusk', mood:'shock', tr:'fade', fx:'embers', capTop:130, ...LANKA(),
      cam:{keys:[[0,270,660,1.0],[3.4,250,640,1.2]]},
      cast:[
        {c:RAMA, x:140, y:890, s:.94, expr:'calm', acts:[[0,'stand+lookR']]},
        ], sita:()=>SD(395,896,.92,{pose:'heart',expr:'sad',look:-1},{walk:[170,1.8]}) },

    /* ===== scene 2: face to face, cold and tense ===== */
    /* 3 — "harsh words": two-shot, cold light, Ram's hand comes up */
    { line:'तो श्रीराम ने उनसे बेहद कठोर शब्द कहे।', scene:'sa-harsh', mood:'anger', tr:'cut', capTop:130, ...COLD(),
      cam:{keys:[[0,270,650,1.0],[3.2,190,630,1.4]]},
      cast:[
        {c:RAMA, x:150, y:890, s:.96, expr:'angry', talk:true, acts:[[0,'stand+lookR'],[1.2,'accuse+lookR',.5]]},
        ], sita:()=>SD(390,896,.94,{pose:'heart',expr:'sad',look:-1,expr2:[1.8,'surprise']}) },

    /* 4 — FACE CLOSE-UP: Ram's harsh words (anger) */
    { line:'उन्होंने कहा कि यह युद्ध उन्होंने माता सीता के लिए नहीं,', scene:'sa-harsh', mood:'anger', tr:'zoom', capTop:130, ...COLD(),
      cam:{keys:[[0,152,628,2.15],[3.6,150,622,2.6]]}, shake:[1.9,.5,2],
      cast:[
        {c:RAMA, x:150, y:890, s:.96, expr:'angry', talk:true, acts:[[0,'accuse+lookR'],[2,'rage+lookR',.4]]},
        ], sita:()=>SD(390,896,.94,{pose:'heart',expr:'sad',look:-1}) },

    /* 5 — still on Ram, a low angle rising to his eyes */
    { line:'बल्कि अपने कुल के सम्मान के लिए लड़ा था,', scene:'sa-harsh', mood:'anger', tr:'cut', capTop:130, ...COLD(),
      cam:{keys:[[0,170,760,1.5],[2.8,152,610,2.45]]},
      cast:[
        {c:RAMA, x:150, y:890, s:.96, expr:'angry', talk:true, acts:[[0,'rage+lookR'],[1.6,'accuse+lookR',.4]]},
        ], sita:()=>SD(390,896,.94,{pose:'heart',expr:'sad',look:-1,tears:true}) },

    /* 6 — FACE CLOSE-UP: Sita's shock */
    { line:'और रावण के यहाँ रहने के कारण', scene:'sa-shock', mood:'shock', tr:'whip', capTop:130, ...COLD(),
      cam:{keys:[[0,388,650,2.0],[3.0,388,646,2.4]]},
      cast:[
        {c:RAMA, x:150, y:890, s:.96, expr:'angry', acts:[[0,'accuse+lookR']]},
        ], sita:()=>SD(390,896,.94,{pose:'open',expr:'surprise',look:-1,expr2:[1.2,'sad'],tears:true}) },

    /* 7 — "go wherever you wish": Ram points away; three faint far-off lights; Sita alone and small */
    { line:'वह जहाँ चाहें, भरत, सुग्रीव या विभीषण के पास, जा सकती हैं।', scene:'sa-harsh', mood:'anger', tr:'cut', capTop:130, ...COLD(),
      cam:{keys:[[0,190,640,1.5],[3.2,270,640,1.0],[5.4,290,630,1.08]]},
      front:WAYS,
      cast:[
        {c:RAMA, x:150, y:890, s:.96, expr:'angry', talk:true, acts:[[0,'accuse+lookR'],[1.4,'point+lookR',.5]]},
        ], sita:()=>SD(360,896,.94,{pose:'heart',expr:'sad',look:-1,tears:true,tilt:-4}) },

    /* ===== scene 3: Sita in sorrow, then calm and resolved (dark, still sky) ===== */
    /* 8 — "her heart was deeply hurt" */
    { line:'यह सुनकर माता सीता का मन अत्यंत दुखी हुआ।', scene:'sa-tears', mood:'sad', tr:'dip', capTop:130, ...SOR(),
      cam:{keys:[[0,270,660,1.2],[4.0,270,646,1.55]]},
      cast:[], sita:()=>SD(270,900,1.02,{pose:'heart',expr:'sad',tilt:-5}) },

    /* 9 — FACE CLOSE-UP: the tears (iris closes in on her face) */
    { line:'माता के आँखों से आँसू छलक पड़े।', scene:'sa-tears', mood:'sad', tr:'iris', trAt:[270,640], capTop:130, ...SOR(), fx:'dust',
      cam:{keys:[[0,270,640,2.35],[3.2,270,636,2.75]]},
      cast:[], sita:()=>SD(270,900,1.02,{pose:'weep',expr:'sad',tears:true}) },

    /* 10 — she lifts her head: sorrow turns to resolve */
    { line:'उन्होंने कहा कि भले ही रावण ने उनका अपहरण किया हो,', scene:'sa-resolve', mood:'sad', tr:'dissolve', capTop:130, ...SOR(),
      cam:{keys:[[0,270,640,2.3],[4.0,270,630,2.0]]},
      cast:[], sita:()=>SD(270,900,1.02,{pose:'heart',expr:'sad',expr2:[2.6,'serene'],tears:true,talk:true}) },

    /* 11 — her love for Ram: hands at her heart, a soft golden light */
    { line:'पर उनका प्रेम हमेशा श्रीराम के लिए ही रहा,', scene:'sa-resolve', mood:'calm', tr:'fade', capTop:130, ...SOR(),
      cam:{keys:[[0,270,700,1.5],[3.4,270,672,1.8]]},
      front:()=>A('fadein:.8:1.4',`<ellipse cx="270" cy="640" rx="120" ry="200" fill="url(#gw)" opacity=".35"/>`),
      cast:[], sita:()=>SD(270,900,1.04,{pose:'namaste',expr:'serene',talk:true,glow:true}) },

    /* 12 — "better than living in the doubt of society": Sita small, ringed by the watching crowd */
    { line:'और समाज के संदेह के बीच जीने से बेहतर है', scene:'sa-resolve', mood:'sad', tr:'wipe', capTop:130, ...SOR(),
      cam:{keys:[[0,270,610,1.0],[3.6,270,650,1.2]]},
      front:CROWD, mid:()=>SOR_MID()+saGlow(270,760,200,'#8fa4d8',.35),
      cast:[], sita:()=>SD(270,880,.82,{pose:'down',expr:'serene',talk:true}) },

    /* 13 — FACE CLOSE-UP: resolved; the sky is dark and still, a white light grows behind her */
    { line:'कि वह अपनी पवित्रता सिद्ध करें।', scene:'sa-resolve', mood:'calm', tr:'zoom', capTop:130, ...SOR(),
      mid:()=>SOR_MID()+A('fadein:.4:2.4',saGlow(270,600,230,'#fff0c8',.55)),
      cam:{keys:[[0,270,640,1.7],[3.0,270,622,2.2]]},
      cast:[], sita:()=>SD(270,900,1.04,{pose:'heart',expr:'serene',talk:true,glow:true}) },

    /* ===== scene 4: the agni-kund ===== */
    /* 14 — Lakshman builds the kund: logs drop in one by one, Sita watches calmly */
    { line:'उन्होंने लक्ष्मण जी से अग्नि तैयार करने को कहा', scene:'sa-agni', mood:'sad', tr:'dissolve', capTop:130, fx:'embers', ...KUND(()=>saLogs(270,812,300,9,.3,90),false),
      cam:{keys:[[0,280,660,1.08],[4.2,285,650,1.22]]},
      cast:[
        {c:LAKSHMAN, x:140, y:896, s:.96, expr:'sad', acts:[[0,'carry+lookR'],[1.8,'point+lookR',.5]]},
        ], sita:()=>SD(430,900,.9,{pose:'namaste',expr:'serene',look:-1}) },

    /* 15 — FACE CLOSE-UP: the fire is lit, Sita calls Agni Dev with folded hands, eyes closed */
    { line:'और अग्निदेव का आह्वान कर', scene:'sa-agni', mood:'anger', tr:'flash', capTop:130, fx:'sparks', ...KUND(()=>saLogs(270,812,300,9,-9,0),true),
      cam:{keys:[[0,270,640,1.7],[3.0,270,622,2.2]]},
      cast:[], sita:()=>SD(270,900,1.12,{pose:'namaste',expr:'serene',eyes:'closed',talk:true,glow:true}) },

    /* 16 — FACE-OF-THE-STORY MOMENT: Sita walks into the flames and is hidden by them; Lakshman and Ram look away */
    { line:'अग्नि में प्रवेश कर गईं।', scene:'sa-agni', mood:'shock', tr:'cut', capTop:130, fx:'sparks', ...KUND(()=>saLogs(270,812,300,9,-9,0),true),
      focus:{at:2.0, sound:'kaal', dur:3.2, duck:.3},
      cam:{keys:[[0,150,680,1.25],[2.2,270,640,1.35],[3.6,270,600,1.6]]},
      front:()=>A('fadein:1.7:.6',saFlameRow(170,370,880,5,2.6,6)+saGlow(270,760,200,'#ffd27a',.6)),
      cast:[
        {c:LAKSHMAN, x:60, y:900, s:.86, expr:'sad', acts:[[0,'grief+lookAway']]},
        {c:RAMA, x:490, y:890, s:.72, expr:'sad', acts:[[0,'bowHead']]},
        ], sita:()=>SD(290,892,.92,{pose:'namaste',expr:'serene'},{walk:[-210,1.9],outAt:2.2}) },

    /* ===== scene 5: the divine sky ===== */
    /* 17 — Brahma and the devas appear in golden light (glow) */
    { line:'तभी आकाश में देवता और भगवान ब्रह्मा प्रकट हुए,', scene:'sa-divine', mood:'divine', tr:'glow', fx:'sparks', capTop:130, ...DIVINE(),
      cam:{keys:[[0,270,720,1.0],[4.4,270,640,1.22]]},
      cast:[
        {c:INDRA, x:92, y:812, s:.62, expr:'serene', enter:{fade:.7, delay:.9, rise:40}, acts:[[0,'namaste']]},
        {c:DEVA, with:DEVA_B, x:190, y:760, s:.5, expr:'serene', enter:{fade:.7, delay:1.2, rise:40}, acts:[[0,'namaste']]},
        {c:DEVA, with:DEVA_P, x:352, y:760, s:.5, expr:'serene', enter:{fade:.7, delay:1.4, rise:40}, acts:[[0,'namaste']]},
        {c:DEVA, x:448, y:812, s:.62, expr:'serene', enter:{fade:.7, delay:1.1, rise:40}, acts:[[0,'namaste']]},
        {c:BRAHMA, x:270, y:760, s:.86, expr:'serene', talk:true, enter:{fade:.9, delay:.4, rise:60}, acts:[[0,'bless']]}] },

    /* 18 — Ram remembers his divine form: his face, a halo forming behind him */
    { line:'जिन्होंने श्रीराम को उनके दिव्य स्वरूप का स्मरण कराया', scene:'sa-divine', mood:'divine', tr:'dissolve', fx:'sparks', capTop:130, ...DIVINE(),
      far:()=>DIV_FAR()+A('fadein:1.4:1.6',saGlow(270,600,260,'#fff6d0',.7)+saRays(270,600,12,700,'#fff6d0',.2,100)),
      cam:{keys:[[0,270,650,1.7],[4.0,270,615,2.15]]},
      cast:[{c:RAMA, with:RAM_DIVINE, x:270, y:900, s:1.1, expr:'surprise', exprKeys:[[0,'surprise'],[2.4,'serene']], acts:[[0,'stand'],[1.2,'lookUp',.6],[3.0,'stand',.6]]}] },

    /* 19 — Vishnu and Lakshmi revealed: Ram and Sita dissolve into them (glow) */
    { line:'और बताया कि वे विष्णु तथा माता सीता लक्ष्मी हैं।', scene:'sa-divine', mood:'divine', tr:'glow', fx:'petals', capTop:130, ...DIVINE(),
      far:()=>DIV_FAR()+saMandala(270,560,250), mid:()=>saLotusSeat(165,905,1.0)+saLotusSeat(385,905,1.0),
      cam:{keys:[[0,270,700,1.1],[4.6,270,640,1.0]]},
      cast:[
        {c:RAMA, x:165, y:896, s:.98, expr:'serene', acts:[[0,'stand']], exit:{at:1.6, fade:.8}},

        {c:VISHNU, x:165, y:896, s:.98, expr:'serene', enter:{fade:.9, delay:1.5}, acts:[[0,'stand'],[2.4,'bless',.6]]},
        ], sita:()=>SD(385,896,.96,{pose:'down',expr:'serene'},{outAt:1.6,outDur:.8})+SD(385,896,.96,{lakshmi:true,pose:'bless',expr:'serene'},{inAt:1.7,inDur:.9}) },

    /* ===== scene 6: Agni Dev lifts Sita out ===== */
    /* 20 — FACE-LEVEL MOMENT: Agni carries Sita out of the flames, glowing, with rays and petals (flash from the fire) */
    { line:'अग्निदेव माता सीता को सकुशल गोद में लेकर बाहर आए', scene:'sa-agni-out', mood:'divine', tr:'flash', fx:'petals', capTop:130, ...AGNI_BG(),
      focus:{at:.6, sound:'revive', dur:3.4, duck:.3},
      cam:{keys:[[0,270,780,1.0],[2.4,270,700,1.3,'spring'],[4.6,270,650,1.45]]},
      cast:[
        {c:AGNI, x:270, y:918, s:1.18, expr:'serene', enter:{fade:.7, delay:.1, rise:60}, acts:[[0,'hold']]},
        ], front:CARRIED },

    /* 21 — FACE CLOSE-UP: Sita unharmed and radiant; Agni bears witness */
    { line:'और साक्षी दिया कि वे पूर्णतः निष्कलंक हैं।', scene:'sa-agni-out', mood:'joy', tr:'dissolve', fx:'petals', capTop:130, ...AGNI_BG(),
      cam:{keys:[[0,300,680,1.6],[3.6,282,636,2.1]]},
      cast:[
        {c:AGNI, x:420, y:918, s:1.0, expr:'serene', talk:true, acts:[[0,'bless'],[1.4,'offer',.6]]},
        ], sita:()=>SD(240,900,1.12,{pose:'namaste',expr:'serene',expr2:[1.6,'smile'],glow:true,halo:true}) },

    /* ===== scene 7: Ram explains, warm and soft ===== */
    /* 22 — FACE CLOSE-UP: Ram, gentle, "I never doubted you" */
    { line:'तब श्रीराम ने स्पष्ट किया कि उन्हें माता सीता की निष्ठा पर कभी संदेह नहीं था।', scene:'sa-ram-explains', mood:'hope', tr:'fade', capTop:130, ...WARM(),
      cam:{keys:[[0,270,660,1.2],[1.8,160,628,1.85],[6.0,156,622,2.15]]},
      cast:[
        {c:RAMA, x:150, y:890, s:.96, expr:'serene', talk:true, acts:[[0,'stand+lookR'],[1.8,'explain+lookR',.6]]},
        ], sita:()=>SD(390,896,.94,{pose:'down',expr:'serene',look:-1,glow:true}) },

    /* 23 — the three worlds: three soft rings of light above them */
    { line:'वे चाहते थे कि तीनों लोकों के सामने यह सत्य प्रमाणित हो', scene:'sa-ram-explains', mood:'hope', tr:'cut', capTop:130, ...WARM(), far:()=>WARM_FAR()+TRILOKA(),
      cam:{keys:[[0,270,520,1.0],[4.4,270,640,1.12]]},
      cast:[
        {c:RAMA, x:170, y:890, s:.94, expr:'serene', talk:true, acts:[[0,'stand'],[1.2,'explain',.6],[3.0,'lookUp',.6]]},
        ], sita:()=>SD(372,896,.92,{pose:'heart',expr:'serene',look:-1,glow:true}) },

    /* 24 — FACE CLOSE-UP: Sita, relieved, a smile through the last tear */
    { line:'ताकि कोई भी उन पर संदेह न कर सके।', scene:'sa-ram-explains', mood:'joy', tr:'dissolve', fx:'petals', capTop:130, ...WARM(),
      cam:{keys:[[0,300,662,1.8],[3.2,296,634,2.3]]},
      cast:[
        ], sita:()=>SD(300,900,1.1,{pose:'namaste',expr:'serene',expr2:[1.4,'smile'],tears:true,glow:true}) },

    /* ===== scene 8: Pushpak Vimana over the sea and Ram Setu ===== */
    /* 25 — the Pushpak flies over the sea; Ram Setu below in the golden evening */
    { line:'बाद में पुष्पक विमान से लौटते हुए', scene:'sa-pushpak', mood:'hope', tr:'wipe', fx:'petals', capTop:130, ...SEA(),
      mid:SETU, art:()=>A('slide:-120:30:4.4:0',saPushpak(300,560,.62).back),
      front:()=>A('slide:-120:30:4.4:0',saPushpak(300,560,.62).front),
      cam:{keys:[[0,250,640,1.0],[4.4,290,560,1.15]]},
      cast:[
        {c:LAKSHMAN, x:236, y:562, s:.36, expr:'calm', walk:{from:-120,dur:4.4}, acts:[[0,'stand']]},
        {c:RAMA, x:290, y:560, s:.38, expr:'serene', walk:{from:-120,dur:4.4}, acts:[[0,'stand+lookR']]}],
      sita:()=>A('slide:-120:30:4.4:0',sitaDevi(345,562,.38,{pose:'down',expr:'serene',look:-1,glow:true})) },

    /* 26 — closer on the deck: Ram turns to Sita and points down at the bridge */
    { line:'श्रीराम ने माता सीता को बताया', scene:'sa-pushpak', mood:'joy', tr:'cut', fx:'petals', capTop:130, ...SEA(),
      mid:SETU, art:()=>saPushpak(270,860,.92).back,
      front:()=>saPushpak(270,860,.92).front,
      cam:{keys:[[0,270,700,1.0],[3.4,270,660,1.12]]},
      cast:[
        {c:RAMA, x:190, y:858, s:.8, expr:'serene', talk:true, acts:[[0,'stand+lookR'],[1.0,'point+lookR',.5]]},
        ], sita:()=>SD(350,860,.8,{pose:'heart',expr:'smile',look:-1,glow:true}) },

    /* 27 — last picture: the bridge for her; the Pushpak drifts on into the evening, hopeful and peaceful (dip into it, then the natural ending) */
    { line:'कि उन्होंने यह सेतु और रावण का वध उन्हीं के लिए किया था।', scene:'sa-pushpak', mood:'hope', tr:'dip', fx:'petals', capTop:130, ...SEA(),
      mid:()=>SETU()+A('fadein:0:3',saGlow(220,820,200,'#fff0c0',.5)), art:()=>saPushpak(270,860,.92).back,
      front:()=>saPushpak(270,860,.92).front,
      cam:{keys:[[0,270,660,1.35],[3.0,270,640,1.15],[6.2,290,560,1.0]]},
      cast:[
        {c:RAMA, x:190, y:858, s:.8, expr:'serene', talk:true, acts:[[0,'stand+lookR'],[1.2,'explain+lookR',.6]]},
        ], sita:()=>SD(350,860,.8,{pose:'namaste',expr:'smile',look:-1,tears:true,glow:true}) },
  ])
});
