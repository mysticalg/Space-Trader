import Phaser from "phaser";
import { BootScene } from "./scenes/BootScene";
import { ArenaScene } from "./scenes/ArenaScene";
import { CargoScene } from "./scenes/CargoScene";
import { CommsScene } from "./scenes/CommsScene";
import { DockScene } from "./scenes/DockScene";
import { TravelScene } from "./scenes/TravelScene";
import { WorkshopScene } from "./scenes/WorkshopScene";
import {
  createDefaultPresentation,
  SCREEN_SCENE_KEYS,
  type GamePresentationState
} from "./presentation";

export interface SpaceTraderGameController {
  updatePresentation(nextState: GamePresentationState): void;
  destroy(): void;
}

export function createGame(parent: HTMLDivElement): SpaceTraderGameController {
  let currentPresentation = createDefaultPresentation();
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    backgroundColor: "#050d15",
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: parent.clientWidth,
      height: parent.clientHeight,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [
      BootScene,
      DockScene,
      TravelScene,
      ArenaScene,
      WorkshopScene,
      CargoScene,
      CommsScene
    ]
  });

  game.registry.set("presentation", currentPresentation);

  return {
    updatePresentation(nextState) {
      currentPresentation = nextState;
      game.registry.set("presentation", currentPresentation);

      const activeScene = game.scene.getScenes(true)[0];
      const targetSceneKey = SCREEN_SCENE_KEYS[currentPresentation.screen];
      if (!activeScene || activeScene.scene.key === "boot") {
        return;
      }

      if (activeScene.scene.key !== targetSceneKey) {
        game.scene.start(targetSceneKey, currentPresentation);
      }
    },
    destroy() {
      game.destroy(true);
    }
  };
}
