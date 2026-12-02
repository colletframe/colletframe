# Changesets

Every user-visible change adds a changeset: `npx changeset`. All `@colletframe/*` packages share one version (a fixed group), so pick the bump for the release as a whole:

- **major** — breaking migrations, removed skills, stages or ports;
- **minor** — new skills, adapters or stages, automatic migrations, changed behaviour of an existing skill;
- **patch** — fixes that do not change behaviour.

Before 1.0, releases go to the `beta` dist-tag (`npx changeset pre enter beta`).
