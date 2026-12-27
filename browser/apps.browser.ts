import { expect, type Page, test } from "@playwright/test";

const fenster = (page: Page, name: string) =>
  page.getByRole("dialog", { name });
const amHandy = (page: Page) => page.viewportSize()!.width < 900;
const oeffne = (page: Page, id: string) =>
  page
    .locator(`:is([data-id="${id}"], [data-dock="${id}"]):visible`)
    .first()
    .click();

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("angemeldet", "1"));
  await page.goto("/");
});

test("der Papierkorb zeigt Begründung und großes Bild, von dort geht es zum Lernweg", async ({
  page,
}) => {
  await oeffne(page, "papierkorb");
  const korb = fenster(page, "Papierkorb");
  await korb.getByRole("button", { name: "stadt-b5.jpg" }).click();
  if (!amHandy(page)) {
    // Am PC erscheint die Begründung daneben, am Handy geht das Bild gleich auf
    await expect(korb.getByText("Zu viel Licht:")).toBeVisible();
    await korb.getByRole("button", { name: "Groß ansehen" }).click();
  }
  const bild = fenster(page, "stadt-b5.jpg");
  await expect(bild.getByText("Zu viel Licht:")).toBeVisible();
  await expect
    .poll(() =>
      bild.getByRole("img").evaluate((i: HTMLImageElement) => i.naturalWidth),
    )
    .toBe(900);
  await bild.getByRole("button", { name: "Zur Stelle im Lernweg" }).click();
  const station = fenster(page, "Dieses Portfolio")
    .locator(".strahl > li")
    .nth(4);
  await expect(station.locator("h4")).toBeInViewport();
});

test("ein Bild im Lernweg öffnet sich groß, das nächste ersetzt es", async ({
  page,
}) => {
  await oeffne(page, "lernweg");
  await fenster(page, "Lernweg")
    .getByRole("button", { name: /^Quiz-Poker/ })
    .click();
  const weg = fenster(page, "Quiz-Poker");
  const knopf = (name: string) =>
    weg.getByRole("button", { name: `Bild vergrößern: ${name}` });
  await knopf("A Pokertisch").click();
  await expect(fenster(page, "A Pokertisch")).toBeVisible();
  if (amHandy(page)) await page.goBack();
  else {
    const platz = page.locator('[data-dock="bild"]');
    await expect(platz).toHaveAccessibleName(
      "A Pokertisch, verworfen, geöffnet",
    );
    await expect(platz).toHaveText("A Pokertisch, verworfen");
    await weg.locator(".titel h2").click();
  }
  await knopf("B Hell und ruhig").click();
  await expect(fenster(page, "B Hell und ruhig")).toBeVisible();
  await expect(page.locator('.fenster[data-id="bild"]')).toHaveCount(1);
});

test("nach dem Neuladen am Handy ist dasselbe Bild offen", async ({ page }) => {
  test.skip(!amHandy(page), "am PC beginnt der Desktop neu");
  await oeffne(page, "papierkorb");
  await fenster(page, "Papierkorb")
    .getByRole("button", { name: "werkbank.png" })
    .click();
  await page.reload();
  await expect(fenster(page, "werkbank.png")).toBeVisible();
});

test("ein Doppelklick im Papierkorb öffnet den Entwurf groß", async ({
  page,
}) => {
  test.skip(amHandy(page), "am Handy genügt ein Tippen");
  await oeffne(page, "papierkorb");
  await page.waitForTimeout(550); // Doppelklick-Schutz nach dem Öffnen
  await fenster(page, "Papierkorb")
    .getByRole("button", { name: "startinsel.png" })
    .dblclick();
  await expect(fenster(page, "startinsel.png")).toBeVisible();
});

test("Pfeiltasten wählen im Papierkorb den nächsten Entwurf", async ({
  page,
}) => {
  test.skip(amHandy(page), "am Handy gibt es keine Vorschau");
  await oeffne(page, "papierkorb");
  const korb = fenster(page, "Papierkorb");
  await korb.getByRole("button", { name: "insel-entwurf.png" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    korb.getByRole("button", { name: "startinsel.png" }),
  ).toBeFocused();
  await expect(korb.getByText("Gebaut und online")).toBeVisible();
});

test("das Terminal führt Befehle aus und gibt Eingaben nur als Text aus", async ({
  page,
}) => {
  await oeffne(page, "terminal");
  const eingabe = page.getByRole("textbox", { name: "Befehl" });
  await expect(eingabe).toBeFocused();
  await page.keyboard.type("<img src=x>");
  await page.keyboard.press("Enter");
  const konsole = page.locator(".konsole");
  await expect(konsole).toContainText("Den Befehl „<img“ gibt es nicht.");
  await expect(konsole.locator("img")).toHaveCount(0);

  await page.keyboard.press("ArrowUp");
  await expect(eingabe).toHaveValue("<img src=x>");
  await page.keyboard.press("ArrowDown");
  await expect(eingabe).toHaveValue("");

  await page.keyboard.type("clear");
  await page.keyboard.press("Enter");
  await expect(konsole.locator("pre")).toHaveCount(0);
  await page.keyboard.type("lernweg quiz");
  await page.keyboard.press("Enter");
  await expect(
    fenster(page, "Quiz-Poker").getByRole("tab", { name: "Lernweg" }),
  ).toHaveAttribute("aria-selected", "true");
});
