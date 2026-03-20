import Phaser from "phaser";
import { BaseDeckScene } from "./BaseDeckScene";

export class ArenaScene extends BaseDeckScene {
  constructor() {
    super("arena", "arena");
  }

  protected renderDeck() {
    const { width, height } = this.scale;
    const battleActive = this.presentation.battleStatus === "active";

    this.paintBackdrop(0x120b12, 0x261018, 0xf09d50);
    this.drawDeckFrame(
      "Arena Broadcast",
      this.presentation.battleName ?? "No active battle selected"
    );

    this.add.ellipse(width * 0.5, height * 0.8, width * 0.7, height * 0.18, 0x09080b, 0.86);
    this.add.rectangle(width * 0.5, height * 0.72, width * 0.58, 12, 0x4a2020, 0.55);

    const playerBody = this.add.circle(width * 0.28, height * 0.56, 78, 0x74dff0, 0.92);
    this.add.circle(width * 0.26, height * 0.5, 20, 0xf5fbff, 0.85);
    this.add.rectangle(width * 0.31, height * 0.63, 74, 18, 0x0a141c, 0.8);
    this.add.triangle(width * 0.19, height * 0.61, 0, 0, 54, -12, 48, 22, 0xf7a84f, 0.95);

    const enemyBody = this.add.circle(width * 0.72, height * 0.54, 82, 0xf46d63, 0.92);
    this.add.circle(width * 0.7, height * 0.48, 18, 0x1a0707, 0.82);
    this.add.circle(width * 0.75, height * 0.48, 18, 0x1a0707, 0.82);
    this.add.triangle(width * 0.78, height * 0.63, 0, 0, 42, -24, 56, 16, 0xffcf88, 0.95);

    if (battleActive) {
      this.tweens.add({
        targets: [playerBody, enemyBody],
        scale: 1.03,
        duration: 720,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
    }

    this.add.text(width * 0.19, height * 0.24, this.presentation.selectedMonsterName ?? "Crew Monster", {
      color: "#f8fcff",
      fontFamily: "Trebuchet MS",
      fontSize: "20px",
      fontStyle: "bold"
    });
    this.add.text(width * 0.61, height * 0.24, battleActive ? "Current Rival" : "Awaiting Challenger", {
      color: "#f8fcff",
      fontFamily: "Trebuchet MS",
      fontSize: "20px",
      fontStyle: "bold"
    });

    this.drawMeter(width * 0.12, height * 0.3, width * 0.28, this.presentation.playerHealthRatio, 0x7af08a, "Player Hull");
    this.drawMeter(width * 0.6, height * 0.3, width * 0.28, this.presentation.enemyHealthRatio, 0xff8662, "Enemy Hull");

    this.add.rectangle(width * 0.5, height * 0.14, 186, 42, 0x0b1620, 0.88).setStrokeStyle(
      1,
      battleActive ? 0xf09d50 : 0x74dff0,
      0.28
    );
    this.add.text(width * 0.5, height * 0.128, battleActive ? "LIVE BATTLE" : "BATTLE STANDBY", {
      color: battleActive ? "#ffe0b9" : "#cceff7",
      fontFamily: "Trebuchet MS",
      fontSize: "18px",
      fontStyle: "bold"
    }).setOrigin(0.5, 0);
  }
}
