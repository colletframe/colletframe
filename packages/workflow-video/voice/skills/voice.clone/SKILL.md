---
id: voice.clone
title: Clone the voice and test it
description: Use after voice.clean, when the draft voice profile has a clean reference. Voices test lines with the draft voice and measures how close they sound to the reference.
tier: fast
---

# Clone the voice and test it

## Steps

1. **Voice the test lines:** `node .colletframe/vendor/video-engine.mjs voice-test`.
   - It voices the test lines in the profile's language with the draft voice, into `<profile>/test/lines_polished.wav`.
   - It measures how similar they are to the reference, using the voice model's own encoder, and writes the result to `<profile>/test/similarity.json`.
   - The similarity must be at least 0.75.
   - The draft voice is used only here and in the next stages; videos keep their voice until it is approved.
2. **If the similarity is too low,** the reference is the usual cause: go back to `voice.clean`, or to `voice.source` for a better recording. Say what the command printed.
3. **Offer to play** `test/lines_polished.wav`. Note what the person hears: words said wrongly go to `voice.pronunciation`, and the pace or the expression go to `voice.settings`.
4. **Check:** `node .colletframe/vendor/video-engine.mjs voice-check voice.clone`. Then go on with `voice.pronunciation`.
