---
id: video.fact-check
title: Check the facts of a video
description: Use when a video task's script is written and every factual line must be confirmed by the product expert and signed by the person. Writes fact-check.md from its template; the stage is not done without the person's signature.
tier: balanced
---

# Check the facts of a video

Every line marked as a fact in `script.md` is put to the product expert, and the person signs the result. **Only the person signs.** An answer from an agent is information, never a sign-off.

## Steps

1. **List the facts**: every line of `script.md` with `Fact: yes`, with its source.
2. **Ask the product expert** about each fact: is it true, is it current, is it said precisely. {{role product-expert}}
3. **Write** `fact-check.md` from the template: per fact the answer with who gave it, and the result — **confirmed**, or **rewritten** with the new line. Apply every rewrite to `script.md`.
4. **The person signs.** Show the person every fact with its answer and result, and ask them to sign. Only after their explicit yes in the conversation write their name and the date in `Signed:`. Never write an agent, a subagent or a session there.
5. **Check:** `node .colletframe/vendor/video-check.mjs tasks/active/<id> video.fact-check`.

A Short cut that says no new line writes only the title and `Nothing new: <why, e.g. every line was signed in <task id>>`.

## Template: `fact-check.md`

```markdown
# Fact check: <video title>

## Facts
| # | Scene | Fact | Answer (who) | Result |
|---|---|---|---|---|
| 1 | S1 | <the factual line> | <answer — person, subagent colletframe-role-product-expert or session <name>> | <confirmed, or rewritten: the new line> |

Signed: <the person's name>, <YYYY-MM-DD>
```
