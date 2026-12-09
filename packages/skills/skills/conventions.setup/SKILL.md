---
id: conventions.setup
title: Set up conventions sets
description: Use to bind targets to conventions sets (backend, frontend, mobile, devops) in conventions/, creating the sets when none fits — during onboarding or after a new target is connected.
tier: balanced
---

# Set up conventions

Conventions are predefined standards per direction, shared by the team: `conventions/<set>/`, committed to the workspace. They say how we write code, whatever the task. Typical sets are `backend`, `frontend`, `mobile` and `devops`. Each target names its set in the `conventions` field of `colletframe.targets.json`. Conventions are not the same as rules: rules (`collet.kb/rules/`) are experience learned from the work.

## Steps

1. **Check yourself.** List the sets in `conventions/`. Do not ask the human what exists.
2. **Sets exist.** Propose a mapping: which target goes with which set, by the target's kind in the product map and the set's name. The human confirms or corrects it. Then ask whether some target needs a set that does not exist yet.
3. **No sets, or no fitting set for a target.** Propose set names by target kind (the `Kind:` of the target in the product map, `collet.kb/knowledge/targets.md`) — `backend` (also for `microservice`), `frontend`, `mobile`, `devops` (for `infra`). The human confirms or corrects them. Create each set as a folder with `common.md` from the template below. Write as conventions only what you can see in the targets mapped to it (language, framework, test tools, lint and format configs), one line each; leave a heading with no lines rather than guess. Create case files only when the targets clearly have such a part.
4. **Record the mapping.** Set `"conventions": "<set>"` on each target in `colletframe.targets.json`. A target the human wants to leave without a set gets no field.
5. **Commit.** New sets are shared: offer to commit them on a separate branch and open a pull request, so the next person to onboard finds them. Follow the git policy (`git.setup` skill).

Create sets only when a target has no fitting one. If everything exists, ask only about the mapping and whether anything new is needed.

## How a set is built

A set is a folder of short lists: `common.md`, which is always read, and case files, each read only when its condition holds for the work.

```
conventions/<set>/
├── common.md            always read
├── database.md          read when the work reads or writes the database
└── rest-api.md          read when the work adds or changes a REST endpoint
```

- A convention is **one line in a list**: one short sentence in the imperative, no examples and no story. A list may be grouped under a few headings.
- `common.md` has a "Read also" table with every case file and when to read it. Every case file starts with a "Read when" line.
- New conventions are added later from the work, through the `update-kb.convention` skill, which also proposes a split when a file passes 40 conventions.

## Template: `conventions/<set>/common.md`

```markdown
# <Set> conventions

Applies to: <targets of this set>

## Read also

| File | Read when |
|---|---|

## Code
- <one short imperative sentence>

## Testing
- <one short imperative sentence>
```

## Template: a case file, `conventions/<set>/<case>.md`

```markdown
# <Case>

Read when: <the condition, e.g. the work reads or writes the database>

- <one short imperative sentence>
```
