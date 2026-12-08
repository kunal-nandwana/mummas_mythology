#!/bin/bash
# Double-click to REMOVE the old Chatterbox voice engine from this Mac and free the disk space (~5 GB).
# Only deletes Chatterbox: its Python environment (tools/voice-ai/.venv-tts) and its downloaded model.
# Your recordings, videos, the Qwen3-TTS engine (.venv-qwen) and the voice-polish AI (.venv) are NOT touched.
cd "$(dirname "$0")"
echo "=== Mumma's Mythology: remove Chatterbox ==="
targets=( "tools/voice-ai/.venv-tts" )
for d in "$HOME"/.cache/huggingface/hub/models--ResembleAI--chatterbox*; do [ -e "$d" ] && targets+=( "$d" ); done
found=0
for d in "${targets[@]}"; do [ -e "$d" ] && { echo "  will delete: $d ($(du -sh "$d" 2>/dev/null | cut -f1))"; found=1; }; done
[ "$found" = 0 ] && { echo "Nothing to remove: Chatterbox is not installed."; read -n 1 -s -r -p "Press any key to close."; exit 0; }
read -p "Delete these folders? Type yes and press Enter: " a
[ "$a" = "yes" ] || { echo "Cancelled. Nothing deleted."; read -n 1 -s -r -p "Press any key to close."; exit 0; }
for d in "${targets[@]}"; do rm -rf "$d" && echo "  ✓ deleted $d"; done
echo "Done. Hindi voice cloning is gone; English voiceovers use setup-qwen-voice.command + make-voiceover.command."
read -n 1 -s -r -p "Press any key to close."
