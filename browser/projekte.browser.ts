import { expect, type Page, test } from "@playwright/test";
import { projekte } from "../src/projekte";

const fenster = (page: Page, name: string) =>
  page.getByRole("dialog", { name });
const amHandy = (page: Page) => page.viewportSize()!.width < 900;

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Enter");
});

const oeffne = (page: Page, id: string) =>
  page.locator(`:is(#symbole, .handyleiste) [data-id="${id}"]:visible`).click();

test("am Handy stehen die wichtigsten Projekte auf dem Startbildschirm", async ({
  page,
}) => {
  test.skip(!amHandy(page), "am PC liegen alle Projekte auf dem Desktop");
  const start = page.locator(".kopf-handy");
  await expect(start.getByText("Quiz-Poker")).toBeVisible();
  await expect(
    start.getByRole("button", { name: "Alle Projekte" }),
  ).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("Klick auf eine Karte in „Projekte“ öffnet das Projekt", async ({
  page,
}) => {
  await oeffne(page, "projekte");
  await fenster(page, "Projekte")
    .getByRole("button", { name: /^Quiz-Poker Quiz/ })
    .click();
  const f = fenster(page, "Quiz-Poker");
  await expect(
    f.getByRole("heading", { name: "Problem und Lösung" }),
  ).toBeVisible();
  await expect(f.getByRole("img")).toHaveJSProperty("complete", true);
  expect(
    await f.getByRole("img").evaluate((i: HTMLImageElement) => i.naturalWidth),
  ).toBeGreaterThan(0);
});

test("Filter „In Arbeit“ zeigt vier Karten", async ({ page }) => {
  await oeffne(page, "projekte");
  const f = fenster(page, "Projekte");
  await expect(f.locator(".projekt")).toHaveCount(9);
  const knopf = f.getByRole("button", { name: /^In Arbeit/ });
  await knopf.click();
  await expect(f.locator(".projekt")).toHaveCount(4);
  await expect(knopf).toHaveAttribute("aria-pressed", "true");
  await f.getByRole("button", { name: /^Sammelkartenspiel/ }).click();
  await expect(fenster(page, "Sammelkartenspiel")).toBeVisible();
});

test("Reiter wechseln mit Klick und Pfeiltasten", async ({ page }) => {
  await oeffne(page, "quiz-poker");
  const f = fenster(page, "Quiz-Poker");
  const reiter = (name: string) => f.getByRole("tab", { name });
  await reiter("Lernweg").click();
  await expect(reiter("Lernweg")).toHaveAttribute("aria-selected", "true");
  await expect(f.getByText("Problem und Lösung")).toHaveCount(0);

  await reiter("Lernweg").focus();
  await page.keyboard.press("ArrowRight");
  await expect(reiter("Überblick")).toBeFocused();
  await expect(reiter("Überblick")).toHaveAttribute("aria-selected", "true");
  await expect(f.getByText("Problem und Lösung")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(reiter("Lernweg")).toBeFocused();
  await expect(f.getByRole("tabpanel", { name: "Lernweg" })).toBeVisible();
});

test("jedes Projekt liegt auf dem Desktop und öffnet mit einem Klick", async ({
  page,
}) => {
  for (const p of projekte) {
    await oeffne(page, p.id);
    const f = fenster(page, p.name);
    await expect(f.getByRole("tab", { name: "Überblick" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(f).toHaveCount(0);
  }
});
