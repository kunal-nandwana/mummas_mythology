"""Offline voice-clone voiceover: your voice + an English script -> narration in your voice.

Uses Qwen3-TTS 12Hz 1.7B Base (Alibaba Qwen, Apache-2.0, https://github.com/QwenLM/Qwen3-TTS). It speaks English and
9 other languages, NOT Hindi. Called by tools/voiceover.js; you normally do not run this directly.

    python voiceover.py --ref ref.wav --ref-text "words spoken in ref.wav" --script script.txt --out raw.wav --work parts/

Script format (plain text or .md):
    [calm]                      <- style tag: applies to every sentence after it, until the next tag
    The war was over.
    [sad] And the river carried the lamps away.
    [pause 1.5]                 <- silence, in seconds
    (blank line)                <- paragraph break: a longer pause
Lines starting with # or | (markdown headings / tables) are ignored.
The Base model has no emotion switch: delivery is copied from the reference clip. A style can have its own clip
(--ref-style sad=sad.wav --ref-text-style sad="words said in sad.wav"), used for every line with that tag.
"""
import argparse
import hashlib
import json
import os
import re
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
_certs = os.path.join(HERE, "macos-certs.pem")  # office/VPN networks: trust the Mac's certificates (model download)
if os.path.isfile(_certs) and os.path.getsize(_certs) > 0:
    for k in ("SSL_CERT_FILE", "REQUESTS_CA_BUNDLE"):
        os.environ.setdefault(k, _certs)
os.environ.setdefault("PYTORCH_ENABLE_MPS_FALLBACK", "1")

MODEL_DEFAULT = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"
# style -> pause after a sentence in seconds (the style tags also pick the reference clip when you give one)
STYLES = {"narrate": 0.35, "calm": 0.45, "warm": 0.40, "sad": 0.55, "mystery": 0.50, "dramatic": 0.45, "excited": 0.30, "angry": 0.30}
PARAGRAPH_PAUSE = 0.9
MAX_CHARS = 180            # sentences of one style are spoken together up to this length (natural flow)
CODE_VERSION = 3           # bump to invalidate cached lines when generation logic changes


def parse_script(text):
    """-> list of items: {'kind': 'say', 'text', 'style'} or {'kind': 'pause', 'sec'}"""
    items, style = [], "narrate"
    for raw in text.splitlines():
        line = raw.strip()
        if not line:
            if items and items[-1]["kind"] != "pause":
                items.append({"kind": "pause", "sec": PARAGRAPH_PAUSE, "para": True})
            continue
        if line.startswith("#") or line.startswith("|"):
            continue
        for tok in re.split(r"(\[[a-zA-Z]+(?:\s+[\d.]+)?\])", line):  # tags may appear anywhere in a line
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
            group = ""  # neighbouring sentences (same style, same line) are spoken together so intonation flows
            for sent in re.split(r"(?<=[!?.])\s+", tok.strip()):
                for chunk in split_long(sent.strip()):
                    if not chunk:
                        continue
                    if group and len(group) + 1 + len(chunk) > MAX_CHARS:
                        items.append({"kind": "say", "text": group, "style": style})
                        group = ""
                    group = (group + " " + chunk).strip()
            if group:
                items.append({"kind": "say", "text": group, "style": style})
    while items and items[-1]["kind"] == "pause":
        items.pop()
    return items


def split_long(s):
    if len(s) <= MAX_CHARS:
        return [s]
    parts, cur = [], ""
    for piece in re.split(r"(?<=[,;:—])\s*", s):
        if cur and len(cur) + len(piece) > MAX_CHARS:
            parts.append(cur.strip())
            cur = ""
        cur += piece + " "
    if cur.strip():
        parts.append(cur.strip())
    return parts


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


