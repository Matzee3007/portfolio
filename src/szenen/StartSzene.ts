import Phaser from "phaser";
import { begruessung } from "../begruessung";

/** Leere Startszene für Phase 0: zeigt nur einen Text in der Mitte. */
export class StartSzene extends Phaser.Scene {
  constructor() {
    super("start");
  }

  create(): void {
    const { width, height } = this.scale;
    this.add
      .text(width / 2, height / 2, begruessung("Matthias"), {
        fontFamily: "monospace",
        fontSize: "24px",
        color: "#fdf6e3",
      })
      .setOrigin(0.5);
  }
}
