import Phaser from "phaser";
import { BaseDeckScene } from "./BaseDeckScene";

const PLANETS = [
  { name: "Port Meridian", level: 1, x: 0.18, y: 0.62, color: 0x78e9f6 },
  { name: "Ashen Reach", level: 4, x: 0.5, y: 0.34, color: 0xf09d50 },
  { name: "Verdant Halo", level: 7, x: 0.8, y: 0.66, color: 0x92f087 }
];

export class TravelScene extends BaseDeckScene {
  constructor() {
    super("travel", "travel");
  }

  protected renderDeck() {
    const { width, height } = this.scale;

    this.paintBackdrop(0x05101c, 0x102232, 0x74dff0);
    this.drawDeckFrame("Star Route Plotter", "Survey lanes, gated planets, and flight corridors");

    const graphics = this.add.graphics();
    graphics.lineStyle(3, 0x6bd1de, 0.32);

    const nodePoints = PLANETS.map((planet) => ({
      ...planet,
      x: width * planet.x,
      y: height * planet.y
    }));

    graphics.beginPath();
    graphics.moveTo(nodePoints[0].x, nodePoints[0].y);
    graphics.lineTo(nodePoints[1].x, nodePoints[1].y);
    graphics.lineTo(nodePoints[2].x, nodePoints[2].y);
    graphics.strokePath();

    for (const planet of nodePoints) {
      const unlocked = this.presentation.playerLevel >= planet.level;
      this.add.circle(planet.x, planet.y, unlocked ? 26 : 22, planet.color, unlocked ? 0.94 : 0.42);
      this.add.circle(planet.x, planet.y, unlocked ? 38 : 34, planet.color, 0.12);
      this.add.text(planet.x - 42, planet.y + 34, planet.name, {
        color: unlocked ? "#f8fcff" : "#6f97a0",
        fontFamily: "Trebuchet MS",
        fontSize: "14px",
        fontStyle: "bold"
      });
      this.add.text(planet.x - 28, planet.y + 54, `L${planet.level}`, {
        color: unlocked ? "#ffdfbf" : "#6f97a0",
        fontFamily: "Trebuchet MS",
        fontSize: "12px"
      });
    }

    this.add.rectangle(width * 0.52, height * 0.8, width * 0.56, 88, 0x081620, 0.76).setStrokeStyle(
      1,
      0x7be3ef,
      0.2
    );
    this.add.text(width * 0.28, height * 0.75, "Destination Uplink", {
      color: "#f8fcff",
      fontFamily: "Trebuchet MS",
      fontSize: "20px",
      fontStyle: "bold"
    });
    this.add.text(
      width * 0.28,
      height * 0.81,
      `Current course highlight: ${this.presentation.destinationName ?? "Port Meridian"}`,
      {
        color: "#9fd8e3",
        fontFamily: "Trebuchet MS",
        fontSize: "15px"
      }
    );
    this.add.text(
      width * 0.28,
      height * 0.86,
      `Pilot level ${this.presentation.playerLevel} unlocks deeper routes.`,
      {
        color: "#ffe1be",
        fontFamily: "Trebuchet MS",
        fontSize: "14px"
      }
    );

    this.drawStatChip(width - 352, 88, "Current Planet", this.presentation.currentPlanet);
    this.drawStatChip(width - 184, 88, "Signals", `${this.presentation.signalCount}`);
  }
}
