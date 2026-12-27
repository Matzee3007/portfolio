import type { AppId } from "./apps";

/* Am Handy liegt jede geöffnete App als Eintrag im Verlauf des Browsers. So schließt die Zurück-Geste die oberste App
   und verlässt nicht die Seite. Jeder Eintrag merkt sich den ganzen Stapel, die oberste App steht zuletzt. */

/** Der Stapel, nachdem `id` geöffnet wurde. */
export function legeAuf(stapel: readonly AppId[], id: AppId): AppId[] {
  return [...stapel.filter((s) => s !== id), id];
}

/** Was zu tun ist, damit nach Zurück oder Vorwärts die oberste App von `ziel` zu sehen ist. */
export function gleicheAb(
  offen: readonly AppId[],
  ziel: readonly AppId[],
): { schliessen: AppId[]; oeffnen: AppId | null } {
  const oben = ziel.at(-1) ?? null;
  return {
    schliessen: offen.filter((id) => !ziel.includes(id)),
    oeffnen: oben && !offen.includes(oben) ? oben : null,
  };
}
