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
2. **Ask which models** this developer can use with their agent. For Claude Code these are the model names its agents accept: `haiku`, `sonnet`, `opus` or a full model id. For Cursor these are the model names shown in its model picker (for example `claude-4.6-opus-high-thinking`), or `fast` for Cursor's fast model; a name Cursor does not know makes the subagent fall back to the main agent's model. For GitHub Copilot these are the model names of its model picker or of `/model` in the Copilot CLI (for example `claude-sonnet-4.5`), one name per tier.
3. **Ask which model to use for each tier**, proposing a fit: the smallest model for `fast`, a mid-size model for `balanced`, the strongest for `deep`. One model for several tiers is fine.
4. **Write the file** from the template: the tiers for this agent driver (`claude-code` for Claude Code, `cursor` for Cursor, `copilot` for GitHub Copilot; the workspace's agent is in `agents` of `colletframe.json`) and every agent of the table below at its default tier. Keep values already in the file.

5. **In a Cursor workspace, write the subagents.** Cursor takes the model of a subagent from its file in `.cursor/agents/`, so write one personal file per agent of the table below, `.cursor/agents/colletframe-<agent id with dots as hyphens>.md` (for example `.cursor/agents/colletframe-plan-review-review.md`), from the template below, with the model of the agent's tier. Rewrite them whenever this file changes. They are per developer like this file: if `.gitignore` does not list `.cursor/agents/colletframe-*.md`, add it. Never write them in a Claude Code or Copilot workspace.
6. **In a Cursor workspace, check the model.** Cursor has been reported to ignore the `model` of a subagent in some versions and run it on the main agent's model. Start one subagent, for example `colletframe-update-kb-classify`, ask it to say which model it runs on, and compare with the file. If they differ, tell the developer that the subagents run on the main agent's model in this Cursor version: the work is still done, only the cost and depth differ.
7. **In a Copilot workspace, write the custom agents.** Copilot takes the model of a custom agent from its file in `.github/agents/`, and reads only files named `*.agent.md`. Write one personal file per agent of the table below, `.github/agents/colletframe-<agent id with dots as hyphens>.agent.md` (for example `.github/agents/colletframe-plan-review-review.agent.md`), from the template below, with the model of the agent's tier as a single string: the Copilot CLI rejects a list of models. Rewrite them whenever this file changes. They are per developer like this file: if `.gitignore` does not list `.github/agents/colletframe-*.agent.md`, add it. Touch no other file in `.github/`: workflows and the rest belong to the project. Never write them in a Claude Code or Cursor workspace.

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
| `video-plan-review.review` | video.plan-review (`video` package) | the independent review of a video plan: secrecy, brand, voice limits, format | `balanced` |
| `video.design-brief.make` | video.design-brief (`video` package) | makes one work item of a design brief from its context package, only from the existing kit | `balanced` |
| `video-implement.step` | video.implement (`video` package) | does one build step of a video in the studio target | `balanced` |

An agent missing from the file uses its default tier. Agents of a workflow package the workspace does not install (`workflows` in `colletframe.json`) may be left out. The main agent keeps everything that needs the human: questions, confirmations and decisions.

## Template: `.cursor/agents/colletframe-<agent>.md` (Cursor only)

```markdown
---
name: colletframe-<agent id with dots as hyphens>
description: ColletFrame delegated agent <agent id>: <what it does, from the table above>. Started by a ColletFrame skill's hand-over.
model: <the model of the agent's tier for cursor>
---

You are the ColletFrame delegated agent `<agent id>`. You <what it does>. Do only what the hand-over gives you, with the files it names; return the result to the main agent. Never ask the human and never make the decisions the hand-over leaves to the human.
```

## Template: `.github/agents/colletframe-<agent>.agent.md` (Copilot only)

```markdown
---
name: colletframe-<agent id with dots as hyphens>
description: ColletFrame delegated agent <agent id>: <what it does, from the table above>. Started by a ColletFrame skill's hand-over.
model: <the model of the agent's tier for copilot, one string>
---

You are the ColletFrame delegated agent `<agent id>`. You <what it does>. Do only what the hand-over gives you, with the files it names; return the result to the main agent. Never ask the human and never make the decisions the hand-over leaves to the human.
```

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
    "reverse.check": "deep",
    "video-plan-review.review": "balanced",
    "video.design-brief.make": "balanced",
    "video-implement.step": "balanced"
  }
}
```
