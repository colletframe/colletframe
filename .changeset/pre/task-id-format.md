---
'@colletframe/core': minor
'@colletframe/skills': minor
---

How tasks are named is now the team's choice. A new skill, `tasks.setup`, records it in the shared, committed `colletframe.tasks.json` — presets `{key}-{number}-{slug}` (recommended), `{key}-{number}`, `{date}-{slug}`, free naming or a custom pattern — and explains good practice without enforcing it. `onboarding` runs it after the source of truth; `task.new` runs it before the first task, builds the id from the file (tracker ids with `fromTracker: keep`, workspace numbers from local folders and remote branches), lets the human override it and never overwrites an existing task folder. `doctor` validates the file when it is present and never judges task names. The generated `CLAUDE.md` lists the file.
