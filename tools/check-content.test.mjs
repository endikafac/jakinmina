import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { checkFile, checkPage, findPages, parsePage, slug } from "./check-content.mjs";

const page = (body) => `<script>const SETS=[{id:"a",items:[${body}]}];</script>`;
const ctx = (over = {}) => ({ dir: ".", hasAudioDir: false, audioFiles: new Set(), imgFiles: new Set(), credits: "", ...over });

test("should_parse_items_and_explanations_when_the_page_has_idioms_with_how_blocks", () => {
  const r = parsePage(page(`{en:"a bear",eu:"hartza",es:"un oso"},{id:"i1",en:"Piece of cake",eu:"Oso erraza",es:"Pan comido",how:{eu:"Erraza.",es:"Fácil."}}`));
  assert.deepEqual(r.items.map((i) => i.en), ["a bear", "Piece of cake"]);
  assert.equal(r.hows.length, 1);
});

test("should_parse_the_photo_list_when_the_page_declares_PHOTOS", () => {
  assert.deepEqual(parsePage(`const PHOTOS=new Set(["a-bear","tusks"]);`).photos, ["a-bear", "tusks"]);
});

test("should_report_an_error_when_basque_or_spanish_is_empty", () => {
  const { errors } = checkPage(parsePage(page(`{en:"a bear",eu:"",es:"un oso"},{en:"a lion",eu:"lehoia",es:" "}`)), ctx());
  assert.equal(errors.length, 2);
  assert.match(errors[0], /Basque/);
  assert.match(errors[1], /Spanish/);
});

test("should_report_an_error_when_a_translation_key_is_missing", () => {
  const { errors } = checkPage({ items: [{ en: "x", eu: "y", es: undefined }], hows: [], photos: [] }, ctx());
  assert.match(errors[0], /Spanish/);
});

test("should_report_an_error_when_the_same_word_has_two_different_translations", () => {
  const { errors, warnings } = checkPage(parsePage(page(`{en:"claws",eu:"atzaparrak",es:"garras"},{en:"Claws",eu:"atzaparrak",es:"uñas"}`)), ctx());
  assert.equal(errors.length, 1);
  assert.equal(warnings.length, 0);
});

test("should_only_warn_when_an_item_is_an_exact_duplicate", () => {
  const { errors, warnings } = checkPage(parsePage(page(`{en:"paws",eu:"hankak",es:"patas"},{en:"paws",eu:"hankak",es:"patas"}`)), ctx());
  assert.equal(errors.length, 0);
  assert.match(warnings[0], /duplicate/);
});

test("should_report_an_error_when_an_explanation_is_empty", () => {
  const { errors } = checkPage(parsePage(page(`{id:"i1",en:"Piece of cake",eu:"Oso erraza",es:"Pan comido",how:{eu:"",es:"Fácil."}}`)), ctx());
  assert.match(errors[0], /explanation/);
});

test("should_report_an_error_when_a_listed_photo_is_missing_or_has_no_credit", () => {
  const parsed = { items: [], hows: [], photos: ["a-bear", "tusks"] };
  const { errors } = checkPage(parsed, ctx({ imgFiles: new Set(["tusks.jpg"]), credits: "| a-bear.jpg |" }));
  assert.equal(errors.length, 2);
  assert.match(errors[0], /a-bear.jpg does not exist/);
  assert.match(errors[1], /no entry in img\/CREDITS/);
});

test("should_warn_when_audio_is_missing_and_stay_quiet_when_there_is_no_audio_folder", () => {
  const parsed = parsePage(page(`{en:"A bear",eu:"hartza",es:"un oso"}`));
  assert.equal(checkPage(parsed, ctx()).warnings.length, 0);
  const w = checkPage(parsed, ctx({ hasAudioDir: true, audioFiles: new Set(["a-bear.mp3"]) })).warnings;
  assert.deepEqual(w.map((x) => /a-bear-slow/.test(x)), [true]);
});

test("should_build_the_same_slug_as_the_pages_do", () => {
  assert.equal(slug("A blessing in disguise"), "a-blessing-in-disguise");
  assert.equal(slug("greenhouse effect"), "greenhouse-effect");
});

test("should_find_no_content_errors_when_checking_the_real_site", () => {
  const root = path.resolve(import.meta.dirname, "..");
  const pages = findPages(root).map((f) => [f, checkFile(f)]).filter(([, r]) => r);
  assert.ok(pages.length >= 1, "at least one vocabulary page");
  for (const [f, r] of pages) assert.deepEqual(r.errors, [], f);
});

test("should_use_the_corrected_spanish_for_enclosures_and_spill_the_beans", () => {
  const f = findPages(path.resolve(import.meta.dirname, "..")).find((p) => p.includes("unit-2"));
  const { items } = parsePage(requireText(f));
  assert.equal(items.find((i) => i.en === "enclosures")?.es, "recintos");
  assert.equal(items.find((i) => i.en === "Spill the beans")?.es, "Descubrir el pastel");
});

import fs from "node:fs";
const requireText = (f) => fs.readFileSync(f, "utf8");
