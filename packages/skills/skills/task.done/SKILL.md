---
id: task.done
title: Finish a task
description: Use when the user says a task is finished, or when all of a task's pull requests are merged. Checks that it is really done and moves it from tasks/active/ to tasks/archive/.
tier: fast
---

# Finish a task

Only tasks in progress stay in `tasks/active/`. A finished task moves, whole, to `tasks/archive/`, where it stays as history and as context for later tasks.

## Steps

1. **Find the task** in `tasks/active/<id>/`. If the human did not name it and there are several, ask which one.
2. **Check that it is done.** Read `manifest.json` and check each target in it:
   - the pull request is merged (check through the hosting tool; if you cannot, ask the human);
   - the acceptance criteria in `requirements/requirements.md` are all met, or the human explicitly accepted the ones that are not.

   If something is not done, list it and ask whether to finish anyway. Finish only after an explicit yes, and record the reason in the history.
3. **Update the manifest:** `"status": "done"`, `"completed": "<YYYY-MM-DD>"`, and a history entry `{ "date": "<YYYY-MM-DD>", "event": "done" }`.
4. **Move the folder** from `tasks/active/<id>/` to `tasks/archive/<id>/` without changing its contents. Use `git mv` if the folder is tracked, so history follows it.
5. **Knowledge.** If the task changed how the product works, check whether `collet.kb/knowledge/` or the source of truth needs an update, and propose it.
6. **Report** what was checked and where the task now is. Commit the move as far as the git policy allows (`git.setup` skill).
