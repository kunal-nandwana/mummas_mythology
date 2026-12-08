#!/bin/bash
# Double-click to RECORD YOUR VOICEOVER line by line in Chrome (your real voice, no AI voice).
# Uses <topic>/voice-script.txt (with emotion tags) if it exists, else <topic>/my-script.md.
cd "$(dirname "$0")"
[ -x /opt/homebrew/bin/brew ] && eval "$(/opt/homebrew/bin/brew shellenv)"
echo "=== Mumma's Mythology: record voiceover ==="
git pull --quiet 2>/dev/null && echo "✓ Got the latest from GitHub"
topics=( $(ls -d *-short-form *-long-form *-short-form-v* 2>/dev/null | grep -v style-test) )
echo ""
echo "  0. NEW: only record audio for a video made from real footage"
for i in "${!topics[@]}"; do echo "  $((i+1)). ${topics[$i]}"; done
echo ""
read -p "Which video? Type the number and press Enter: " n
if [ "$n" = "0" ]; then
  read -p "Name for this video (small letters, hyphens, e.g. kedarnath-trip): " name
  read -p "Short (9:16) or long (16:9)? Type s or l: " fmt
  [ "$fmt" = "l" ] && suffix="long-form" || suffix="short-form"
  t="${name}-${suffix}"; mkdir -p "$t"
  [ -f "$t/my-script.md" ] || printf '# Paste your script here, save the file, then come back to this window.\n' > "$t/my-script.md"
  open -e "$t/my-script.md" 2>/dev/null
  read -p "Paste your script in the window that opened, SAVE it, then press Enter here... " _
else
  t="${topics[$((n-1))]}"
fi
[ -z "$t" ] && { echo "Not a valid number."; read -n 1 -s; exit 1; }
if [ -f "$t/voice-script.txt" ]; then s="$t/voice-script.txt"; elif [ -f "$t/my-script.md" ]; then s="$t/my-script.md"
else echo "✗ $t has no voice-script.txt or my-script.md"; read -n 1 -s; exit 1; fi
echo "Chrome opens now with $s. SPACE = record / stop · P = play · ← → = move. Close this window when done."
node tools/record-script.js "$s"
