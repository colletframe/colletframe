---
id: reverse
title: Describe the legacy behaviour
description: Use in the reverse workflow when a task's requirements are confirmed and the legacy system it rewrites has to be described. Writes the legacy behaviour the task touches as @L scenarios with code references in reverse/behaviour.feature and checks with an independent agent that every relevant place in the legacy code is covered, in reverse/coverage.md.
tier: balanced
---

# Describe the legacy behaviour

A rewrite loses whatever the old system does that nobody wrote down. This stage turns the behaviour of the legacy system that the task touches into Gherkin, checks that the description covers every relevant place in the legacy code, and gets it confirmed by the human. The next stage, `gap-analysis`, compares it with the new requirements.

```
tasks/active/<id>/reverse/
├── behaviour.feature   the legacy behaviour, scenarios @L-<n> with code references
└── coverage.md         every relevant place in the legacy code → the @L scenarios that cover it
```

## Legacy targets

The legacy system is a target with `"role": "legacy"` in `colletframe.targets.json`. **Only read it**: never create branches, commit or open pull requests there, whatever the git policy says. If the task has no legacy target, stop and ask the human which target is the old system; connecting it or giving it the role is the `target.add` skill's work.

## Steps

1. **Read what is known.**
   - `requirements/requirements.feature`: the scope. Only legacy behaviour that the requirements touch is described.
   - The reverse guide of each legacy target, `collet.kb/reverse/<target>.md`: where behaviour lives, the entry points, what to watch for, what to ignore, the known quirks. If a legacy target has no guide, run the `reverse.guide` skill first, to fill it.
   - `collet.kb/knowledge/legacy/`: the approved behaviour of legacy modules from earlier tasks. Reuse every scenario there that is in scope, with its code references, instead of describing it again; only check that the code it names has not changed.
2. **Describe the legacy behaviour.** {{agent reverse.scan}} Give the agent the requirements, the guide, the reused legacy knowledge and the local path of the legacy target. It reads the legacy code within the scope of the requirements, changes nothing, and returns `behaviour.feature` in the format below. Write it to `reverse/behaviour.feature`.
3. **Check coverage.** {{agent reverse.check}} This agent did not write the scenarios. Give it the requirements, the guide, `reverse/behaviour.feature` and the local path of the legacy target, and nothing from this conversation. It walks the relevant legacy code on its own — the entry points in scope, every branch, the error handling, the side effects (data written, messages sent, files, external calls), configuration and data that change behaviour — and returns the table of `coverage.md` below: each place with the `@L` scenarios that cover it, or `uncovered`.
4. **Close the gaps.** For every `uncovered` place, add a scenario with the next free `@L` number, or an `@open` scenario when the code does not make the behaviour clear. Run the check of step 3 again. Repeat until no place is `uncovered`.
5. **Confirm with the human.** Show the scenarios, the coverage table and every `@open` question. Record each answer in its scenario and remove the `@open` tag; after any change, run the check of step 3 again. When nothing is uncovered or `@open` and the human confirms the description, add `Confirmed: <YYYY-MM-DD>` at the end of `reverse/coverage.md`.
6. **Keep the legacy knowledge.** Propose to the human to keep the confirmed scenarios of each legacy module in `collet.kb/knowledge/legacy/<module>.feature`, one `Feature` per module, with their code references: add the new scenarios to the module's file, update those whose code changed. Write only after the human approves. The scenarios there have no `@L` tags: the numbers belong to the task.
7. **Lessons for the guide.** Ask the human whether anything met in this stage is worth keeping for reading this system — for example logic `reverse.check` found in a place the guide does not mention, or dead code. For each lesson the human wants to keep, run the `reverse.guide` skill with it.
8. **Update the manifest:** add a history entry `{ "date": "<YYYY-MM-DD>", "event": "legacy behaviour described: <n> scenarios, coverage confirmed" }`. Commit with the task, as far as the git policy allows (`git.setup` skill).

The stage is done when every relevant place in the legacy code is covered by an `@L` scenario, no scenario is `@open`, and the human has confirmed it.

## Template: `reverse/behaviour.feature`

```gherkin
Feature: <the legacy behaviour the task touches, in a few words>
  Legacy target: <target id>
  Scope: <which part of the legacy system, after the requirements>

  Rule: <one capability or business rule of the legacy system>

    @L-1
    Scenario: <one behaviour, as the legacy system does it today>
      Code: src/billing/Invoice.java:120, src/billing/InvoiceService.java:48-75
      Given <the starting state>
      When <what a user, an operator or a calling system does>
      Then <what they observe, measurable>

    @L-2 @open
    Scenario: <behaviour the code does not make clear>
      Code: src/billing/Rounding.java:30
      Open question: <the question>
      Given <...>
      When <...>
      Then <...>
```

- The same format and style as `requirements.feature`: behaviour seen from outside, one behaviour per scenario, concrete values, `Rule` per capability.
- Every scenario has `@L-<n>`. Numbers are never reused or renumbered: a new scenario gets the next number, a removed one leaves a gap.
- Every scenario names the code it comes from on its `Code:` line: files with lines or line ranges.
- What the legacy system does wrong today is still described as it is; whether the new system keeps it is decided in `gap-analysis`.

## Template: `reverse/coverage.md`

```markdown
# Legacy coverage: <task title>

| Place in the legacy code | What it does | Covered by |
|---|---|---|
| `src/billing/InvoiceService.java:48` export entry point | reads invoices for a period | @L-1 |
| `src/billing/InvoiceService.java:60` drafts are skipped | branch | @L-3 |
| `src/billing/Rounding.java:30` | rounds each line, not the total | @L-2 |
| `db/procedures/PKG_PRICING.sql:210` | regional surcharge | uncovered |

Confirmed: <YYYY-MM-DD>
```

- One row per relevant place: an entry point, a branch, an error path, a side effect, a setting or data that changes behaviour.
- `Covered by` lists `@L` tags, or `uncovered`.
- `Confirmed:` is added only by step 5.
