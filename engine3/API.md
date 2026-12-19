# engine3 engine. Cheat sheet

New in Dec 2026. Everything is drawn in code (canvas), characters/scenes/music are new and do not reuse engine 1/2 art.
Old videos keep using `engine/` (`tools/build.js`). engine3 videos use `tools/build3.js` + `tools/render3.js`, in two frame formats:
- **16:9 (1920x1080, default)** — long-form, no `format` set.
- **9:16 Short (1080x1920)** — set `format:'short'` in `VIDEO3({...})`. The scene is still drawn at 1920x1080 (no engine math is duplicated); engine3 shows and renders only the centred `1080×16/9 ≈ 608px`-wide column of it (crop, not squeeze). **Keep every shot's subject (character, focal point) inside x ≈ 656..1264 on the normal 1920-wide coordinates** so it isn't cropped off; backgrounds may use the full width since the camera still pans/zooms normally.

```
node tools/build3.js <topic>-long-form     # writes index.html + script.md, checks lines == my-script.md, unknown poses/moods/tones
node tools/build3.js <topic>-short-form    # same, for a story.js with format:'short'
node tools/render3.js <topic>-...-form     # Mac only: MP4 (1920x1080 or 1080x1920) with composed music (+ voice.m4a if present). --draft for a fast check
```
Preview: open `index.html` in Chrome, click to play (sound). `?shot=N`, `?t=SEC`, `?notext=1`, `?nomusic=1`, `?clean=1`. Sandbox frames: `.kiro/artifacts/screenshots/shot3.js <topic> out.png t1,t2,.. [cols]` (16:9) or `shot3v.js` (9:16, same args); music check: `music3.js <topic> [out.wav]`.

## story.js
`VIDEO3({title, format:'short'|undefined, target:<sec>, ending:3, fadeIn:1.2, music:{root:'D',bpm:54,seed:7,level:1}, shots:[...]})`
Shot: `{line, tone, mood, energy, buzz, cues, tr, layers:()=>[...], cast:[...], cam:{...}, grade, capY, nocap, dur}`

- **tone** (sky/palette): night storm heaven dusk divine hall dawn ember cosmos (`TONES` in fx.js).
- **mood + energy (0..1)** = the TONE MAP that composes the music (`MOODS` in music.js): calm wonder scheme dread power war despair hope divine swarm reveal triumph.
  `buzz:0..1` swarm hum. `cues:[{at,snd,v}]` snd = gong boom riser(dur) bell(n) hit sting chime. One track is composed per video from these (raga scales, drone, pad, drums, plucks, flute, bells), offline, deterministic.
- **tr** into the shot: fade dip flash whip wipe iris(trAt) zoom glow cut. `trDur` to change.
- **cam**: `{keys:[[t,focusX,focusY,zoom,ease],...], roll, shake, dof}`. Focus point is in 1920x1080 coords on the actors' plane; zoom is exact on that plane, far layers move/scale less (parallax).
- **cast entry**: `{c:CAST.x, x,y(feet), s, flip, pose, acts:[[t,'pose',dur]], walk:1|keys, walkSpeed, talk:true|[[a,b]], props:{L,R}, alpha, rot, glow:{r,color,a}, d, blur, shadow}`. x,y,s,alpha,rot can be keyframes `[[t,v,ease],...]`.
- **characters (Kalki video, Dec 2026)**: kalki vishnu(4 arms) parshuram markandeya narada vishnuyasha sumati padmavati kaumudi rama sulocha mahadev kali kin1 kin2 kok vikok kataDhvaj vikanj maru devapi brihadratha dharma krita bhai1-3 shakti1-3 seth rajaK villager1-3; custom: horse horseWinged (gait via walk:1) kalkiHorse (Kalki rides it; rider pose = entry pose) parrot (walk:1 = flying, talk:true opens beak). Helpers `man()`, `woman()`, `asuraV()` in cast.js make new variants.
- **characters** (cast.js): brahma (seated, 3 heads shown, 4 arms) arunasura indra agni vayu varuna kubera durga (8 arms) bhramari (6 arms, wings) asuraSoldier lion. New characters: add a `spec({...})` in cast.js, never inside a story.
- **poses** (rig.js `POSES`): sleep idle proud stern namaste bow bless cunning scheme rage roar point hold holdBoth guard strike plead grief cower stagger victory calm seat divine command unleash shock smirk.
- **props**: axe staffK mace trident vajra sword chakra conch lotus shield bell bow veda kamandalu mala bee diya.
- **layers** (fx.js, each `{d, draw}`; d 0 far .. .6 actors .. 1 near; add `fade:[t0,t1]`, `blur`, `screen:true` (no camera) on any layer): sky glow moon clouds ridge fog ground rays motes embers mandala tree columns palace gate army swarm orbit shield bolt lotus; Kalki-video layers: label(text,x,y,at,until,world) village(ruin) coins coinPile petals yuga(ptr keyframes of the 4:3:2:1 arcs) conj(sun/moon/jupiter/pushya meet) timebar(marks,fill) manuscript sea pulse cracks lamp(lvl keyframes); drawing helpers drawBiped drawQuad drawNumeral drawBeeDorsal beeLegTip.
- Captions: Tiro Devanagari, spoken words bright. Voice sync/tap-sync are not ported yet (planned: same sentence-aligned approach as engine 1).

