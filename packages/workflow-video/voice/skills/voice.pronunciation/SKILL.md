---
id: voice.pronunciation
title: Teach the voice how to say the product's words
description: Use after voice.clone, or whenever a video's voice says a word wrongly. Keeps the draft or approved voice profile's pronunciation dictionary — respellings and stresses of product names and terms — and tests each with the voice.
tier: balanced
---

# Teach the voice how to say the product's words

`<profile>/pronunciation.json` maps each word to how it is said:

- `{ "ColletFrame": "Collet Frame", "nginx": "engine x" }` respells a word;
- in Russian, `+` before a vowel marks the stress: `{ "замок": "зам+ок" }`.

The voice applies the respellings to every line before voicing it. Whole words match, and case does not matter.

## Steps

1. **Collect the words** the videos will say that a voice may get wrong: the product's name and its terms, from the product map (`collet.kb/knowledge/`), `wiki/content-plan.md` and the person, plus what they heard wrongly in `voice.clone`.
2. **Test each word** in a sentence: write the sentences to a JSON list, then voice them with `node .colletframe/vendor/video-engine.mjs speak <list.json> <profile>/test/words.wav --lang <lang> --draft` (without `--draft` once the voice is approved). Offer to play the result, and add a respelling for every word the person hears wrongly; then test it again.
3. **Write** `pronunciation.json`. Use `{}` when nothing needs a respelling.
4. **Check:** `node .colletframe/vendor/video-engine.mjs voice-check voice.pronunciation`. Then go on with `voice.settings`. When the voice is already approved, this skill only updates the dictionary.
