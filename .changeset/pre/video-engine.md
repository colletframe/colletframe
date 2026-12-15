---
'@colletframe/workflow-video': minor
---

The video engine, shipped as vendor files: `node .colletframe/vendor/video-engine.mjs <tool>`. The tools:
- `vo-check`: text checks before voicing.
- `polish`: voice clean-up.
- `timeline`: one generic timeline that turns the voice line cuts into a scene clock and voice offsets from a per-video spec, replacing the per-video timeline scripts.
- `mux`: the voice at its offsets, with the music ducked and the level set to −16 LUFS.
- `srt` and `captions`: subtitles, and burned-in captions for Shorts.
- `frame-sheet` and `thumb`.
- `render`: renders a Motion Canvas scene project end to end in the engine container, with no person needed.
- `record`: VHS tapes, live agent takes in tmux and asciinema, and browser takes with Playwright, all in the container.
- `asr`: faster-whisper in the container.
- `check`: the engine checks of loudness, the voice against the script, and subtitle timing. It fails with one clear line per problem.

The container is built from `video-engine.Dockerfile` with `video-engine.mjs image`. It needs Node.js, plus ffmpeg and Docker for the media tools.
