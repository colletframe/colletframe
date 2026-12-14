---
id: video.design-brief
title: Brief the designer for a video
description: Use when a video task's plan has been reviewed and, before recording, each scene's design needs must be checked against the design kit and what is missing made — by subagents from the existing kit or by the designer — and approved by the designer. Also when the takes or the script need something new (an addendum). Writes design/brief.md from its template.
tier: balanced
---

# Brief the designer for a video

Recording already uses the kit — the terminal theme, the prompt, fonts, frame size — so the brief comes before recording. The design target (kind `brand`) is the designer's: video tasks only read it, and no video stage ever writes there. What an agent makes for this video is a draft in the task folder, `design/drafts/<item>/`; the designer moves approved parts into the design target.

```
tasks/active/<id>/design/
├── brief.md
└── drafts/<item>/      drafts made by agents, until the designer places them
```

## Steps

1. **Read the kit**: `kit/VERSION`, `BRAND.md` and `kit/` of the design target. Record the version in `Kit version:`.
2. **Check each scene** of the storyboard in `plan/scope.md`: the kit parts it uses, and what is missing.
3. **Write** `design/brief.md` from the template. The work list holds only what has to be made, one item per part. For each item decide:
   - **Maker `subagent`** — the item can be built only from what the kit and `BRAND.md` already have;
   - **Maker `designer`** — the item needs a new brand element (a new colour, icon, font or style), or the person wants the designer to make it. Mark `New brand element: yes`. Such an item is never made by a subagent.

   Give every missing need of a scene the number of the item that makes it, in the scene's `Item` column.

   If the kit covers every scene, write `None: the kit covers every scene.` under the work list: nobody is asked, and the brief stays as the record of what the video is built from.
4. **The person approves the brief** before anything is made: show it, and after their yes write their name and the date in `Approved:`.
5. **Make the items.**
   - `subagent` items, one by one with the person's confirmation each, or all at once if the person says so: {{agent video.design-brief.make}} Give the agent only the item's context package (below) and nothing from this conversation. Its result goes to `design/drafts/<n>/` in the task folder, with a `MADE-BY-AGENT.md` note naming the item. Set the item's status to `draft: design/drafts/<n>/`.
   - `designer` items go to the designer: {{role designer}} The designer answers per item: **done** (where in the design target), **proposed otherwise** (how) or **not possible** (why).
6. **The designer approves.** Send every draft to the designer for approval: {{role designer}} Per item the designer answers **approved**, **fix** (with a comment: the item is made again) or **I'll make it myself**. If the workspace has no separate designer (the role's adapter is `person` and the person says they are the designer too), the person approves. An agent's answer is never an approval: write `approved — <the designer's or the person's name>` only after their explicit yes.
7. **Placing.** An approved draft is moved into the design target — `videos/<task-id>/`, or `kit/` with the kit version raised — by the designer, or by the person acting as designer. Never move it yourself. Then set the item's status to `done: <path in the design target>`, check that the path exists, and record the new kit version if it went up.
8. **Check:** `node .colletframe/vendor/video-check.mjs tasks/active/<id> video.design-brief`. Recording does not start until it passes.

## The context package of a work item

Everything a separate agent needs to make the item without the conversation:

- `BRAND.md` and the kit parts the item needs, with the kit version;
- the scene: its line, what the viewer must see, and a frame from the takes when there is one;
- what to make, its limits (size, length, format, brand rules) and its done criterion;
- the rule: build only from the kit and `BRAND.md`; if the item needs anything new, stop and say "needs the designer".

## Addendum

When the takes or the script need something the brief does not cover, add an `## Addendum <n>` with the reason, its own work list (the same columns) and its own `Approved:`, give the scenes' new needs their item numbers, and make and approve it the same way. `video.implement` refuses to start while any scene's need is not covered by an approved, placed item.

## Template: `design/brief.md`

```markdown
# Design brief: <video title>

Video: <task id>
Viewer: <who watches>
Length: <target length>
Format: <16:9 | 9:16>
Kit version: <kit/VERSION of the design target>
Needed by: <YYYY-MM-DD>
Approved: <the person's name>, <YYYY-MM-DD>

## Scenes
| Scene | Time | Line | What the viewer must see | Footage | Kit parts used | Missing | Item |
|---|---|---|---|---|---|---|---|
| S1 | 0:00–0:12 | <line> | <what> | T1 | <kit parts> | <what is missing, or —> | <the work item number, or —> |

## Work list
| # | What | Scenes | Limits | Done when | New brand element | Maker | Status | Approval |
|---|---|---|---|---|---|---|---|---|
| 1 | <what to make> | S1 | <size, length, brand rules> | <done criterion> | <yes or no> | <subagent or designer> | <draft: design/drafts/1/, done: path in the design target, proposed otherwise: how, or not possible: why> | <approved — name, fix: comment, or I'll make it myself> |
```
