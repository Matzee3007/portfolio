import { expect, type Page, test } from "@playwright/test";
import type { Antwort } from "../src/matbot/vertrag";

/* Der Worker ist hier immer ersetzt: Kein Test fragt das echte Modell. */

const robo = (page: Page) => page.locator(".robo");
const chat = (page: Page) =>
  page.getByRole("dialog", { name: "Chat mit Mat-Bot" });
const eingabe = (page: Page) => chat(page).getByRole("textbox");
const amHandy = (page: Page) => page.viewportSize()!.width < 900;

const ANTWORT: Antwort = {
  text: "Alle setzen Chips auf ihr Wissen.",
  quellen: [
    { art: "app", titel: "Quiz-Poker", app: "quiz-poker" },
    {
      art: "link",
      titel: "Quiz-Poker: README",
      url: "https://github.com/Matzee3007/quiz-poker/blob/main/README.md",
    },
  ],
};

/** Ersetzt den Worker und sammelt, was die Seite ihm schickt. */
async function worker(
  page: Page,
  inhalt: object = ANTWORT,
  status = 200,
  warte: Promise<void> = Promise.resolve(),
) {
  const anfragen: unknown[] = [];
  await page.route("**/api/matbot", async (route) => {
    anfragen.push(route.request().postDataJSON());
    await warte;
    await route.fulfill({ status, json: inhalt });
  });
  return anfragen;
}

async function frage(page: Page, text: string) {
  await eingabe(page).fill(text);
  await eingabe(page).press("Enter");
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("abgemeldet"))
      sessionStorage.setItem("angemeldet", "1");
  });
  await page.goto("/");
});

test("vor der ersten Frage geht nichts an den Server, der Hinweis steht da", async ({
  page,
}) => {
  const anfragen: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/")) anfragen.push(r.url());
  });
  await page.reload();
  await robo(page).click();
  await expect(chat(page)).toContainText("KI-Assistent");
  await expect(chat(page)).toContainText("KI-Antworten können Fehler");
  await expect(chat(page)).toContainText("Cloudflare");
  await eingabe(page).fill("Was ist");
  expect(anfragen).toEqual([]);
});

test("beantwortet eine Frage und führt zur Quelle", async ({ page }) => {
  const anfragen = await worker(page);
  await robo(page).click();
  await frage(page, "Was ist Quiz-Poker?");
  await expect(chat(page)).toContainText(ANTWORT.text);
  const link = chat(page).getByRole("link", { name: "Quiz-Poker: README" });
  await expect(link).toHaveAttribute("href", /^https:\/\/github\.com\//);
  await expect(link).toHaveAttribute("target", "_blank");
  await chat(page).getByRole("button", { name: "Quiz-Poker" }).click();
  await expect(
    page.getByRole("dialog", { name: "Quiz-Poker", exact: true }),
  ).toBeVisible();
  expect(anfragen).toEqual([{ frage: "Was ist Quiz-Poker?" }]);
});

test("zeigt nach einer langen Antwort deren Anfang", async ({ page }) => {
  await worker(page, { ...ANTWORT, text: "Langer Satz. ".repeat(60) });
  await robo(page).click();
  await frage(page, "Was ist Quiz-Poker?");
  await expect(chat(page).getByRole("group", { name: "Quellen" })).toHaveCount(
    1,
  );
  await expect(chat(page).locator(".nachricht.du")).toBeInViewport({
    ratio: 1,
  });
});

test("wer beim Schreiben selbst rollt, wird nicht zurückgeholt", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await worker(page, { ...ANTWORT, text: "Langer Satz. ".repeat(100) });
  await robo(page).click();
  await frage(page, "Was ist Quiz-Poker?");
  const log = chat(page).locator(".chatverlauf");
  const stelle = () => log.evaluate((el) => el.scrollTop);
  const laenge = async () => (await log.textContent())!.length;
  // Erst wenn der Text länger ist als das Panel, rollt der Chat überhaupt
  await expect.poll(stelle, { timeout: 8000 }).toBeGreaterThan(40);
  await log.evaluate((el) => el.scrollTo(0, 0));
  const vorher = await laenge();
  await expect.poll(laenge).toBeGreaterThan(vorher + 50);
  expect(await stelle()).toBe(0);
});

test("im Chat bleibt das Menü des Browsers für Kopieren und Einfügen", async ({
  page,
}) => {
  test.skip(amHandy(page), "am Handy gibt es keinen Rechtsklick");
  await robo(page).click();
  const erlaubt = await eingabe(page).evaluate((el) =>
    el.dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true }),
    ),
  );
  expect(erlaubt).toBe(true);
});

