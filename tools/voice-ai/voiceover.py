"""Offline voice-clone voiceover: your voice + a Hindi/English script -> narration with emotion.

Uses Chatterbox Multilingual V3 (Resemble AI, MIT licence, https://github.com/resemble-ai/chatterbox).
Called by tools/voiceover.js; you normally do not run this directly.

    python voiceover.py --ref ref.wav --script script.txt --out raw.wav --work parts/ [--retake 3,7]

Script format (plain text or .md):
    [calm]                      <- style tag: applies to every sentence after it, until the next tag
    वाल्मीकि ने अपने परिवार का पेट पालने के लिए सालों तक अजनबियों को मारा।
    [dramatic] और उनमें से हर एक ने ना कह दिया।
    [pause 1.5]                 <- silence, in seconds
    (blank line)                <- paragraph break: a longer pause
Lines starting with # or | (markdown headings / tables) are ignored.
"""
import argparse
import hashlib
import json
import os
import re
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
os.environ.setdefault("PYTORCH_ENABLE_MPS_FALLBACK", "1")
_certs = os.path.join(HERE, "macos-certs.pem")  # office/VPN networks: trust the Mac's certificates (model download)
if os.path.isfile(_certs) and os.path.getsize(_certs) > 0:
    for k in ("SSL_CERT_FILE", "REQUESTS_CA_BUNDLE"):
        os.environ.setdefault(k, _certs)

# style -> (exaggeration, cfg_weight, temperature, pause after sentence in s)
# exaggeration = emotional intensity; lower cfg_weight = slower, more deliberate delivery.
STYLES = {
    "narrate":  (0.50, 0.45, 0.80, 0.35),   # default storytelling
    "calm":     (0.35, 0.50, 0.70, 0.45),
    "warm":     (0.55, 0.40, 0.80, 0.40),
    "sad":      (0.60, 0.35, 0.75, 0.55),
    "mystery":  (0.65, 0.30, 0.80, 0.50),
    "dramatic": (0.80, 0.30, 0.85, 0.45),
    "excited":  (1.00, 0.30, 0.90, 0.30),
    "angry":    (1.20, 0.30, 0.90, 0.30),
}
PARAGRAPH_PAUSE = 0.9
MAX_CHARS = 200            # longer sentences are split at commas so the model stays stable
CODE_VERSION = 1           # bump to invalidate cached lines when generation logic changes


def parse_script(text):
    """-> list of items: {'kind': 'say', 'text', 'style'} or {'kind': 'pause', 'sec'}"""
    items, style = [], "narrate"
    for raw in text.splitlines():
        line = raw.strip()
        if not line:
            if items and items[-1]["kind"] != "pause":
                items.append({"kind": "pause", "sec": PARAGRAPH_PAUSE})
            continue
        if line.startswith("#") or line.startswith("|"):
            continue
        # tags may appear anywhere in a line: [calm] text [pause 1.2] text [sad] text
        for tok in re.split(r"(\[[a-zA-Z]+(?:\s+[\d.]+)?\])", line):
            m = re.fullmatch(r"\[([a-zA-Z]+)(?:\s+([\d.]+))?\]", tok)
            if m:
                tag, val = m.group(1).lower(), m.group(2)
                if tag == "pause":
                    items.append({"kind": "pause", "sec": min(5.0, float(val or 1.0))})
                elif tag in STYLES:
                    style = tag
                else:
                    sys.exit(f"✗ unknown tag [{tag}]. Use one of: {', '.join(STYLES)} or [pause 1.5]")
                continue
            for sent in re.split(r"(?<=[।!?.])\s+", tok.strip()):
                for chunk in split_long(sent.strip()):
                    if chunk:
                        items.append({"kind": "say", "text": chunk, "style": style})
    while items and items[-1]["kind"] == "pause":
        items.pop()
    return items


def split_long(s):
    if len(s) <= MAX_CHARS:
        return [s]
    parts, cur = [], ""
    for piece in re.split(r"(?<=[,，—])\s*", s):
        if cur and len(cur) + len(piece) > MAX_CHARS:
            parts.append(cur.strip())
            cur = ""
        cur += piece + " "
    if cur.strip():
        parts.append(cur.strip())
    return parts


def lang_of(text, forced):
    if forced != "auto":
        return forced
    return "hi" if re.search(r"[\u0900-\u097F]", text) else "en"


def sha1_file(path):
    h = hashlib.sha1()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def pick_device(want):
    import torch
    if want != "auto":
        return want
    if torch.cuda.is_available():
        return "cuda"
    if getattr(torch.backends, "mps", None) and torch.backends.mps.is_available():
        return "mps"
    return "cpu"


class Voice:
    def __init__(self, device, ref):
        self.device, self.ref, self.model = device, ref, None

    def load(self):
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS
        print(f"  loading voice model on {self.device} (first run downloads it once)...", flush=True)
        self.model = ChatterboxMultilingualTTS.from_pretrained(device=self.device, t3_model="v3")
        if self.ref:
            self.model.prepare_conditionals(self.ref, exaggeration=0.5)

    def say(self, text, lang, style, seed):
        import torch
        ex, cfg, temp, _ = STYLES[style]
        torch.manual_seed(seed)
        wav = self.model.generate(text, language_id=lang, exaggeration=ex, cfg_weight=cfg, temperature=temp)
        return wav.squeeze(0).detach().cpu().numpy(), self.model.sr

    def say_safe(self, text, lang, style, seed):
        if self.model is None:
            self.load_with_fallback()
        try:
            return self.say(text, lang, style, seed)
        except Exception as e:
            if self.device == "cpu" or isinstance(e, ImportError):
                raise
            print(f"  {self.device} failed ({type(e).__name__}: {str(e)[:120]}), switching to cpu...", flush=True)
            self.device = "cpu"
            self.load()
            return self.say(text, lang, style, seed)

    def load_with_fallback(self):
        try:
            self.load()
        except Exception as e:
            if self.device == "cpu" or isinstance(e, ImportError):
                raise
            print(f"  {self.device} failed to load ({type(e).__name__}), using cpu...", flush=True)
            self.device = "cpu"
            self.load()


