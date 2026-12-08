---
id: task.new
title: Start a task
description: Use when the user wants to start work on a user story or task — from a Jira key, a Confluence or wiki page, or requirements given in the conversation. Creates the task folder in tasks/active/.
tier: balanced
---

# Start a task

One task is one user story. Each task is worked on in its own folder, `tasks/active/<id>/`, and every later stage writes its artifacts there. Onboarding must be done first: if `colletframe.targets.json` or `colletframe.knowledge.json` is missing, run the `onboarding` skill. If `colletframe.tasks.json` is missing, run the `tasks.setup` skill before the first task.

## Steps

1. **Get the requirements.** Initial or complete — both are fine, they will be refined later. The human gives them as:
   - a key or link in the source of truth (a Jira issue, a Confluence page): fetch the text yourself through the adapter in `colletframe.knowledge.json`;
   - a page of the local wiki: read it;
   - text in the conversation.
2. **Check for a duplicate.** Look in `tasks/active/` and `tasks/archive/` for a task with the same source. If one is archived, offer the `task.reopen` skill instead. If the tracker shows someone else assigned to the issue, tell the human before going on.
3. **Name the task** the way `colletframe.tasks.json` says. The team chose it; follow it and do not judge it.
   - **Build the id** from `id.pattern`, replacing each placeholder and keeping any other text as written:
     - `{key}` and `{number}`: with `fromTracker: keep` and a tracker issue, the issue's own key and number (`BILL-123`); otherwise `key` from the file and the next workspace number, padded to `number.padding` digits.
     - `{slug}`: a short name for the task — propose a few lowercase English words joined by hyphens.
     - `{date}`: today's local date, `YYYYMMDD`.
   - **Next workspace number:** the largest number found after `<key>-` in the folder names of `tasks/active/` and `tasks/archive/` and in the task branches on the workspace remote (`git ls-remote --heads origin '<key>-*'`), plus one; `1` if there is none. If the remote cannot be reached, use the local folders only and tell the human so.
   - With `pattern: null`, propose a name.
   - **Show the id** and let the human accept it or type another one. With `fromTracker: own`, record the tracker id in the manifest's `source.ref`.
   - Only the file system sets limits: if `tasks/active/<id>/` or `tasks/archive/<id>/` already exists, never overwrite it — say so and ask for another name; if the name cannot be a folder name on this system, say why and ask for another.

   The id never changes after the task is created: its folder and branches are named after it. If the scope changes later, the manifest's `title` changes, not the id.
4. **Create the folder** from the templates below:

   ```
   tasks/active/<id>/
   ├── manifest.json
   └── requirements/
       ├── source.md
       └── requirements.md
   ```

   - `source.md` — the requirements exactly as received, with the link or reference to the source.
   - `requirements.md` — the requirements analysed and laid out in the template's structure. Do not invent requirements: anything unclear goes to "Open questions".
5. **Targets.** From the requirements and the product map (`collet.kb/knowledge/`), list the targets the task probably affects in the manifest, by git remote. This is a first guess; planning refines it.
6. **Confirm.** Show the human the structured requirements and the open questions, and ask them to confirm the task is understood correctly. Record the answers in `requirements.md`.

The task's requirements belong to the task, not to the knowledge base. If something general about the product comes up, propose it separately for `collet.kb/knowledge/` or the source of truth.

## Template: `manifest.json`

```json
{
  "manifestVersion": 1,
  "id": "<task id>",
  "title": "<one line>",
  "source": { "adapter": "<atlassian-mcp|local-wiki|manual>", "ref": "<key, page or 'conversation'>", "url": "<link, if any>" },
  "status": "active",
  "stage": "requirements",
  "created": "<YYYY-MM-DD>",
  "targets": [
    { "remote": "<git remote URL>", "branch": null, "pullRequest": null }
  ],
  "history": [
    { "date": "<YYYY-MM-DD>", "event": "created" }
  ]
}
```

## Template: `requirements/requirements.md`

```markdown
---
id: <task id>.requirements
type: requirements
status: draft
---

# <Title>

## Goal
<why this is needed, in one or two sentences>

## User story
As a <role>, I want <capability>, so that <benefit>.

## Acceptance criteria
- [ ] <observable, testable criterion>

## Scope
In: <what is included>
Out: <what is explicitly not included>

## Affected targets
- <target remote>: <what probably changes>

## Open questions
- <question> — <answer, once given>
```
