import Phaser from "phaser";
import { StartSzene } from "./szenen/StartSzene";

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "app",
  backgroundColor: "#3a7d44",
  pixelArt: true,
  scale: { mode: Phaser.Scale.RESIZE },
  scene: [StartSzene],
});
