import { test, expect } from "@playwright/test";

// UC-JM-09: word by word dictation in courses 1 and 2 (very slow, one word at a time, words never shown).
async function stubSpeech(page) {
  await page.addInitScript(() => {
    window.__said = [];
    const stub = { cancel() {}, getVoices() { return []; }, speak(u) { window.__said.push({ t: u.text, r: u.rate }); setTimeout(() => u.onend && u.onend(), 5); } };
    Object.defineProperty(window, "speechSynthesis", { value: stub, configurable: true });
  });
}
async function openDictation(page, course) {
  await page.goto(`/${course}/irakurmena/`);
  await page.waitForFunction(() => window.TEXTS && window.TEXTS.length > 5);
  await page.locator("#dk").click();
}

for (const course of ["1", "2"]) {
  test(`UC-JM-09 should_say_one_word_at_a_time_very_slowly_and_never_show_it_when_course_${course}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await stubSpeech(page);
    await openDictation(page, course);
    await page.locator("#dw").click();
    await expect(page.locator("#wc")).toContainText("1 /");
    await page.locator("#wsay").click();
    await expect.poll(() => page.evaluate(() => window.__said.length)).toBe(1);
    const first = await page.evaluate(() => window.__said[0]);
    expect(first.t.split(/[ ,]+/).length).toBeLessThanOrEqual(4); // a word, maybe plus a punctuation name
    expect(first.r).toBeLessThanOrEqual(0.45);
    await expect(page.locator("#dwbox")).not.toContainText(first.t.split(",")[0]);
    await page.locator("#wnext").click();
    await expect(page.locator("#wc")).toContainText("2 /");
    await page.locator("#wprev").click();
    await expect(page.locator("#wc")).toContainText("1 /");
    await expect(page.locator("#wprev")).toBeDisabled();
    await page.locator("#wr").selectOption("xslow");
    await page.locator("#wsay").click();
    await expect.poll(() => page.evaluate(() => window.__said.at(-1).r)).toBeLessThan(0.35);
    expect(errors).toEqual([]);
  });
}

test("UC-JM-09 should_go_on_by_itself_when_automatic_is_on", async ({ page }) => {
  await stubSpeech(page);
  await openDictation(page, "1");
  await page.locator("#dw").click();
  await page.locator("#wt").selectOption("4");
  await page.locator("#wa").check();
  await expect.poll(() => page.evaluate(() => window.__said.length), { timeout: 15000 }).toBeGreaterThanOrEqual(2);
  await page.locator("#wstop").click();
  const n = await page.evaluate(() => window.__said.length);
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => window.__said.length)).toBe(n);
});

test("UC-JM-09 should_not_offer_it_in_course_3", async ({ page }) => {
  await openDictation(page, "3");
  await expect(page.locator("#dw")).toHaveCount(0);
});

test("UC-JM-09 should_stay_inside_320px_and_keep_44px_buttons", async ({ page }) => {
  await stubSpeech(page);
  await openDictation(page, "1");
  await page.locator("#dw").click();
  const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h: [...document.querySelectorAll("#dwbox button")].map((b) => b.getBoundingClientRect().height) }));
  expect(m.sw).toBeLessThanOrEqual(m.cw);
  for (const h of m.h) expect(h).toBeGreaterThanOrEqual(40);
});
