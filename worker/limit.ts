/* Wie viele Fragen Mat-Bot am Tag beantwortet. Das Kontingent bei Cloudflare gilt fürs ganze Konto (ADR 0014). */

export const JE_BESUCHER = 15;
export const JE_TAG = 300;

/** Zählerstand eines Tages. `besucher` hat als Schlüssel nur Prüfsummen, keine IP-Adressen. */
export type Stand = {
  tag: string;
  gesamt: number;
  besucher: Record<string, number>;
};

/** Zählt eine Frage, wenn sie noch erlaubt ist, sonst nennt `grund` das erreichte Limit. */
export function zaehle(
  stand: Stand,
  besucher: string,
  tag: string,
): { stand: Stand; grund: "besucher" | "tag" | null } {
  const heute = stand.tag === tag ? stand : { tag, gesamt: 0, besucher: {} };
  const bisher = heute.besucher[besucher] ?? 0;
  if (bisher >= JE_BESUCHER) return { stand: heute, grund: "besucher" };
  if (heute.gesamt >= JE_TAG) return { stand: heute, grund: "tag" };
  return {
    grund: null,
    stand: {
      tag,
      gesamt: heute.gesamt + 1,
      besucher: { ...heute.besucher, [besucher]: bisher + 1 },
    },
  };
}
