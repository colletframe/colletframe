---
'@colletframe/core': minor
'@colletframe/skills': minor
'@colletframe/cli': minor
---

Video targets. A new target kind `video` is the studio of a video workspace: the recording container and its scripts, the scene project and code, the shared motion library, takes, music and timelines. The designer's work stays a `brand` target, which video tasks only read; `target.add` describes its minimum (`BRAND.md`, `kit/VERSION`, `kit/`, `videos/<task-id>/`, `reviews/<task-id>.md`). `doctor` warns with `CF_DESIGN_KIT_INCOMPLETE` when a workspace with a `video` target has a `brand` target without `BRAND.md` or `kit/VERSION`, and stays silent when both exist. There is no demo target: what a video films is set up inside the recording container.
