---
'@colletframe/workflow-video': minor
'@colletframe/core': minor
'@colletframe/skills': minor
---

The design brief and the render review. `video.design-brief` writes `design/brief.md` from a fixed template and the person approves it before anything is made. Each missing scene need gets a work item with its own context package. A subagent (`video.design-brief.make`, tier `balanced`) makes an item only from the existing kit, and its draft goes to `design/drafts/<item>/` in the task folder; an item that needs a new brand element goes to the designer. The designer approves each item (approved, fix, or I'll make it myself) and places it in the design target; the person does this when there is no separate designer. No video stage writes the design target. An addendum covers what the takes or the script need later, and `video.implement` refuses to start while any scene is not covered. `video.review-fix` asks the designer for a render review from a template, and every note gets a reply. `task.navigate` now handles stages that run before a task exists: an approved request with no task is ready for `task.new`.
