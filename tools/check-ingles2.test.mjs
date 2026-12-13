// node --test tools/check-ingles2.test.mjs
// UC-JM-05 content guard for 2/ingelesa "places in town": every clue sentence has EU and ES, three levels, and audio (normal and slow).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../2/ingelesa");
const sb = { window: {} };
vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(root, "data-places.js"), "utf8"), sb);
const CL = sb.window.PLACES_CL;
const words = Object.keys(CL);
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const audio = (t) => [false, true].map((sl) => path.join(root, "audio/en", slug(t) + (sl ? "-slow" : "") + ".mp3"));

test("should_have_ten_places_with_three_levels_of_two_clues_when_loading_data", () => {
  assert.equal(words.length, 10);
  for (const w of words) {
    assert.equal(CL[w].length, 3, w);
    for (const lvl of CL[w]) { assert.ok(lvl.length >= 2, w); for (const c of lvl) { assert.equal(c.length, 3); assert.ok(c.every((x) => x.trim().length > 3), w + c[0]); } }
  }
});

test("should_not_name_the_place_inside_its_own_clue_when_reading_sentences", () => {
  for (const w of words) for (const lvl of CL[w]) for (const c of lvl) assert.ok(!new RegExp("\\b" + w + "\\b", "i").test(c[0]), `${w}: ${c[0]}`);
});

test("should_have_audio_for_words_clues_and_sentence_patterns_when_checking_files", () => {
  const need = new Set(["Yes, there is.", "No, there isn't."]);
  words.forEach((w, i) => {
    const y = words[(i + 1) % words.length];
    need.add(w);
    for (const lvl of CL[w]) for (const c of lvl) need.add(c[0]);
    [`There is a ${w}.`, `Is there a ${w}?`, `Is there a ${w} in the town?`, `There is a ${w} in the town.`, `Is there a ${w} next to the ${y}?`, `The ${w} is next to the ${y}.`].forEach((t) => need.add(t));
  });
  const missing = [...need].flatMap(audio).filter((f) => !fs.existsSync(f) || fs.statSync(f).size < 500);
  assert.deepEqual(missing, []);
});

test("should_have_one_text_free_illustration_per_place_when_checking_images", () => {
  for (const w of words) {
    const f = path.join(root, "img", slug(w) + ".svg");
    assert.ok(fs.existsSync(f), f);
    assert.ok(!fs.readFileSync(f, "utf8").includes("<text"), w + " shows its own name");
  }
});
