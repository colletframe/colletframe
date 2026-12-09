---
'@colletframe/core': minor
'@colletframe/workflow-feature': minor
---

The feature workflow gets its `docs` stage. The `docs` skill has the `docs.diagrams` agent write `docs/docs.md` — the overview, a sequence diagram per flow and the requirements-to-implementation map for every task, and the other diagrams of its table when their condition holds — and builds `docs/index.html` with the template and the Node.js script shipped with the skill: one page, overview first, the flows listed and clickable. Workflow packages can ship third-party files: `sync` writes them once per workspace to `.colletframe/vendor/`, tracked in the lock file. The feature workflow ships Mermaid (MIT) there with its license and third-party notices, so the page opens offline and Mermaid is not copied into tasks.
