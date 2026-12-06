# 5. maila · Ikasgidak

Study site for 5th grade (Primary), published with GitHub Pages: https://endikafac.github.io/ikasgidak/

Every page shares the same top menu (`assets/shell.js`); each subject has its own colour.

| Folder | Subject | Colour |
|---|---|---|
| `ingelesa/` | English, organised by evaluation (`unit-2/` = Unit 2, At the safari park) | blue |
| `irakurmena/` | Reading comprehension (EU / ES / simple EN), random texts with questions | purple |
| `gorputza/` + `atletismoa/` | Physical Education (athletics) | green |
| `inguru/` | Environment (coming soon) | orange |

## Adding content

- **New topic in a subject:** copy `ingelesa/unit-2/` to a new folder and add a card to the landing (`ingelesa/index.html`, `evals` list, by evaluation).
- **English vocabulary:** `SETS` block at the top of the script in `ingelesa/unit-2/index.html` (`{id,title,unit,ev,items:[{en,eu,es}]}`). Vocabulary, flashcards, practice, dictation and quiz use it automatically. Add `img/<slug>.jpg` (slug of the English word, e.g. `a-bear.jpg`) and list it in `PHOTOS` to get picture exercises.
- **Reading texts:** new `irakurmena/texts-x.js` (same shape as `texts-a.js`) and a `<script>` line in `irakurmena/index.html`.
- **Audio:** `node tools/audio/gen-new.mjs ingles|texts` (Edge neural voices if the network allows it, otherwise Google TTS).

Images are public domain / CC0 (credits in `ingelesa/unit-2/img/CREDITS.md`). Progress is stored in each student's browser only.
