#!/bin/bash
# Double-click to make the ENGLISH voiceover for a video, in YOUR cloned voice (Qwen3-TTS, offline).
# Needs: setup-qwen-voice.command run once. Uses <video>/my-script.md (the English script).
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
echo "Your voice: a calm, clear recording of you (no music), at least 10 seconds. Drag the file into this window and press Enter:"
read -r v; v="${v%\"}"; v="${v#\"}"; v="${v//\\ / }"; v="$(echo "$v" | sed 's/[[:space:]]*$//')"
[ -f "$v" ] || { echo "✗ File not found: $v"; read -n 1 -s; exit 1; }
rt="$t/voice-ref-text.txt"
if [ -s "$rt" ]; then echo "Using the words saved in $rt (delete that file to type them again)."
else
  echo "Type the EXACT words you say in the first 10 seconds of that recording, then press Enter:"
  read -r words; printf '%s\n' "$words" > "$rt"
fi
node tools/voiceover.js --voice "$v" --ref-text-file "$rt" --script "$s" "$t/voiceover.wav"
echo ""
echo "Output: $t/voiceover.wav   (line start times: $t/voiceover-parts/lines.txt)"
read -n 1 -s -r -p "Press any key to close."
