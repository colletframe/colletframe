---
id: voice.source
title: Get the source recording of a voice
description: Use when the person wants their own voice for their videos (video.voice-choice offers it), or wants to make a voice from recordings they give. Starts a draft voice profile in a personal folder, guides the recording with quality hints or takes the given recordings, and refuses a bad reference with the reason.
tier: balanced
---

# Get the source recording of a voice

The voice workflow runs once per voice: source, clean, clone, pronunciation, settings, approval by ear. It makes a **voice profile**, a folder outside the workspace. Voice recordings never enter the workspace or git, and nobody's voice is cloned without their right to it.

## Steps

1. **Where the profile lives.** Ask the person for a personal folder outside the workspace, for example `~/colletframe-voices/<name>`. Create it, and write `colletframe.voice.json` in the workspace root:

   ```json
   { "voiceVersion": 1, "profile": "default", "draft": "<absolute path of the profile folder>" }
   ```

   Keep `"profile"` as it was: the videos keep their voice until this one is approved. If `.gitignore` does not list `colletframe.voice.json`, add it.
2. **Whose voice.** Ask whose voice it is. It must be the person's own voice, or a voice they have the right to use, with the owner's permission. Never clone a voice the person has no right to; stop here if they cannot say they have it.
3. **The recording.**
   - **Recorded now:** give the person the guide below, then the script to read, in the language of the videos. Ask for 30 to 60 s of speech.
   - **Given recordings:** take the cleanest 30 to 60 s of one speaker, with no music or other voices. If they are not WAV, convert them with ffmpeg and keep the sample rate: `ffmpeg -i <file> -ac 1 <profile>/source.wav`.

   Save it as `<profile>/source.wav`.
4. **Check the recording:** `node .colletframe/vendor/video-engine.mjs voice-inspect <profile>/source.wav`. It refuses a recording with:
   - a sample rate below 32 kHz (a Bluetooth headset);
   - less than 10 s of speech;
   - clipping;
   - speech that is too quiet;
   - a noisy room.

   Tell the person the reason it gives, and ask for a new recording until it passes. Never lower the bar to let a bad reference through: a bad reference gives a thin, noisy clone, and that shows only after voicing.
5. **Write** `<profile>/profile.json`:

   ```json
   {
     "voiceVersion": 1,
     "name": "<the voice's name>",
     "lang": "<en|ru|…>",
     "source": { "kind": "recorded|given", "rights": "<own voice | permission from <owner>, <date>>" }
   }
   ```

6. **Check:** `node .colletframe/vendor/video-engine.mjs voice-check voice.source`. Then go on with `voice.clean`.

## Recording guide

- A quiet room with soft furnishings; no fan, no traffic, no echo.
- A proper microphone (a USB or headset microphone on a cable), about a hand's width from the mouth. Not a Bluetooth headset, and not the laptop's built-in microphone.
- 44.1 or 48 kHz, mono, WAV.
- Speak as in the videos: calm, at your normal pace, with short pauses between sentences.
- Peaks well below the maximum: if the meter turns red, lower the gain.

## Script to read (English)

> Hello, and welcome. In this video we will build a small project together, step by step. First, we open the terminal and create a new folder. Then we install what we need and run the first check. Does it pass? Not yet — so we look at the message, fix one line, and run it again. Now it works. Next, we add a test, commit the change, and open a pull request. That's it for today: a working project, a passing test, and a change ready for review. Thanks for watching.

## Script to read (Russian)

> Привет! В этом видео мы вместе соберём небольшой проект, шаг за шагом. Сначала откроем терминал и создадим новую папку. Потом установим всё нужное и запустим первую проверку. Прошла? Пока нет — значит, читаем сообщение, исправляем одну строку и запускаем снова. Теперь работает. Дальше добавим тест, сохраним изменение и откроем запрос на слияние. На сегодня всё: рабочий проект, зелёный тест и изменение, готовое к ревью. Спасибо, что смотрите.

For another language, write a script of the same shape: everyday sentences, a question, a pause, numbers.
