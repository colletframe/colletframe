---
id: video.voice-choice
title: Choose the voice of the videos
description: Use when a video workspace is onboarded (onboarding runs it) or the person wants another voice for their videos. Chooses the neutral default voice, the person's own voice made with the voice workflow, or given recordings, and records the choice in colletframe.voice.json.
tier: fast
---

# Choose the voice of the videos

The voice is personal: `colletframe.voice.json` in the workspace root names the voice profile this developer uses, and it is never committed. If `.gitignore` does not list it, add it. Voice references and profiles never enter the workspace or git: a profile lives in a personal folder outside the workspace.

## Steps

1. **Check yourself.** If `colletframe.voice.json` exists and names `default`, or an approved profile (its `profile.json` has `"approved"` with a name and a date), say which voice is used and stop, unless the person wants to change it.
2. **Ask** which voice the videos use:
   - **the neutral default** — the voice model's own voice; nothing more to do;
   - **their own voice** — run the voice workflow (`voice.source` first) to record, clean, clone, test and approve it by ear; it takes a recording session of about 15 minutes;
   - **given recordings** — the voice workflow from the recordings the person gives, if they have the right to use that voice. Never clone a voice the person has no right to.
3. **Write** `colletframe.voice.json`:

   ```json
   { "voiceVersion": 1, "profile": "default" }
   ```

   or, for a profile, `"profile": "<absolute path of the profile folder>"`. A profile is used only after the person approved it by ear; until then the file names `default`.
