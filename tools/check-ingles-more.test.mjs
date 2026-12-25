// node --test tools/check-ingles-more.test.mjs
// UC-JM-05 content guard for 2/ingelesa: every word has many clues and example sentences per level (the game picks a different one each time),
// clues never name their word, sentences always contain it, three levels get harder, the number topics are right.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { en, eu, es, euGen } from "./numbers-lib.mjs";

const root = path.resolve(import.meta.dirname, "../2/ingelesa");
const sb = { window: {} };
vm.createContext(sb);
const load = (f) => vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), sb, { filename: f });
for (const f of ["data-places.js", "data-units.js", "data-numbers.js"]) load(f);
for (const f of fs.readdirSync(path.join(root, "clues")).filter((x) => /^c\d+\.js$/.test(x))) load("clues/" + f);
for (const f of fs.readdirSync(path.join(root, "clues")).filter((x) => /^x\d+\.js$/.test(x)).sort()) load("clues/" + f);
load("clues/more.js");
const W = sb.window, CL = W.UNIT_CL, PL = W.PLACES_CL;

// every topic and its words, as the page builds them
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const baseNames = (k) => [...html.matchAll(new RegExp(`\\{k:"${k}"[^\\n]*?items:\\[(\\[.*?\\])\\]\\.map`, "g"))].flatMap((m) => [...m[1].matchAll(/\["([^"]+)","/g)].map((x) => x[1]));
const BASE = { animals: baseNames("animals"), colours: baseNames("colours"), numbers: baseNames("numbers"), places: baseNames("places") };
const topics = [...Object.entries(BASE).map(([k, items]) => ({ k, items, places: k === "places" })), ...W.UNIT_SETS.map((s) => ({ k: s.k, items: s.items.map((i) => i[0]), digits: !!s.digits }))];
const bare = (w) => w.replace(/^(a|an) /, "");
const MIN_CL = 8, MIN_S = 6;

test("should_have_the_four_base_topics_and_every_unit_topic_when_loading_data", () => {
  assert.deepEqual(Object.values(BASE).map((a) => a.length), [10, 10, 10, 10]);
  assert.ok(topics.length >= 21, "topics: " + topics.length);
});

