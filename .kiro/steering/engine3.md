---
inclusion: always
---
# engine3 (widescreen, from Dec 2026)
Owner asked for a brand-new widescreen engine and look (muted fog palette, gold accent, rim-lit front-facing characters, depth layers, a different music track composed per video from the script's tone).
- 16:9 videos (`<topic>-long-form`) use `engine3/` + `tools/build3.js` + `tools/render3.js`. 9:16 Shorts (`<topic>-short-form`) use the same engine with `VIDEO3({format:'short',...})` in story.js — it's a centre crop of the same 1920x1080 scene, so keep every shot's subject inside the centre column (see `engine3/API.md`). Read `engine3/API.md` only. Don't open engine source unless changing the engine.
- Write the **tone map** in every story.js: each shot has `mood` + `energy` (+ `cues`, `buzz`); the music is composed from it. Don't use external music unless the owner asks.
- Scene-wise direction: every shot gets its own staging and camera key moves (push-in, pan, crane), a focal point, and a transition; never a static pose on a static background.
- Reference look: `arunasura-bhramari-long-form/` (first engine3 video). Never copy another creator's art; take only look and motion from references.
- Owner's script goes verbatim in `<topic>/my-script.md`; `build3.js` fails if story.js lines differ.
- Old engines (`engine/`, `engine2/`) stay untouched so old videos still build.
