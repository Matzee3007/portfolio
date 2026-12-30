import { expect, type Page, test } from "@playwright/test";

const symbol = (page: Page, name: string) =>
  page.locator("#symbole").getByRole("button", { name });
const inLeiste = (page: Page, name: string) =>
  page
    .getByRole("navigation", { name: "Wichtigste Apps" })
    .getByRole("button", { name });
const app = (page: Page, name: string) => page.getByRole("dialog", { name });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("angemeldet", "1"));
  await page.goto("/");
});

test("Apps füllen den Bildschirm", async ({ page }) => {
  await inLeiste(page, "Kontakt").tap();
  const { width, height } = page.viewportSize()!;
  expect(await app(page, "Kontakt").boundingBox()).toEqual({
    x: 0,
    y: 0,
    width,
    height,
  });
  // Nichts liegt darüber, auch nicht die untere Leiste
  const unten = await page.evaluate(
    ([x, y]) => !!document.elementFromPoint(x, y)?.closest(".fenster"),
    [width / 2, height - 40],
  );
  expect(unten).toBe(true);
});

/** Öffnet „Über mich“ und daraus die KI-Werkstatt, die dann darüber liegt. */
async function zweiApps(page: Page) {
  await inLeiste(page, "Über mich").tap();
  await app(page, "Über mich")
    .getByRole("button", { name: "KI-Werkstatt öffnen" })
    .tap();
  await expect(app(page, "KI-Werkstatt")).toBeVisible();
}

async function aufStartseite(page: Page, adresse: string) {
  await expect(page.locator(".fenster")).toHaveCount(0);
  expect(page.url()).toBe(adresse);
  await expect(page.locator(".sperre")).toBeHidden();
  await expect(symbol(page, "Quiz-Poker")).toBeVisible();
}

test("Zurück schließt nur die oberste App", async ({ page }) => {
  const adresse = page.url();
  await zweiApps(page);
  await page.goBack();
  await expect(app(page, "KI-Werkstatt")).toHaveCount(0);
  await expect(app(page, "Über mich")).toBeVisible();
  await page.goBack();
  await aufStartseite(page, adresse);
});

test("der Zurück-Knopf der App tut dasselbe", async ({ page }) => {
  const adresse = page.url();
  await zweiApps(page);
  await app(page, "KI-Werkstatt").getByRole("button", { name: "Zurück" }).tap();
  await expect(app(page, "KI-Werkstatt")).toHaveCount(0);
  await app(page, "Über mich").getByRole("button", { name: "Zurück" }).tap();
  await aufStartseite(page, adresse);
});

test("Escape tut dasselbe, danach genügt einmal Zurück", async ({ page }) => {
  const adresse = page.url();
  await zweiApps(page);
  await page.keyboard.press("Escape");
  await expect(app(page, "KI-Werkstatt")).toHaveCount(0);
  await expect(app(page, "Über mich")).toBeVisible();
  await page.goBack();
  await aufStartseite(page, adresse);
});

test("Vorwärts öffnet die App wieder", async ({ page }) => {
  await inLeiste(page, "Kontakt").tap();
  await page.goBack();
  await expect(app(page, "Kontakt")).toHaveCount(0);
  await page.goForward();
  await expect(app(page, "Kontakt")).toBeVisible();
});

/** Startet Quiz-Poker. Statt der echten App antwortet eine Ersatzseite, die zwei eigene Schritte in den Verlauf legt. */
async function spielStarten(page: Page) {
  await page.route("https://quiz-poker.matzee3007.workers.dev/**", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: "<!doctype html><title>Ersatz</title><h1>Start</h1><script>onpopstate = () => (document.querySelector('h1').textContent = history.state ?? 'Start'); for (const s of ['Raum', 'Frage']) history.pushState(s, '', '/' + s); onpopstate();</script>",
    }),
  );
  // Eine Seite davor: Ein Schritt zu viel würde den Desktop verlassen
  await page.goto("/favicon.svg");
  await page.goto("/");
  await symbol(page, "Quiz-Poker").tap();
  await app(page, "Quiz-Poker").getByRole("button", { name: "Starten" }).tap();
  await expect(ueberschrift(page)).toHaveText("Frage");
}
const ueberschrift = (page: Page) =>
  page.frameLocator("iframe").getByRole("heading");