for (const t of topics) {
  test(`should_give_every_word_many_clues_and_sentences_per_level_when_topic_${t.k}`, () => {
    for (const w of t.items) {
      const cl = t.places ? PL[w] : CL[w] && CL[w].cl, s = CL[w] && CL[w].s;
      assert.ok(cl && cl.length === 3, `${w}: three levels of clues`);
      cl.forEach((lvl, i) => assert.ok(lvl.length >= MIN_CL, `${w}: level ${i + 1} has ${lvl.length} clues, needs ${MIN_CL}`));
      assert.ok(s && s.length === 3, `${w}: sentences in three levels`);
      s.forEach((lvl, i) => assert.ok(lvl.length >= MIN_S, `${w}: level ${i + 1} has ${lvl.length} sentences, needs ${MIN_S}`));
    }
  });
  test(`should_not_name_the_word_in_its_clues_and_always_use_it_in_its_sentences_when_topic_${t.k}`, () => {
    for (const w of t.items) {
      const b = bare(w), re = new RegExp("\\b" + b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(s|es)?\\b", "i"), cl = t.places ? PL[w] : CL[w].cl;
      cl.forEach((lvl) => lvl.forEach((c) => assert.ok(!re.test(c[0]), `${w}: clue names the word: ${c[0]}`)));
      CL[w].s.forEach((lvl) => lvl.forEach((x) => assert.ok(re.test(x), `${w}: sentence without the word: ${x}`)));
    }
  });
  test(`should_have_english_basque_and_spanish_in_every_clue_and_no_dashes_or_duplicates_when_topic_${t.k}`, () => {
    for (const w of t.items) {
      const cl = t.places ? PL[w] : CL[w].cl;
      cl.forEach((lvl, i) => {
        assert.equal(new Set(lvl.map((c) => c[0])).size, lvl.length, `${w}: repeated clue in level ${i + 1}`);
        lvl.forEach((c) => { assert.equal(c.length, 3, `${w}: ${c[0]}`); c.forEach((x) => assert.ok(typeof x === "string" && x.trim().length > 2 && !/[—–]/.test(x), `${w}: bad text ${x}`)); assert.notEqual(c[1], c[0]); assert.notEqual(c[2], c[0]); });
      });
      CL[w].s.forEach((lvl, i) => { assert.equal(new Set(lvl).size, lvl.length, `${w}: repeated sentence in level ${i + 1}`); lvl.forEach((x) => assert.ok(!/[—–]/.test(x) && /^[A-Z]/.test(x) && /[.!?]$/.test(x), `${w}: ${x}`)); });
    }
  });
  test(`should_get_longer_from_level_to_level_when_topic_${t.k}`, () => {
    const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length, len = (c) => c[0].split(/\s+/).length;
    const per = [0, 1, 2].map((l) => avg(t.items.flatMap((w) => (t.places ? PL[w] : CL[w].cl)[l].map(len))));
    assert.ok(per[0] < per[1] && per[1] < per[2] || t.digits, `${t.k}: average clue length by level ${per.map((x) => x.toFixed(1))}`);
    assert.ok(per[0] <= 9, `${t.k}: level 1 clues too long (${per[0].toFixed(1)} words)`);
  });
}

test("should_write_the_number_words_right_in_english_spanish_and_basque_when_listing_the_number_topics", () => {
  const known = { 11: ["eleven", "once", "hamaika"], 19: ["nineteen", "diecinueve", "hemeretzi"], 20: ["twenty", "veinte", "hogei"], 21: ["twenty-one", "veintiuno", "hogeita bat"], 31: ["thirty-one", "treinta y uno", "hogeita hamaika"],
    40: ["forty", "cuarenta", "berrogei"], 58: ["fifty-eight", "cincuenta y ocho", "berrogeita hemezortzi"], 60: ["sixty", "sesenta", "hirurogei"], 77: ["seventy-seven", "setenta y siete", "hirurogeita hamazazpi"],
    80: ["eighty", "ochenta", "laurogei"], 99: ["ninety-nine", "noventa y nueve", "laurogeita hemeretzi"], 100: ["one hundred", "cien", "ehun"], 200: ["two hundred", "doscientos", "berrehun"], 500: ["five hundred", "quinientos", "bostehun"],
    1000: ["one thousand", "mil", "mila"], 10000: ["ten thousand", "diez mil", "hamar mila"] };
  for (const [n, [e, s, u]] of Object.entries(known)) assert.deepEqual([en(+n), es(+n), eu(+n)], [e, s, u], String(n));
  assert.equal(euGen("hamabi"), "hamabiren");
  assert.equal(euGen("hamar"), "hamarren");
  assert.equal(euGen("bost"), "bosten");
  assert.equal(euGen("hogeita bat"), "hogeita baten");
  // the topics hold exactly the numbers they announce and each item is the word of its own digit
  for (const s of W.UNIT_SETS.filter((x) => x.digits)) for (const [e, u, sp, n] of s.items) assert.deepEqual([e, u, sp], [en(n), eu(n), es(n)], `${s.k} ${n}`);
  const all = W.UNIT_SETS.filter((x) => x.digits).flatMap((s) => s.items.map((i) => i[3]));
  assert.ok(all.includes(21) && all.includes(99) && all.includes(100) && all.includes(1000));
  assert.equal(new Set(all).size, all.length, "a number appears in two topics");
});

test("should_have_an_audio_file_for_every_number_word_when_the_audio_is_generated", { skip: !fs.existsSync(path.join(root, "audio/en/twenty-one.mp3")) && "audio of the number words not generated yet" }, () => {
  for (const s of W.UNIT_SETS.filter((x) => x.digits)) for (const it of s.items) for (const sl of ["", "-slow"]) assert.ok(fs.existsSync(path.join(root, "audio/en", it[0].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + sl + ".mp3")), it[0] + sl);
});
