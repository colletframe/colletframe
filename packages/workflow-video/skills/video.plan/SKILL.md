---
id: video.plan
title: Plan a video
description: Use when a video task's requirements are confirmed and it needs its plan — the recording environment in the container, the takes, the storyboard with a scene per line, draft lines and the design needs of each scene. Writes plan/scope.md from its template and checks it.
tier: deep
---

# Plan a video

One task is one video. The plan says what the video shows, scene by scene, and where each scene comes from: real footage recorded in the container, or a part the design kit has or the designer makes. Read first:

- `requirements/requirements.feature` and the video request it was made from;
- `conventions/video/` and the rules in `collet.kb/rules/`;
- the product's documentation through the source of truth (`colletframe.knowledge.json`);
- the design target (kind `brand`): `BRAND.md` and `kit/`, to know what exists. The design target is the designer's: you only read it, never write there;
- the studio target (kind `video`): the recording container, its setup scripts and the motion library.

## Steps

1. **Format.** Take it from the request: `16:9` for a full video, `9:16` for a Short (up to 60 s, burned-in captions, safe zones). A Short cut from an existing video names that video's task as its `Source:`; pick the moment in the source's script and say how it is re-framed.
2. **Recording environment.** What the container must hold for the takes: repositories cloned inside it, accounts, data, versions. There is no demo target: everything is set up inside the container from `studio`'s scripts. Never plan to show secrets, real customer data or private repositories.
3. **Takes.** One row per take: what is recorded, how (terminal tape, live agent, browser), and which scenes use it. A Short cut with no new footage writes `None: <why>` instead.
4. **Storyboard.** One row per scene: approximate time, the draft line, the footage (take ids) and the design need (what the viewer must see that footage does not give). Every scene has footage or a design need.
5. **Write** `plan/scope.md` from the template and **check** it:

   ```
   node .colletframe/vendor/video-check.mjs tasks/active/<id> video.plan
   ```

   Fix what it reports. Then show the plan to the human; the plan review comes next (`video.plan-review`).

## Template: `plan/scope.md`

```markdown
# <video title>

Format: <16:9 | 9:16>
Length: <target length, e.g. 6 min>
Source: <for a Short cut: the task id of the source video; otherwise —>

## Format
<full video or Short; for a Short: the moment, the re-framing, captions, safe zones>

## Recording environment
<what the container holds for the takes: repositories, accounts, data, versions; set up by which studio script>

## Takes
| Take | What | How | Scenes |
|---|---|---|---|
| T1 | <what is recorded> | <terminal tape, live agent, browser> | S1, S2 |

## Storyboard
| Scene | Time | Line (draft) | Footage | Design need |
|---|---|---|---|---|
| S1 | 0:00–0:12 | <draft line> | T1 | <what the viewer must see that the footage does not give, or —> |
```
