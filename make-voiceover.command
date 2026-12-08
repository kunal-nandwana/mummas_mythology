#!/bin/bash
# Double-click to make the ENGLISH voiceover for a video, in YOUR cloned voice (Qwen3-TTS, offline).
# Needs: setup-qwen-voice.command run once. Can record your voice clip itself (type R). Uses <video>/my-script.md (the English script).
cd "$(dirname "$0")"
[ -x /opt/homebrew/bin/brew ] && eval "$(/opt/homebrew/bin/brew shellenv)"
echo "=== Mumma's Mythology: English voiceover in your voice ==="
git pull --quiet 2>/dev/null && echo "✓ Got the latest from GitHub"
topics=( $(ls -d *-short-form *-long-form *-short-form-v* 2>/dev/null | grep -v style-test) )
echo ""
for i in "${!topics[@]}"; do echo "  $((i+1)). ${topics[$i]}"; done
echo ""
read -p "Which video? Type the number and press Enter: " n
t="${topics[$((n-1))]}"
[ -z "$t" ] && { echo "Not a valid number."; read -n 1 -s; exit 1; }
if [ -f "$t/voice-script.txt" ]; then s="$t/voice-script.txt"; elif [ -f "$t/my-script.md" ]; then s="$t/my-script.md"
else echo "✗ $t has no my-script.md (save the English script there first)"; read -n 1 -s; exit 1; fi
echo "Script: $s"
echo ""
PASSAGE="The war was over. The brothers stood in the Ganga, offering water to the fallen. Evening light touched the river."
rt="$t/voice-ref-text.txt"
echo "Your voice, in the accent you want the voiceover to have."
echo "  R = record it now with this laptop's microphone (easiest)"
echo "  or drag in an existing recording and press Enter"
read -r v
if [ "$v" = "r" ] || [ "$v" = "R" ]; then
  echo ""; echo "Microphones on this Mac:"
  ffmpeg -hide_banner -f avfoundation -list_devices true -i "" 2>&1 | awk '/audio devices/{a=1;next} a && /\] \[[0-9]+\]/{print}' | sed 's/.*\] \[\([0-9]*\)\] /  \1. /'
  read -p "Type the number of the microphone and press Enter (just Enter = 0): " m; m="${m:-0}"
  v="$t/my-english-voice.wav"
  while true; do
    echo ""; echo "Quiet room, a hand-span from the mic. Read this calmly, in your natural voice, as if telling a friend:"
    echo ""; echo "  $PASSAGE"; echo ""
    read -p "Press Enter, then start reading after the beep... " _
    echo "3..."; sleep 1; echo "2..."; sleep 1; echo "1..."; sleep 1; printf '\a'; echo "● RECORDING (10 seconds), read now!"
    ffmpeg -y -hide_banner -loglevel error -f avfoundation -i ":$m" -t 10 -ac 1 -ar 48000 "$v" || { echo "✗ Could not record. Allow the microphone for Terminal: System Settings > Privacy & Security > Microphone."; read -n 1 -s; exit 1; }
    peak=$(ffmpeg -hide_banner -nostats -i "$v" -af volumedetect -f null - 2>&1 | sed -n 's/.*max_volume: \(-*[0-9.]*\) dB.*/\1/p')
    if [ -z "$peak" ] || [ "$(echo "$peak < -40" | bc -l)" = "1" ]; then echo "⚠ That recording is silent (loudest point: ${peak:-none} dB). Wrong microphone? Try another number."; fi
    echo "Playing it back..."; afplay "$v"
    read -p "Sounds good? Enter = yes, r = record again: " again
    [ "$again" = "r" ] || break
  done
  printf '%s\n' "$PASSAGE" > "$rt"
  echo "✓ Saved $v (the words are filled in for you)."
else
  v="${v%\"}"; v="${v#\"}"; v="${v//\\ / }"; v="$(echo "$v" | sed 's/[[:space:]]*$//')"
  [ -f "$v" ] || { echo "✗ File not found: $v"; read -n 1 -s; exit 1; }
  if [ -s "$rt" ]; then echo "Using the words saved in $rt (delete that file to type them again)."
  else
    echo "Type the EXACT words you say in the first 10 seconds of that recording (Enter = none, voice colour only):"
    read -r words; printf '%s\n' "$words" > "$rt"
  fi
fi
extra=""; case "$t" in *short-form*) extra="--gap 0.2 --para 0.45";; esac   # Shorts: tighter pauses
node tools/voiceover.js --voice "$v" --ref-text-file "$rt" --script "$s" "$t/voiceover.wav" $extra
echo ""
echo "Output: $t/voiceover.wav   (line start times: $t/voiceover-parts/lines.txt)"
read -n 1 -s -r -p "Press any key to close."
