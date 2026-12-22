import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

// UC-JM-SEC-01: the Content-Security-Policy of every page blocks nothing the page needs.
const root = path.resolve(import.meta.dirname, "..");
const walk = (d, out = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (["node_modules", "test-results", "playwright-report", ".git", "e2e", "docs", "tools"].includes(e.name)) continue; const p = path.join(d, e.name); e.isDirectory() ? walk(p, out) : p.endsWith(".html") && out.push(p); } return out; };
const pages = walk(root).map((f) => "/" + path.relative(root, f).split(path.sep).join("/").replace(/index\.html$/, ""));

test("UC-JM-SEC-01 should_load_every_page_without_a_single_csp_violation", async ({ page }) => {
  test.setTimeout(240_000);
  const violations = [];
  page.on("console", (m) => { if (/Content Security Policy|Refused to/i.test(m.text())) violations.push(page.url() + " " + m.text().slice(0, 200)); });
  page.on("pageerror", (e) => violations.push(page.url() + " pageerror " + e.message));
  for (const p of pages) await page.goto(p, { waitUntil: "load" });
  expect(violations).toEqual([]);
  expect(pages.length).toBeGreaterThan(40);
});

test("UC-JM-SEC-01 should_block_a_script_image_and_request_to_a_foreign_host", async ({ page }) => {
  const seen = [];
  page.on("console", (m) => seen.push(m.text()));
  await page.goto("/2/irakurmena/");
  await page.evaluate(() => {
    const i = new Image(); i.src = "https://example.com/x.png"; document.body.append(i);
    const s = document.createElement("script"); s.src = "https://example.com/x.js"; document.head.append(s);
    fetch("https://example.com/").catch(() => {});
  });
  await expect.poll(() => seen.filter((t) => /Content Security Policy/i.test(t)).length, { timeout: 8000 }).toBeGreaterThanOrEqual(3);
});
