import Phaser from "phaser";
import { type Seite, buchHtml } from "../buch";
import { ganzzahligerZoom } from "../massstab";
import { type Projekt, projekte } from "../projekte";
import { Spielfigur } from "./spielfigur";

/** Größe des Raums in Pixeln: 12 × 10 Kacheln zu 16 Pixeln. */
export const RAUM_BREITE = 192;
export const RAUM_HOEHE = 160;

/** Kachelsätze des Raums: Name in Tiled → Datei unter public/. */
const KACHELSAETZE: Record<string, string> = {
  TilesetInteriorFloor: "haus/TilesetInteriorFloor.png",
  TilesetWallSimple: "haus/TilesetWallSimple.png",
  TilesetElement: "insel/TilesetElement.png",
  HausGegenstaende: "haus/HausGegenstaende.png",
};

/**
 * Das Hausinnere: ein Raum für alle Häuser, links das Spielfeld, rechts das Buch (`#buch` in index.html).
 * Wird von der Insel mit `scene.switch("haus", { projekt })` geöffnet.
 */
export class HausSzene extends Phaser.Scene {
  private figur!: Spielfigur;
  private projekt: Projekt["id"] = "quiz-poker";

  constructor() {
    super("haus");
  }

  init(daten: { projekt: Projekt["id"] }): void {
    this.projekt = daten.projekt;
  }

  preload(): void {
    this.load.tilemapTiledJSON("raum", "haus/raum.tmj");
    for (const [name, datei] of Object.entries(KACHELSAETZE)) {
      if (!this.textures.exists(name)) this.load.image(name, datei);
    }
  }

  create(): void {
    // Das Buch gehört zum Haus: sichtbar, solange die Szene läuft, versteckt, solange sie schläft.
    const buch = document.querySelector<HTMLElement>("#buch")!;
    buch.hidden = false;
    this.events.on("sleep", () => (buch.hidden = true));
    this.events.on("wake", () => (buch.hidden = false));
    const karte = this.make.tilemap({ key: "raum" });
    const saetze = Object.keys(KACHELSAETZE).map((name) =>
      karte.addTilesetImage(name, name)!,
    );
    for (const ebene of ["boden", "deko", "dinge"])
      karte.createLayer(ebene, saetze);
    const hindernisse = karte
      .createLayer("hindernisse", saetze)!
      .setVisible(false);
    hindernisse.setCollisionByExclusion([-1]);
    karte.createLayer("oben", saetze)!.setDepth(10);

    const start = karte.findObject("orte", (o) => o.name === "start")!;
    this.figur = new Spielfigur(this, start.x!, start.y!, hindernisse, {
      breite: RAUM_BREITE,
      hoehe: RAUM_HOEHE,
    });

    this.buchZeigen("titel");
    this.kameraAnpassen();
    this.scale.on("resize", this.kameraAnpassen, this);
    this.events.once("shutdown", () =>
      this.scale.off("resize", this.kameraAnpassen, this),
    );
  }

  update(): void {
    this.figur.steuern();
  }

  private buchZeigen(seite: Seite): void {
    const projekt = projekte.find((p) => p.id === this.projekt)!;
    document.querySelector("#buch")!.innerHTML = buchHtml(projekt, seite);
  }

  /** Raum links neben dem Buch, ganzzahlig vergrößert und mittig in seinem Bereich. */
  private kameraAnpassen(): void {
    const buch = document.querySelector<HTMLElement>("#buch")!;
    const breite = this.scale.width - buch.offsetWidth;
    const hoehe = this.scale.height;
    this.cameras.main
      .setViewport(0, 0, breite, hoehe)
      .setBackgroundColor("#1c1712")
      .setZoom(ganzzahligerZoom(breite, hoehe, RAUM_BREITE, RAUM_HOEHE))
      .centerOn(RAUM_BREITE / 2, RAUM_HOEHE / 2);
  }
}