const laufend = (page: Page) => app(page, "Quiz-Poker läuft");

test("der Zurück-Knopf schließt ein Programm sofort, ohne im Spiel zurückzugehen", async ({
  page,
}) => {
  await spielStarten(page);
  // Quiz-Poker fragt bei einem Schritt zurück nach, wenn ein Quiz nicht gespeichert ist
  const schritte: string[] = [];
  page.on("console", (m) => schritte.push(m.text()));
  await page
    .frameLocator("iframe")
    .locator("body")
    .evaluate(() =>
      addEventListener("popstate", () => console.log("Schritt im Spiel")),
    );
  await laufend(page).getByRole("button", { name: "Zurück" }).tap();
  await expect(laufend(page)).toHaveCount(0, { timeout: 300 });
  await expect(app(page, "Quiz-Poker")).toBeVisible();
  expect(schritte).toEqual([]);
});

test("der Zurück-Knopf schließt ein Programm auch in älteren Browsern", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "navigation", { value: undefined }),
  );
  await spielStarten(page);
  const adresse = page.url();
  // Doppelt getippt darf nicht zwei Apps schließen
  await laufend(page).getByRole("button", { name: "Zurück" }).dblclick();
  await expect(laufend(page)).toHaveCount(0);
  await page.waitForTimeout(600);
  await expect(app(page, "Quiz-Poker")).toBeVisible();
  expect(page.url()).toBe(adresse);
  await app(page, "Quiz-Poker").getByRole("button", { name: "Zurück" }).tap();
  await aufStartseite(page, adresse);
});

test("die Zurück-Geste geht erst im Spiel zurück und schließt es dann", async ({
  page,
}) => {
  await spielStarten(page);
  const adresse = page.url();
  const geste = () => page.evaluate(() => history.back());
  await geste();
  await expect(ueberschrift(page)).toHaveText("Raum");
  await geste();
  await expect(ueberschrift(page)).toHaveText("Start");
  await expect(laufend(page)).toBeVisible();
  await geste();
  await expect(laufend(page)).toHaveCount(0);
  await expect(app(page, "Quiz-Poker")).toBeVisible();
  expect(page.url()).toBe(adresse);
});

test("Neuladen behält die offene App, Zurück schließt sie auch dann", async ({
  page,
}) => {
  const adresse = page.url();
  await inLeiste(page, "Kontakt").tap();
  await page.reload();
  await expect(app(page, "Kontakt")).toBeVisible();
  await page.goBack();
  await aufStartseite(page, adresse);
});

test("hinter einer offenen App ist nichts erreichbar", async ({ page }) => {
  await inLeiste(page, "Kontakt").tap();
  await expect(app(page, "Kontakt")).toBeFocused();
  await expect(page.locator(".handyleiste")).toHaveAttribute("inert");
  await expect(page.locator("#symbole")).toHaveAttribute("inert");
  await page.goBack();
  await expect(page.locator(".handyleiste")).not.toHaveAttribute("inert");
  await expect(inLeiste(page, "Kontakt")).toBeFocused();
});

const alleApps = (page: Page) =>
  page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        "#symbole [data-id], .handyleiste [data-id]",
      ),
    ].map((b) => b.dataset.id!),
  );

/** Alles, was seitlich über den Bildschirm ragt, außer in Bereichen, die es bewusst abschneiden. */
const ragtHeraus = (page: Page) =>
  page.evaluate(() => {
    const breit = [...document.querySelectorAll<HTMLElement>("body *")].filter(
      (el) =>
        el.checkVisibility() &&
        // Text nur für Screenreader ist absichtlich auf 1 px beschnitten
        !el.matches(".nur-vorlesen") &&
        getComputedStyle(el).overflowX !== "visible" &&
        el.scrollWidth > el.clientWidth,
    );
    const seite = document.documentElement.scrollWidth - innerWidth;
    return [
      ...breit.map((el) => `${el.tagName}.${el.className}`),
      ...(seite > 0 ? [`Seite: ${seite} px`] : []),
    ];
  });

