# @colletframe/driver-cursor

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

### Patch Changes

- Updated dependencies [3717d42]
- Updated dependencies [568bbaf]
  - @colletframe/core@0.1.0-beta.5

## 0.1.0-beta.4

### Minor Changes

- b31e365: A second agent driver: Cursor. `npx @colletframe/cli init --agent cursor` sets a workspace up for Cursor: `.cursor/rules/colletframe.mdc` (an always-applied rule with the start rules and the registry of every skill, `overrides/instructions.md` appended) and every skill in `.cursor/skills/colletframe-<id>/` with its scripts and templates, tracked in the lock file and kept LF by the `.gitattributes` block. A workspace is set up for exactly one agent: two `--agent` values are refused (`CF_ONE_AGENT`) and `doctor` reports a workspace that lists more than one. `npx @colletframe/cli agent set <id>` switches the agent, removing the old agent's files and changing nothing else; `npx @colletframe/cli agent` shows it. In a Cursor workspace `models.setup` writes the personal subagent files `.cursor/agents/colletframe-<agent>.md` with the model of each agent's tier, kept out of git (the driver adds `.cursor/agents/colletframe-*.md` to `.gitignore`), and checks that Cursor honours the model; every hand-over names the subagent to start.

### Patch Changes

- Updated dependencies [b31e365]
- Updated dependencies [f77f3c0]
- Updated dependencies [efa799f]
- Updated dependencies [0983097]
  - @colletframe/core@0.1.0-beta.4
