# Score + SFX for अरुणासुर और भ्रामरी देवी (~56 s).
# MUSICAL CONCEPT:
#   Two kinds of music — different from each other by design:
#
#   A) MAIN BG SCORE:
#      Slow, devotional north-Indian classical flavour.
#      Tanpura drone (Sa + Pa), tabla pattern at ~60 bpm, bansuri lead melody (pentatonic),
#      sarangi-style pad. Opens in a tense D minor → warms into F major for Devi sections →
#      bright G major resolution at the end.
#
#   B) SCENE-CHANGE STINGS (different from the main score):
#      A struck bronze temple bell (high, clear sustain) + a one-shot low tanpura thump.
#      Played at every cut / dip transition. Distinctly shorter and brighter than the main score.
#
# usage: python3 audio/audio.py build/audio.wav

import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audiolib import *

B  = beats(); cue = B['cues']; D = B['duration']
mx = Mix(D)

SR_local = 44100

# ─────────────────────────────────────────────────────────────────────────────
#  HELPERS
# ─────────────────────────────────────────────────────────────────────────────
def tanpura_drone(d, root=55, g=1.0):
    """Four-string tanpura drone: Sa Pa Sa SA (root, fifth, root, octave)."""
    freqs = [mf(root - 24), mf(root - 12), mf(root - 12 + 7), mf(root)]
    t_ = tt(d); out = np.zeros_like(t_)
    for i, f in enumerate(freqs):
        # pluck each string with a slight stagger and slow decay
        stagger = i * 0.22
        t_s = np.maximum(0, t_ - stagger)
        s = np.sin(2 * np.pi * f * t_s) * np.exp(-t_s * 0.35)
        for k in range(2, 7):
            if f * k < 9000:
                s += (0.5 / k) * np.sin(2 * np.pi * f * k * t_s) * np.exp(-t_s * (0.35 + k * 0.3))
        out += lp(s, 1800) * g * 0.25
    return out

def bansuri(f, d, vib_rate=5.0, vib_depth=0.009):
    """Bansuri flute: breathy, with vibrato."""
    t_ = tt(d)
    vib = 1 + vib_depth * np.sin(2 * np.pi * vib_rate * t_) * np.minimum(1, t_ / 0.3)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR_local
    tone = (np.sin(ph) + 0.28 * np.sin(2 * ph) + 0.1 * np.sin(3 * ph) +
            0.04 * bp(noise(d), f * 0.9, f * 1.3))
    env = adsr(len(t_), 0.08, 0.15, 0.82, min(0.4, d * 0.4))
    return lp(tone, 3200) * env * 0.32

def sarangi_pad(notes, d, att=1.2, rel=1.6, cut=2000):
    """Warm bowed sarangi-like pad."""
    t_ = tt(d); s = np.zeros_like(t_)
    for m in notes:
        f = mf(m)
        for k in range(1, 6):
            if f * k < cut * 2: break
            det = rng.uniform(-0.003, 0.003)
            s += np.sin(2 * np.pi * f * (1 + det) * k * t_) / k
    s = lp(s, cut) * adsr(len(t_), att, 0.1, 1.0, rel)
    return s / (len(notes) * 4 + 1) * 0.5

def tabla_hit(pitch=120, g=1.0, kind='na'):
    """Single tabla stroke."""
    d = 0.35; t_ = tt(d)
    if kind == 'dha':  # low bass skin
        f0 = pitch * (1 + 0.9 * np.exp(-t_ * 28)); ph = 2 * np.pi * np.cumsum(f0) / SR_local
        return (np.sin(ph) * np.exp(-t_ * 5.5) + 0.3 * lp(noise(d), 500) * np.exp(-t_ * 40)) * g * 0.7
    elif kind == 'ta':  # treble skin
        f1 = pitch * 2.6 * (1 + 0.4 * np.exp(-t_ * 60))
        return (np.sin(2 * np.pi * f1 * t_) * np.exp(-t_ * 22) + 0.4 * bp(noise(d), 1800, 6000) * np.exp(-t_ * 55)) * g * 0.4
    else:  # 'na' — mid
        f2 = pitch * 1.8 * (1 + 0.5 * np.exp(-t_ * 40))
        return (np.sin(2 * np.pi * f2 * t_) * np.exp(-t_ * 14) + 0.2 * bp(noise(d), 900, 4000) * np.exp(-t_ * 45)) * g * 0.5

def temple_bell_sting(g=1.0):
    """Scene-change sting: bright struck bell + low tanpura thump. ~1.0 s."""
    bell_sig  = bell(mf(81), 2.5)   # high D (clear temple bell tone)
    thump     = bass(mf(43), 0.9, dec=3.2)  # very low hit
    out       = np.zeros(int(SR_local * 2.8))
    for sig, offset in [(bell_sig, 0), (thump, 0)]:
        n = min(len(sig), len(out))
        out[:n] += sig[:n] * g
    return out * 0.6

