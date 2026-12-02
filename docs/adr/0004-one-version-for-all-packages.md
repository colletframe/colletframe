# 0004. One version for all packages

**Status:** Accepted

## Context

ColletFrame consists of several packages: core, skills, agent drivers, the CLI. Versioning them independently creates a compatibility matrix that users and we have to reason about, with no benefit while the project is young.

## Decision

All `@colletframe/*` packages share one version and are released together (a Changesets "fixed" group). A release is a tested set, like a distribution. The CLI depends on the exact same version of every other package.

## Consequences

- Users see one version, in one place: the lock file.
- A change in any package releases all of them. That is acceptable at this size.
- Independent versions for drivers remain possible later without changing the workspace format.
