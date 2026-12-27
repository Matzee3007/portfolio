import { app, type AppId } from "./apps";

export type Mass = { w: number; h: number };
export type Lage = Mass & { x: number; y: number };
export type Kante = "n" | "o" | "s" | "w" | "no" | "nw" | "so" | "sw";
/** `vorher` ist gesetzt, solange das Fenster maximiert ist: die Lage, zu der es zurückkehrt. */
export type Fenster = {
  id: AppId;
  lage: Lage;
  vorher: Lage | null;
  minimiert: boolean;
};
/** Das letzte Fenster liegt vorn. `versatz` zählt, um wie viele Stufen das nächste Fenster versetzt aufgeht. */
export type Zustand = {
  fenster: readonly Fenster[];
  aktiv: AppId | null;
  versatz: number;
};

export const LEER: Zustand = { fenster: [], aktiv: null, versatz: 0 };

/** Höhe, die unten für die App-Leiste frei bleibt. */
const LEISTE_H = 76;
/** Höhe der Menüleiste über der Fläche. */
const MENUE_H = 28;
const MIN: Mass = { w: 340, h: 220 };
/** So viel vom Fenster bleibt am Rand mindestens zu sehen. Links mehr: Am rechten Ende der Titelleiste sitzen die
    Knöpfe, daran lässt sich nichts ziehen. */
const RAND = { links: 200, rechts: 120, unten: 30 };

/** Begrenzt `wert`. Ist kein Platz (`bis` < `von`), gilt `von`. */
const grenze = (wert: number, von: number, bis: number) =>
  Math.max(von, Math.min(wert, bis));

const voll = (flaeche: Mass): Lage => ({
  x: 6,
  y: 6,
  w: flaeche.w - 12,
  h: flaeche.h - LEISTE_H - 8,
});

const aendere = (
  z: Zustand,
  id: AppId,
  neu: (f: Fenster) => Partial<Fenster>,
): Zustand => ({
  ...z,
  fenster: z.fenster.map((f) => (f.id === id ? { ...f, ...neu(f) } : f)),
});

const oberstes = (fenster: readonly Fenster[]): AppId | null =>
  fenster.findLast((f) => !f.minimiert)?.id ?? null;

function startLage(id: AppId, versatz: number, flaeche: Mass): Lage {
  const hoehe = flaeche.h - LEISTE_H;
  const w = Math.min(app(id).w, flaeche.w - 20);
  const h = Math.min(app(id).h, hoehe - 12);
  if (id === "willkommen") {
    // Mitte des ganzen Bildschirms, nicht nur der Fläche unter der Menüleiste
    const mitte = (flaeche.h + MENUE_H - h) / 2 - MENUE_H;
    return { w, h, x: (flaeche.w - w) / 2, y: grenze(mitte, 6, hoehe - h - 4) };
  }
  const stufe = versatz % 6;
  return {
    w,
    h,
    x: grenze(56 + stufe * 36, 8, flaeche.w - w - 14),
    y: grenze(16 + stufe * 30, 6, hoehe - h - 4),
  };
}

/** Öffnet eine App oder holt ihr Fenster zurück. „Willkommen“ verschwindet, sobald etwas anderes aufgeht. */
export function oeffne(z: Zustand, id: AppId, flaeche: Mass): Zustand {
  const basis = id === "willkommen" ? z : schliesse(z, "willkommen");
  if (basis.fenster.some((f) => f.id === id))
    return nachVorn(
      aendere(basis, id, () => ({ minimiert: false })),
      id,
    );
  const lage = startLage(id, basis.versatz, flaeche);
  return {
    fenster: [...basis.fenster, { id, lage, vorher: null, minimiert: false }],
    aktiv: id,
    versatz: basis.versatz + (id === "willkommen" ? 0 : 1),
  };
}

export function schliesse(z: Zustand, id: AppId): Zustand {
  if (!z.fenster.some((f) => f.id === id)) return z;
  const fenster = z.fenster.filter((f) => f.id !== id);
  return fenster.length ? { ...z, fenster, aktiv: oberstes(fenster) } : LEER;
}

export function minimiere(z: Zustand, id: AppId): Zustand {
  const neu = aendere(z, id, () => ({ minimiert: true }));
  return { ...neu, aktiv: oberstes(neu.fenster) };
}

/** Legt ein Fenster nach vorn. Mit `null` ist keines aktiv, z. B. nach einem Klick auf den Desktop. */
export function nachVorn(z: Zustand, id: AppId | null): Zustand {
  const f = z.fenster.find((x) => x.id === id);
  if (!f) return { ...z, aktiv: null };
  return { ...z, fenster: [...z.fenster.filter((x) => x !== f), f], aktiv: id };
}

/** Maximiert ein Fenster oder stellt seine alte Lage wieder her. */
export function maximiere(z: Zustand, id: AppId, flaeche: Mass): Zustand {
  return aendere(z, id, (f) =>
    f.vorher
      ? { lage: f.vorher, vorher: null }
      : { lage: voll(flaeche), vorher: f.lage },
  );
}

/** Verschiebt ein Fenster. Ein Stück der Titelleiste bleibt immer erreichbar. */
export function verschiebe(
  z: Zustand,
  id: AppId,
  x: number,
  y: number,
  flaeche: Mass,
): Zustand {
  return aendere(z, id, ({ lage }) => ({
    lage: {
      ...lage,
      x: grenze(x, RAND.links - lage.w, flaeche.w - RAND.rechts),
      y: grenze(y, 0, flaeche.h - LEISTE_H - RAND.unten),
    },
  }));
}

/** Zieht an einer Kante oder Ecke. `start` ist die Lage zu Beginn des Ziehens, `dx`/`dy` der Weg der Maus seitdem.
    Ein Stück der Titelleiste bleibt wie beim Verschieben erreichbar. */
export function aendereGroesse(
  z: Zustand,
  id: AppId,
  kante: Kante,
  start: Lage,
  dx: number,
  dy: number,
  flaeche: Mass,
): Zustand {
  const lage = { ...start };
  const rechts = start.x + start.w;
  const unten = start.y + start.h;
  if (kante.includes("o"))
    lage.w = Math.max(MIN.w, RAND.links - start.x, start.w + dx);
  if (kante.includes("s")) lage.h = Math.max(MIN.h, start.h + dy);
  if (kante.includes("w")) {
    lage.w = Math.max(MIN.w, rechts - (flaeche.w - RAND.rechts), start.w - dx);
    lage.x = rechts - lage.w;
  }
  if (kante.includes("n")) {
    const tiefstes = flaeche.h - LEISTE_H - RAND.unten;
    lage.h = grenze(start.h - dy, Math.max(MIN.h, unten - tiefstes), unten);
    lage.y = unten - lage.h;
  }
  return aendere(z, id, () => ({ lage }));
}

/** Holt nach einer Größenänderung des Browsers alle Fenster ganz ins Bild. */
export function passeEin(z: Zustand, flaeche: Mass): Zustand {
  const hoehe = flaeche.h - LEISTE_H;
  const hinein = (l: Lage): Lage => {
    const w = Math.min(l.w, flaeche.w - 16);
    const h = Math.min(l.h, hoehe - 12);
    return {
      w,
      h,
      x: grenze(l.x, 0, flaeche.w - w - 8),
      y: grenze(l.y, 0, hoehe - h - 4),
    };
  };
  return {
    ...z,
    fenster: z.fenster.map((f) =>
      f.vorher
        ? { ...f, lage: voll(flaeche), vorher: hinein(f.vorher) }
        : { ...f, lage: hinein(f.lage) },
    ),
  };
}
