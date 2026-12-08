"""Offline AI voice enhancement with Resemble Enhance (MIT, https://github.com/resemble-ai/resemble-enhance).

    tools/voice-ai/.venv/bin/python tools/voice-ai/enhance.py in.wav out.wav [--mode full|clean] [--steps 32]

  full  : AI denoise + AI enhance. Restores a studio-like, fuller, richer voice (44.1 kHz).
  clean : AI denoise only. Removes noise, leaves the voice itself untouched.

Runs on your Mac (CPU, or Apple GPU when available). The model (~ a few hundred MB) downloads
once on the first run, after that it works with no internet.
Called by tools/voice-polish.js; you normally do not run this directly.
"""
import argparse
import os
import sys
import time
import types
import warnings

# torch 2.5 warns on every torch.load without weights_only; the checkpoint is the pinned official one.
warnings.filterwarnings("ignore", message=".*weights_only=False.*", category=FutureWarning)

os.environ.setdefault("MPLBACKEND", "Agg")                 # matplotlib is imported but never draws
os.environ.setdefault("PYTORCH_ENABLE_MPS_FALLBACK", "1")  # Apple GPU: unsupported ops fall back to CPU
# Model download on office/VPN networks: trust the Mac's certificates (exported by setup-voice.command).
_certs = os.path.join(os.path.dirname(os.path.abspath(__file__)), "macos-certs.pem")
if os.path.isfile(_certs) and os.path.getsize(_certs) > 0:
    os.environ.setdefault("SSL_CERT_FILE", _certs)


def stub_training_only_modules():
    """resemble_enhance imports deepspeed and WavAugment from its training code even when only
    enhancing. Neither is needed (or installable on a Mac) for enhancement, so register empty
    stand-ins. Anything that actually calls them would be training, which we never do."""
    def mod(name, **attrs):
        m = types.ModuleType(name)
        m.__dict__.update(attrs)
        sys.modules.setdefault(name, m)
        return m

    def unavailable(*_a, **_k):
        raise RuntimeError("deepspeed is not available (training only)")

    class _Placeholder:
        def __init__(self, *_a, **_k):
            unavailable()

    ds = mod("deepspeed", DeepSpeedConfig=_Placeholder, init_distributed=unavailable)
    ds.accelerator = mod("deepspeed.accelerator", get_accelerator=unavailable)
    ds.runtime = mod("deepspeed.runtime")
    ds.runtime.engine = mod("deepspeed.runtime.engine", DeepSpeedEngine=type("DeepSpeedEngine", (), {}))
    ds.runtime.utils = mod("deepspeed.runtime.utils", clip_grad_norm_=unavailable)
    mod("augment", EffectChain=_Placeholder)


def pick_device(want):
    import torch
    if want != "auto":
        return want
    if torch.cuda.is_available():
        return "cuda"
    # Not "mps": the enhancer has a conv with > 65536 output channels, which Apple GPUs reject.
    return "cpu"


def main():
    ap = argparse.ArgumentParser(description="Offline AI voice enhancement")
    ap.add_argument("input")
    ap.add_argument("output")
    ap.add_argument("--mode", choices=["full", "clean"], default="full")
    ap.add_argument("--steps", type=int, default=32, help="quality steps 8..128 (more = better, slower)")
    ap.add_argument("--strength", type=float, default=0.9, help="noise removal inside enhancement 0..1")
    ap.add_argument("--device", default="auto", help="auto, cpu, mps or cuda")
    a = ap.parse_args()
    if not 8 <= a.steps <= 128:
        sys.exit("--steps must be between 8 and 128")
    if not 0 <= a.strength <= 1:
        sys.exit("--strength must be between 0 and 1")

    stub_training_only_modules()
    src = os.path.join(os.path.dirname(os.path.abspath(__file__)), "resemble-enhance")  # cloned by setup-voice.command
    if not os.path.isdir(os.path.join(src, "resemble_enhance")):
        sys.exit("✗ tools/voice-ai/resemble-enhance is missing. Double-click setup-voice.command again.")
    sys.path.insert(0, src)
    import numpy as np
    import soundfile as sf
    import torch
    from resemble_enhance.enhancer.inference import denoise, enhance

    wav, sr = sf.read(a.input, dtype="float32", always_2d=True)
    dwav = torch.from_numpy(np.ascontiguousarray(wav.mean(axis=1)))
    seconds = len(dwav) / sr

    def run(device):
        if a.mode == "clean":
            return denoise(dwav=dwav, sr=sr, device=device)
        return enhance(dwav=dwav, sr=sr, device=device, nfe=a.steps, solver="midpoint", lambd=a.strength, tau=0.5)

    device = pick_device(a.device)
    print(f"  AI {a.mode} on {device}, {seconds:.0f} s of audio (first run downloads the model once)...", flush=True)
    t0 = time.time()
    try:
        hwav, out_sr = run(device)
    except Exception as e:  # Apple GPU path can fail on some torch builds: retry on CPU
        if device == "cpu" or isinstance(e, ImportError):  # a missing package fails on CPU too: show it
            raise
        print(f"  {device} failed ({type(e).__name__}: {str(e)[:120]}), retrying on cpu...", flush=True)
        hwav, out_sr = run("cpu")
    out = hwav.detach().cpu().numpy().astype("float32")
    peak = float(np.abs(out).max()) if out.size else 0.0
    if peak > 0.99:
        out *= 0.99 / peak
    sf.write(a.output, out, out_sr, subtype="PCM_24")
    print(f"  AI done in {time.time() - t0:.0f} s", flush=True)


if __name__ == "__main__":
    main()
