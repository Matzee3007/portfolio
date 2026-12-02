import Phaser from "phaser";
import { ansichtWaehlen } from "./ansicht";
import { projekte } from "./projekte";
import { StartSzene } from "./szenen/StartSzene";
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
    backgroundColor: "#3a7d44",
    pixelArt: true,
    scale: { mode: Phaser.Scale.RESIZE },
    scene: [StartSzene],
  });
}

function anzeigen(): void {
  const liste = ansichtWaehlen(grobZeiger, location.hash) === "liste";
  textliste.hidden = !liste;
  app.hidden = liste;
  if (!liste) spielStarten();
}

addEventListener("hashchange", anzeigen);
anzeigen();
