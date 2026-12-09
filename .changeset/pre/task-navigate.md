---
'@colletframe/skills': minor
'@colletframe/core': minor
'@colletframe/workflow-feature': patch
---

New skill `task.navigate` answers "where are we?" and "what's next?" for one task or for all active tasks. It reads the task's workflow from its manifest and the stages with their "done" conditions from `.colletframe/workflows/<workflow>.json`. It finds the first stage that is not done by checking the task folder, then shows that stage, what is still missing, the next skill and what waits for the human. For the workspace it shows a table of every active task. The stage is no longer stored: `task.new` and the feature stage skills stop writing `"stage"` to the manifest, and migration `0007-stage-derived` removes it from existing manifests. `review-fix` now names `collet.kb/rules/application/` for its fixes, like the other application stages.
