import type { Antwort, Grund } from "../src/matbot/vertrag";
import {
  gruss,
  liesAnfrage,
  type Nachricht,
  nachrichten,
  pruefeAntwort,
  suchtext,
  type Treffer,
} from "./antwort";

/** Alles, was Cloudflare beiträgt. Die Tests setzen hier Ersatz ein. */
export type Dienste = {
  zaehle(ip: string): Promise<"besucher" | "tag" | null>;
  suche(text: string): Promise<Treffer[]>;
  frageModell(n: Nachricht[]): Promise<string>;
};

const FRIST = 15_000;

const sende = (inhalt: Antwort | { grund: Grund }, status = 200) =>
  Response.json(inhalt, { status, headers: { "cache-control": "no-store" } });

function mitFrist<T>(arbeit: Promise<T>): Promise<T> {
  let uhr: ReturnType<typeof setTimeout>;
  const frist = new Promise<never>((_, ab) => {
    uhr = setTimeout(() => ab(new Error("Zeit abgelaufen")), FRIST);
  });
  return Promise.race([arbeit, frist]).finally(() => clearTimeout(uhr));
}

/** Beantwortet eine Frage: erst prüfen, dann zählen, dann suchen und das Modell fragen. */
export async function beantworte(
  request: Request,
  dienste: Dienste,
): Promise<Response> {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  // Browser setzen diesen Kopf selbst, eine fremde Seite kann ihn nicht fälschen
  const von = request.headers.get("sec-fetch-site");
  if (von && von !== "same-origin") return new Response(null, { status: 403 });

  const anfrage = liesAnfrage(await request.json().catch(() => null));
  if (!anfrage) return sende({ grund: "eingabe" }, 400);
  const zurueck = gruss(anfrage.frage);
  if (zurueck) return sende(zurueck);

  try {
    const ip = request.headers.get("cf-connecting-ip") ?? "";
    const grund = await dienste.zaehle(ip);
    if (grund) return sende({ grund }, 429);
    const antwort = await mitFrist(
      (async () => {
        const treffer = await dienste.suche(suchtext(anfrage));
        const roh = await dienste.frageModell(nachrichten(anfrage, treffer));
        return pruefeAntwort(roh, treffer);
      })(),
    );
    return sende(antwort);
  } catch (fehler) {
    // Fehler 4006: Das kostenlose Kontingent des Tages ist aufgebraucht
    if (/\b4006\b/.test(String(fehler))) return sende({ grund: "tag" }, 429);
    // Die Meldung selbst bleibt draußen, sie könnte Teile der Frage enthalten
    console.error("Mat-Bot: Störung bei Zähler, Suche oder Modell");
    return sende({ grund: "stoerung" }, 503);
  }
}
