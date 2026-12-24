import type { Projekt } from "../projekte";
import roh from "./flug.json";

/** Ein Halt des Flugs: Tor, Projekthaus, Kontakt-Platz oder Totale. */
export type HaltId = Projekt["id"] | "intro" | "kontakt" | "totale";

/** `k` ist das Videobild des Halts im Vorwärts-Video, gezählt ab 0. */
export type Halt = { id: HaltId; k: number };

/**
 * Eine Fläche für Text über dem Video (Fun-Fact-Banner, Kontakt-Leinwand, ADR 0009). `e[j]` sind die vier Ecken
 * lu, ru, ro, lo (je x, y im Bild 1600 × 900) für Videobild `k0 + j`, `0`, wo die Fläche nicht im Bild ist.
 * `halt` ist das Videobild des zugehörigen Halts, `w` das Fenster in Bildern davor und danach.
 */
export type Flaeche = {
  k0: number;
  halt: number;
  w: number;
  e: (number[] | 0)[];
};

/** Daten des Flugs B6, erzeugt von `werkzeuge/abspieler/export_flug.py`. */
export type Flug = {
  /** Anzahl der Videobilder. */
  n: number;
  /** Videobilder je gerendertem Quellbild. */
  vm: number;
  halte: Halt[];
  /** Waagerechte Lage des Hauses im Bild (0 bis 1) je Quellbild, für den Ausschnitt auf schmalen Schirmen. */
  fokus: number[];
  flaechen: Record<string, Flaeche>;
};

export const FLUG = roh as Flug;
