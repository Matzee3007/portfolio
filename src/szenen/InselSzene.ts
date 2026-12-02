import Phaser from "phaser";
import { INSEL_BREITE, INSEL_HOEHE, ganzzahligerZoom } from "../massstab";

/** Kachelsätze der Karte, Namen wie in Tiled und wie die Dateien in public/insel/. */
const KACHELSAETZE = [
  "TilesetWater",
  "TilesetFloor",
  "TilesetFloorDetail",
  "TilesetNature",
  "TilesetHouse",
  "TilesetElement",
  "TilesetField",
];

/** Die begehbare Insel: Karte aus Tiled, Kamera zeigt sie ganz und ganzzahlig vergrößert. */
export class InselSzene extends Phaser.Scene {
  constructor() {
    super("insel");
  }

  preload(): void {
    this.load.tilemapTiledJSON("insel", "insel/insel.tmj");
    for (const name of KACHELSAETZE) this.load.image(name, `insel/${name}.png`);
  }

  create(): void {
    const karte = this.make.tilemap({ key: "insel" });
    const saetze = KACHELSAETZE.map((name) =>
      karte.addTilesetImage(name, name)!,
    );
    for (const ebene of ["boden", "weg", "deko"])
      karte.createLayer(ebene, saetze);
    karte.createLayer("oben", saetze)!.setDepth(10);

    this.kameraAnpassen();
    this.scale.on("resize", this.kameraAnpassen, this);
  }

  private kameraAnpassen(): void {
    const { width, height } = this.scale;
    this.cameras.main
      .setZoom(ganzzahligerZoom(width, height))
      .centerOn(INSEL_BREITE / 2, INSEL_HOEHE / 2);
  }
}
