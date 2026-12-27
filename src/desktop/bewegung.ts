/* Bewegungen des Desktops, nur mit transform, translate, scale und opacity. Wer reduzierte Bewegung eingestellt hat,
   sieht keine. */

/** „auf“ kommt aus der Richtung des Auslösers, „zu“ sinkt weg, „ab“ fliegt in die App-Leiste, „hoch“ zurück. */
export type Art = "auf" | "zu" | "ab" | "hoch";

const RAUS = "cubic-bezier(.16, 1, .3, 1)";

export const ruhig = (): boolean =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Wartet, bis die Animation fertig oder abgebrochen ist, und nimmt ihr letztes Bild weg. */
async function warte(a: Animation): Promise<void> {
  await a.finished.catch(() => {});
  a.cancel();
}

/** Bewegt ein Fenster. Eine laufende Bewegung bricht ab. Was danach mit dem Fenster geschieht, entscheidet der Aufrufer. */
export async function fliege(
  el: HTMLElement,
  art: Art,
  quelle: DOMRect | null,
): Promise<void> {
  for (const a of el.getAnimations()) a.cancel();
  if (ruhig()) return;
  const da = { transform: "none", opacity: 1 };
  if (!el.closest(".pc")) {
    const tief = { transform: "translateY(36px) scale(.985)", opacity: 0 };
    const kommt = art === "auf" || art === "hoch";
    return warte(
      el.animate(kommt ? [tief, da] : [da, tief], {
        duration: kommt ? 340 : 210,
        easing: kommt ? RAUS : "cubic-bezier(.4, 0, 1, 1)",
        fill: "forwards",
      }),
    );
  }
  // Weg von der Mitte des Fensters zur Mitte der Quelle. Ohne sichtbare Quelle kommt es von etwas weiter unten
  const q = quelle?.width ? quelle : null;
  const raum = el.offsetParent!.getBoundingClientRect();
  const dx = q
    ? q.left + q.width / 2 - raum.left - el.offsetLeft - el.offsetWidth / 2
    : 0;
  const dy = q
    ? q.top + q.height / 2 - raum.top - el.offsetTop - el.offsetHeight / 2
    : 60;
  const mass = Math.max(0.06, (q?.width ?? 46) / el.offsetWidth);
  const klein = {
    transform: `translate(${dx}px, ${dy}px) scale(${mass})`,
    opacity: 0,
  };
  const nah = {
    transform: `translate(${dx * 0.3}px, ${dy * 0.3}px) scale(.84)`,
    opacity: 0,
  };
  const gesunken = { transform: "translateY(10px) scale(.95)", opacity: 0 };
  const [bilder, duration, easing]: [Keyframe[], number, string] = {
    auf: [[nah, { opacity: 1, offset: 0.4 }, da], 420, RAUS],
    zu: [[da, gesunken], 200, "cubic-bezier(.4, 0, .7, .4)"],
    ab: [
      [da, { opacity: 1, offset: 0.55 }, klein],
      380,
      "cubic-bezier(.5, 0, .2, 1)",
    ],
    hoch: [[klein, { opacity: 1, offset: 0.35 }, da], 440, RAUS],
  }[art] as [Keyframe[], number, string];
  return warte(el.animate(bilder, { duration, easing, fill: "forwards" }));
}

/** Nach der Anmeldung gleiten Uhr und Name weg, Leisten, Symbole und Fenster laufen ein. */
export async function laufeEin(
  wurzel: HTMLElement,
  sperre: HTMLElement,
): Promise<void> {
  const rein = (wahl: string, von: string, delay: number, duration = 640) => {
    for (const el of wurzel.querySelectorAll(wahl))
      el.animate(
        { translate: [von, "0 0"], opacity: [0, 1] },
        { delay, duration, easing: RAUS, fill: "backwards" },
      );
  };
  const weg = (wahl: string, y: number, delay: number, duration: number) =>
    sperre
      .querySelector(wahl)!
      .animate(
        { opacity: [1, 0], translate: ["0 0", `0 ${y}px`] },
        { delay, duration, easing: "cubic-bezier(.4, 0, .6, 1)", fill: "both" },
      );
  weg(".wer", -14, 0, 300);
  weg(".sperr-zeit", -34, 60, 380);
  sperre
    .querySelector(".schleier")!
    .animate(
      { opacity: [1, 0] },
      { duration: 900, easing: "ease-in-out", fill: "forwards" },
    );
  rein(".menuezeile", "0 -100%", 260);
  rein(".dock", "0 90px", 320);
  rein(".kopf-handy", "0 22px", 260);
  rein(".handyleiste", "0 120px", 320);
  wurzel.querySelectorAll("#symbole .symbol").forEach((s, i) => {
    s.animate(
      { translate: ["0 16px", "0 0"], opacity: [0, 1] },
      { delay: 380 + i * 45, duration: 520, easing: RAUS, fill: "backwards" },
    );
  });
  rein(".fenster.vorn", "0 26px", 620, 620);
  const wand = sperre.querySelector(".wand")!.animate(
    { transform: ["scale(1.06)", "scale(1)"] },
    {
      duration: 1100,
      easing: "cubic-bezier(.3, 0, .1, 1)",
      fill: "forwards",
    },
  );
  await wand.finished.catch(() => {});
}

/** Beendet alles, was auf der Anmeldung noch läuft oder stehen geblieben ist. */
export function haltAn(sperre: HTMLElement): void {
  for (const a of sperre.getAnimations({ subtree: true })) a.cancel();
}

export function blendeEin(sperre: HTMLElement): void {
  if (!ruhig())
    sperre.animate({ opacity: [0, 1] }, { duration: 420, easing: "ease-out" });
}
