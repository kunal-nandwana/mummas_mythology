# अरुणासुर और भ्रामरी देवी — Short Form Animation

**Story:** Demon Arunasura tricks Brahma into granting a boon — no two- or four-legged creature can kill him. He conquers Svarga (heaven). The defeated Devas seek Devi Durga. She discovers his fatal blind spot: bees have *six* legs. Transforming into Bhramari Devi, she releases millions of bees and destroys him.

**Duration:** ~56 seconds · **Format:** 1920×1080 · **Style:** Storybook (mythological palette variant)

---

## Files

| File | Purpose |
|------|---------|
| `src/story.js` | All 3-D scenes, characters, shot list, 2-D overlays (bee swarm particles, title cards) |
| `src/beats.json` | Shot timing, cue timestamps |
| `audio/audio.py` | Full score + SFX synthesiser |
| `my-script.md` | Hindi voiceover script with timestamps |

---

## Characters

| Name | Description |
|------|-------------|
| **ब्रह्मा** (Brahma) | Creator god — saffron & gold, seated on lotus throne |
| **अरुणासुर** (Arunasura) | Powerful demon — dark crimson, menacing but noble warrior |
| **देव / इंद्र** (Deva) | Divine warrior — white & gold, kingly bearing |
| **दुर्गा** (Durga) | Goddess — crimson & violet, radiant gold aura |
| **भ्रामरी देवी** (Bhramari Devi) | Bhramari form — dark as a bee, golden crown, arms raised in power |

---

## Scenes

1. **Brahma's Realm** (0–13 s) — Twilight lotus realm, pillars, golden light. Arunasura bows and receives the boon.
2. **Svarga / Heaven** (14–27 s) — Grand divine architecture. Arunasura marches in; Devas flee.
3. **Devi's Shrine** (28–41 s) — Lush forest shrine. Devas bow to Durga. She finds the weakness and transforms.
4. **Battlefield** (42–56 s) — Dark battlefield. Bhramari descends, bees swarm; Arunasura falls. Victory.

---

## Music Design

**A) Main BG Score** — slow devotional north-Indian classical:
- Tanpura drone (Sa + Pa), tabla, bansuri melody (pentatonic), sarangi pad
- Opens in D minor → warms to F major for Devi sections → G major resolution at end

**B) Scene-Change Stings** (different from main score):
- A struck bronze temple bell (high, clear sustain) + a single low tanpura thump
- Played at every cut/transition — audibly distinct from the flowing score

---

## Build

```bash
# From the repo root:
node tools/build.js arunasura-bhramari-short-form

# Or from this folder (after npm install in parent):
node build.mjs
```

For audio synthesis (requires numpy + scipy):
```bash
python3 audio/audio.py build/audio.wav
```

---

## AI Image Prompts (for background references / style guides)

### Shot 1-3: Brahma's Realm
> Ancient Hindu temple hall at twilight. Deep purple-to-orange gradient sky visible through tall stone columns. Golden light radiates from above. A large carved lotus in the foreground, petals of pink and cream. Temple spires in deep warm shadow in the far distance. Rich, painterly, storybook illustration style with toon shading. Color palette: deep violet #1a0d2e, temple gold #f6d090, warm stone #c0a870.

### Shot 4-6: Svarga / Heaven
> Grand celestial palace at sunset. Golden stone steps lead to towering pillars with glowing orbs at the top. Temple spires with gilded amalaka discs line the horizon. Sky is crimson and amber. Divine light from above. Storybook illustration style, cel-shaded, rich warm palette.

### Shot 7-9: Devi's Shrine
> Ancient stone shrine deep in a lush forest at night. A circular stone altar with five small brass oil lamps glowing. Dense forest of deep blue-green trees behind. Sky of deep midnight blue with stars. The altar glows with golden divine light from within. Sacred, serene. Storybook illustration, toon shading.

### Shot 10-13: Battlefield
> A dark, foreboding battlefield at dawn. Jagged rocks scattered on dark earth. Distant dark hills. Sky is deep crimson fading to black. A massive swarm of golden-yellow bees fills the upper third of the frame, their wings catching the red light. Storybook illustration, slightly more dramatic lighting than other shots.
