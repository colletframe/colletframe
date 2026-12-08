---
id: task.reopen
title: Reopen a finished task
description: Use when a finished task has to be picked up again — a bug was found or the requirements grew. Moves it from tasks/archive/ back to tasks/active/ and keeps its history.
tier: fast
---

# Reopen a task

## Steps

1. **Find the task** in `tasks/archive/<id>/`. If the human describes it instead of naming it, search the archived manifests and requirements and confirm the match.
2. **Ask why** it is reopened, in one sentence, and from which stage work continues (for example requirements, if they grew; implementation, for a bug).
3. **Move the folder** from `tasks/archive/<id>/` back to `tasks/active/<id>/` (`git mv` if tracked). Delete nothing: the artifacts of the previous cycle stay as they are.
4. **Update the manifest:** `"status": "active"`, `"stage": "<stage to continue from>"`, remove `completed`, and add a history entry `{ "date": "<YYYY-MM-DD>", "event": "reopened", "reason": "<why>" }`. Each target's merged pull request stays recorded; new work gets a new branch and pull request.
5. **New requirements.** If the requirements grew, add them to `requirements/source.md` under a dated heading and update `requirements/requirements.md`, marking what is new.
6. **Report** where the task is and what comes next. Commit the move as far as the git policy allows (`git.setup` skill).
