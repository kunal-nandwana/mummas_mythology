#!/bin/bash
# One-time setup for the Qwen3-TTS voice-clone engine (English voiceover in your own voice). Double-click this file.
# Installs the qwen-tts package (Alibaba Qwen, Apache-2.0) into tools/voice-ai/.venv-qwen and downloads Qwen3-TTS-12Hz-1.7B-Base (~4-5 GB).
# After this, English voiceovers are made fully offline (make-voiceover.command).
cd "$(dirname "$0")"
set -e
echo "=== Mumma's Mythology: Qwen3-TTS English voice setup ==="
if ! command -v brew >/dev/null 2>&1; then
  echo "✗ Homebrew is missing. Double-click setup-mac.command first, then run this again."
  read -n 1 -s -r -p "Press any key to close."; exit 1
fi
command -v ffmpeg >/dev/null 2>&1 || brew install ffmpeg
command -v uv >/dev/null 2>&1 || brew install uv
command -v git >/dev/null 2>&1 || { echo "✗ git is missing. Run: xcode-select --install"; exit 1; }

VENV=tools/voice-ai/.venv-qwen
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

echo "1/3 Creating Python 3.12 environment in $VENV ..."
[ -x "$PY" ] || uv venv $UV_TLS --seed --python 3.12 "$VENV"
echo "2/3 Installing Qwen3-TTS (a few minutes)..."
# torch is a ~100 MB+ download: wait up to 15 minutes per file (uv's default is 30 s) and retry, so slow office networks work
export UV_HTTP_TIMEOUT=900 UV_HTTP_RETRIES=5
ok=0
for try in 1 2 3; do
  uv pip install $UV_TLS --python "$PY" qwen-tts soundfile librosa numpy && { ok=1; break; }
  echo "  download failed (try $try of 3), trying again; files already downloaded are kept..."
done
[ "$ok" = 1 ] || exit 1

echo "3/3 Downloading the voice model and testing English once (several minutes, ~4-5 GB)..."
"$PY" tools/voice-ai/voiceover.py --selftest
touch "$READY"
echo ""
echo "✓ Voiceover tool ready. Now run, for example:"
echo "  node tools/voiceover.js --voice my-voice.mp3 --ref-text \"the words you say in the first 10 seconds\" --script <topic>/my-script.md"
echo "  (8 GB Mac and it runs out of memory? add: --qwen-model Qwen/Qwen3-TTS-12Hz-0.6B-Base)"
read -n 1 -s -r -p "Press any key to close."
