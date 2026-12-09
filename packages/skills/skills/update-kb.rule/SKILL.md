---
id: update-kb.rule
title: Add a rule
description: Use when update-kb.point found a rule — what this application uses or does, or how this project works. Chooses process or application, formulates it briefly, checks it is not already there and proposes it; writes only after the human approves.
tier: balanced
---

# Add a rule

A rule is tied to this application or to this project's way of working: without the specific thing it says nothing. Rules live in `collet.kb/rules/`, one rule per file, in two folders:
- `process/` — how we work: a problem met during the work and how to avoid it, in the workflow, the tools, git, the environment or the agent's own behaviour. Followed all the time.
- `application/` — what the application uses or does: a technology, an approach, a library, a small piece of business logic. Read by the stages that deal with the application.

## Steps

1. **Choose the folder**: `process/` or `application/`, by the description above.
2. **Formulate** the rule briefly in the format below. Steps 2–3 are bounded work: {{agent update-kb.write}} The agent gets the information and the rules in both folders and returns the proposed rule or the rule that already says it. The format: a title, the rule itself in one to three imperative sentences, and why. No names of people, no task ids — only the substance.
3. **Check whether it is needed**: read the rules in both folders. If the same rule is already there, add nothing and say which file has it; if an existing rule only needs a sharper sentence, propose that change instead of a new file.
4. **Propose** the rule to the human: the folder, the file name and the text.
5. **Write it only after the human approves**, straight to `collet.kb/rules/<folder>/<short-name>.md`. If the human changes the text, write their version.

Commit the change with the task's other workspace changes, as far as the git policy allows (`git.setup` skill).

## Template: `collet.kb/rules/<process|application>/<short-name>.md`

```markdown
# <the rule in a few words>

<the rule: one to three imperative sentences>

Why: <the problem met, or the reason this is so>
```

The file name is a few lowercase English words joined by hyphens.