test("schickt bei der nächsten Frage die vorige mit", async ({ page }) => {
  const anfragen = await worker(page);
  await robo(page).click();
  await chat(page).getByRole("button", { name: "Womit arbeitest du?" }).click();
  await expect(chat(page)).toContainText(ANTWORT.text);
  await frage(page, "Und warum?");
  await expect(
    chat(page).locator(".nachricht").getByText(ANTWORT.text),
  ).toHaveCount(2);
  expect(anfragen).toEqual([
    { frage: "Womit arbeitest du?" },
    { frage: "Und warum?", vorher: "Womit arbeitest du?" },
  ]);
});

test("zeigt HTML in Frage und Antwort als Text", async ({ page }) => {
  const boese = '<img src="x" onerror="document.title=1">';
  await worker(page, { text: boese, quellen: [] });
  await robo(page).click();
  await frage(page, boese);
  await expect(chat(page).locator(".nachricht").getByText(boese)).toHaveCount(
    2,
  );
  await expect(chat(page).locator("img")).toHaveCount(0);
});

for (const [status, grund, satz] of [
  [429, "besucher", "morgen"],
  [429, "tag", "morgen"],
  [503, "stoerung", "gmx.net"],
] as const)
  test(`erklärt „${grund}“, danach geht eine neue Frage`, async ({ page }) => {
    await worker(page, { grund }, status);
    await robo(page).click();
    await frage(page, "Was ist Quiz-Poker?");
    await expect(chat(page).locator(".nachricht.bot").last()).toContainText(
      satz,
    );
    await page.unroute("**/api/matbot");
    await worker(page);
    await frage(page, "Und jetzt?");
    await expect(chat(page)).toContainText(ANTWORT.text);
  });

test("ohne Netz kommt die Störungsmeldung", async ({ page }) => {
  await page.route("**/api/matbot", (route) => route.abort());
  await robo(page).click();
  await frage(page, "Was ist Quiz-Poker?");
  await expect(chat(page).locator(".nachricht.bot").last()).toContainText(
    "gmx.net",
  );
});

test("die Antwort kommt auch an, wenn der Chat zwischendurch zu war", async ({
  page,
}) => {
  let weiter = () => {};
  await worker(page, ANTWORT, 200, new Promise((r) => (weiter = r)));
  await robo(page).click();
  await frage(page, "Was ist Quiz-Poker?");
  await expect(chat(page).getByLabel("Mat-Bot schreibt")).toBeVisible();
  await chat(page).getByRole("button", { name: "Chat schließen" }).click();
  await expect(chat(page)).toBeHidden();
  weiter();
  await robo(page).click();
  await expect(chat(page)).toContainText(ANTWORT.text);
});

test("mit der Tastatur öffnen, Escape schließt und führt zurück", async ({
  page,
}) => {
  await robo(page).focus();
  await page.keyboard.press("Enter");
  await expect(chat(page)).toBeVisible();
  if (!amHandy(page)) await expect(eingabe(page)).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(chat(page)).toBeHidden();
  await expect(robo(page)).toBeFocused();
});

test("Escape im Chat lässt das Fenster dahinter offen", async ({ page }) => {
  await page
    .locator('[data-id="kontakt"], [data-dock="kontakt"]')
    .locator("visible=true")
    .first()
    .click();
  await robo(page).click();
  await page.keyboard.press("Escape");
  await expect(chat(page)).toBeHidden();
  await expect(page.getByRole("dialog", { name: "Kontakt" })).toBeVisible();
});

test("nach dem Abmelden ist der Roboter weg und das Gespräch vergessen", async ({
  page,
}) => {
  await worker(page);
  await robo(page).click();
  await frage(page, "Was ist Quiz-Poker?");
  await expect(chat(page)).toContainText(ANTWORT.text);
  if (amHandy(page)) {
    await page.goBack();
    await page.locator('#symbole [data-id="ueber"]').click();
    await page.getByRole("button", { name: "Abmelden" }).click();
  } else {
    await page.locator(".menuezeile button").first().click();
    await page.getByRole("menuitem", { name: "Abmelden" }).click();
  }
  await expect(chat(page)).toBeHidden();
  await expect(robo(page)).toBeHidden();
  await expect(robo(page)).toHaveJSProperty("inert", true);
  await page.getByRole("button", { name: "Als Gast anmelden" }).click();
  await robo(page).click();
  await expect(chat(page)).toBeVisible();
  await expect(chat(page)).not.toContainText(ANTWORT.text);
});
