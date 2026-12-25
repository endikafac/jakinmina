import { test, expect } from "@playwright/test";

// UC-JM-05b: pairs (face up and memory), hangman with many lives, number topics and a different clue every time (2/ingelesa).
const PLACES = 3; // index of the topic "places" in SETS
const open = async (page) => {
  await page.goto("/2/ingelesa/");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/2/ingelesa/");
  await page.waitForFunction(() => typeof SETS !== "undefined" && SETS.length > 10);
};
const slugOf = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Solve the face-up pairs: returns the number of wrong taps made on purpose before the right ones. */
async function solveFaceUp(page, wrongFirst = 0) {
  const map = await page.evaluate(() => {
    const ws = [...document.querySelectorAll("#mw .mc")], ps = [...document.querySelectorAll("#mp .mc")];
    const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return ws.map((w, i) => [i, ps.findIndex((p) => { const im = p.querySelector("img"); return im && im.src.includes("/" + slug(w.textContent.trim()) + ".svg"); })]);
  });
  expect(map.every(([, j]) => j >= 0)).toBe(true);
  for (let k = 0; k < wrongFirst; k++) {   // a wrong tap: word i with the picture of another word
    await page.locator("#mw .mc").nth(map[0][0]).click();
    await page.locator("#mp .mc").nth(map[1][1]).click();
    await page.waitForTimeout(800);
  }
  for (const [i, j] of map) { await page.locator("#mw .mc").nth(i).click(); await page.locator("#mp .mc").nth(j).click(); }
}

test("UC-JM-05b should_let_the_child_match_words_and_pictures_face_up_and_get_three_stars_when_none_is_wrong", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await open(page);
  await page.evaluate((i) => { start(SETS[i], "pairs"); }, PLACES);
  await expect(page.locator("#mw .mc")).toHaveCount(4);
  await expect(page.locator("#mp .mc")).toHaveCount(4);
  await solveFaceUp(page);
  await expect(page.locator(".bigstars")).toContainText("⭐⭐⭐");
  expect(await page.evaluate((i) => getDone(SETS[i]).includes("pairs"), PLACES)).toBe(true);
  expect(errors).toEqual([]);
});

test("UC-JM-05b should_still_open_the_next_step_when_a_few_face_up_pairs_are_wrong", async ({ page }) => {
  await open(page);
  await page.evaluate((i) => { start(SETS[i], "pairs"); }, PLACES);
  await solveFaceUp(page, 2);
  await expect(page.locator(".bigstars")).not.toHaveText("☆☆☆");
  expect(await page.evaluate((i) => getDone(SETS[i]).includes("pairs"), PLACES)).toBe(true);
});

test("UC-JM-05b should_always_finish_the_face_down_memory_game_with_at_least_one_star_even_when_guessing", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await open(page);
  await page.evaluate((i) => { free(SETS[i], "memory"); }, PLACES);
  await expect(page.locator(".mc.back")).toHaveCount(8);
  // worst case: the child remembers nothing and opens random cards until every pair is found
  for (let turn = 0; turn < 400; turn++) {
    if (await page.locator(".bigstars").count()) break;
    const back = page.locator(".mc.back");
    const n = await back.count();
    if (n < 2) { await page.waitForTimeout(300); continue; }
    const a = Math.floor(Math.random() * n);
    let b = Math.floor(Math.random() * (n - 1)); if (b >= a) b++;
    await back.nth(a).click();
    await back.nth(b > a ? b - 1 : b).click();
    await page.waitForTimeout(1000);
  }
  await expect(page.locator(".bigstars")).toBeVisible();
  await expect(page.locator(".bigstars")).not.toHaveText("☆☆☆");
  expect(errors).toEqual([]);
});

test("UC-JM-05b should_keep_memory_out_of_the_path_but_offer_it_in_free_play", async ({ page }) => {
  await open(page);
  await page.locator(".t").nth(PLACES).click();
  await expect(page.locator(".st")).toHaveCount(12);
  await expect(page.locator(".st[data-id=memory]")).toHaveCount(0);
  await expect(page.locator(".fr[data-id=memory]")).toHaveCount(1);
  await expect(page.locator(".fe[data-id=memory]")).toHaveCount(1);
});

/** Letters of the word being played (the game starts its audio, whose file name is the word). */
async function wordLetters(page, previous = "") {
  await page.waitForFunction((prev) => typeof au !== "undefined" && au && /[a-z-]+(-slow)?\.mp3/.test(au.src) && au.src !== prev, previous, { timeout: 5000 });
  return page.evaluate(() => decodeURIComponent(au.src).split("/").pop().replace(/(-slow)?\.mp3$/, "").replace(/[^a-z]/g, ""));
}
const currentSrc = (page) => page.evaluate(() => (typeof au !== "undefined" && au ? au.src : ""));
const clickKeys = async (page, letters) => { for (const c of letters) { const k = page.locator(`.key:not([disabled])`).filter({ hasText: new RegExp("^" + c + "$") }); if (await k.count()) await k.first().click(); } };
const wrongLetters = async (page, word, n) => page.evaluate(([w, k]) => [...document.querySelectorAll(".key:not([disabled])")].map((e) => e.textContent).filter((c) => !w.includes(c)).slice(0, k), [word, n]);

