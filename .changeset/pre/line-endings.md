---
'@colletframe/core': minor
'@colletframe/driver-claude-code': patch
---

`init` and `sync` keep a managed block in the workspace's `.gitattributes` that makes git check out the framework's generated files with LF on every machine: `.colletframe/**` and the files of each agent driver (`CLAUDE.md` and `.claude/skills/colletframe*/**` for Claude Code, declared by the driver's new `generatedPatterns`). Lines outside the block belong to the project and are kept. `doctor` warns when the block is missing (`CF_GITATTRIBUTES_MISSING`) or changed (`CF_GITATTRIBUTES_CHANGED`); `sync` fixes both.
