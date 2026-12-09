---
id: reverse.guide
title: Keep the reverse guide of a legacy target
description: Use in the reverse workflow to fill the guide of a legacy target the first time reverse meets it, to add one lesson about reading that system (from the end of reverse, from gap-analysis, or when the human asks), or to revise the guide on request. Writes collet.kb/reverse/<target>.md only after the human approves.
tier: balanced
---

# Keep the reverse guide of a legacy target

What the team learns about reading a legacy system is kept apart from the project's rules and conventions, which describe the new system. Each legacy target has one guide, `collet.kb/reverse/<target>.md`, shared and committed: what to pay attention to while reverse engineering that system, one short line per point. `reverse.scan` and `reverse.check` read it before they start, so the description and the coverage check both know where to look.

This skill is the only one that writes the guide. Rules, conventions and `update-kb.point` are not involved: a lesson about reading the old system is never a rule or a convention of the new one. Nothing is written without the human's approval; the file can also be edited by hand.

`<target>` is the target's id in `colletframe.targets.json`.

## First fill

When `reverse` meets a legacy target without a guide.

1. **Study the target:** the stack, the layout, the entry points (APIs, user interface, jobs, message consumers, triggers), and where logic may hide outside the main code: the database (stored procedures, triggers, views), configuration and feature flags, scheduled jobs, integrations.
2. **Ask the human** what the code does not show: dead code, parts never called, known quirks, places where the behaviour differs per customer, region or setting.
3. **Propose the whole file** from the template: one line per point, in its section; a section with nothing to say keeps its heading with no lines. Write it after the human approves.

## A lesson

One lesson about reading the system. It comes from the end of `reverse` (for example logic `reverse.check` found in a place the guide did not mention), from `gap-analysis` (a difference decided as accidental, or requirements found incomplete because something in the legacy was missed), or from the human in any session.

1. **Formulate it in one line,** in the section it belongs to: where behaviour lives, an entry point, something to watch for, something to ignore, a known quirk. Say what to do, not the story of how it was found.
2. **Look for duplicates** in the whole guide. If a line already says it, propose nothing. If a line says something close, propose one merged line instead of both.
3. **Propose the change** — the line added, or the lines merged — and write it after the human approves.

## Revision

On request, go through the whole guide with the human: lines that are no longer true, duplicates, lines in the wrong section, sections that grew too long. Propose the new file and write it after the human approves.

## Template: `collet.kb/reverse/<target>.md`

```markdown
# Reverse guide: <target id>

What to watch while reverse engineering <what the system is>. One point per line.

## Where behaviour lives
- Pricing rules are in the stored procedures `PKG_PRICING`, not in the Java code.

## Entry points
- REST controllers `*Controller`, nightly jobs in `batch/`, database triggers.

## Watch for
- `REGION_*` flags change behaviour per country; cover every branch.

## Ignore
- `legacy/old_ui/` is dead code, never called.

## Known quirks
- Dates are stored in the server's local time, not UTC.
```

After writing, commit the guide as far as the git policy allows (`git.setup` skill); it is shared, like the product map.
