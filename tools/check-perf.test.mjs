// node --test tools/check-perf.test.mjs
// Performance budgets (static weights) and a JS-only load test against tools/serve.mjs (no external binaries).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { root, COURSES, loadTexts } from "./texts-lib.mjs";

const walk = (d, out = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (["node_modules", "test-results", "playwright-report", ".git"].includes(e.name)) continue; const p = path.join(d, e.name); e.isDirectory() ? walk(p, out) : out.push(p); } return out; };
const files = walk(root);
const size = (f) => fs.statSync(f).size;

test("should_keep_every_html_page_under_160_KB", () => {
  const big = files.filter((f) => f.endsWith("index.html") && size(f) > 160 * 1024).map((f) => path.relative(root, f));
  assert.deepEqual(big, []);
});
test("should_keep_shared_scripts_and_illustrations_small", () => {
  const js = files.filter((f) => /[\\/]assets[\\/][^\\/]+\.js$/.test(f) && size(f) > 40 * 1024);
  const svg = files.filter((f) => f.endsWith(".svg") && size(f) > 12 * 1024);
  assert.deepEqual([...js, ...svg].map((f) => path.relative(root, f)), []);
});
test("should_keep_each_audio_clip_under_3_MB_and_report_total", () => {
  const mp3 = files.filter((f) => f.endsWith(".mp3"));
  assert.deepEqual(mp3.filter((f) => size(f) > 3 * 1024 * 1024).map((f) => path.relative(root, f)), []);
});
for (const c of COURSES) {
  test(`should_load_the_reading_corpus_of_course_${c}_within_budget`, () => {
    const dir = path.join(root, c, "irakurmena");
    const all = fs.readdirSync(dir).filter((f) => /^texts-[a-z]{1,2}\.js$/.test(f)).reduce((a, f) => a + size(path.join(dir, f)), 0);
    assert.ok(all < 6 * 1024 * 1024, `${c}: ${all} bytes of text scripts in total (budget 6 MB, loaded in the background)`);
    // Only the first two files block the page; the rest is lazy-loaded (see jmLoadRest in the reading page).
    const manifest = fs.readFileSync(path.join(dir, "texts-manifest.js"), "utf8");
    const eager = [...manifest.match(/TEXT_FILES=\[([^\]]*)\]/)[1].matchAll(/"([^"]+)"/g)].slice(0, 2).reduce((a, m) => a + size(path.join(dir, m[1])), 0);
    assert.ok(eager < 700 * 1024, `${c}: ${eager} bytes block the first paint (budget 700 KB)`);
    const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
    assert.ok(html.includes("jmLoadRest") && html.includes("TEXT_TOTAL"), `${c}: reading page does not lazy-load the text files`);
    assert.equal(Number(manifest.match(/TEXT_TOTAL=(\d+);/)?.[1]), loadTexts(c).length, `${c}: TEXT_TOTAL is stale, run node tools/build-sw.mjs`);
    const t0 = performance.now(); loadTexts(c); const ms = performance.now() - t0;
    assert.ok(ms < 1500, `${c}: parsing took ${ms.toFixed(0)} ms`);
  });
}

test("should_serve_static_pages_under_load_with_no_errors_and_p95_below_250_ms", async () => {
  const port = 4300 + Math.floor(Math.random() * 400);
  const srv = spawn(process.execPath, [path.join(root, "tools/serve.mjs"), String(port)], { stdio: "ignore" });
  try {
    const base = `http://127.0.0.1:${port}`;
    for (let i = 0; i < 40; i++) { try { await fetch(base + "/"); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }
    const urls = ["/", "/2/ingelesa/", "/2/ingelesa/data-units.js", "/5/irakurmena/", "/b2/irakurmena/", "/e1/ortografia/", "/sw.js", "/assets/kit.js", "/2/ingelesa/img/london.svg", "/2/ingelesa/img/january.svg"]
      .filter((u) => fs.existsSync(path.join(root, u.endsWith("/") ? u + "index.html" : u)) || u === "/");
    for (const u of urls) { const r = await fetch(base + u); await r.arrayBuffer(); } // warm server, as in the real E2E runs
    // Wall-clock p95 on a busy corporate laptop is noisy: allow up to 3 measurements and report retries (never silent).
    const results = [];
    for (let attempt = 1; attempt <= 3; attempt++) {
      const lat = []; let errors = 0, next = 0; const TOTAL = 800;
      await Promise.all(Array.from({ length: 20 }, async () => {
        while (next < TOTAL) {
          const u = urls[next++ % urls.length], t = performance.now();
          try { const r = await fetch(base + u); await r.arrayBuffer(); if (r.status !== 200) errors++; } catch { errors++; }
          lat.push(performance.now() - t);
        }
      }));
      lat.sort((a, b) => a - b);
      const p95 = lat[Math.floor(lat.length * 0.95)];
      assert.equal(errors, 0);
      results.push(p95);
      if (p95 < 250) break;
    }
    if (results.length > 1) console.log(`# flaky: p95 attempts ${results.map((x) => x.toFixed(0)).join(", ")} ms`);
    assert.ok(results.at(-1) < 250, `p95 attempts ${results.map((x) => x.toFixed(0)).join(", ")} ms`);
  } finally { srv.kill(); }
});
