---
id: video.smoke
title: Smoke-check the video tools
description: Use at the end of a video workspace's onboarding (onboarding runs it), or when a video build fails and the tools are in doubt. Voices one test line and renders a short test scene with the engine; when something fails, names what.
tier: fast
---

# Smoke-check the video tools

## Steps

1. **Run** `node .colletframe/vendor/video-engine.mjs smoke out/smoke/`. It voices one test line with the voice in `colletframe.voice.json` checks with speech recognition that it says exactly that line, and renders a short test scene in the engine container. It writes `out/smoke/voice_polished.wav` and `out/smoke/render.mp4`; `out/` is personal and never committed: if `.gitignore` does not list it, add it.
2. **If it passes**, tell the person, and offer to play the test line: they hear the voice the videos will use.
3. **If it fails**, it names what failed and why — a missing tool, a container that does not start, a model that is not downloaded. Fix it with the `video.tools` skill, then run the smoke check again.
