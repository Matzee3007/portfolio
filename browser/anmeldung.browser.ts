import { expect, test } from "@playwright/test";
import { projekte } from "../src/projekte";

test("zeigt zuerst die Anmeldung, der Desktop ist noch nicht erreichbar", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Als Gast anmelden" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Matthias Dornheim" }),
  ).toBeVisible();
  await expect(page.locator(".flaeche")).toHaveAttribute("inert");
  await expect(page.locator(".menuezeile")).toBeHidden();
});

test("ein Klick meldet an, Neuladen fragt nicht noch einmal", async ({
  page,
}) => {
  await page.goto("/");
  const knopf = page.getByRole("button", { name: "Als Gast anmelden" });
  await knopf.click();
  await expect(knopf).toBeHidden();
  await expect(page.locator(".flaeche")).not.toHaveAttribute("inert");
  await page.reload();
  await expect(page.locator(".flaeche")).not.toHaveAttribute("inert");
  await expect(knopf).toBeHidden();
});

test("Enter meldet an, der Fokus liegt danach auf dem Desktop", async ({
  page,
}, { project }) => {
  await page.goto("/");
  await page.keyboard.press("Enter");
  await expect(page.locator(".sperre")).toBeHidden();
  // Am PC liegt vorn gleich das Fenster „Willkommen“
  const ziel = project.name === "handy" ? ".flaeche" : ".fenster.vorn";
  await expect(page.locator(ziel)).toBeFocused();
});

test("anmelden klappt auch, wenn der Browser den Speicher sperrt", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw new DOMException("gesperrt", "SecurityError");
      },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Als Gast anmelden" }).click();
  await expect(page.locator(".flaeche")).not.toHaveAttribute("inert");
});

test("mit JavaScript ist die Textfassung nicht sichtbar", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#texte")).toBeHidden();
});

test.describe("ohne JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("stehen alle Projekte lesbar in der Seite", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".sperre")).toBeHidden();
    for (const p of projekte)
      await expect(
        page.locator("#texte").getByRole("heading", { name: p.name }),
      ).toBeVisible();
  });
});
