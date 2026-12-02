import Phaser from "phaser";
import { type Blick, TEMPO, blickrichtung, geschwindigkeit } from "../bewegung";
import { weltZuBildschirm } from "../massstab";

/** Spalte im Spritesheet der Spielfigur je Blickrichtung. Die Zeilen 0–3 sind die Laufbilder. */
const SPALTE: Record<Blick, number> = {
  unten: 0,
  oben: 1,
  links: 2,
  rechts: 3,
};

/** Schlüssel des Spritesheets „Boy“, geladen von der Insel (`insel/boy.png`). */
export const FIGUR_BILD = "boy";

type Lauftasten = Record<
  "hoch" | "runter" | "links" | "rechts",
  Phaser.Input.Keyboard.Key[]
>;

/** Die Spielfigur einer Szene: Bild, Laufanimation, Kollision und Steuerung mit Pfeiltasten und WASD. */
export class Spielfigur {
  readonly sprite: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private readonly tasten: Lauftasten;
  private blick: Blick = "unten";

  constructor(
    szene: Phaser.Scene,
    x: number,
    y: number,
    hindernisse: Phaser.Tilemaps.TilemapLayer | Phaser.Tilemaps.TilemapGPULayer,
    welt: { breite: number; hoehe: number },
  ) {
    // Animationen gehören dem ganzen Spiel, nicht der Szene: nur beim ersten Mal anlegen.
    for (const [blick, spalte] of Object.entries(SPALTE)) {
      if (szene.anims.exists(`lauf-${blick}`)) continue;
      szene.anims.create({
        key: `lauf-${blick}`,
        frames: szene.anims.generateFrameNumbers(FIGUR_BILD, {
          frames: [0, 1, 2, 3].map((z) => z * 4 + spalte),
        }),
        frameRate: 8,
        repeat: -1,
      });
    }
    // (x, y) meint die Füße: Die Figur steht mit ihrer unteren Hälfte darauf.
    this.sprite = szene.physics.add
      .sprite(x, y - 4, FIGUR_BILD, SPALTE.unten)
      .setDepth(5);
    // Nur die Füße stoßen an, so kann die Figur dicht vor Häusern, Bäumen und Möbeln stehen.
    this.sprite.body.setSize(10, 8).setOffset(3, 8);
    this.sprite.setCollideWorldBounds(true);
    szene.physics.world.setBounds(0, 0, welt.breite, welt.hoehe);
    szene.physics.add.collider(this.sprite, hindernisse);

    const k = szene.input.keyboard!;
    const C = Phaser.Input.Keyboard.KeyCodes;
    // `false`: Tasten nicht für die ganze Seite abfangen, sonst gingen Leertaste und Enter in der Textliste nicht.
    const taste = (code: number) => k.addKey(code, false);
    this.tasten = {
      hoch: [taste(C.UP), taste(C.W)],
      runter: [taste(C.DOWN), taste(C.S)],
      links: [taste(C.LEFT), taste(C.A)],
      rechts: [taste(C.RIGHT), taste(C.D)],
    };
  }

  /** Liest die Lauftasten, bewegt und animiert die Figur. Gibt `true` zurück, solange sie läuft. */
  steuern(): boolean {
    const gedrueckt = {
      hoch: this.tasten.hoch.some((t) => t.isDown),
      runter: this.tasten.runter.some((t) => t.isDown),
      links: this.tasten.links.some((t) => t.isDown),
      rechts: this.tasten.rechts.some((t) => t.isDown),
    };
    const v = geschwindigkeit(gedrueckt, TEMPO);
    const laeuft = v.x !== 0 || v.y !== 0;
    this.sprite.setVelocity(v.x, v.y);
    this.blick = blickrichtung(gedrueckt, this.blick);
    if (laeuft) this.sprite.anims.play(`lauf-${this.blick}`, true);
    else this.stehen();
    return laeuft;
  }

  /** Mitte der Füße (des Physik-Körpers) in Weltkoordinaten. */
  fuesse(): { x: number; y: number } {
    return { x: this.sprite.body.center.x, y: this.sprite.body.center.y };
  }

  /** Stellt die Figur mit den Füßen auf (x, y) und lässt sie in `blick` schauen. */
  setzen(x: number, y: number, blick: Blick): void {
    this.sprite.setPosition(x, y - 4).setVelocity(0, 0);
    this.blick = blick;
    this.stehen();
  }

  /** Läuft ohne Tasten in `dauer` Millisekunden mit den Füßen nach (x, y), z. B. durch einen Türbogen. */
  laufenNach(x: number, y: number, blick: Blick, dauer: number): Promise<void> {
    this.blick = blick;
    this.sprite.setVelocity(0, 0).anims.play(`lauf-${blick}`, true);
    return new Promise((fertig) =>
      this.sprite.scene.tweens.add({
        targets: this.sprite,
        x,
        y: y - 4,
        duration: dauer,
        onComplete: () => {
          this.stehen();
          fertig();
        },
      }),
    );
  }

  private stehen(): void {
    this.sprite.anims.stop();
    this.sprite.setFrame(SPALTE[this.blick]);
  }
}

/** Rechnet einen Weltpunkt der Szene in eine Position auf der Seite um (für HTML über dem Spielfeld). */
export function aufSeite(
  szene: Phaser.Scene,
  x: number,
  y: number,
): { x: number; y: number } {
  const kamera = szene.cameras.main;
  const rand = szene.game.canvas.getBoundingClientRect();
  const p = weltZuBildschirm(
    { x, y },
    {
      scrollX: kamera.worldView.x,
      scrollY: kamera.worldView.y,
      zoom: kamera.zoom,
    },
  );
  return { x: rand.left + kamera.x + p.x, y: rand.top + kamera.y + p.y };
}
