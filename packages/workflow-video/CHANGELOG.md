# @colletframe/workflow-video

## 0.1.0-beta.8

### Patch Changes

- 87359e3: Updating ColletFrame is enough to get engine and voice fixes: the Docker images do not have to be built again. The images hold a copy of the scripts from the day they were built, and that copy went on running after an update. Every run now uses the installed scripts. This also brings the voice fix of 0.1.0-beta.7 (a take that runs on past its line) to anyone who updated without building the voice image again.
- 0450988: `render` no longer reports success for an empty or cut video. It took a render as finished once the mp4 had not grown for 5 seconds, so a heavy scene could end as a file with no video. It now waits until the exporter has closed the file, however long a frame takes, and then checks the video: it must be readable, and its length must match the project's. An error in a scene, or an import that cannot be resolved, stops the render at once and is shown.
- 87359e3: `speak` says which voice it uses: the default voice or the profile. When there is no `colletframe.voice.json` in the current folder, it warns, names the folder and goes on with the default voice.
- @colletframe/core@0.1.0-beta.8
  - @colletframe/skills@0.1.0-beta.8

## 0.1.0-beta.7

### Patch Changes

- a16fb35: The voice no longer keeps a take that runs on past its line. The model sometimes adds a sound after a short pause at the end of a line, and the recogniser that chooses between takes could miss it. Now any sound more than 0.3 s after the line's last recognised word counts as an extra word, so a take without such a tail wins. If every take has one, the chosen take is cut just after the line. `speak` says so: `the chosen take ran on past the line: cut the tail at <s> s`.
- @colletframe/core@0.1.0-beta.7
  - @colletframe/skills@0.1.0-beta.7

## 0.1.0-beta.6

### Minor Changes

- 5bd03e6: The design brief and the render review. `video.design-brief` writes `design/brief.md` from a fixed template and the person approves it before anything is made. Each missing scene need gets a work item with its own context package. A subagent (`video.design-brief.make`, tier `balanced`) makes an item only from the existing kit, and its draft goes to `design/drafts/<item>/` in the task folder; an item that needs a new brand element goes to the designer. The designer approves each item (approved, fix, or I'll make it myself) and places it in the design target; the person does this when there is no separate designer. No video stage writes the design target. An addendum covers what the takes or the script need later, and `video.implement` refuses to start while any scene is not covered. `video.review-fix` asks the designer for a render review from a template, and every note gets a reply. `task.navigate` now handles stages that run before a task exists: an approved request with no task is ready for `task.new`.
- 49862c7: `video.director` keeps the content plan, `wiki/content-plan.md`, with the person: the brief (audience, goals, platform, tone, series, what must not be shown), the list of planned videos and a request per video, which `task.new` turns into requirements. Its first run is an onboarding step of the video workflow; each new video starts with it. Every run marks the videos whose tasks are archived as done and those in progress, and nothing in the plan changes without the person's yes. `video-check.mjs . video.director` checks the plan.
- 16c416f: The video engine, shipped as vendor files: `node .colletframe/vendor/video-engine.mjs <tool>`. The tools:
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
- 6f164fb: The video onboarding steps run in this order:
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
- b867c61: A workflow package can ship more than one workflow. In `workflow.json`:
  - `brings` lists the workflows installed together with this one;
  - `partOf` marks a workflow that comes with another and is never installed on its own.
  
  `workflow add` refuses such a workflow and names the one to install. `workflow list` shows it as "comes with".
  
  `@colletframe/workflow-video` now brings the `voice` workflow. It runs once per voice:
  - `voice.source` records with a guide, or takes given recordings the person has the right to use. It refuses a bad reference with the reason (sample rate, length, clipping, level, noise).
  - `voice.clean`.
  - `voice.clone` measures how similar the test lines sound to the reference.
  - `voice.pronunciation` keeps a dictionary of respellings and stresses.
  - `voice.settings` sets pace and expression and writes the voice's conventions in `voice.md`.
  - `voice.approve` is the approval by ear.
  
  The profile lives in a personal folder named in `colletframe.voice.json`, never in the workspace or git. Videos use only an approved profile. New engine tools: `voice-inspect`, `voice-test`, `voice-check`, and `speak --draft`.
- 31cd0c3: A new workflow package, `video` (`@colletframe/workflow-video`): one task is one video, from the request to a reviewed upload package. task.new → video.plan → video.plan-review → video.design-brief → video.record → video.script → video.fact-check → video.implement → video.review-fix ↻ → video.docs → task.done. It does not build on `feature`. Every stage's artifact is written from the template in its skill and checked with `node .colletframe/vendor/video-check.mjs <task folder> <stage>`. The package declares the roles `designer` and `product-expert` and its own onboarding steps. Only the person signs the facts and accepts the video: the checks refuse a sign-off by an agent. The design target is only read. A Short is the same workflow in 9:16, and a stage with nothing new to do says so. Install it with `init --workflow video` or `workflow add video`; it works with Claude Code, Cursor and GitHub Copilot. Workflow packages may now declare `roles` in `workflow.json`.

### Patch Changes

- c88bf4d: Fixes found by the release check of ColletFrame Video:
  - In a workspace without git, `init`, `update`, `workflow` and `agent` no longer offer to commit.
  - `mux` pads the sound with silence, so the video keeps its length and the timeline's tail after the last line is not cut.
  - `tools` checks the ffmpeg version. The mix needs ffmpeg 4.4 or later; an older one is named with what to do.
  - An ffmpeg failure shows its error lines.
- Updated dependencies [5bd03e6]
- Updated dependencies [f0de5b9]
- Updated dependencies [8a972fe]
- Updated dependencies [5773de9]
- Updated dependencies [e6ea2f9]
- Updated dependencies [893dd06]
- Updated dependencies [b867c61]
- Updated dependencies [31cd0c3]
  - @colletframe/core@0.1.0-beta.6
  - @colletframe/skills@0.1.0-beta.6
