---
'@colletframe/workflow-video': patch
---

`render` no longer reports success for an empty or cut video. It took a render as finished once the mp4 had not grown for 5 seconds, so a heavy scene could end as a file with no video. It now waits until the exporter has closed the file, however long a frame takes, and then checks the video: it must be readable, and its length must match the project's. An error in a scene, or an import that cannot be resolved, stops the render at once and is shown. The fix is in the engine container: run `node .colletframe/vendor/video-engine.mjs image` after the update.
