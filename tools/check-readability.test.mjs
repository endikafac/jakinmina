// Reading levels: every course keeps a median text length and sentence length that suit the age,
// and the three languages of a text stay comparable (a translation that is far shorter or longer is suspect).
import test from "node:test";
import assert from "node:assert/strict";
import { COURSES, loadTexts } from "./texts-lib.mjs";
import { LEVELS } from "./reading-levels.mjs";
import { report, words } from "./readability.mjs";

for (const c of COURSES) {
  test(`should_keep_median_length_in_the_age_band_when_course_${c}`, () => {
    const r = report(c), [lo, hi] = LEVELS[c].words;
    assert.ok(r.med >= lo && r.med <= hi, `course ${c}: median ${r.med} words outside ${lo}-${hi}`);
  });
  test(`should_keep_most_sentences_short_enough_when_course_${c}`, () => {
    const r = report(c);
    assert.ok(r.sentLong.length / r.n <= 0.35, `course ${c}: ${r.sentLong.length}/${r.n} texts above ${LEVELS[c].sent} words per sentence`);
    assert.ok(r.sentAvg <= LEVELS[c].sent, `course ${c}: average sentence ${r.sentAvg}`);
  });
  test(`should_keep_the_three_languages_comparable_when_course_${c}`, () => {
    const bad = loadTexts(c).filter((t) => {
      const es = words(t.es.text), eu = words(t.eu.text) / es, en = words(t.en.text) / es;
      return eu < 0.5 || eu > 1.15 || en < 0.7 || en > 1.4;
    });
    assert.ok(bad.length / loadTexts(c).length <= 0.02, `course ${c}: ${bad.length} texts with a very different length by language: ${bad.slice(0, 8).map((t) => t.id).join(",")}`);
  });
}
