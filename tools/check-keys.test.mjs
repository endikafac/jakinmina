// The marked answer must be the option the evidence (`w`) supports. Heuristic: an option that shares most of its words with the
// evidence while the marked one shares few, in Spanish AND English, pointing to the same option, is a wrong key (2026-12-23: e3 f1..f15
// and 5 aa2..aa7 had false options marked; see tools/answer-keys.mjs).
import test from "node:test";
import assert from "node:assert/strict";
import { COURSES, loadTexts } from "./texts-lib.mjs";
import { FIXES } from "./answer-keys.mjs";

const tok = (s) => (s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter((w) => w.length > 2).map((w) => w.slice(0, 5));
const score = (o, w) => { const W = new Set(tok(w)), O = [...new Set(tok(o))]; return O.length ? O.filter((x) => W.has(x)).length / O.length : 0; };
const suspect = (q) => { const s = q.o.map((o) => score(o, q.w)), best = Math.max(...s), bi = s.indexOf(best); return bi !== q.a && best >= 0.6 && s[q.a] <= best - 0.4 && s.filter((v) => v === best).length === 1 ? bi : -1; };
// Reviewed by hand: the marked option is right (negations, "not true" questions, evidence that quotes the wrong idea).
const REVIEWED_OK = new Set(["4:g24:0", "5:i10:3", "5:l1:0", "5:q3:2", "e1:f1:2", "e1:j7:3", "e1:n33:3", "e3:a2:1", "e4:a20:0", "e4:g11:2", "b2:j11:4"]);

test("should_mark_the_option_that_the_evidence_supports_in_every_question", () => {
  const bad = [];
  for (const c of COURSES) for (const t of loadTexts(c)) t.es.qs.forEach((q, i) => {
    const a = suspect(q), b = suspect(t.en.qs[i]);
    if (a >= 0 && a === b && !REVIEWED_OK.has(`${c}:${t.id}:${i}`)) bad.push(`${c}:${t.id}:q${i} marked ${q.a}, evidence points to ${a}`);
  });
  assert.deepEqual(bad, []);
});
test("should_keep_every_repaired_key_at_its_repaired_value", () => {
  const T = new Map(); const bad = [];
  for (const f of FIXES) { const t = (T.get(f.course) || T.set(f.course, loadTexts(f.course)).get(f.course)).find((x) => x.id === f.id); for (const l of ["eu", "es", "en"]) if (t[l].qs[f.qi].a !== f.a) bad.push(`${f.course}:${f.id}:${l}:q${f.qi}`); }
  assert.deepEqual(bad, []);
});
