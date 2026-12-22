# Jakin-mina: test coverage (2026-12-22)

The site has no build step, so coverage is measured in two places and read together.

| Code | How | Result |
|---|---|---|
| `tools/*.mjs` (content checks, readability, text library) | `node --test --experimental-test-coverage tools/*.test.mjs` | check-content 86% lines, readability 83%, texts-lib 100%, reading-levels 100% |
| `assets/gh-sync.js` (logic) | `tools/gh-sync.test.mjs`, loaded with the file URL as `filename` so Node counts it | logic lines covered; the dialog (lines 164 to 262) is not |
| `assets/gh-sync.js` (dialog) and `assets/dictword.js` | Playwright `page.coverage` while `e2e/gh-sync.spec.js` and `e2e/dictword.spec.js` run (one-off measurement, not in CI) | gh-sync 86.3% lines, dictword 98.9% lines |

Read together, the unit tests cover what the browser run misses in `gh-sync.js` (message validation, merge, prototype pollution guards) and
the browser run covers the dialog that the unit tests cannot reach: about 97% of its lines are exercised by at least one of the two
(estimated from the two lists of missed lines, not merged by a tool), and `dictword.js` 99%. Not measured: `assets/shell.js`, `kit.js`,
`appbar.js`, `orto.js`, `pwa.js` (UI code verified by the 56 E2E tests, axe and 320 px checks, but with no coverage number), and the inline
scripts of the activity pages.
