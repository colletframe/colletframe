# 0003. Version pinned in the workspace; updates are pull requests

**Status:** Accepted

## Context

A team must run the same ColletFrame version, or generated files and data formats drift between machines. Updates must never lose what the project accumulated (configuration, conventions, task artifacts) and must be easy to undo.

## Decision

- `colletframe.lock.json` pins the version. The `colletframe` command is a launcher: inside a workspace it always runs the pinned version (from npm via `npx`), whatever version is installed locally — like the Gradle wrapper or corepack.
- Every file is owned by either the framework or the project. Framework files are generated and tracked by checksum in the lock file; updates replace only them. Project files are never touched except by migrations.
- `colletframe update` prints a plan; `--yes` applies it: pins the new version, then the new version runs `sync` (migrations and regeneration). The result is committed and reviewed as a pull request.
- Migrations are forward-only. Rollback is `git revert` of the update commit.
- Before 1.0, a minor version bump counts as major: applying it needs `--allow-major`, an explicit human decision.
- Updates are never applied automatically. The CLI checks the registry at most once a day and only informs.

## Consequences

- Teammates receive updates with `git pull`; the launcher fetches the new version on the next command.
- Hand edits of generated files are detected and never overwritten silently; behaviour changes go to `overrides/`.
- Checksums ignore line endings, so git's `autocrlf` does not look like an edit.
- Offline or mirrored setups point `COLLETFRAME_RELEASES_DIR` or `COLLETFRAME_REGISTRY` elsewhere.