# ─────────────────────────────────────────────────────────────────────────────
#  MAIN BG SCORE  — devotional, north-Indian classical
# ─────────────────────────────────────────────────────────────────────────────
bpm = 60
bar = 60 / bpm * 4
beat = 60 / bpm

# Tanpura drone — continuous
mx.bed(0, D, lambda d_: tanpura_drone(d_, root=50, g=0.9), 0.55, fi=1.5, fo=2.0)

# --- SECTION 1 (0–13 s): Tense / mysterious — D minor, sparse bansuri + tabla ---
Dm_prog = [(0 + i * bar * 2, bar * 2, 50, 'm7') for i in range(4)]  # Dm7 two-bar loops
mx.pads(Dm_prog, 0.22, cut=1200, lo=42, hi=65, att=1.8, rel=2.5)

# Bansuri melody: D pentatonic (D Eb G A C)
bansuri_melody_1 = [
    (0.5,  mf(62), 1.4),  # D4
    (2.0,  mf(65), 1.1),  # F4
    (3.2,  mf(67), 1.6),  # G4
    (5.0,  mf(69), 0.9),  # A4
    (6.2,  mf(72), 1.3),  # C5
    (7.8,  mf(67), 2.0),  # G4 (hold)
    (10.2, mf(65), 1.1),  # F4
    (11.6, mf(62), 1.6),  # D4
]
for t0, f, d in bansuri_melody_1:
    mx.music(t0, bansuri(f, d), 0.42)

# Tabla pattern section 1: "Na Dha Na Ta Na" at beat level
tabla_1_pattern = [
    # (time_offset, kind, pan)
    (0.0,   'dha', -0.1), (beat * 1, 'na',  0.2), (beat * 2, 'ta',  0.1),
    (beat * 3, 'na', -0.2), (beat * 3.5, 'dha', -0.1),
]
for rep in range(3):
    for dt, kind, pan in tabla_1_pattern:
        mx.sfx(rep * bar + dt, tabla_hit(pitch=140, g=0.7, kind=kind), 0.9, pan)

# --- SECTION 2 (14–27 s): Attack / danger — darker, faster tabla, minor swells ---
# Key shift to E-flat minor — more tension
Ebm_prog = [(14 + i * bar, bar, 51, 'm7') for i in range(4)]
mx.pads(Ebm_prog, 0.28, cut=1400, lo=43, hi=66, att=1.4, rel=2.0)

# Faster tabla: 8th-note pattern
for i in range(16):
    t0_ = 14 + i * (beat / 2)
    if t0_ >= 27: break
    kind = ['dha', 'na', 'ta', 'na', 'dha', 'na', 'na', 'ta'][i % 8]
    mx.sfx(t0_, tabla_hit(pitch=130, g=0.65 + (i % 2) * 0.15, kind=kind), 0.85, (i % 2) * 0.14 - 0.07)

# Bansuri: agitated, shorter phrases
bansuri_attack = [
    (14.5, mf(63), 0.5), (15.1, mf(66), 0.4), (15.6, mf(63), 0.7),
    (16.5, mf(68), 0.5), (17.0, mf(63), 0.9),
    (19.0, mf(60), 0.6), (19.8, mf(63), 0.5), (20.5, mf(60), 1.1),
]
for t0, f, d in bansuri_attack:
    mx.music(t0, bansuri(f, d, vib_depth=0.015), 0.35)

# Low rumble for the attack
mx.bed(14.0, 23.5, lambda d_: rumble(d_, g=0.6), 0.35, fi=0.8, fo=1.2)

# --- SECTION 3 (28–41 s): Devi — warm F major, divine shimmer, rising ---
F_prog = [
    (28 + i * bar, bar, 65, 'add9') for i in range(2)
] + [
    (28 + 2 * bar + i * bar, bar, 60, 'M7') for i in range(2)
]
mx.pads(F_prog, 0.30, cut=1700, lo=48, hi=72, att=1.6, rel=2.2)
mx.bassline(F_prog, 0.4, every=bar / 2, dec=4.0)

# Divine shimmer on Devi appearance
mx.music(cue['weakness-found'],     shimmer(3.0, 0.4, lo=84, hi=96, dens=10), 0.5)
mx.music(cue['bhramari-transform'], shimmer(2.5, 0.6, lo=81, hi=97, dens=14), 0.65)

# Bansuri: warm, pentatonic F
bansuri_devi = [
    (28.5, mf(65), 1.6),   # F4
    (30.5, mf(69), 1.2),   # A4
    (32.0, mf(72), 1.8),   # C5
    (34.0, mf(74), 1.0),   # D5
    (35.2, mf(72), 1.4),   # C5
    (37.0, mf(69), 1.8),   # A4
    (39.5, mf(65), 2.0),   # F4 (holds through transform)
]
for t0, f, d in bansuri_devi:
    mx.music(t0, bansuri(f, d, vib_rate=5.5, vib_depth=0.01), 0.44)

# Sarangi pad — Devi section warmth
mx.music(28.0, sarangi_pad(chord(65, 'add9', 48, 72), 14, att=2.0, rel=2.5), 0.28)

