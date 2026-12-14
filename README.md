# ColletFrame

**An engineering process for AI-assisted development.**

Website and docs: [colletframe.web.app](https://colletframe.web.app) · Guides: [colletframe.web.app/guides](https://colletframe.web.app/guides)

ColletFrame turns work with AI coding agents (Claude Code, GitHub Copilot, Cursor and others) into a reproducible workflow: stages, artifacts, quality gates and conventions that grow with every code review. It lives in its own workspace repository and drives a feature across all of your product's repositories — frontend, backend, mobile, deployment.

> **Status: early development.** ColletFrame installs into a workspace, pins its version, updates and rolls back, onboards the workspace and runs the task lifecycle (start, finish, reopen). The workflow stages (planning, implementation, review) come next.

## Quick start

ColletFrame needs Node.js 20 or newer.

```sh
mkdir billing-workspace && cd billing-workspace && git init
npx @colletframe/cli init
git add -A && git commit -m "Install ColletFrame"
```

`init` sets the workspace up for Claude Code. For Cursor, run `npx @colletframe/cli init --agent cursor` instead, and for GitHub Copilot (agent mode in VS Code and Visual Studio, or the Copilot CLI) `npx @colletframe/cli init --agent copilot`; a workspace is set up for one agent, and `npx @colletframe/cli agent set <id>` switches it later.

Then open your agent in the workspace. ColletFrame generates the agent's instructions (`CLAUDE.md` for Claude Code, the always-applied rule `.cursor/rules/colletframe.mdc` for Cursor, `.github/copilot-instructions.md` for Copilot) and its skills (`.claude/skills/`, `.cursor/skills/` or `.github/skills/`; in `.github/` ColletFrame writes only these files of its own), so the agent starts onboarding by itself: it connects your already cloned repositories as targets, sets up conventions and connects the source of truth for documentation.

## Working through skills

You work by talking to the agent; the agent works through ColletFrame skills. The CLI only manages delivery.

| Skill | What it does |
|---|---|
| `onboarding` | Sets the workspace up for you: targets, conventions, source of truth |
| `target.add` | Connects a code repository or folder by its local path |
| `conventions.setup` | Binds targets to conventions sets (backend, frontend, mobile, devops) |
| `knowledge.setup` | Connects the source of truth: Atlassian through MCP, a local wiki or manual |
| `tasks.setup` | Records how the team names its tasks in the committed `colletframe.tasks.json` |
| `models.setup` | Records which model each tier means and the tier of each delegated agent in the per-developer `colletframe.models.json` |
| `git.setup` | Asks, the first time it comes up, what the agent may do in git (commit, push, pull requests, merge) |
| `task.new` | Starts a task from a ticket, a page or text in `tasks/active/<id>/` |
| `task.navigate` | Says where a task stands and which skill comes next, for one task or all active tasks; the stage is read from the task folder, never stored |
| `task.done` | Moves a finished task to `tasks/archive/` |
| `task.reopen` | Moves a finished task back to `tasks/active/` |
| `update-kb.point` | Decides whether a lesson (a review comment, a solved problem) is a convention, a rule or nothing to learn |
| `update-kb.convention` | Adds a convention as one impersonal line to the right conventions file, without duplicates, after the human approves |
| `update-kb.rule` | Adds a process or application rule to `collet.kb/rules/`, after the human approves |
| `colletframe` | Version, health and updates of the installation |

These base skills are always installed. The stages of a way of working come in **workflow packages**, chosen per workspace: `feature` (`@colletframe/workflow-feature`) builds functionality from a list of requirements, task.new → … → task.done; `reverse` (`@colletframe/workflow-reverse`) rewrites an existing system: it builds on `feature` and adds two stages before planning — `reverse` describes the legacy behaviour the task touches in Gherkin and checks full coverage, `gap-analysis` puts every difference with the new requirements to the human. A target with `"role": "legacy"` is only read, never changed. `video` (`@colletframe/workflow-video`) makes videos, one task per video: plan, an independent plan review, the design brief, real takes in the recording container, the script, the fact check signed by the person, the build, review rounds until the person accepts, and the upload package. Each task records the workflow it follows.

Every file the agent writes — documentation, rules, task artifacts, commits — is in English, whatever language you talk to it in.

## How delivery works

- **One workspace, many repositories.** ColletFrame is installed into a dedicated workspace repository. Code repositories are connected to it as targets and never contain ColletFrame files.
- **The version is pinned in the workspace.** `colletframe.lock.json` records the version; `npx @colletframe/cli` always runs exactly that version, whatever is installed on a machine. The whole team runs the same version.
- **Updates are pull requests.** `npx @colletframe/cli update` shows a plan; after approval (`--yes`) it pins the new version, applies data migrations and regenerates the agent files. You commit the result and review it like any change. To roll back, revert the commit.
- **Framework files are never edited by hand.** Generated files are tracked by checksum. A hand edit is reported by `npx @colletframe/cli doctor` and is never overwritten silently. Change behaviour through `overrides/` instead.
- **Framework files keep LF line endings.** `init` and `sync` keep a managed ColletFrame block in the workspace's `.gitattributes` (`text eol=lf` for `.colletframe/` and the agent's generated files), so a clone on Windows with `core.autocrlf=true` matches the lock. The rest of `.gitattributes` belongs to the project and is never touched; `doctor` reports the block when it is missing or changed.

