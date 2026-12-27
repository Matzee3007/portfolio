import { expect, type Locator, type Page, test } from "@playwright/test";

const fenster = (page: Page, name: string) =>
  page.getByRole("dialog", { name });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("angemeldet", "1"));
  await page.goto("/");
  await page.locator('[data-id="lernweg"]:visible').click();
});

/** Abstand der Station zum oberen Rand des Rollbereichs. */
const abstand = (f: Locator, nr: number) =>
  f.evaluate((el, i) => {
    const li = el.querySelectorAll(".strahl > li")[i];
    const rolle = el.querySelector(".rolle")!;
    return li.getBoundingClientRect().top - rolle.getBoundingClientRect().top;
  }, nr);

test("die Übersicht öffnet das Projekt gleich im Reiter „Lernweg“", async ({
  page,
}) => {
  const liste = fenster(page, "Lernweg");
  await liste.getByRole("button", { name: /^Quiz-Poker/ }).click();
  const f = fenster(page, "Quiz-Poker");
  await expect(f.getByRole("tab", { name: "Lernweg" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(f.locator(".strahl > li")).toHaveCount(7);
});

test("ein Klick auf die Wegkarte springt zur Station", async ({ page }) => {
  await fenster(page, "Lernweg")
    .getByRole("button", { name: /^Dieses Portfolio/ })
    .click();
  const f = fenster(page, "Dieses Portfolio");
  expect(await abstand(f, 4)).toBeGreaterThan(300);
  await f.locator('[data-sprung="4"]').click();
  await expect.poll(() => abstand(f, 4)).toBeCloseTo(16, 0);
});

test("alle Bilder des Lernwegs laden", async ({ page }) => {
  await fenster(page, "Lernweg")
    .getByRole("button", { name: /^Musik-Bingo/ })
    .click();
  const bilder = fenster(page, "Musik-Bingo").locator(".strahl img");
  await expect(bilder).toHaveCount(3);
  for (const b of await bilder.all()) {
    await b.scrollIntoViewIfNeeded();
    await expect
      .poll(() => b.evaluate((i: HTMLImageElement) => i.naturalWidth))
      .toBeGreaterThan(0);
  }
});

test("die Wegkarte lässt sich mit der Tastatur bedienen", async ({ page }) => {
  await fenster(page, "Lernweg")
    .getByRole("button", { name: /^Dieses Portfolio/ })
    .click();
  const f = fenster(page, "Dieses Portfolio");
  const ziel = f.getByRole("button", { name: /^Drei Anläufe/ });
  await ziel.focus();
  await expect(ziel).toBeFocused();
  await page.keyboard.press("Enter");
  const station = f.locator(".strahl > li").nth(4);
  await expect(station).toBeFocused();
  await expect(station.locator("h4")).toBeInViewport();
});
