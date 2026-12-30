# @colletframe/driver-claude-code

## 0.1.0-beta.8

### Patch Changes

- @colletframe/core@0.1.0-beta.8

## 0.1.0-beta.7

### Patch Changes

- @colletframe/core@0.1.0-beta.7

## 0.1.0-beta.6

### Patch Changes

- e6ea2f9: Point the package homepage to the ColletFrame site.
- Updated dependencies [5bd03e6]
- Updated dependencies [f0de5b9]
- Updated dependencies [8a972fe]
- Updated dependencies [5773de9]
- Updated dependencies [e6ea2f9]
- Updated dependencies [893dd06]
- Updated dependencies [b867c61]
- Updated dependencies [31cd0c3]
  - @colletframe/core@0.1.0-beta.6

## 0.1.0-beta.5

### Patch Changes

- Updated dependencies [3717d42]
- Updated dependencies [568bbaf]
  - @colletframe/core@0.1.0-beta.5

## 0.1.0-beta.4

### Patch Changes

- f77f3c0: `init` and `sync` keep a managed block in the workspace's `.gitattributes` that makes git check out the framework's generated files with LF on every machine: `.colletframe/**` and the files of each agent driver (`CLAUDE.md` and `.claude/skills/colletframe*/**` for Claude Code, declared by the driver's new `generatedPatterns`). Lines outside the block belong to the project and are kept. `doctor` warns when the block is missing (`CF_GITATTRIBUTES_MISSING`) or changed (`CF_GITATTRIBUTES_CHANGED`); `sync` fixes both.
- Updated dependencies [b31e365]
- Updated dependencies [f77f3c0]
- Updated dependencies [efa799f]
- Updated dependencies [0983097]
  - @colletframe/core@0.1.0-beta.4

## 0.1.0-beta.3

### Minor Changes

- 7230144: Call the CLI as `npx @colletframe/cli <command>` everywhere: in the generated `CLAUDE.md`, the shipped skills, `doctor` hints, error hints and the help text. ColletFrame is not installed globally, so a bare `colletframe` command does not exist on the PATH.
- cf2ea89: `task.done` and `task.reopen` only move the task folder between `tasks/active/` and `tasks/archive/`, with a script shipped with each skill (`git mv` when the folder is tracked). They no longer check the task or change its files.
  
  Skills can now ship files besides their instructions — scripts, templates, references. Drivers deliver them next to the skill (for Claude Code: `.claude/skills/<name>/<path>`), and they are tracked in the lock like every framework file.

### Patch Changes

- Updated dependencies [f3ccb0f]
- Updated dependencies [e59be37]
- Updated dependencies [267031b]
- Updated dependencies [7230144]
- Updated dependencies [db038f7]
- Updated dependencies [cf2ea89]
- Updated dependencies [846b6b8]
- Updated dependencies [6c90b49]
- Updated dependencies [db1b482]
- Updated dependencies [066fa81]
  - @colletframe/core@0.1.0-beta.3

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

## 0.1.0-beta.1

### Patch Changes

- @colletframe/core@0.1.0-beta.1

## 0.1.0-beta.0

### Minor Changes

- 42afab9: Delivery skeleton: `colletframe init`, `status`, `doctor`, `sync` and `update`; the version pinned in `colletframe.lock.json` with a launcher that always runs it; generated files tracked by checksum; forward-only migrations; the Claude Code driver and the first skill.

### Patch Changes

- Updated dependencies [42afab9]
  - @colletframe/core@0.1.0-beta.0
