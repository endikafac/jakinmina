# Jakin-mina · Ikasi jolastuz

Study site organised by school year (`5/`, later `2/`, ...), published with GitHub Pages: https://endikafac.github.io/jakinmina/

Every page shares the same top menu (`assets/shell.js`); each subject has its own colour.

| Folder | Subject | Colour |
|---|---|---|
| `5/ingelesa/` | English, organised by evaluation (`unit-2/` = Unit 2, At the safari park) | blue |
| `5/irakurmena/` | Reading comprehension (EU / ES / simple EN), random texts with questions | purple |
| `5/gorputza/` + `5/atletismoa/` | Physical Education (athletics) | green |
| `5/inguru/` | Environment (coming soon) | orange |
| `2/taula-periodikoa/` | 2nd grade: periodic table for kids (copy of `endikafac/tabla-periodica`, which stays online unchanged) | teal |

## Adding content

- **New topic in a subject:** copy `5/ingelesa/unit-2/` to a new folder and add a card to the landing (`5/ingelesa/index.html`, `evals` list, by evaluation).
- **English vocabulary:** `SETS` block at the top of the script in `5/ingelesa/unit-2/index.html` (`{id,title,unit,ev,items:[{en,eu,es}]}`). Vocabulary, flashcards, practice, dictation and quiz use it automatically. Add `img/<slug>.jpg` (slug of the English word, e.g. `a-bear.jpg`) and list it in `PHOTOS` to get picture exercises.
- **Reading texts:** new `5/irakurmena/texts-x.js` (same shape as `texts-a.js`) and a `<script>` line in `5/irakurmena/index.html`.
- **Audio:** `node tools/audio/gen-new.mjs ingles|texts` (Edge neural voices if the network allows it, otherwise Google TTS).

Images are public domain / CC0 (credits in `5/ingelesa/unit-2/img/CREDITS.md`). Progress is stored in each student's browser only. Optionally, a user can save it with their own Games Hub account (explicit button, nothing is sent before; see `docs/use-cases/gh-sync.md`).

## Adding a new year

Copy `5/` to e.g. `2/`, replace its content, set `data-year="2"` in its pages' `shell.js` tag, and give it a link in `assets/shell.js` (`YEARS`).

## App install and updates (PWA)

The site is an installable app (`manifest.webmanifest`, `sw.js`). **Before every commit that changes the site run `node tools/build-sw.mjs`**: it regenerates `sw.js` with a new version, so people who installed the app see the "Actualizar / Eguneratu" banner. Audio is cached on first use.

## Mobile navigation

One fixed bottom bar on every page (`assets/appbar.js`): Home, English, Reading, PE, Menu. Each app keeps its own sections in a pill row under the top bar. Language (EU / ES / EU+ES) is global: write texts as `<span class="eu">..</span><span class="es">..</span>`.