for (const breite of [390, 360])
  test(`nichts ragt seitlich heraus bei ${breite} px`, async ({ page }) => {
    await page.setViewportSize({ width: breite, height: 664 });
    expect(await ragtHeraus(page), "Startseite").toEqual([]);
    const ids = await alleApps(page);
    expect(ids).toHaveLength(16);
    for (const id of ids) {
      await page.locator(`.symbol[data-id="${id}"]`).tap();
      const offen = page.locator(`.fenster[data-id="${id}"]`);
      await expect(offen).toBeVisible();
      expect(await ragtHeraus(page), id).toEqual([]);
      await page.goBack();
      await expect(offen).toHaveCount(0);
    }
  });

/** Knöpfe mitten im Satz (`.text`) sind ausgenommen, sie richten sich nach der Zeile. */
const zuKlein = (page: Page) =>
  page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        "button:not(.text), a.haupt, a.zweit",
      ),
    ]
      .filter((el) => el.checkVisibility() && !el.closest("[inert]"))
      .filter((el) => el.getBoundingClientRect().height < 44)
      .map((el) => el.textContent || el.ariaLabel),
  );

test("Schaltflächen sind mindestens 44 px hoch", async ({ page }) => {
  expect(await zuKlein(page), "Startseite").toEqual([]);
  const ids = await alleApps(page);
  expect(ids).toHaveLength(16);
  for (const id of ids) {
    await page.locator(`.symbol[data-id="${id}"]`).tap();
    await expect(page.locator(`.fenster[data-id="${id}"]`)).toBeVisible();
    expect(await zuKlein(page), id).toEqual([]);
    await page.goBack();
    await expect(page.locator(".fenster")).toHaveCount(0);
  }
});

test.describe("Demo des Tages-Dashboards", () => {
  const demo = (page: Page) => app(page, "Dashboard-Demo");
  const knopf = (page: Page, name: string | RegExp) =>
    demo(page).getByRole("button", { name });
  const reiter = (page: Page, name: string) =>
    demo(page)
      .getByRole("navigation", { name: "Bereiche" })
      .getByRole("button", { name });

  async function demoStarten(page: Page) {
    await symbol(page, "Tages-Dashboard").tap();
    await app(page, "Tages-Dashboard")
      .getByRole("button", { name: "Demo starten" })
      .tap();
    await expect(demo(page)).toBeVisible();
  }

  for (const breite of [390, 360])
    test(`passt aufs Handy bei ${breite} px`, async ({ page }) => {
      await page.setViewportSize({ width: breite, height: 664 });
      await demoStarten(page);
      const pruefe = async (ansicht: string) => {
        expect(await ragtHeraus(page), ansicht).toEqual([]);
        expect(await zuKlein(page), ansicht).toEqual([]);
        await expect(demo(page).locator(".demo")).toBeInViewport({ ratio: 1 });
      };
      await pruefe("Heute");
      await reiter(page, "Sport").tap();
      await pruefe("Sport");
      for (const liga of ["Musterliga", "Beispielpokal", "Rennserie"]) {
        await knopf(page, new RegExp(liga)).tap();
        const zu = demo(page).locator('.partie [aria-expanded="false"]');
        while (await zu.count()) await zu.first().tap();
        await pruefe(liga);
        await knopf(page, "‹ Sport").tap();
      }
      await reiter(page, "KI-News").tap();
      await knopf(page, "Zusammenfassung").first().tap();
      await pruefe("KI-News");
    });

  test("„Sport“ zeigt erst die Liste, dann den Wettbewerb", async ({
    page,
  }) => {
    await demoStarten(page);
    await reiter(page, "Sport").tap();
    const liste = demo(page).getByRole("navigation", { name: "Wettbewerbe" });
    const tabelle = demo(page).getByRole("table");
    await expect(liste.getByRole("button")).toHaveCount(3);
    await expect(tabelle).toBeHidden();
    await liste.getByRole("button", { name: /Musterliga/ }).tap();
    await expect(tabelle).toBeVisible();
    await expect(liste).toBeHidden();
    await knopf(page, "‹ Sport").tap();
    await expect(liste).toBeVisible();
    await expect(tabelle).toBeHidden();
  });

  for (const [weg, zurueck] of [
    ["Knopf", (page: Page) => knopf(page, "Zurück").tap()],
    ["Geste", (page: Page) => page.goBack()],
  ] as const)
    test(`Zurück schließt die Demo in einem Schritt (${weg})`, async ({
      page,
    }) => {
      const adresse = page.url();
      await demoStarten(page);
      await reiter(page, "Sport").tap();
      await knopf(page, /Musterliga/).tap();
      await reiter(page, "KI-News").tap();
      await zurueck(page);
      await expect(demo(page)).toHaveCount(0);
      await expect(app(page, "Tages-Dashboard")).toBeVisible();
      expect(page.url()).toBe(adresse);
    });
});

