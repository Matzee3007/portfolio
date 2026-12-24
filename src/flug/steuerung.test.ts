import { describe, expect, it } from "vitest";
import { FLUG } from "./daten";
import { type Befehl, Steuerung } from "./steuerung";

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
    const b = s.angehalten(H[1].k);
    expect(b).not.toContainEqual({ art: "tafel", halt: 2 });
    expect(b).toContainEqual(
      expect.objectContaining({ art: "fahren", richtung: 1, ab: H[1].k }),
    );
    fahre(s, H[1].k, H[2].k - 1);
    expect(s.angehalten(H[2].k)).toContainEqual({ art: "tafel", halt: 2 });
    expect(s.hier).toBe(2);
  });
});
