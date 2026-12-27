import { maskiert } from "../html";
import { KONTAKT } from "../kontakt";
import { ruhig } from "./bewegung";
import {
  type Eintrag,
  eintraege,
  type Lagebild,
  menueHtml,
  type MenueName,
} from "./menues";
import { LOGO } from "./symbole";

const NAMEN: readonly [MenueName, string][] = [
  ["app", "Desktop"],
  ["ablage", "Ablage"],
  ["ansicht", "Ansicht"],
  ["hilfe", "Hilfe"],
];

export type Menues = {
  /** Öffnet das Menü für den Rechtsklick an der Stelle der Maus. */
  kontext(name: "symbol" | "desktop", x: number, y: number): void;
  schliesse(): void;
};

/**
 * Füllt die Menüleiste und bedient ihre Menüs mit Maus und Tastatur. `tue` führt einen Eintrag aus und bekommt den Knopf,
 * über den das Menü aufging (beim Rechtsklick `null`).
 */
export function menuesStarten(
  wurzel: HTMLElement,
  lagebild: () => Lagebild,
  tue: (e: Eintrag, knopf: HTMLElement | null) => void,
): Menues {
  const leiste = wurzel.querySelector<HTMLElement>(".menuezeile")!;
  const menue = wurzel.querySelector<HTMLElement>(".menue")!;
  const knopfHtml = (name: MenueName, inhalt: string, rest: string) =>
    `<button type="button" data-menue="${name}" aria-haspopup="menu" aria-expanded="false" ${rest}>${inhalt}</button>`;
  leiste.querySelector(".links")!.innerHTML =
    knopfHtml("sys", LOGO, 'class="sys" aria-label="MD, Systemmenü"') +
    NAMEN.map(([name, text]) =>
      knopfHtml(name, text, name === "app" ? 'class="appname"' : ""),
    ).join("");
  leiste.querySelector(".rechts")!.innerHTML =
    `<a href="mailto:${maskiert(KONTAKT.email)}">E-Mail</a><a href="${maskiert(KONTAKT.github)}" target="_blank" rel="noopener">GitHub</a>`;

  const knoepfe = [...leiste.querySelectorAll<HTMLElement>("[data-menue]")];
  let knopf: HTMLElement | null = null;
  let liste: Eintrag[] = [];
  const punkte = () => [
    ...menue.querySelectorAll<HTMLElement>("button:not(:disabled), a"),
  ];

  function schliesse(): void {
    menue.hidden = true;
    knopf?.setAttribute("aria-expanded", "false");
    knopf = null;
  }

  function fuelle(name: MenueName, titel: string): void {
    liste = eintraege(name, lagebild());
    menue.innerHTML = menueHtml(liste);
    menue.setAttribute("aria-label", titel);
    menue.hidden = false;
  }

  function oeffne(b: HTMLElement, fokus: boolean): void {
    schliesse();
    knopf = b;
    b.setAttribute("aria-expanded", "true");
    fuelle(
      b.dataset.menue as MenueName,
      b.getAttribute("aria-label") ?? b.textContent,
    );
    menue.style.left = `${Math.max(6, b.getBoundingClientRect().left)}px`;
    menue.style.top = "32px";
    if (!ruhig())
      menue.animate(
        { opacity: [0, 1], translate: ["0 -5px", "0 0"] },
        { duration: 160, easing: "ease-out" },
      );
    if (fokus) punkte()[0].focus();
  }

  leiste.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement>("[data-menue]");
    if (!b) return;
    if (knopf === b) schliesse();
    // detail 0: mit der Tastatur ausgelöst, dann beginnt der Fokus im Menü
    else oeffne(b, e.detail === 0);
  });
  // Ist ein Menü offen, genügt es, über den Nachbarn zu fahren
  leiste.addEventListener("pointerover", (e) => {
    // Beim Tippen käme gleich danach der Klick und schlösse es wieder
    if (e.pointerType !== "mouse") return;
    const b = (e.target as Element).closest<HTMLElement>("[data-menue]");
    if (b && knopf && knopf !== b) oeffne(b, false);
  });
  menue.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement>("button, a");
    if (!b) return;
    const von = knopf;
    schliesse();
    if (b.dataset.nr) tue(liste[Number(b.dataset.nr)], von);
  });
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!(e.target as Element).closest(".menue, .menuezeile")) schliesse();
    },
    { capture: true },
  );
  addEventListener("blur", schliesse);

  // Bei offenem Menü gehören diese Tasten dem Menü, nicht den Fenstern: vor allen anderen auf dem Weg nach unten
  wurzel.addEventListener(
    "keydown",
    (e) => {
      if (menue.hidden) return;
      const alle = punkte();
      const i = alle.indexOf(document.activeElement as HTMLElement);
      if (e.key === "Escape") {
        const von = knopf;
        schliesse();
        von?.focus();
      } else if (e.key === "Tab") return schliesse();
      else if (e.key === "ArrowDown") alle[(i + 1) % alle.length].focus();
      else if (e.key === "ArrowUp") alle.at(i < 0 ? -1 : i - 1)!.focus();
      else if (knopf && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        const schritt = e.key === "ArrowRight" ? 1 : knoepfe.length - 1;
        const n = (knoepfe.indexOf(knopf) + schritt) % knoepfe.length;
        oeffne(knoepfe[n], true);
      } else return;
      e.preventDefault();
      e.stopPropagation();
    },
    { capture: true },
  );

  return {
    kontext(name, x, y) {
      schliesse();
      fuelle(name, name === "symbol" ? "Symbol" : "Desktop");
      menue.style.left = `${Math.min(x, innerWidth - menue.offsetWidth - 8)}px`;
      menue.style.top = `${Math.min(y, innerHeight - menue.offsetHeight - 8)}px`;
      punkte()[0].focus({ preventScroll: true });
    },
    schliesse,
  };
}
