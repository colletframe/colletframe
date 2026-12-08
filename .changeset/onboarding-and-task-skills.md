---
'@colletframe/core': minor
'@colletframe/skills': minor
'@colletframe/driver-claude-code': minor
'@colletframe/cli': minor
---

Onboarding and the task lifecycle, through skills.

- The Claude Code driver now generates `CLAUDE.md`: start rules (onboarding when `colletframe.targets.json` is missing, `doctor` otherwise), the English-only rule for every file the agent writes, the git policy rule and the registry of every skill. Project additions go to `overrides/instructions.md`.
- New skills: `onboarding`, `target.add`, `conventions.setup`, `knowledge.setup`, `git.setup`, `task.new`, `task.done`, `task.reopen`. The `colletframe` skill now covers delivery only.
- New workspace layout: `collet.kb/rules/`, `collet.kb/knowledge/`, `tasks/active/`, `tasks/archive/`. Targets are local paths in the per-developer `colletframe.targets.json`; `targets/` and `repos/` are gone. `colletframe.targets.json` and `colletframe.git.json` are added to `.gitignore`.
- Migration `0002-feature-workspace-layout` moves existing workspaces to the new layout.
- `doctor` checks the targets, git policy and knowledge files and names the skill that fixes each problem.
