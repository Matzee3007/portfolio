import { expect, type Locator, type Page, test } from "@playwright/test";
import { projekte } from "../src/projekte";

const fenster = (page: Page, name: string) =>
  page.getByRole("dialog", { name });
const menue = (page: Page) => page.getByRole("menu");
const punkt = (page: Page, name: string) =>
  menue(page).getByRole(
    /^(Bergkette|Hell|3D-Stadt|Lernweg)$/.test(name)
      ? "menuitemradio"
      : "menuitem",
    { name },
  );
const knopf = (page: Page, name: string) =>
  page.locator(".menuezeile").getByRole("button", { name });
const amHandy = (page: Page) => page.viewportSize()!.width < 900;
const nurPc = (page: Page) =>
  test.skip(amHandy(page), "am Handy gibt es keine Menüs");

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("abgemeldet"))
      sessionStorage.setItem("angemeldet", "1");
  });
  await page.goto("/");
});

test("Menü mit Pfeiltasten bedienen, Escape schließt nur das Menü", async ({
  page,
}) => {
  nurPc(page);
  await page.locator('.dock [data-dock="kontakt"]').click();
  await knopf(page, "Ablage").focus();
  await page.keyboard.press("Enter");
  await expect(punkt(page, "Projekte öffnen")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(punkt(page, "Lernweg öffnen")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(knopf(page, "Ansicht")).toHaveAttribute("aria-expanded", "true");
  await expect(punkt(page, "Fenster maximieren")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menue(page)).toBeHidden();
  await expect(knopf(page, "Ansicht")).toBeFocused();
  await expect(fenster(page, "Kontakt")).toBeVisible();
});

test("die Menüs wirken auf das vordere Fenster", async ({ page }) => {
  nurPc(page);
  await page.locator('#symbole [data-id="portfolio"]').click();
  const f = fenster(page, "Dieses Portfolio");
  await expect(knopf(page, "Dieses Portfolio")).toBeVisible();
  await knopf(page, "Ansicht").click();
  await punkt(page, "Lernweg").click();
  await expect(f.getByRole("tab", { name: "Lernweg" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await knopf(page, "Ansicht").click();
  await punkt(page, "Fenster maximieren").click();
  await expect.poll(async () => (await f.boundingBox())!.width).toBe(1268);
  await knopf(page, "Ansicht").click();
  await punkt(page, "Alle Fenster minimieren").click();
  await expect(f).toBeHidden();
  await expect(knopf(page, "Desktop")).toBeVisible();
});

test("ein Klick daneben schließt das Menü", async ({ page }) => {
  nurPc(page);
  await knopf(page, "Hilfe").click();
  await expect(menue(page)).toBeVisible();
  await page.mouse.click(100, 700);
  await expect(menue(page)).toBeHidden();
});

test("Rechtsklick auf den Desktop öffnet das Menü", async ({ page }) => {
  nurPc(page);
  await page.locator(".flaeche").click({
    button: "right",
    position: { x: 60, y: 500 },
  });
  await punkt(page, "Hell").click();
  await expect(page.locator("body")).toHaveClass(/hell/);
  await expect(menue(page)).toBeHidden();

  await page.locator('#symbole [data-id="ich"]').click({ button: "right" });
  await punkt(page, "Öffnen").click();
  await expect(fenster(page, "Über mich")).toBeVisible();
});

test("mehrere Symbole mit dem Lasso wählen und zusammen öffnen", async ({
  page,
}) => {
  nurPc(page);
  await page.mouse.move(1090, 40);
  await page.mouse.down();
  await page.mouse.move(1270, 260, { steps: 6 });
  await expect(page.locator("#lasso")).toBeVisible();
  await page.mouse.up();
  await expect(page.locator("#lasso")).toHaveCount(0);
  await expect(page.locator("#symbole .symbol.an")).toHaveCount(2);
  await knopf(page, "Ablage").click();
  await punkt(page, "Auswahl öffnen").click();
  await expect(fenster(page, "Über mich")).toBeVisible();
  await expect(fenster(page, "Projekte")).toBeVisible();
});

test("„Über diesen Desktop“ wechselt den Hintergrund", async ({ page }) => {
  if (amHandy(page)) await page.locator('#symbole [data-id="ueber"]').click();
  else {
    await knopf(page, "MD, Systemmenü").click();
    await punkt(page, "Über diesen Desktop").click();
  }
  const f = fenster(page, "Über diesen Desktop");
  const stadt = f.getByRole("button", { name: "3D-Stadt" });
  await stadt.click();
  await expect(stadt).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("body > .wand")).toHaveCSS(
    "background-image",
    /stadt\.jpg/,
  );
  await f.getByRole("button", { name: "Bergkette" }).click();
  await expect(page.locator("body")).toHaveClass(/dunkel/);
  await expect(page.locator("body > .wand")).toHaveCSS(
    "background-image",
    /bergkette/,
  );
});

test("Abmelden zeigt wieder die Anmeldung", async ({ page }) => {
  await page.evaluate(() => sessionStorage.setItem("abgemeldet", "1"));
  if (amHandy(page)) {
    await page.locator('#symbole [data-id="ueber"]').click();
    await fenster(page, "Über diesen Desktop")
      .getByRole("button", { name: "Abmelden" })
      .click();
  } else {
    await page.locator('.dock [data-dock="kontakt"]').click();
    await knopf(page, "MD, Systemmenü").click();
    await punkt(page, "Abmelden").click();
  }
  const rein = page.getByRole("button", { name: "Als Gast anmelden" });
  await expect(rein).toBeFocused();
  await expect(page.locator(".flaeche")).toHaveAttribute("inert");
  await page.reload();
  await expect(rein).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.locator(".sperre")).toBeHidden();
  await expect(fenster(page, "Kontakt")).toHaveCount(0);
  await expect(fenster(page, "Über diesen Desktop")).toHaveCount(0);
});

test("ohne Neuladen geht es nach dem Abmelden frisch weiter", async ({
  page,
}) => {
  nurPc(page);
  await page.locator('.dock [data-dock="kontakt"]').click();
  await knopf(page, "MD, Systemmenü").click();
  await punkt(page, "Abmelden").click();
  await page.keyboard.press("Enter");
  await expect(fenster(page, "Willkommen")).toBeVisible();
  await expect(fenster(page, "Willkommen")).toBeFocused();
  await expect(fenster(page, "Kontakt")).toHaveCount(0);
});

test("mit reduzierter Bewegung läuft keine Animation", async ({ page }) => {
  await page.locator('[data-id="lernweg"]:visible').click();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test.describe("mit Bewegung", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });
  const laufend = (el: Locator) => el.evaluate((e) => e.getAnimations().length);

  test("Fenster fliegen auf und kommen an ihrem Platz an", async ({ page }) => {
    await page.locator('[data-id="lernweg"]:visible').click();
    const f = fenster(page, "Lernweg");
    expect(await laufend(f)).toBeGreaterThan(0);
    await expect.poll(() => laufend(f)).toBe(0);
    if (amHandy(page)) await page.goBack();
    else await f.getByRole("button", { name: "Schließen" }).click();
    await expect(page.locator('.fenster[data-id="lernweg"]')).toHaveCount(0);
  });

  test("schnell minimiert und zurückgeholt bleibt ein Fenster sichtbar", async ({
    page,
  }) => {
    nurPc(page);
    const platz = page.locator('.dock [data-dock="kontakt"]');
    await platz.click();
    await page.waitForTimeout(550); // Doppelklick-Schutz nach dem Öffnen
    await platz.click();
    await platz.click();
    await page.waitForTimeout(600);
    await expect(fenster(page, "Kontakt")).toBeVisible();
    await page.waitForTimeout(100);
    await platz.click();
    await expect(page.locator('.fenster[data-id="kontakt"]')).toBeHidden();
  });

  test("die Anmeldung läuft durch und gibt den Desktop frei", async ({
    page,
  }) => {
    await page.evaluate(() => {
      sessionStorage.setItem("abgemeldet", "1");
      sessionStorage.removeItem("angemeldet");
    });
    await page.reload();
    await page.getByRole("button", { name: "Als Gast anmelden" }).click();
    await expect(page.locator(".flaeche")).not.toHaveAttribute("inert");
    await expect(page.locator(".sperre")).toBeHidden();
  });
});

test("ein ganzer Durchlauf lädt nichts von fremden Servern", async ({
  page,
}) => {
  test.slow();
  const fremd: string[] = [];
  const fehler: string[] = [];
  page.on("request", (r) => {
    if (!/^(http:\/\/localhost:4180\/|data:)/.test(r.url()))
      fremd.push(r.url());
  });
  page.on("console", (m) => {
    if (m.type() === "error") fehler.push(m.text());
  });
  page.on("pageerror", (e) => fehler.push(e.message));
  await page.evaluate(() => {
    sessionStorage.setItem("abgemeldet", "1");
    sessionStorage.removeItem("angemeldet");
  });
  await page.reload();
  await page.getByRole("button", { name: "Als Gast anmelden" }).click();

  const app = (id: string) => page.locator(`.fenster[data-id="${id}"]`);
  const schliesse = async (id: string) => {
    if (amHandy(page)) await page.goBack();
    else await app(id).getByRole("button", { name: "Schließen" }).click();
    await expect(app(id)).toHaveCount(0);
  };
  for (const id of ["ich", "lernweg", "terminal", "kontakt", "papierkorb"]) {
    await page
      .locator(`:is([data-id="${id}"], [data-dock="${id}"]):visible`)
      .first()
      .click();
    await expect(app(id)).toBeVisible();
    await schliesse(id);
  }

  await page
    .locator('[data-id="projekte"]:visible, [data-dock="projekte"]:visible')
    .first()
    .click();
  for (const { id } of projekte) {
    await app("projekte").locator(`[data-auf="${id}"]`).click();
    await expect(app(id)).toBeVisible();
    await app(id).getByRole("tab", { name: "Lernweg" }).click();
    if (id === "portfolio") {
      await app(id).locator(".bild").first().click();
      await expect(app("bild")).toBeVisible();
      await schliesse("bild");
    }
    await schliesse(id);
  }
  await schliesse("projekte");

  if (amHandy(page)) await page.locator('#symbole [data-id="ueber"]').click();
  else {
    await knopf(page, "MD, Systemmenü").click();
    await punkt(page, "Über diesen Desktop").click();
  }
  for (const hg of ["3D-Stadt", "Hell"])
    await app("ueber").getByRole("button", { name: hg }).click();
  await schliesse("ueber");
  await page.waitForLoadState("networkidle");
  expect(fremd).toEqual([]);
  expect(fehler).toEqual([]);
});

/** Kleinster Kontrast der Symbolnamen zu allen Bildpunkten dahinter, ohne Hilfe des Textschattens. */
async function kontrast(page: Page): Promise<Record<string, number>> {
  const orte = await page.locator("#symbole .symbol .n").evaluateAll((alle) =>
    alle
      .map((n) => ({ n, r: n.getBoundingClientRect() }))
      .filter(({ r }) => r.bottom < innerHeight - 130)
      .map(({ n, r }) => ({
        name: n.textContent!,
        farbe: getComputedStyle(n).color,
        x: r.x,
        y: r.y,
        width: r.width,
        height: r.height,
      })),
  );
  expect(orte.length).toBeGreaterThan(3);
  await page.addStyleTag({ content: "#symbole { opacity: 0 !important }" });
  const bild = (await page.screenshot({ scale: "css" })).toString("base64");
  return page.evaluate(
    async ([bild, orte]) => {
      const img = new Image();
      img.src = `data:image/png;base64,${bild}`;
      await img.decode();
      const flaeche = new OffscreenCanvas(img.width, img.height);
      const stift = flaeche.getContext("2d")!;
      stift.drawImage(img, 0, 0);
      const hell = (rgb: ArrayLike<number>) => {
        const [r, g, b] = [0, 1, 2].map((i) => {
          const c = rgb[i] / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      return Object.fromEntries(
        orte.map((o) => {
          const text = hell(o.farbe.match(/\d+/g)!.map(Number));
          const { data } = stift.getImageData(o.x, o.y, o.width, o.height);
          let kleinster = 21;
          for (let i = 0; i < data.length; i += 4) {
            const grund = hell(data.subarray(i, i + 3));
            const [a, b] = text > grund ? [text, grund] : [grund, text];
            kleinster = Math.min(kleinster, (a + 0.05) / (b + 0.05));
          }
          return [o.name, Math.round(kleinster * 10) / 10];
        }),
      );
    },
    [bild, orte] as const,
  );
}

for (const hg of ["Bergkette", "Hell", "3D-Stadt"])
  test(`Symbolnamen sind auf „${hg}“ gut lesbar`, async ({ page }) => {
    if (amHandy(page)) {
      await page.locator('#symbole [data-id="ueber"]').click();
      await page.getByRole("button", { name: hg }).click();
      await page.goBack();
      await expect(page.locator(".fenster")).toHaveCount(0);
    } else {
      await knopf(page, "MD, Systemmenü").click();
      await punkt(page, hg).click();
      await page.keyboard.press("Escape");
    }
    await page.waitForLoadState("networkidle");
    for (const [name, wert] of Object.entries(await kontrast(page)))
      expect(wert, name).toBeGreaterThanOrEqual(4.5);
  });

test("Escape auf der Anmeldung schließt „Willkommen“ dahinter nicht", async ({
  page,
}) => {
  nurPc(page);
  await knopf(page, "MD, Systemmenü").click();
  await punkt(page, "Abmelden").click();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Enter");
  await expect(fenster(page, "Willkommen")).toBeVisible();
});

test("Abmelden am Handy führt im Verlauf an den Anfang zurück", async ({
  page,
}) => {
  test.skip(!amHandy(page), "am PC führt der Verlauf keine Apps");
  const amAnfang = () => page.evaluate(() => history.state?.anfang);
  const abmelden = async () => {
    await fenster(page, "Über diesen Desktop")
      .getByRole("button", { name: "Abmelden" })
      .click();
    await expect.poll(amAnfang).toBe(true);
  };
  const anmelden = async () => {
    await page.getByRole("button", { name: "Als Gast anmelden" }).click();
    await expect(page.locator(".sperre")).toBeHidden();
    await expect(page.locator(".fenster")).toHaveCount(0);
  };
  await page.evaluate(() => history.replaceState({ anfang: true }, ""));

  // „Info“ liegt über „Projekte“, der Verlauf ist also zwei Schritte tief
  await page.locator('.handyleiste [data-id="projekte"]').click();
  await page
    .locator('#symbole [data-id="ueber"]')
    .evaluate((b: HTMLElement) => b.click());
  await abmelden();
  await anmelden();

  // Auch vorwärts geht hinter der Anmeldung nichts auf
  await page.locator('#symbole [data-id="ueber"]').click();
  await abmelden();
  await page.goForward();
  await anmelden();
});

test("nach dem Neuladen am Handy bleibt die Leiste hinter der App gesperrt", async ({
  page,
}) => {
  test.skip(!amHandy(page), "am PC ist die Leiste immer erreichbar");
  const leiste = page.locator(".handyleiste");
  await leiste.locator('[data-id="projekte"]').click();
  await page.reload();
  await expect(fenster(page, "Projekte")).toBeVisible();
  await expect(leiste).toHaveAttribute("inert");
  await page.goBack();
  await expect(leiste).not.toHaveAttribute("inert");
});

test("ein Tippen auf dem Touchscreen wechselt ins Nachbarmenü", async ({
  page,
}) => {
  nurPc(page);
  await knopf(page, "Ablage").click();
  // Beim Tippen meldet der Browser erst „darüber“, dann den Klick. Mit `hasTouch` käme die Handy-Ansicht
  await knopf(page, "Ansicht").evaluate((b: HTMLElement) => {
    const daten = { bubbles: true, pointerType: "touch" };
    b.dispatchEvent(new PointerEvent("pointerover", daten));
    b.click();
  });
  await expect(punkt(page, "Symbole ordnen")).toBeVisible();
});
