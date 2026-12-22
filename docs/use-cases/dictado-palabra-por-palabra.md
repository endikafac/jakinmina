# UC-JM-09 Dictation word by word (courses 1, 2 and 3)

Actor: child of 1st, 2nd or 3rd grade (6 to 9 years), alone or with an adult. Page: `1/irakurmena/`, `2/irakurmena/` and `3/irakurmena/`, Dictation.

Main flow: open Dictation, press "Palabra por palabra" (Hitzez hitz). The page says ONE word, very slowly, and the child
writes it in the notebook. The child presses "Siguiente" when ready, "Anterior" to go back, "Decir la palabra" to repeat.
The word is never shown. At the end the existing "ver el texto" button shows the text to correct it.

Alternatives: three speeds (Despacio 0.6, Muy despacio 0.42, Lentísimo 0.3, default Muy despacio); automatic mode with a pause of
4, 7, 10 or 15 seconds plus a little extra for long words; punctuation read after its word ("casa, punto") or off;
"Muy despacio" button (audio at half speed) for the whole passage in every course that has it (1, 2 and 3).
Errors and edge cases: no browser voice (the buttons still work, nothing is spoken); the Basque voice is missing (falls back to
a Spanish voice, as the rest of the site); leaving the card or pressing "ver el texto" stops speech and timers; settings
(speed, pause, punctuation) are kept in the browser.
Out of scope: recorded audio per word (not produced yet, the browser voice is used); courses 3 and up do not show the button.
Needs a fluent reader: Basque wording of the new buttons and of the punctuation names.
Tests: `tools/dictword.test.mjs` (tokens, stepper, speeds), `e2e/dictword.spec.js` (UC-JM-09, fake speech: one word at a time,
slow rate, never shown, next/previous, automatic mode stops, 320 px).
