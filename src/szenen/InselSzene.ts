import Phaser from "phaser";
import { type Blick, TEMPO, blickrichtung, geschwindigkeit } from "../bewegung";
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

/** Spalte im Spritesheet der Spielfigur je Blickrichtung. Die Zeilen 0–3 sind die Laufbilder. */
const SPALTE: Record<Blick, number> = {
  unten: 0,
  oben: 1,
  links: 2,
  rechts: 3,
};

type Steuertasten = Record<
  "hoch" | "runter" | "links" | "rechts",
  Phaser.Input.Keyboard.Key[]
>;

/** Die begehbare Insel: Karte aus Tiled, Spielfigur, Kamera zeigt alles ganz und ganzzahlig vergrößert. */
export class InselSzene extends Phaser.Scene {
  private figur!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private tasten!: Steuertasten;
  private blick: Blick = "unten";

  constructor() {
    super("insel");
  }

  preload(): void {
    this.load.tilemapTiledJSON("insel", "insel/insel.tmj");
    for (const name of KACHELSAETZE) this.load.image(name, `insel/${name}.png`);
    this.load.spritesheet("boy", "insel/boy.png", {
      frameWidth: 16,
      frameHeight: 16,
    });
  }

  create(): void {
    const karte = this.make.tilemap({ key: "insel" });
    const saetze = KACHELSAETZE.map((name) =>
      karte.addTilesetImage(name, name)!,
    );
    for (const ebene of ["boden", "weg", "deko"])
      karte.createLayer(ebene, saetze);
    const hindernisse = karte
      .createLayer("hindernisse", saetze)!
      .setVisible(false);
    hindernisse.setCollisionByExclusion([-1]);
    karte.createLayer("oben", saetze)!.setDepth(10);

    this.figurAnlegen(karte, hindernisse);
    this.tasten = this.tastenAnlegen();

    this.kameraAnpassen();
    this.scale.on("resize", this.kameraAnpassen, this);
  }

  update(): void {
    const gedrueckt = {
      hoch: this.tasten.hoch.some((t) => t.isDown),
      runter: this.tasten.runter.some((t) => t.isDown),
      links: this.tasten.links.some((t) => t.isDown),
      rechts: this.tasten.rechts.some((t) => t.isDown),
    };
    const v = geschwindigkeit(gedrueckt, TEMPO);
    this.figur.setVelocity(v.x, v.y);
    this.blick = blickrichtung(gedrueckt, this.blick);
    if (v.x !== 0 || v.y !== 0)
      this.figur.anims.play(`lauf-${this.blick}`, true);
    else {
      this.figur.anims.stop();
      this.figur.setFrame(SPALTE[this.blick]);
    }
  }

  private figurAnlegen(
    karte: Phaser.Tilemaps.Tilemap,
    hindernisse: Phaser.Tilemaps.TilemapLayer | Phaser.Tilemaps.TilemapGPULayer,
  ): void {
    for (const [blick, spalte] of Object.entries(SPALTE)) {
      this.anims.create({
        key: `lauf-${blick}`,
        frames: this.anims.generateFrameNumbers("boy", {
          frames: [0, 1, 2, 3].map((z) => z * 4 + spalte),
        }),
        frameRate: 8,
        repeat: -1,
      });
    }
    const steg = karte.findObject("orte", (o) => o.name === "steg")!;
    // Der Punkt `steg` meint die Füße: Die Figur steht mit ihrer unteren Hälfte darauf.
    this.figur = this.physics.add
      .sprite(steg.x!, steg.y! - 4, "boy", SPALTE.unten)
      .setDepth(5);
    // Nur die Füße stoßen an, so kann die Figur dicht vor Häusern und Bäumen stehen.
    this.figur.body.setSize(10, 8).setOffset(3, 8);
    this.figur.setCollideWorldBounds(true);
    this.physics.world.setBounds(0, 0, INSEL_BREITE, INSEL_HOEHE);
    this.physics.add.collider(this.figur, hindernisse);
  }

  private tastenAnlegen(): Steuertasten {
    const k = this.input.keyboard!;
    const C = Phaser.Input.Keyboard.KeyCodes;
    return {
      hoch: [k.addKey(C.UP), k.addKey(C.W)],
      runter: [k.addKey(C.DOWN), k.addKey(C.S)],
      links: [k.addKey(C.LEFT), k.addKey(C.A)],
      rechts: [k.addKey(C.RIGHT), k.addKey(C.D)],
    };
  }

  private kameraAnpassen(): void {
    const { width, height } = this.scale;
    this.cameras.main
      .setZoom(ganzzahligerZoom(width, height))
      .centerOn(INSEL_BREITE / 2, INSEL_HOEHE / 2);
  }
}
