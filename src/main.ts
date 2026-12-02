import Phaser from "phaser";
import { ansichtWaehlen } from "./ansicht";
import { projekte } from "./projekte";
import { InselSzene } from "./szenen/InselSzene";
import { textlisteHtml } from "./textliste";

const grobZeiger = matchMedia("(pointer: coarse)").matches;
const app = document.querySelector<HTMLElement>("#app")!;
const textliste = document.querySelector<HTMLElement>("#textliste")!;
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
    scene: [InselSzene],
  });
}

function anzeigen(): void {
  const liste = ansichtWaehlen(grobZeiger, location.hash) === "liste";
  textliste.hidden = !liste;
  app.hidden = liste;
  if (!liste) spielStarten();
  // Der Browser springt beim Laden selbst zum Anker, solange die Liste noch leer ist, und setzt danach die
  // Position zurück. Deshalb einen Takt später selbst hinspringen.
  else
    setTimeout(
      () => document.getElementById(location.hash.slice(1))?.scrollIntoView(),
      0,
    );
}

addEventListener("hashchange", anzeigen);
anzeigen();
