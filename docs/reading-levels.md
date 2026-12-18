# Reading levels (texts in `<course>/irakurmena/`)

Defined as a primary and secondary teacher would: a text must be read in one short sitting and understood in
**all three languages** (Basque, Spanish, English). The bands live in `tools/reading-levels.mjs` and are
checked by `tools/check-readability.test.mjs` (`node tools/readability.mjs` prints the report).

| Course | Age | Spanish words per text | Avg words per sentence (max) |
|---|---|---|---|
| 1.º | 6-7 | 20-60 | 9 |
| 2.º | 7-8 | 40-140 | 11 |
| 3.º | 8-9 | 70-170 | 13 |
| 4.º | 9-10 | 90-190 | 15 |
| 5.º | 10-11 | 110-210 | 16 |
| 6.º | 11-12 | 130-240 | 18 |
| 1.º ESO | 12-13 | 150-270 | 19 |
| 2.º ESO | 13-14 | 170-300 | 20 |
| 3.º ESO | 14-15 | 190-330 | 21 |
| 4.º ESO | 15-16 | 210-360 | 22 |
| 1.º Bach | 16-17 | 230-450 | 24 |
| 2.º Bach | 17-18 | 250-500 | 25 |

Rules of thumb
- Basque takes about 20 % fewer words than Spanish for the same content; English is about equal. A language
  version far outside that ratio (eu 0.5-1.15, en 0.7-1.4 of the Spanish length) is suspect.
- One idea per sentence, explain every technical word in the same sentence, no idioms in the English version.
- Questions test understanding, not memory of numbers; the `w` evidence must be a quote from the text.
- Facts: only encyclopedic, widely documented facts; vague quantities ("about", "more than") instead of
  figures that are not certain; legends are told as legends. Every new wave goes through a fact review.
- Daily use: one or two texts a day is enough; the corpus is a reserve (300-400 texts per course, more is optional).
