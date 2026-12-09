---
id: models.setup
title: Choose models for delegated agents
description: Use when colletframe.models.json is missing (onboarding runs it; a skill that hands work to an agent runs it first), or when the developer wants to change which models the agents use.
tier: fast
---

# Choose models for delegated agents

Several stages hand bounded work to separate agents. Each agent runs on the model of its **tier** — `fast`, `balanced` or `deep` — so a simple classification does not cost as much as a plan review. The choice is recorded in `colletframe.models.json` in the workspace root. The file is **per developer and never committed**: developers have access to different models. If `.gitignore` does not list it, add it.

## Steps

1. **Check yourself.** If `colletframe.models.json` exists and the developer did not ask to change it, show the current choice and stop. To change it, change only what they ask for.
2. **Ask which models** this developer can use with their agent. For Claude Code these are the model names its agents accept: `haiku`, `sonnet`, `opus` or a full model id.
3. **Ask which model to use for each tier**, proposing a fit: the smallest model for `fast`, a mid-size model for `balanced`, the strongest for `deep`. One model for several tiers is fine.
4. **Write the file** from the template: the tiers for this agent driver (`claude-code` for Claude Code) and every agent of the table below at its default tier. Keep values already in the file.

The developer may also edit the file by hand; `npx @colletframe/cli doctor` checks its shape.

## Agents and default tiers

| Agent id | Stage | What it does | Default tier |
|---|---|---|---|
| `task-new.source-check` | task.new | checks `requirements.feature` against `source.md` in both directions | `balanced` |
| `plan.explore` | plan | reads the targets' code and returns what the plan needs | `fast` |
| `plan.check` | plan | checks the plan for `@FR` coverage, conventions and application rules | `balanced` |
| `plan-review.review` | plan-review | the independent review of the plan | `deep` |
| `implement.step` | implement | does one plan step | `balanced` |
| `review-fix.fix` | review-fix | makes the approved fix for one comment | `balanced` |
| `update-kb.classify` | update-kb.point | decides: convention, rule or nothing to learn | `fast` |
| `update-kb.write` | update-kb.convention, update-kb.rule | formulates the entry, makes it impersonal, finds duplicates and merges | `balanced` |
| `docs.diagrams` | docs | reads the task's artifacts and diffs and writes the diagrams | `balanced` |
| `reverse.scan` | reverse (`reverse` package) | reads the legacy code in the scope of the task and describes its behaviour as `@L` scenarios with code references | `balanced` |
| `reverse.check` | reverse (`reverse` package) | walks the relevant legacy code independently and maps every place to the `@L` scenarios that cover it | `deep` |

An agent missing from the file uses its default tier. Agents of a workflow package the workspace does not install (`workflows` in `colletframe.json`) may be left out. The main agent keeps everything that needs the human: questions, confirmations and decisions.

## Template: `colletframe.models.json`

```json
{
  "modelsVersion": 1,
  "tiers": {
    "fast":     { "claude-code": "haiku" },
    "balanced": { "claude-code": "sonnet" },
    "deep":     { "claude-code": "opus" }
  },
  "agents": {
    "task-new.source-check": "balanced",
    "plan.explore": "fast",
    "plan.check": "balanced",
    "plan-review.review": "deep",
    "implement.step": "balanced",
    "review-fix.fix": "balanced",
    "update-kb.classify": "fast",
    "update-kb.write": "balanced",
    "docs.diagrams": "balanced",
    "reverse.scan": "balanced",
    "reverse.check": "deep"
  }
}
```
