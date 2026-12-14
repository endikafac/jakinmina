// node --test tools/check-texts.test.mjs
// Integration over the whole reading corpus + data mutation tests: each deliberate corruption must be caught by the validator.
import test from "node:test";
import assert from "node:assert/strict";
import { COURSES, loadTexts, validateTexts } from "./texts-lib.mjs";

for (const c of COURSES) {
  test(`should_have_a_sound_text_corpus_when_loading_course_${c}`, () => {
    const T = loadTexts(c);
    assert.ok(T.length >= 100, `course ${c} has ${T.length} texts`);
    assert.deepEqual(validateTexts(T).slice(0, 5), []);
  });
}

const clone = (o) => structuredClone(o);
const base = () => clone(loadTexts("e1").slice(0, 8));
const mutations = {
  "answer out of range": (T) => { T[0].es.qs[0].a = 9; },
  "duplicate option": (T) => { const q = T[2].eu.qs[0]; q.o[1] = q.o[0]; },
  "em dash in text": (T) => { T[4].en.text += " \u2014 oops"; },
  "missing language": (T) => { delete T[5].eu; },
  "missing question": (T) => { T[6].es.qs.pop(); },
  "duplicate id": (T) => { T[7].id = T[0].id; },
  "empty question": (T) => { T[0].en.qs[1].q = ""; },
};
test("should_accept_the_unmodified_sample", () => assert.deepEqual(validateTexts(base()), []));
for (const [name, mutate] of Object.entries(mutations)) {
  test(`should_catch_mutation_${name.replaceAll(" ", "_")}`, () => {
    const T = base(); mutate(T);
    assert.notDeepEqual(validateTexts(T), [], name);
  });
}
