import { describe, expect, it } from "vitest";
import { FLUG } from "./daten";
import { bildBeiZeit, type Befehl, Steuerung, zeitImVideo } from "./steuerung";

const H = FLUG.halte;

/** Steuerung mit geladenen Videos, steht am Tor. */
function bereit(): Steuerung {
  const s = new Steuerung(H, { tempo: 2, reduziert: false });
  s.videosBereit();
  s.ziel(0);
  return s;
}

/** Meldet die Videobilder von `von` bis `bis` (in Fahrtrichtung) und sammelt die Befehle. */
function fahre(s: Steuerung, von: number, bis: number): Befehl[] {
  const b: Befehl[] = [];
  const r = Math.sign(bis - von) || 1;
  for (let k = von; k !== bis + r; k += r) b.push(...s.bild(k));
  return b;
}

describe("Steuerung", () => {
  it("neues Ziel im letzten Bild vor einem Halt: fährt weiter, keine Tafel des falschen Hauses", () => {
    const s = bereit();
    s.ziel(1);
    expect(fahre(s, 0, H[1].k - 1)).toContainEqual({
      art: "anhalten",
      k: H[1].k,
    });
    expect(s.ziel(2)).toEqual([]);
    expect(s.zielHalt).toBe(2);
    const b = s.angehalten(H[1].k);
    expect(b).not.toContainEqual({ art: "tafel", halt: 2 });
    expect(b).toContainEqual(
      expect.objectContaining({ art: "fahren", richtung: 1, ab: H[1].k }),
    );
    fahre(s, H[1].k, H[2].k - 1);
    expect(s.angehalten(H[2].k)).toContainEqual({ art: "tafel", halt: 2 });
    expect(s.hier).toBe(2);
  });

  it("neues Ziel weiter vorn während der Fahrt: meldet das Ziel, Durchsage für den neuen Halt", () => {
    const s = bereit();
    s.ziel(1);
    const vorher = fahre(s, 0, H[1].k - 10);
    expect(vorher).toContainEqual({ art: "durchsage", halt: 1 });
    expect(s.ziel(2)).toEqual([{ art: "ziel", halt: 2 }]);
    const danach = fahre(s, H[1].k - 9, H[2].k - 1);
    expect(danach).not.toContainEqual(
      expect.objectContaining({ art: "anhalten", k: H[1].k }),
    );
    expect(danach).toContainEqual({ art: "durchsage", halt: 2 });
  });

  it("Videos lassen sich nicht abspielen: laufende Fahrt blendet zum Ziel, danach nur noch Überblendung", () => {
    const s = bereit();
    s.ziel(2);
    fahre(s, 0, 100);
    expect(s.videosAus()).toEqual([
      { art: "tafel", halt: null },
      { art: "blenden", halt: 2 },
    ]);
    expect(s.geblendet()).toEqual([{ art: "tafel", halt: 2 }]);
    expect(s.ziel(3)).toContainEqual({ art: "blenden", halt: 3 });
  });

  it("Ziel am aktuellen Halt zeigt nur die Tafel", () => {
    expect(bereit().ziel(0)).toEqual([{ art: "tafel", halt: 0 }]);
  });

  it("Nachbarhalt: Tafel weg, langsam anfahren, eine Durchsage gut 1 s vor Ankunft", () => {
    const s = bereit();
    const start = s.ziel(1);
    expect(start[0]).toEqual({ art: "tafel", halt: null });
    expect(start[1]).toMatchObject({ art: "fahren", richtung: 1, ab: 0 });
    expect((start[1] as { tempo: number }).tempo).toBeLessThan(1);
    const b = fahre(s, 0, H[1].k - 1);
    const d = b.filter((x) => x.art === "durchsage");
    expect(d).toEqual([{ art: "durchsage", halt: 1 }]);
    expect(b.findIndex((x) => x.art === "durchsage")).toBeGreaterThan(
      b.length - 2 * 60 * 1.2,
    );
  });

  it("weiter Sprung überblendet und fährt nur den letzten Abschnitt", () => {
    const s = bereit();
    expect(s.ziel(7)).toEqual([
      { art: "tafel", halt: null },
      { art: "blenden", halt: 6 },
    ]);
    expect(s.geblendet()).toContainEqual(
      expect.objectContaining({ art: "fahren", richtung: 1, ab: H[6].k }),
    );
    fahre(s, H[6].k, H[7].k - 1);
    expect(s.angehalten(H[7].k)).toEqual([{ art: "tafel", halt: 7 }]);
  });

  it("fährt bis 3 Halte weit, ab 4 Halten wird übergeblendet", () => {
    expect(bereit().ziel(3)).toContainEqual(
      expect.objectContaining({ art: "fahren", ab: 0 }),
    );
    expect(bereit().ziel(4)).toContainEqual({ art: "blenden", halt: 3 });
  });

  it("weites Ziel während der Fahrt: anhalten, dann überblenden", () => {
    const s = bereit();
    s.ziel(1);
    fahre(s, 0, 30);
    expect(s.ziel(9)).toEqual([{ art: "anhalten", k: 30 }]);
    expect(s.angehalten(30)).toContainEqual({ art: "blenden", halt: 8 });
  });

  it("Ziel hinter der Fahrt kehrt um", () => {
    const s = bereit();
    s.ziel(2);
    const k = H[1].k + 5;
    fahre(s, 0, k);
    expect(s.ziel(1)).toEqual([{ art: "anhalten", k }]);
    expect(s.angehalten(k)).toContainEqual(
      expect.objectContaining({ art: "fahren", richtung: -1, ab: k }),
    );
    expect(fahre(s, k, H[1].k + 1)).toContainEqual({
      art: "anhalten",
      k: H[1].k,
    });
    expect(s.angehalten(H[1].k)).toEqual([{ art: "tafel", halt: 1 }]);
  });

  it("ohne bereite Videos nur Überblendung", () => {
    const s = new Steuerung(H, { tempo: 2, reduziert: false });
    s.ziel(0);
    expect(s.ziel(1)).toEqual([
      { art: "tafel", halt: null },
      { art: "blenden", halt: 1 },
    ]);
    expect(s.geblendet()).toEqual([{ art: "tafel", halt: 1 }]);
  });

  it("reduzierte Bewegung blendet immer", () => {
    const s = new Steuerung(H, { tempo: 2, reduziert: true });
    s.videosBereit();
    s.ziel(0);
    const b = s.ziel(1);
    expect(b).toContainEqual({ art: "blenden", halt: 1 });
    expect(b.some((x) => x.art === "fahren")).toBe(false);
  });
});

describe("Zeit im Video", () => {
  const n = FLUG.n;
  it("zielt auf die Bildmitte, rückwärts vom Ende her gezählt", () => {
    expect(zeitImVideo(1, 0, n)).toBeCloseTo(0.5 / 60);
    expect(zeitImVideo(-1, n - 1, n)).toBeCloseTo(0.5 / 60);
    expect(zeitImVideo(-1, 0, n)).toBeCloseTo((n - 0.5) / 60);
  });

  it("findet an jedem Halt in beiden Videos dasselbe Bild wieder", () => {
    for (const h of H)
      for (const r of [1, -1] as const)
        expect(bildBeiZeit(r, zeitImVideo(r, h.k, n), n)).toBe(h.k);
  });
});
