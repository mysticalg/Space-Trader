import Phaser from "phaser";
import { BaseDeckScene } from "./BaseDeckScene";

export class WorkshopScene extends BaseDeckScene {
  constructor() {
    super("workshop", "workshop");
  }

  protected renderDeck() {
    const { width, height } = this.scale;

    this.paintBackdrop(0x0d1017, 0x1a222e, 0xf09d50);
    this.drawDeckFrame("Factory And Galley", "Forge weapons, tune gear, and cook on the ship");

    this.add.rectangle(width * 0.22, height * 0.66, 160, 180, 0x1b1f26, 0.9).setStrokeStyle(
      2,
      0xf09d50,
      0.26
    );
    this.add.rectangle(width * 0.22, height * 0.6, 96, 86, 0xf09d50, 0.36);
    this.add.ellipse(width * 0.22, height * 0.73, 120, 48, 0xffc070, 0.4);
    this.add.rectangle(width * 0.22, height * 0.8, 84, 16, 0x0c1318, 0.94);

    this.add.rectangle(width * 0.58, height * 0.68, 180, 112, 0x0c1318, 0.9).setStrokeStyle(
      2,
      0x79dff0,
      0.24
    );
    this.add.rectangle(width * 0.58, height * 0.68, 112, 18, 0x79dff0, 0.22);
    this.add.circle(width * 0.52, height * 0.64, 18, 0x74dff0, 0.85);
    this.add.circle(width * 0.6, height * 0.64, 18, 0x9cf5ff, 0.7);
    this.add.circle(width * 0.68, height * 0.64, 18, 0xb8fff4, 0.7);

    this.add.rectangle(width * 0.78, height * 0.56, 118, 148, 0x10202b, 0.88).setStrokeStyle(
      1,
      0x92f087,
      0.22
    );
    this.add.circle(width * 0.78, height * 0.51, 42, 0x92f087, 0.22);
    this.add.text(width * 0.735, height * 0.5, "GALLEY", {
      color: "#f8fcff",
      fontFamily: "Trebuchet MS",
      fontSize: "18px",
      fontStyle: "bold"
    });

    this.add.text(width * 0.16, height * 0.84, "Forge Bay", {
      color: "#f8fcff",
      fontFamily: "Trebuchet MS",
      fontSize: "18px",
      fontStyle: "bold"
    });
    this.add.text(width * 0.46, height * 0.84, this.presentation.recipeName ?? "Recipe queue awaiting input", {
      color: "#9fd8e3",
      fontFamily: "Trebuchet MS",
      fontSize: "16px"
    });

    this.drawStatChip(width - 352, 88, "Gear Slots", `${this.presentation.gearCount}`);
    this.drawStatChip(width - 184, 88, "Credits", `${this.presentation.credits}`);
  }
}
