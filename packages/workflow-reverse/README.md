# @colletframe/workflow-reverse

ColletFrame workflow package for rewriting an existing system. It builds on `feature` and adds two stages before planning:

```
task.new → reverse → gap-analysis → plan → plan-review → implement → review-fix → docs → task.done
```

- `reverse` describes the behaviour of the legacy system that the task touches in Gherkin (`reverse/behaviour.feature`, scenarios `@L-<n>` with code references) and checks with an independent agent that every relevant place in the legacy code is covered (`reverse/coverage.md`).
- `gap-analysis` compares the new requirements (`@FR`) with the legacy behaviour (`@L`) in `gap/gap.md`; the human decides every mismatch, and approved decisions go into `requirements.feature`.
- `reverse.guide` keeps one guide per legacy target, `collet.kb/reverse/<target>.md`: what to watch while reverse engineering that system.

A target with `"role": "legacy"` is only read: no branches, commits or pull requests. Approved legacy behaviour is kept in `collet.kb/knowledge/legacy/<module>.feature` for later tasks.

Install with `npx @colletframe/cli init --workflow reverse` or `npx @colletframe/cli workflow add reverse`.

Part of [ColletFrame](https://github.com/colletframe/colletframe). Website and docs: [colletframe.web.app](https://colletframe.web.app), guides: [colletframe.web.app/guides](https://colletframe.web.app/guides). Licensed under Apache-2.0.
