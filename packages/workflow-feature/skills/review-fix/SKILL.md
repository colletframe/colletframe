---
id: review-fix
title: Work through review comments
description: Use when the human has reviewed a task's pull requests and left comments asking for changes. Collects the comments into review-fix/comments-<n>.md, plans the fixes, gets them approved, makes them, pushes, answers every comment and learns from each.
tier: balanced
---

# Work through review comments

Starts after the human has reviewed the pull requests of the task and left comments. A task with several targets has several pull requests; their comments are kept together.

```
tasks/active/<id>/review-fix/
├── comments-1.md
└── comments-2.md
```

## Steps

1. **Collect the comments** of every pull request in the manifest — review comments on lines and general ones — through the hosting tool in the git policy (`hosting` in `colletframe.git.json`).
   - A new reply in a thread that is already in a file goes into that file, to that comment's row.
   - Comments outside every thread already collected — a new round of review — go into a new file, `comments-<next number>.md`, from the template below.
   - Comments are numbered `C1`, `C2`… across all the files, so every id is unique in the task. Write each comment as it was written.
2. **Plan the fixes**: for every comment, what will be done about it, in the `Fix` column. A comment that needs no change gets a reason instead.
3. **Approve.** Show the human the table and get the plan approved, or corrected. Nothing is changed before the approval.
4. **Fix.** Ask the human: one by one, each fix shown and confirmed before the next, or all at once and shown together. Make each approved fix with a separate agent: {{agent review-fix.fix}} The agent gets the comment, the approved fix, the files it concerns, the conventions of the target (`common.md` and the case files that apply) and the application rules in `collet.kb/rules/application/`, and changes only what the fix says. Check each fix, show it as agreed, and commit it on the pull request's branch.
5. **Push** the fixes to each pull request's branch, as `push` in the git policy allows.
6. **Answer every comment** in its pull request, saying what exactly was done about it, as `pr.comment` in the git policy allows. Write the posted text into the `Reply` column.
7. **Learn from it.** Run the `update-kb.point` skill once for every comment, with the comment and what was done about it.
8. **Update the manifest**: add a history entry `{ "date": "<YYYY-MM-DD>", "event": "review comments C<first>–C<last> answered" }`.

The stage may repeat: each new round of comments goes through the same steps.

## Template: `review-fix/comments-<n>.md`

```markdown
# Review comments: <task title>

| # | Pull request | Where | Comment | Fix | Reply |
|---|---|---|---|---|---|
| C1 | <link> | src/export.ts:42 | <the comment as written> | <what will be done> | <what was done, as posted> |
| C2 | <link> | general | … | … | … |
```

- `Where` is the file and line, or `general`.
- `Fix` is filled in at step 2 and approved at step 3; `Reply` at step 6, with the text posted in the pull request.
