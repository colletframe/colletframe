---
id: voice.approve
title: Approve the voice by ear
description: Use after voice.settings, when the draft voice profile is ready. The person listens to the test lines and approves the voice, or sends it back; only an approved profile voices videos.
tier: fast
---

# Approve the voice by ear

Only the person approves a voice, by listening to it. An agent never approves it: not you, not a subagent, not another session.

## Steps

1. **Voice the test lines** one last time with the final settings (`voice-test`), and play `test/lines_polished.wav` to the person.
2. **Ask:** approve this voice for the videos?
   - **Yes:** add `"approved": { "by": "<the person's name>", "date": "<YYYY-MM-DD>" }` to `profile.json`. Then write `colletframe.voice.json` with `"profile"` set to the profile folder and without `"draft"`.
   - **No:** ask what is wrong and go back to the stage that fixes it: `voice.pronunciation` for words, `voice.settings` for pace and expression, `voice.source` for the sound of the voice itself.
3. **Check:** `node .colletframe/vendor/video-engine.mjs voice-check voice.approve`. Then offer the smoke check: `video.smoke` voices a line with the new voice.

The profile folder stays personal. To use the voice on another computer, the person copies the folder there and points `colletframe.voice.json` at it; never commit it or put it in the workspace.
