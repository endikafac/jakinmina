// node --test tools/check-units.test.mjs
// UC-JM-05 content guard for the extra topic sets of 2nd year English (data-units.js): complete glosses, no repeated word or picture
// inside a set (a repeated picture would make a question ambiguous), and audio (normal and slow) for every word.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "../2/ingelesa");
const sb = { window: {} }; vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(root, "data-units.js"), "utf8"), sb);
const U = [...sb.window.UNIT_SETS];
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

test("should_have_english_basque_spanish_and_a_picture_for_every_word", () => {
  assert.ok(U.length >= 8);
  for (const u of U) { assert.ok(u.eu && u.es && u.e && u.k, u.k); assert.ok(u.items.length >= 8, u.k); for (const it of u.items) assert.ok(it.length === 4 && it.every((x) => String(x).trim()), u.k + " " + it[0]); }
});
test("should_not_repeat_a_word_or_a_picture_inside_a_set", () => {
  for (const u of U) {
    const w = u.items.map((i) => i[0].toLowerCase()), p = u.items.map((i) => i[3]);
    assert.deepEqual([...w.filter((x, i) => w.indexOf(x) !== i)], [], u.k + " words");
    assert.deepEqual([...p.filter((x, i) => p.indexOf(x) !== i)], [], u.k + " pictures");
  }
});
test("should_have_audio_for_every_word_when_checking_files", () => {
  const missing = [];
  for (const u of U) for (const it of u.items) for (const sl of ["", "-slow"]) { const f = path.join(root, "audio/en", slug(it[0]) + sl + ".mp3"); if (!fs.existsSync(f) || fs.statSync(f).size < 500) missing.push(path.basename(f)); }
  assert.deepEqual(missing, []);
});
