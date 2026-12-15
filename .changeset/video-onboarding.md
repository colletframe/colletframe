---
'@colletframe/workflow-video': minor
---

The video onboarding steps run in this order:
1. targets
2. product knowledge
3. task naming
4. `video.tools`
5. `video.voice-choice`
6. roles
7. agent models
8. the content plan
9. `video.smoke`

- `video.tools` installs each missing tool only after the person's yes and checks it after. It shows each model's size from Hugging Face before downloading it.
- `video.voice-choice` chooses the default voice, the person's own, or given recordings, and records the choice in `colletframe.voice.json`.
- `video.smoke` voices one test line and renders a short test scene, and names what failed.

The engine gains the voice container, built from `video-voice.Dockerfile` (chatterbox-tts 0.1.7 pinned, faster-whisper; the GPU when there is one, otherwise the CPU). It also gains the tools `tools`, `models`, `voice-image`, `speak` and `smoke`. `polish` now runs the voice's own clean-up in that container.
