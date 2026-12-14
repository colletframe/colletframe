---
id: onboarding
title: Onboard this workspace
description: Use when colletframe.targets.json is missing in the workspace root, when the user asks to set up or connect ColletFrame, or after a workflow was added. Runs the setup steps the installed workflow packages declare — for code workflows the targets, conventions, the source of truth, how tasks are named and the models of delegated agents — and only what is still missing.
tier: balanced
---

# Onboarding

Sets the workspace up for this developer through conversation. You do the work; ask the human only for what you cannot find out yourself. Do not ask what the agent may do in git here: that is asked later, the first time the work reaches a git action (the `git.setup` skill).

## Steps

Run the steps in order. A step whose result already exists is checked, not repeated: onboarding can be resumed or run again at any time — after `npx @colletframe/cli workflow add`, running it again does only the new workflow's missing steps.

The setup steps come from the installed workflow packages. Each package declares the steps it needs; `sync` composes them into `.colletframe/onboarding.json`: one list of `{ "skill", "done", "workflows" }` in order, a step several workflows need listed once, a step no installed workflow needs not listed at all.

1. **Git in the workspace.** If the workspace folder is a git repository (`git rev-parse --is-inside-work-tree` succeeds), say nothing and go on. If it is not, ask once whether the human wants git here, and explain: without git the workspace is personal — one person on one device — and sharing conventions, rules and knowledge with a team needs git. With a yes, run `git init` and go on as a git workspace. With a no, go on without git: every later step that would commit, push or open a pull request in the workspace is skipped with a one-line note. Ask it only in this step; a workspace that runs `git init` later works as a git workspace.
2. **The workflows' steps.** Read `.colletframe/onboarding.json` and take its steps in order. For each: if its `done` condition already holds, say so in one line and go on; otherwise run its skill until it holds. Never run a setup skill the list does not name. If the file does not exist, no workflow is installed and there are no such steps. For the code workflows (`feature`, `reverse`) the list is targets (`target.add`), conventions (`conventions.setup`), the source of truth (`knowledge.setup`), task names (`tasks.setup`) and models (`models.setup`).
3. **Product map** — if the workspace has targets, check `collet.kb/knowledge/targets.md`: every target has its `## <id>` section with `Kind:`, `Holds:` and `Links:`, as `target.add` writes it. Now that all targets are connected, fill in the `Links:` between them that you found (calls, contracts, events, shared packages), by target `id`. Use only what you read in the targets; mark guesses as guesses. This file is shared: if it exists, only add what is missing.
4. **Check** — run `npx @colletframe/cli doctor --json` and fix what it reports with the skill named in each hint.

## Summary

At the end, show the human a short report. Leave out the lines of steps this workspace does not have:

```
Onboarding complete
Steps:       <each step of .colletframe/onboarding.json: done now, or already done>
Targets:     <id> (<kind>) <path> — conventions: <set>
Source:      <adapter> — access checked
Task names:  <pattern, e.g. {key}-{number}-{slug}>
Models:      fast <model>, balanced <model>, deep <model>
Created:     <files and folders created in this run>
To commit:   <shared files created in this run, e.g. conventions/<set>/, colletframe.knowledge.json, colletframe.tasks.json, collet.kb/knowledge/targets.md>
Next:        start a task with the task.new skill
```

Shared files created during onboarding (conventions sets, the knowledge file, the task names file, the product map) are meant to be committed so the next person finds them. Offer to commit them on a separate branch and open a pull request; the `git.setup` skill decides what you may do yourself. In a workspace without git, leave out the "To commit" line and say in one line that nothing is committed. `colletframe.targets.json`, `colletframe.git.json` and `colletframe.models.json` are never committed.