class QwenVoice:
    """Qwen3-TTS voice clone (Base model). refs: {'default': wav, 'sad': wav, ...}; texts: the exact words spoken in each clip.
    Without a transcript a clip is used in timbre-only mode (x-vector), which sounds less like you."""

    def __init__(self, device, refs, texts, model_id, language, temperature=None):
        self.device, self.refs, self.texts, self.model_id, self.language = device, refs, texts, model_id, language
        self.temperature = temperature
        self.model, self.prompts = None, {}

    def load(self):
        import torch
        from qwen_tts import Qwen3TTSModel
        dtype = torch.float16 if self.device == "mps" else torch.bfloat16
        print(f"  loading {self.model_id} on {self.device} (first run downloads it once)...", flush=True)
        self.model = Qwen3TTSModel.from_pretrained(self.model_id, device_map=self.device, dtype=dtype)
        self.prompts = {}

    def prompt_for(self, style):
        key = style if style in self.refs else "default"
        if key not in self.prompts:
            ref, text = self.refs[key], self.texts.get(key)
            if not text:
                print(f"  note: no transcript for the '{key}' clip, using voice timbre only (less like you). Give --ref-text.", flush=True)
            make = getattr(self.model, "create_voice_clone_prompt", None)
            self.prompts[key] = make(ref_audio=ref, ref_text=text, x_vector_only_mode=not text) if make else (ref, text)
        return self.prompts[key]

    def say(self, text, style, seed):
        import numpy as np
        import torch
        torch.manual_seed(seed)
        p = self.prompt_for(style)
        kw = {"text": text, "language": self.language}
        if isinstance(p, tuple):
            kw.update(ref_audio=p[0], ref_text=p[1])
        else:
            kw["voice_clone_prompt"] = p
        if self.temperature:
            kw.update(do_sample=True, temperature=self.temperature)
        # hard cap: a line may take at most ~2.6x its expected length (12.5 codec frames per second), so a runaway
        # generation (the model never says "stop") costs seconds, not minutes
        kw["max_new_tokens"] = int((len(text) / 15.0 * 2.6 + 1.5) * 12.5) + 20
        try:
            wavs, sr = self.model.generate_voice_clone(**kw)
        except TypeError:   # this qwen-tts version does not take these settings: continue without
            print("  note: this qwen-tts version ignores the length cap / --temperature", flush=True)
            self.temperature = None
            for k in ("do_sample", "temperature", "max_new_tokens"):
                kw.pop(k, None)
            wavs, sr = self.model.generate_voice_clone(**kw)
        wav = wavs[0] if isinstance(wavs, (list, tuple)) else wavs
        if hasattr(wav, "detach"):
            wav = wav.detach().float().cpu().numpy()
        return np.asarray(wav, dtype="float32").squeeze(), sr

    def say_safe(self, text, style, seed):
        if self.model is None:
            self.load_with_fallback()
        try:
            return self.say(text, style, seed)
        except Exception as e:
            if self.device == "cpu" or isinstance(e, ImportError):
                raise
            print(f"  {self.device} failed ({type(e).__name__}: {str(e)[:120]}), switching to cpu...", flush=True)
            self.device = "cpu"
            self.load()
            return self.say(text, style, seed)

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
    expected = max(0.6, len(text) / 15.0)   # ~15 characters per second of English narration
    return 0.35 * expected <= seconds <= 2.6 * expected + 1.0


def selftest(device, model_id):
    """Load the model and speak one sentence from a synthetic 'voice' (timbre-only mode): proves install + download."""
    import tempfile
    import numpy as np
    import soundfile as sf
    d = tempfile.mkdtemp()
    ref = os.path.join(d, "ref.wav")
    t = np.linspace(0, 2, 32000, endpoint=False)
    sf.write(ref, (0.1 * np.sin(2 * np.pi * 180 * t)).astype("float32"), 16000)
    v = QwenVoice(device, {"default": ref}, {}, model_id, "English")
    v.load_with_fallback()
    w, sr = v.say_safe("Hello, this is a short test.", "narrate", 7)
    sf.write(os.path.join(d, "t.wav"), w, sr)
    print(f"  English: {len(w) / sr:.1f} s ok", flush=True)


