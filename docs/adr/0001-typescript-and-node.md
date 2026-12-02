# 0001. TypeScript on Node.js, no runtime dependencies

**Status:** Accepted

## Context

ColletFrame is a CLI that agents call many times per task and that teams install into every workspace. It must start fast, run on Windows, macOS and Linux, and be safe to execute in company repositories. The agents it serves (Claude Code, Copilot, Cursor) already require Node.js in most setups.

## Decision

- The CLI and libraries are written in TypeScript and run on Node.js 20+.
- Packages are published to npm as ES modules.
- The runtime has **no third-party dependencies**. Only development tools (TypeScript, Vitest, Changesets) are dependencies of the repository.

## Consequences

- Installation is `npx @colletframe/cli` with no build step.
- A small supply-chain surface: what we ship is our own code. Formats are chosen to be parseable without libraries (JSON; Markdown with flat frontmatter).
- A standalone binary can be added later for teams without Node.js without changing the workspace format.
