---
'@colletframe/core': minor
'@colletframe/skills': minor
---

The project learns from its work through three new skills. `update-kb.point` decides whether one lesson — a review comment, or an unexpected problem solved in a session — is a convention, a rule or nothing to learn, by whether it can be made impersonal. `update-kb.convention` writes a convention as one short imperative line to the right file of the target's conventions set, looks for duplicates and lines to merge, and proposes a split when a file passes 40 conventions. `update-kb.rule` writes a rule to `collet.kb/rules/process/` or `collet.kb/rules/application/` in a short format. Nothing is written without the human's approval. The `collet.kb/rules/inbox/` is no longer used: the generated `CLAUDE.md` tells the agent to propose `update-kb.point` after a solved problem instead, and `doctor` warns (`CF_RULES_INBOX`) while proposals are left in the inbox.
