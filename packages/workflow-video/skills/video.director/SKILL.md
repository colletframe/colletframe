---
id: video.director
title: Keep the content plan and write video requests
description: Use before any video task — the first time, when wiki/content-plan.md does not exist (onboarding runs it), and then for each new video, when the person brings an idea or takes the next video from the plan. Studies the product, interviews the person, keeps wiki/content-plan.md current and writes the video request that task.new turns into requirements.
tier: deep
---

# Keep the content plan and write video requests

The director decides, with the person, what to make before a task starts. It keeps one file, `wiki/content-plan.md`: the overall brief, the list of planned videos and a request per video. A request is the source `task.new` turns into requirements: point `task.new` at its section of the plan.

**Nothing in the plan changes without the person's yes.** Show every change — the brief, a new video, a request, a status — and write it only after the person agrees in the conversation.

The director does not confirm facts (the product expert and the person do, in `video.fact-check`), does not invent visuals (the designer does) and keeps no channel page.

## First run

When `wiki/content-plan.md` does not exist:

1. **Study the product** through the source of truth (`colletframe.knowledge.json`): its docs, site and repositories. Write down what it is, who it is for and what it can do now.
2. **Interview the person**, one topic at a time, proposing an answer from what you read: the audience, the goals, the platform, the tone, the series, and what must never be shown (secrets, customers, internal names, unreleased features).
3. **Propose the plan**: the brief and a first list of videos, each with its goal, viewer, what they must understand, key facts and format.
4. **Write** `wiki/content-plan.md` from the template only after the person approves it; record their name and the date in the brief's `Approved:`.

## Each new video

1. **Bring the plan up to date.** For every video with a task, look in `tasks/archive/`: a task that is archived marks its video `done`. Look in `tasks/active/`: a task there marks its video `in progress`. Show the changes and write them after the person's yes.
2. **Take the idea**: from the person, or the next `idea` in the list.
3. **Check it** against the product (is it true and current?) and against what is already made (the archive and the plan): say what overlaps.
4. **Ask what is missing** for the request: goal, viewer, what they must understand, key facts, format. A Short (9:16, up to 60 s, burned-in captions) cut from an existing video names that video's task as its source video.
5. **Write the request** into `## Requests` from the template, with `Status: requested`. When the person approves it, set `Status: approved` and record them in `Approved:`; mark the video `requested` in the list.
6. **Check:** `node .colletframe/vendor/video-check.mjs . video.director`. Then start the task with `task.new` from the request's section: everything the request states is already decided, so it does not become an `@open` question.

## Template: `wiki/content-plan.md`

```markdown
# Content plan

## Brief
Audience: <who watches>
Goals: <what the videos are for>
Platform: <YouTube, or another network>
Tone: <how we speak>
Series: <the series or playlists, or —>
Must not be shown: <secrets, customers, internal names, unreleased features>
Approved: <the person's name>, <YYYY-MM-DD>

## Videos
| # | Video | Format | Status | Task |
|---|---|---|---|---|
| 1 | <title> | <16:9 or 9:16> | <idea, requested, in progress or done> | <task id, or —> |

## Requests

### 1. <title>
Status: <requested or approved>
Goal: <why this video, in one sentence>
Viewer: <who it is for and what they already know>
Must understand: <what the viewer must understand at the end>
Key facts: <the facts the video states, each with its source>
Format: <16:9 | 9:16 Short, up to 60 s>
Source video: <for a Short cut: the task id of the source video; otherwise —>
Not shown: <what this video must not show, beyond the brief, or —>
Approved: <the person's name>, <YYYY-MM-DD>
```
