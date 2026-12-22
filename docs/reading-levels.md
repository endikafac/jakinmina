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

## Analysis 2026-12-22 (`node tools/difficulty.mjs`)
Spanish text, medians per course. Every column grows from 1.º to 2.º Bach (guard: `tools/check-difficulty.test.mjs`).

| Course | Words | Words per sentence | Mean word length | Long words (9+ letters) |
|---|---|---|---|---|
| 1 | 34 | 6.7 | 4.13 | 2.8 % |
| 2 | 55 | 8.9 | 4.26 | 4.0 % |
| 3 | 97 | 11.1 | 4.35 | 5.1 % |
| 4 | 110 | 12.0 | 4.40 | 6.0 % |
| 5 | 135 | 12.4 | 4.45 | 6.5 % |
| 6 | 144 | 13.3 | 4.52 | 7.2 % |
| e1 | 189 | 13.8 | 4.50 | 7.3 % |
| e2 | 211 | 14.4 | 4.57 | 8.4 % |
| e3 | 238 | 14.5 | 4.62 | 8.7 % |
| e4 | 263 | 15.4 | 4.66 | 9.6 % |
| b1 | 314 | 17.6 | 4.78 | 11.4 % |
| b2 | 333 | 17.7 | 4.89 | 12.5 % |

Findings
- Length, sentence length and long-word share grow without a single inversion. Mean word length dips from 6.º (4.52) to 1.º ESO (4.50): the harder texts of the 2026-12-22 wave should lift it.
- The share of vocabulary a course introduces that no lower course used falls from 58 % (2.º) to about 20 % (ESO): the courses recycle and deepen words instead of jumping.
- Texts outside the length band are not errors: the owner wants many short texts in every course and some harder ones. Bands stay as guides, not as a reason to delete.
- Near duplicates: 1 found in 4,500 texts (course 1, "El pan" a13 and "El panadero" g23, 62 % of the same words): g23 deleted. The same subject at two levels (274 titles) is a spiral, not a duplicate: only 7 pairs share more than half of their words.
- Evidence (`w`) of the questions is in the text for 99 % of the texts; the weak ones are main-idea questions and legitimate paraphrases.
- Defect found: the correct answer is the single longest option in 46 % of questions of course 1, 62 % of course 4, 75 % of 2.º ESO and 90 % of 2.º Bach (chance 33 %). Options are shuffled when shown, so position gives nothing away, but length does. Mitigation: ceilings per course that may only go down, and the new wave must stay at 45 % or less. Pending: rewrite the distractors of the old texts, worst courses first (b2, e4, b1, e3, e2, e1).
