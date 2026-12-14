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
    const bytes = fs.readdirSync(dir).filter((f) => /^texts-[a-z]{1,2}\.js$/.test(f)).reduce((a, f) => a + size(path.join(dir, f)), 0);
    assert.ok(bytes < 3 * 1024 * 1024, `${c}: ${bytes} bytes of text scripts (budget 3 MB; split or lazy-load above it)`);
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
    const lat = []; let errors = 0, next = 0; const TOTAL = 800;
    await Promise.all(Array.from({ length: 40 }, async () => {
      while (next < TOTAL) {
        const u = urls[next++ % urls.length], t = performance.now();
        try { const r = await fetch(base + u); await r.arrayBuffer(); if (r.status !== 200) errors++; } catch { errors++; }
        lat.push(performance.now() - t);
      }
    }));
    lat.sort((a, b) => a - b);
    const p95 = lat[Math.floor(lat.length * 0.95)];
    assert.equal(errors, 0);
    assert.ok(p95 < 250, `p95 ${p95.toFixed(0)} ms`);
  } finally { srv.kill(); }
});
