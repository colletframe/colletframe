---
id: task.new
title: Start a task
description: Use when the user wants to start work on a user story or task — from a Jira key, a Confluence or wiki page, or requirements given in the conversation. Creates the task folder in tasks/active/.
tier: balanced
---

# Start a task

One task is one user story. Each task is worked on in its own folder, `tasks/active/<id>/`, and every later stage writes its artifacts there. Onboarding must be done first: if `colletframe.targets.json` or `colletframe.knowledge.json` is missing, run the `onboarding` skill.

## Steps

1. **Get the requirements.** Initial or complete — both are fine, they will be refined later. The human gives them as:
   - a key or link in the source of truth (a Jira issue, a Confluence page): fetch the text yourself through the adapter in `colletframe.knowledge.json`;
   - a page of the local wiki: read it;
   - text in the conversation.
2. **Check for a duplicate.** Look in `tasks/active/` and `tasks/archive/` for a task with the same source. If one is archived, offer the `task.reopen` skill instead. If the tracker shows someone else assigned to the issue, tell the human before going on.
3. **Name the task** after the source, so it can be found in both places:
   - Atlassian: `<KEY>-<short-name>`, for example `BILL-123-invoice-export`;
   - local wiki: the page name, for example `invoice-export`;
   - manual: `US-<nnn>-<short-name>`, with the next free number across `tasks/active/` and `tasks/archive/`, for example `US-007-invoice-export`.

   The short name is lowercase words joined by hyphens. Propose it; the human confirms.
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
