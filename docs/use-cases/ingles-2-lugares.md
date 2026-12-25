# UC-JM-05 Learn the places in town (2nd year English)

Actor: child, 7 years, on a phone, tablet or computer. Page: `2/ingelesa/`, topic "Places in town" (10 words: castle, cinema, museum, station, hospital, park, library, shop, restaurant, swimming pool).

## Main flow
1. Open the topic. Three levels (easy, medium, hard); only the first is open. The level path has 11 steps and only the first is open.
2. Step "Read and listen": one word per screen with picture, sound (normal and slow), Basque and Spanish meaning, a random clue sentence of the level and a random example sentence.
3. Steps in order, each ~5 minutes, 60 % to open the next: flashcards, listen and choose, meaning, pairs, "where am I?", order the letters (check, red slots, hint), hangman (complete the word: 2 to 5 hidden letters by word size and level, a little person is drawn for each mistake), order the sentence, write alone, exam.
4. Exam: 5, 6 or 8 rounds (easy, medium, hard), always random, words may repeat across rounds. In each round 2 to 5 words are heard in an order (about 3, 4 or 5 by level, plus or minus one); the child taps the pictures in that order among 6, 8 or 10 random pictures, checks, and sees green or red slots.
5. Finishing the path opens the next level. Harder levels hide the translation behind a button, give fewer letters and use longer sentences.

## Alternative flows
- Free play: every game is open from the topic page at any time.
- No audio file: the browser voice speaks (en-GB).
- Keyboard: Enter continues or checks, 1-4 choose, letters fill the slots, Backspace undoes, Esc goes back.
- Sound effects can be switched off (the choice is remembered).

## Errors and states
- Wrong letter or word: slot or input turns red, the child can change it and check again, or ask for a hint; hints and many attempts give no point.
- Progress is kept in `localStorage` per topic and level; with storage blocked the page still works (nothing is saved).
- Illustrations never contain the written word. Clue sentences never contain the word they describe.

## Checked by
`e2e/ingles-2.spec.js` (flow, back button, exam, no text in images), `e2e/pages.spec.js` (320 px, axe, 44 px targets), `tools/check-ingles2.test.mjs` (clue data, audio files, images).

## UC-JM-05b Juegos de ingles: parejas, memoria, ahorcado y numeros

- **Parejas (en el camino)**: dos columnas a la vista, se toca palabra e imagen/significado. Un fallo no bloquea: siempre se puede terminar.
- **Memoria (solo juego libre)**: cartas boca abajo. Al terminar siempre se aprueba (minimo 60 %), nunca bloquea el paso al siguiente ejercicio.
- **Ahorcado**: 9/8/7 vidas segun nivel, mas letras erroneas que vidas (el muneco se puede ahorcar de verdad), puntuacion tolerante (cada fallo despues del segundo resta poco). Guiones y signos visibles.
- **Numeros**: temas 11-19, decenas, 21-40, 41-60, 61-80, 81-100, 200-10000 (en, eu, es; vigesimal vasco). Datos generados por `tools/gen-numbers.mjs` en `data-numbers.js`.
- **Pistas y frases**: cada palabra tiene al menos 8 pistas y 6 frases por nivel (`clues/c*.js`, `x1..x3.js`, `more.js`); en cada ronda se elige una distinta al azar.
- Pruebas: `e2e/ingles-2-games.spec.js`, `tools/check-ingles-more.test.mjs`.
- Pendiente: revision de euskera por persona nativa; mp3 de pistas/frases nuevas (de momento voz del navegador).
