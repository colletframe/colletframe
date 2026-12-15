---
'@colletframe/core': minor
'@colletframe/skills': minor
'@colletframe/cli': minor
'@colletframe/workflow-video': minor
---

A workflow package can ship more than one workflow. In `workflow.json`:
- `brings` lists the workflows installed together with this one;
- `partOf` marks a workflow that comes with another and is never installed on its own.

`workflow add` refuses such a workflow and names the one to install. `workflow list` shows it as "comes with".

`@colletframe/workflow-video` now brings the `voice` workflow. It runs once per voice:
- `voice.source` records with a guide, or takes given recordings the person has the right to use. It refuses a bad reference with the reason (sample rate, length, clipping, level, noise).
- `voice.clean`.
- `voice.clone` measures how similar the test lines sound to the reference.
- `voice.pronunciation` keeps a dictionary of respellings and stresses.
- `voice.settings` sets pace and expression and writes the voice's conventions in `voice.md`.
- `voice.approve` is the approval by ear.

The profile lives in a personal folder named in `colletframe.voice.json`, never in the workspace or git. Videos use only an approved profile. New engine tools: `voice-inspect`, `voice-test`, `voice-check`, and `speak --draft`.
