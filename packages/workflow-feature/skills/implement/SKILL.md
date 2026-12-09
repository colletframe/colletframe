---
id: implement
title: Implement the plan
description: Use when a task's plan is ready (and reviewed) to be carried out, or to continue an implementation after a break. Does the plan steps B1, B2… in order, each by a separate agent, with the human confirming the work, then creates the pull requests.
tier: balanced
---

# Implement the plan

The plan steps `plan/B<n>-<short-name>.md` are carried out in the order of their numbers, each by a separate agent that gets only what the step needs. Progress lives in the step files themselves: a `Status:` line, `todo` or `done`. There is no separate progress file. After a break the work continues from the first step that is still `todo`.

Read the process rules (`collet.kb/rules/process/`) as always.

## Before the first step

1. **Ask the human how the work is confirmed** in this run (the next run asks again):
   - **step by step** — after every step the human sees it and confirms it before the next one starts;
   - **all at once** — the steps run one after another without stopping, and the human confirms all the changes together at the end.
2. **Branches.** Every target the steps change gets the task's branch, named and based as the git policy says (`branch.create` in `colletframe.git.json`; the `git.setup` skill asks if it has no level yet). Record the branch for that target in the manifest and set `"stage": "implement"`.

## One step

1. **Take the next step**: the first step file with `Status: todo`, in the order of the numbers.
2. **Do it with a separate agent.** {{agent implement.step}} The agent gets only:
   - the step file;
   - the scenarios of `requirements.feature` the step names in `Requirements`;
   - the conventions files the step lists (its target's `common.md` and the case files that apply) and the application rules in `collet.kb/rules/application/`;
   - the step's target: its local path from `colletframe.targets.json` and its task branch.

   It changes the code of the step's target as the step describes, and nothing beyond the step. When something in the step is unclear, it stops and returns the question instead of guessing; take the question to the human and give the answer back to the same agent.
3. **Check** the result against the step's "Done when": run what it says (tests, a build, a request) and read the diff.
4. **Confirm.** Step by step: show the human what the step changed and the result of the check, and ask whether the step is all right.
   - **Yes** — set `Status: done` in the step file, commit the step on the task branch as the git policy allows, and go on with the next step.
   - **No** — give the human's remarks back to the agent for the same step, then check and show it again. The next step does not start until the human confirms this one.

   All at once: run steps 1–3 for every step without stopping, then show all the changes and checks together. On a yes every step gets `Status: done`; remarks go back to the steps they concern, which are then shown again.

## When the plan turns out to be wrong

If a step shows that the plan itself is wrong — a step is missing, or a step has to be done differently — stop. Change the plan by the rules in "Changing the plan" of the `plan` skill: existing steps first, new steps at the end, renumbering only when there is no other way. Run the plan check again, then go on by the new plan. Steps already done and confirmed stay done.

## After the last step

When every step file has `Status: done`:

1. **Pull requests** — one for each target the steps changed, as `pr.create` in the git policy allows: `allow` — create it and report; `ask` — show what you will create and wait for a yes; `never` — prepare it and tell the human what to run. Push first, as `push` allows. The description links the task and the related pull requests in the other targets.
2. **Record** each pull request in the manifest and a history entry `{ "date": "<YYYY-MM-DD>", "event": "implemented; pull requests created" }`.
3. **Tell the human** that the `review-fix` skill can start as soon as the review comments are there.
