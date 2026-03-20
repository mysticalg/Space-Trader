export const toolbar = [
  "Map",
  "Players Online",
  "Inventory",
  "Monsters",
  "Ship",
  "Quests",
  "Market",
  "Launch"
] as const;

export const starterPlanets = [
  {
    code: "port-meridian",
    name: "Port Meridian",
    minLevel: 1,
    role: "starter-hub",
    authorityFactionCode: "meridian-trade-union"
  },
  {
    code: "ashen-reach",
    name: "Ashen Reach",
    minLevel: 4,
    role: "arena-world",
    authorityFactionCode: "ashen-foundry-league"
  },
  {
    code: "verdant-halo",
    name: "Verdant Halo",
    minLevel: 7,
    role: "wild-farm-world",
    authorityFactionCode: "halo-wardens"
  }
] as const;

export const bootstrapAuth = {
  loginRequired: true,
  offlinePlaySupported: false
} as const;

export const bootstrapProgression = {
  authoritativeStorage: true,
  maxPlayerLevel: 60,
  experienceCurve: "dynamic"
} as const;

export const bootstrapEconomy = {
  inventoryTracking: "full-ledger",
  marketplaceReservationMode: "reserved-inventory"
} as const;

export const bootstrapFactions = {
  starterChoiceRequired: true,
  playerFactionCount: 6,
  npcFactionCount: 8,
  reputationSystem: "standing-and-trust"
} as const;

export const bootstrapCombat = {
  attributeModel: "advanced-stat-block",
  abilitySystem: "template-driven",
  skillShopCurrency: "credits"
} as const;

export const bootstrapCrafting = {
  cookingLocation: "ship",
  factoryForgingEnabled: true,
  craftingCurrency: "credits"
} as const;
