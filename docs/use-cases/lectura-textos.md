# UC-JM-08 Reading: a child opens the reading page and reads a text

Actor: child (or an adult helping). Page: `<course>/irakurmena/` for each of the 12 courses.

Main flow: open the page (home shows the full text count), press start, read a text, answer the questions, see the
explanation for each answer. Alternatives: change language (eu/es/en), listen to the audio, dictation mode.
Errors and edge cases: slow network (only the first two text files block the first paint, the rest load in the
background and the count comes from `TEXT_TOTAL`), offline (the service worker has every text file), missing audio
(404 is ignored). Level rules: `docs/reading-levels.md`.
Tests: `e2e/lectura.spec.js` (UC-JM-08), `tools/check-texts.test.mjs`, `tools/check-readability.test.mjs`, `tools/check-perf.test.mjs`.
