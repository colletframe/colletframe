---
'@colletframe/core': minor
'@colletframe/skills': minor
'@colletframe/workflow-feature': minor
'@colletframe/workflow-reverse': minor
'@colletframe/cli': minor
---

Onboarding is composed from the installed workflow packages. A package declares its setup steps in `workflow.json` (`onboarding`: `{ "skill", "done" }` in order, base skills or its own); `sync` writes their union to `.colletframe/onboarding.json`, a step several workflows need once and a step no installed workflow needs not at all. The `onboarding` skill runs those steps, each only while its done condition does not hold, then the product map check and `doctor`, so running it again after `workflow add` does only what is missing. `feature` and `reverse` declare today's chain — targets, conventions, source of truth, task names, models — so a code workspace onboards exactly as before.
