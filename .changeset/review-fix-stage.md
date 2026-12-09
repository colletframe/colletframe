---
'@colletframe/workflow-feature': minor
---

The feature workflow gets its `review-fix` stage, which may repeat. The skill collects the review comments of every pull request of the task into `review-fix/comments-<n>.md` (`C1`, `C2`… across files; replies in a collected thread stay in its file, a new round goes to the next file), plans a fix for each, gets the plan approved, makes the fixes one by one or all at once with the `review-fix.fix` agent, pushes, answers every comment in its pull request as the git policy allows, and runs `update-kb.point` for every comment.
