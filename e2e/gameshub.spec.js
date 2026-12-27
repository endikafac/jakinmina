import { test, expect } from "@playwright/test";

// UC-JM-07: Games Hub links on home and course pages.
for (const [url, course] of [["/", null], ["/3/", "p3"], ["/e4/", "e2"], ["/b2/", "e2"]]) {
  test(`UC-JM-07 should_show_three_safe_games_hub_links ${url}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(url);
    const links = page.locator("#gh-practice a");
    await expect(links).toHaveCount(3);
    for (const a of await links.all()) {
      await expect(a).toHaveAttribute("target", "_blank");
      await expect(a).toHaveAttribute("rel", /noopener/);
      expect((await a.boundingBox()).height).toBeGreaterThanOrEqual(44);
      expect(await a.getAttribute("href")).toMatch(/^https:\/\/gameshub-efc\.web\.app\//);
    }
    const first = await links.first().getAttribute("href");
    if (course) expect(first).toContain(`?course=${course}`); else expect(first).not.toContain("?");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
}
