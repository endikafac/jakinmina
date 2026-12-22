// UC-JM-09: word by word dictation (courses 1 and 2): tokens, stepper, speeds.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
// the package is ESM, so load the browser script into a sandbox (as texts-lib.mjs does)
const sb = {}; sb.self = sb; vm.createContext(sb);
vm.runInContext(fs.readFileSync(new URL("../assets/dictword.js", import.meta.url), "utf8"), sb, { filename: new URL("../assets/dictword.js", import.meta.url).href });
const J = (x) => JSON.parse(JSON.stringify(x)); // plain objects of this realm for deepEqual
const D = { ...sb.JMDW, tokens: (...a) => J(sb.JMDW.tokens(...a)), RATES: J(sb.JMDW.RATES), PAUSES: J(sb.JMDW.PAUSES) };

test("should_give_one_token_per_word_without_punctuation_when_punctuation_is_off", () => {
  const t = D.tokens(["¿Dónde está el gato?", "Está en casa."], "es", false);
  assert.deepEqual(t.map((x) => x.say), ["Dónde", "está", "el", "gato", "Está", "en", "casa"]);
});

test("should_read_the_punctuation_name_after_its_word_when_punctuation_is_on", () => {
  const es = D.tokens(["Hola, Ana.", "¡Vamos!"], "es", true).map((x) => x.say);
  assert.deepEqual(es, ["Hola, coma", "Ana, punto", "Vamos, exclamación"]);
  assert.deepEqual(D.tokens(["Zer da hau?"], "eu", true).map((x) => x.say), ["Zer", "da", "hau, galdera ikurra"]);
  assert.deepEqual(D.tokens(["It is red."], "en", true).map((x) => x.say), ["It", "is", "red, full stop"]);
});

test("should_ignore_extra_spaces_quotes_and_ellipsis_when_tokenising", () => {
  assert.deepEqual(D.tokens(['  "Sí"   claro...  '], "es", false).map((x) => x.say), ["Sí", "claro"]);
  assert.deepEqual(D.tokens(["Pues... bien"], "es", true).map((x) => x.say), ["Pues, punto", "bien"]);
  assert.deepEqual(D.tokens([""], "es", true), []);
});

test("should_walk_forwards_and_backwards_without_leaving_the_list_when_stepping", () => {
  const s = D.stepper(D.tokens(["a b c"], "es", false));
  assert.equal(s.count, 3);
  assert.equal(s.cur().say, "a");
  s.prev(); assert.equal(s.index, 0);
  s.next(); s.next(); assert.equal(s.cur().say, "c"); assert.equal(s.done, false);
  s.next(); assert.equal(s.done, true); assert.equal(s.cur(), null);
  s.next(); assert.equal(s.index, 3);
  s.prev(); assert.equal(s.cur().say, "c");
  s.restart(); assert.equal(s.index, 0);
});

test("should_offer_three_decreasing_slow_speeds_all_clearly_below_normal_when_listing_rates", () => {
  const r = D.RATES.map((x) => x.r);
  assert.equal(r.length, 3);
  assert.ok(r.every((x) => x <= 0.6 && x >= 0.25));
  assert.deepEqual([...r].sort((a, b) => b - a), r);
  for (const x of D.RATES) assert.ok(x.eu && x.es && x.id);
});

test("should_wait_longer_for_longer_words_in_automatic_mode_when_computing_the_pause", () => {
  assert.equal(D.autoDelay(7, "casa"), 7000);
  assert.ok(D.autoDelay(7, "mariposa") > D.autoDelay(7, "casa"));
  assert.ok(D.PAUSES.every((p) => p >= 4));
});
