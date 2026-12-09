---
'@colletframe/driver-copilot': minor
'@colletframe/core': minor
'@colletframe/skills': minor
'@colletframe/cli': minor
---

A third agent driver, `@colletframe/driver-copilot`, for GitHub Copilot: agent mode in VS Code and Visual Studio, and the Copilot CLI (not the cloud agent). It works like the Cursor driver.

- `npx @colletframe/cli init --agent copilot` sets a workspace up for Copilot; `agent set copilot` switches an existing one.
- `sync` generates `.github/copilot-instructions.md` like `CLAUDE.md` (project additions from `overrides/instructions.md`) and the skills in `.github/skills/colletframe-<id>/`. It writes only these files of its own in `.github/`; workflows and the rest belong to the project. Their paths go into the managed `.gitattributes` block.
- `models.setup` writes the personal custom agents `.github/agents/colletframe-<agent>.agent.md` with the model of the agent's tier as one string, and adds them to `.gitignore`; hand-overs start them.
