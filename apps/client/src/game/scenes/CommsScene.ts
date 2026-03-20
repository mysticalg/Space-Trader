import Phaser from "phaser";
import { BaseDeckScene } from "./BaseDeckScene";

export class CommsScene extends BaseDeckScene {
  constructor() {
    super("comms", "comms");
  }

  protected renderDeck() {
    const { width, height } = this.scale;

    this.paintBackdrop(0x07101a, 0x172637, 0x79dff0);
    this.drawDeckFrame("Signal Relay", "General chat, private channels, and trader broadcasts");

    for (let ring = 0; ring < 5; ring += 1) {
      this.add.circle(width * 0.34, height * 0.58, 36 + ring * 28, 0x79dff0, 0.05);
    }

    const waveform = this.add.graphics();
    waveform.lineStyle(4, 0x92f087, 0.78);
    waveform.beginPath();
    waveform.moveTo(width * 0.18, height * 0.6);
    waveform.lineTo(width * 0.26, height * 0.54);
    waveform.lineTo(width * 0.34, height * 0.65);
    waveform.lineTo(width * 0.44, height * 0.49);
    waveform.lineTo(width * 0.54, height * 0.62);
    waveform.lineTo(width * 0.66, height * 0.55);
    waveform.lineTo(width * 0.82, height * 0.58);
    waveform.strokePath();

    this.add.rectangle(width * 0.76, height * 0.58, 188, 178, 0x081620, 0.82).setStrokeStyle(
      1,
      0x74dff0,
      0.24
    );
    this.add.text(width * 0.69, height * 0.47, "CHANNEL STACK", {
      color: "#f8fcff",
      fontFamily: "Trebuchet MS",
      fontSize: "18px",
      fontStyle: "bold"
    });
    this.add.text(width * 0.69, height * 0.55, `General signals: ${this.presentation.signalCount}`, {
      color: "#9fd8e3",
      fontFamily: "Trebuchet MS",
      fontSize: "15px"
    });
    this.add.text(width * 0.69, height * 0.61, `Pilot: ${this.presentation.playerName}`, {
      color: "#ffe1be",
      fontFamily: "Trebuchet MS",
      fontSize: "15px"
    });

    this.drawStatChip(width - 352, 88, "Signals", `${this.presentation.signalCount}`);
    this.drawStatChip(width - 184, 88, "Planet", this.presentation.currentPlanet);
  }
}
