export type GearRarity =
  | "common"
  | "enhanced"
  | "epic"
  | "legendary"
  | "mythical";

export type PlanetRole = "starter-hub" | "arena-world" | "wild-farm-world";

export interface PlanetSummary {
  code: string;
  name: string;
  minLevel: number;
  role: PlanetRole;
  authorityFactionCode: string;
}

export interface MonsterSpeciesPreview {
  code: string;
  name: string;
  tier: number;
  role: string;
}

export interface BootstrapPayload {
  game: string;
  platforms: string[];
  combatMode: "turn-based";
  combat?: {
    attributeModel: "advanced-stat-block";
    abilitySystem: "template-driven";
    skillShopCurrency: "credits";
    npcBattleCatalogSize: number;
    abilityTemplateCount: number;
  };
  crafting?: {
    cookingLocation: "ship";
    factoryForgingEnabled: boolean;
    craftingCurrency: "credits";
  };
  progression?: {
    authoritativeStorage: boolean;
    maxPlayerLevel: number;
    experienceCurve: "dynamic";
  };
  auth?: {
    loginRequired: boolean;
    offlinePlaySupported: boolean;
  };
  economy?: {
    inventoryTracking: "full-ledger";
    marketplaceReservationMode: "reserved-inventory";
  };
  factions?: {
    starterChoiceRequired: boolean;
    playerFactionCount: number;
    npcFactionCount: number;
    reputationSystem: "standing-and-trust";
  };
  toolbar: string[];
  starterPlanets: PlanetSummary[];
}

export * from "./auth.js";
export * from "./battle.js";
export * from "./combat.js";
export * from "./crafting.js";
export * from "./economy.js";
export * from "./equipment.js";
export * from "./factions.js";
export * from "./progression.js";
