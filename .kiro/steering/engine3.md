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
- **Free checks before showing anything** (Dec 2026): `node tools/build3.js <topic>` now prints pacing + story-shape suggestions (details: `node tools/pacing-audit.js <topic>`, `node tools/story-lint.js <topic>`). Fix real WARNs (long gap, still camera, hook too long, no twist at 60-80%, flat energy) or say why they are fine. Opt-in pacing features (`autoCam`, `tr:'slit'`, `capCurrent`) are in `engine3/API.md`; existing videos are unchanged unless they set them.
- **Approval gate**: the final MP4 (`render3.js` without `--draft`) needs `node tools/approve3.js <topic>`, and only after the owner has said OK to the draft or contact sheet. Never approve on his behalf. Changing story.js or my-script.md voids the approval.
- No outro / curtain close (owner rule). Targets for our own videos are in `tools/baseline3.json` (re-run `node tools/measure3.js` after a video he loves).
