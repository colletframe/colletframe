# @colletframe/cli

## 0.1.0-beta.2

### Minor Changes

- 64c7edc: Onboarding and the task lifecycle, through skills.
  
  - The Claude Code driver now generates `CLAUDE.md`: start rules (onboarding when `colletframe.targets.json` is missing, `doctor` otherwise), the English-only rule for every file the agent writes, the git policy rule and the registry of every skill. Project additions go to `overrides/instructions.md`.
  - New skills: `onboarding`, `target.add`, `conventions.setup`, `knowledge.setup`, `git.setup`, `task.new`, `task.done`, `task.reopen`. The `colletframe` skill now covers delivery only.
  - New workspace layout: `collet.kb/rules/`, `collet.kb/knowledge/`, `tasks/active/`, `tasks/archive/`. Targets are local paths in the per-developer `colletframe.targets.json`; `targets/` and `repos/` are gone. `colletframe.targets.json` and `colletframe.git.json` are added to `.gitignore`.
  - Migration `0002-feature-workspace-layout` moves existing workspaces to the new layout.
  - `doctor` checks the targets, git policy and knowledge files and names the skill that fixes each problem.

### Patch Changes

- Updated dependencies [64c7edc]
  - @colletframe/core@0.1.0-beta.2
  - @colletframe/skills@0.1.0-beta.2
  - @colletframe/driver-claude-code@0.1.0-beta.2

## 0.1.0-beta.1

### Patch Changes

- 1c84a8f: `colletframe --version` prints the version, like `colletframe version` and `-v`. It used to fail with "--version needs a value".
- @colletframe/core@0.1.0-beta.1
  - @colletframe/driver-claude-code@0.1.0-beta.1
  - @colletframe/skills@0.1.0-beta.1

## 0.1.0-beta.0

### Minor Changes

- 42afab9: Delivery skeleton: `colletframe init`, `status`, `doctor`, `sync` and `update`; the version pinned in `colletframe.lock.json` with a launcher that always runs it; generated files tracked by checksum; forward-only migrations; the Claude Code driver and the first skill.

### Patch Changes

- Updated dependencies [42afab9]
  - @colletframe/core@0.1.0-beta.0
  - @colletframe/skills@0.1.0-beta.0
  - @colletframe/driver-claude-code@0.1.0-beta.0
