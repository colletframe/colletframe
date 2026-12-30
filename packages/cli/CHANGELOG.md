# @colletframe/cli

## 0.1.0-beta.8

### Patch Changes

- Updated dependencies [87359e3]
- Updated dependencies [0450988]
- Updated dependencies [87359e3]
  - @colletframe/workflow-video@0.1.0-beta.8
  - @colletframe/core@0.1.0-beta.8
  - @colletframe/driver-claude-code@0.1.0-beta.8
  - @colletframe/driver-copilot@0.1.0-beta.8
  - @colletframe/driver-cursor@0.1.0-beta.8
  - @colletframe/skills@0.1.0-beta.8
  - @colletframe/workflow-feature@0.1.0-beta.8
  - @colletframe/workflow-reverse@0.1.0-beta.8

## 0.1.0-beta.7

### Patch Changes

- Updated dependencies [a16fb35]
  - @colletframe/workflow-video@0.1.0-beta.7
  - @colletframe/core@0.1.0-beta.7
  - @colletframe/driver-claude-code@0.1.0-beta.7
  - @colletframe/driver-copilot@0.1.0-beta.7
  - @colletframe/driver-cursor@0.1.0-beta.7
  - @colletframe/skills@0.1.0-beta.7
  - @colletframe/workflow-feature@0.1.0-beta.7
  - @colletframe/workflow-reverse@0.1.0-beta.7

## 0.1.0-beta.6

### Minor Changes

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

- c88bf4d: Fixes found by the release check of ColletFrame Video:
  - In a workspace without git, `init`, `update`, `workflow` and `agent` no longer offer to commit.
  - `mux` pads the sound with silence, so the video keeps its length and the timeline's tail after the last line is not cut.
  - `tools` checks the ffmpeg version. The mix needs ffmpeg 4.4 or later; an older one is named with what to do.
  - An ffmpeg failure shows its error lines.
- e6ea2f9: Point the package homepage to the ColletFrame site.
- Updated dependencies [5bd03e6]
- Updated dependencies [f0de5b9]
- Updated dependencies [8a972fe]
- Updated dependencies [c88bf4d]
- Updated dependencies [5773de9]
- Updated dependencies [e6ea2f9]
- Updated dependencies [49862c7]
- Updated dependencies [16c416f]
- Updated dependencies [6f164fb]
- Updated dependencies [893dd06]
- Updated dependencies [b867c61]
- Updated dependencies [31cd0c3]
  - @colletframe/workflow-video@0.1.0-beta.6
  - @colletframe/core@0.1.0-beta.6
  - @colletframe/skills@0.1.0-beta.6
  - @colletframe/workflow-feature@0.1.0-beta.6
  - @colletframe/workflow-reverse@0.1.0-beta.6
  - @colletframe/driver-claude-code@0.1.0-beta.6
  - @colletframe/driver-cursor@0.1.0-beta.6
  - @colletframe/driver-copilot@0.1.0-beta.6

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

### Patch Changes

- Updated dependencies [3717d42]
- Updated dependencies [568bbaf]
  - @colletframe/driver-copilot@0.1.0-beta.5
  - @colletframe/core@0.1.0-beta.5
  - @colletframe/skills@0.1.0-beta.5
  - @colletframe/driver-claude-code@0.1.0-beta.5
  - @colletframe/driver-cursor@0.1.0-beta.5
  - @colletframe/workflow-feature@0.1.0-beta.5
  - @colletframe/workflow-reverse@0.1.0-beta.5

## 0.1.0-beta.4

### Minor Changes

- 2f3d4fe: ColletFrame's brand in the generated pages and the CLI. The `docs` page is styled with the brand's report style, design tokens, Mermaid themes and icons, shipped with the skill in `brand/` and put inline by `build-docs.mjs`; it carries the collet mark and "Made with ColletFrame". The CLI prints in the brand colours (truecolor, 256 or 16 colours, as the terminal declares) and shows the banner when it greets the user (`init`, `help`). No colour and no banner when the output is not a terminal or with `--json`; no colour with `NO_COLOR`. Only assets licensed for the product are shipped, each with its terms in `brand/LICENSE.md`.
- b31e365: A second agent driver: Cursor. `npx @colletframe/cli init --agent cursor` sets a workspace up for Cursor: `.cursor/rules/colletframe.mdc` (an always-applied rule with the start rules and the registry of every skill, `overrides/instructions.md` appended) and every skill in `.cursor/skills/colletframe-<id>/` with its scripts and templates, tracked in the lock file and kept LF by the `.gitattributes` block. A workspace is set up for exactly one agent: two `--agent` values are refused (`CF_ONE_AGENT`) and `doctor` reports a workspace that lists more than one. `npx @colletframe/cli agent set <id>` switches the agent, removing the old agent's files and changing nothing else; `npx @colletframe/cli agent` shows it. In a Cursor workspace `models.setup` writes the personal subagent files `.cursor/agents/colletframe-<agent>.md` with the model of each agent's tier, kept out of git (the driver adds `.cursor/agents/colletframe-*.md` to `.gitignore`), and checks that Cursor honours the model; every hand-over names the subagent to start.
- efa799f: A new workflow package, `reverse` (`@colletframe/workflow-reverse`), for rewriting an existing system. It builds on `feature`: task.new → reverse → gap-analysis → plan → plan-review → implement → review-fix → docs → task.done. Install it with `init --workflow reverse` or `workflow add reverse`.
  
  - `reverse` describes the legacy behaviour the task touches in `reverse/behaviour.feature` (`@L-<n>` scenarios with code references, reusing `collet.kb/knowledge/legacy/`), and an independent agent maps every relevant place in the legacy code to them in `reverse/coverage.md`; the stage is done when nothing is uncovered or `@open` and the human has confirmed it. Approved behaviour is kept in `collet.kb/knowledge/legacy/<module>.feature`.
  - `gap-analysis` compares `@FR` with `@L` in `gap/gap.md`; every mismatch is decided by the human, and approved decisions go into `requirements.feature` as `@FR` that name their `@L`.
  - `reverse.guide` keeps one guide per legacy target, `collet.kb/reverse/<target>.md` (where behaviour lives, entry points, watch for, ignore, known quirks), read by both reverse agents: first fill, one lesson at a time, revision; it writes only after the human approves and is kept apart from rules, conventions and `update-kb`.
  - Two new delegated agents: `reverse.scan` (`balanced`) and `reverse.check` (`deep`), listed by `models.setup`.
  - A target can have `"role": "legacy"`: `target.add` asks for it when the reverse workflow is installed, `doctor` checks it, and the instructions of every workspace say the agent only reads such a target.

### Patch Changes

- Updated dependencies [2f3d4fe]
- Updated dependencies [b31e365]
- Updated dependencies [f77f3c0]
- Updated dependencies [efa799f]
- Updated dependencies [0983097]
  - @colletframe/workflow-feature@0.1.0-beta.4
  - @colletframe/driver-cursor@0.1.0-beta.4
  - @colletframe/core@0.1.0-beta.4
  - @colletframe/skills@0.1.0-beta.4
  - @colletframe/driver-claude-code@0.1.0-beta.4
  - @colletframe/workflow-reverse@0.1.0-beta.4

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
