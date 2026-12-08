"""Offline voice-clone voiceover: your voice + a Hindi/English script -> narration with emotion.

Engines: Chatterbox Multilingual V3 (Resemble AI, MIT, Hindi + English, default) or Qwen3-TTS 12Hz 1.7B Base
(Alibaba Qwen, Apache-2.0, English and 9 other languages, NOT Hindi) with --engine qwen.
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
# Chatterbox guidance: expressive speech = exaggeration ~0.7+ with cfg_weight ~0.3; low temperature = monotone.
STYLES = {
    "narrate":  (0.60, 0.40, 0.90, 0.35),   # default storytelling
    "calm":     (0.45, 0.45, 0.85, 0.45),
    "warm":     (0.65, 0.35, 0.90, 0.40),
    "sad":      (0.75, 0.30, 0.90, 0.55),
    "mystery":  (0.80, 0.30, 0.90, 0.50),
    "dramatic": (1.00, 0.25, 0.95, 0.45),
    "excited":  (1.20, 0.30, 1.00, 0.30),
    "angry":    (1.40, 0.30, 1.00, 0.30),
}
PARAGRAPH_PAUSE = 0.9
MAX_CHARS = 180            # sentences of one style are spoken together up to this length (natural flow)
CODE_VERSION = 2           # bump to invalidate cached lines when generation logic changes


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
            # join neighbouring sentences (same style, same line) so intonation flows across them
            group = ""
            for sent in re.split(r"(?<=[।!?.])\s+", tok.strip()):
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


def style_params(style, emotion):
    """STYLES entry with exaggeration scaled by --emotion (1.0 = as listed)."""
    ex, cfg, temp, pause = STYLES[style]
    return round(min(2.0, max(0.25, ex * emotion)), 3), cfg, temp, pause


class Voice:
    """refs: {'default': path, 'sad': path, ...}. A style uses its own clip when given, else the default.
    Chatterbox copies the delivery of the clip, so a clip spoken sadly gives sad lines real emotion."""

    def __init__(self, device, refs, emotion=1.0):
        self.device, self.refs, self.emotion, self.model = device, refs, emotion, None
        self.conds, self.active = {}, None

    def load(self):
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS
        print(f"  loading voice model on {self.device} (first run downloads it once)...", flush=True)
        self.model = ChatterboxMultilingualTTS.from_pretrained(device=self.device, t3_model="v3")
        self.conds, self.active = {}, None

    def use_ref(self, style):
        ref = self.refs.get(style) or self.refs.get("default")
        if not ref or ref == self.active:
            return
        if ref not in self.conds:
            self.model.prepare_conditionals(ref, exaggeration=0.5)
            self.conds[ref] = self.model.conds
        self.model.conds, self.active = self.conds[ref], ref

    def say(self, text, lang, style, seed):
        import torch
        ex, cfg, temp, _ = style_params(style, self.emotion)
        self.use_ref(style)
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


QWEN_DEFAULT = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"


class QwenVoice:
    """Qwen3-TTS voice clone (Base model). Same interface as Voice. A clone needs the clip AND the exact words spoken in it
    (texts[style]); without them it falls back to speaker-timbre only (x-vector mode), which sounds less like you.
    The Base model has no emotion switch: delivery is copied from the clip, so give sad/dramatic lines their own clip + text."""

    def __init__(self, device, refs, emotion=1.0, model_id=QWEN_DEFAULT, texts=None):
        self.device, self.refs, self.emotion, self.model_id = device, refs, emotion, model_id
        self.texts, self.model, self.prompts = texts or {}, None, {}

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

    def say(self, text, lang, style, seed):
        import numpy as np
        import torch
        if lang != "en":
            raise ValueError("Qwen3-TTS does not support Hindi. Use --engine chatterbox for Hindi lines.")
        torch.manual_seed(seed)
        p = self.prompt_for(style)
        if isinstance(p, tuple):
            wavs, sr = self.model.generate_voice_clone(text=text, language="English", ref_audio=p[0], ref_text=p[1])
        else:
            wavs, sr = self.model.generate_voice_clone(text=text, language="English", voice_clone_prompt=p)
        wav = wavs[0] if isinstance(wavs, (list, tuple)) else wavs
        if hasattr(wav, "detach"):
            wav = wav.detach().float().cpu().numpy()
        return np.asarray(wav, dtype="float32").squeeze(), sr

    say_safe = Voice.say_safe
    load_with_fallback = Voice.load_with_fallback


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


def selftest(device, engine="chatterbox", model_id=QWEN_DEFAULT):
    import soundfile as sf
    import tempfile
    tests = (("नमस्ते, यह एक छोटी सी जाँच है।", "hi"), ("Hello, this is a short test.", "en"))
    if engine == "qwen":
        # no reference clip needed to test loading: use a 2 s synthetic tone as "voice" in timbre-only mode
        import numpy as np
        ref = os.path.join(tempfile.mkdtemp(), "ref.wav")
        t = np.linspace(0, 2, 32000, endpoint=False)
        sf.write(ref, (0.1 * np.sin(2 * np.pi * 180 * t)).astype("float32"), 16000)
        v = QwenVoice(device, {"default": ref}, 1.0, model_id)
        tests = tests[1:]
    else:
        v = Voice(device, {})
    v.load_with_fallback()
    out = os.path.join(tempfile.mkdtemp(), "t.wav")
    for text, lang in tests:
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
    ap.add_argument("--ref-style", action="append", default=[], help="style=clip.wav, a clip of you speaking in that emotion")
    ap.add_argument("--emotion", type=float, default=1.0, help="scale all emotion, e.g. 1.3 = stronger, 0.8 = softer")
    ap.add_argument("--engine", default="chatterbox", choices=["chatterbox", "qwen"])
    ap.add_argument("--qwen-model", default=QWEN_DEFAULT, help="Hugging Face id, e.g. Qwen/Qwen3-TTS-12Hz-0.6B-Base for a lighter model")
    ap.add_argument("--ref-text", default="", help="(qwen) the exact words spoken in the --ref clip")
    ap.add_argument("--ref-text-style", action="append", default=[], help="(qwen) style=words spoken in that style's clip")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if not 0.3 <= a.emotion <= 2.0:
        sys.exit("✗ --emotion must be between 0.3 and 2.0")

    if a.selftest:
        return selftest(pick_device(a.device), a.engine, a.qwen_model)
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
    refs = {"default": a.ref}
    for spec in a.ref_style:
        style, _, clip = spec.partition("=")
        if style not in STYLES or not os.path.isfile(clip):
            sys.exit(f"✗ bad --ref-style {spec!r}: use <style>=<file>, style one of {', '.join(STYLES)}")
        refs[style] = clip
    ref_hash = {k: sha1_file(v) for k, v in refs.items()}
    state_path = os.path.join(a.work, "retakes.json")
    retake_count = json.load(open(state_path)) if os.path.exists(state_path) else {}

    if a.engine == "qwen":
        texts = {"default": a.ref_text.strip()}
        for spec in a.ref_text_style:
            style, _, words = spec.partition("=")
            texts[style] = words.strip()
        if any(lang_of(it["text"], a.lang) == "hi" for it in says):
            sys.exit("✗ Qwen3-TTS does not speak Hindi. Use --engine chatterbox for Hindi, or --lang en for an English script.")
        voice = QwenVoice(pick_device(a.device), refs, a.emotion, a.qwen_model, texts)
        engine_key = [a.engine, a.qwen_model, texts]
    else:
        voice = Voice(pick_device(a.device), refs, a.emotion)
        engine_key = None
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
        used_ref = ref_hash.get(style, ref_hash["default"])
        key = hashlib.sha1(json.dumps([CODE_VERSION, text, lang, style_params(style, a.emotion), used_ref, a.seed, takes] + ([engine_key] if engine_key else [])).encode()).hexdigest()[:16]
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
        if n == len(says):
            pause = 0.0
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