## Vedic / night-village pack (Dec 2026, `indra-ahilya-short-form/`)
- **Characters** (cast.js, `vedic()` helper): `indraV` (brown skin, long hair + top-knot, circlet, gold shoulder discs, blue sash with trailing end, vajra), `kutsa` (same body, green sash = the look-alike), `kutsaBald`, `kutsaTurban`, `indrani` (crowned, teal sari, bindi), `gautama` (old sage, tall grey jata, white beard, mala + kamandalu), `ahilya` (white sari, flower bun). New crowns: `knot`, `jata` with `tall`/`bands`; `pauldrons:'disc'`; `sashW`; tilak `'dot'`.
- **Cast entry options**: `swap:[{t,c,dur}]` turns the actor into another character with a cross-fade (disguise, shaving, turban); `sil:{color,a}` paints the actor as a flat silhouette (use with `d:.9, blur:5` for a dark foreground figure); `mark` and `cover` (keyframes 0..1) glow a rune on the actor's left shoulder disc and hide it under a cloth (needs `pauldrons:'disc'`); `hdx` keyframes turn the head (-1..1).
- **Layers**: `hut({x,y,s,fig,lit,roof,wall,doorX})`, `fence({y})` (stakes, put at d .66 in front of feet), `hall({x,archW,archTop,floor})` + `hangLamp({x,y,len,r})`, `peak({x,y,w,h})`, `leafScroll({x,y,w,rh,speed,hl,hlAt,lines,rot,fade})` (palm-leaf pages with real Devanagari; `speed:0` + `hl:n` highlights page n), `bokeh`, `hairFall({x,y,t0})`, `rope({x,y,h,t0,w,n})`, `curse({from,to,t0,dur,color})`.
- **Tones**: `indigo` (blue night village), `amber` (warm dawn). **Mood**: `mystery` (todi, plucks + flute + faint bells).
- Short staging: subject x 656..1264, close-ups use cam zoom 1.7-2.7 on the head (head centre ≈ `y - 560*s`). Sandbox check: `.kiro/artifacts/screenshots/sheet3v.js <topic> out.png shots|t1,t2|shot:N 9 215` (9:16 contact sheet) and `preview3v.js <topic> out.webm 12` (silent VP8 preview; the sandbox has no ffmpeg for MP4/audio).

