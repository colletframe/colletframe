# @colletframe/core

## 0.1.0-beta.8

No changes in this release.

## 0.1.0-beta.7

No changes in this release.

## 0.1.0-beta.6

### Minor Changes

- 5bd03e6: The design brief and the render review. `video.design-brief` writes `design/brief.md` from a fixed template and the person approves it before anything is made. Each missing scene need gets a work item with its own context package. A subagent (`video.design-brief.make`, tier `balanced`) makes an item only from the existing kit, and its draft goes to `design/drafts/<item>/` in the task folder; an item that needs a new brand element goes to the designer. The designer approves each item (approved, fix, or I'll make it myself) and places it in the design target; the person does this when there is no separate designer. No video stage writes the design target. An addendum covers what the takes or the script need later, and `video.implement` refuses to start while any scene is not covered. `video.review-fix` asks the designer for a render review from a template, and every note gets a reply. `task.navigate` now handles stages that run before a task exists: an approved request with no task is ready for `task.new`.
- f0de5b9: A workspace may have no git. In a folder that is not a git repository, `init` and `doctor` work as usual, onboarding asks once whether git is wanted (a yes runs `git init`), and without it every git step for the workspace — commit offers, `git.setup`, branches, pull requests — is skipped with a one-line note. A git workspace is asked nothing new, targets keep their own git, and a workspace that runs `git init` later works as any git workspace.
- 8a972fe: Onboarding is composed from the installed workflow packages. A package declares its setup steps in `workflow.json` (`onboarding`: `{ "skill", "done" }` in order, base skills or its own); `sync` writes their union to `.colletframe/onboarding.json`, a step several workflows need once and a step no installed workflow needs not at all. The `onboarding` skill runs those steps, each only while its done condition does not hold, then the product map check and `doctor`, so running it again after `workflow add` does only what is missing. `feature` and `reverse` declare today's chain — targets, conventions, source of truth, task names, models — so a code workspace onboards exactly as before.
- 5773de9: Roles and adapters. A workflow package can declare roles — someone other than the person driving the task whom a stage asks, such as a designer or a product expert — in `workflow.json` (`roles`), and its skills ask a role with `{{role <id>}}`, never naming how it is reached. `colletframe.json` names an adapter per role under `roles`: `person` (the default; the question is written into the task folder and the human passes it on), `subagent` (an agent definition answers in the same turn) or `session` (a named neighbour session, Claude Code only; the task history shows "waiting for <role>" and the stage resumes when the answer arrives). The new base skill `roles.setup` asks for the adapters and writes the subagent definitions; `sync` lists the installed roles in `.colletframe/roles.json`; `doctor` warns about a role no installed workflow declares and about `session` outside Claude Code. Every answer is recorded with who gave it, and an agent's answer is never a sign-off.
- 893dd06: Video targets. A new target kind `video` is the studio of a video workspace: the recording container and its scripts, the scene project and code, the shared motion library, takes, music and timelines. The designer's work stays a `brand` target, which video tasks only read; `target.add` describes its minimum (`BRAND.md`, `kit/VERSION`, `kit/`, `videos/<task-id>/`, `reviews/<task-id>.md`). `doctor` warns with `CF_DESIGN_KIT_INCOMPLETE` when a workspace with a `video` target has a `brand` target without `BRAND.md` or `kit/VERSION`, and stays silent when both exist. There is no demo target: what a video films is set up inside the recording container.
- b867c61: A workflow package can ship more than one workflow. In `workflow.json`:
  - `brings` lists the workflows installed together with this one;
  - `partOf` marks a workflow that comes with another and is never installed on its own.
  
  `workflow add` refuses such a workflow and names the one to install. `workflow list` shows it as "comes with".
  
  `@colletframe/workflow-video` now brings the `voice` workflow. It runs once per voice:
  - `voice.source` records with a guide, or takes given recordings the person has the right to use. It refuses a bad reference with the reason (sample rate, length, clipping, level, noise).
  - `voice.clean`.
  - `voice.clone` measures how similar the test lines sound to the reference.
  - `voice.pronunciation` keeps a dictionary of respellings and stresses.
  - `voice.settings` sets pace and expression and writes the voice's conventions in `voice.md`.
  - `voice.approve` is the approval by ear.
  
  The profile lives in a personal folder named in `colletframe.voice.json`, never in the workspace or git. Videos use only an approved profile. New engine tools: `voice-inspect`, `voice-test`, `voice-check`, and `speak --draft`.
- 31cd0c3: A new workflow package, `video` (`@colletframe/workflow-video`): one task is one video, from the request to a reviewed upload package. task.new → video.plan → video.plan-review → video.design-brief → video.record → video.script → video.fact-check → video.implement → video.review-fix ↻ → video.docs → task.done. It does not build on `feature`. Every stage's artifact is written from the template in its skill and checked with `node .colletframe/vendor/video-check.mjs <task folder> <stage>`. The package declares the roles `designer` and `product-expert` and its own onboarding steps. Only the person signs the facts and accepts the video: the checks refuse a sign-off by an agent. The design target is only read. A Short is the same workflow in 9:16, and a stage with nothing new to do says so. Install it with `init --workflow video` or `workflow add video`; it works with Claude Code, Cursor and GitHub Copilot. Workflow packages may now declare `roles` in `workflow.json`.

### Patch Changes

- e6ea2f9: Point the package homepage to the ColletFrame site.

## 0.1.0-beta.5

### Minor Changes

- 3717d42: A third agent driver, `@colletframe/driver-copilot`, for GitHub Copilot: agent mode in VS Code and Visual Studio, and the Copilot CLI (not the cloud agent). It works like the Cursor driver.
  
  - `npx @colletframe/cli init --agent copilot` sets a workspace up for Copilot; `agent set copilot` switches an existing one.
  - `sync` generates `.github/copilot-instructions.md` like `CLAUDE.md` (project additions from `overrides/instructions.md`) and the skills in `.github/skills/colletframe-<id>/`. It writes only these files of its own in `.github/`; workflows and the rest belong to the project. Their paths go into the managed `.gitattributes` block.
  - `models.setup` writes the personal custom agents `.github/agents/colletframe-<agent>.agent.md` with the model of the agent's tier as one string, and adds them to `.gitignore`; hand-overs start them.
- 568bbaf: Microservices and many repositories.
  
  - A new target kind, `microservice`: one service of a product split into many, in its own repository.
  - The product map `collet.kb/knowledge/targets.md` is the source of the target descriptions. Each target has a `## <id>` section with `Kind:`, `Holds:` (one or two sentences) and `Links:`. `target.add` proposes the section from the README and the code and writes it, after the human approves, in the same run as the target's entry in `colletframe.targets.json`.
  - `colletframe.targets.json` needs only `id` and `path`; `kind` is optional there, and older files stay valid. `doctor` warns about a target missing from either file, a missing map while targets exist, and an unknown `Kind:`.
  - `target.add` can connect every repository in a parent folder of clones in one run, after the human confirms the list. ColletFrame still clones nothing.
  - `task.new` proposes the task's targets from the product map and records the confirmed set; `onboarding` fills in the links between targets; `conventions.setup` reads the kind from the map.

## 0.1.0-beta.4

### Minor Changes

- b31e365: A second agent driver: Cursor. `npx @colletframe/cli init --agent cursor` sets a workspace up for Cursor: `.cursor/rules/colletframe.mdc` (an always-applied rule with the start rules and the registry of every skill, `overrides/instructions.md` appended) and every skill in `.cursor/skills/colletframe-<id>/` with its scripts and templates, tracked in the lock file and kept LF by the `.gitattributes` block. A workspace is set up for exactly one agent: two `--agent` values are refused (`CF_ONE_AGENT`) and `doctor` reports a workspace that lists more than one. `npx @colletframe/cli agent set <id>` switches the agent, removing the old agent's files and changing nothing else; `npx @colletframe/cli agent` shows it. In a Cursor workspace `models.setup` writes the personal subagent files `.cursor/agents/colletframe-<agent>.md` with the model of each agent's tier, kept out of git (the driver adds `.cursor/agents/colletframe-*.md` to `.gitignore`), and checks that Cursor honours the model; every hand-over names the subagent to start.
- f77f3c0: `init` and `sync` keep a managed block in the workspace's `.gitattributes` that makes git check out the framework's generated files with LF on every machine: `.colletframe/**` and the files of each agent driver (`CLAUDE.md` and `.claude/skills/colletframe*/**` for Claude Code, declared by the driver's new `generatedPatterns`). Lines outside the block belong to the project and are kept. `doctor` warns when the block is missing (`CF_GITATTRIBUTES_MISSING`) or changed (`CF_GITATTRIBUTES_CHANGED`); `sync` fixes both.
- efa799f: A new workflow package, `reverse` (`@colletframe/workflow-reverse`), for rewriting an existing system. It builds on `feature`: task.new → reverse → gap-analysis → plan → plan-review → implement → review-fix → docs → task.done. Install it with `init --workflow reverse` or `workflow add reverse`.
  
  - `reverse` describes the legacy behaviour the task touches in `reverse/behaviour.feature` (`@L-<n>` scenarios with code references, reusing `collet.kb/knowledge/legacy/`), and an independent agent maps every relevant place in the legacy code to them in `reverse/coverage.md`; the stage is done when nothing is uncovered or `@open` and the human has confirmed it. Approved behaviour is kept in `collet.kb/knowledge/legacy/<module>.feature`.
  - `gap-analysis` compares `@FR` with `@L` in `gap/gap.md`; every mismatch is decided by the human, and approved decisions go into `requirements.feature` as `@FR` that name their `@L`.
  - `reverse.guide` keeps one guide per legacy target, `collet.kb/reverse/<target>.md` (where behaviour lives, entry points, watch for, ignore, known quirks), read by both reverse agents: first fill, one lesson at a time, revision; it writes only after the human approves and is kept apart from rules, conventions and `update-kb`.
  - Two new delegated agents: `reverse.scan` (`balanced`) and `reverse.check` (`deep`), listed by `models.setup`.
  - A target can have `"role": "legacy"`: `target.add` asks for it when the reverse workflow is installed, `doctor` checks it, and the instructions of every workspace say the agent only reads such a target.
- 0983097: Two new target kinds: `tool` (a CLI, a developer tool or a library used by developers) and `brand` (a brand or design-assets repository). `doctor` accepts them, and `target.add` offers every kind with a one-line explanation.

## 0.1.0-beta.3

### Minor Changes

- f3ccb0f: A conventions set is now a folder of short lists: `common.md`, always read, with a "Read also" table, and case files, each read only when its "Read when" condition holds. A convention is one short imperative line. `conventions.setup` creates sets in this format. Migration `0004-conventions-common` renames every `conventions/<set>/README.md` to `common.md` and adds the empty "Read also" table; it never overwrites an existing `common.md`. The generated `CLAUDE.md` describes the format.
- e59be37: Bounded parts of the stages run as separate agents on the model of their tier. A new skill, `models.setup`, run by `onboarding`, records in the per-developer `colletframe.models.json` which model each tier (`fast`, `balanced`, `deep`) means for each agent driver and the tier of each delegated agent. Skills mark a hand-over as `{{agent <id>}}`; `sync` expands it into one standard instruction: read the file, take the agent's tier and the tier's model, start the agent on it, or do the work yourself without subagents. `task.new` hands the source check to `task-new.source-check`; `update-kb.point` the classification to `update-kb.classify`; `update-kb.convention` and `update-kb.rule` the formulation to `update-kb.write`. `doctor` warns when the file is missing (`CF_MODELS_MISSING`) and checks its shape (`CF_MODELS_INVALID`). Migration `0005-models-file-ignored` adds the file to `.gitignore`.
- 267031b: The feature workflow gets its `docs` stage. The `docs` skill has the `docs.diagrams` agent write `docs/docs.md` — the overview, a sequence diagram per flow and the requirements-to-implementation map for every task, and the other diagrams of its table when their condition holds — and builds `docs/index.html` with the template and the Node.js script shipped with the skill: one page, overview first, the flows listed and clickable. Workflow packages can ship third-party files: `sync` writes them once per workspace to `.colletframe/vendor/`, tracked in the lock file. The feature workflow ships Mermaid (MIT) there with its license and third-party notices, so the page opens offline and Mermaid is not copied into tasks.
- 7230144: Call the CLI as `npx @colletframe/cli <command>` everywhere: in the generated `CLAUDE.md`, the shipped skills, `doctor` hints, error hints and the help text. ColletFrame is not installed globally, so a bare `colletframe` command does not exist on the PATH.
- db038f7: Rules learned from the work are split into two folders: `collet.kb/rules/process/` (how we work — followed all the time) and `collet.kb/rules/application/` (what the application uses or does — read by the stages that deal with the application). The generated `CLAUDE.md` tells the agent to read the process rules at the start of every session and to say which kind a proposed rule is. Migration `0003-rules-folders` creates both folders and moves nothing; `doctor` warns (`CF_RULES_UNSORTED`) while a rule lies directly in `collet.kb/rules/`, with the hint to sort them with the human's approval.
- cf2ea89: `task.done` and `task.reopen` only move the task folder between `tasks/active/` and `tasks/archive/`, with a script shipped with each skill (`git mv` when the folder is tracked). They no longer check the task or change its files.
  
  Skills can now ship files besides their instructions — scripts, templates, references. Drivers deliver them next to the skill (for Claude Code: `.claude/skills/<name>/<path>`), and they are tracked in the lock like every framework file.
- 846b6b8: How tasks are named is now the team's choice. A new skill, `tasks.setup`, records it in the shared, committed `colletframe.tasks.json` — presets `{key}-{number}-{slug}` (recommended), `{key}-{number}`, `{date}-{slug}`, free naming or a custom pattern — and explains good practice without enforcing it. `onboarding` runs it after the source of truth; `task.new` runs it before the first task, builds the id from the file (tracker ids with `fromTracker: keep`, workspace numbers from local folders and remote branches), lets the human override it and never overwrites an existing task folder. `doctor` validates the file when it is present and never judges task names. The generated `CLAUDE.md` lists the file.
- 6c90b49: New skill `task.navigate` answers "where are we?" and "what's next?" for one task or for all active tasks. It reads the task's workflow from its manifest and the stages with their "done" conditions from `.colletframe/workflows/<workflow>.json`. It finds the first stage that is not done by checking the task folder, then shows that stage, what is still missing, the next skill and what waits for the human. For the workspace it shows a table of every active task. The stage is no longer stored: `task.new` and the feature stage skills stop writing `"stage"` to the manifest, and migration `0007-stage-derived` removes it from existing manifests. `review-fix` now names `collet.kb/rules/application/` for its fixes, like the other application stages.
- db1b482: The project learns from its work through three new skills. `update-kb.point` decides whether one lesson — a review comment, or an unexpected problem solved in a session — is a convention, a rule or nothing to learn, by whether it can be made impersonal. `update-kb.convention` writes a convention as one short imperative line to the right file of the target's conventions set, looks for duplicates and lines to merge, and proposes a split when a file passes 40 conventions. `update-kb.rule` writes a rule to `collet.kb/rules/process/` or `collet.kb/rules/application/` in a short format. Nothing is written without the human's approval. The `collet.kb/rules/inbox/` is no longer used: the generated `CLAUDE.md` tells the agent to propose `update-kb.point` after a solved problem instead, and `doctor` warns (`CF_RULES_INBOX`) while proposals are left in the inbox.
- 066fa81: Ways of working ship as workflow packages on top of the always-installed base skills (`@colletframe/skills`). The first one is the new npm package `@colletframe/workflow-feature`: its `workflow.json` lists the stages in order, the skill of each and when it counts as done, and its stage skills arrive with the next changes. `npx @colletframe/cli init --workflow <name>` (repeatable, default `feature`) chooses the packages; `npx @colletframe/cli workflow list | add <name> | remove <name>` changes them later. The choice is recorded in `colletframe.json` (`"workflows"`), `sync` installs the skills of the chosen packages only and writes each chain to `.colletframe/workflows/<name>.json`, tracked in the lock file. A package can build on another (`"extends"`). `task.new` records the workflow a task follows in its manifest, asking when several are installed. Migration `0006-workflows-in-config` installs `feature` in existing workspaces.

## 0.1.0-beta.2

### Minor Changes

- 64c7edc: Onboarding and the task lifecycle, through skills.
  
  - The Claude Code driver now generates `CLAUDE.md`: start rules (onboarding when `colletframe.targets.json` is missing, `doctor` otherwise), the English-only rule for every file the agent writes, the git policy rule and the registry of every skill. Project additions go to `overrides/instructions.md`.
  - New skills: `onboarding`, `target.add`, `conventions.setup`, `knowledge.setup`, `git.setup`, `task.new`, `task.done`, `task.reopen`. The `colletframe` skill now covers delivery only.
  - New workspace layout: `collet.kb/rules/`, `collet.kb/knowledge/`, `tasks/active/`, `tasks/archive/`. Targets are local paths in the per-developer `colletframe.targets.json`; `targets/` and `repos/` are gone. `colletframe.targets.json` and `colletframe.git.json` are added to `.gitignore`.
  - Migration `0002-feature-workspace-layout` moves existing workspaces to the new layout.
  - `doctor` checks the targets, git policy and knowledge files and names the skill that fixes each problem.

## 0.1.0-beta.1

No changes in this release.

## 0.1.0-beta.0

### Minor Changes

- 42afab9: Delivery skeleton: `colletframe init`, `status`, `doctor`, `sync` and `update`; the version pinned in `colletframe.lock.json` with a launcher that always runs it; generated files tracked by checksum; forward-only migrations; the Claude Code driver and the first skill.
