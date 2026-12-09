---
id: plan-review
title: Review the plan independently
description: Use when a task's plan is written and needs an independent review before implementation. A separate agent that did not write the plan reads only the artifacts and writes its findings to plan-review/review.md; the human decides on each.
tier: balanced
---

# Review the plan independently

A fresh agent that did not write the plan and does not see the conversation in which it was written does not share the blind spots of the one that wrote it. It studies the plan and writes down what should be changed or added: risks, points nobody thought of, things that were forgotten. The review **changes nothing**; it only writes its findings:

```
tasks/active/<id>/plan-review/
└── review.md
```

## Steps

1. **Collect the artifacts**, and only them:
   - `requirements/requirements.feature`;
   - the plan step files `plan/B<n>-<short-name>.md`;
   - the conventions sets of the affected targets and the application rules in `collet.kb/rules/application/`;
   - the local paths of the affected targets from `colletframe.targets.json`, for reading their code.
2. **Run the review.** {{agent plan-review.review}} Give the agent the artifacts above and nothing from this conversation. It reads the code only and changes nothing. It looks for:
   - requirements the steps meet only in part, or differently from what the scenario says;
   - edge cases and failures the steps do not handle: empty data, limits, errors, concurrency, security;
   - effects outside the plan: other code that uses what a step changes, data migration, compatibility;
   - steps in the wrong order, or a step that cannot be done and checked on its own;
   - anything else that may go wrong.

   It returns its findings in the table of the template below, with the `Decision` column empty.
3. **Write `plan-review/review.md`** from the template with the findings as returned. If there are none, write the table header and one line saying so.
4. **Decide with the human.** Go through the findings one by one; record each decision in the table: accepted or rejected, with a word on why.
5. **Apply the accepted findings** — never inside this skill. Either run the `plan` skill again with the accepted findings as input, or apply them in this session as a separate round of fixes following "Changing the plan" in the `plan` skill: existing steps first, new steps at the end, renumbering only when there is no other way, with renamed steps updated in `review.md`. The plan checks then run again.
6. **Update the manifest:** `"stage": "plan-review"` and a history entry `{ "date": "<YYYY-MM-DD>", "event": "plan reviewed: <n> findings, <m> accepted" }`. Commit with the task, as far as the git policy allows (`git.setup` skill).

## Template: `plan-review/review.md`

```markdown
# Plan review: <task title>

| # | Steps | Finding | Why it matters | Proposal | Decision |
|---|---|---|---|---|---|
| R1 | B2 | Draft invoices created during the export are not handled | The export may contain an invoice that is still being edited | Read the invoices in one transaction | |
| R2 | — | Nothing limits how often the export can be run | A user can load the database with repeated exports | Add a step: limit exports per user | |
```

- Findings are numbered `R1`, `R2`, `R3`… — fixed by ColletFrame, like the plan steps.
- `Steps` names the plan steps a finding concerns, or `—` when it is something the plan does not have at all.
- `Decision` is filled in with the human: `accepted` or `rejected`, with a word on why.
