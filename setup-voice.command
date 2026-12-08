#!/bin/bash
# One-time setup for the offline AI voice enhancer used by tools/voice-polish.js. Double-click this file.
# Installs a private Python into tools/voice-ai/.venv (about 2 GB) and downloads the AI model once.
# After this, voice polishing works fully offline.
cd "$(dirname "$0")"
set -e
echo "=== Mumma's Mythology: AI voice enhancer setup ==="
if ! command -v brew >/dev/null 2>&1; then
  echo "✗ Homebrew is missing. Double-click setup-mac.command first, then run this again."
  read -n 1 -s -r -p "Press any key to close."; exit 1
fi
command -v ffmpeg >/dev/null 2>&1 || brew install ffmpeg
command -v uv >/dev/null 2>&1 || brew install uv
command -v git >/dev/null 2>&1 || { echo "✗ git is missing. Run: xcode-select --install"; exit 1; }

VENV=tools/voice-ai/.venv
PY=$VENV/bin/python

# Office/VPN networks often inspect HTTPS with their own certificate, which macOS trusts but Python and uv
# do not ("invalid peer certificate: UnknownIssuer"). Use the certificates this Mac trusts. TLS stays verified.
UV_TLS=--native-tls
uv pip install --help 2>/dev/null | grep -q -- '--system-certs' && UV_TLS=--system-certs
CERTS=tools/voice-ai/macos-certs.pem
{ security find-certificate -a -p /System/Library/Keychains/SystemRootCertificates.keychain
  security find-certificate -a -p /Library/Keychains/System.keychain
  security find-certificate -a -p "$HOME/Library/Keychains/login.keychain-db"; } > "$CERTS" 2>/dev/null || true
if [ -s "$CERTS" ]; then export SSL_CERT_FILE="$PWD/$CERTS" REQUESTS_CA_BUNDLE="$PWD/$CERTS" PIP_CERT="$PWD/$CERTS"; fi

READY=$VENV/.ready                       # written only after the self-test passes; voice-polish.js checks it
rm -f "$READY"
trap '[ -f "$READY" ] || { echo ""; echo "✗ Setup did not finish. Copy the error above and send it, then run this again."; read -n 1 -s -r -p "Press any key to close."; }' EXIT

echo "1/4 Creating Python 3.11 environment in $VENV ..."
[ -x "$PY" ] || uv venv $UV_TLS --seed --python 3.11 "$VENV"
echo "2/4 Installing AI packages (a few minutes, ~2 GB)..."
uv pip install $UV_TLS --python "$PY" -r tools/voice-ai/requirements.txt

# resemble-enhance (MIT) source at a pinned commit. Loaded straight from this folder by enhance.py,
# so there is no package build and no deepspeed (training only, does not build on macOS).
echo "3/4 Getting the Resemble Enhance code..."
SRC=tools/voice-ai/resemble-enhance
SHA=8e978149bfe8abab3eb77d965d579a111afdb0ff
[ -d "$SRC/.git" ] || git clone --quiet https://github.com/resemble-ai/resemble-enhance.git "$SRC"
git -C "$SRC" cat-file -e "$SHA^{commit}" 2>/dev/null || git -C "$SRC" fetch --quiet origin
git -C "$SRC" -c advice.detachedHead=false checkout --quiet "$SHA"

echo "4/4 Downloading the AI model and testing it once..."
TMP=$(mktemp -d)
ffmpeg -hide_banner -loglevel error -f lavfi -i "sine=frequency=220:duration=3" -f lavfi -i "anoisesrc=d=3:a=0.05" \
  -filter_complex amix=inputs=2 -ac 1 -ar 44100 "$TMP/test.wav"
"$PY" tools/voice-ai/enhance.py "$TMP/test.wav" "$TMP/out.wav" --steps 8
rm -rf "$TMP"
touch "$READY"
echo ""
echo "✓ AI voice enhancer ready. Now run, for example:"
echo "  node tools/voice-polish.js my-recording.mp3 --preset story"
read -n 1 -s -r -p "Press any key to close."
