import Phaser from "phaser";
import { ansichtWaehlen, begruessungBeimStart } from "./ansicht";
import { begruessungHtml } from "./begruessung";
import { PROFIL } from "./profil";
import { projekte, vorzeigeprojekte } from "./projekte";
import { HausSzene } from "./szenen/HausSzene";
import { InselSzene } from "./szenen/InselSzene";
import { textlisteHtml } from "./textliste";

const grobZeiger = matchMedia("(pointer: coarse)").matches;
const app = document.querySelector<HTMLElement>("#app")!;
const textliste = document.querySelector<HTMLElement>("#textliste")!;
const inselLeiste = document.querySelector<HTMLElement>("#insel-leiste")!;
const begruessung = document.querySelector<HTMLElement>("#begruessung")!;
let spiel: Phaser.Game | null = null;

textliste.innerHTML =
  (grobZeiger ? "" : '<p><a href="#" id="zur-insel">Zur Insel</a></p>') +
  textlisteHtml(projekte, PROFIL);

function spielStarten(): void {
  spiel ??= new Phaser.Game({
    type: Phaser.AUTO,
    parent: "app",
    backgroundColor: "#71ddee",
    pixelArt: true,
    scale: { mode: Phaser.Scale.RESIZE },
    physics: { default: "arcade" },
    scene: [InselSzene, HausSzene],
  });
}

function anzeigen(): void {
  const liste = ansichtWaehlen(grobZeiger, location.hash) === "liste";
  // Auch wenn die Liste über Tab, „Zurück“ oder eine Adresse kommt: Das Schild darf nicht über ihr hängen bleiben.
  if (liste) begruessungSchliessen();
  textliste.hidden = !liste;
  app.hidden = liste;
  inselLeiste.hidden = liste;
  // Die Insel ruht, solange die Textliste offen ist: Tasten sollen dort blättern, nicht die Figur bewegen.
  // Pausiert wird die gerade laufende Szene (Insel oder Haus), fortgesetzt genau die pausierte.
  const szenen = ["insel", "haus"];
  if (liste) {
    for (const s of szenen) if (spiel?.scene.isActive(s)) spiel.scene.pause(s);
  } else {
    for (const s of szenen) if (spiel?.scene.isPaused(s)) spiel.scene.resume(s);
    // Während #app ausgeblendet war, hat Phaser die Größe 0 × 0 gemessen. `refresh()` allein nimmt die zuletzt
    // gemessene Größe, deshalb erst mit `getParentBounds()` neu messen.
    spiel?.scale.getParentBounds();
    spiel?.scale.refresh();
  }
  if (!liste) spielStarten();
  // Der Browser springt beim Laden selbst zum Anker, solange die Liste noch leer ist, und setzt danach die
  // Position zurück. Deshalb einen Takt später selbst hinspringen.
  else
    setTimeout(
      () => document.getElementById(location.hash.slice(1))?.scrollIntoView(),
      0,
    );
}

begruessung.innerHTML = begruessungHtml(PROFIL, vorzeigeprojekte(projekte));

/** Schaltet die Tasten der Spielwelt an oder aus. Phaser setzt den Wert beim Start selbst, deshalb erst danach. */
function inselTastatur(an: boolean): void {
  const setzen = () => {
    if (spiel?.input.keyboard) spiel.input.keyboard.enabled = an;
  };
  if (spiel?.isBooted) setzen();
  else spiel?.events.once(Phaser.Core.Events.READY, setzen);
}

function begruessungOeffnen(): void {
  begruessung.hidden = false;
  inselTastatur(false);
  begruessung.querySelector<HTMLElement>("#begruessung-insel")!.focus();
}

/** Schließt die Begrüßung und gibt den Fokus ab, damit die Leertaste danach auf der Insel wirkt. */
function begruessungSchliessen(): void {
  if (begruessung.hidden) return;
  begruessung.hidden = true;
  (document.activeElement as HTMLElement | null)?.blur();
  // Erst nach diesem Tastendruck einschalten, sonst sieht Phaser das Esc auch und verlässt z. B. das Haus.
  setTimeout(() => inselTastatur(true));
}

begruessung
  .querySelector("#begruessung-zu")!
  .addEventListener("click", begruessungSchliessen);
begruessung
  .querySelector("#begruessung-insel")!
  .addEventListener("click", begruessungSchliessen);
// Links zur Liste und zu den Fallstudien: erst schließen, dann wechselt der Anker die Ansicht.
for (const a of begruessung.querySelectorAll("a"))
  a.addEventListener("click", begruessungSchliessen);
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !begruessung.hidden) begruessungSchliessen();
});
document
  .querySelector<HTMLElement>("#ueber-mich")!
  .addEventListener("click", begruessungOeffnen);

// Nach dem Klick den Fokus abgeben, sonst löst die Leertaste auf der Insel den Knopf noch einmal aus.
document
  .querySelector<HTMLElement>("#zur-liste")!
  .addEventListener("click", (e) => (e.currentTarget as HTMLElement).blur());
addEventListener("hashchange", anzeigen);
anzeigen();
if (begruessungBeimStart(grobZeiger, location.hash)) begruessungOeffnen();
