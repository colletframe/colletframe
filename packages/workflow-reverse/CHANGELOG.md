# @colletframe/workflow-reverse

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

- efa799f: A new workflow package, `reverse` (`@colletframe/workflow-reverse`), for rewriting an existing system. It builds on `feature`: task.new → reverse → gap-analysis → plan → plan-review → implement → review-fix → docs → task.done. Install it with `init --workflow reverse` or `workflow add reverse`.
  
  - `reverse` describes the legacy behaviour the task touches in `reverse/behaviour.feature` (`@L-<n>` scenarios with code references, reusing `collet.kb/knowledge/legacy/`), and an independent agent maps every relevant place in the legacy code to them in `reverse/coverage.md`; the stage is done when nothing is uncovered or `@open` and the human has confirmed it. Approved behaviour is kept in `collet.kb/knowledge/legacy/<module>.feature`.
  - `gap-analysis` compares `@FR` with `@L` in `gap/gap.md`; every mismatch is decided by the human, and approved decisions go into `requirements.feature` as `@FR` that name their `@L`.
  - `reverse.guide` keeps one guide per legacy target, `collet.kb/reverse/<target>.md` (where behaviour lives, entry points, watch for, ignore, known quirks), read by both reverse agents: first fill, one lesson at a time, revision; it writes only after the human approves and is kept apart from rules, conventions and `update-kb`.
  - Two new delegated agents: `reverse.scan` (`balanced`) and `reverse.check` (`deep`), listed by `models.setup`.
  - A target can have `"role": "legacy"`: `target.add` asks for it when the reverse workflow is installed, `doctor` checks it, and the instructions of every workspace say the agent only reads such a target.

### Patch Changes

- Updated dependencies [b31e365]
- Updated dependencies [f77f3c0]
- Updated dependencies [efa799f]
- Updated dependencies [0983097]
  - @colletframe/core@0.1.0-beta.4
  - @colletframe/skills@0.1.0-beta.4
