// node --test tools/gh-sync.test.mjs
// UC-JM-06: optional Games Hub sync. Pure logic of assets/gh-sync.js (whitelist, validation, origin checks, never-lower guard).
import test from "node:test";
import assert from "node:assert"; // loose deepEqual: objects come from another vm realm
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { pathToFileURL } from "node:url";

const file = path.resolve(import.meta.dirname, "../assets/gh-sync.js");
const ctx = { module: { exports: {} }, URL };
vm.runInNewContext(fs.readFileSync(file, "utf8"), ctx, { filename: pathToFileURL(file).href });
const S = ctx.module.exports;
const mem = (init = {}) => { const m = new Map(Object.entries(init)); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => m.delete(k), m }; };
const merged = (keys, at = 1234) => ({ type: "gh-sync:merged", v: 1, keys, at });

test("should_expose_exact_whitelist", () => {
  assert.deepEqual([...S.WHITELIST].sort(), ["jm-prof", "ing-v1", "irak-v1", "irak1-v1", "irak2-v1", "irak3-v1", "irak4-v1", "irak5-v1", "irak6-v1", "irake1-v1", "irake2-v1", "irake3-v1", "irake4-v1", "irakb1-v1", "irakb2-v1"].sort());
  assert.ok(!S.WHITELIST.includes("jm-lang"));
});

test("should_collect_only_whitelisted_existing_keys_within_size", () => {
  const st = mem({ "jm-prof": '{"xp":5}', "jm-lang": "eu", "sfx-on": "1", "irak-v1": "x".repeat(S.MAX_LEN + 1), "ing-v1": "x".repeat(S.MAX_LEN) });
  const k = S.collectState(st);
  assert.deepEqual(Object.keys(k).sort(), ["ing-v1", "jm-prof"]);
  assert.equal(k["jm-prof"], '{"xp":5}');
});

test("should_use_default_origin_and_allow_override_only_on_localhost", () => {
  assert.equal(S.resolveOrigin("endikafac.github.io", "http://evil.test"), S.GH_ORIGIN);
  assert.equal(S.resolveOrigin("localhost", "http://localhost:4178/x"), "http://localhost:4178");
  assert.equal(S.resolveOrigin("127.0.0.1", "http://127.0.0.1:1"), "http://127.0.0.1:1");
  assert.equal(S.resolveOrigin("localhost", "javascript:alert(1)"), S.GH_ORIGIN);
  assert.equal(S.resolveOrigin("localhost", undefined), S.GH_ORIGIN);
});

test("should_trust_only_matching_origin_and_source", () => {
  const pop = {}, other = {};
  assert.equal(S.isTrustedEvent({ origin: S.GH_ORIGIN, source: pop }, pop, S.GH_ORIGIN), true);
  assert.equal(S.isTrustedEvent({ origin: "https://evil.test", source: pop }, pop, S.GH_ORIGIN), false);
  assert.equal(S.isTrustedEvent({ origin: S.GH_ORIGIN, source: other }, pop, S.GH_ORIGIN), false);
  assert.equal(S.isTrustedEvent({ origin: S.GH_ORIGIN, source: pop }, null, S.GH_ORIGIN), false);
  assert.equal(S.isTrustedEvent(null, pop, S.GH_ORIGIN), false);
});

test("should_validate_ready_error_and_reject_wrong_version_or_shape", () => {
  assert.deepEqual(S.validateMessage({ type: "gh-sync:ready", v: 1 }), { type: "ready" });
  assert.deepEqual(S.validateMessage({ type: "gh-sync:error", v: 1, code: "auth_cancelled" }), { type: "error", code: "auth_cancelled" });
  assert.equal(S.validateMessage({ type: "gh-sync:error", v: 1, code: "<img onerror=x>" }).code, "unknown");
  for (const bad of [null, undefined, "x", 5, [], {}, { type: "gh-sync:ready" }, { type: "gh-sync:ready", v: 2 }, { type: "gh-sync:ready", v: "1" }, { type: "other", v: 1 }, { type: 7, v: 1 }]) assert.equal(S.validateMessage(bad), null);
});

test("should_accept_valid_merged_and_drop_non_whitelisted_keys", () => {
  const m = S.validateMessage(merged({ "jm-prof": '{"xp":9,"days":{},"streak":{"last":"","n":0}}', "jm-lang": "eu", "sfx": "1" }));
  assert.deepEqual(Object.keys(m.keys), ["jm-prof"]);
  assert.equal(m.at, 1234);
});

test("should_reject_merged_with_bad_values", () => {
  const bad = [
    { "jm-prof": 5 }, { "jm-prof": "not json" }, { "jm-prof": "[]" }, { "jm-prof": "null" }, { "jm-prof": '{"xp":"9"}' }, { "jm-prof": '{"xp":-1}' },
    { "jm-prof": '{"days":[]}' }, { "ing-v1": '{"box":[]}' }, { "irak-v1": '{"res":{}}' }, { "irak-v1": '{"seen":[]}' }, { "irak-v1": "" },
    { "irak-v1": "x".repeat(S.MAX_LEN + 1) }, { "irak-v1": '{"a":"' + "x".repeat(S.MAX_LEN) + '"}' },
  ];
  for (const keys of bad) assert.equal(S.validateMessage(merged(keys)), null, JSON.stringify(keys).slice(0, 60));
  assert.equal(S.validateMessage(merged("nope")), null);
  assert.equal(S.validateMessage(merged([])), null);
});

