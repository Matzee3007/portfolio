import { describe, expect, it } from "vitest";
import type { AppId } from "./apps";
import {
  aendereGroesse,
  LEER,
  maximiere,
  minimiere,
  nachVorn,
  oeffne,
  passeEin,
  schliesse,
  verschiebe,
} from "./fenster";

const F = { w: 1280, h: 772 };
const mehrere = (...ids: AppId[]) =>
  ids.reduce((z, id) => oeffne(z, id, F), LEER);

describe("öffnen", () => {
  it("öffnet versetzt und vorn", () => {
    const z = mehrere("ich", "kontakt");
    expect(z.fenster.map((f) => [f.lage.x, f.lage.y])).toEqual([
      [56, 16],
      [92, 46],
    ]);
    expect(z.aktiv).toBe("kontakt");
  });

  it("öffnet kein zweites Fenster derselben App, sondern holt es zurück", () => {
    let z = minimiere(mehrere("ich", "kontakt"), "ich");
    z = oeffne(z, "ich", F);
    expect(z.fenster.map((f) => f.id)).toEqual(["kontakt", "ich"]);
    expect(z.fenster[1].minimiert).toBe(false);
    expect(z.aktiv).toBe("ich");
  });

  it("öffnet auch große Fenster ganz im Bild", () => {
    const klein = { w: 900, h: 560 };
    const { lage } = oeffne(LEER, "projekte", klein).fenster[0];
    expect(lage).toEqual({ x: 8, y: 8, w: 880, h: 472 });
  });

  it("zeigt Willkommen in der Mitte, ohne Einfluss auf den Versatz", () => {
    const z = oeffne(LEER, "willkommen", F);
    expect(z.fenster[0].lage).toEqual({ x: 292, y: 102, w: 696, h: 540 });
    expect(oeffne(z, "ich", F).fenster[0].lage).toMatchObject({ x: 56, y: 16 });
  });

  it("räumt Willkommen weg, sobald etwas anderes aufgeht", () => {
    const z = mehrere("willkommen", "ich");
    expect(z.fenster.map((f) => f.id)).toEqual(["ich"]);
  });
});

describe("Reihenfolge", () => {
  it("gibt nach dem Schließen dem nächsten sichtbaren Fenster den Vorrang", () => {
    let z = mehrere("terminal", "ich", "projekte", "kontakt");
    z = schliesse(minimiere(z, "projekte"), "kontakt");
    expect(z.aktiv).toBe("ich");
    z = schliesse(schliesse(z, "ich"), "terminal");
    expect(z.aktiv).toBeNull();
    expect(schliesse(z, "projekte")).toEqual(LEER);
  });

  it("holt ein Fenster nach vorn oder nimmt allen den Vorrang", () => {
    const z = nachVorn(mehrere("ich", "kontakt"), "ich");
    expect(z.fenster.map((f) => f.id)).toEqual(["kontakt", "ich"]);
    expect(z.aktiv).toBe("ich");
    const ohne = nachVorn(z, null);
    expect(ohne.aktiv).toBeNull();
    expect(ohne.fenster).toEqual(z.fenster);
  });
});

describe("Lage", () => {
  it("lässt die Titelleiste immer erreichbar", () => {
    const z = mehrere("ich"); // 720 breit
    expect(verschiebe(z, "ich", -5000, -5000, F).fenster[0].lage).toMatchObject(
      { x: -520, y: 0 },
    );
    expect(verschiebe(z, "ich", 5000, 5000, F).fenster[0].lage).toMatchObject({
      x: 1160,
      y: 666,
    });
  });

  it("maximiert und stellt die alte Lage wieder her", () => {
    const z = mehrere("ich");
    const g = maximiere(z, "ich", F);
    expect(g.fenster[0].lage).toEqual({ x: 6, y: 6, w: 1268, h: 688 });
    expect(maximiere(g, "ich", F).fenster[0]).toEqual(z.fenster[0]);
  });

  it("wird nie kleiner als 340 × 220 und hält die Gegenkante fest", () => {
    const z = mehrere("ich");
    const s = z.fenster[0].lage;
    const l = aendereGroesse(z, "ich", "nw", s, 5000, 5000, F).fenster[0].lage;
    expect(l).toEqual({
      w: 340,
      h: 220,
      x: s.x + s.w - 340,
      y: s.y + s.h - 220,
    });
  });

  it("zieht rechts unten größer, ohne das Fenster zu bewegen", () => {
    const z = mehrere("ich");
    const s = z.fenster[0].lage;
    expect(
      aendereGroesse(z, "ich", "so", s, 40, 25, F).fenster[0].lage,
    ).toEqual({
      ...s,
      w: s.w + 40,
      h: s.h + 25,
    });
  });

  it("schiebt die Titelleiste beim Ziehen nach oben nicht aus dem Bild", () => {
    const z = mehrere("ich");
    const s = z.fenster[0].lage;
    expect(
      aendereGroesse(z, "ich", "n", s, 0, -5000, F).fenster[0].lage,
    ).toMatchObject({ y: 0, h: s.y + s.h });
  });

  it("lässt beim Ziehen an einer Kante ein Stück Titelleiste im Bild", () => {
    const amRand = (x: number, y: number) => {
      const z = verschiebe(mehrere("ich"), "ich", x, y, F);
      return { z, s: z.fenster[0].lage };
    };
    const links = amRand(-5000, 100);
    const o = aendereGroesse(links.z, "ich", "o", links.s, -5000, 0, F);
    expect(o.fenster[0].lage.x + o.fenster[0].lage.w).toBe(200);
    const rechts = amRand(5000, 100);
    const w = aendereGroesse(rechts.z, "ich", "w", rechts.s, 5000, 0, F);
    expect(w.fenster[0].lage.x).toBe(F.w - 120);
    const unten = amRand(100, 5000);
    const n = aendereGroesse(unten.z, "ich", "n", unten.s, 0, 5000, F);
    expect(n.fenster[0].lage.y).toBe(F.h - 76 - 30);
  });

  it("passt Fenster in eine kleinere Fläche ein", () => {
    const klein = { w: 900, h: 560 };
    let z = verschiebe(mehrere("ich", "projekte"), "projekte", 1100, 600, F);
    z = passeEin(maximiere(z, "ich", F), klein);
    for (const { lage } of z.fenster) {
      expect(lage.x).toBeGreaterThanOrEqual(0);
      expect(lage.y).toBeGreaterThanOrEqual(0);
      expect(lage.x + lage.w).toBeLessThanOrEqual(900);
      expect(lage.y + lage.h).toBeLessThanOrEqual(560 - 76);
    }
    expect(z.fenster.find((f) => f.id === "ich")!.lage).toEqual({
      x: 6,
      y: 6,
      w: 888,
      h: 476,
    });
  });
});
