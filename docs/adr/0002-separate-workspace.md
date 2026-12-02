# 0002. ColletFrame lives in a separate workspace repository

**Status:** Accepted

## Context

A product almost never fits in one repository: frontend, backend, mobile, deployment. A feature, however, is one piece of work, and the process around it — requirements, plans, reviews, conventions — belongs to the feature, not to one repository. Putting process files into code repositories mixes them with code, causes merge conflicts and splits one feature's artifacts across repositories.

## Decision

ColletFrame is always installed into a dedicated **workspace** repository. Code repositories are connected to it as **targets**; any number of them, and the set changes over time. A task is functional: its artifacts live in the workspace, and each affected target gets its own branch and pull request linked to the task. Code repositories contain no ColletFrame files.

## Consequences

- Process files never conflict with code and never leak into code repositories.
- A private workspace can drive public targets; a gate must keep private information out of public pull requests.
- Agents run from the workspace and need local copies of targets (`repos/`, not committed).
- Ports such as VCS, review and test runner take the target as a parameter.
