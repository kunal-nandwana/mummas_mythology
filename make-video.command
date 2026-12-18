#!/bin/bash
# Double-click to make an MP4: gets the latest videos from GitHub, asks which one, renders it with your voice.
cd "$(dirname "$0")"
[ -x /opt/homebrew/bin/brew ] && eval "$(/opt/homebrew/bin/brew shellenv)"
echo "=== Mumma's Mythology: make a video ==="
git pull --quiet 2>/dev/null && echo "✓ Got the latest videos from GitHub"
topics=( $(ls -d *-short-form *-long-form *-short-form-v* 2>/dev/null | grep -v style-test) )
echo ""
for i in "${!topics[@]}"; do echo "  $((i+1)). ${topics[$i]}"; done
echo ""
read -p "Which video? Type the number and press Enter: " n
t="${topics[$((n-1))]}"
[ -z "$t" ] && { echo "Not a valid number."; read -n 1 -s; exit 1; }
echo ""
# Is there already a voice file in the video folder?
has_voice() { shopt -s nocasematch; for f in "$t"/*; do case "$f" in *.m4a|*.mp3|*.wav|*.aac|*.ogg|*.opus|*.flac|*.aif|*.aiff|*.caf|*.qta|*.mov|*.3gp|*.amr|*.wma) shopt -u nocasematch; return 0;; esac; done; shopt -u nocasematch; return 1; }
if ! has_voice; then
  # look for a recent recording in Downloads / Desktop / Documents / Voice Memos (last 3 days)
  found=(); while IFS= read -r line; do [ -n "$line" ] && found+=("$line"); done < <(find ~/Downloads ~/Desktop ~/Documents "$HOME/Library/Group Containers/group.com.apple.VoiceMemos.shared/Recordings" -maxdepth 2 -type f \( -iname '*.m4a' -o -iname '*.mp3' -o -iname '*.wav' -o -iname '*.qta' -o -iname '*.aac' -o -iname '*.caf' \) -mtime -3 2>/dev/null | head -8)   # (macOS bash 3.2 has no mapfile)
  if [ ${#found[@]} -gt 0 ]; then
    echo "I found these recent recordings on your Mac:"
    for i in "${!found[@]}"; do echo "  $((i+1)). $(basename "${found[$i]}")"; done
    read -p "Type a number to use it, or just press Enter to skip: " v
    if [ -n "$v" ] && [ -n "${found[$((v-1))]}" ]; then ext="${found[$((v-1))]##*.}"; cp "${found[$((v-1))]}" "$t/voice.$ext" && echo "✓ Copied to $t/voice.$ext"; fi
  fi
fi
if ! has_voice; then
  echo ""
  echo "No voice file yet. To use your voice, put it in the folder  $t/  (any m4a, mp3, wav, qta file works)."
  read -p "Press Enter when ready (or just Enter to make the video without voice)..."
fi
# the tools need node + ffmpeg (setup-mac.command installs them)
for tool in node ffmpeg; do command -v $tool >/dev/null 2>&1 || { echo "✗ $tool is not installed. Double-click setup-mac.command first."; read -n 1 -s -r -p "Press any key to close."; exit 1; }; done
[ -d node_modules/playwright ] || { echo "✗ The renderer is not installed. Double-click setup-mac.command first."; read -n 1 -s -r -p "Press any key to close."; exit 1; }
if grep -q "VIDEO3(" "$t/story.js" 2>/dev/null; then BUILD=tools/build3.js; RENDER=tools/render3.js; else BUILD=tools/build.js; RENDER=tools/render.js; fi
node $BUILD "$t" || { read -n 1 -s -r -p "Build failed. Press any key to close."; exit 1; }
echo ""
echo "How do you want to render?"
echo "  1. Quick draft only        (half size, no motion blur, a few minutes: check voice, timing and music)"
echo "  2. Final only              (1080x1920 with motion blur, best quality: about 1-2 hours on an M1)"
echo "  3. Draft first, then final (recommended)"
read -p "Type 1, 2 or 3 and press Enter [3]: " mode
[ -z "$mode" ] && mode=3
# every pause inside your recording is cut to 0.25 s automatically (--maxgap 0.25). Add --notighten below to keep your pauses.
# music: your track in music/ (--musicvol 0.5) and the scene music (--scenemusicvol) are two separate layers.
EXTRA=""   # louder background music: EXTRA="--musicvol 2"  (1 = default, 2 = twice as loud, 0.5 = softer)
if [ "$mode" = "1" ] || [ "$mode" = "3" ]; then
  echo ""; echo "=== Draft (quick) ==="
  node $RENDER "$t" --draft $EXTRA || { read -n 1 -s -r -p "Draft failed. Press any key to close."; exit 1; }
  [ -f "$t/$t-draft.mp4" ] && open "$t/$t-draft.mp4"
  if [ "$mode" = "3" ]; then
    echo ""
    read -p "Watch the draft. Press Enter to make the final video (type n to stop here): " go
    [ "$go" = "n" ] && mode=1 || mode=2
    # pressing Enter after watching the draft = your OK for this version of the story
    [ "$mode" = "2" ] && [ "$RENDER" = tools/render3.js ] && node tools/approve3.js "$t"
  fi
fi
if [ "$mode" = "2" ] && [ "$RENDER" = tools/render3.js ] && ! node tools/approve3.js "$t" --status >/dev/null 2>&1; then
  # final-only: this version of the story has not been approved yet
  read -p "This version of the story has not been approved. Have you watched it and are you happy? (y/n): " ok
  [ "$ok" = "y" ] && node tools/approve3.js "$t" || { echo "Make a draft first (option 1), watch it, then run this again."; read -n 1 -s -r -p "Press any key to close."; exit 1; }
fi
if [ "$mode" = "2" ]; then
  echo ""; echo "=== Final: 1080x1920 with motion blur (about 1-2 hours for a 2-minute video on an M1; keep the Mac plugged in and awake) ==="
  caffeinate -dimsu node $RENDER "$t" $( [ "$RENDER" = tools/render.js ] && echo --blur ) $EXTRA || { read -n 1 -s -r -p "Render failed. Press any key to close."; exit 1; }
fi
echo ""
open "$t"
if [ -f "$t/voice-report.md" ]; then
  echo "Voice report: $t/voice-report.md  (it opens now; copy-paste it into the Kiro chat if the voice and pictures don't line up)"
  open -e "$t/voice-report.md"
fi
echo "If the pictures lag behind your voice: double-click tap-sync.command, tap along once, then make the video again (free)."
read -n 1 -s -r -p "Done. The MP4 is in the folder that just opened. Press any key to close."
