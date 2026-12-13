import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// UC-JM-02: the main pages work on a 320 px phone: no horizontal scroll, accessible, big enough tap targets.
const PAGES = ["/", "/2/ingelesa/", "/5/ingelesa/", "/5/ingelesa/unit-2/", "/5/inguru/espazioa/"];
const MIN = 44;


for (const url of PAGES) {
  test.describe(url, () => {
    test(`UC-JM-02 should_fit_320px_without_horizontal_scroll ${url}`, async ({ page }) => {
      const res = await page.goto(url);
      expect(res.status()).toBe(200);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test(`UC-JM-02 should_have_no_axe_violations ${url}`, async ({ page }) => {
      await page.goto(url);
      const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(r.violations.map((v) => `${v.id}: ${v.nodes.length} e.g. ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
    });

    test(`UC-JM-02 should_offer_tap_targets_of_44px ${url}`, async ({ page }) => {
      await page.goto(url);
      const small = await page.evaluate((min) => {
        const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
        return [...document.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=tab]")]
          .filter((el) => vis(el) && !el.closest("[hidden], [aria-hidden=true]"))
          .map((el) => [el, el.getBoundingClientRect()])
          .filter(([, r]) => r.width < min || r.height < min)
          .map(([el, r]) => `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""} "${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 25)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
      }, MIN);
      expect(small).toEqual([]);
    });
  });
}
