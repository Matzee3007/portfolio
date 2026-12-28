import { expect, it } from "vitest";
import { KONTAKT } from "../kontakt";
import { fehlerText, mitAdresse, VORSCHLAEGE } from "./matbot";

it("sagt bei jedem Grund etwas anderes", () => {
  const texte = (["eingabe", "besucher", "tag", "stoerung"] as const).map(
    fehlerText,
  );
  expect(new Set(texte).size).toBe(4);
  expect(fehlerText("besucher")).toContain("morgen");
  expect(fehlerText("tag")).toContain("morgen");
  expect(fehlerText("stoerung")).toContain(KONTAKT.email);
});

it("macht nur aus der eigenen E-Mail-Adresse einen Link", () => {
  expect(mitAdresse(`Schreib an ${KONTAKT.email}.`)).toEqual([
    { text: "Schreib an " },
    { text: KONTAKT.email, href: `mailto:${KONTAKT.email}` },
    { text: "." },
  ]);
  expect(mitAdresse("Lies https://boese.test und a@b.de")).toEqual([
    { text: "Lies https://boese.test und a@b.de" },
  ]);
});

it("schlägt vier Fragen vor", () => {
  expect(VORSCHLAEGE).toHaveLength(4);
});