## Valmiki / Ratnakar pack (Dec 2026, `valmiki-ratnakar-short-form/`)
- **Characters** (cast.js): `ratnakar` (matted hair + sticks, red line tilak, strap, axe), `ratnakarSeat` (seated, no axe), `naradaMuni` (saffron, veena), `wifeR`, `fatherR`, `motherR`, `yatri1`, `yatri2`, `valmikiSage`, `valmikiSeat`.
- **New rig bits**: crown `matted`, tilak `'line'` (+`tilakCol`), prop `veena`, pose `japa` (joined hands, eyes closed).
- **Tones**: `rose` (purple-rose dusk), `sunrise`.
- **Layers** (fx.js): `canopy` (tree domes), `path` (perspective road), `birds`, `hutInside`, `hearth`, `anthill({x,y,w,h,from,to,t0,dur,glow})` (ants crawl on it), `nameRise({x,y,text,t0,n,rise,life})` (text floating up like smoke), `sun`, `water`, `skyCycle` (sun/moon time-lapse), `studyRoom`, `leafStack({fan})`, `clayLamp`, `axeDown({t0})`, `relics`.

## Pacing pack (Dec 2026, ideas from a measured-style puppet-video skill; all opt-in, old videos render pixel-identical)
- **`VIDEO3({autoCam:true})`**: every shot with no `cam.keys` gets a slow deterministic camera move (about 2.3 %/s zoom, capped at 16 %; even shots push in, odd shots pull out; every 3rd shot is pure zoom, then a slight rise, then a slight sink). Zoom stays >= 1 and the drift stays inside the zoom margin, so no black edges. Per shot: `cam:'auto'` asks for it, `cam:{auto:false}` opts out; explicit `cam.keys` always win (a `cam` object without keys, e.g. only `shake`, keeps its other fields and gets keys added).
- **Transition `tr:'slit'`** (1.2 s, `trDur` to change): the old shot dims to black, a bright vertical slit opens in the middle and widens to reveal the new shot, which pulls back from 1.07x. Use it once, at the turning point.
- **`VIDEO3({capCurrent:true})`**: the word being spoken right now is gold (`.cur`), spoken words bright, upcoming words grey.
- **No curtain close / outro**: deliberately not added (owner: no intro, outro or end card).
- `build3.js` now also rejects unknown `tr` names and `cam` strings other than `'auto'`.

## English videos (`VIDEO3({lang:'en'})`)
`lang:'en'` plans shot lengths for English reading speed (16 characters/s instead of 13 for Hindi; `pace:N` still overrides). Captions use the same Tiro font (it has Latin letters). Lines in story.js must still match `my-script.md` word for word. Scenes with Devanagari text (palm-leaf shlokas, `lab(...)` labels) stay Hindi unless you write English text in the story. For a recording, tap-sync still sets the real cuts.

## Free checks (no render; run after `build3.js`, which also prints their warnings)
```
node tools/pacing-audit.js <topic> [--strict]   # visual changes/min, longest gap, shot lengths, still-camera shots, cut/transition mix, words/min
node tools/story-lint.js   <topic> [--strict]   # hook (short first shot), twist at 45-90 %, one-line moral, tone-map arc (peak not early, energy actually changes)
node tools/measure3.js [--no-audio]             # re-measure all engine3 videos -> tools/baseline3.json (music loudness too; needs Playwright + a built index.html)
node tools/approve3.js <topic> [--status|--revoke]   # owner's OK; render3.js refuses a final render without it
```
- "Visual change" = a join (cut or transition), a pose act, a character `swap`, or a layer with `fade:[t0,..]` starting after 0.3 s.
- Limits (per format) live in `tools/pacing-audit.js`; `tools/baseline3.json` `limits` overrides them. Our own numbers (Dec 2026): Shorts ~50 changes/min, longest gap ~3 s, music bed ~-20 LUFS; long-form ~28 changes/min.
- Approval is tied to a fingerprint of `story.js` + `my-script.md` (`<topic>/.approved.json`, commit it). `render3.js --draft` never needs it; `--skip-approval` overrides. `make-video.command` writes the approval when the owner presses Enter after watching the draft.

