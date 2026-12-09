---
id: update-kb.convention
title: Add a convention
description: Use when update-kb.point found a convention — how we write code, true for any code of a direction. Formulates it as one impersonal line, avoids duplicates, merges where it can and proposes the change; writes only after the human approves.
tier: balanced
---

# Add a convention

A convention says how we write code in one direction (backend, frontend, …), whatever the task. Conventions live in the conventions set of a target, `conventions/<set>/`: `common.md`, which is always read, and case files, each read only when its "Read when" condition holds. A convention is **one line in a list**: one short sentence in the imperative, no examples and no story. Keeping the conventions short and simple is one of the goals.

## Steps

1. **Choose the set.** Take the target the information came from and its `conventions` field in `colletframe.targets.json`. If the convention is about something narrower than the whole direction, choose the file: the case file whose "Read when" condition covers it (see the "Read also" table in `common.md`), otherwise `common.md`.
2. **Formulate** what is needed from the information, briefly: one imperative sentence. Steps 2–5 are bounded work: {{agent update-kb.write}} The agent gets the information and the set's files and returns the proposed lines, the duplicate it found or the lines to merge.
3. **Make it impersonal**: no specific cases, files, tasks, people or names of this application — only how we develop.
4. **Look for the same thing** in the whole set. If it is already there, add nothing and say where it is.
5. **Look for what can be merged**: whether the new convention and existing ones can become one simpler line, or whether an existing line can be sharpened instead of adding one.
6. **Propose the change** to the human: the file, the new or changed lines, and what is merged or removed, as a short before/after.
7. **Write it only after the human approves.** If the human changes the text, write their version.
8. **Watch the size.** If the file now has more than **40 conventions**, propose how to split it: which lines move to a new case file (its name and its "Read when" condition) or to a case file that already exists. Change the files and the "Read also" table only after the human approves.

Commit the change with the task's other workspace changes, as far as the git policy allows (`git.setup` skill).
