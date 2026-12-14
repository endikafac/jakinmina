# Jakin-mina: specification and roadmap

Static study site ("Ikasi jolastuz / Aprende jugando") for primary school pupils, organised by school year.
Live: https://endikafac.github.io/jakinmina/ . Repo: `endikafac/jakinmina`. Hosting: GitHub Pages (static, free).

## 1. Principles

- Kid-first: simple, fast, short sessions (15-20 min), gentle time advice, never blocking.
- Learn to remember: spaced repetition, paper dictation, look-cover-write-check, writing prompts.
- Bilingual support language: every text exists in Basque (EU) and Spanish (ES); a global switch EU / ES / EU+ES (default EU+ES). English content stays English.
- Works on phones first, installable, usable offline.
- No accounts, no personal data. By default nothing is sent to any server. The only exception is the optional, explicit "save my progress with a Games Hub account" (section 4, UC-JM-06).

## 2. Structure

```
index.html                year picker (5., 2. maila ...)
5/                        5th grade
  index.html              subjects of the year
  ingelesa/               landing by evaluation  ->  unit-2/ (the English app)
  irakurmena/             reading comprehension (135 texts x EU/ES/EN, plus short dictations (d-<id>.mp3), texts-*.js + texts-manifest.js)
  gorputza/ atletismoa/   PE landing and the athletics app
  inguru/                 environment (placeholder)
2/                        2nd grade
  index.html              subjects of the year
  ingelesa/ irakurmena/ matematika/   English basics (animals, colours, numbers), reading (24 texts), generated maths exercises
  taula-periodikoa/       periodic table for kids, copy of endikafac/tabla-periodica (see NOTICE.md)
assets/shell.js           shared top bar, landing renderer, i18n helpers, PWA head tags
assets/appbar.js          fixed mobile bottom bar + menu sheet (same on every page)
assets/kit.js             points, streak, study-time advice, paper dictation, read-only summary (tap the points chip)
assets/pwa.js             service worker registration, update banner, install prompt
sw.js / manifest.webmanifest   generated / PWA files
tools/build-sw.mjs        regenerates sw.js (run before every commit that changes the site)
```

Subject colours: English blue, Reading purple, PE green, Inguru orange, Maths pink, Periodic table teal. Each year has its own subject list (`YEARS[].subj` in `assets/shell.js`); the mobile bottom bar shows the courses on the home page and the year's subjects inside a course. Same menu on every page.

## 3. Conventions

- Language: write text as `<span class="eu">..</span><span class="es">..</span>`; in JS use `jmBi({eu,es})` or `tt(eu,es)`. Never mix both languages in one string.
- New English vocabulary: `SETS` in `5/ingelesa/unit-2/index.html` (`{id,title,unit,ev,items:[{en,eu,es}]}`); photo `img/<slug>.jpg` + `PHOTOS` list for picture exercises.
- New reading texts: new `texts-x.js` (shape of `texts-a.js`, 5-6 questions, same options order in all languages) and add it to `texts-manifest.js`. Short texts have no `len`, long ones `len:"long"`.
- Audio: `node tools/audio/gen-new.mjs ingles|texts` (Edge neural voices if the network allows WebSocket, otherwise Google TTS). Pages fall back to the browser voice when an mp3 is missing.
- Releases: `node tools/build-sw.mjs` then commit and push to `main`. The version hash changes, installed apps show "Update".
- Basque audio of reading texts: Google TTS. Tried the Aholab (UPV/EHU) DNN demo (aholab.ehu.eus/DNN/TTS) in bulk on 2026-12-08: it returned the same few recordings for different texts, so it is NOT used. Always check generated audio for duplicates (md5) before publishing.
- Images: public domain / CC0 only (credits in `5/ingelesa/unit-2/img/CREDITS.md`).

## 4. Data and privacy (current)

- Everything is stored in the browser (`localStorage`): `jm-prof` (points, streak, minutes per day), `jm-lang`, `jm-year`, `ing-v1` (English: Leitner boxes, known/weak), `irak-v1` (reading history), and athletics keys.
- Pupils can only see what they have done (tap the ⭐🔥⏱ chip): points, level, streak, minutes, words learned, texts read. There is no export/import screen on purpose (too much hassle for a child).
- **Optional sync (UC-JM-06, `assets/gh-sync.js`)**: Jakin-mina still has no accounts and no sync by default. Only if the user presses "Gorde aurrerapena / Guardar progreso" and then the Games Hub button, a popup to the Games Hub origin opens and the page sends the whitelisted study keys (`jm-prof`, `ing-v1`, `irak*-v1`) to that popup with `postMessage`, and receives a merged copy back. Nothing is requested from Games Hub before that click; language and sound settings are never shared; local data is never lowered or deleted by a merge. The data belongs to the user's own Games Hub account. This implements, in a smaller form, the sync described in section 7 (no family codes or teacher views).
- Limits: no automatic sync across devices, no profiles per child on one device, iOS Safari may clear data of web pages unused for a week (installed app is safer). The browser is asked to keep the data (`storage.persist`).

## 4b. Duplicated project: periodic table

