// node --test tools/check-security.test.mjs
// Static security guards: no secrets or key files, no third-party scripts, external links safe, no eval of strings.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { root } from "./texts-lib.mjs";

const walk = (d, out = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (["node_modules", "test-results", "playwright-report", ".git"].includes(e.name)) continue; const p = path.join(d, e.name); e.isDirectory() ? walk(p, out) : out.push(p); } return out; };
const all = walk(root);
const text = all.filter((f) => /\.(html|js|mjs|json|css|md|webmanifest|yml)$/.test(f) && !/texts-|package-lock/.test(f));

test("should_not_ship_key_or_env_files", () => {
  assert.deepEqual(all.filter((f) => /(^|[\\/])(\.env.*|.*\.pem|.*\.key|credentials\.json|google-tts-key)$/.test(f)).map((f) => path.relative(root, f)), []);
});
test("should_not_contain_secret_like_strings", () => {
  const re = /(AIza[0-9A-Za-z_-]{30,}|sk-[A-Za-z0-9]{30,}|ghp_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|AKIA[0-9A-Z]{16})/;
  assert.deepEqual(text.filter((f) => re.test(fs.readFileSync(f, "utf8"))).map((f) => path.relative(root, f)), []);
});
test("should_load_no_third_party_scripts_in_pages", () => {
  const bad = [];
  for (const f of all.filter((f) => f.endsWith(".html"))) {
    for (const m of fs.readFileSync(f, "utf8").matchAll(/<script[^>]+src="(https?:)?\/\/[^"]+"/g)) bad.push(path.relative(root, f) + " " + m[0]);
  }
  assert.deepEqual(bad, []);
});
test("should_open_external_links_with_noopener", () => {
  const bad = [];
  for (const f of all.filter((f) => f.endsWith(".html"))) {
    for (const m of fs.readFileSync(f, "utf8").matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) if (!/rel="[^"]*noopener/.test(m[0])) bad.push(path.relative(root, f));
  }
  assert.deepEqual(bad, []);
});
test("should_not_evaluate_strings_as_code", () => {
  const bad = text.filter((f) => /[\s;(]eval\(|new Function\(/.test(fs.readFileSync(f, "utf8")) && !/tools[\\/]/.test(f)).map((f) => path.relative(root, f));
  assert.deepEqual(bad, []);
});

// GitHub Pages cannot send headers, so every page carries its policy in a <meta> (UC-JM-SEC-01, docs/security.md).
test("should_set_a_content_security_policy_on_every_page_and_never_allow_eval_or_wildcards", () => {
  const bad = [];
  for (const f of all.filter((f) => f.endsWith(".html"))) {
    const m = /<meta http-equiv="Content-Security-Policy" content="([^"]*)"/.exec(fs.readFileSync(f, "utf8"));
    const rel = path.relative(root, f);
    if (!m) { bad.push(rel + " has no CSP"); continue; }
    const p = Object.fromEntries(m[1].split(";").map((x) => x.trim()).filter(Boolean).map((x) => { const [k, ...v] = x.split(/\s+/); return [k, v]; }));
    if (!p["object-src"] || p["object-src"].join() !== "'none'") bad.push(rel + " object-src");
    if (!p["base-uri"] || p["base-uri"].join() !== "'self'") bad.push(rel + " base-uri");
    if (!p["default-src"] || p["default-src"].join() !== "'self'") bad.push(rel + " default-src");
    for (const [k, v] of Object.entries(p)) if (v.includes("*") || v.includes("'unsafe-eval'") || v.includes("http:") ) bad.push(`${rel} ${k} too open`);
  }
  assert.deepEqual(bad, []);
});
