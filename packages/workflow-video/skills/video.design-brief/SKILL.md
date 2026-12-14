---
id: video.design-brief
title: Brief the designer for a video
description: Use when a video task's plan has been reviewed and, before recording, each scene's design needs must be checked against the design kit and what is missing briefed to the designer. Writes design/brief.md from its template, sends it through the designer role and records the answer per work item and the kit version.
tier: balanced
---

# Brief the designer for a video

Recording already uses the kit — the terminal theme, the prompt, fonts, frame size — so the brief comes before recording. The design target (kind `brand`) is the designer's: you only read it, never write there. The designer writes the answer there, in `videos/<task-id>/`.

## Steps

1. **Read the kit.** `kit/VERSION`, `BRAND.md` and `kit/` of the design target. Record the version in the brief.
2. **Check each scene** of the storyboard in `plan/scope.md`: which kit parts it uses, and what is missing.
3. **Write** `design/brief.md` from the template. The work list holds only what the designer has to make. If the kit covers every scene, write `None: the kit covers every scene.` under the work list: nobody is asked, and the brief stays as the record of what the video is built from.
4. **The human approves the brief.** Then send it to the designer: {{role designer}}
5. **Record the answer** per work item: **done** (where in the kit), **proposed otherwise** (how), or **not possible** (why). Check that the parts the designer named exist. If the kit version went up, record the new one.
6. **Check:** `node .colletframe/vendor/video-check.mjs tasks/active/<id> video.design-brief`. Recording does not start until every item is answered.

If the script later needs something new, add an `## Addendum <n>` with its own work list and answer it the same way.

## Template: `design/brief.md`

```markdown
# Design brief: <video title>

Video: <task id>
Viewer: <who watches>
Length: <target length>
Format: <16:9 | 9:16>
Kit version: <kit/VERSION of the design target>
Needed by: <YYYY-MM-DD>

## Scenes
| Scene | Time | Line | What the viewer must see | Footage | Kit parts used | Missing |
|---|---|---|---|---|---|---|
| S1 | 0:00–0:12 | <line> | <what> | T1 | <kit parts> | <what is missing, or —> |

## Work list
| # | What | Scenes | Limits | Done when | Answer |
|---|---|---|---|---|---|
| 1 | <what to make> | S1 | <size, length, brand rules> | <done criterion> | <done: where in the kit, proposed otherwise: how, not possible: why — with who answered> |
```
