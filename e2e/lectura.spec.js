import { test, expect } from "@playwright/test";

// UC-JM-08: the reading page lazy-loads its text files in the background (see docs/use-cases/lectura-textos.md).
for (const course of ["1", "2", "5", "e2", "b1"]) {
  test(`UC-JM-08 should_load_every_text_in_the_background_and_show_the_full_count_when_course_${course}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`/${course}/irakurmena/`);
    const total = await page.evaluate(() => window.TEXT_TOTAL);
    expect(total).toBeGreaterThan(300);
    await expect(page.locator("#app")).toContainText(String(total));
    await page.waitForFunction((n) => window.TEXTS && window.TEXTS.length === n, total, { timeout: 30000 });
    expect(await page.evaluate(() => window.TEXTS.length)).toBe(total);
    expect(errors).toEqual([]);
  });
}
