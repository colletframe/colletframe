---
id: task.reopen
title: Reopen a finished task
description: Use when a finished task has to be picked up again. Moves the task folder from tasks/archive/ back to tasks/active/ with the script shipped with this skill, and does nothing else.
tier: fast
---

# Reopen a task

Which folder a task is in is all that says whether it is finished. Reopening a task is only a move: `tasks/archive/<id>/` becomes `tasks/active/<id>/`, whole and unchanged.

Do not check the task, do not ask for a reason, and do not change any file of the task — not the manifest, not the requirements, not the knowledge base.

## Steps

1. **Find the task** in `tasks/archive/`. If the human describes it instead of naming it, look through the archived task folders and confirm the match; if several fit, ask which one.
2. **Move it** with the script shipped with this skill, from the workspace root:

   ```sh
   node <this skill's folder>/scripts/move-task.mjs reopen <id>
   ```

   The script moves the folder whole and uses `git mv` when git tracks it, so history follows the files. If it reports an error (no such task, or a task with that name is already active), tell the human and stop.
3. **Report** that the task is now in `tasks/active/<id>/`. Committing the move is a git action like any other: follow the git policy (`git.setup` skill).
