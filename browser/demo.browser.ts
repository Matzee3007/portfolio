import { expect, type Page, test } from "@playwright/test";

const fenster = (page: Page, name = "Dashboard-Demo") =>
  page.getByRole("dialog", { name, exact: true });
const knopf = (page: Page, name: string | RegExp) =>
  fenster(page).getByRole("button", { name });
const reiter = (page: Page, name: string) =>
  fenster(page)
    .getByRole("navigation", { name: "Bereiche" })
    .getByRole("button", { name });
const HINWEIS =
  "Demo mit Beispieldaten. Vereine, Ergebnisse und Meldungen sind erfunden.";
/** Elf Spielminuten zu je 3 Sekunden: von Minute 61 bis zum Tor in Minute 72. */
const BIS_ZUM_TOR = 33_000;

test.beforeEach(async ({ page }) => {
  test.skip(page.viewportSize()!.width < 900, "Handy: handy.browser.ts");
  await page.addInitScript(() => sessionStorage.setItem("angemeldet", "1"));
  await page.goto("/");
});

async function starte(page: Page) {
  await page.locator('#symbole [data-id="tages-dashboard"]').click();
  await fenster(page, "Tages-Dashboard")
    .getByRole("button", { name: "Demo starten" })
    .click();
  await expect(fenster(page)).toBeVisible();
}

test("startet aus dem Projektfenster, als Demo gekennzeichnet", async ({
  page,
}) => {
  await starte(page);
  await expect(fenster(page)).toContainText(HINWEIS);
  await expect(knopf(page, /FC Musterstadt\s*1:1/)).toBeVisible();
});

test("startet direkt von der Karte", async ({ page }) => {
  await page.locator('#symbole [data-id="projekte"]').click();
  await fenster(page, "Projekte")
    .getByRole("button", { name: "Tages-Dashboard: Demo starten" })
    .click();
  await expect(fenster(page)).toContainText(HINWEIS);
});

test("fragt keinen fremden Server", async ({ page }) => {
  const hosts = new Set<string>();
  page.on("request", (r) => hosts.add(new URL(r.url()).host));
  await starte(page);
  await reiter(page, "Sport").click();
  await knopf(page, "Bericht").click();
  await reiter(page, "Heute").click();
  await knopf(page, /Kleines Sprachmodell/).click();
  await expect(fenster(page)).toContainText("Beispieltext: Hier stehen");
  for (const host of hosts) expect(host).toBe(new URL(page.url()).host);
});

test("behält beim Tor Scrollstand, Fokus und Aufgeklapptes", async ({
  page,
}) => {
  await page.clock.install();
  await starte(page);
  await reiter(page, "Sport").click();
  const bericht = knopf(page, "Bericht");
  // Mit der Tastatur: Safari gibt Knöpfen beim Klicken keinen Fokus
  await bericht.press("Enter");
  await expect(fenster(page)).toContainText("Beispielbericht: Probe 04");
  const demo = page.locator(".tagdemo");
  await demo.evaluate((el) => el.scrollTo(0, 60));
  await page.clock.runFor(BIS_ZUM_TOR);
  await expect(fenster(page)).toContainText("2 – 1");
  expect(await demo.evaluate((el) => el.scrollTop)).toBe(60);
  await expect(bericht).toBeFocused();
  await expect(fenster(page)).toContainText("Beispielbericht: Probe 04");
});

test("behält den Fokus auch bei gleichen Zielen auf demselben Knopf", async ({
  page,
}) => {
  await page.clock.install();
  await starte(page);
  const zeile = knopf(page, /Probe 04 2:0/);
  await zeile.focus();
  await page.clock.runFor(BIS_ZUM_TOR);
  await expect(knopf(page, /FC Musterstadt\s*2:1/)).toBeVisible();
  await expect(zeile).toBeFocused();
});

test("hält den Fokus beim Wechsel der Ansicht in der Demo", async ({
  page,
}) => {
  await starte(page);
  const inDerDemo = () =>
    page.evaluate(() => !!document.activeElement?.closest(".tagdemo"));
  await knopf(page, /Alles im Reiter Sport/).press("Enter");
  await expect(fenster(page)).toContainText("Beispiel-Spieltag 12");
  expect(await inDerDemo()).toBe(true);
  await reiter(page, "Heute").press("Enter");
  await expect(reiter(page, "Heute")).toBeFocused();
  await knopf(page, /Kleines Sprachmodell/).press("Enter");
  await expect(fenster(page)).toContainText("Beispieltext: Hier stehen");
  expect(await inDerDemo()).toBe(true);
});

test("zeigt den Hinweis auch nach dem Scrollen", async ({ page }) => {
  await starte(page);
  const demo = page.locator(".tagdemo");
  await demo.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  expect(await demo.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  await expect(page.getByText(HINWEIS)).toBeInViewport({ ratio: 1 });
});

test("beginnt nach dem Schließen von vorn", async ({ page }) => {
  await page.clock.install();
  await starte(page);
  await page.clock.runFor(BIS_ZUM_TOR);
  await expect(knopf(page, /2:1\s*SV/)).toBeVisible();
  await knopf(page, "Schließen").click();
  await expect(fenster(page)).toHaveCount(0);
  await fenster(page, "Tages-Dashboard")
    .getByRole("button", { name: "Demo starten" })
    .click();
  await expect(knopf(page, /1:1\s*SV/)).toContainText("61'");
  // Nur ein Takt läuft
  await page.clock.runFor(3000);
  await expect(knopf(page, /1:1\s*SV/)).toContainText("62'");
});
