import Phaser from "phaser";
import {
  createDefaultPresentation,
  type GamePresentationState,
  type GameScreen
} from "../presentation";

export abstract class BaseDeckScene extends Phaser.Scene {
  protected presentation: GamePresentationState;

  constructor(
    sceneKey: string,
    private readonly screen: GameScreen
  ) {
    super(sceneKey);
    this.presentation = createDefaultPresentation(screen);
  }

  create(data?: Partial<GamePresentationState>) {
    this.presentation = this.resolvePresentation(data);
    this.registry.events.on(
      "changedata-presentation",
      this.handlePresentationChange,
      this
    );
    this.scale.on("resize", this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);
    this.redraw();
  }

  private handlePresentationChange(
    _parent: unknown,
    value: GamePresentationState
  ) {
    this.presentation = this.resolvePresentation(value);
    if (value.screen === this.screen) {
      this.redraw();
    }
  }

  private handleResize() {
    this.redraw();
  }

  private handleShutdown() {
    this.registry.events.off(
      "changedata-presentation",
      this.handlePresentationChange,
      this
    );
    this.scale.off("resize", this.handleResize, this);
  }

  protected redraw() {
    this.children.removeAll(true);
    this.renderDeck();
  }

  protected abstract renderDeck(): void;

  protected paintBackdrop(
    topColor: number,
    bottomColor: number,
    glowColor: number
  ) {
    const { width, height } = this.scale;
    const graphics = this.add.graphics();

    graphics.fillGradientStyle(topColor, topColor, bottomColor, bottomColor, 1);
    graphics.fillRect(0, 0, width, height);

    graphics.fillStyle(glowColor, 0.18);
    graphics.fillCircle(width * 0.18, height * 0.2, Math.min(width, height) * 0.14);
    graphics.fillStyle(0x86f3ff, 0.1);
    graphics.fillCircle(width * 0.82, height * 0.78, Math.min(width, height) * 0.18);

    for (let index = 0; index < 70; index += 1) {
      const x = Phaser.Math.Between(0, Math.round(width));
      const y = Phaser.Math.Between(0, Math.round(height));
      const size = Phaser.Math.Between(1, 3);
      const star = this.add.circle(x, y, size, 0xf4fbff, Phaser.Math.FloatBetween(0.28, 0.92));
      this.tweens.add({
        targets: star,
        alpha: Phaser.Math.FloatBetween(0.35, 1),
        duration: Phaser.Math.Between(1200, 2400),
        repeat: -1,
        yoyo: true,
        delay: Phaser.Math.Between(0, 700)
      });
    }
  }

  protected drawDeckFrame(title: string, subtitle: string) {
    const { width, height } = this.scale;

    const frame = this.add.rectangle(
      width / 2,
      height / 2,
      width - 24,
      height - 24,
      0x07131d,
      0.26
    );
    frame.setStrokeStyle(2, 0x68d8e8, 0.24);

    this.add.rectangle(width / 2, 48, width - 68, 58, 0x08141f, 0.74).setStrokeStyle(
      1,
      0x79dff0,
      0.28
    );

    this.add.text(34, 22, title, {
      color: "#f7fbff",
      fontFamily: "Trebuchet MS",
      fontSize: "28px",
      fontStyle: "bold"
    });

    this.add.text(34, 56, subtitle, {
      color: "#9fd8e3",
      fontFamily: "Trebuchet MS",
      fontSize: "14px"
    });
  }

  protected drawStatChip(x: number, y: number, label: string, value: string) {
    const chip = this.add.rectangle(x, y, 158, 46, 0x081620, 0.76);
    chip.setOrigin(0, 0);
    chip.setStrokeStyle(1, 0x6dcfdd, 0.24);

    this.add.text(x + 12, y + 7, label.toUpperCase(), {
      color: "#84cbd7",
      fontFamily: "Trebuchet MS",
      fontSize: "11px"
    });
    this.add.text(x + 12, y + 21, value, {
      color: "#f8fcff",
      fontFamily: "Trebuchet MS",
      fontSize: "16px",
      fontStyle: "bold"
    });
  }

  protected drawMeter(
    x: number,
    y: number,
    width: number,
    fillRatio: number,
    fillColor: number,
    label: string
  ) {
    const safeRatio = Phaser.Math.Clamp(fillRatio, 0, 1);
    this.add.text(x, y - 18, label, {
      color: "#9fd8e3",
      fontFamily: "Trebuchet MS",
      fontSize: "12px"
    });

    const track = this.add.rectangle(x, y, width, 14, 0x0b1722, 0.95);
    track.setOrigin(0, 0);
    track.setStrokeStyle(1, 0x88ddec, 0.2);

    const fill = this.add.rectangle(
      x + 3,
      y + 3,
      Math.max(8, (width - 6) * safeRatio),
      8,
      fillColor,
      0.95
    );
    fill.setOrigin(0, 0);
  }

  protected resolvePresentation(
    incoming?: Partial<GamePresentationState>
  ): GamePresentationState {
    const stored =
      (this.registry.get("presentation") as GamePresentationState | undefined) ??
      createDefaultPresentation(this.screen);

    return {
      ...createDefaultPresentation(this.screen),
      ...stored,
      ...incoming,
      screen: this.screen
    };
  }
}