## Hanuman / Ramayana pack (Dec 2026, `hanuman-chalisa-1-short-form/`)
- **Characters** (cast.js): `hanuman` (vanara: fur-brown skin, mane, pale muzzle, big ears, gold hoops, olive-gold cone crown, red cape, curling tail, gada), `hanumanSeat` (seated, no props), `hanumanSanyasi` (ascetic with kamandalu + danda, for the disguise), `ramR` (blue skin, jata crown, gold drape, bow), `lakshmanR` (brown skin, bun, green drape, bow). Do not confuse `ramR` with `rama` (Kalki's wife).
- **Rig bits**: `head.vanara:true` (vanara face, mane and ears in body.js), props `gada` (ball at the +y end, so a hanging arm holds it upright) and `dand` (staff). Use pose `hipL` for the standing Hanuman with gada. A reveal (sanyasi -> Hanuman) is two cast entries with crossing `alpha` keyframes.
- Story helpers worth copying: `threeVedas` (three palm leaves rising one by one), `bigGada(x,y,sc,rot,fade)`, caption shade under `leaves()`.

## Everyday India pack (Dec 2026, `people-pleasing-long-form/`)
Modern clothes, rooms and UI pieces for self-help / explainer stories. Old videos are unchanged (all additions are opt-in).
- **Characters** (cast.js): `aman` (kind man, blue kurta, trousers), `dost` (friend), `boss`, `didi` (colleague), `aunty`, `chacha`, `bachcha` (child, use `swap` to grow into `aman`), `zenGuru` (bald, white goatee, ochre robe), `zenShishya`. New cloth option `cloth.trouser:true` draws real trouser legs and shoes; `top.len` lengthens a kurta.
- **Props** (rig.js): `stone` (heavy boulder), `phone`, `glassF` (full glass), `glassE` (empty glass), `files`, `chai`.
- **Rooms and places** (fx.js): `homeRoom({lamp:[[t,0..1]],clock:[h,m],wall0,wall1,win})`, `office({late})`, `street({y,lamps,signs})`, `zenSet` pieces `sandGarden({stones})`, `bamboo`, `hall2`, `lantern`.
- **UI / symbols**: `bubbles({items:[{text,x,y,at,until,kind:'chat'|'speech'|'thought',side,buzz,strike}]})`, `bigWord({text,x,y,size,at,until,color})`, `wordCards({items:[{text,icon:'moon'|'heart'|'star'|'ripple',x,y,at,stampAt}]})`, `countdown({x,y,r,t0,from,per})`, `battery({x,y,s,level:[[t,v]],label})`, `burden({x,y,items:[{text,at}]})` (boxes drop and stack), `anger({x,y,r,level,color})` (glass orb with a red swirl), `fissure({from,to,t0,dur,w})` (crack on the floor), `durationBars`, `ruleCard({n,title,sub,at})`, `comment({x,y,text,t0,cps})`, `hearts`.
- **Water-glass parable**: `glasses({list:[{x,y,s,level:[[t,0..1]],tilt:[[t,deg]]}]})` plus `stream({from,to,t0,t1})`.
- `TXT(g,text,x,y,size,color,{glow,stroke})` and `NUMD(n)` (Devanagari digits) are available to stories.

## Monsoon / Region-Beta pack (Dec 2026, `region-beta-paradox-long-form/`)
All opt-in. Tones: `monsoon drizzle thunder clear`. Characters (cast.js): `pathik` ("you", teal shirt), `pathikF` (same man two years older), `rohan` (grey shirt, glasses), `vikram` (rust shirt, stubble), `prof` (generic cartoon professor), `chaiwala`.
- **Weather**: `monsoon({level:[[t,0..1]],flash:[t..],bolt:[x..],gloom})` (screen layer, rain strength follows keyframes, splashes, lightning), `wetRoad({y,level,lights})`, `leafDrop({x,y,s,per})` (dew drop grows, falls, ripples), `rainbow({x,y,r,at})`, `shelter({x,y,s,lit})` (chai tapri).
- **Charts**: `betaChart({x,y,w,h,th,draw:[t,dur],dot:[[t,x01]],marks:[{x,text,at,dy,color}],thAt,zone,xl,yl})` (the Region-Beta curve), `lifeLines({x,y,w,h,t0,dur})` (Rohan flat vs Vikram crash and climb), `painMeter({x,y,h,level,th (number or keyframes),label,side,bell,state})`, `routeRace({t0,dur,show:[1,0],ys,x0,x1})` (1 km walk 15 min vs 3 km bike 7 min), `pageFlip`, `clockFace({mins,label:'# मिनट'})`, `hourglass`, `calendar60({days,cols,cell,title,label})`, `openBook({flips})`.
- **Mind**: `brain({shield,sleep,energy,arrows:[{at,text}],crackAt})`, `sugarPill({text,crack})`, `flame({level,sugar:[t..],label})`, `gears({speed,stopAt,label})`, `excuses({items:[{text,x,y,at,breakAt}]})`, `balance`, `chainRing`, `elastic`, `wobbleTable`, `wordRain`, `skillBars`, `lifeWheel({labels,pick,tag})`.
- **Other**: `mirror({part:'back'|'front',crackAt})` (put a character at d .5 between the two parts), `stepStones`, `lectureHall()` (has `.board`) + `chalk({board,title,sub})`, `tower`, `capsToss`, `bike({x,rider})`.
- Tiro font has no arrows or check marks: don't use `→` or `✓` in text.

## Learning pack (Dec 2026, `desirable-difficulties-long-form/`, file `engine3/paintlayers2.js`)
Painted-look layers for explainers about memory and study. All opt-in. Characters (paintfig.js, male leads): `aarav` (glasses, rust kurta, "you"), `kabir` (blue shirt), `sirji` (grey-haired teacher, glasses). `PF.make({glasses:true|colour})` draws glasses. Painted figure prop `marker` (highlighter) joins `phone pen book cup`.
- `PT.tree({x,y(ground),s,crown,roots,fruit (0..1 or keyframes),gust:t,fall:t,soil:false,lab:{at,top,bot}})`: canopy = Retrieval, roots = Storage; `gust`+`fall` topples a shallow-rooted tree. Cover the roots with a `PT.ground` after it when `soil:false`.
- `PT.gauges({x,y,h,gap,a,b (keyframes 0..1),at,la,lb,sa,sb})` two glass tubes (Storage blue, Retrieval gold).
- `PT.textPage({x,y,w,h,lines,size,lh,fade:[t0,t1],frac,dust,hl:[{i,at,dur,w,col}],typed:t0,per,alpha,paper,ink,ruled})` paper page. `fade` makes words drift off (forgetting), `typed` writes words in, `hl` highlighter bands.
- `PT.forgetCurve({x,y,w,h,t0,dur,from,reviews:[0..1],rl:[labels],ghost,col})`: reviews lift the curve and flatten its slope; `from` continues a curve drawn in an earlier shot.
- `PT.groupBars({x,y,w,h,bw,groups:[{label,a,b,at|atA|atB}],names,nameAt,cols,unit:'%'})`, `PT.tiles({x,y,rows:[{label,seq:'ABC',at,y}],cell,per})`, `PT.mealRow({x,y,gap,heap:[...],at,food})`.
- `PT.screenWin({mode:'tutorial'|'blank'|'code',x,y,w,h,alpha,tick,msg,msgAt,code,typed})`, `PT.chunk({n,x,y,spread,gather:[t0,t1],labels,name})`, `PT.stumble({words,stuck,stuckAt,x,y,t0,per})`, `PT.cardRow({items:[{text,sub,icon:'mark'|'page'|'play',at,col}],cw,y})`, `PT.candleRow({xs,y,at:[t|null..],labels:[[big,small]..]})`, `PT.weekDots({n,x,y,t0,per,label})`.
- `PT.mountain({rocks,slide,lantern})` + `PT.trailY(x)` (ground height; put actor feet at `PT.trailY(x)+24`, see `climb()` in that story.js).
- Story helper `S(line,mood,energy,tr,layers,cast,cam,extra)` in that story.js takes camera key times as fractions of the shot.
