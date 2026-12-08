# Mumma's Mythology

Animated Hindi mythology videos for YouTube. Every frame is drawn in code (HTML/SVG/JS). We don't use other creators' artwork.

## Folder naming

One folder per topic, named `<topic>-short-form` (9:16 Shorts) or `<topic>-long-form` (16:9 videos).

```
barbarik-short-form/         2-minute Barbarik / Khatu Shyam Short (miniature style)
  index.html                 open in Chrome: plays with Hindi captions
  barbarik-v2.webm           preview recording (540×960, no text/audio)
  preview/                   one frame per shot (25 shots)
  old-version/               first flat-style version
style-test-short-form/       style test, 9:16
style-test-long-form/        style test, 16:9
```


## Widescreen engine (engine3, Dec 2026)

New 16:9 engine with new characters, scenes and an original music track composed for each video from the story's tone map. First video: `arunasura-bhramari-long-form/`.
Free checks: `node tools/pacing-audit.js <topic>`, `node tools/story-lint.js <topic>` (build3 prints them too). The final MP4 needs `node tools/approve3.js <topic>` first (make-video.command does it after you watch the draft). New opt-in pacing options (`autoCam`, `tr:'slit'`, `capCurrent`) are in `engine3/API.md`.
Build `node tools/build3.js <topic>-long-form`, open `index.html` in Chrome (click to play with sound), render the MP4 on the Mac with `node tools/render3.js <topic>-long-form`. Details: `engine3/API.md`.

Second engine3 video and first 9:16 Short on it: `indra-ahilya-short-form/` (Indra, Kutsa and Ahilya; vedic cast, night village, lit hall, palm-leaf manuscripts, character swap/disguise). New pieces are listed at the bottom of `engine3/API.md`.

## Voice polish

`node tools/voice-polish.js raw.mp3` turns a raw voice recording into a clean, warm, calm narration track (`raw-polished.wav`, 48 kHz mono, -16 LUFS). It removes background noise with the RNNoise neural denoiser (`tools/models/`, BSD licence), and shortens long pauses to `--max-pause` seconds. Presets: `--preset calm` (default), `story` (slightly deeper and slower), `deep` (lower, more mature), `natural` (lightest). Tweak with `--denoise 0..1`, `--deeper <semitones>`, `--tempo 0.85..1.15`, `--max-pause <s>`, `--no-trim`. Run with no arguments for help. Needs ffmpeg only.