test.describe("Mat-Bot", () => {
  const chat = (page: Page) => app(page, "Chat mit Mat-Bot");
  const robo = (page: Page) => page.locator(".robo");

  test("Zurück schließt nur den Chat", async ({ page }) => {
    const adresse = page.url();
    await symbol(page, "Quiz-Poker").tap();
    await robo(page).tap();
    await expect(chat(page)).toBeVisible();
    await page.goBack();
    await expect(chat(page)).toBeHidden();
    await expect(app(page, "Quiz-Poker")).toBeVisible();
    await page.goBack();
    await aufStartseite(page, adresse);
  });

  test("eine Quelle öffnet die App, Zurück führt in den Chat", async ({
    page,
  }) => {
    await page.route("**/api/matbot", (route) =>
      route.fulfill({
        json: {
          text: "Fertig.",
          quellen: [{ art: "app", titel: "Quiz-Poker", app: "quiz-poker" }],
        },
      }),
    );
    await robo(page).tap();
    await chat(page).getByRole("textbox").fill("Was?");
    await chat(page).getByRole("button", { name: "Senden" }).tap();
    await chat(page).getByRole("button", { name: "Quiz-Poker" }).tap();
    await expect(app(page, "Quiz-Poker")).toBeVisible();
    await expect(chat(page)).toBeHidden();
    await page.goBack();
    await expect(chat(page)).toContainText("Fertig.");
    await expect(page.locator(".fenster")).toHaveCount(0);
  });

  test("füllt den Bildschirm, alles ist groß genug zum Tippen", async ({
    page,
  }) => {
    await robo(page).tap();
    const { width, height } = page.viewportSize()!;
    expect(await chat(page).boundingBox()).toEqual({
      x: 0,
      y: 0,
      width,
      height,
    });
    for (const b of await chat(page).getByRole("button").all())
      expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(page.locator(".flaeche")).toHaveJSProperty("inert", true);
  });

  test("am Seitenende liegt kein Symbol unter dem Roboter, im Programm ist er weg", async ({
    page,
  }) => {
    await page
      .locator(".flaeche")
      .evaluate((el) => el.scrollTo(0, el.scrollHeight));
    const r = (await robo(page).boundingBox())!;
    for (const s of await page.locator(".symbol:visible").all()) {
      const q = (await s.boundingBox())!;
      const frei =
        q.x + q.width <= r.x ||
        q.x >= r.x + r.width ||
        q.y + q.height <= r.y ||
        q.y >= r.y + r.height;
      expect(frei, await s.innerText()).toBe(true);
    }
    await page.route("https://quiz-poker.**", (route) =>
      route.fulfill({ contentType: "text/html", body: "Spiel" }),
    );
    await symbol(page, "Quiz-Poker").tap();
    await app(page, "Quiz-Poker")
      .getByRole("button", { name: "Starten" })
      .tap();
    await expect(page.locator("iframe")).toBeVisible();
    await expect(robo(page)).toBeHidden();
  });

  test("in Apps liegt am Ende nichts unter dem Roboter", async ({ page }) => {
    for (const id of [
      "quiz-poker",
      "projekte",
      "lernweg",
      "ich",
      "kontakt",
      "papierkorb",
      "ueber",
    ]) {
      await page.locator(`[data-id="${id}"]:visible`).first().tap();
      const fenster = page.locator(`.fenster[data-id="${id}"]`);
      const unten = await fenster.evaluate((el) => {
        for (const x of el.querySelectorAll("*")) x.scrollTop = x.scrollHeight;
        const ziele = [...el.querySelectorAll("a, button, p, li")]
          .map((x) => x.getBoundingClientRect())
          .filter((q) => q.width && q.right > innerWidth - 74);
        return Math.max(0, ...ziele.map((q) => q.bottom));
      });
      const oben = (await robo(page).boundingBox())!.y;
      expect(unten, id).toBeLessThanOrEqual(oben);
      await page.goBack();
      await expect(fenster).toHaveCount(0);
    }
  });
});
