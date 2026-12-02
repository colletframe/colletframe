# ColletFrame

**An engineering process for AI-assisted development.**

ColletFrame turns work with AI coding agents (Claude Code, GitHub Copilot, Cursor and others) into a reproducible workflow: stages, artifacts, quality gates and conventions that grow with every code review. It lives in its own workspace repository and drives a feature across all of your product's repositories — frontend, backend, mobile, deployment.

> **Status: early development.** This repository currently contains the delivery skeleton: installing a workspace, pinning its version, updating and rolling back. The workflow itself comes next.

## Quick start

ColletFrame needs Node.js 20 or newer.

```sh
mkdir billing-workspace && cd billing-workspace && git init
npx @colletframe/cli init
git add -A && git commit -m "Install ColletFrame"
```

Then open your agent in the workspace and ask it to set up ColletFrame.

## How delivery works

- **One workspace, many repositories.** ColletFrame is installed into a dedicated workspace repository. Code repositories are connected to it as targets and never contain ColletFrame files.
- **The version is pinned in the workspace.** `colletframe.lock.json` records the version; the `colletframe` command always runs exactly that version, whatever is installed on a machine. The whole team runs the same version.
- **Updates are pull requests.** `colletframe update` shows a plan; after approval (`--yes`) it pins the new version, applies data migrations and regenerates the agent files. You commit the result and review it like any change. To roll back, revert the commit.
- **Framework files are never edited by hand.** Generated files are tracked by checksum. A hand edit is reported by `colletframe doctor` and is never overwritten silently. Change behaviour through `overrides/` instead.

## Commands

| Command | What it does |
|---|---|
| `colletframe init` | Create a workspace in the current directory |
| `colletframe status` | Pinned version, file state, available updates |
| `colletframe doctor` | Check the workspace and explain how to fix problems |
| `colletframe sync` | Regenerate framework files and apply migrations for the pinned version |
| `colletframe update` | Plan an update; apply it with `--yes` |

Every command accepts `--json`. The primary user of the CLI is an agent: output is machine-readable, and errors carry a `code` and a `hint`.

## Workspace layout

```
colletframe.json          workspace configuration (project-owned)
colletframe.lock.json     pinned version, generated files, applied migrations (framework-owned)
targets/                  connected code repositories
conventions/              team conventions
knowledge/                product knowledge
tasks/                    task artifacts
overrides/                local changes to shipped skills
.claude/                  generated agent files
repos/                    local copies of targets (not committed)
```

## Repository layout

| Package | Purpose |
|---|---|
| [`@colletframe/cli`](packages/cli) | The `colletframe` command and the version launcher |
| [`@colletframe/core`](packages/core) | Workspace config, lock file, file ownership, migrations |
| [`@colletframe/skills`](packages/skills) | Agent-neutral skills |
| [`@colletframe/driver-claude-code`](packages/driver-claude-code) | Packages skills for Claude Code |

Design decisions are recorded in [docs/adr](docs/adr).

## Development

```sh
npm install
npm run build    # TypeScript project build
npm test         # unit and integration tests
npm run e2e      # acceptance: install → update → hand edit → rollback, with real processes and git
```

Set `COLLETFRAME_DEV=1` to run a local build inside a workspace pinned to another version.

## License

Code is licensed under the [Apache License 2.0](LICENSE). The ColletFrame name and logo are trademarks and are not covered by the license (see [NOTICE](NOTICE)).
