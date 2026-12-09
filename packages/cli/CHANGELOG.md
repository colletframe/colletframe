# @colletframe/cli

## 0.1.0-beta.3

### Minor Changes

- 7230144: Call the CLI as `npx @colletframe/cli <command>` everywhere: in the generated `CLAUDE.md`, the shipped skills, `doctor` hints, error hints and the help text. ColletFrame is not installed globally, so a bare `colletframe` command does not exist on the PATH.
- 066fa81: Ways of working ship as workflow packages on top of the always-installed base skills (`@colletframe/skills`). The first one is the new npm package `@colletframe/workflow-feature`: its `workflow.json` lists the stages in order, the skill of each and when it counts as done, and its stage skills arrive with the next changes. `npx @colletframe/cli init --workflow <name>` (repeatable, default `feature`) chooses the packages; `npx @colletframe/cli workflow list | add <name> | remove <name>` changes them later. The choice is recorded in `colletframe.json` (`"workflows"`), `sync` installs the skills of the chosen packages only and writes each chain to `.colletframe/workflows/<name>.json`, tracked in the lock file. A package can build on another (`"extends"`). `task.new` records the workflow a task follows in its manifest, asking when several are installed. Migration `0006-workflows-in-config` installs `feature` in existing workspaces.

### Patch Changes

- Updated dependencies [f3ccb0f]
- Updated dependencies [e59be37]
- Updated dependencies [267031b]
- Updated dependencies [eef00e0]
- Updated dependencies [7230144]
- Updated dependencies [075b1e5]
- Updated dependencies [4ed3beb]
- Updated dependencies [db038f7]
- Updated dependencies [bb6508d]
- Updated dependencies [1bd2808]
- Updated dependencies [cf2ea89]
- Updated dependencies [846b6b8]
- Updated dependencies [6c90b49]
- Updated dependencies [db1b482]
- Updated dependencies [066fa81]
  - @colletframe/core@0.1.0-beta.3
  - @colletframe/skills@0.1.0-beta.3
  - @colletframe/workflow-feature@0.1.0-beta.3
  - @colletframe/driver-claude-code@0.1.0-beta.3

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
