---
'@colletframe/cli': patch
'@colletframe/workflow-video': patch
---

Fixes found by the release check of ColletFrame Video:
- In a workspace without git, `init`, `update`, `workflow` and `agent` no longer offer to commit.
- `mux` pads the sound with silence, so the video keeps its length and the timeline's tail after the last line is not cut.
- `tools` checks the ffmpeg version. The mix needs ffmpeg 4.4 or later; an older one is named with what to do.
- An ffmpeg failure shows its error lines.