## Commands

| Command | What it does |
|---|---|
| `npx @colletframe/cli init` | Create a workspace in the current directory; `--agent claude-code|cursor|copilot` chooses the agent (default `claude-code`, one per workspace), `--workflow <name>` the workflow packages (default `feature`) |
| `npx @colletframe/cli agent` | Show the workspace's agent; `agent set <id>` switches to another one: the old agent's files are removed and the new one's generated |
| `npx @colletframe/cli workflow` | `list`, `add <name>`, `remove <name>`: change the installed workflow packages |
| `npx @colletframe/cli status` | Pinned version, file state, available updates |
| `npx @colletframe/cli doctor` | Check the workspace and explain how to fix problems |
| `npx @colletframe/cli sync` | Regenerate framework files and apply migrations for the pinned version |
| `npx @colletframe/cli update` | Plan an update; apply it with `--yes` |

Every command accepts `--json`. The primary user of the CLI is an agent: output is machine-readable, and errors carry a `code` and a `hint`. In a terminal the CLI prints in the ColletFrame colours and greets you with its banner; there is no colour without a terminal, with `--json` or with `NO_COLOR` set.

## Workspace layout

```
colletframe.json          workspace configuration (project-owned)
colletframe.lock.json     pinned version, generated files, applied migrations (framework-owned)
colletframe.knowledge.json  source of truth for documentation (project-owned, committed)
colletframe.targets.json  your targets: local paths of cloned repositories (yours, not committed)
colletframe.git.json      what the agent may do in git for you (yours, not committed)
conventions/              team conventions per direction
collet.kb/rules/          rules learned from working with you
collet.kb/knowledge/      product map: targets.md describes every target (kind, what it holds, links)
tasks/active/             tasks in progress
tasks/archive/            finished tasks
overrides/                local changes to shipped skills and instructions
CLAUDE.md, .claude/       generated agent files
```

## Repository layout

| Package | Purpose |
|---|---|
| [`@colletframe/cli`](packages/cli) | The `colletframe` command and the version launcher |
| [`@colletframe/core`](packages/core) | Workspace config, lock file, file ownership, migrations |
| [`@colletframe/skills`](packages/skills) | Agent-neutral skills |
| [`@colletframe/driver-claude-code`](packages/driver-claude-code) | Packages skills for Claude Code |
| [`@colletframe/driver-cursor`](packages/driver-cursor) | Packages skills for Cursor |
| [`@colletframe/driver-copilot`](packages/driver-copilot) | Packages skills for GitHub Copilot |
| [`@colletframe/workflow-feature`](packages/workflow-feature) | The feature workflow: build functionality from a list of requirements |
| [`@colletframe/workflow-reverse`](packages/workflow-reverse) | The reverse workflow: rewrite an existing system, carrying its behaviour over |
| [`@colletframe/workflow-video`](packages/workflow-video) | The video workflow: one task is one video, from the request to a reviewed upload package |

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
