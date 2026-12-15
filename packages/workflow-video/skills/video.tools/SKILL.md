---
id: video.tools
title: Install and check the video tools
description: Use when a video workspace is onboarded (onboarding runs it) or a video tool is missing or broken — ffmpeg, Docker, the engine and voice containers, the speech-recognition and voice models. Installs each only after the person's yes, shows every model's size before downloading it, and checks each after.
tier: balanced
---

# Install and check the video tools

A video workspace needs heavy tools. **Nothing is installed without the person's yes**, and every model's size is shown before it is downloaded. What is already installed and working is checked and left alone: running this again only installs what is missing.

## Steps

1. **See what is there:** `node .colletframe/vendor/video-engine.mjs tools`. It checks each tool and prints one line per tool: `✓` working, `✗` missing or broken with the reason. Show the person the list.
2. **For each missing tool, in this order, ask first.** Say what it is for, how it will be installed and how big it is; install only after the person's yes; then run `tools` again and check that its line is `✓`. If the person says no, stop and say which stages will not work without it.

   | Tool | What for | How to install |
   |---|---|---|
   | `ffmpeg` | mix, subtitles, frame sheet, thumbnail, loudness | Windows: `winget install Gyan.FFmpeg`; macOS: `brew install ffmpeg`; Debian/Ubuntu: `sudo apt-get install ffmpeg` |
   | `docker` | the engine and voice containers | Docker Desktop (Windows, macOS) or Docker Engine (Linux) from docker.com; the person installs it themselves and starts it |
   | `engine image` | render, recording, speech recognition (about 2.5 GB) | `node .colletframe/vendor/video-engine.mjs image` |
   | `voice image` | the voice model's runtime (about 11 GB with PyTorch and CUDA) | `node .colletframe/vendor/video-engine.mjs voice-image` |
   | `models` | the voice model (about 3.2 GB) and the speech-recognition model (about 1.6 GB), in the Docker volume `colletframe-video-models` | first `node .colletframe/vendor/video-engine.mjs models`: it reads the size of each from Hugging Face; show it, and after the person's yes run `models --download` |

3. **The voice model is pinned:** `ResembleAI/chatterbox` (MIT). Every line it makes carries a watermark that marks it as synthetic. Never use its gated or hosted variants, and never another model, without the person asking for it.
4. **GPU.** With an NVIDIA GPU and its container toolkit, the voice runs on the GPU; otherwise on the CPU, slower. `tools` says which.
5. **End** when every line of `tools` is `✓`.
