import Phaser from "phaser";
import { ansichtWaehlen } from "./ansicht";
import { projekte } from "./projekte";
import { HausSzene } from "./szenen/HausSzene";
import { InselSzene } from "./szenen/InselSzene";
import { textlisteHtml } from "./textliste";

const grobZeiger = matchMedia("(pointer: coarse)").matches;
const app = document.querySelector<HTMLElement>("#app")!;
const textliste = document.querySelector<HTMLElement>("#textliste")!;
const inselLeiste = document.querySelector<HTMLElement>("#insel-leiste")!;
const schilder = document.querySelector<HTMLElement>("#schilder")!;
let spiel: Phaser.Game | null = null;

textliste.innerHTML =
  (grobZeiger ? "" : '<p><a href="#" id="zur-insel">Zur Insel</a></p>') +
  textlisteHtml(projekte);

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
  textliste.hidden = !liste;
  app.hidden = liste;
  inselLeiste.hidden = liste;
  schilder.hidden = liste;
  // Die Insel ruht, solange die Textliste offen ist: Tasten sollen dort blättern, nicht die Figur bewegen.
  if (liste) spiel?.scene.pause("insel");
  else {
    spiel?.scene.resume("insel");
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

// Nach dem Klick den Fokus abgeben, sonst löst die Leertaste auf der Insel den Knopf noch einmal aus.
document
  .querySelector<HTMLElement>("#zur-liste")!
  .addEventListener("click", (e) => (e.currentTarget as HTMLElement).blur());
addEventListener("hashchange", anzeigen);
anzeigen();
