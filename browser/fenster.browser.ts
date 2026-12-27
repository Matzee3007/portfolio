import { expect, type Locator, type Page, test } from "@playwright/test";

const symbol = (page: Page, name: string) =>
  page.locator("#symbole").getByRole("button", { name });
const inLeiste = (page: Page, name: string) =>
  page.locator(".dock").getByRole("button", { name });
const fenster = (page: Page, name: string) =>
  page.getByRole("dialog", { name });

async function mitte(el: Locator): Promise<{ x: number; y: number }> {
  const r = (await el.boundingBox())!;
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
}

/** Zieht vom Punkt aus um `dx`/`dy`, in Schritten wie eine echte Maus. */
async function ziehe(
  page: Page,
  von: { x: number; y: number },
  dx: number,
  dy: number,
) {
  await page.mouse.move(von.x, von.y);
  await page.mouse.down();
  await page.mouse.move(von.x + dx, von.y + dy, { steps: 8 });
  await page.mouse.up();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("angemeldet", "1"));
  await page.goto("/");
});

test("ein Klick auf ein Symbol öffnet genau ein Fenster", async ({ page }) => {
  await symbol(page, "Über mich").click();
  await expect(fenster(page, "Über mich")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(1);
});

test("ein Doppelklick öffnet auch nur eines und lässt es offen", async ({
  page,
}) => {
  await symbol(page, "Über mich").dblclick();
  await expect(fenster(page, "Über mich")).toBeVisible();
  await inLeiste(page, "Kontakt").dblclick();
  await expect(fenster(page, "Kontakt")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(2);
});

test("Ziehen eines Symbols verschiebt es und öffnet nichts", async ({
  page,
}) => {
  const s = symbol(page, "Projekte");
  const vorher = await mitte(s);
  await ziehe(page, vorher, -300, 120);
  const nachher = await mitte(s);
  expect(nachher.x).toBeCloseTo(vorher.x - 300, 0);
  expect(nachher.y).toBeCloseTo(vorher.y + 120, 0);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await s.click();
  await expect(fenster(page, "Projekte")).toBeVisible();
});

test("die Titelleiste verschiebt das Fenster und bleibt erreichbar", async ({
  page,
}) => {
  await symbol(page, "Über mich").click();
  const f = fenster(page, "Über mich");
  const titel = f.locator(".titel");
  const vorher = (await f.boundingBox())!;
  await ziehe(page, await mitte(titel), 90, 60);
  const nachher = (await f.boundingBox())!;
  expect(nachher.x).toBeCloseTo(vorher.x + 90, 0);
  expect(nachher.y).toBeCloseTo(vorher.y + 60, 0);

  await ziehe(page, await mitte(titel), -1200, 700);
  const r = (await titel.boundingBox())!;
  expect(r.x + r.width).toBeGreaterThanOrEqual(119);
  // Am sichtbaren Rest lässt es sich zurückholen, nichts liegt darüber
  await ziehe(page, { x: 20, y: r.y + r.height / 2 }, 400, -300);
  expect((await titel.boundingBox())!.x).toBeGreaterThan(r.x + 300);
});

test("Ecken ändern die Größe", async ({ page }) => {
  await symbol(page, "Über mich").click();
  const f = fenster(page, "Über mich");
  const r = (await f.boundingBox())!;
  await ziehe(page, { x: r.x + r.width, y: r.y + r.height }, -100, -80);
  const neu = (await f.boundingBox())!;
  expect(neu.width).toBeCloseTo(r.width - 100, 0);
  expect(neu.height).toBeCloseTo(r.height - 80, 0);
  expect(neu.x).toBeCloseTo(r.x, 0);
});

test("maximiert per Knopf und per Doppelklick auf die Titelleiste", async ({
  page,
}) => {
  await symbol(page, "Über mich").click();
  const f = fenster(page, "Über mich");
  const vorher = (await f.boundingBox())!;
  await f.getByRole("button", { name: "Maximieren" }).click();
  expect((await f.boundingBox())!.width).toBe(1268);
  await page.waitForTimeout(550); // Doppelklick-Schutz nach dem Öffnen
  await f.locator(".titel h2").dblclick();
  expect(await f.boundingBox()).toEqual(vorher);
});

test("Minimieren und Klick in der Leiste holt das Fenster unverändert zurück", async ({
  page,
}) => {
  await symbol(page, "Über mich").click();
  const f = fenster(page, "Über mich");
  await f.getByRole("button", { name: "Größer" }).click();
  const vorher = await f.boundingBox();
  await f.getByRole("button", { name: "Minimieren" }).click();
  await expect(f).toBeHidden();
  const knopf = page.locator('.dock [data-dock="ich"]');
  await expect(knopf).toHaveAccessibleName("Über mich, minimiert");
  await knopf.click();
  await expect(f).toBeVisible();
  await expect(knopf).toHaveAccessibleName("Über mich, geöffnet");
  expect(await f.boundingBox()).toEqual(vorher);
  await expect(f.locator("output")).toHaveText("110 %");
});

test("minimierte Fenster sind mit Tab nicht erreichbar", async ({
  page,
  browserName,
}) => {
  // Safari springt mit Tab nur Textfelder an, mit Alt+Tab alles
  const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
  const besucht = async () => {
    let n = 0;
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press(tab);
      if (
        await page.evaluate(() => !!document.activeElement?.closest(".koerper"))
      )
        n++;
    }
    return n;
  };
  await symbol(page, "Kontakt").or(inLeiste(page, "Kontakt")).click();
  expect(await besucht()).toBeGreaterThan(0);
  await fenster(page, "Kontakt")
    .getByRole("button", { name: "Minimieren" })
    .click();
  expect(await besucht()).toBe(0);
});

test("Escape schließt das vorderste Fenster, der Fokus geht zum Auslöser zurück", async ({
  page,
}) => {
  await symbol(page, "Über mich").click();
  await inLeiste(page, "Kontakt").click();
  await page.keyboard.press("Escape");
  await expect(fenster(page, "Kontakt")).toHaveCount(0);
  await expect(fenster(page, "Über mich")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(symbol(page, "Über mich")).toBeFocused();
});

test("Pfeiltasten wechseln zwischen den Symbolen, Enter öffnet", async ({
  page,
}) => {
  await symbol(page, "Über mich").focus();
  await page.keyboard.press("ArrowDown");
  await expect(symbol(page, "Projekte")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowUp");
  await expect(symbol(page, "Projekte")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(fenster(page, "Projekte")).toBeVisible();
});

test("ein kleineres Browserfenster lässt jede Titelleiste im Bild", async ({
  page,
}) => {
  for (const name of ["Über mich", "Projekte", "Kontakt"])
    await inLeiste(page, name).click();
  const titel = fenster(page, "Kontakt").locator(".titel");
  await ziehe(page, await mitte(titel), 600, 500);
  await page.setViewportSize({ width: 920, height: 600 });
  for (const t of await page.locator(".titel").all()) {
    await expect(t).toBeInViewport({ ratio: 1 });
  }
  for (const s of await page.locator("#symbole .symbol").all())
    await expect(s).toBeInViewport({ ratio: 1 });
});
