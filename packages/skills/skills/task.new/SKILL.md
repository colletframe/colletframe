---
id: task.new
title: Start a task
description: Use when the user wants to start work on a user story or task — from a Jira key, a Confluence or wiki page, or requirements given in the conversation. Creates the task folder in tasks/active/ with the source and the requirements in Gherkin.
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
4. **Create the folder:**

   ```
   tasks/active/<id>/
   ├── manifest.json
   └── requirements/
       ├── source.md              the requirements exactly as received, with the source link
       └── requirements.feature   all requirements of the task in Gherkin
   ```

   - `requirements/source.md` — a copy of the requirements as received, with the link or reference to the source. It is a copy on purpose: the task stays readable if the source changes or disappears. For a bug it also holds the steps to reproduce.
   - `manifest.json` — from the template below. `workflow` is the way of working the task follows, one of the `workflows` in `colletframe.json`: with one installed, use it; with several, ask the human which one. The stages of each workflow are in `.colletframe/workflows/<workflow>.json`.
5. **Write `requirements.feature`** from the template and the style guide below: the user story, the goal and what is out of scope in the `Feature` description; one `Rule` per capability or business rule; every scenario tagged `@FR-1`, `@FR-2`… Everything the source leaves unclear becomes an `@open` scenario with its question in the scenario description — never a guess. For a bug, the expected behaviour that fails today is a scenario tagged `@bug`.
6. **Check the file against the template:** exactly one `Feature` with the user story; every scenario has `When`, `Then` and a unique `@FR-<n>`; the Gherkin is valid.
7. **Check the file against the source**, in both directions. {{agent task-new.source-check}} The agent gets `source.md` and `requirements.feature` and returns each source statement with the tags that cover it, the gaps and the mismatches:
   - *coverage* — go through `source.md` statement by statement; each one is covered by a scenario (`@FR-<n>`), an `@open` scenario or the out-of-scope line. A statement covered by nothing is a gap.
   - *match* — every scenario has its basis in the source and says what the source says. A scenario with no basis, or one that contradicts or narrows the source, is a mismatch.

   Fix gaps and mismatches in the file and run the check again. Something you believe is needed but the source does not say is never added silently: it becomes an `@open` scenario with the question. The check passes when every statement is covered and nothing mismatches.
8. **Targets.** Read the product map, `collet.kb/knowledge/targets.md`, and propose the targets the task touches: for each, its `id` and why, from what the section says it holds and its links. A product may have dozens of targets; propose only those the requirements reach. The human confirms or corrects the set. Record the confirmed targets in the manifest by git remote (read it with `git remote get-url origin` in the target's path from `colletframe.targets.json`). Planning may still add or drop a target when it reads the code.
9. **Confirm.** Show the human the requirements, the result of the source check — each source statement with the tags that cover it — and the open questions. Record the answers in the scenarios and remove their `@open` tag; after any change to the file, run the source check again. The task is ready for the next stage when the check passes, the human confirms that everything from the source is in the file, and no `@open` scenario is left. Readiness is not recorded anywhere: the next stage's skill simply runs.

The task's requirements belong to the task, not to the knowledge base. If something general about the product comes up, propose it separately for `collet.kb/knowledge/` or the source of truth.

## Template: `manifest.json`

```json
{
  "manifestVersion": 1,
  "id": "<task id>",
  "title": "<one line>",
  "source": { "adapter": "<atlassian-mcp|local-wiki|manual>", "ref": "<key, page or 'conversation'>", "url": "<link, if any>" },
  "status": "active",
  "workflow": "<installed workflow, e.g. feature>",
  "created": "<YYYY-MM-DD>",
  "targets": [
    { "remote": "<git remote URL>", "branch": null, "pullRequest": null }
  ],
  "history": [
    { "date": "<YYYY-MM-DD>", "event": "created" }
  ]
}
```

## Template: `requirements/requirements.feature`

```gherkin
Feature: <what the task delivers, in a few words>
  As a <role>
  I want <capability>
  So that <benefit>

  Goal: <why this is needed, in one or two sentences>

  Out of scope: <what is explicitly not included>

  Background:
    Given <a state every scenario below starts from — optional>

  Rule: <one capability or business rule>

    @FR-1
    Scenario: <one behaviour>
      Given <the starting state>
      When <what a user, an operator or a calling system does>
      Then <what they observe, measurable>

    @FR-2
    Scenario Outline: <one behaviour over several inputs>
      When <action with <input>>
      Then <result with <output>>

      Examples:
        | input | output |
        | ...   | ...    |

  Rule: <a non-functional rule: speed, limits, security, compatibility>

    @FR-3
    Scenario: <the requirement as behaviour>
      Given <load or state>
      When <action>
      Then <a measurable result, e.g. "the page is shown within 1 second">

    @FR-4 @open
    Scenario: <behaviour that depends on an unanswered question>
      Open question: <the question>
      Given <...>
      When <...>
      Then <...>
```

The file has no tag on the `Feature`: it lives in the task folder, so it already belongs to the task, and `@FR` numbers start at 1 in every task. A requirement is referred to as `@FR-3` of the task.

## Gherkin style guide

- **Behaviour seen from outside.** A scenario says what a user, an operator or a calling system does and observes — not how the code does it. No classes, tables or endpoints unless they are what the caller sees.
- **One behaviour per scenario.** One `When`, and the `Then` that follows from it. Two behaviours are two scenarios.
- **Everything is a scenario,** including what is usually called non-functional: speed, limits, security, compatibility. Give it a measurable `Then`: a time, a count, a size, an error text.
- **`Rule`** groups the scenarios of one capability or business rule. Twenty capabilities are twenty `Rule` blocks in one file.
- **`Scenario Outline`** with `Examples` when the same behaviour holds for several inputs; do not copy a scenario to change one value.
- **`Background`** only for a state every scenario of the file starts from.
- **Tags:** every scenario has `@FR-<n>`. Numbers are never reused or renumbered: a new scenario gets the next number, a removed one leaves a gap. `@open` marks a scenario that waits for an answer; `@bug` the expected behaviour that fails today.
- **Concrete values** (`3 invoices`, `March 2026`) instead of vague ones (`some invoices`, `a period`).
- Keywords and text are in English, like every file in the workspace.
