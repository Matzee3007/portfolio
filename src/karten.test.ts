import { describe, expect, it } from "vitest";
import { REICHWEITE_STRASSE } from "./naehe";
import { projekte } from "./projekte";
import { INSELN, type InselId, projekteAuf } from "./welt";

type Eigenschaft = { name: string; value: string };
type Objekt = {
  name: string;
  x: number;
  y: number;
  properties?: Eigenschaft[];
};
type Ebene = {
  name: string;
  type: string;
  data?: number[];
  objects?: Objekt[];
};
type Karte = { width: number; height: number; layers: Ebene[] };

/** Alle Karten aus public/insel/ als Text, Schlüssel ist der Pfad. */
const dateien = import.meta.glob("../public/insel/*.tmj", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function karte(id: InselId): Karte {
  const text = dateien[`../public/insel/${id}.tmj`];
  if (!text) throw new Error(`Karte ${id}.tmj fehlt`);
  return JSON.parse(text) as Karte;
}

function orte(id: InselId): Objekt[] {
  return karte(id).layers.find((l) => l.name === "orte")?.objects ?? [];
}

function wert(o: Objekt, name: string): string | undefined {
  return o.properties?.find((p) => p.name === name)?.value;
}

const ids = INSELN.map((i) => i.id);

describe("Karten", () => {
  it.each(ids)("%s hat 30 × 17 Kacheln und alle Ebenen", (id) => {
    const k = karte(id);
    expect([k.width, k.height]).toEqual([30, 17]);
    expect(k.layers.map((l) => l.name)).toEqual([
      "boden",
      "weg",
      "deko",
      "hindernisse",
      "oben",
      "orte",
    ]);
  });

  it.each(ids)("%s zeigt genau die Projekte ihrer Insel", (id) => {
    const o = orte(id);
    const schilder = o
      .filter((x) => x.name === "schild")
      .map((x) => wert(x, "projekt"))
      .filter((p) => p !== "baustelle");
    const erwartet = projekteAuf(id, projekte).map((p) => p.id);
    expect([...schilder].sort()).toEqual([...erwartet].sort());
    const tueren = o
      .filter((x) => x.name === "tuer")
      .map((x) => wert(x, "projekt"));
    expect([...tueren].sort()).toEqual([...erwartet].sort());
  });

  it.each(ids)(
    "jede Straße auf %s hat auf der Zielinsel eine Ankunft von hier",
    (id) => {
      const strassen = orte(id).filter((x) => x.name === "strasse");
      expect(strassen.length).toBeGreaterThan(0);
      for (const s of strassen) {
        const ziel = wert(s, "ziel") as InselId;
        expect(ids).toContain(ziel);
        const ankuenfte = orte(ziel).filter(
          (x) => x.name === "ankunft" && wert(x, "von") === id,
        );
        expect(ankuenfte).toHaveLength(1);
      }
    },
  );

  it.each(ids)("das Ende jeder Straße auf %s ist begehbar", (id) => {
    const k = karte(id);
    const hindernisse = k.layers.find((l) => l.name === "hindernisse")!.data!;
    for (const s of orte(id).filter((x) => x.name === "strasse")) {
      const kachel = Math.floor(s.y / 16) * k.width + Math.floor(s.x / 16);
      expect(hindernisse[kachel], `Straße bei ${s.x},${s.y}`).toBe(0);
    }
  });

  it.each(ids)(
    "jede Straße auf %s hat einen Wegweiser zum selben Ziel",
    (id) => {
      const o = orte(id);
      const ziele = (name: string) =>
        o
          .filter((x) => x.name === name)
          .map((x) => wert(x, "ziel"))
          .sort();
      expect(ziele("wegweiser")).toEqual(ziele("strasse"));
      for (const w of o.filter((x) => x.name === "wegweiser"))
        expect(wert(w, "pfeil")).toMatch(/^[←→↑↓]$/);
    },
  );

  it("nur die Startinsel hat Kontaktboot und Infotafel, je genau einmal", () => {
    for (const id of ids)
      for (const name of ["kontakt", "infotafel"])
        expect(
          orte(id).filter((x) => x.name === name),
          `${name} auf ${id}`,
        ).toHaveLength(id === "start" ? 1 : 0);
  });

  it.each(ids)(
    "auf %s liegt jede Ankunft außer Reichweite der Straßen",
    (id) => {
      const o = orte(id);
      const strassen = o.filter((x) => x.name === "strasse");
      for (const a of o.filter((x) => ["ankunft", "start"].includes(x.name)))
        for (const s of strassen)
          expect(
            Math.hypot(a.x - s.x, a.y - s.y),
            `${a.name} bei ${a.x},${a.y}`,
          ).toBeGreaterThan(REICHWEITE_STRASSE);
    },
  );

  it("nur die Startinsel hat einen Startpunkt", () => {
    for (const id of ids)
      expect(orte(id).filter((x) => x.name === "start")).toHaveLength(
        id === "start" ? 1 : 0,
      );
  });
});
