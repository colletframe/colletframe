---
id: voice.settings
title: Set the pace and the expression of the voice
description: Use after voice.pronunciation, or when the person wants the voice calmer, livelier, slower or faster. Tunes the draft voice profile's settings by ear on the test lines and writes the voice's conventions.
tier: balanced
---

# Set the pace and the expression of the voice

The settings live in `<profile>/profile.json`:

| Setting | What it does | Default | Range |
|---|---|---|---|
| `exaggeration` | how expressive the voice is; lower is calmer | 0.5 | 0–2 |
| `cfgWeight` | how closely it keeps the reference's pace; lower is slower and more deliberate | 0.5 | 0–1 |
| `temperature` | how much each take varies; lower is steadier | 0.8 | 0.05–2 |
| `takes` | takes per line; the clearest one with a falling end wins | 3 | 1–5 |

## Steps

1. **Start from the defaults,** voice the test lines (`voice-test`) and offer to play them. Ask what to change, in the person's words: too expressive, too flat, too fast.
2. **Change one setting at a time,** in small steps (0.1 to 0.2), and voice the test lines again after each change. Calmer means lower `exaggeration` and `temperature`; slower means lower `cfgWeight`. Stop when the person says it sounds right.
3. **Write the conventions** of this voice in `<profile>/voice.md`: how it should sound, which settings were tried and what the person said about them, and how lines should be written for it (sentence length, pauses, words to avoid). The script skills read it when they write lines for this voice.
4. **Check:** `node .colletframe/vendor/video-engine.mjs voice-check voice.settings`. Then go on with `voice.approve`.