Offline AI voice (richer, studio-like): double-click `setup-voice.command` once. It installs [Resemble Enhance](https://github.com/resemble-ai/resemble-enhance) (MIT) into `tools/voice-ai/.venv` (~2 GB) and downloads the model once. After that `voice-polish.js` runs the AI step automatically, with no internet. `--ai clean` removes noise only, `--ai off` skips AI, `--ai-steps 64` gives higher quality but is slower.

## English videos and the Qwen3-TTS voice (optional)

- In `story.js` write `VIDEO3({lang:'en', ...})` so shot lengths fit English reading speed (details in `engine3/API.md`). Your recording and tap-sync decide the real cuts.
- **Clone voice for English:** double-click `setup-qwen-voice.command` once (~5 GB), then
  `node tools/voiceover.js --engine qwen --voice my-voice.mp3 --ref-text "the exact words you say in the first 10 seconds of the clip" --script <topic>/my-script.md`.
  It uses Qwen3-TTS-12Hz-1.7B-Base (Apache-2.0). It does NOT speak Hindi: Hindi stays on the default Chatterbox engine. Without `--ref-text` it copies only the timbre of your voice. The Base model has no emotion switch, so emotion comes from the clip: give sad or dramatic lines their own clip and words, e.g. `--voice-sad sad.m4a --text-sad "words said in sad.m4a"`. If 1.7B runs out of memory on an 8 GB Mac add `--qwen-model Qwen/Qwen3-TTS-12Hz-0.6B-Base`.

## Record your voiceover (real voice)

Double-click `record-voice.command` and pick the video, or run `node tools/record-script.js <topic>/voice-script.txt`. Chrome shows the script one line at a time, with a delivery hint from the emotion tags (`[calm]`, `[sad]`, `[dramatic]` ...). SPACE records or stops, P plays the take, and the left/right arrows move between lines. The mic is recorded raw, with Chrome's echo, noise and auto-gain processing off. Takes save at once in `<script>-takes/`, so you can redo any line and continue another day. **Build** joins the takes with the script's pauses and polishes them with `voice-polish.js` (preset and AI selectable) into `<script>-recorded.wav`, plus `<script>-recorded-lines.txt` with line start times.

## Voice-clone voiceover (offline)

`node tools/voiceover.js --voice my-voice.mp3 --script <topic>/my-script.md` speaks a Hindi and/or English script in your own voice. It uses [Chatterbox Multilingual V3](https://github.com/resemble-ai/chatterbox) (MIT, runs on the Mac). One-time setup: double-click `setup-voiceover.command` (~3-4 GB). `--voice` is a calm, clean recording of your voice. The best 12 s are used, chosen with `--ref-start <s>`. Style tags can go anywhere in the script: `[narrate]` (default), `[calm]`, `[warm]`, `[sad]`, `[mystery]`, `[dramatic]`, `[excited]`, `[angry]`, `[pause 1.5]`. A blank line gives a paragraph pause. Lines are cached in `<output>-parts/`, so re-runs only redo changed lines. `--retake 4,9` re-generates lines 4 and 9 (numbers are listed in `lines.txt`). More feeling: `--emotion 1.3` scales all emotion, and `--voice-sad sad.m4a` (any style: `--voice-dramatic`, `--voice-calm`, ...) gives that style a clip of you speaking in that mood, which the clone copies. Clips get light cleaning by default (`--ref-clean light|ai|none`), and the final polish uses the gentle `voiceover` preset so loud and soft moments survive. Every file carries Chatterbox's inaudible Perth AI watermark.

## Viewing

- Open any `index.html` in Chrome. Add `?shot=N` to jump to one shot, `?notext=1` to hide captions, or `?clean=1` to hide the controls.
- `.webm` files play in Chrome or VLC, not QuickTime.

## The engine (how new videos are made)

```
engine/            shared code for every video
  rig.js           jointed characters: poses, walking, blinking, talking mouth, props
  characters.js    costumes: BARBARIK, KRISHNA, ARJUNA, BHIMA, DEVI, SHIVA, RAMA, SITA, ...
  scenes.js        backgrounds: night sky, war field, hills, armies, divine light, ...
  timing.js        splits the video into shots from the Hindi text length
  core.js          player: camera moves, transitions, effects, word-by-word Hindi captions, prompter
  fonts/           Mukta + Tiro Devanagari Hindi (SIL Open Font License)
tools/build.js     turns <topic>/story.js into <topic>/index.html + <topic>/script.md
tools/check.js     instant checker for story.js (poses, characters, art, exact Hindi words, timing)
tools/contact-sheet.js  one picture with every shot, for a single review round
tools/strip-qc.js       finds blank, dark, washed-out or frozen shots in the real picture (writes <topic>/preview/qc.md)
tools/variety-audit.js  compares a story.js with the last videos: copied helper art, same opening, same transition/mood/colour mix
tools/story-brief-template.md  fill this in before starting a new story
```

Each video is one short file, `<topic>-short-form/story.js`. It lists the shots: the Hindi line, the background, the characters and their poses, and the camera. See `engine-test-short-form/story.js` for an example.

### Making one video, step by step

1. **Story.** Start a new Kiro session (fill in `tools/story-brief-template.md` first: it saves credits). Say: "Make `<topic>-short-form`, about N seconds, story: ...". Kiro writes `story.js` with a Hindi line for every shot.
2. **Build.** Run `node tools/build.js <topic>-short-form`. This writes `index.html` (the video) and `script.md` (your recording script).
3. **Check.** Run `node tools/check.js <topic>` (instant: finds typos, unknown poses, words that differ from your script) and `node tools/contact-sheet.js <topic>` (one picture of every shot, saved in `<topic>/preview/`). Also run `node tools/strip-qc.js <topic>` (finds blank, dark, washed-out or frozen shots) and `node tools/variety-audit.js <topic>` (finds repeats of earlier videos). Then open `index.html` in Chrome. If something is wrong, send all the fixes in **one** message, using shot numbers (for example: "shot 4: Krishna should smile; shot 6 needs 1 more second").
4. **Record your voice.** Open `index.html?prompter=1`. Start your phone or Mac recorder, press **Start**, and after the 3-2-1 count read each line as it appears. `script.md` has the same lines with their timings.
5. **Render the MP4.** Save your recording as `voice.m4a` in the topic folder, then double-click `make-video.command`. It produces a 1080×1920 MP4 with your voice, and the silence before your first word is cut automatically.
6. **Upload** to YouTube.

### Animation pack (optional story.js features)

Old stories keep working. New options, shown in `chandra-27-wives-short-form/story.js`:

- **Depth layers:** give a shot `sky`, `far`, `mid`, `art`, `near` instead of one `art`. They move at different speeds when the camera moves (parallax), and soften when the camera zooms in close.
- **Camera keys and face close-ups:** `cam:{keys:[[t,x,y,zoom],[t,x,y,zoom,'snap']]}` (`'spring'` instead of `'snap'` overshoots a little and settles; `A('sscale:at',...)` and `A('spring:at:dx:dy',...)` do the same for objects). The head is at about `(x, y-268*s)` for a character at `x,y` with scale `s`. Use `capTop` to move captions clear of the face.
- **Acting:** poses `lookAway`, `lookBack` (head turns), `explain`, `plead`, `accuse`, `rage`, `recoil`, `weep`, `grief`, `hold`; `tears:true`. Earrings, pendants, garlands, veils, sashes, skirts, hair and capes swing by themselves, and talking characters nod and gesture.
- **Mood:** `mood:'calm'|'joy'|'hope'|'anger'|'sad'|'shock'|'divine'` sets the lighting, colour and rim light. Moods cross-fade between shots.
- **Transitions into a shot:** `tr:'fade'|'glow'|'whip'|'zoom'|'iris'|'wipe'|'flash'|'dip'|'cut'` (`trAt:[x,y]` sets the iris centre).
- **Look polish:** `look:'mumma'` adds a rim light on characters, soft bokeh, floating motes and a warm diya glow (details in `engine/API.md`).
- **Explainer diagrams:** `famTree`, `timeline`, `mapRoute` (see `engine/API.md`, test video `explainer-test-short-form`).
- **Hook text:** `hook:{at,hold,words:[{text,size,y,delay,count:[from,to]}]}` slams in during the first 2 seconds.
- **Channel sting and end card:** switched off on purpose (no "Mumma's Mythology" intro or end card). Videos start straight with the story.

URL options: `?shot=N` (jump to a shot), `?notext=1` (hide captions), `?clean=1` (hide buttons), `?prompter=1` (recording mode).

## On your Mac

**One-time setup (about 10 minutes):**
1. Open Terminal and run `git clone https://github.com/kunal-nandwana/mummas_mythology.git` (this makes a `mummas_mythology` folder in your home folder).
2. In Finder, open that folder and double-click **`setup-mac.command`**. If macOS blocks it, right-click it → **Open** → **Open**. It installs Node.js, ffmpeg and the renderer.

**To watch a video instantly** (no rendering): double-click **`preview.command`**. It can also open the recording prompter.

**Background music:** put a calm track from YouTube Studio's Audio library in the `music/` folder (see `music/README.md`). It is used for every video.

**For every video:** double-click **`make-video.command`**. It gets the latest videos from GitHub, asks which video, and makes the MP4 (about 3–6 minutes on an M1).

**Rendering speed:** the picture is drawn by 3 browsers side by side (`--workers 4` for more, `--workers 1` if the Mac struggles), and ffmpeg uses a fast preset. **Motion blur:** `node tools/render.js <topic> --blur` (4 sub-frames per frame, about 4x slower; `--blur 6` for more, `--shutter 0.5` = how long the shutter stays open) makes whips, arrows, camera snaps and shakes smooth. Use it for the final MP4 only; `--draft` ignores it. Want a quick check first? `node tools/render.js <topic> --draft` makes a half-size `<topic>-draft.mp4` in a fraction of the time. Captions are now computed from the video time (smooth word glow, line cross-fade), and a word after a pause lights up when your voice resumes. Picture changes that fall between pauses are moved onto the nearest tiny gap between words.

**Your pauses are tightened automatically** (`--tighten`, default on): every pause inside your recording is cut to at most `--maxgap 0.25` s (silence below `--tightdb -35` dB, breaths kept, 15 ms cross-fades) before the pictures are synced, so the video gets shorter by the same amount. `--notighten` keeps your pauses. **Music has two layers** with separate volumes: your track in `music/` (`--musicvol`) and the scene music (`--scenemusicvol`). `make-video.command` offers a quick draft first, then the final 1080x1920 render with `--blur`.

**Your voice is cleaned automatically** (made for the Boya M1): rumble and hiss removed, mouth clicks removed, warmer and clearer tone, harsh "s" softened, even volume, and loudness set to YouTube's level (-14 LUFS). To skip it add `--raw`; for a noisy room add `--denoise 18`.

**Scene music (new, `music:'scenes'`):** every scene has its own music from the **scene sound library** (`music/scene-library/library.json`, saved in GitHub). A new scene name gets its sound created and saved automatically, and the same scene type always sounds the same. Scenes cross-fade smoothly, there is a soft beep / two-note tune at every scene change (no whoosh), and key moments (`focus:` in a shot) get a dominant sound while the music steps back. Your voice stays on top: the music sits about 10-12 dB below it and dips further while you speak. Listen to the library: `node tools/scene-audio.js preview`.

**Background music:** your own track from the `music/` folder (see `music/README.md`). It fades in, dips gently while you speak, swells a little with each scene's mood and fades out at the end. Change it with `--music <part of file name>`, `--nomusic`, or `--musicvol 0.8` (louder) / `0.3` (softer). Generated tracks (`music:'calm'`, `'dark'`, `'bright'`) still exist but are not the default.

**Your pace, your pauses:** the renderer measures your recording, finds your pauses, and puts every picture change on the pause that fits the script best; the caption words follow your speech and wait while you pause (`--nosync` to turn off). After each video it writes **`<video>/voice-report.md`** (it opens by itself) showing where each shot starts in your recording; paste it into the Kiro chat if something is off. You can also make it alone: `node tools/voice-report.js <video>`. Tip: leave a short pause (about half a second) at the end of every line. Any recording works: m4a, mp3, wav, and Voice Memos `.qta`; `make-video.command` even finds a recent recording in Downloads/Desktop/Voice Memos for you. The music gets louder or softer with each scene's mood (`--flatmusic` = constant). Music is now gentle (v2: pentatonic bansuri + tanpura, no scary tones) and clearly audible under your voice (`--musicvol 0.5` default; 0.8 = louder, 0.3 = softer). Sound effects are quiet and soft (`--sfxvol 0.35`).

**More polish, all automatic:** Sanskrit verses written in calligraphy (`calli:` in a shot), and original sound effects (whoosh, boom, bell, shimmer, riser) at transitions and the hook. Turn the effects off with `--nosfx`, or change their loudness with `--sfxvol 0.5`. To hear each effect: `node tools/sfx.js` (it makes `music/sfx-preview/`).

Manual commands, if you prefer: `node tools/build.js <topic>` and `node tools/render.js <topic> [--voice file.m4a] [--offset 0.3]`.

**Scene-by-scene music (`music:'score'`):** instead of one looping track, `tools/make-score.js` composes original music that changes with every scene's mood (calm flute, joyful plucks, hopeful harp, divine bells, sad strings, a soft drum hit for shock, driving drums for anger), cross-fades between scenes and sets a different volume per scene. Add `music:'score'` to `story.js` (Chandra uses it). Per-scene volume override: `music:0.6` on a shot. Overall level: `--musicvol`.
