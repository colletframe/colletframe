---
'@colletframe/core': minor
---

Rules learned from the work are split into two folders: `collet.kb/rules/process/` (how we work — followed all the time) and `collet.kb/rules/application/` (what the application uses or does — read by the stages that deal with the application). The generated `CLAUDE.md` tells the agent to read the process rules at the start of every session and to say which kind a proposed rule is. Migration `0003-rules-folders` creates both folders and moves nothing; `doctor` warns (`CF_RULES_UNSORTED`) while a rule lies directly in `collet.kb/rules/`, with the hint to sort them with the human's approval.
