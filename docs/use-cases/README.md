# Use cases

Short list of what the site must keep doing. Ids appear in test names.

| Id | Use case | Checked by |
|----|----------|-----------|
| UC-JM-01 | A child learns and practises vocabulary (see, hear, choose, build, write, dictate, test) | manual run end to end on desktop and 390 px; `tools/check-content.mjs` guards the data |
| UC-JM-02 | The site works on a 320 px phone: no horizontal scroll, accessible, 44 px tap targets | `e2e/pages.spec.js` |
| UC-JM-03 | Every word has Basque, Spanish and English, a photo when concrete, and audio | `tools/check-content.mjs`, `tools/check-content.test.mjs` |
| UC-JM-04 | Installed app updates when content changes | `tools/build-sw.mjs`, CI fails when `sw.js` is stale |
| UC-JM-05 | A 2nd year child learns the places in town along a guided path with levels, games and an audio exam (see ingles-2-lugares.md) | `e2e/ingles-2.spec.js`, `tools/check-ingles2.test.mjs` |
| UC-JM-06 | Optional: a user saves their progress with their own Games Hub account (explicit click, popup bridge, nothing sent before) (see gh-sync.md) | `e2e/gh-sync.spec.js`, `tools/gh-sync.test.mjs` |
| UC-JM-07 | A child or parent finds, on the home page and on every course page, links to practise more in Games Hub (mental calculation of the course, programming robot, spatial vision) | `tools/gameshub.test.mjs`, `e2e/gameshub.spec.js` |

## UC-JM-01 Learn and practise
Actor: child (7 or 10-11 years). Main flow: open the unit, learn the words (photo, word, sound), practise (choose, letters, write), dictate, test. Alternative: no audio yet, the browser voice speaks. Error states: no photo shows an emoji or nothing, never a wrong picture; the page never shows "nothing to do", it falls back to free review.

## UC-JM-03 Content quality
Rules in the `jakinmina-calidad` skill: correct, understandable, memorable. The checker fails on empty EU/ES, two translations for one English word, missing or uncredited photos. Missing audio is a warning (generate with `tools/audio/gen-new.mjs`), use `--strict` to fail on it. Translations that need a fluent reader are listed in the pull request, never presented as confirmed.

## UC-JM-07 Practise more in Games Hub
Actor: child or parent. Main flow: on `/` or on a course page (1..6, e1..e4, b1, b2) the block "Practica más en Games Hub" shows 3 links: mental calculation (opens at the course: `?course=p1..p6|e1|e2`), programming robot and spatial vision. Each opens `https://gameshub-efc.web.app` in a new tab with `rel="noopener"`. Alternatives: no JavaScript, the site still works (the block is an extra). Errors: unknown course, no block (never a broken link). Abuse: the origin is a constant in `assets/gameshub.js` (single source), no user input goes into the URL. Account or progress are not touched (opt-in sync is UC-JM-06). Tap targets 56 px, no horizontal scroll at 390 px.
