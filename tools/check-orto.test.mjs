// node --test tools/check-orto.test.mjs
// UC-JM-06 content guard for the Ortografia pages: accent rules in the word bank are consistent, every question is well formed
// and every dictation sentence has audio (normal and slow).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const sb = { window: {} };
vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(root, "assets/orto-data.js"), "utf8"), sb);
const D = sb.window.ORTO;

test("should_follow_the_spanish_accent_rules_when_checking_the_word_bank", () => {
  const bad = [];
  for (const { w, c } of D.tilde) {
    const tilde = /[áéíóú]/.test(w), ends = /[nsaeiouáéíóú]$/i.test(w);
    if (c === "a" && tilde !== ends) bad.push("aguda " + w);
    if (c === "l" && tilde === ends) bad.push("llana " + w);
    if ((c === "e" || c === "s" || c === "h") && !tilde) bad.push("tilde obligatoria " + w);
    if ((c === "d" || c === "m") && tilde) bad.push("sin tilde " + w);
  }
  assert.deepEqual(bad, []);
});

test("should_have_no_repeated_words_in_the_bank", () => {
  const w = D.tilde.map((x) => x.w);
  assert.deepEqual([...w.filter((x, i) => w.indexOf(x) !== i)], []);
});

test("should_have_valid_gap_questions_when_checking_sentences", () => {
  for (const k of ["dia", "hom", "eus"]) for (const q of D[k]) {
    assert.ok(q.t.includes("___"), q.t);
    assert.ok(q.a >= 0 && q.a < q.o.length, q.t);
    assert.ok(q.es && q.eu, q.t);
  }
});

test("should_have_one_correct_spelling_and_wrong_variants_when_checking_choices", () => {
  for (const k of ["sp", "eu"]) for (const q of D[k]) {
    assert.ok(q.bad.length >= 1 && !q.bad.includes(q.w), q.w);
    assert.ok(q.es && q.eu, q.w);
  }
});

test("should_have_audio_for_every_dictation_sentence_when_checking_files", () => {
  const missing = [];
  for (const [lang, list] of [["es", D.dictEs], ["eu", D.dictEu]]) for (const x of list) for (const sl of ["", "-slow"]) {
    const f = path.join(root, `assets/orto/audio/${lang}/${x.id}${sl}.mp3`);
    if (!fs.existsSync(f) || fs.statSync(f).size < 500) missing.push(f);
  }
  assert.deepEqual(missing, []);
});

test("should_cover_every_level_with_dictations_when_checking_levels", () => {
  for (let lv = 1; lv <= 6; lv++) assert.ok(D.dictEs.filter((x) => x.l <= lv).length >= 5, "es level " + lv);
});
