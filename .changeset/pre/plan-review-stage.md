---
'@colletframe/workflow-feature': minor
---

The feature workflow gets its `plan-review` stage. A separate `plan-review.review` agent that did not write the plan and gets only the requirements, the plan steps, the conventions and application rules and the targets' code (read only) looks for partly met requirements, unhandled edge cases and failures, effects outside the plan and wrong step order. Its findings `R1`, `R2`… go to `plan-review/review.md`; the human decides on each, and accepted findings are applied by running `plan` again or as a separate round of fixes — never by the review itself.
