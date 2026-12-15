---
id: video.record
title: Record the takes of a video
description: Use when a video task's design brief is answered and the planned takes have to be recorded for real in the recording container, with the kit. Writes record/takes.md from its template and puts the footage in the studio target.
tier: balanced
---

# Record the takes of a video

Takes are real: the commands really run, the agent really works, inside the recording container of the studio target (kind `video`). The footage goes to the studio target, by the task id. The design target (kind `brand`) is only read: the terminal theme, the prompt, fonts and the frame size come from its kit.

## Steps

1. **Set up the environment** in the container as `## Recording environment` of `plan/scope.md` says, with the studio's setup scripts. Nothing secret enters the container's screen: check the environment before each take.
2. **Record each take** of `## Takes` with its method, in the engine container, with the kit of the version recorded in `design/brief.md`: `node .colletframe/vendor/video-engine.mjs record <studio> tape <file.tape>` (VHS), `record <studio> agent <script.sh>` (a live agent in tmux, recorded with asciinema and rendered with agg) or `record <studio> browser <script.mjs>` (Chromium driven by playwright-core, for web products). The tape, script or page script lives in the studio target.
3. **Look at each take** before going on: it shows what the scenes need, nothing secret is visible, the frame size is right. Record it again or drop it with a reason.
4. **Write** `record/takes.md` from the template. A Short cut with no new footage writes only the title and `Nothing new: <why, e.g. cut from the footage of <task id>>`.
5. **Check:** `node .colletframe/vendor/video-check.mjs tasks/active/<id> video.record`.

## Template: `record/takes.md`

```markdown
# Takes: <video title>

Kit version: <the version the takes were recorded with>
Environment: <studio script and container image used>

## Takes
| Take | Scenes | Status | File or reason |
|---|---|---|---|
| T1 | S1, S2 | recorded | <path in the studio target> |
| T2 | S5 | dropped | <why, and what the scene uses instead> |
```
