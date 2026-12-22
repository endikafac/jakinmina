# UC-JM-08 Reading: a child opens the reading page and reads a text

Actor: child (or an adult helping). Page: `<course>/irakurmena/` for each of the 12 courses.

Main flow: open the page (home shows the full text count), press start, read a text, answer the questions, see the
explanation for each answer. Alternatives: change language (eu/es/en), listen to the audio, dictation mode.
Errors and edge cases: slow network (only the first two text files block the first paint, the rest load in the
background and the count comes from `TEXT_TOTAL`), offline (the service worker has every text file), missing audio
(404 is ignored). Level rules: `docs/reading-levels.md`.
Tests: `e2e/lectura.spec.js` (UC-JM-08), `tools/check-texts.test.mjs`, `tools/check-readability.test.mjs`, `tools/check-perf.test.mjs`.

## Owner decision 2026-12-22: no counts, draw from what is left
- The home of every reading course no longer shows how many texts the course has, nor "read/total". It shows only how many the child has read and the average.
- "Texto al azar" draws at random only from the texts not read yet (per language, `S.seen`); when none is left it starts again from all of them.
- Tests: `e2e/lectura.spec.js` (UC-JM-08: the total is not shown; with all but one text read, the draw returns that one).
- When there are user accounts, `S.seen` is what has to travel with the account (already inside the gh-sync data); nothing else changes.
