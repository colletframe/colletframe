---
id: voice.clean
title: Clean the voice reference
description: Use after voice.source, when the draft voice profile has a source recording that passed its check. Cleans it into the reference the voice is cloned from, and checks it.
tier: fast
---

# Clean the voice reference

## Steps

1. **Clean:** `node .colletframe/vendor/video-engine.mjs polish <profile>/source.wav <profile>/reference.wav`. The draft profile is the `"draft"` folder of `colletframe.voice.json`. The command runs the same clean-up that the voice runs on every line: denoising, an equaliser, and speech brought to an even level.
2. **Listen together.** Offer to play `source.wav` and `reference.wav` one after the other. If the cleaned one sounds worse, for example muffled or with watery artefacts, copy `source.wav` to `reference.wav` unchanged and say why in `profile.json` under `"clean": "<reason>"`.
3. **Check:** `node .colletframe/vendor/video-engine.mjs voice-check voice.clean`. A reference that fails goes back to `voice.source` for a new recording. Then go on with `voice.clone`.
