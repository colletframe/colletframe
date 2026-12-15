---
id: video.implement
title: Build a video
description: Use when a video task's facts are signed and the video has to be built — voice, timeline, scene code, render, mix, subtitles, thumbnail and frame sheet — by plan steps in the studio target, until the release files pass the engine checks. Writes implement/build.md from its template.
tier: balanced
---

# Build a video

The video is built in the studio target (kind `video`), by plan steps, each done by a separate agent. The design target (kind `brand`) is only read: every scene uses kit parts of the version in `design/brief.md`, and no visual is invented outside the kit. If a scene is not covered by the kit, stop and add an addendum to the brief (`video.design-brief`).

## Steps

1. **Check the inputs:** `fact-check.md` is signed, and `node .colletframe/vendor/video-check.mjs tasks/active/<id> video.design-brief` passes: every scene's need is covered by an approved item placed in the design target. **Do not start while it fails**: the check of this stage reports it too. Add an addendum to the brief instead.
2. **List the steps** in `implement/build.md` from the template: voice, timeline, scene code, render, mix, subtitles, thumbnail, frame sheet. A Short cut reuses the source video's voice and footage and says so in its steps.

   The deterministic work is done by the engine, `node .colletframe/vendor/video-engine.mjs <tool>` (run it without a tool for the list); never write a one-off script for it:

   | Step | Engine tool |
   |---|---|
   | voice | `vo-check script.md` before voicing; the voice workflow's profile voices the lines; `polish` cleans the voice |
   | timeline | `timeline <timeline.json> <voice.wav> out/<task-id>/`: one spec per video in the studio target — the rows (one per voice line), floors for takes and cards, and the scenes; it writes `times.json` for the scene code and `voice_offsets.json` |
   | scene code | the scene project in the studio target (Motion Canvas), reading `times.json`; animated parts come from the studio's motion library, built from the kit |
   | render | `render <scene project> [--project <name>]`: in the engine container, no person needed |
   | mix | `mux <video> <voice.wav> <voice_offsets.json> <out.mp4> [--music <file>]`: voice at its offsets, music ducked, −16 LUFS |
   | subtitles | `srt script.md <voice_offsets.json> <out.srt>`; for a Short, `captions` burns them in |
   | thumbnail, frame sheet | `thumb`, `frame-sheet` |
3. **Do each step.** {{agent video-implement.step}} Give the agent the step, the task's artifacts it needs and the studio target's path. Its output goes to the studio target and to `out/<task-id>/`, which is personal and never committed. Mark the step `done` when its output exists and you checked it.
4. **Run the engine checks** on the release files: `asr <voice.wav> out/<task-id>/heard.txt`, then `check out/<task-id>/ script.md --video <final.mp4> --srt <each .srt> --transcript out/<task-id>/heard.txt` — loudness, the voice against the script through speech recognition, subtitle timing. Record the result in `Engine checks:`. Fix and run them again until they pass.
5. **Show the person** the render and the frame sheet; their and the designer's notes are the next stage (`video.review-fix`).
6. **Check:** `node .colletframe/vendor/video-check.mjs tasks/active/<id> video.implement`.

## Template: `implement/build.md`

```markdown
# Build: <video title>

Kit version: <the version every scene was built from>
Output: out/<task id>/

## Steps
| Step | What | Status |
|---|---|---|
| voice | <the voice of every line> | <pending or done> |
| timeline | <scene offsets fitted to the voice> | <pending or done> |

Engine checks: <passed on YYYY-MM-DD, or what failed>
```
