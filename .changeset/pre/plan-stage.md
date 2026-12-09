---
'@colletframe/workflow-feature': minor
---

The feature workflow gets its `plan` stage. The `plan` skill writes the implementation plan of a task as one file per step, `plan/B<n>-<short-name>.md`, numbered `B1`, `B2`… in the order of execution (fixed by ColletFrame, never asked), each naming its target, the `@FR` it serves, the changes, the conventions and rules it follows and when it is done. The `plan.explore` agent reads the targets' code; the `plan.check` agent checks requirements coverage, the conventions of each step's target (`common.md` and the case files that apply) and the application rules, and the plan is fixed until the check is clean. The skill also holds the rules for changing a plan: update existing steps first, add new ones at the end, renumber only when there is no other way.
