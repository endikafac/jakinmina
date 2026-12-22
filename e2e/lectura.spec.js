import { test, expect } from "@playwright/test";

// UC-JM-08: the reading page lazy-loads its text files in the background (see docs/use-cases/lectura-textos.md).
for (const course of ["1", "2", "5", "e2", "b1"]) {
  test(`UC-JM-08 should_load_every_text_in_the_background_and_not_show_how_many_there_are_when_course_${course}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`/${course}/irakurmena/`);
    const total = await page.evaluate(() => window.TEXT_TOTAL);
    expect(total).toBeGreaterThan(300);
    await expect(page.locator("#app")).not.toContainText(String(total));
    await page.waitForFunction((n) => window.TEXTS && window.TEXTS.length === n, total, { timeout: 30000 });
    expect(await page.evaluate(() => window.TEXTS.length)).toBe(total);
    expect(errors).toEqual([]);
  });
}

// UC-JM-08 (owner decision 2026-12-22): the child is not told how many texts a course has; "Texto al azar" draws only from the
// texts not read yet, and starts again from all of them when none is left.
for (const course of ["2", "e1"]) {
  test(`UC-JM-08 should_draw_only_from_the_texts_not_read_yet_when_course_${course}`, async ({ page }) => {
    await page.goto(`/${course}/irakurmena/`);
    const total = await page.evaluate(() => window.TEXT_TOTAL);
    await page.waitForFunction((n) => window.TEXTS && window.TEXTS.length === n, total, { timeout: 30000 });
    const key = course === "2" ? "irak2-v1" : `irak${course}-v1`;
    const keep = await page.evaluate((k) => {
      const keepT = window.TEXTS.find((t) => t.eu);
      const seen = {}; for (const t of window.TEXTS) if (t.id !== keepT.id) seen[t.id] = 1;
      let d = {}; try { d = JSON.parse(localStorage.getItem(k)) || {}; } catch (e) {}
      d.seen = { eu: seen }; d.lang = "eu"; d.len = "all"; localStorage.setItem(k, JSON.stringify(d));
      return keepT.eu.title;
    }, key);
    await page.reload();
    await page.waitForFunction((n) => window.TEXTS && window.TEXTS.length === n, total, { timeout: 30000 });
    await expect(page.locator(".stat")).not.toContainText(/\d\s*\/\s*\d/);
    await page.locator("#go").click();
    await expect(page.locator("#app")).toContainText(keep);
  });
}