def trim_silence(wav, sr):
    import librosa
    import numpy as np
    if wav.size == 0:
        return wav
    _, (a, b) = librosa.effects.trim(wav, top_db=40)
    a, b = max(0, a - int(0.03 * sr)), min(len(wav), b + int(0.06 * sr))
    out = wav[a:b].copy()
    f = min(len(out) // 4, int(0.01 * sr))
    if f > 0:
        out[:f] *= np.linspace(0, 1, f)
        out[-f:] *= np.linspace(1, 0, f)
    return out


def plausible(seconds, text):
    """Catch the occasional AI glitch: way too long (rambling/repeats) or way too short (cut off)."""
    expected = max(0.6, len(text) / 14.0)   # ~14 characters per second of narration
    return 0.35 * expected <= seconds <= 2.6 * expected + 1.0


def selftest(device):
    import soundfile as sf
    import tempfile
    v = Voice(device, None)
    v.load_with_fallback()
    out = os.path.join(tempfile.mkdtemp(), "t.wav")
    for text, lang in (("नमस्ते, यह एक छोटी सी जाँच है।", "hi"), ("Hello, this is a short test.", "en")):
        w, sr = v.say_safe(text, lang, "narrate", 7)
        sf.write(out, w, sr)
        print(f"  {lang}: {len(w) / sr:.1f} s ok", flush=True)


def main():
    ap = argparse.ArgumentParser(description="Offline voice-clone voiceover")
    ap.add_argument("--ref", help="clean 10-15 s clip of your voice (wav)")
    ap.add_argument("--script")
    ap.add_argument("--out")
    ap.add_argument("--work", help="folder for cached lines (re-runs only redo changed lines)")
    ap.add_argument("--lang", default="auto", choices=["auto", "hi", "en"])
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--retake", default="", help="comma list of line numbers to re-generate differently")
    ap.add_argument("--device", default="auto")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()

    if a.selftest:
        return selftest(pick_device(a.device))
    for k in ("ref", "script", "out", "work"):
        if not getattr(a, k):
            sys.exit(f"✗ --{k} is required")

    import numpy as np
    import soundfile as sf

    items = parse_script(open(a.script, encoding="utf-8").read())
    says = [it for it in items if it["kind"] == "say"]
    if not says:
        sys.exit("✗ the script has no text to speak")
    retake = {int(x) for x in a.retake.split(",") if x.strip().isdigit()}
    os.makedirs(a.work, exist_ok=True)
    ref_hash = sha1_file(a.ref)
    state_path = os.path.join(a.work, "retakes.json")
    retake_count = json.load(open(state_path)) if os.path.exists(state_path) else {}

    voice = Voice(pick_device(a.device), a.ref)
    sr = 24000
    pieces, report, t_cursor, n, t0 = [], [], 0.0, 0, time.time()
    for it in items:
        if it["kind"] == "pause":
            pieces.append(np.zeros(int(it["sec"] * sr), dtype="float32"))
            t_cursor += it["sec"]
            continue
        n += 1
        text, style = it["text"], it["style"]
        lang = lang_of(text, a.lang)
        if n in retake:
            retake_count[str(n)] = retake_count.get(str(n), 0) + 1
        takes = retake_count.get(str(n), 0)
        key = hashlib.sha1(json.dumps([CODE_VERSION, text, lang, STYLES[style], ref_hash, a.seed, takes]).encode()).hexdigest()[:16]
        path = os.path.join(a.work, f"{n:03d}-{key}.wav")
        if os.path.exists(path):
            wav, sr = sf.read(path, dtype="float32")
            status = "cached"
        else:
            print(f"  line {n}/{len(says)} [{style}] {text[:60]}", flush=True)
            for attempt in range(3):  # retry glitches with a different seed
                seed = a.seed + n * 1000 + takes * 97 + attempt * 13
                wav, sr = voice.say_safe(text, lang, style, seed)
                wav = trim_silence(wav.astype("float32"), sr)
                if plausible(len(wav) / sr, text):
                    break
                print(f"    length looked wrong ({len(wav) / sr:.1f} s), trying again...", flush=True)
            sf.write(path, wav, sr, subtype="PCM_24")
            status = "new"
        pause = STYLES[style][3] + (0.12 if text.endswith("?") else 0.0)
        pieces.append(wav)
        pieces.append(np.zeros(int(pause * sr), dtype="float32"))
        report.append(f"{n:3d}  {t_cursor:6.1f}s  [{style}] {text}  ({status})")
        t_cursor += len(wav) / sr + pause

    json.dump(retake_count, open(state_path, "w"))
    out = np.concatenate(pieces)
    peak = float(np.abs(out).max()) or 1.0
    out = out * min(1.0, 0.95 / peak)
    sf.write(a.out, out, sr, subtype="PCM_24")
    with open(os.path.join(a.work, "lines.txt"), "w", encoding="utf-8") as f:
        f.write("line  start  text\n" + "\n".join(report) + "\n")
    print(f"  voice done: {len(says)} lines, {t_cursor:.0f} s of audio in {time.time() - t0:.0f} s", flush=True)


if __name__ == "__main__":
    main()
