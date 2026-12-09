---
id: plan
title: Plan the implementation
description: Use when a task's requirements are confirmed and it needs an implementation plan, or when accepted plan-review findings have to be applied to the plan. Writes one file per step, plan/B<n>-<short-name>.md, and checks the plan against the requirements, conventions and rules.
tier: balanced
---

# Plan the implementation

The plan says how the requirements of a task will be implemented, as a numbered list of steps in the order they are done. It lives in the task folder, one file per step and nothing else:

```
tasks/active/<id>/plan/
├── B1-add-export-endpoint.md
├── B2-filter-draft-invoices.md
└── B3-export-button.md
```

Start when `requirements/requirements.feature` has no `@open` scenario. Read the process rules (`collet.kb/rules/process/`) as always.

## Step ids and file names

These are fixed by ColletFrame and the same in every workspace. Never ask the human about them.

- Steps are `B1`, `B2`, `B3`… in the order they are done, starting at `B1` in every task. The letter only marks a plan step; it does not stand for a kind of target.
- A step's file is `B<n>-<short-name>.md`; the short name says what the step does, in a few lowercase English words joined by hyphens.
- One step is one unit of work that can be done and checked on its own: one endpoint, one screen, one migration. Five endpoints are five steps, whatever repositories they are in.
- Every step file starts with `Status: todo`; the `implement` stage sets it to `done`.

## Steps

1. **Read the task:** `requirements/requirements.feature`, the manifest's targets and the product map (`collet.kb/knowledge/`).
2. **Explore the code** of the affected targets. {{agent plan.explore}} The agent gets the requirements and the targets' local paths from `colletframe.targets.json`, reads the code only, and returns what the plan needs: the modules, files, endpoints and tables the requirements touch, and how similar things are done there today.
3. **Write the steps** from the template below, one file per step, in the order they are done. Each step names its target (the local id from `colletframe.targets.json`), the `@FR` requirements it serves, the changes, the conventions and rules it follows, and how to check it is done.
4. **Check the plan.** {{agent plan.check}} The agent gets the requirements, the step files, the conventions sets of the steps' targets and `collet.kb/rules/application/`, and returns:
   - **coverage** — every `@FR` in `requirements.feature` with the steps whose `Requirements` line names it; an `@FR` with no step is a gap;
   - **conventions** — for every step, the conventions set of its target: `common.md` always, and the case files whose "Read when" condition holds for the step (see the "Read also" table); a step that goes against a convention;
   - **rules** — the application rules that apply to a step and whether it follows them.

   Fix what it finds in the step files: a gap becomes a new step, or a question for the human if you cannot tell how to meet it; a step that goes against a convention or a rule is changed; the conventions and rules that shape a step are listed in its "Conventions and rules". Run the check again until it is clean.
5. **Show the human** the steps in order, every `@FR` with the steps that cover it, and any open questions. The coverage is shown, not stored: the step files already hold it.
6. **Update the manifest:** `"stage": "plan"` and a history entry `{ "date": "<YYYY-MM-DD>", "event": "plan written" }`. Commit the plan with the task, as far as the git policy allows (`git.setup` skill).

The point of the checks is to fix in the plan what was already solved once in the project, not to find it again in the code or in review.

## Changing the plan

When the plan changes — accepted `plan-review` findings, or the human asks for a change:

1. **Update existing steps first.** A change that fits into an existing step changes that step; its number stays.
2. **Add new steps at the end** when the order allows it: a new step gets the next number.
3. **Renumber only when there is no other way**: a new step has to be done before an existing one and cannot be folded into any step. Then it takes its place in the order, the following steps move up by one, their files are renamed, and every reference to a renamed step in `plan-review/review.md` is updated.

Then run the check of step 4 again on the changed plan.

## Template: `plan/B<n>-<short-name>.md`

```markdown
# B1. Add the export endpoint

- Status: todo
- Target: <target id>
- Requirements: @FR-1, @FR-2

## Changes
<modules, files, endpoints, tables>

## Conventions and rules
- conventions/<set>/<file> — <what the step does because of it>
- collet.kb/rules/application/<file> — <what the step does because of it>

## Done when
<how to check that the step is done>
```
