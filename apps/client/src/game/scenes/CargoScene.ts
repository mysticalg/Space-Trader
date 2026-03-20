import Phaser from "phaser";
import { BaseDeckScene } from "./BaseDeckScene";

export class CargoScene extends BaseDeckScene {
  constructor() {
    super("cargo", "cargo");
  }

  protected renderDeck() {
    const { width, height } = this.scale;

    this.paintBackdrop(0x061019, 0x132433, 0x78e9f6);
    this.drawDeckFrame("Cargo Hold", "Manifest racks, monster capsules, and trade inventory");

    const stacks = [
      { x: width * 0.18, y: height * 0.72, width: 110, height: 88, color: 0xf09d50 },
      { x: width * 0.3, y: height * 0.68, width: 122, height: 110, color: 0x79dff0 },
      { x: width * 0.46, y: height * 0.75, width: 118, height: 84, color: 0x92f087 }
    ];

    for (const stack of stacks) {
      this.add.rectangle(stack.x, stack.y, stack.width, stack.height, 0x0c1720, 0.92).setStrokeStyle(
        2,
        stack.color,
        0.3
      );
      this.add.rectangle(stack.x, stack.y - stack.height * 0.18, stack.width * 0.68, 14, stack.color, 0.38);
    }

    this.add.circle(width * 0.74, height * 0.6, 84, 0x79dff0, 0.16);
    this.add.circle(width * 0.74, height * 0.6, 56, 0x79dff0, 0.28);
    this.add.circle(width * 0.74, height * 0.6, 32, 0x0b141d, 0.92);
    this.add.text(width * 0.67, height * 0.72, "MONSTER CAPSULE", {
      color: "#f8fcff",
      fontFamily: "Trebuchet MS",
      fontSize: "16px",
      fontStyle: "bold"
    });

    this.add.rectangle(width * 0.5, height * 0.86, width * 0.72, 70, 0x081620, 0.8).setStrokeStyle(
      1,
      0x73dae8,
      0.22
    );
    this.add.text(width * 0.17, height * 0.82, `Manifest count: ${this.presentation.cargoCount}`, {
      color: "#9fd8e3",
      fontFamily: "Trebuchet MS",
      fontSize: "17px"
    });
    this.add.text(width * 0.46, height * 0.82, `Ready gear: ${this.presentation.gearCount}`, {
      color: "#ffe1be",
      fontFamily: "Trebuchet MS",
      fontSize: "17px"
    });

    this.drawStatChip(width - 352, 88, "Cargo", `${this.presentation.cargoCount}`);
    this.drawStatChip(width - 184, 88, "Gear", `${this.presentation.gearCount}`);
  }
}
