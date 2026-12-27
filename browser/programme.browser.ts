import { expect, type Page, test } from "@playwright/test";

const QUIZ = "https://quiz-poker.matzee3007.workers.dev/**";
const fenster = (page: Page, name: string) =>
  page.getByRole("dialog", { name, exact: true });
const knopf = (page: Page, name: string) =>
  fenster(page, "Quiz-Poker läuft").getByRole("button", { name });
const spiel = (page: Page) => page.frameLocator("iframe");
const eingabe = (page: Page) => spiel(page).getByRole("textbox");

/** Adressen aller Anfragen an Quiz-Poker. Statt der echten App antwortet eine Ersatzseite. */
let anfragen: string[];

test.beforeEach(async ({ page }) => {
  test.skip(page.viewportSize()!.width < 900, "Handy: handy.browser.ts");
  anfragen = [];
  await page.route(QUIZ, (r) => {
    anfragen.push(r.request().url());
    return r.fulfill({
      contentType: "text/html",
      body: "<!doctype html><title>Ersatz</title><input>",
    });
  });
  await page.addInitScript(() => sessionStorage.setItem("angemeldet", "1"));
  await page.goto("/");
});

async function starte(page: Page) {
  await fenster(page, "Willkommen")
    .getByRole("button", { name: /^Quiz-Poker Quiz/ })
    .click();
  await fenster(page, "Quiz-Poker")
    .getByRole("button", { name: "Starten" })
    .click();
  await expect(fenster(page, "Quiz-Poker läuft")).toBeVisible();
}

test("lädt erst nach dem Klick auf „Starten“", async ({ page }) => {
  await fenster(page, "Willkommen")
    .getByRole("button", { name: /^Quiz-Poker Quiz/ })
    .click();
  const f = fenster(page, "Quiz-Poker");
  await expect(f.getByRole("button", { name: "Starten" })).toBeVisible();
  await expect(f.getByRole("img")).toHaveJSProperty("complete", true);
  expect(anfragen).toEqual([]);

  await f.getByRole("button", { name: "Starten" }).click();
  await expect(eingabe(page)).toBeVisible();
  await expect(page.locator(".laden")).toBeHidden();
  expect(anfragen).toHaveLength(1);
});

test("startet direkt von der Karte", async ({ page }) => {
  await fenster(page, "Willkommen")
    .getByRole("button", { name: "Quiz-Poker: Starten" })
    .click();
  await expect(eingabe(page)).toBeVisible();
});

test("läuft nach Minimieren und Fensterwechsel weiter", async ({ page }) => {
  await starte(page);
  await eingabe(page).fill("mein Einsatz");
  await knopf(page, "Minimieren").click();
  await expect(fenster(page, "Quiz-Poker läuft")).toBeHidden();
  const platz = page.locator('[data-dock="start-quiz-poker"]');
  await platz.click();
  await expect(eingabe(page)).toHaveValue("mein Einsatz");

  await page.locator('[data-dock="kontakt"]').click();
  await expect(fenster(page, "Kontakt")).toBeFocused();
  await platz.click();
  await expect(eingabe(page)).toHaveValue("mein Einsatz");
  expect(anfragen).toHaveLength(1);
});

test("lässt sich über das Spiel hinweg ziehen", async ({ page }) => {
  await starte(page);
  await expect(page.locator(".laden")).toBeHidden();
  const f = fenster(page, "Quiz-Poker läuft");
  const vorher = (await f.boundingBox())!;
  const x = vorher.x + vorher.width / 2;
  const y = vorher.y + 12;
  await page.mouse.move(x, y);
  await page.mouse.down();
  // Schon ab dem Drücken nimmt das Spiel dem Desktop die Maus nicht mehr weg
  const getroffen = await page.evaluate(
    ([x, y]) => document.elementFromPoint(x, y)!.tagName,
    [x, y + 200],
  );
  expect(getroffen).not.toBe("IFRAME");
  await page.mouse.move(x, y + 200);
  await page.mouse.up();
  const nachher = (await f.boundingBox())!;
  expect(Math.abs(nachher.y - vorher.y - 200)).toBeLessThanOrEqual(1);
  // Danach bekommt das Spiel die Maus zurück
  await eingabe(page).click();
  await expect(eingabe(page)).toBeFocused();
});

test("lässt sich über das Spiel hinweg verkleinern", async ({ page }) => {
  await starte(page);
  await expect(page.locator(".laden")).toBeHidden();
  const f = fenster(page, "Quiz-Poker läuft");
  const vorher = (await f.boundingBox())!;
  const x = vorher.x + vorher.width - 2;
  const y = vorher.y + vorher.height - 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 200, y - 150, { steps: 8 });
  await page.mouse.up();
  const nachher = (await f.boundingBox())!;
  expect(Math.abs(vorher.width - nachher.width - 200)).toBeLessThanOrEqual(1);
  expect(Math.abs(vorher.height - nachher.height - 150)).toBeLessThanOrEqual(1);
  // Das Spiel passt sich an
  const buehne = (await page.locator(".buehne").boundingBox())!;
  await expect
    .poll(async () => {
      const { width } = (await page.locator("iframe").boundingBox())!;
      return Math.abs(width - buehne.width);
    })
    .toBeLessThanOrEqual(1);
});

test("ein Klick auf ein Spiel im Hintergrund holt es nach vorn", async ({
  page,
}) => {
  await starte(page);
  await page.locator('[data-dock="kontakt"]').click();
  const f = fenster(page, "Quiz-Poker läuft");
  const r = (await f.boundingBox())!;
  await page.mouse.click(r.x + r.width - 40, r.y + r.height - 40);
  await expect(f).toHaveClass(/vorn/);
});

test("zeigt Quiz-Poker verkleinert ganz", async ({ page }) => {
  await starte(page);
  await expect(page.locator(".laden")).toBeHidden();
  const buehne = (await page.locator(".buehne").boundingBox())!;
  const rahmen = (await page.locator("iframe").boundingBox())!;
  expect(buehne.width).toBeLessThan(1100);
  expect(Math.abs(rahmen.width - buehne.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(rahmen.height - buehne.height)).toBeLessThanOrEqual(1);
  expect(
    await spiel(page)
      .locator("body")
      .evaluate(() => innerWidth),
  ).toBe(1100);
});

test("hilft weiter, wenn nichts lädt", async ({ page }) => {
  await page.route(QUIZ, () => {});
  await page.clock.install();
  await starte(page);
  const hinweis = fenster(page, "Quiz-Poker läuft").getByRole("status");
  await expect(hinweis).toContainText("Quiz-Poker wird geladen …");
  await page.clock.fastForward(12_000);
  await expect(hinweis).toContainText(
    "Das dauert länger als sonst. Über „In neuem Tab öffnen“ geht es auch ohne Fenster.",
  );
});
