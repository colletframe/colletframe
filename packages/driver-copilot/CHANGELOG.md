# @colletframe/driver-copilot

## 0.1.0-beta.8

### Patch Changes

- @colletframe/core@0.1.0-beta.8

## 0.1.0-beta.7

### Patch Changes

- @colletframe/core@0.1.0-beta.7

## 0.1.0-beta.6

### Patch Changes

- e6ea2f9: Point the package homepage to the ColletFrame site.
- Updated dependencies [5bd03e6]
- Updated dependencies [f0de5b9]
- Updated dependencies [8a972fe]
- Updated dependencies [5773de9]
- Updated dependencies [e6ea2f9]
- Updated dependencies [893dd06]
- Updated dependencies [b867c61]
- Updated dependencies [31cd0c3]
  - @colletframe/core@0.1.0-beta.6

## 0.1.0-beta.5

### Minor Changes

- 3717d42: A third agent driver, `@colletframe/driver-copilot`, for GitHub Copilot: agent mode in VS Code and Visual Studio, and the Copilot CLI (not the cloud agent). It works like the Cursor driver.
  
  - `npx @colletframe/cli init --agent copilot` sets a workspace up for Copilot; `agent set copilot` switches an existing one.
  - `sync` generates `.github/copilot-instructions.md` like `CLAUDE.md` (project additions from `overrides/instructions.md`) and the skills in `.github/skills/colletframe-<id>/`. It writes only these files of its own in `.github/`; workflows and the rest belong to the project. Their paths go into the managed `.gitattributes` block.
  - `models.setup` writes the personal custom agents `.github/agents/colletframe-<agent>.agent.md` with the model of the agent's tier as one string, and adds them to `.gitignore`; hand-overs start them.

### Patch Changes

- Updated dependencies [3717d42]
- Updated dependencies [568bbaf]
  - @colletframe/core@0.1.0-beta.5
