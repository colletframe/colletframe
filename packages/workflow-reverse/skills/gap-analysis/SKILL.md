---
id: gap-analysis
title: Compare the new requirements with the legacy behaviour
description: Use in the reverse workflow when the legacy behaviour of a task is described and confirmed. Compares every @FR with every @L in gap/gap.md, puts every mismatch to the human and applies the approved decisions to requirements.feature, so the plan works from one requirements file.
tier: balanced
---

# Compare the new requirements with the legacy behaviour

The new requirements (`@FR`) rarely say everything the old system does (`@L`), and sometimes they change it on purpose. This stage lines them up and leaves no difference to chance: the agent decides nothing that does not match, every such row goes to the human. Approved decisions are written into `requirements/requirements.feature`, so `plan` and every later stage work from that one file.

```
tasks/active/<id>/gap/
└── gap.md
```

## Steps

1. **Read** `requirements/requirements.feature` and `reverse/behaviour.feature`.
2. **Match them.** For each `@L`, find the `@FR` scenarios that describe the same behaviour; for each `@FR`, the `@L` behind it. Every `@L` and every `@FR` appears in at least one row.
3. **Write `gap/gap.md`** from the template. Fill `Decision` only for rows that match — "carried over as is". Leave it empty for every other row.
4. **Decide with the human,** row by row, for every row without a decision:

   | Case | The human decides |
   |---|---|
   | `@L` exists, no `@FR` covers it | carry it over, drop it, or the requirements are incomplete |
   | `@FR` exists, no `@L` behind it | new behaviour, or a mistake in the requirements |
   | `@FR` and `@L` differ | the new logic replaces the old one, or the difference is accidental |

   Record each decision in its row, with a word on why. Never decide one yourself, not even an obvious one.
5. **Apply the decisions to `requirements/requirements.feature`.** Show the human the change and write it after they approve:
   - legacy behaviour carried over, or requirements found incomplete: a new scenario with the next free `@FR` number that names its legacy behaviour in its description, for example `Carries over: @L-4`;
   - a difference that is accidental, or a mistake in the requirements: correct the `@FR` scenario and name the `@L` it now follows;
   - the new logic replaces the old one, new behaviour, or behaviour dropped: the requirements stay; the row says so.

   `@FR` numbers are never reused or renumbered. When every decision is applied, add `Applied: <YYYY-MM-DD>` at the end of `gap/gap.md`.
6. **Lessons for the guide.** A difference decided as accidental, or requirements found incomplete because something in the legacy was missed, may say something about reading the legacy system. Ask the human; for each lesson worth keeping, run the `reverse.guide` skill with it.
7. **Update the manifest:** add a history entry `{ "date": "<YYYY-MM-DD>", "event": "gap analysis: <n> rows, <m> decided by the human" }`. Commit with the task, as far as the git policy allows (`git.setup` skill).

The stage is done when every row has a decision and `requirements.feature` reflects them.

## Template: `gap/gap.md`

```markdown
# Gap analysis: <task title>

| # | Legacy | Requirements | Case | Decision |
|---|---|---|---|---|
| G1 | @L-1 | @FR-1 | match | carried over as is |
| G2 | @L-3 | — | legacy only | carry over: drafts are skipped in the new export too → @FR-7 |
| G3 | — | @FR-4 | requirements only | new behaviour: the export can be scheduled |
| G4 | @L-2 | @FR-2 | differ | the difference is accidental: round each line, as today → @FR-2 corrected |

Applied: <YYYY-MM-DD>
```

- Rows are numbered `G1`, `G2`, `G3`…
- `Case` is one of `match`, `legacy only`, `requirements only`, `differ`.
- `Decision` names the `@FR` the decision added or corrected, where there is one.
- `Applied:` is added only by step 5.
