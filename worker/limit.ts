/* Wie viele Fragen Mat-Bot am Tag beantwortet. Das Kontingent bei Cloudflare gilt fürs ganze Konto (ADR 0014). */

export const JE_BESUCHER = 15;
export const JE_TAG = 300;

/** Zählerstand eines Tages. `besucher` hat als Schlüssel nur Prüfsummen, keine IP-Adressen. */
export type Stand = {
  tag: string;
  gesamt: number;
  besucher: Record<string, number>;
};

/** Ein Anschluss mit IPv6 hat meist ein ganzes Netz voller Adressen. Gleich ist dabei nur die vordere Hälfte, sonst ließe
    sich das Limit mit jeder neuen Adresse umgehen. */
export function anschluss(ip: string): string {
  if (!ip.includes(":")) return ip;
  const [vorn, hinten] = ip
    .split("::")
    .map((teil) => (teil ? teil.split(":") : []));
  const luecke = Array(8 - vorn.length - (hinten?.length ?? 0)).fill("0");
  return [...vorn, ...(hinten ? [...luecke, ...hinten] : [])]
    .slice(0, 4)
    .map((block) => parseInt(block, 16).toString(16))
    .join(":");
}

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
