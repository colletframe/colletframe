---
id: video.docs
title: Make the upload package of a video
description: Use when a video task is accepted and the person needs everything to upload it to YouTube or another network — title, description, chapters, tags, subtitles, thumbnail and the files. Writes docs/upload.md and release/ from its template and checks it.
tier: balanced
---

# Make the upload package of a video

The person uploads the video by hand; the agent publishes nothing. The package gathers everything the upload needs, in the task folder:

```
tasks/active/<id>/
├── docs/upload.md
└── release/        the files to upload: the video, subtitles, thumbnail
```

## Steps

1. **Copy the release files** from `out/<task-id>/` into `release/`: the accepted render, the subtitles per language, the thumbnail. For a Short: the 9:16 render with burned-in captions.
2. **Write** `docs/upload.md` from the template. The chapters follow the storyboard's times; the description carries what the rules in `collet.kb/rules/` say every upload must carry (links, languages).
3. **Check:** `node .colletframe/vendor/video-check.mjs tasks/active/<id> video.docs`. Then tell the person the package is ready, and that the task is finished with `task.done` after the upload.

## Template: `docs/upload.md`

```markdown
# Upload: <video title>

Network: <YouTube, or another>
Format: <16:9 | 9:16 Short>

## Title
<title>

## Description
<description, with the links and languages the rules require>

## Chapters
0:00 <chapter>

## Tags
<tag>, <tag>

## Subtitles
<language>: release/<file>

## Thumbnail
release/<file>

## Files
| File | What |
|---|---|
| <video file in release/> | the video |
```
