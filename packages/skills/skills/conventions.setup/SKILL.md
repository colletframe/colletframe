---
id: conventions.setup
title: Set up conventions sets
description: Use to bind targets to conventions sets (backend, frontend, mobile, devops) in conventions/, creating the sets when none fits — during onboarding or after a new target is connected.
tier: balanced
---

# Set up conventions

Conventions are predefined standards per direction, shared by the team: `conventions/<set>/`, committed to the workspace. Typical sets are `backend`, `frontend`, `mobile` and `devops`. Each target names its set in the `conventions` field of `colletframe.targets.json`. Conventions are not the same as rules: rules (`collet.kb/rules/`) are experience learned from the work.

## Steps

1. **Check yourself.** List the sets in `conventions/`. Do not ask the human what exists.
2. **Sets exist.** Propose a mapping: which target goes with which set, by the target's `kind` and the set's name. The human confirms or corrects it. Then ask whether some target needs a set that does not exist yet.
3. **No sets, or no fitting set for a target.** Propose set names by target kind — `backend`, `frontend`, `mobile`, `devops` (for `infra`). The human confirms or corrects them. Create each set from the template below. Fill in only what you can see in the targets mapped to it (language, framework, test tools, lint and format configs); leave the other sections as headings.
4. **Record the mapping.** Set `"conventions": "<set>"` on each target in `colletframe.targets.json`. A target the human wants to leave without a set gets no field.
5. **Commit.** New sets are shared: offer to commit them on a separate branch and open a pull request, so the next person to onboard finds them. Follow the git policy (`git.setup` skill).

Create sets only when a target has no fitting one. If everything exists, ask only about the mapping and whether anything new is needed.

## Template: `conventions/<set>/README.md`

```markdown
# <Set> conventions

Applies to: <kinds of targets, e.g. backend services>

## Stack
<languages, frameworks, versions seen in the targets>

## Code style
<formatter and linter configs and the rules they enforce>

## Testing
<test frameworks, where tests live, what must be covered>

## Structure
<how code is organised in folders and modules>

## Reviews
<what reviewers check in this direction>
```
