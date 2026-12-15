# @colletframe/workflow-video

ColletFrame workflow package for making videos. One task is one video, from the request to a reviewed upload package:

```
video.director → task.new → video.plan → video.plan-review → video.design-brief → video.record → video.script
         → video.fact-check → video.implement → video.review-fix ↻ → video.docs → task.done
```

- `video.director` keeps `wiki/content-plan.md` with the person — the brief, the planned videos and a request per video — and writes each video's request, the source `task.new` turns into requirements. Nothing in the plan changes without the person's yes.
- Two targets: the **studio** (kind `video`), where the recording container, scenes, takes and timelines live and the agent writes; and the **design** target (kind `brand`), the designer's kit, which video tasks only read.
- Two roles, reached through the adapter chosen in onboarding (`person`, `subagent` or a neighbour `session`): the **designer** answers the design brief and reviews the render; the **product expert** answers questions about facts. An agent answers; it never approves.
- **Only the person signs the facts and accepts the video.** The agent publishes nothing: the person uploads from the package in `docs/upload.md` and `release/`.
- Every stage's artifact is written from its template and checked with `node .colletframe/vendor/video-check.mjs <task folder> <stage>`.
- The deterministic work is done by the engine, `node .colletframe/vendor/video-engine.mjs <tool>`: voice checks, one generic timeline, mix at −16 LUFS, subtitles, frame sheet, thumbnail, and render and recording in Docker. The voice is made with chatterbox (`ResembleAI/chatterbox`, MIT; every line carries a watermark that marks it as synthetic) in its own container.
- **The `voice` workflow comes with it**, run once per voice: `voice.source` → `voice.clean` → `voice.clone` → `voice.pronunciation` → `voice.settings` → `voice.approve`. It makes a voice profile in a personal folder, never in the workspace or git. A bad reference, for example a 16 kHz Bluetooth recording, is refused at the source with the reason. Videos use only a profile the person approved by ear; without one they use the neutral default voice. It is not installed on its own.
- Onboarding installs nothing without the person's yes. It shows every model's size before downloading it (about 4.8 GB in all), lets the person choose the voice, and ends with a smoke check: a test voice line and a short test render.
- A Short is the same workflow in the 9:16 format; a stage with nothing new to do says so and is done.

Install with `npx @colletframe/cli init --workflow video` (video only) or `npx @colletframe/cli workflow add video` next to `feature`. It works with Claude Code, Cursor and GitHub Copilot.

Part of [ColletFrame](https://github.com/colletframe/colletframe). Website and docs: [colletframe.web.app](https://colletframe.web.app), guides: [colletframe.web.app/guides](https://colletframe.web.app/guides). Licensed under Apache-2.0.
