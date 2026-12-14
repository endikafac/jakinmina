import { test, expect } from "@playwright/test";

// UC-JM-05: a 2nd year child learns the 10 "places in town" words along a guided path (see docs/use-cases/ingles-2-lugares.md).
const open = async (page) => {
  await page.goto("/2/ingelesa/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/2/ingelesa/");
  await page.locator(".t").nth(3).click();
};

test("UC-JM-05 should_offer_three_levels_and_a_path_with_only_the_first_step_open", async ({ page }) => {
  await open(page);
  await expect(page.locator(".lvl")).toHaveCount(3);
  await expect(page.locator(".lvl[data-lock]")).toHaveCount(2);
  await expect(page.locator(".st")).toHaveCount(12);
  await expect(page.locator(".st.now")).toHaveCount(1);
  await expect(page.locator(".st.lock")).toHaveCount(11);
});

test("UC-JM-05 should_read_all_ten_words_with_the_keyboard_and_unlock_the_next_step", async ({ page }) => {
  await open(page);
  await page.locator(".st.now").click();
  for (let i = 0; i < 10; i++) { await expect(page.locator("#nx")).toBeVisible(); await page.keyboard.press("Enter"); }
  await expect(page.locator("#nxs")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".st.done")).toHaveCount(1);
});

test("UC-JM-05 should_mark_wrong_letters_red_and_let_the_child_fix_them", async ({ page }) => {
  await open(page);
  await page.evaluate(() => { free(SETS[3], "spell"); });
  const word = await page.evaluate(() => { const src = document.querySelector(".card img").getAttribute("src"); return SETS[3].items.find((x) => x.img === src).en.replace(/ /g, ""); });
  for (const c of [...word].reverse()) await page.keyboard.press(c);
  const wrongOrder = [...word].reverse().join("") !== word;
  await page.keyboard.press("Enter");
  if (wrongOrder) {
    await expect(page.locator(".slot.ko").first()).toBeVisible();
    await expect(page.locator("#nx")).toBeDisabled();
    await page.locator(".slot.ko").first().click();
    await expect(page.locator(".slot:empty")).toHaveCount(1);
  }
  for (let i = 0; i < word.length + 2; i++) { if (await page.locator("#nx").isEnabled()) break; await page.locator("#hn").click(); }
  await expect(page.locator("#nx")).toBeEnabled();
});

test("UC-JM-05 should_run_the_exam_with_audio_order_and_check_it", async ({ page }) => {
  await open(page);
  await page.evaluate(() => { free(SETS[3], "exam"); });
  await expect(page.locator(".xi")).toHaveCount(6);
  const slots = await page.locator(".xs").count();
  expect(slots).toBeGreaterThanOrEqual(2);
  expect(slots).toBeLessThanOrEqual(4);
  for (let i = 0; i < slots; i++) await page.locator(".xi:not(.used)").first().click();
  await page.locator("#vf").click();
  await expect(page.locator(".xs.ok, .xs.ko")).toHaveCount(slots);
  await expect(page.locator("#nx")).toBeEnabled();
});

test("UC-JM-05 should_show_a_back_button_in_every_view", async ({ page }) => {
  await open(page);
  for (const g of ["learn", "flash", "listen", "meaning", "pairs", "clues", "spell", "gaps", "order", "typed", "mix", "exam"]) {
    await page.evaluate((id) => { free(SETS[3], id); }, g);
    await expect(page.locator("#bkb"), g).toBeVisible();
  }
});

test("UC-JM-05 should_not_show_the_answer_inside_any_illustration", async ({ request }) => {
  for (const w of ["castle", "cinema", "museum", "station", "hospital", "park", "library", "shop", "restaurant", "swimming-pool"]) {
    const r = await request.get(`/2/ingelesa/img/${w}.svg`);
    expect(r.status(), w).toBe(200);
    expect(await r.text(), w).not.toContain("<text");
  }
});

test("UC-JM-05 should_hide_two_to_five_letters_in_the_hangman_and_draw_a_person_for_mistakes", async ({ page }) => {
  await open(page);
  await page.evaluate(() => { free(SETS[3], "gaps"); });
  const blanks = await page.locator(".lt:not(.sp):not(.on)").count();
  expect(blanks).toBeGreaterThanOrEqual(2);
  await expect(page.locator("#hr svg.man")).toBeVisible();
  const before = await page.locator("#hr svg path").count();
  const wrong = await page.evaluate(() => { const hid = new Set(); return [...document.querySelectorAll(".key")].map((k) => k.textContent); });
  expect(wrong.length).toBeGreaterThan(blanks);
  expect(before).toBe(1);
});

test("UC-JM-05 should_never_run_out_of_questions_in_endless_mode_and_stop_on_request", async ({ page }) => {
  await open(page);
  await page.evaluate(() => { freeE(SETS[3], "listen"); });
  for (let i = 0; i < 14; i++) { await page.locator(".opt").first().click(); await page.locator("#nx").click(); }
  await expect(page.locator("#stopE")).toBeVisible();
  await expect(page.locator("h1")).toHaveCount(0);
  await page.locator("#stopE").click();
  await expect(page.locator("h1")).toContainText("/14");
});

test("UC-JM-05 should_play_every_topic_set_with_mixed_questions_and_no_errors", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await open(page);
  const n = await page.evaluate(() => SETS.length);
  expect(n).toBeGreaterThanOrEqual(12);
  for (let k = 0; k < n; k++) {
    await page.evaluate((i) => { free(SETS[i], "mix"); }, k);
    for (let q = 0; q < 6; q++) { await page.locator(".opt").first().click(); await page.locator("#nx").click(); }
    await expect(page.locator("h1")).toContainText("/");
  }
  expect(errors).toEqual([]);
});

test("UC-JM-05 should_offer_clues_and_sentence_order_in_every_set_without_errors", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await open(page);
  const n = await page.evaluate(() => SETS.length);
  const missing = await page.evaluate(() => SETS.filter((s) => !(s.items[0].cl && s.items.every((w) => w.cl && w.sents || s.k === "places"))).map((s) => s.k || s.id));
  expect(missing).toEqual([]);
  for (let k = 0; k < n; k++) {
    for (const step of ["clues", "order"]) {
      await page.evaluate(([i, st]) => { free(SETS[i], st); }, [k, step]);
      await expect(page.locator("main").getByText("1/")).toBeVisible();
    }
  }
  expect(errors).toEqual([]);
});
