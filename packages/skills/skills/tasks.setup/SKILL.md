---
id: tasks.setup
title: Choose how tasks are named
description: Use when colletframe.tasks.json is missing (onboarding runs it after the source of truth; task.new runs it before the first task), or when the team wants to change how tasks are named.
tier: balanced
---

# Choose how tasks are named

How tasks are named is the team's choice. ColletFrame records the choice in `colletframe.tasks.json` in the workspace root and `task.new` follows it. The file is **shared and committed**: one workspace, one way of naming tasks. ColletFrame does not restrict the choice; it only suggests good practice.

## Steps

1. **Check yourself.** If `colletframe.tasks.json` exists, do not ask again: show the current choice and stop, unless the human asked to change it.
2. **Read the source of truth** in `colletframe.knowledge.json`: with a tracker (`atlassian-mcp`) suggest `fromTracker: keep`, so a task id is the same here and in the tracker.
3. **Offer the presets** with an example each, and recommend the first:

   | Preset | Pattern | Example |
   |---|---|---|
   | Key, number and name (recommended) | `{key}-{number}-{slug}` | `CF-7-task-id-format` |
   | Key and number | `{key}-{number}` | `CF-7` |
   | Date and name | `{date}-{slug}` | `20261208-task-id-format` |
   | Free | `null` | the human names each task |
   | Custom | any text with placeholders | — |

   Placeholders: `{key}` — the tracker's project key, or `key` from the file; `{number}` — the tracker's issue number, or the next workspace number; `{slug}` — a short name the agent proposes and the human confirms; `{date}` — the local date of the person creating the task, `YYYYMMDD`. Any other text in a pattern is kept as written.
4. **Explain the suggestions once**, without enforcing them:
   - **unique** ids: a number or a tracker key makes every task easy to refer to;
   - **one format** for all tasks in the workspace;
   - **tracker numbers** when there is a tracker (`fromTracker: keep`);
   - names that work as a folder and a git branch name: Latin letters, digits and `-`, in English like every file in the workspace.
5. **Ask only what the chosen preset needs:** the workspace `key` when the pattern has `{key}` (propose a short uppercase key from the product name); `number.padding` when it has `{number}` (`0` — `7`, `3` — `007`); `fromTracker` when there is a tracker.
6. **Warn once, then accept.** If the chosen pattern can repeat (for example `{key}` alone or `{date}` alone) or can produce characters git or the file system dislike, say so in one sentence and record the choice anyway.
7. **Write the file** from the template, with only the fields the choice needs, and offer to commit it on a separate branch with a pull request, following the git policy (`git.setup` skill).

## Template: `colletframe.tasks.json`

```json
{
  "tasksVersion": 1,
  "id": {
    "pattern": "{key}-{number}-{slug}",
    "key": "CF",
    "number": { "padding": 0 },
    "fromTracker": "keep"
  }
}
```

| Field | What it sets |
|---|---|
| `pattern` | how an id is built from the placeholders and literal text; `null` — no pattern, the human names every task |
| `key` | the text used for `{key}` when the task has no tracker id |
| `number.padding` | `0` — `7`; `3` — `007` |
| `fromTracker` | `keep` — a tracker issue keeps its own key and number (`BILL-123`); `own` — `{key}` and `{number}` always come from this file, and the tracker id is stored only in the task manifest |
