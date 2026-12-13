// Prints axe violations (with the failing colours) for a URL: node tools/axe-probe.mjs /2/ingelesa/ [js to run first]
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const url = process.argv[2] || "/";
const pre = process.argv[3] || "";
const b = await chromium.launch({ channel: process.env.PW_CHANNEL || "chrome" });
const ctx = await b.newContext({ viewport: { width: 320, height: 640 }, serviceWorkers: "block" });
const page = await ctx.newPage();
await page.goto("http://localhost:" + (process.env.E2E_PORT || 4173) + url);
if (pre) { await page.evaluate(pre); await page.waitForTimeout(300); }
const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
for (const v of r.violations) for (const n of v.nodes.slice(0, 3)) console.log(v.id, n.target.join(" "), (n.any[0]?.message || n.failureSummary || "").slice(0, 170));
console.log("violations:", r.violations.length);
await b.close();
