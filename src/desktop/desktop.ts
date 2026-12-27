import { merker } from "./anmeldung";

const anmeldung = merker(() => sessionStorage);

function finde<T extends Element>(wurzel: ParentNode, auswahl: string): T {
  const el = wurzel.querySelector<T>(auswahl);
  if (!el) throw new Error(`index.html: ${auswahl} fehlt`);
  return el;
}

/** Zeigt Uhrzeit und Datum auf der Anmeldung und in der Menüleiste und hält sie aktuell. */
function uhrStarten(wurzel: HTMLElement): void {
  const gross = finde(wurzel, ".sperr-zeit time");
  const datum = finde(wurzel, ".sperr-zeit span");
  const klein = finde(wurzel, ".uhr");
  const stelle = () => {
    const jetzt = new Date();
    const zeit = jetzt.toLocaleTimeString("de-DE", {
      hour: "2-digit",
      minute: "2-digit",
    });
    gross.textContent = zeit;
    datum.textContent = jetzt.toLocaleDateString("de-DE", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    const tag = document.createElement("span");
    tag.textContent = jetzt.toLocaleDateString("de-DE", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
    klein.replaceChildren(tag, zeit);
  };
  stelle();
  setInterval(stelle, 1000);
}

/** Startet den Desktop: erst die Anmeldung, danach (oder nach dem Neuladen im selben Tab) der Desktop selbst. */
export function desktopStarten(wurzel: HTMLElement): void {
  const sperre = finde<HTMLElement>(wurzel, ".sperre");
  const flaeche = finde<HTMLElement>(wurzel, ".flaeche");
  const menuezeile = finde<HTMLElement>(wurzel, ".menuezeile");
  const gesperrt = () => wurzel.classList.contains("gesperrt");

  const freigeben = () => {
    wurzel.classList.remove("gesperrt");
    sperre.hidden = true;
    flaeche.inert = false;
    menuezeile.inert = false;
  };
  const anmelden = () => {
    if (!gesperrt()) return;
    anmeldung.setze(true);
    freigeben();
    flaeche.focus({ preventScroll: true });
  };

  uhrStarten(wurzel);
  if (!gesperrt()) freigeben();
  sperre.addEventListener("click", anmelden);
  document.addEventListener("keydown", (e) => {
    if (!gesperrt() || e.repeat || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    anmelden();
  });
}