test("UC-JM-05b should_allow_many_mistakes_in_the_hangman_and_really_hang_the_person_after_them", async ({ page }) => {
  await open(page);
  await page.evaluate((i) => { free(SETS[i], "gaps"); }, PLACES);
  const hearts = await page.evaluate(() => LP().hearts);
  expect(hearts).toBeGreaterThanOrEqual(9);
  const word = await wordLetters(page);
  const wrong = await wrongLetters(page, word, 99);
  expect(wrong.length, "the keyboard offers more wrong letters than lives, so the person can be hung").toBeGreaterThan(hearts);
  await clickKeys(page, wrong.slice(0, hearts - 1));                       // hearts - 1 mistakes: still alive
  await expect(page.locator("#nx")).toBeDisabled();
  await expect(page.locator("#fb")).toHaveText("");
  await clickKeys(page, wrong.slice(hearts - 1, hearts));                  // the last life
  await expect(page.locator("#nx")).toBeEnabled();                         // lost: the word is shown and we can go on
  await expect(page.locator("#hr svg path")).toHaveCount(7);               // ground + the six parts of the person
});

test("UC-JM-05b should_pass_the_hangman_step_when_every_word_is_solved_after_three_mistakes_each", async ({ page }) => {
  await open(page);
  await page.evaluate((i) => { start(SETS[i], "gaps"); }, PLACES);
  const rounds = await page.evaluate(() => LP().n);
  let prev = "";
  for (let r = 0; r < rounds; r++) {
    const word = await wordLetters(page, prev);
    prev = await currentSrc(page);
    await clickKeys(page, await wrongLetters(page, word, 3));
    await clickKeys(page, [...new Set(word)]);
    await expect(page.locator("#nx")).toBeEnabled();
    await page.locator("#nx").click();
  }
  await expect(page.locator("#nxs")).toBeVisible();                        // 60 % reached: the next step opens
});

test("UC-JM-05b should_offer_the_number_topics_up_to_ten_thousand_with_the_words_in_three_languages", async ({ page }) => {
  await open(page);
  const topics = await page.evaluate(() => SETS.filter((s) => s.items[0].num !== undefined && s.k !== "numbers").map((s) => [s.k, s.items.length, s.items[0].en, s.items[0].eu, s.items[0].es]));
  expect(topics.map((t) => t[0])).toEqual(["n11", "tens", "n21", "n41", "n61", "n81", "big"]);
  const n21 = topics.find((t) => t[0] === "n21");
  expect(n21.slice(2)).toEqual(["twenty-one", "hogeita bat", "veintiuno"]);
  expect(await page.evaluate(() => SETS.find((s) => s.k === "big").items.map((w) => w.num).join(","))).toBe("200,300,400,500,600,700,800,900,1000,10000");
});

test("UC-JM-05b should_play_hangman_and_typing_with_hyphenated_number_words", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await open(page);
  const i = await page.evaluate(() => SETS.findIndex((s) => s.k === "n21"));
  await page.evaluate((k) => { free(SETS[k], "gaps"); }, i);
  while (!(await page.locator("#nx:not([disabled])").count())) await page.locator("#hn").click();   // hints solve it: the hyphen must not stay empty
  expect(await page.locator(".lt:not(.sp):not(.on)").count()).toBe(0);
  await page.evaluate((k) => { free(SETS[k], "typed"); }, i);
  await expect(page.locator("main")).toContainText("1/");
  expect(errors).toEqual([]);
});

test("UC-JM-05b should_pick_a_different_clue_and_sentence_each_time_from_many", async ({ page }) => {
  await open(page);
  const r = await page.evaluate(() => {
    const out = {};
    for (const si of [0, 1, 2, 3, 6]) { const w = SETS[si].items[0]; for (const l of [1, 2, 3]) { lv = l; const c = new Set(), s = new Set(); for (let k = 0; k < 120; k++) { c.add(clueOf(w)[0]); s.add(sentOf(w)); } out[SETS[si].k + ":" + w.en + ":L" + l] = [c.size, s.size, w.cl[l - 1].length, w.sents ? w.sents[l - 1].length : -1]; } }
    return out;
  });
  for (const [k, [clues, sents, poolC, poolS]] of Object.entries(r)) {
    expect(poolC, k).toBeGreaterThanOrEqual(8);
    expect(clues, k).toBeGreaterThanOrEqual(6);
    if (poolS > 0) { expect(poolS, k).toBeGreaterThanOrEqual(6); expect(sents, k).toBeGreaterThanOrEqual(5); }
  }
});
