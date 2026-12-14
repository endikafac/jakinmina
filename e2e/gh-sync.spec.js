import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import http from "node:http";

// UC-JM-06: optional "save my progress with a Games Hub account". A fake Games Hub popup (separate origin) speaks protocol v1.
const GH_PORT = Number(process.env.E2E_GH_PORT || 4179);
const GH = `http://localhost:${GH_PORT}`;
const PAGE = "/2/ingelesa/";
let server, hits = [], mode = "ok", lastState = null;

const popupHtml = () => `<!doctype html><meta charset=utf-8><title>fake gh</title><p id=s>fake</p><script>
const MODE=${JSON.stringify(mode)};
addEventListener("message",(e)=>{
  if(!e.data||e.data.type!=="jm:state")return;
  fetch("/__state",{method:"POST",body:JSON.stringify({origin:e.origin,data:e.data})}).then(()=>{
    if(MODE==="never")return;
    if(MODE==="error"){opener.postMessage({type:"gh-sync:error",v:1,code:"auth_failed"},e.origin);return}
    if(MODE==="bad"){opener.postMessage({type:"gh-sync:merged",v:1,keys:{"jm-prof":"not json"},at:5},e.origin);return}
    opener.postMessage({type:"gh-sync:merged",v:1,keys:{"jm-prof":JSON.stringify({xp:999,days:{},streak:{last:"2026-12-01",n:2}}),"irak1-v1":JSON.stringify({seen:{x1:1},res:[{id:"x1",ok:3}]}),"jm-lang":"eu"},at:1700000000000},e.origin);
  });
});
opener.postMessage({type:"gh-sync:ready",v:1},"*");
</script>`;

test.beforeAll(async () => {
  server = http.createServer((req, res) => {
    const u = new URL(req.url, GH); hits.push(u.pathname);
    if (u.pathname === "/jakinmina-sync.html") { res.writeHead(200, { "Content-Type": "text/html" }).end(popupHtml()); return; }
    if (u.pathname === "/__state") { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => { lastState = JSON.parse(b); res.writeHead(204).end(); }); return; }
    res.writeHead(404).end();
  });
  await new Promise((r) => server.listen(GH_PORT, r));
});
test.afterAll(() => server && server.close());
test.beforeEach(async ({ page }) => {
  hits = []; lastState = null; mode = "ok";
  await page.addInitScript((o) => { window.JM_GH_ORIGIN = o; }, GH);
});

async function openDialog(page) {
  await page.goto(PAGE);
  await page.locator(".jmchip").click();
  await page.locator("[data-jmsync]").click();
  await expect(page.locator(".jmsd [role=dialog]")).toBeVisible();
}

test("UC-JM-06 should_make_no_request_to_games_hub_before_the_click", async ({ page }) => {
  const reqs = []; page.on("request", (r) => reqs.push(r.url()));
  await page.goto(PAGE); await page.locator(".jmchip").click(); await page.locator("[data-jmsync]").click();
  await page.waitForTimeout(500);
  expect(reqs.filter((u) => u.startsWith(GH))).toEqual([]);
  expect(hits).toEqual([]);
});

test("UC-JM-06 should_merge_and_update_progress_without_reload", async ({ page }) => {
  await page.addInitScript(() => { if (!localStorage.getItem("jm-prof")) { localStorage.setItem("jm-prof", JSON.stringify({ xp: 10, days: {}, streak: { last: "", n: 0 } })); localStorage.setItem("jm-lang", "es"); localStorage.setItem("sfx-on", "1"); } });
  await openDialog(page);
  const [popup] = await Promise.all([page.waitForEvent("popup"), page.locator(".jmsd .go").click()]);
  await expect(page.locator(".jmsd .jms-st.good")).toBeVisible();
  const ls = await page.evaluate(() => ({ prof: JSON.parse(localStorage.getItem("jm-prof")), lang: localStorage.getItem("jm-lang"), irak: localStorage.getItem("irak1-v1"), sync: JSON.parse(localStorage.getItem("jm-gh-sync")) }));
  expect(ls.prof.xp).toBe(999);
  expect(ls.lang).toBe("es"); // not whitelisted, merged value ignored
  expect(JSON.parse(ls.irak).res[0].id).toBe("x1");
  expect(ls.sync).toEqual({ at: 1700000000000 });
  await expect(page.locator(".jmchip")).toContainText("999");
  await expect(page.locator(".jms-last")).not.toBeEmpty();
  // protocol: only whitelisted keys were sent, to the right origin
  expect(lastState.data.v).toBe(1);
  expect(Object.keys(lastState.data.keys)).toEqual(["jm-prof"]);
  expect(lastState.origin).toBe("http://localhost:" + new URL(page.url()).port);
  void popup;
});

