import Phaser from "phaser";
import {
  createDefaultPresentation,
  SCREEN_SCENE_KEYS,
  type GamePresentationState
} from "../presentation";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("boot");
  }

  create() {
    const { width, height } = this.scale;
    const presentation =
      (this.registry.get("presentation") as GamePresentationState | undefined) ??
      createDefaultPresentation();

    this.cameras.main.setBackgroundColor("#07111b");
    this.add.text(width / 2, height / 2 - 18, "SPACE TRADER", {
      color: "#f7fbff",
      fontFamily: "Trebuchet MS",
      fontSize: "34px",
      fontStyle: "bold"
    }).setOrigin(0.5);
    this.add.text(width / 2, height / 2 + 20, "Synchronizing command deck", {
      color: "#8bcad5",
      fontFamily: "Trebuchet MS",
      fontSize: "16px"
    }).setOrigin(0.5);

    this.time.delayedCall(180, () => {
      this.scene.start(SCREEN_SCENE_KEYS[presentation.screen], presentation);
    });
  }
}
