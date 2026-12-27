import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import vm from "node:vm";

// UC-JM-07: links to Games Hub are valid (course exists, origin is the real one, safe attributes).
const ctx = { globalThis: null }; ctx.globalThis = ctx;
vm.runInNewContext(readFileSync("assets/gameshub.js", "utf8"), ctx);
const G = ctx.JM_GAMESHUB;
const FOLDERS = ["1", "2", "3", "4", "5", "6", "e1", "e2", "e3", "e4", "b1", "b2"];

test("UC-JM-07 should_map_every_jakinmina_course_folder_to_an_existing_game_course", () => {
  for (const f of FOLDERS) {
    assert.ok(existsSync(`${f}/index.html`), `folder ${f}`);
    assert.ok(G.GAME_COURSES.includes(G.COURSES[f]), `course of ${f}`);
  }
  assert.deepEqual(Object.keys(G.COURSES).sort(), [...FOLDERS].sort());
});

test("UC-JM-07 should_use_the_real_games_hub_origin_and_valid_course_param", () => {
  for (const f of FOLDERS) for (const l of G.links(f)) {
    const u = new URL(l.href);
    assert.equal(u.origin, "https://gameshub-efc.web.app");
    assert.match(u.pathname, /^\/(calculoMental|robot|giraEncaja)-EFC\/index\.html$/);
    const c = u.searchParams.get("course");
    if (l.game === "calculoMental") assert.equal(c, G.COURSES[f]); else assert.equal(c, null);
  }
});

test("UC-JM-07 should_give_every_link_both_languages_and_the_home_page_generic_links", () => {
  for (const l of G.links("")) { assert.ok(l.eu && l.es); assert.equal(new URL(l.href).search, ""); }
  assert.equal(G.links("3").length, 3);
});

test("UC-JM-07 should_be_loaded_by_the_shell_and_open_in_a_new_tab_safely", () => {
  assert.match(readFileSync("assets/shell.js", "utf8"), /assets\/gameshub\.js/);
  assert.match(readFileSync("assets/gameshub.js", "utf8"), /target="_blank" rel="noopener"/);
});
