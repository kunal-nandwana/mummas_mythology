#!/bin/bash
# Double-click: removes extra pauses between lines (smooth cross-fades) and polishes a Boya BY-M11 recording. Offline.
# Input: mp3 or wav. Output: <name>-edited.wav next to it. Needs ffmpeg (setup-mac.command installs it).
cd "$(dirname "$0")"
[ -x /opt/homebrew/bin/brew ] && eval "$(/opt/homebrew/bin/brew shellenv)"
echo "=== Mumma's Mythology: audio editor (pauses + Boya voice settings) ==="
echo "Drag your mp3/wav file into this window and press Enter:"
read -r f
f="${f%\"}"; f="${f#\"}"; f="${f//\\ / }"; f="${f%% }"
[ -f "$f" ] || { echo "✗ File not found: $f"; read -n 1 -s; exit 1; }
read -p "Longest pause to keep between lines in seconds (Enter = 0.35): " g; g="${g:-0.35}"
node tools/boya-edit.js "$f" --gap "$g"
echo ""; read -n 1 -s -r -p "Press any key to close."
