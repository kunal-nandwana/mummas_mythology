#!/bin/bash
# One-time setup for the offline voice-clone voiceover tool (tools/voiceover.js). Double-click this file.
# Installs Chatterbox Multilingual V3 (Resemble AI, MIT) into tools/voice-ai/.venv-tts (~3-4 GB with the model).
# After this, voiceovers are made fully offline.
cd "$(dirname "$0")"
set -e
echo "=== Mumma's Mythology: voice-clone voiceover setup ==="
if ! command -v brew >/dev/null 2>&1; then
  echo "✗ Homebrew is missing. Double-click setup-mac.command first, then run this again."
  read -n 1 -s -r -p "Press any key to close."; exit 1
fi
command -v ffmpeg >/dev/null 2>&1 || brew install ffmpeg
command -v uv >/dev/null 2>&1 || brew install uv
command -v git >/dev/null 2>&1 || { echo "✗ git is missing. Run: xcode-select --install"; exit 1; }

VENV=tools/voice-ai/.venv-tts
PY=$VENV/bin/python

# Office/VPN networks: use the certificates this Mac trusts (same as setup-voice.command). TLS stays verified.
UV_TLS=--native-tls
uv pip install --help 2>/dev/null | grep -q -- '--system-certs' && UV_TLS=--system-certs
CERTS=tools/voice-ai/macos-certs.pem
{ security find-certificate -a -p /System/Library/Keychains/SystemRootCertificates.keychain
  security find-certificate -a -p /Library/Keychains/System.keychain
  security find-certificate -a -p "$HOME/Library/Keychains/login.keychain-db"; } > "$CERTS" 2>/dev/null || true
if [ -s "$CERTS" ]; then export SSL_CERT_FILE="$PWD/$CERTS" REQUESTS_CA_BUNDLE="$PWD/$CERTS" PIP_CERT="$PWD/$CERTS"; fi

READY=$VENV/.ready                       # written only after the self-test passes; voiceover.js checks it
rm -f "$READY"
trap '[ -f "$READY" ] || { echo ""; echo "✗ Setup did not finish. Copy the error above and send it, then run this again."; read -n 1 -s -r -p "Press any key to close."; }' EXIT

echo "1/3 Creating Python 3.11 environment in $VENV ..."
[ -x "$PY" ] || uv venv $UV_TLS --seed --python 3.11 "$VENV"
echo "2/3 Installing Chatterbox (a few minutes, ~2 GB)..."
# Pinned commit of the archived Chatterbox repo; its pyproject pins torch 2.6.0, transformers, etc.
uv pip install $UV_TLS --python "$PY" \
  "chatterbox-tts @ git+https://github.com/resemble-ai/chatterbox.git@ab55923c27757c90cfcc407baa57dc25a7d25217"

echo "3/3 Downloading the voice model and testing Hindi + English once (several minutes)..."
"$PY" tools/voice-ai/voiceover.py --selftest
touch "$READY"
echo ""
echo "✓ Voiceover tool ready. Now run, for example:"
echo "  node tools/voiceover.js --voice my-voice.mp3 --script valmiki-ratnakar-short-form/my-script.md"
read -n 1 -s -r -p "Press any key to close."