test("UC-JM-06 should_ignore_messages_from_a_wrong_origin_or_source", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("jm-prof", JSON.stringify({ xp: 10, days: {}, streak: { last: "", n: 0 } })));
  mode = "never";
  await openDialog(page);
  await Promise.all([page.waitForEvent("popup"), page.locator(".jmsd .go").click()]);
  await page.evaluate(() => window.postMessage({ type: "gh-sync:merged", v: 1, keys: { "jm-prof": '{"xp":5000}' }, at: 1 }, "*"));
  await page.waitForTimeout(400);
  const xp = await page.evaluate(() => JSON.parse(localStorage.getItem("jm-prof")).xp);
  expect(xp).toBe(10);
  expect(await page.evaluate(() => localStorage.getItem("jm-gh-sync"))).toBeNull();
});

test("UC-JM-06 should_show_an_error_and_change_nothing_when_games_hub_fails", async ({ page }) => {
  mode = "error";
  await openDialog(page);
  await Promise.all([page.waitForEvent("popup"), page.locator(".jmsd .go").click()]);
  await expect(page.locator(".jmsd .jms-st.bad")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("jm-gh-sync"))).toBeNull();
});

test("UC-JM-06 should_reject_an_invalid_merge_result", async ({ page }) => {
  mode = "bad";
  await openDialog(page);
  await Promise.all([page.waitForEvent("popup"), page.locator(".jmsd .go").click()]);
  await expect(page.locator(".jmsd .jms-st.bad")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("jm-gh-sync"))).toBeNull();
});

test("UC-JM-06 should_explain_when_the_popup_is_blocked_and_offer_a_link", async ({ page }) => {
  await page.addInitScript(() => { window.open = () => null; });
  await openDialog(page);
  await page.locator(".jmsd .go").click();
  await expect(page.locator(".jmsd .jms-st.bad")).toBeVisible();
  const a = page.locator(".jmsd .jms-st a");
  await expect(a).toHaveAttribute("href", GH + "/");
  await expect(a).toHaveAttribute("rel", /noopener/);
  expect(hits).toEqual([]);
});

test("UC-JM-06 should_say_so_when_offline", async ({ page }) => {
  await openDialog(page);
  await page.evaluate(() => Object.defineProperty(navigator, "onLine", { get: () => false, configurable: true }));
  await page.locator(".jmsd .go").click();
  await expect(page.locator(".jmsd .jms-st.bad")).toBeVisible();
  expect(hits).toEqual([]);
});

test("UC-JM-06 should_work_by_keyboard_trap_focus_and_close_with_escape", async ({ page }) => {
  await page.goto(PAGE);
  await page.locator(".jmchip").focus(); await page.locator(".jmchip").press("Enter");
  await page.locator("[data-jmsync]").focus(); await page.keyboard.press("Enter");
  const dlg = page.locator(".jmsd [role=dialog]");
  await expect(dlg).toBeVisible();
  await expect(page.locator(".jmsd .go")).toBeFocused();
  for (let i = 0; i < 5; i++) { await page.keyboard.press("Tab"); expect(await page.evaluate(() => !!document.activeElement.closest(".jmsd"))).toBe(true); }
  await page.keyboard.press("Shift+Tab"); expect(await page.evaluate(() => !!document.activeElement.closest(".jmsd"))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.locator(".jmsd")).toHaveCount(0);
});

test("UC-JM-06 should_have_no_axe_violations_and_44px_targets_at_320px", async ({ page }) => {
  await openDialog(page);
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ")}`)).toEqual([]);
  const small = await page.evaluate(() => [...document.querySelectorAll(".jmsd button, .jmsd a")].map((e) => e.getBoundingClientRect()).filter((b) => b.width < 44 || b.height < 44).length);
  expect(small).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
});
