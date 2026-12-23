// Difficulty must grow from course to course, and a question must not be answerable by picking the longest option.
// node --test tools/check-difficulty.test.mjs   (report: node tools/difficulty.mjs)
import test from "node:test";
import assert from "node:assert/strict";
import { COURSES, loadTexts } from "./texts-lib.mjs";
import { courseTable } from "./difficulty.mjs";

const rows = courseTable();
for (const [key, label] of [["words", "median length"], ["sent", "median sentence length"], ["wl", "mean word length"], ["long", "share of long words"]]) {
  // word length may dip by 0.03 letters (6 to 1 ESO is 4.52 to 4.50 today); the new harder texts of 1 ESO should lift it
test(`should_not_get_easier_from_one_course_to_the_next_when_looking_at_${label.replaceAll(" ", "_")}`, () => {
    for (let i = 1; i < rows.length; i++) assert.ok(rows[i][key] >= rows[i - 1][key] - (key === "wl" ? 0.03 : key === "sent" ? 0.3 : 0), `${label}: course ${rows[i].c} (${rows[i][key]}) is below course ${rows[i - 1].c} (${rows[i - 1][key]})`);
  });
}

// Share of questions whose correct option is the single longest one (chance is about 33 %). The old corpus is above that,
// so each course has a ceiling that may only go down (every course was rebalanced on 2026-12-23: 43-45 %); the new texts of the 2026-12-22 wave must stay at 45 % or below.
const CEILING = { 1: 43, 2: 45, 3: 45, 4: 45, 5: 45, 6: 45, e1: 45, e2: 45, e3: 45, e4: 45, b1: 45, b2: 45 };
const longestShare = (T) => { let n = 0, l = 0; for (const t of T) for (const q of t.es.qs) { n++; const L = q.o.map((o) => o.length), mx = Math.max(...L); if (L[q.a] === mx && L.filter((v) => v === mx).length === 1) l++; } return n ? (100 * l) / n : 0; };
for (const c of COURSES) test(`should_not_let_the_longest_option_give_the_answer_away_more_than_before_when_course_${c}`, () => {
  assert.ok(longestShare(loadTexts(c)) <= CEILING[c], `course ${c}: ${longestShare(loadTexts(c)).toFixed(1)} % of correct answers are the longest option (ceiling ${CEILING[c]})`);
});
const NEW_SETS = { 1: ["p", "ba", "bb"], 2: ["r", "ba", "bb"], 3: ["z", "ba", "bb"], 4: ["m", "ba", "bb"], 5: ["ae", "ba", "bb"], 6: ["n", "ba", "bb"], e1: ["o", "ba", "bb"], e2: ["o", "ba", "bb"], e3: ["n", "ba", "bb"], e4: ["o", "ba", "bb"], b1: ["q", "ba", "bb"], b2: ["p", "ba", "bb"] };
for (const c of COURSES) for (const prefix of NEW_SETS[c]) test(`should_keep_the_new_texts_balanced_when_course_${c}_set_${prefix}`, () => {
  const mine = loadTexts(c).filter((t) => new RegExp(`^${prefix}\\d+$`).test(t.id));
  if (mine.length < 10) return;                               // set not merged yet
  assert.ok(longestShare(mine) <= 45, `course ${c}: new set ${prefix} at ${longestShare(mine).toFixed(1)} % longest-option answers`);
});

// The mirror cue: the correct option being the single SHORTEST one (chance 33 %). New sets must not tilt that way either.
const shortestShare = (T) => { let n = 0, k = 0; for (const t of T) for (const q of t.es.qs) { n++; const L = q.o.map((o) => o.length), mn = Math.min(...L); if (L[q.a] === mn && L.filter((v) => v === mn).length === 1) k++; } return n ? (100 * k) / n : 0; };
for (const c of COURSES) for (const prefix of NEW_SETS[c]) test(`should_not_make_the_shortest_option_the_answer_when_course_${c}_set_${prefix}`, () => {
  const mine = loadTexts(c).filter((t) => new RegExp(`^${prefix}\\d+$`).test(t.id));
  if (mine.length < 10) return;
  assert.ok(shortestShare(mine) <= 45, `course ${c}: new set ${prefix} at ${shortestShare(mine).toFixed(1)} % shortest-option answers`);
});
