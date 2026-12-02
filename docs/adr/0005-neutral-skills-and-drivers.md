# 0005. Agent-neutral skills packaged by drivers; Claude Code first

**Status:** Accepted

## Context

ColletFrame must not be tied to one coding agent, yet each agent has its own format for instructions, commands and subagents.

## Decision

- Skills are written once in a neutral format: Markdown with flat frontmatter (`id`, `title`, `description`, `tier`) in `@colletframe/skills`.
- A **driver** per agent turns neutral skills into that agent's files. A driver is the only code that knows about a concrete agent.
- A skill id maps to a CLI command: `task.new` ↔ `colletframe task new`.
- The model tier (`fast`, `balanced`, `deep`) is part of the skill; drivers map it to the agent's models.
- The first driver is Claude Code (`.claude/skills/<name>/SKILL.md`). Copilot and Cursor follow.

## Consequences

- Generated agent files are committed in the workspace, so a fresh clone and cloud agents work without an install step.
- If an agent lacks a capability, the core CLI provides it; agent hooks are an extra safety net, not the foundation.
- Changing a skill's text changes agent behaviour and is released as a minor version.
