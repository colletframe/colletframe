---
id: video.script
title: Write the script of a video
description: Use when a video task's takes are recorded and the final lines have to be fitted to the footage, with a source for every fact and the stresses marked. Writes script.md from its template and checks it.
tier: deep
---

# Write the script of a video

The draft lines of the plan become the final lines, fitted to the real footage: each line is said while its scene is on screen. Follow `conventions/video/` for writing, stresses and pace, and the conventions of the voice: `voice.md` in the profile folder that `colletframe.voice.json` names, when it is not `default`. Before voicing, `node .colletframe/vendor/video-engine.mjs vo-check script.md` must pass.

## Steps

1. **Time the footage** of each scene from `record/takes.md`, and fit the line to it.
2. **Mark facts.** A line that states something about the product — a command, a number, a behaviour, a name — is a fact (`yes`). Give its source: a page of the source of truth, a file in a repository, or the take that shows it. A line without a source is rewritten or dropped.
3. **Mark stresses** in the line where the voice may get them wrong, as the conventions say.
4. **Write** `script.md` from the template and **check** it: `node .colletframe/vendor/video-check.mjs tasks/active/<id> video.script`. The facts are checked next (`video.fact-check`).

## Template: `script.md`

```markdown
# Script: <video title>

## Lines
| Scene | Time | Line | Fact | Source |
|---|---|---|---|---|
| S1 | 0:00–0:12 | <final line, stresses marked> | <yes or no> | <page, file or take; — when not a fact> |
```
