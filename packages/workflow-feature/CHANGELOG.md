# @colletframe/workflow-feature

## 0.1.0-beta.8

### Patch Changes

- @colletframe/core@0.1.0-beta.8
  - @colletframe/skills@0.1.0-beta.8

## 0.1.0-beta.7

### Patch Changes

- @colletframe/core@0.1.0-beta.7
  - @colletframe/skills@0.1.0-beta.7

## 0.1.0-beta.6

### Minor Changes

- 8a972fe: Onboarding is composed from the installed workflow packages. A package declares its setup steps in `workflow.json` (`onboarding`: `{ "skill", "done" }` in order, base skills or its own); `sync` writes their union to `.colletframe/onboarding.json`, a step several workflows need once and a step no installed workflow needs not at all. The `onboarding` skill runs those steps, each only while its done condition does not hold, then the product map check and `doctor`, so running it again after `workflow add` does only what is missing. `feature` and `reverse` declare today's chain — targets, conventions, source of truth, task names, models — so a code workspace onboards exactly as before.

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
  - @colletframe/skills@0.1.0-beta.6

## 0.1.0-beta.5

### Patch Changes

- Updated dependencies [3717d42]
- Updated dependencies [568bbaf]
  - @colletframe/core@0.1.0-beta.5
  - @colletframe/skills@0.1.0-beta.5

## 0.1.0-beta.4

### Minor Changes

- 2f3d4fe: ColletFrame's brand in the generated pages and the CLI. The `docs` page is styled with the brand's report style, design tokens, Mermaid themes and icons, shipped with the skill in `brand/` and put inline by `build-docs.mjs`; it carries the collet mark and "Made with ColletFrame". The CLI prints in the brand colours (truecolor, 256 or 16 colours, as the terminal declares) and shows the banner when it greets the user (`init`, `help`). No colour and no banner when the output is not a terminal or with `--json`; no colour with `NO_COLOR`. Only assets licensed for the product are shipped, each with its terms in `brand/LICENSE.md`.

### Patch Changes

- Updated dependencies [b31e365]
- Updated dependencies [f77f3c0]
- Updated dependencies [efa799f]
- Updated dependencies [0983097]
  - @colletframe/core@0.1.0-beta.4
  - @colletframe/skills@0.1.0-beta.4

## 0.1.0-beta.3

### Minor Changes

- 267031b: The feature workflow gets its `docs` stage. The `docs` skill has the `docs.diagrams` agent write `docs/docs.md` — the overview, a sequence diagram per flow and the requirements-to-implementation map for every task, and the other diagrams of its table when their condition holds — and builds `docs/index.html` with the template and the Node.js script shipped with the skill: one page, overview first, the flows listed and clickable. Workflow packages can ship third-party files: `sync` writes them once per workspace to `.colletframe/vendor/`, tracked in the lock file. The feature workflow ships Mermaid (MIT) there with its license and third-party notices, so the page opens offline and Mermaid is not copied into tasks.
- eef00e0: The feature workflow gets its `implement` stage. The skill asks whether to confirm step by step or all at once, then does the plan steps in order, each by a separate `implement.step` agent that gets only the step, the scenarios it names, the conventions it lists, the application rules and its target, changes only what the step says and returns questions instead of guessing. Each step is checked against "Done when" and confirmed by the human; progress lives in the steps' `Status:` lines, so work resumes from the first `todo` step. A wrong plan is changed by the plan rules before going on. After the last step it creates one pull request per changed target as `pr.create` in the git policy allows, and says that `review-fix` can start once comments are in.
- 075b1e5: The feature workflow gets its `plan-review` stage. A separate `plan-review.review` agent that did not write the plan and gets only the requirements, the plan steps, the conventions and application rules and the targets' code (read only) looks for partly met requirements, unhandled edge cases and failures, effects outside the plan and wrong step order. Its findings `R1`, `R2`… go to `plan-review/review.md`; the human decides on each, and accepted findings are applied by running `plan` again or as a separate round of fixes — never by the review itself.
- 4ed3beb: The feature workflow gets its `plan` stage. The `plan` skill writes the implementation plan of a task as one file per step, `plan/B<n>-<short-name>.md`, numbered `B1`, `B2`… in the order of execution (fixed by ColletFrame, never asked), each naming its target, the `@FR` it serves, the changes, the conventions and rules it follows and when it is done. The `plan.explore` agent reads the targets' code; the `plan.check` agent checks requirements coverage, the conventions of each step's target (`common.md` and the case files that apply) and the application rules, and the plan is fixed until the check is clean. The skill also holds the rules for changing a plan: update existing steps first, add new ones at the end, renumber only when there is no other way.
- 1bd2808: The feature workflow gets its `review-fix` stage, which may repeat. The skill collects the review comments of every pull request of the task into `review-fix/comments-<n>.md` (`C1`, `C2`… across files; replies in a collected thread stay in its file, a new round goes to the next file), plans a fix for each, gets the plan approved, makes the fixes one by one or all at once with the `review-fix.fix` agent, pushes, answers every comment in its pull request as the git policy allows, and runs `update-kb.point` for every comment.
- 066fa81: Ways of working ship as workflow packages on top of the always-installed base skills (`@colletframe/skills`). The first one is the new npm package `@colletframe/workflow-feature`: its `workflow.json` lists the stages in order, the skill of each and when it counts as done, and its stage skills arrive with the next changes. `npx @colletframe/cli init --workflow <name>` (repeatable, default `feature`) chooses the packages; `npx @colletframe/cli workflow list | add <name> | remove <name>` changes them later. The choice is recorded in `colletframe.json` (`"workflows"`), `sync` installs the skills of the chosen packages only and writes each chain to `.colletframe/workflows/<name>.json`, tracked in the lock file. A package can build on another (`"extends"`). `task.new` records the workflow a task follows in its manifest, asking when several are installed. Migration `0006-workflows-in-config` installs `feature` in existing workspaces.

### Patch Changes

- 6c90b49: New skill `task.navigate` answers "where are we?" and "what's next?" for one task or for all active tasks. It reads the task's workflow from its manifest and the stages with their "done" conditions from `.colletframe/workflows/<workflow>.json`. It finds the first stage that is not done by checking the task folder, then shows that stage, what is still missing, the next skill and what waits for the human. For the workspace it shows a table of every active task. The stage is no longer stored: `task.new` and the feature stage skills stop writing `"stage"` to the manifest, and migration `0007-stage-derived` removes it from existing manifests. `review-fix` now names `collet.kb/rules/application/` for its fixes, like the other application stages.
- Updated dependencies [f3ccb0f]
- Updated dependencies [e59be37]
- Updated dependencies [267031b]
- Updated dependencies [7230144]
- Updated dependencies [db038f7]
- Updated dependencies [bb6508d]
- Updated dependencies [cf2ea89]
- Updated dependencies [846b6b8]
- Updated dependencies [6c90b49]
- Updated dependencies [db1b482]
- Updated dependencies [066fa81]
  - @colletframe/core@0.1.0-beta.3
  - @colletframe/skills@0.1.0-beta.3
