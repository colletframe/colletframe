---
'@colletframe/workflow-video': minor
---

`video.director` keeps the content plan, `wiki/content-plan.md`, with the person: the brief (audience, goals, platform, tone, series, what must not be shown), the list of planned videos and a request per video, which `task.new` turns into requirements. Its first run is an onboarding step of the video workflow; each new video starts with it. Every run marks the videos whose tasks are archived as done and those in progress, and nothing in the plan changes without the person's yes. `video-check.mjs . video.director` checks the plan.
