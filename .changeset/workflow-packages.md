---
'@colletframe/core': minor
'@colletframe/skills': minor
'@colletframe/cli': minor
'@colletframe/workflow-feature': minor
---

Ways of working ship as workflow packages on top of the always-installed base skills (`@colletframe/skills`). The first one is the new npm package `@colletframe/workflow-feature`: its `workflow.json` lists the stages in order, the skill of each and when it counts as done, and its stage skills arrive with the next changes. `npx @colletframe/cli init --workflow <name>` (repeatable, default `feature`) chooses the packages; `npx @colletframe/cli workflow list | add <name> | remove <name>` changes them later. The choice is recorded in `colletframe.json` (`"workflows"`), `sync` installs the skills of the chosen packages only and writes each chain to `.colletframe/workflows/<name>.json`, tracked in the lock file. A package can build on another (`"extends"`). `task.new` records the workflow a task follows in its manifest, asking when several are installed. Migration `0006-workflows-in-config` installs `feature` in existing workspaces.
