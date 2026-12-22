import test from "node:test";
import assert from "node:assert/strict";
import { loadTexts } from "./texts-lib.mjs";
import { uniqueLongest, share, validate } from "./option-patch.mjs";

test("should_flag_a_question_only_when_the_correct_option_is_the_single_longest", () => {
  assert.equal(uniqueLongest({ o: ["aa", "bbbb", "cc"], a: 1 }), true);
  assert.equal(uniqueLongest({ o: ["aa", "bbbb", "cc"], a: 0 }), false);
  assert.equal(uniqueLongest({ o: ["aaaa", "bbbb", "cc"], a: 0 }), false);   // tie: nothing to give away
});
test("should_measure_the_share_of_flagged_questions", () => {
  const T = [{ es: { qs: [{ o: ["a", "bb"], a: 1 }, { o: ["aa", "b"], a: 1 }] } }];
  assert.equal(share(T, "es"), 50);
});
const base = () => { const t = loadTexts("1")[0], p = { id: t.id, qi: 0 }; for (const l of ["eu", "es", "en"]) p[l] = [...t[l].qs[0].o]; return { t, p }; };
test("should_accept_a_patch_that_only_changes_wrong_options", () => {
  const { t, p } = base(), wrong = t.es.qs[0].a === 0 ? 1 : 0;
  p.es[wrong] = "Una opción falsa totalmente distinta";
  assert.deepEqual(validate("1", [p]), []);
});
test("should_refuse_a_patch_that_changes_the_correct_option_repeats_options_or_uses_dashes", () => {
  const { t, p } = base(), a = t.es.qs[0].a, wrong = a === 0 ? 1 : 0;
  const changed = structuredClone(p); changed.es[a] = "otra cosa"; assert.ok(validate("1", [changed]).some((x) => /correct option changed/.test(x)));
  const rep = structuredClone(p); rep.es[wrong] = rep.es[a]; assert.ok(validate("1", [rep]).some((x) => /repeated|correct option/.test(x)));
  const dash = structuredClone(p); dash.en[wrong] = "bad — option"; assert.ok(validate("1", [dash]).some((x) => /bad option text/.test(x)));
  assert.ok(validate("1", [{ id: "zzz", qi: 0 }]).some((x) => /unknown id/.test(x)));
});
test("should_refuse_a_filler_ending_repeated_on_many_wrong_options", () => {
  const T = loadTexts("1"), patch = [];
  for (const t of T.slice(0, 8)) { const q = t.es.qs[0], w = q.a === 0 ? 1 : 0, p = { id: t.id, qi: 0 }; for (const l of ["eu", "es", "en"]) p[l] = [...t[l].qs[0].o]; p.es[w] = "una afirmación falsa distinta en cada texto " + t.id + " con el paso del tiempo"; patch.push(p); }
  assert.ok(validate("1", patch).some((x) => /filler ending/.test(x)));
});
