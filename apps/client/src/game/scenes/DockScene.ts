import Phaser from "phaser";
import { BaseDeckScene } from "./BaseDeckScene";

export class DockScene extends BaseDeckScene {
  constructor() {
    super("dock", "dock");
  }

  protected renderDeck() {
    const { width, height } = this.scale;

    this.paintBackdrop(0x07111b, 0x142631, 0xf09d50);
    this.drawDeckFrame("Port Meridian Dock", "Hub concourse, launch bay, and trader promenade");

    const station = this.add.circle(width * 0.24, height * 0.56, 118, 0x143245, 0.9);
    station.setStrokeStyle(6, 0x7ee7f4, 0.16);
    this.add.circle(width * 0.24, height * 0.56, 78, 0x07111b, 0.94);
    this.add.circle(width * 0.24, height * 0.56, 42, 0x7ee7f4, 0.22);

    for (let index = 0; index < 6; index += 1) {
      const angle = Phaser.Math.DegToRad(index * 60);
      this.add.rectangle(
        station.x + Math.cos(angle) * 100,
        station.y + Math.sin(angle) * 100,
        24,
        12,
        0xf09d50,
        0.82
      ).setRotation(angle);
    }

    const ship = this.add.triangle(
      width * 0.62,
      height * 0.5,
      0,
      34,
      110,
      0,
      0,
      -34,
      0xf4fbff
    );
    ship.setRotation(0.18);
    this.add.rectangle(width * 0.58, height * 0.55, 58, 10, 0x83f3ff, 0.92);
    this.add.rectangle(width * 0.69, height * 0.52, 22, 8, 0xf09d50, 0.9);

    this.tweens.add({
      targets: ship,
      y: ship.y - 8,
      duration: 1500,
      repeat: -1,
      yoyo: true,
      ease: "Sine.easeInOut"
    });

    this.add.rectangle(width * 0.5, height * 0.84, width * 0.75, 84, 0x07111b, 0.8).setStrokeStyle(
      1,
      0x76dcea,
      0.18
    );

    this.add.text(width * 0.14, height * 0.81, "Spawn Hub", {
      color: "#f8fcff",
      fontFamily: "Trebuchet MS",
      fontSize: "20px",
      fontStyle: "bold"
    });
    this.add.text(width * 0.14, height * 0.86, `Captain ${this.presentation.playerName}`, {
      color: "#9fd8e3",
      fontFamily: "Trebuchet MS",
      fontSize: "15px"
    });
    this.add.text(
      width * 0.43,
      height * 0.86,
      `Planet ${this.presentation.currentPlanet}  |  Cargo ${this.presentation.cargoCount}`,
      {
        color: "#ffe1be",
        fontFamily: "Trebuchet MS",
        fontSize: "15px"
      }
    );

    this.drawStatChip(width - 352, 88, "Credits", `${this.presentation.credits}`);
    this.drawStatChip(width - 184, 88, "Level", `Pilot ${this.presentation.playerLevel}`);
  }
}
