---
'@colletframe/core': minor
'@colletframe/skills': minor
'@colletframe/driver-claude-code': minor
---

`task.done` and `task.reopen` only move the task folder between `tasks/active/` and `tasks/archive/`, with a script shipped with each skill (`git mv` when the folder is tracked). They no longer check the task or change its files.

Skills can now ship files besides their instructions — scripts, templates, references. Drivers deliver them next to the skill (for Claude Code: `.claude/skills/<name>/<path>`), and they are tracked in the lock like every framework file.