`2/taula-periodikoa/` is a copy of https://github.com/endikafac/tabla-periodica (used by other people at https://endikafac.github.io/tabla-periodica/). The original repo and URL must not be changed. The copy keeps its own look (es/ and eu/ pages) and gets the Jakin-mina landing, the site-wide service worker and manifest. Updates to the original are not synced automatically (see `2/taula-periodikoa/NOTICE.md`).

## 5. Parked ideas (decided not to ship for now, 2026-12-07)

- **Progress backup/restore screen**: backup code `JM1.` (base64url of gzip JSON of the localStorage keys), file download, share, restore with preview, 7-day reminder. It worked, but asking a child to save a code and upload it later is a hassle, so it was removed. Code is in git history: commit `101d3e4` (`progreso/index.html`, backup reminder in `assets/kit.js`). Revisit only together with accounts (section 6), where it becomes the import format.

## 6. Known gaps / backlog (no accounts needed)

- Review the Basque of generated texts with a fluent speaker.
- More short texts on topics kids like; more audio quality (neural voices from an unrestricted network).
- Athletics: points only on the quiz; no paper dictation by design.
- `trail` translation in Unit 2 should be confirmed with the pupil's notebook.
- Optional: per-device profiles (namespace the localStorage keys).

## 7. Version 2: accounts (only if families ask)

Trigger: schools or families ask for progress that follows the child across devices or for teacher/parent views.
This needs a backend and is a different level of project (privacy of minors, consent, cost, maintenance).

Suggested stack (to be decided then): Vercel (frontend + API routes) or integrate into Games Hub, with a managed database and auth (e.g. Supabase or Neon + Auth.js).

Design notes:
- **Identity without personal data**: family code or magic link to a parent email; child profiles are nicknames only. No names, no photos, no tracking or ads.
- **Consent**: parental consent flow, privacy notice in EU/ES, data deletion and export from the progress screen.
- **Data model**: `family(id)`, `profile(id, family_id, nickname, year)`, `progress(profile_id, key, value_json, updated_at)` mirroring the current localStorage keys, `device(id, profile_id)` for sync.
- **Sync**: last-write-wins per key, with merge rules where it matters: `xp` max, `days` union keeping max minutes, `streak` latest, English `box` per word latest `due`, reading `res` union by id+date.
- **Migration**: the parked `JM1.` backup code (see section 5) becomes the import format, so existing users can join later without losing progress.
- **Teacher/parent view**: read-only dashboard per family or class (points, streak, weak words, texts read).
- **Hosting**: keep the static site as is (GitHub Pages) and add an API; or move everything to Vercel. EDR rules apply when working on the corporate laptop: no credentials on the command line, prefer libraries over unsigned binaries.
- **Costs/risk**: free tiers are enough for a class; the real cost is compliance and support, so decide scope with the school first.

## 8. Audio repositories (one per year)

Reading audio is not stored in this repo. Each year has its own repo served by GitHub Pages (1 GB each, free): `endikafac/jakinmina-audio-2`, `-3`, `-5` (4 and 6 when needed). `texts-manifest.js` of each year sets `window.AUDIO_BASE` to `https://endikafac.github.io/jakinmina-audio-<y>/<y>/irakurmena/`. `AUDIO_BASE` can also be a list `[[idRegex, urlPrefix], ...]` to shard a year over several repos. Local working copies: `C:\AI-Anthropic\Alaia\audio-repos\` (generated by `tools/audio/gen-new.mjs` and `gen-aholab.mjs`, then pushed). This repo ignores `*/irakurmena/audio/`.

## 9. Growing the content (all years, 2026-12-08)

Years: `1`..`6` (primary) and `e1`..`e4` (ESO / DBH). Folder name = year id; labels live in `YEARS` in `assets/shell.js` (`t` long label, `s` short, `e` emoji, `subj` subjects). A new subject for a year = add its key to that year's `subj` and create the folder; a new year = copy a folder with `mkyear` (see git history) and add one entry to `YEARS`.

Reading texts (`<year>/irakurmena/texts-<letter>.js`, one file per batch, ids `<letter><n>` unique inside a year):
1. Write the batch (3 languages, same meaning, 3 questions for primary and 4 for ESO, 3 options, same correct index, `w` explains why).
2. `node tools/drop-dups.mjs <years>` removes repeated English titles; `node tools/merge-texts.mjs <years>` validates and rewrites `texts-manifest.js` (file list + `AUDIO_BASE`).
3. Audio: `YEARS=<years> node ../tools/audio/gen-new.mjs texts` (skips files that exist), then `node tools/sync-audio.mjs <years>` (md5 distinct check, copy to `../audio-repos/jakinmina-audio-<y>`, push).
4. `node tools/build-sw.mjs`, commit, push. Never publish before the md5 check.

Reading page features: wrong answers show the explanation; after a poor result (or the globe button during questions) the text is shown paragraph by paragraph with a translation underneath (language selectable, with audio); dictation of any text; one text a day is the goal (target ~300 texts per year).
Current size (2026-12-08): 1: 120, 2: 323, 3: 163, 4: 119, 5: 499, 6: 150, e1: 117, e2: 118, e3: 90, e4: 89.
Facts to keep out until verified: disputed records (for example who first climbed all fourteen eight-thousanders).
