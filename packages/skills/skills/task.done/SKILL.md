---
id: task.done
title: Finish a task
description: Use when the user says a task is finished. Moves the task folder from tasks/active/ to tasks/archive/ with the script shipped with this skill, and does nothing else.
tier: fast
---

# Finish a task

Which folder a task is in is all that says whether it is finished. Finishing a task is only a move: `tasks/active/<id>/` becomes `tasks/archive/<id>/`, whole and unchanged.

Do not check whether the task is really done, do not ask for a reason, and do not change any file of the task — not the manifest, not the requirements, not the knowledge base.

## Steps

1. **Find the task** in `tasks/active/`. If the human did not name it and it is not clear which one is meant, list the active tasks and ask.
2. **Move it** with the script shipped with this skill, from the workspace root:

   ```sh
   node <this skill's folder>/scripts/move-task.mjs done <id>
   ```

   The script moves the folder whole and uses `git mv` when git tracks it, so history follows the files. If it reports an error (no such task, or the archive already has a folder with that name), tell the human and stop.
3. **Report** that the task is now in `tasks/archive/<id>/`. Committing the move is a git action like any other: follow the git policy (`git.setup` skill).