test("should_reject_prototype_pollution_keys", () => {
  assert.equal(S.validateMessage(merged({ "jm-prof": '{"xp":1,"__proto__":{"admin":true}}' })), null);
  assert.equal(S.validateMessage(merged({ "irak-v1": '{"seen":{"constructor":{"prototype":{}}}}' })), null);
  assert.equal(S.validateMessage(merged({ "irak-v1": '{"res":[{"__proto__":1}]}' })), null);
  const keys = JSON.parse('{"__proto__":"x","jm-prof":"{\\"xp\\":1}"}'); // own __proto__ key
  assert.equal(S.validateMessage(merged(keys)), null);
  assert.equal({}.admin, undefined);
});

test("should_never_lower_xp_and_keep_local_days_and_streak", () => {
  const local = JSON.stringify({ xp: 500, days: { "2026-12-01": { min: 30, xp: 80 }, "2026-12-02": { min: 5, xp: 5 } }, streak: { last: "2026-12-10", n: 6 } });
  const srv = JSON.stringify({ xp: 100, days: { "2026-12-01": { min: 10, xp: 90 } }, streak: { last: "2026-12-05", n: 2 } });
  const g = JSON.parse(S.guardMerge("jm-prof", local, srv));
  assert.equal(g.xp, 500);
  assert.deepEqual(g.days["2026-12-01"], { min: 30, xp: 90 });
  assert.ok(g.days["2026-12-02"]);
  assert.deepEqual(g.streak, { last: "2026-12-10", n: 6 });
  const g2 = JSON.parse(S.guardMerge("jm-prof", JSON.stringify({ xp: 10 }), JSON.stringify({ xp: 900, streak: { last: "2026-12-11", n: 3 } })));
  assert.equal(g2.xp, 900);
});

test("should_keep_local_reading_history_and_words", () => {
  const local = JSON.stringify({ res: [{ id: "a1", d: "2026-12-01", ok: 3 }, { id: "a2", d: "2026-12-02", ok: 2 }], seen: { a1: 1, a2: 1 } });
  const srv = JSON.stringify({ res: [{ id: "a1", d: "2026-12-01", ok: 3 }, { id: "b9", d: "2026-12-03", ok: 1 }], seen: { b9: 1 } });
  const g = JSON.parse(S.guardMerge("irak-v1", local, srv));
  assert.deepEqual(g.res.map((r) => r.id).sort(), ["a1", "a2", "b9"]);
  assert.deepEqual(Object.keys(g.seen).sort(), ["a1", "a2", "b9"]);
  const ing = JSON.parse(S.guardMerge("ing-v1", JSON.stringify({ known: { cat: 1 }, box: { cat: { b: 2 } }, dict: { best: 9, runs: 4 } }), JSON.stringify({ known: {}, box: { dog: { b: 1 } }, dict: { best: 3, runs: 8 } })));
  assert.deepEqual(Object.keys(ing.known), ["cat"]);
  assert.deepEqual(Object.keys(ing.box).sort(), ["cat", "dog"]);
  assert.deepEqual(ing.dict, { best: 9, runs: 8 });
});

test("should_apply_all_or_nothing_and_store_timestamp", () => {
  const st = mem({ "jm-prof": '{"xp":50}', "jm-lang": "es" });
  const m = S.validateMessage(merged({ "jm-prof": '{"xp":20}', "irak-v1": '{"res":[]}' }, 777));
  const r = S.applyMerged(st, m, 1);
  assert.equal(r.ok, true); assert.equal(r.at, 777);
  assert.equal(JSON.parse(st.getItem("jm-prof")).xp, 50);
  assert.ok(st.getItem("irak-v1"));
  assert.deepEqual(JSON.parse(st.getItem("jm-gh-sync")), { at: 777 });
  assert.equal(S.lastSynced(st), 777);
  assert.equal(st.getItem("jm-lang"), "es");
  assert.deepEqual(r.changed.sort(), ["irak-v1", "jm-prof"]);
});

test("should_roll_back_when_storage_fails_midway", () => {
  const st = mem({ "jm-prof": '{"xp":50}' });
  const orig = st.setItem; let n = 0;
  st.setItem = (k, v) => { if (++n === 2) throw new Error("quota"); orig(k, v); };
  const m = S.validateMessage(merged({ "jm-prof": '{"xp":60}', "irak-v1": '{"res":[]}' }));
  assert.equal(S.applyMerged(st, m, 1).ok, false);
  st.setItem = orig;
  assert.equal(st.getItem("jm-prof"), '{"xp":50}');
  assert.equal(st.getItem("irak-v1"), null);
  assert.equal(st.getItem("jm-gh-sync"), null);
});

test("should_not_apply_non_merged_or_empty_input", () => {
  const st = mem();
  assert.equal(S.applyMerged(st, null, 1).ok, false);
  assert.equal(S.applyMerged(st, { type: "ready" }, 1).ok, false);
  assert.equal(st.m.size, 0);
});

test("should_not_use_dangerous_apis_in_source", () => {
  const src = fs.readFileSync(file, "utf8");
  assert.ok(!/[\s;(]eval\(|new Function\(|document\.write/.test(src));
  assert.ok(!/postMessage\([^)]*,\s*["']\*["']/.test(src));
  assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket/.test(src), "no network calls from the page");
});
