---
id: docs
title: Document the task visually
description: Use when a task's implementation and review fixes are done and it needs its documentation page — one HTML page with diagrams that explains what changed, why and how, at a high level. Writes docs/docs.md and builds docs/index.html.
tier: balanced
---

# Document the task visually

The reader is someone in the role of an architect: after looking through the page they know what happened, why, how it solved the problem and how it is implemented at a high level. All the documentation of a task is one page:

```
tasks/active/<id>/docs/
├── docs.md       the source: text and Mermaid diagrams
└── index.html    the page the human opens
```

You write `docs.md`; `index.html` is built from it by this skill's script and template, which come with the skill. The page loads the workspace's one copy of Mermaid, `.colletframe/vendor/mermaid.min.js`, so it opens offline and Mermaid is not copied into tasks. Nothing has to be installed: the script needs only Node.js. The page is styled with the ColletFrame brand assets in the skill's `brand/` folder (style, diagram theme, icons and tokens, see `brand/LICENSE.md`); the script puts them inline, so the page is one file and marked as made with ColletFrame.

## Steps

1. **Write `docs/docs.md`.** {{agent docs.diagrams}} The agent gets the task's artifacts — `requirements/requirements.feature`, `plan/`, `plan-review/review.md`, `review-fix/` — and the diffs of its pull requests, and writes `docs.md` in the structure below with the diagrams of the table.
2. **Build the page:** `node <this skill's folder>/scripts/build-docs.mjs tasks/active/<id>`. It writes `docs/index.html`. If it warns that Mermaid is missing, run `npx @colletframe/cli sync`.
3. **Show the human** the page (`docs/index.html`) and change `docs.md` as they ask, then build again.
4. **Update the manifest:** add a history entry `{ "date": "<YYYY-MM-DD>", "event": "documentation written" }`. Commit `docs/` with the task, as far as the git policy allows (`git.setup` skill).

## Diagrams

Diagrams 1, 2 and 8 are made for every task; the others only when the "When" column holds.

| # | Diagram | Answers | When |
|---|---|---|---|
| 1 | **Overview** — the problem, the solution in a few sentences, links to the flows and diagrams below | what happened and why | always |
| 2 | **Sequence diagram per flow** — the participants (user, frontend, backend, external systems) and the messages between them | how each piece of functionality works | always |
| 3 | **Component map** — the targets, services and modules involved, the added or changed ones highlighted | where the change sits in the system | the task changes more than one component |
| 4 | **Before and after** — the same component map before the task and after it | what the task changed in the architecture | a component, a link or a dependency was added, removed or moved |
| 5 | **Data model** — the entities and relations added or changed | what is stored and how | the task changes stored data |
| 6 | **State diagram** — the states of an entity and the transitions | how an entity's lifecycle works | the task adds or changes a status or lifecycle |
| 7 | **Decision flow** — a flowchart of a business rule's branches, error paths included | how a complex rule decides | a rule has several branches or error paths |
| 8 | **Requirements to implementation** — each `@FR` linked to the plan steps `B<n>` and the components that implement it | how the solution covers the problem | always |
| 9 | **Key decisions** — the choices made, the alternatives, and the review findings `R<n>` that shaped them | why it is built this way | the plan or its review made a choice that is not obvious |
| 10 | **Interface changes** — endpoints, events, messages or screens added or changed | what other systems and people now see | the task changes an interface |
| 11 | **Deployment** — where the parts run and how they connect | how it runs | the task changes infrastructure |

Every diagram stays high-level: the main participants and messages, as much as a person can take in without strain. Leave out details that do not change the picture.

## Structure of `docs/docs.md`

The page's navigation is built from the `##` sections, and the `###` flows under "Flows" are listed in it so the reader clicks a flow and sees how it works.

````markdown
# <task title>

## Overview
<the problem, and the solution in a few sentences>

## Flows

### <flow name>
<one sentence>

```mermaid
sequenceDiagram
  actor User
  User->>Frontend: …
```

## Requirements to implementation

```mermaid
flowchart LR
  FR1["@FR-1 …"] --> B1["B1 …"] --> API["api: …"]
```

## <another diagram of the table, when its condition holds>
````

The script understands headings, paragraphs, lists, tables, code blocks and `mermaid` blocks, with `code`, **bold** and links inside text.
