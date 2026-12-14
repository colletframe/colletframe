---
id: video.review-fix
title: Answer the review notes on a video
description: Use when the person or the designer reviewed a video task's render and left notes. Collects them into review-fix/notes-<n>.md, fixes, replies to every note, reruns the checks and learns from each note; the stage is done only when the person accepts the video.
tier: balanced
---

# Answer the review notes on a video

The person reviews the render; the designer reviews it in `reviews/<task-id>.md` of the design target, which you only read. Each round of notes is one file, `review-fix/notes-<n>.md`. **Only the person accepts the video.**

## Steps

1. **Collect the notes** of this round — the person's from the conversation, the designer's from `reviews/<task-id>.md` — into `review-fix/notes-<n>.md` from the template, the next free `<n>`.
2. **Plan the fixes** and show them to the person; make the approved ones in the studio target, as in `video.implement`.
3. **Reply to every note**: what was done, or why not.
4. **Rerun the engine checks** after the last fix and write `Checks rerun: yes`.
5. **Learn.** For a note that will come up again, run the `update-kb.point` skill: repeated notes become conventions in `conventions/video/`.
6. **The person accepts.** Ask the person whether they accept the video. Only after their explicit yes in the conversation write their name and the date in `Accepted:`. Never write an agent, a subagent or a session there. If they do not accept, their reasons are the next round's notes.
7. **Check:** `node .colletframe/vendor/video-check.mjs tasks/active/<id> video.review-fix`.

## Template: `review-fix/notes-<n>.md`

```markdown
# Review notes <n>: <video title>

## Notes
| # | From | Scene and time | Note | Blocking | Reply |
|---|---|---|---|---|---|
| 1 | <person, or designer: reviews/<task id>.md> | S3 1:05 | <what is wrong> | <yes or no> | <what was done, or why not> |

Checks rerun: <yes, on YYYY-MM-DD>
Accepted: <the person's name, YYYY-MM-DD — only in the last round>
```
