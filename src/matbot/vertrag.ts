import type { AppId } from "../desktop/apps";

/* Was Seite und Worker austauschen. Beide lesen es von hier. */

/** Woher eine Aussage stammt: eine App auf dem Desktop oder eine Datei auf GitHub. */
export type Quelle =
  | { art: "app"; titel: string; app: AppId; reiter?: "lernweg" }
  | { art: "link"; titel: string; url: string };

/** `vorher` ist die vorige Frage, damit „Und warum?“ einen Bezug hat. */
export type Anfrage = { frage: string; vorher?: string };
export type Antwort = { text: string; quellen: Quelle[] };

/** Warum es keine Antwort gibt: kaputte Eingabe, Limit des Besuchers, Limit des Tages, Störung. */
export type Grund = "eingabe" | "besucher" | "tag" | "stoerung";