# --- SECTION 4 (42–56 s): Bee swarm + victory — builds to G major resolution ---
G_prog = [
    (42 + i * bar * 0.75, bar * 0.75, 67, 'M') for i in range(3)
] + [
    (42 + 3 * bar * 0.75 + i * bar, bar, 67, 'add9') for i in range(2)
]
mx.pads(G_prog, 0.32, cut=1800, lo=50, hi=74, att=1.2, rel=2.0)
mx.bassline(G_prog, 0.42, every=bar * 0.75 / 2, dec=3.5)

# Fast tabla for bee chaos
for i in range(28):
    t0_ = 42 + i * (beat * 0.4)
    if t0_ >= 53: break
    kind = ['dha', 'ta', 'na', 'ta'][i % 4]
    vol  = 0.55 + (i % 3) * 0.1
    mx.sfx(t0_, tabla_hit(pitch=150, g=vol, kind=kind), 0.8, (i % 2) * 0.18 - 0.09)

# Victory bells
mx.music(cue['victory-flash'],        bell(mf(76), 3.0), 0.55, -0.1)
mx.music(cue['victory-flash'] + 0.1,  bell(mf(79), 3.0), 0.42,  0.1)
mx.music(cue['victory-flash'] + 0.22, bell(mf(83), 3.0), 0.32,  0.0)

# Final bansuri cadence
bansuri_end = [
    (53.0, mf(67), 1.0), (54.2, mf(71), 0.9), (55.2, mf(74), 1.4),
]
for t0, f, d in bansuri_end:
    mx.music(t0, bansuri(f, d, vib_rate=4.5), 0.46)

# ─────────────────────────────────────────────────────────────────────────────
#  SCENE-CHANGE STINGS  (B music — temple bell stings at cuts)
#  Shot cut-points (from beats.json at values): 5, 9, 14, 18, 23, 28, 32, 38, 42, 46, 50, 53
# ─────────────────────────────────────────────────────────────────────────────
scene_cuts = [5.0, 9.0, 14.0, 18.0, 23.0, 28.0, 32.0, 38.0, 42.0, 46.0, 50.0, 53.0]
for sc_t in scene_cuts:
    if sc_t < D - 1:
        mx.sfx(sc_t, temple_bell_sting(g=0.55), 1.0, 0.0, wet=0.4)

# ─────────────────────────────────────────────────────────────────────────────
#  AMBIENT BED
# ─────────────────────────────────────────────────────────────────────────────
# Forest/breeze for Devi shrine section
mx.bed(27.0, 42.0, lambda d_: wind(d_), 0.22, fi=1.5, fo=1.5)
# Night/dark ambience for Brahma/Arunasura sections
mx.bed(0, 14.0, lambda d_: night(d_), 0.3, fi=0.8, fo=1.0)
mx.bed(14.0, 27.0, lambda d_: night(d_), 0.2, fi=0.5, fo=0.8)

# ─────────────────────────────────────────────────────────────────────────────
#  SOUND EFFECTS
# ─────────────────────────────────────────────────────────────────────────────
# Boon flash burst
mx.sfx(cue['boon-flash'], powerup(1.2, g=0.6), 0.8, 0.0)
mx.sfx(cue['boon-flash'] + 0.3, shimmer(1.5, g=0.5, lo=80, hi=95, dens=8), 0.6)

# Attack whoosh
mx.sfx(cue['attack-start'], whoosh(0.6, up=False, g=0.7), 1.0, -0.2)
mx.sfx(cue['attack-start'] + 0.4, rumble(1.2, g=0.5), 0.6, 0.1)

# Devas scatter — multiple step sounds
for i in range(4):
    mx.sfx(cue['devas-scatter'] + i * 0.18, step('stone', g=0.4), 0.8, (i % 2 - 0.5) * 0.4)

# Bhramari transform flash
mx.sfx(cue['bhramari-transform'], powerup(0.9, g=0.75), 0.9, 0.0)
mx.sfx(cue['bhramari-transform'] + 0.5, shimmer(1.0, g=0.6, lo=84, hi=100, dens=12), 0.7)

# Bee swarm — rising buzzing noise (sweep)
mx.sfx(cue['bees-swarm'], sweep_noise(4.0, 180, 3600, g=0.55, q=0.4), 0.9, 0.0)
mx.sfx(cue['bees-swarm'] + 0.4, sweep_noise(3.5, 220, 4200, g=0.42, q=0.5), 0.8, 0.1)

# Arunasura defeat thud
mx.sfx(cue['six-legs-title'] - 0.5, thud(g=0.8, f=52, d=1.0), 1.0, -0.1)

# Victory shimmer
mx.sfx(cue['victory-flash'] + 0.2, shimmer(2.0, g=0.5, lo=84, hi=100, dens=16), 0.7)

mx.write(sys.argv[1] if len(sys.argv) > 1 else 'build/audio.wav', fade_out=1.2)
