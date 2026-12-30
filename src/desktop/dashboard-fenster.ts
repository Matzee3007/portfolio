import {
  ANFANG,
  brauchtNeuesBild,
  dashboardHtml,
  klick,
  naechsteMinute,
} from "./dashboard";

const MINUTE_MS = 3000;

/** Startet die Demo des Tages-Dashboards in ihrem Fenster: Klicks, laufende Partie, Fokus. */
export function dashboardStarten(fenster: HTMLElement): void {
  const el = fenster.querySelector<HTMLElement>(".tagdemo")!;
  let stand = ANFANG;

  /** Mehrere Knöpfe können dasselbe Ziel haben, deshalb zählt auch, der wievielte es ist. */
  const gleiche = (demo: string) => [
    ...el.querySelectorAll<HTMLElement>(`[data-demo="${demo}"]`),
  ];
  function zeichne(): void {
    const alt = document.activeElement as HTMLElement | null;
    const demo = el.contains(alt) ? alt!.dataset.demo : undefined;
    const nr = demo ? gleiche(demo).indexOf(alt!) : 0;
    const hatteFokus = el.contains(alt);
    el.innerHTML = dashboardHtml(stand);
    if (!hatteFokus) return;
    const wieder = (demo ? gleiche(demo) : [])[nr];
    if (wieder?.checkVisibility()) wieder.focus({ preventScroll: true });
    else
      el.querySelector<HTMLElement>(".inhalt2")!.focus({ preventScroll: true });
  }

  el.addEventListener("click", (e) => {
    const demo = (e.target as Element).closest<HTMLElement>("[data-demo]")
      ?.dataset.demo;
    if (!demo) return;
    stand = klick(stand, demo);
    zeichne();
    // Eine andere Ansicht beginnt oben, beim Aufklappen bleibt die Stelle
    if (!demo.startsWith("falte:")) el.scrollTop = 0;
  });

  // Die Partie läuft auch minimiert weiter. Nur die Minute wird getauscht: So geht dazwischen kein Klick verloren.
  const takt = setInterval(() => {
    const naechster = naechsteMinute(stand);
    if (!el.isConnected || naechster === stand) return clearInterval(takt);
    stand = naechster;
    if (brauchtNeuesBild(stand.minute)) return zeichne();
    for (const m of el.querySelectorAll("[data-minute]"))
      m.textContent = `${stand.minute}'`;
  }, MINUTE_MS);
  zeichne();
}
