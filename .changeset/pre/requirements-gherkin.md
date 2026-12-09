---
'@colletframe/skills': minor
---

`task.new` writes a task's requirements as two files: `requirements/source.md` (the requirements as received) and `requirements/requirements.feature` (all requirements in Gherkin: one `Feature` with the user story, goal and out-of-scope, one `Rule` per capability, every scenario tagged `@FR-<n>`, `@open` for unanswered questions, `@bug` for bugs). It checks the file against the template and against the source in both directions, and shows the human which tags cover each source statement. `requirements.md` is no longer written. The skill ships the template and a short Gherkin style guide.
