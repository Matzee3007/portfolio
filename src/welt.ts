import { maskiert } from "./html";
import type { Projekt } from "./projekte";

/** Die Inseln der Welt. `start` ist die Startinsel ohne Häuser. */
export type InselId = "start" | "spieleabend" | "sport" | "ki-news";

/** Eine Insel mit Häusern. */
export type ThemenInsel = Exclude<InselId, "start">;

export const INSELN: readonly { id: InselId; name: string }[] = [
  { id: "start", name: "Startinsel" },
  { id: "spieleabend", name: "Spieleabend" },
  { id: "sport", name: "Sport" },
  { id: "ki-news", name: "KI & News" },
];

export function inselName(id: InselId): string {
  return INSELN.find((i) => i.id === id)!.name;
}

/** Projekte, deren Haus auf dieser Insel steht, in der Reihenfolge von `alle`. */
export function projekteAuf(
  insel: InselId,
  alle: readonly Projekt[],
): Projekt[] {
  return alle.filter((p) => p.viertel === insel);
}

/** Marke hinter dem Namen eines Projekts, das noch in Arbeit ist, sonst leer. */
export function marke(p: Projekt): string {
  return p.inArbeit ? ' <span class="marke">in Arbeit</span>' : "";
}

/** HTML eines Wegweisers: Pfeil und Inselname, darunter die Projekte der Insel (nicht bei der Startinsel), ohne Marke „in Arbeit“. */
export function wegweiserHtml(
  ziel: InselId,
  pfeil: string,
  alle: readonly Projekt[],
): string {
  const kopf = `<strong>${maskiert(pfeil)} ${maskiert(inselName(ziel))}</strong>`;
  const liste = projekteAuf(ziel, alle)
    .map((p) => `<li>${maskiert(p.name)}</li>`)
    .join("");
  return liste ? `${kopf}<ul>${liste}</ul>` : kopf;
}

/** Ein Punkt der Objektebene `orte` einer Karte. */
export type Kartenort = { name: string; x: number; y: number; von?: InselId };

/** Wo die Spielfigur auf einer Insel erscheint: am Start oder am Ende der Straße, über die sie kommt. */
export function ankunft(
  orte: readonly Kartenort[],
  von: InselId | null,
): { x: number; y: number } {
  const ort =
    von === null
      ? orte.find((o) => o.name === "start")
      : orte.find((o) => o.name === "ankunft" && o.von === von);
  if (!ort) throw new Error(`Kein Ankunftspunkt für ${von ?? "start"}`);
  return { x: ort.x, y: ort.y };
}
