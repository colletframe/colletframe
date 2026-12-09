# @colletframe/skills

## 0.1.0-beta.3

### Minor Changes

- f3ccb0f: A conventions set is now a folder of short lists: `common.md`, always read, with a "Read also" table, and case files, each read only when its "Read when" condition holds. A convention is one short imperative line. `conventions.setup` creates sets in this format. Migration `0004-conventions-common` renames every `conventions/<set>/README.md` to `common.md` and adds the empty "Read also" table; it never overwrites an existing `common.md`. The generated `CLAUDE.md` describes the format.
- e59be37: Bounded parts of the stages run as separate agents on the model of their tier. A new skill, `models.setup`, run by `onboarding`, records in the per-developer `colletframe.models.json` which model each tier (`fast`, `balanced`, `deep`) means for each agent driver and the tier of each delegated agent. Skills mark a hand-over as `{{agent <id>}}`; `sync` expands it into one standard instruction: read the file, take the agent's tier and the tier's model, start the agent on it, or do the work yourself without subagents. `task.new` hands the source check to `task-new.source-check`; `update-kb.point` the classification to `update-kb.classify`; `update-kb.convention` and `update-kb.rule` the formulation to `update-kb.write`. `doctor` warns when the file is missing (`CF_MODELS_MISSING`) and checks its shape (`CF_MODELS_INVALID`). Migration `0005-models-file-ignored` adds the file to `.gitignore`.
- 7230144: Call the CLI as `npx @colletframe/cli <command>` everywhere: in the generated `CLAUDE.md`, the shipped skills, `doctor` hints, error hints and the help text. ColletFrame is not installed globally, so a bare `colletframe` command does not exist on the PATH.
- bb6508d: `task.new` writes a task's requirements as two files: `requirements/source.md` (the requirements as received) and `requirements/requirements.feature` (all requirements in Gherkin: one `Feature` with the user story, goal and out-of-scope, one `Rule` per capability, every scenario tagged `@FR-<n>`, `@open` for unanswered questions, `@bug` for bugs). It checks the file against the template and against the source in both directions, and shows the human which tags cover each source statement. `requirements.md` is no longer written. The skill ships the template and a short Gherkin style guide.
- cf2ea89: `task.done` and `task.reopen` only move the task folder between `tasks/active/` and `tasks/archive/`, with a script shipped with each skill (`git mv` when the folder is tracked). They no longer check the task or change its files.
  
  Skills can now ship files besides their instructions — scripts, templates, references. Drivers deliver them next to the skill (for Claude Code: `.claude/skills/<name>/<path>`), and they are tracked in the lock like every framework file.
- 846b6b8: How tasks are named is now the team's choice. A new skill, `tasks.setup`, records it in the shared, committed `colletframe.tasks.json` — presets `{key}-{number}-{slug}` (recommended), `{key}-{number}`, `{date}-{slug}`, free naming or a custom pattern — and explains good practice without enforcing it. `onboarding` runs it after the source of truth; `task.new` runs it before the first task, builds the id from the file (tracker ids with `fromTracker: keep`, workspace numbers from local folders and remote branches), lets the human override it and never overwrites an existing task folder. `doctor` validates the file when it is present and never judges task names. The generated `CLAUDE.md` lists the file.
- 6c90b49: New skill `task.navigate` answers "where are we?" and "what's next?" for one task or for all active tasks. It reads the task's workflow from its manifest and the stages with their "done" conditions from `.colletframe/workflows/<workflow>.json`. It finds the first stage that is not done by checking the task folder, then shows that stage, what is still missing, the next skill and what waits for the human. For the workspace it shows a table of every active task. The stage is no longer stored: `task.new` and the feature stage skills stop writing `"stage"` to the manifest, and migration `0007-stage-derived` removes it from existing manifests. `review-fix` now names `collet.kb/rules/application/` for its fixes, like the other application stages.
- db1b482: The project learns from its work through three new skills. `update-kb.point` decides whether one lesson — a review comment, or an unexpected problem solved in a session — is a convention, a rule or nothing to learn, by whether it can be made impersonal. `update-kb.convention` writes a convention as one short imperative line to the right file of the target's conventions set, looks for duplicates and lines to merge, and proposes a split when a file passes 40 conventions. `update-kb.rule` writes a rule to `collet.kb/rules/process/` or `collet.kb/rules/application/` in a short format. Nothing is written without the human's approval. The `collet.kb/rules/inbox/` is no longer used: the generated `CLAUDE.md` tells the agent to propose `update-kb.point` after a solved problem instead, and `doctor` warns (`CF_RULES_INBOX`) while proposals are left in the inbox.
- 066fa81: Ways of working ship as workflow packages on top of the always-installed base skills (`@colletframe/skills`). The first one is the new npm package `@colletframe/workflow-feature`: its `workflow.json` lists the stages in order, the skill of each and when it counts as done, and its stage skills arrive with the next changes. `npx @colletframe/cli init --workflow <name>` (repeatable, default `feature`) chooses the packages; `npx @colletframe/cli workflow list | add <name> | remove <name>` changes them later. The choice is recorded in `colletframe.json` (`"workflows"`), `sync` installs the skills of the chosen packages only and writes each chain to `.colletframe/workflows/<name>.json`, tracked in the lock file. A package can build on another (`"extends"`). `task.new` records the workflow a task follows in its manifest, asking when several are installed. Migration `0006-workflows-in-config` installs `feature` in existing workspaces.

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
