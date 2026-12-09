---
id: update-kb.point
title: Learn from one piece of information
description: Use for one lesson worth keeping — a review comment with what was done about it, or an unexpected problem solved in a session with its solution. Decides whether it is a convention, a rule or nothing to learn, and hands it on.
tier: balanced
---

# Learn from one piece of information

The project learns from its work: what a review taught, or how an unexpected problem was solved, is written down so it does not come up again. This skill decides **where** one piece of information belongs and hands it to the skill that writes it. Run it once for each piece of information.

It is started:
- by `review-fix`, for every comment of a review;
- in any session, after an unexpected problem was solved: propose to the human to run it on the problem and its solution.

## Steps

1. **Take the information** as it is: the comment or the problem, and what was done about it.
2. **Decide what it is**, by the table below. {{agent update-kb.classify}} The agent gets the information and this table and returns the decision with one sentence of reason. The main test: try to make it impersonal — remove every specific case, file, task and name. If it still says something, it is a convention; if nothing is left, it is a rule.

   | | Convention | Rule |
   |---|---|---|
   | What it is | how we write code | something the application uses or does (a technology, an approach, a library, a small piece of business logic), or how we work (a problem met during the work and how to avoid it) |
   | Tied to the application | no — it holds for any code in this direction | yes — it is about this application or this project's way of working |
   | Can be made impersonal | yes | no: without the specific thing it says nothing |
   | Example | "Give every public function an explicit return type." | "Export invoices with the `csv-stringify` library." |
   | Where it goes | the target's conventions set, `conventions/<set>/` | `collet.kb/rules/application/` or `collet.kb/rules/process/` |

   **Nothing to learn**: a typo, a renamed variable, a one-off fix that teaches nothing about the next task.
3. **Hand it on**: a convention to the `update-kb.convention` skill, a rule to the `update-kb.rule` skill, together with the information and where it came from (the target, the task). When there is nothing to learn, record nothing and say so in one line.

Neither this skill nor the two it hands to write anything without the human's approval: conventions and rules steer every later task.
