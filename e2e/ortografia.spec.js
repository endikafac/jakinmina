import { test, expect } from "@playwright/test";

// UC-JM-06: ESO and Bachillerato students learn accent and spelling rules, practise at random without end and do dictations.
const URLS = ["/e1/ortografia/", "/e3/ortografia/", "/b2/ortografia/"];

for (const url of URLS) {
  test(`UC-JM-06 should_show_rules_practice_and_dictation_without_overflow ${url}`, async ({ page }) => {
    await page.goto(url);
    await expect(page.locator("#rl")).toBeVisible();
    await expect(page.locator("#dn")).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("UC-JM-06 should_open_rules_and_start_practice_from_them", async ({ page }) => {
  await page.goto("/e3/ortografia/");
  await page.locator("#rl").click();
  expect(await page.locator("details").count()).toBeGreaterThanOrEqual(8);
  await page.locator("#go").click();
  await expect(page.locator(".opt").first()).toBeVisible();
});

test("UC-JM-06 should_never_run_out_of_questions_in_endless_practice_and_explain_every_answer", async ({ page }) => {
  await page.goto("/b2/ortografia/");
  await page.locator("#en").click();
  for (let i = 0; i < 25; i++) {
    await page.locator(".opt").nth(0).click();
    await expect(page.locator("#fb")).not.toBeEmpty();
    await page.locator("#nx").click();
  }
  await expect(page.locator("#stop")).toBeVisible();
  await page.locator("#stop").click();
  await expect(page.locator("h1")).toContainText("/25");
});

test("UC-JM-06 should_generate_questions_with_one_correct_unique_option_when_drawing_many", async ({ page }) => {
  await page.goto("/b2/ortografia/");
  const bad = await page.evaluate(() => {
    const E = window.ORTO_ENGINE, issues = [];
    for (let i = 0; i < 600; i++) for (const g of [E.genTilde, E.genClass, E.genSp, E.genDia, E.genHom, E.genEu]) {
      const q = g();
      if (new Set(q.o).size !== q.o.length) issues.push("dup " + q.key);
      if (!q.o.includes(q.a)) issues.push("no answer " + q.key);
      if (q.o.length < 2) issues.push("few " + q.key);
    }
    return issues.slice(0, 5);
  });
  expect(bad).toEqual([]);
});

test("UC-JM-06 should_correct_a_dictation_word_by_word_and_flag_missing_tildes", async ({ page }) => {
  await page.goto("/b1/ortografia/");
  const r = await page.evaluate(() => {
    const d = window.ORTO_ENGINE.diff("El camión pasó por la estación.", "el camion paso por la estacion");
    return { right: d.right, total: d.total, til: d.out.filter((o) => o.t === "til").length };
  });
  expect(r.total).toBe(6);
  expect(r.right).toBe(3);
  expect(r.til).toBe(3);
});

test("UC-JM-06 should_run_a_dictation_to_the_end_screen", async ({ page }) => {
  await page.goto("/e2/ortografia/");
  await page.locator("#de").click();
  for (let i = 0; i < 6; i++) {
    await page.locator("#tx").fill("texto de prueba");
    await page.locator("#ck").click();
    await expect(page.locator("#res")).toContainText("/");
    await page.locator("#nx").click();
  }
  await expect(page.locator("h1")).toBeVisible();
});
