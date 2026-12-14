---
'@colletframe/workflow-video': minor
'@colletframe/core': minor
'@colletframe/skills': minor
'@colletframe/cli': minor
---

A new workflow package, `video` (`@colletframe/workflow-video`): one task is one video, from the request to a reviewed upload package. task.new → video.plan → video.plan-review → video.design-brief → video.record → video.script → video.fact-check → video.implement → video.review-fix ↻ → video.docs → task.done. It does not build on `feature`. Every stage's artifact is written from the template in its skill and checked with `node .colletframe/vendor/video-check.mjs <task folder> <stage>`. The package declares the roles `designer` and `product-expert` and its own onboarding steps. Only the person signs the facts and accepts the video: the checks refuse a sign-off by an agent. The design target is only read. A Short is the same workflow in 9:16, and a stage with nothing new to do says so. Install it with `init --workflow video` or `workflow add video`; it works with Claude Code, Cursor and GitHub Copilot. Workflow packages may now declare `roles` in `workflow.json`.
