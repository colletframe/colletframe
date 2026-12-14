---
id: video.plan-review
title: Review a video plan independently
description: Use when a video task's plan/scope.md is written and needs an independent review before the design brief and recording. A separate agent that did not write the plan checks secrecy, brand, voice limits and format, and writes plan-review/review.md; the human decides on each finding.
tier: balanced
---

# Review a video plan independently

A fresh agent that did not write the plan reads only the artifacts. The review changes nothing; it writes its findings to `plan-review/review.md`, and the human decides on each.

## Steps

1. **Collect the artifacts**, and only them: `requirements/requirements.feature`, `plan/scope.md`, `conventions/video/`, the rules in `collet.kb/rules/`, `BRAND.md` of the design target (kind `brand`, which video tasks only read) and the voice profile's limits, if the workspace has one.
2. **Run the review.** {{agent video-plan-review.review}} Give the agent the artifacts and nothing from this conversation. It changes nothing and looks for:
   - **secrecy:** secrets, tokens, real customer data, private repositories, internal names or anything the person said must not be shown, in the takes or the lines;
   - **brand:** what `BRAND.md` forbids, visuals that are neither footage nor in the kit;
   - **voice limits:** lines too long for one breath, words the voice cannot say, pace above the conventions;
   - **format:** length, 16:9 or 9:16, a Short over 60 s, captions and safe zones;
   - scenes with neither footage nor a design need, and requirements no scene covers.
3. **Write** `plan-review/review.md` from the template. Then put every finding to the human: **accepted** (the plan changes — apply it to `plan/scope.md`), **rejected** (why) or **later**. Record the decision in the row.
4. **Check:** `node .colletframe/vendor/video-check.mjs tasks/active/<id> video.plan-review`.

## Template: `plan-review/review.md`

```markdown
# Plan review: <video title>

Reviewed: plan/scope.md on <YYYY-MM-DD>, by a separate agent

## Findings
| # | Area | Finding | Decision |
|---|---|---|---|
| 1 | <secrecy, brand, voice, format, coverage> | <what and where: scene or take> | <accepted, rejected: why, or later — the human's decision> |
```