def main():
    ap = argparse.ArgumentParser(description="Offline voice-clone voiceover (Qwen3-TTS)")
    ap.add_argument("--ref", help="clean ~10 s clip of your voice (wav)")
    ap.add_argument("--ref-text", default="", help="the exact words spoken in --ref")
    ap.add_argument("--ref-style", action="append", default=[], help="style=clip.wav, a clip of you speaking in that emotion")
    ap.add_argument("--ref-text-style", action="append", default=[], help="style=the exact words spoken in that style's clip")
    ap.add_argument("--script")
    ap.add_argument("--out")
    ap.add_argument("--work", help="folder for cached lines (re-runs only redo changed lines)")
    ap.add_argument("--language", default="English", help="Qwen3-TTS language name (default English; Hindi is not supported)")
    ap.add_argument("--model", default=MODEL_DEFAULT)
    ap.add_argument("--seed", type=int, default=7)
    ap.add_argument("--gap", type=float, default=None, help="seconds of silence after every sentence (default: per style, 0.3-0.55)")
    ap.add_argument("--para", type=float, default=None, help="seconds of silence at a blank line (default 0.9)")
    ap.add_argument("--temperature", type=float, default=None, help="higher = more varied, livelier delivery (try 1.0-1.2)")
    ap.add_argument("--retake", default="", help="comma list of line numbers to re-generate differently")
    ap.add_argument("--device", default="auto")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()

    if a.selftest:
        return selftest(pick_device(a.device), a.model)
    for k in ("ref", "script", "out", "work"):
        if not getattr(a, k):
            sys.exit(f"✗ --{k} is required")
    if a.language.lower() in ("hindi", "hi"):
        sys.exit("✗ Qwen3-TTS does not speak Hindi. This tool makes English voiceovers.")

    import numpy as np
    import soundfile as sf

    text = open(a.script, encoding="utf-8").read()
    if re.search(r"[\u0900-\u097F]", text):
        sys.exit("✗ the script contains Hindi (Devanagari). Qwen3-TTS speaks English, not Hindi. Use an English script.")
    items = parse_script(text)
    says = [it for it in items if it["kind"] == "say"]
    if not says:
        sys.exit("✗ the script has no text to speak")
    retake = {int(x) for x in a.retake.split(",") if x.strip().isdigit()}
    os.makedirs(a.work, exist_ok=True)
    refs, texts = {"default": a.ref}, {"default": a.ref_text.strip()}
    for spec in a.ref_style:
        style, _, clip = spec.partition("=")
        if style not in STYLES or not os.path.isfile(clip):
            sys.exit(f"✗ bad --ref-style {spec!r}: use <style>=<file>, style one of {', '.join(STYLES)}")
        refs[style] = clip
    for spec in a.ref_text_style:
        style, _, words = spec.partition("=")
        texts[style] = words.strip()
    ref_hash = {k: [sha1_file(v), texts.get(k, "")] for k, v in refs.items()}
    state_path = os.path.join(a.work, "retakes.json")
    retake_count = json.load(open(state_path)) if os.path.exists(state_path) else {}

    voice = QwenVoice(pick_device(a.device), refs, texts, a.model, a.language, a.temperature)
    sr = 24000
    pieces, report, t_cursor, n, t0 = [], [], 0.0, 0, time.time()
    for it in items:
        if it["kind"] == "pause":
            sec = a.para if (it.get("para") and a.para is not None) else it["sec"]
            pieces.append(np.zeros(int(sec * sr), dtype="float32"))
            t_cursor += sec
            continue
        n += 1
        line, style = it["text"], it["style"]
        if n in retake:
            retake_count[str(n)] = retake_count.get(str(n), 0) + 1
        takes = retake_count.get(str(n), 0)
        used_ref = ref_hash.get(style, ref_hash["default"])
        key = hashlib.sha1(json.dumps([CODE_VERSION, line, a.language, a.model, used_ref, a.seed, takes, a.temperature]).encode()).hexdigest()[:16]
        path = os.path.join(a.work, f"{n:03d}-{key}.wav")
        if os.path.exists(path):
            wav, sr = sf.read(path, dtype="float32")
            status = "cached"
        else:
            print(f"  line {n}/{len(says)} [{style}] {line[:60]}", flush=True)
            for attempt in range(3):  # retry glitches with a different seed
                seed = a.seed + n * 1000 + takes * 97 + attempt * 13
                wav, sr = voice.say_safe(line, style, seed)
                wav = trim_silence(wav.astype("float32"), sr)
                if plausible(len(wav) / sr, line):
                    break
                print(f"    length looked wrong ({len(wav) / sr:.1f} s), trying again...", flush=True)
            sf.write(path, wav, sr, subtype="PCM_24")
            status = "new"
        pause = (a.gap if a.gap is not None else STYLES[style]) + (0.12 if line.endswith("?") else 0.0)
        if n == len(says):
            pause = 0.0
        pieces.append(wav)
        pieces.append(np.zeros(int(pause * sr), dtype="float32"))
        report.append(f"{n:3d}  {t_cursor:6.1f}s  [{style}] {line}  ({status})")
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
