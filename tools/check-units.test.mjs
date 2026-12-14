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

test("should_have_an_own_illustration_per_word_without_written_words", () => {
  const bad = [];
  for (const u of U) for (const it of u.items) {
    const f = path.join(root, "img", slug(it[0]) + ".svg");
    if (!fs.existsSync(f)) { bad.push("missing " + slug(it[0])); continue; }
    const s = fs.readFileSync(f, "utf8");
    if (/<svg[^>]*viewBox="0 0 400 300"/.test(s) === false) bad.push("viewBox " + slug(it[0]));
    const texts = [...s.matchAll(/<text[^>]*>([^<]*)<\/text>/g)];
    if (u.k === "months") { if (texts.length !== 1 || !/^\d+$/.test(texts[0][1])) bad.push("months text " + slug(it[0])); }
    else if (texts.length) bad.push("text in " + slug(it[0]));
    if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(s)) bad.push("emoji in " + slug(it[0]));
  }
  assert.deepEqual(bad, []);
});

test("should_have_clues_and_sentences_for_every_word_of_every_set", async () => {
  const vm = await import("node:vm");
  const win = { UNIT_CL: {} };
  for (const f of fs.readdirSync(path.join(root, "clues")).filter(n => /^c\d\.js$/.test(n)))
    vm.runInNewContext(fs.readFileSync(path.join(root, "clues", f), "utf8"), { window: win });
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const words = [...U.flatMap(u => u.items.map(i => i[0]))];
  const bad = [];
  for (const w of words) {
    const c = win.UNIT_CL[w];
    if (!c) { bad.push("missing " + w); continue; }
    if (c.cl.length !== 3 || c.cl.some(l => l.length !== 2 || l.some(t => t.length !== 3 || t.some(x => !x)))) bad.push("cl " + w);
    if (c.s.length !== 3 || c.s.some(l => l.length !== 2 || l.some(x => !x))) bad.push("s " + w);
    const bare = w.replace(/^(a|an) /, "").toLowerCase();
    for (const l of c.cl) for (const t of l) if (new RegExp("\\b" + bare + "\\b", "i").test(t[0])) bad.push("clue contains " + w);
    for (const l of c.s) for (const x of l) if (!x.toLowerCase().includes(bare)) bad.push("sentence lacks " + w);
  }
  assert.deepEqual(bad, []);
});
