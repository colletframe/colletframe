---
id: task.navigate
title: Find where a task stands
description: Use when the human or you need to know where a task stands and what comes next — after a break, before picking a task up, or for an overview of all active tasks. Derives the stage from the task folder and names the next skill; it never runs it.
tier: fast
---

# Find where a task stands

Answers two questions, **where are we?** and **what's next?**, for one task or for every task in `tasks/active/`.

The stage of a task is never stored. It is read from the task folder against the task's workflow, so the answer is always true to the files. Do not write the stage anywhere; a `stage` field left in an old manifest is ignored. Navigation only tells: the human starts the next stage.

## Finding the stage of a task

1. **Workflow.** Read `workflow` from `tasks/active/<id>/manifest.json`. A manifest without it follows the only installed workflow, or `feature` when several are installed (`workflows` in `colletframe.json`).
2. **Chain.** Read `.colletframe/workflows/<workflow>.json`: the stages in order, each with its skill and its `done` condition. If the file is missing, run `npx @colletframe/cli sync`; if the workflow is not installed, say so and stop.
3. **Check the stages in order.** Check each stage's `done` condition against the task folder; paths in the conditions are relative to it. The first stage whose condition does not hold is where the task is. Check by reading the files, never from memory of earlier work:
   - a file or folder named in the condition exists and is not empty;
   - `@open` scenarios — search `requirements/requirements.feature` for the tag;
   - plan steps — the `Status:` line of every `plan/B<n>-*.md`;
   - decisions and replies — every finding `R<n>` in `plan-review/review.md` has a filled decision, every comment `C<n>` in `review-fix/comments-*.md` has a reply;
   - pull requests — the targets in the manifest have a `pullRequest`.
4. **Repeating stages.** A stage marked `repeats` may come back after it was done. When later stages are done but new review comments exist on a pull request of the task (read them as the hosting tool in the git policy allows), the task is back at that stage.
5. **The last stage** of a task in `tasks/active/` is never done: `task.done` is what moves it to `tasks/archive/`.
6. **Stages before `task.new`** work before a task exists, such as `video.director` in the `video` workflow. For a task that has a folder they are done: start checking at `task.new`. When a `done` condition names a check command, such as `node .colletframe/vendor/video-check.mjs <task> <stage>`, run it: the stage is done when it passes.

## Before a task exists

If an installed workflow has stages before `task.new`, look at what they keep in the workspace. For `video`: a request in `wiki/content-plan.md` with `Status: approved` whose video has no task in `tasks/active/` or `tasks/archive/` is ready — next is `task.new` from that request's section; a request that is only `requested` waits for the person; with no request, next is `video.director`. Show these in the overview of all tasks, under `Not started`.

## For one task

Show:

```
<task id> — <title>
Workflow:   <workflow>
Stage:      <stage skill> (<n> of <total>)
Missing:    <what the done condition still lacks, e.g. "B3, B4 are todo">
Next:       run <skill>
Waiting for you:
- <each thing only the human can do, e.g. "R2, R4 in plan-review/review.md have no decision">
```

"Waiting for you" lists only what blocks on the human: `@open` scenarios with their questions, findings without a decision, plan steps waiting for confirmation, review comments without a reply, pull requests to merge. Leave the section out when nothing waits.

## For the workspace

When no task is named, go through every folder in `tasks/active/` and show one table, the tasks waiting for the human first:

| Task | Workflow | Stage | Next step | Waiting for the human |
|---|---|---|---|---|
| `<id>` | `<workflow>` | `<stage>` (`<n>/<total>`) | `<skill>` | `<short note, or —>` |

Below it, under `Not started`, list what the stages before `task.new` have ready (see "Before a task exists"), for example `Install — approved request, next: task.new`.

Offer to show the details of any task.
