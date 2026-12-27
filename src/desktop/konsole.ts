import { type Aktion, fuehreAus } from "./terminal";

/** Verbindet das Terminal-Fenster mit den Befehlen aus terminal.ts. `oeffne` startet eine App. */
export function konsoleStarten(
  konsole: HTMLElement,
  oeffne: (ziel: Extract<Aktion, { art: "oeffne" }>) => void,
): void {
  const formular = konsole.querySelector("form")!;
  const eingabe = konsole.querySelector("input")!;
  const fruehere: string[] = [];
  let stelle = 0;

  // textContent statt innerHTML: Eingaben bleiben Text
  const zeige = (text: string, klasse = "") => {
    const zeile = document.createElement("pre");
    zeile.className = klasse;
    zeile.textContent = text;
    formular.before(zeile);
  };

  formular.addEventListener("submit", (e) => {
    e.preventDefault();
    const zeile = eingabe.value.trim();
    eingabe.value = "";
    if (!zeile) return;
    fruehere.push(zeile);
    stelle = fruehere.length;
    zeige(zeile, "ein");
    const { text, aktion } = fuehreAus(zeile);
    if (text) zeige(text);
    if (aktion?.art === "leere")
      for (const pre of konsole.querySelectorAll("pre")) pre.remove();
    konsole.scrollTop = konsole.scrollHeight;
    if (aktion?.art === "oeffne") oeffne(aktion);
  });

  eingabe.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    stelle += e.key === "ArrowUp" ? -1 : 1;
    stelle = Math.max(0, Math.min(fruehere.length, stelle));
    eingabe.value = fruehere[stelle] ?? "";
  });

  // Ein Klick irgendwo ins Terminal führt zur Eingabe, außer beim Markieren von Text
  konsole.addEventListener("click", () => {
    if (!getSelection()?.toString()) eingabe.focus();
  });
}
