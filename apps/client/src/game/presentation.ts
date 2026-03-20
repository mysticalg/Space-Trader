export type GameScreen =
  | "dock"
  | "travel"
  | "arena"
  | "workshop"
  | "cargo"
  | "comms";

export interface GamePresentationState {
  screen: GameScreen;
  playerName: string;
  currentPlanet: string;
  playerLevel: number;
  credits: number;
  battleName: string | null;
  battleStatus: string;
  playerHealthRatio: number;
  enemyHealthRatio: number;
  selectedMonsterName: string | null;
  cargoCount: number;
  gearCount: number;
  recipeName: string | null;
  destinationName: string | null;
  signalCount: number;
}

export const SCREEN_SCENE_KEYS: Record<GameScreen, string> = {
  dock: "dock",
  travel: "travel",
  arena: "arena",
  workshop: "workshop",
  cargo: "cargo",
  comms: "comms"
};

export function createDefaultPresentation(
  screen: GameScreen = "dock"
): GamePresentationState {
  return {
    screen,
    playerName: "Guest Trader",
    currentPlanet: "port-meridian",
    playerLevel: 1,
    credits: 0,
    battleName: null,
    battleStatus: "standby",
    playerHealthRatio: 1,
    enemyHealthRatio: 1,
    selectedMonsterName: null,
    cargoCount: 0,
    gearCount: 0,
    recipeName: null,
    destinationName: "Port Meridian",
    signalCount: 0
  };
}
