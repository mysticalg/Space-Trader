import { DomainError } from "./DomainError.js";
import { type FactionService, roundTradePrice } from "./factions.js";
import type {
  EconomyService,
  GearInventoryEntry,
  GearSlot,
  MonsterInventoryEntry,
  PlayerAccount
} from "./economy.js";

export type CombatAttributeKey =
  | "health"
  | "skill"
  | "speed"
  | "damage"
  | "critical_hit"
  | "critical_chance"
  | "deflection"
  | "accuracy"
  | "evasion"
  | "resilience"
  | "counter"
  | "lifesteal";

export interface CombatStatBlock {
  health: number;
  skill: number;
  speed: number;
  damage: number;
  critical_hit: number;
  critical_chance: number;
  deflection: number;
  accuracy: number;
  evasion: number;
  resilience: number;
  counter: number;
  lifesteal: number;
}

export type AbilityTargetType = "self" | "ally" | "enemy" | "all_enemies";

export type AbilityEffectType =
  | "damage"
  | "heal"
  | "shield"
  | "stat_buff"
  | "stat_debuff"
  | "damage_over_time"
  | "stun"
  | "counter_stance"
  | "deflection_stance";

export interface AbilityEffect {
  type: AbilityEffectType;
  target: AbilityTargetType;
  attribute?: CombatAttributeKey;
  power: number;
  durationTurns?: number;
  chance?: number;
}

export interface CombatAbilityTemplate {
  code: string;
  name: string;
  description: string;
  energyCost: number;
  cooldownTurns: number;
  effects: AbilityEffect[];
}

export type CombatEncounterType =
  | "arena"
  | "wild"
  | "rival"
  | "champion";

export type CombatRole =
  | "balanced"
  | "bulwark"
  | "striker"
  | "saboteur"
  | "support";

export type CombatAiProfile =
  | "aggressive"
  | "cautious"
  | "tactical"
  | "disruptive";

export interface NpcCombatantTemplate {
  code: string;
  callsign: string;
  speciesCode: string;
  level: number;
  role: CombatRole;
  aiProfile: CombatAiProfile;
  isCollectable: boolean;
  stats: CombatStatBlock;
  abilityCodes: string[];
}

export interface NpcBattleRewardProfile {
  credits: number;
  playerExperience: number;
  guaranteedItemCodes: string[];
  possibleGearCodes: string[];
  possibleIngredientCodes: string[];
  rareDropTableCode: string | null;
}

export interface NpcBattleTemplate {
  code: string;
  planetCode: string;
  planetName: string;
  encounterType: CombatEncounterType;
  trackCode: string;
  trackName: string;
  battleIndex: number;
  name: string;
  npcCommanderName: string;
  description: string;
  isMajorBossBattle: boolean;
  minPlayerLevel: number;
  recommendedPlayerLevel: number;
  tags: string[];
  opponents: NpcCombatantTemplate[];
  rewards: NpcBattleRewardProfile;
}

export interface SkillShopUpgradeDefinition {
  code: string;
  attribute: CombatAttributeKey;
  displayName: string;
  description: string;
  maxRanks: number;
  baseCreditCost: number;
  growthPerRank: number;
  valuePerRank: number;
  minPlayerLevel: number;
  availablePlanetCodes: string[];
}

export interface AttributeUpgradeState {
  attribute: CombatAttributeKey;
  rank: number;
}

export interface MonsterUpgradeOption {
  code: string;
  attribute: CombatAttributeKey;
  displayName: string;
  description: string;
  currentRank: number;
  maxRanks: number;
  nextRankCreditCost: number | null;
  nextRankValue: number | null;
  availableNow: boolean;
  blockedReason: string | null;
}

export interface EquippedGearView {
  id: string;
  gearCode: string;
  slot: GearSlot;
}

export interface MonsterCombatProfile {
  monsterId: string;
  ownerPlayerId: string;
  speciesCode: string;
  nickname: string | null;
  level: number;
  baseStats: CombatStatBlock;
  effectiveStats: CombatStatBlock;
  abilityCodes: string[];
  upgrades: AttributeUpgradeState[];
  availableUpgrades: MonsterUpgradeOption[];
  equippedGear: EquippedGearView[];
}

export interface SkillShopOfferingView extends SkillShopUpgradeDefinition {
  unlockedForPlayer: boolean;
}

export interface CombatStateSnapshot {
  player: PlayerAccount;
  totalNpcBattles: number;
  abilityTemplates: CombatAbilityTemplate[];
  featuredBattles: NpcBattleCatalogEntry[];
  skillShop: {
    currency: "credits";
    locationPlanetCode: string;
    offerings: SkillShopOfferingView[];
  };
  monsterProfiles: MonsterCombatProfile[];
}

export interface ListNpcBattleFilters {
  planetCode?: string;
  encounterType?: CombatEncounterType;
  offset?: number;
  limit?: number;
}

export interface NpcBattleCatalogEntry extends NpcBattleTemplate {
  isUnlocked: boolean;
}

export interface NpcBattleCatalogPage {
  totalBattles: number;
  filteredBattles: number;
  unlockedBattles: number;
  offset: number;
  limit: number;
  battles: NpcBattleCatalogEntry[];
}

export interface PurchaseSkillUpgradeInput {
  playerId: string;
  monsterId: string;
  upgradeCode: string;
  ranks?: number;
}

interface CombatPricingContext {
  skillShopPriceMultiplier: number;
}

export interface SkillShopPurchaseResult {
  purchase: {
    monsterId: string;
    upgradeCode: string;
    attribute: CombatAttributeKey;
    purchasedRanks: number;
    creditsSpent: number;
    remainingCredits: number;
    newRank: number;
  };
  player: PlayerAccount;
  monsterProfile: MonsterCombatProfile;
}

interface MonsterBuildState {
  abilityCodes: string[];
  upgrades: AttributeUpgradeState[];
}

interface BattleArchetype {
  code: string;
  displayName: string;
  speciesCode: string;
  role: CombatRole;
  aiProfile: CombatAiProfile;
  statBias: Partial<CombatStatBlock>;
  abilityCodes: string[];
  tags: string[];
}

interface PlanetTrackDefinition {
  planetCode: string;
  planetName: string;
  encounterType: CombatEncounterType;
  trackCode: string;
  trackName: string;
  baseMinLevel: number;
  battleCount: number;
  difficultyMultiplier: number;
  rewardCreditsBase: number;
  rewardExperienceBase: number;
  allowedArchetypes: string[];
  commanderPool: string[];
  dropItemCodes: string[];
  tags: string[];
}

const DEFAULT_COMBAT_STATS: CombatStatBlock = {
  health: 100,
  skill: 10,
  speed: 10,
  damage: 10,
  critical_hit: 150,
  critical_chance: 5,
  deflection: 3,
  accuracy: 92,
  evasion: 4,
  resilience: 6,
  counter: 2,
  lifesteal: 0
};

const ABILITY_TEMPLATES: CombatAbilityTemplate[] = [
  {
    code: "scrap-burst",
    name: "Scrap Burst",
    description: "Launches jagged debris for reliable damage and accuracy pressure.",
    energyCost: 2,
    cooldownTurns: 1,
    effects: [
      {
        type: "damage",
        target: "enemy",
        power: 18
      },
      {
        type: "stat_debuff",
        target: "enemy",
        attribute: "accuracy",
        power: 4,
        durationTurns: 2
      }
    ]
  },
  {
    code: "brace-shell",
    name: "Brace Shell",
    description: "Raises deflection and resilience before absorbing the next hit.",
    energyCost: 2,
    cooldownTurns: 2,
    effects: [
      {
        type: "stat_buff",
        target: "self",
        attribute: "deflection",
        power: 7,
        durationTurns: 2
      },
      {
        type: "shield",
        target: "self",
        power: 14,
        durationTurns: 2
      }
    ]
  },
  {
    code: "static-pounce",
    name: "Static Pounce",
    description: "A speed-heavy strike with bonus critical pressure.",
    energyCost: 3,
    cooldownTurns: 2,
    effects: [
      {
        type: "damage",
        target: "enemy",
        power: 26
      },
      {
        type: "stat_buff",
        target: "self",
        attribute: "critical_chance",
        power: 6,
        durationTurns: 2
      }
    ]
  },
  {
    code: "relay-feint",
    name: "Relay Feint",
    description: "A disruption move that drops enemy skill and boosts evasion.",
    energyCost: 2,
    cooldownTurns: 2,
    effects: [
      {
        type: "stat_debuff",
        target: "enemy",
        attribute: "skill",
        power: 5,
        durationTurns: 2
      },
      {
        type: "stat_buff",
        target: "self",
        attribute: "evasion",
        power: 5,
        durationTurns: 2
      }
    ]
  },
  {
    code: "mass-lock",
    name: "Mass Lock",
    description: "Pins down fast targets and hardens the user against retaliation.",
    energyCost: 3,
    cooldownTurns: 2,
    effects: [
      {
        type: "stat_debuff",
        target: "enemy",
        attribute: "speed",
        power: 7,
        durationTurns: 2
      },
      {
        type: "stat_buff",
        target: "self",
        attribute: "resilience",
        power: 6,
        durationTurns: 2
      }
    ]
  },
  {
    code: "deflection-field",
    name: "Deflection Field",
    description: "Converts heavy pressure into a brief defensive stance.",
    energyCost: 3,
    cooldownTurns: 3,
    effects: [
      {
        type: "deflection_stance",
        target: "self",
        power: 10,
        durationTurns: 1
      },
      {
        type: "stat_buff",
        target: "self",
        attribute: "deflection",
        power: 8,
        durationTurns: 2
      }
    ]
  },
  {
    code: "cinder-lance",
    name: "Cinder Lance",
    description: "A volatile attack that trades control for raw damage.",
    energyCost: 3,
    cooldownTurns: 2,
    effects: [
      {
        type: "damage",
        target: "enemy",
        power: 32
      },
      {
        type: "stat_debuff",
        target: "self",
        attribute: "deflection",
        power: 3,
        durationTurns: 1
      }
    ]
  },
  {
    code: "thorn-bind",
    name: "Thorn Bind",
    description: "Snags fast opponents and lowers their chance to dodge.",
    energyCost: 2,
    cooldownTurns: 2,
    effects: [
      {
        type: "stat_debuff",
        target: "enemy",
        attribute: "evasion",
        power: 7,
        durationTurns: 2
      },
      {
        type: "damage_over_time",
        target: "enemy",
        power: 10,
        durationTurns: 2
      }
    ]
  },
  {
    code: "mirage-rush",
    name: "Mirage Rush",
    description: "A blur-speed combo with strong critical-hit scaling.",
    energyCost: 4,
    cooldownTurns: 3,
    effects: [
      {
        type: "damage",
        target: "enemy",
        power: 28
      },
      {
        type: "stat_buff",
        target: "self",
        attribute: "critical_hit",
        power: 15,
        durationTurns: 2
      }
    ]
  },
  {
    code: "counter-rig",
    name: "Counter Rig",
    description: "Sets a trap that increases counter chance and skill.",
    energyCost: 2,
    cooldownTurns: 2,
    effects: [
      {
        type: "counter_stance",
        target: "self",
        power: 9,
        durationTurns: 1
      },
      {
        type: "stat_buff",
        target: "self",
        attribute: "counter",
        power: 6,
        durationTurns: 2
      }
    ]
  },
  {
    code: "verdant-siphon",
    name: "Verdant Siphon",
    description: "Drains enemy strength and converts it into sustain.",
    energyCost: 3,
    cooldownTurns: 2,
    effects: [
      {
        type: "damage",
        target: "enemy",
        power: 20
      },
      {
        type: "heal",
        target: "self",
        power: 14
      },
      {
        type: "stat_buff",
        target: "self",
        attribute: "lifesteal",
        power: 4,
        durationTurns: 2
      }
    ]
  }
];

const SKILL_SHOP_UPGRADES: SkillShopUpgradeDefinition[] = [
  {
    code: "fortified-core",
    attribute: "health",
    displayName: "Fortified Core",
    description: "Raises base health for longer arena and wild runs.",
    maxRanks: 8,
    baseCreditCost: 110,
    growthPerRank: 35,
    valuePerRank: 18,
    minPlayerLevel: 1,
    availablePlanetCodes: ["port-meridian", "ashen-reach", "verdant-halo"]
  },
  {
    code: "combat-drills",
    attribute: "skill",
    displayName: "Combat Drills",
    description: "Improves timing and control for all combat techniques.",
    maxRanks: 8,
    baseCreditCost: 120,
    growthPerRank: 40,
    valuePerRank: 3,
    minPlayerLevel: 1,
    availablePlanetCodes: ["port-meridian", "ashen-reach"]
  },
  {
    code: "thruster-sync",
    attribute: "speed",
    displayName: "Thruster Sync",
    description: "Sharpens turn order and burst mobility.",
    maxRanks: 8,
    baseCreditCost: 130,
    growthPerRank: 42,
    valuePerRank: 3,
    minPlayerLevel: 1,
    availablePlanetCodes: ["port-meridian", "verdant-halo"]
  },
  {
    code: "fracture-payload",
    attribute: "damage",
    displayName: "Fracture Payload",
    description: "Pushes up raw damage output for faster clears.",
    maxRanks: 8,
    baseCreditCost: 145,
    growthPerRank: 48,
    valuePerRank: 4,
    minPlayerLevel: 2,
    availablePlanetCodes: ["port-meridian", "ashen-reach"]
  },
  {
    code: "finisher-coils",
    attribute: "critical_hit",
    displayName: "Finisher Coils",
    description: "Makes each critical hit land harder.",
    maxRanks: 6,
    baseCreditCost: 180,
    growthPerRank: 65,
    valuePerRank: 12,
    minPlayerLevel: 4,
    availablePlanetCodes: ["ashen-reach", "verdant-halo"]
  },
  {
    code: "hunter-instinct",
    attribute: "critical_chance",
    displayName: "Hunter Instinct",
    description: "Raises the chance of landing a critical strike.",
    maxRanks: 6,
    baseCreditCost: 175,
    growthPerRank: 58,
    valuePerRank: 2,
    minPlayerLevel: 4,
    availablePlanetCodes: ["ashen-reach", "verdant-halo"]
  },
  {
    code: "deflection-grid",
    attribute: "deflection",
    displayName: "Deflection Grid",
    description: "Turns part of incoming impact away from your monster.",
    maxRanks: 7,
    baseCreditCost: 155,
    growthPerRank: 52,
    valuePerRank: 3,
    minPlayerLevel: 3,
    availablePlanetCodes: ["port-meridian", "ashen-reach"]
  },
  {
    code: "targeting-suite",
    attribute: "accuracy",
    displayName: "Targeting Suite",
    description: "Boosts hit consistency against evasive opponents.",
    maxRanks: 6,
    baseCreditCost: 120,
    growthPerRank: 35,
    valuePerRank: 2,
    minPlayerLevel: 2,
    availablePlanetCodes: ["port-meridian", "verdant-halo"]
  },
  {
    code: "ghost-veils",
    attribute: "evasion",
    displayName: "Ghost Veils",
    description: "Teaches elusive footwork and harder-to-read movement.",
    maxRanks: 6,
    baseCreditCost: 170,
    growthPerRank: 50,
    valuePerRank: 2,
    minPlayerLevel: 5,
    availablePlanetCodes: ["verdant-halo"]
  },
  {
    code: "impact-dampers",
    attribute: "resilience",
    displayName: "Impact Dampers",
    description: "Reduces incoming control pressure and heavy hits.",
    maxRanks: 7,
    baseCreditCost: 165,
    growthPerRank: 54,
    valuePerRank: 3,
    minPlayerLevel: 4,
    availablePlanetCodes: ["ashen-reach", "verdant-halo"]
  },
  {
    code: "rebound-rigging",
    attribute: "counter",
    displayName: "Rebound Rigging",
    description: "Improves the odds of answering pressure with a counter.",
    maxRanks: 6,
    baseCreditCost: 195,
    growthPerRank: 62,
    valuePerRank: 2,
    minPlayerLevel: 6,
    availablePlanetCodes: ["ashen-reach", "verdant-halo"]
  },
  {
    code: "siphon-glands",
    attribute: "lifesteal",
    displayName: "Siphon Glands",
    description: "Recovers health from aggressive attacks.",
    maxRanks: 5,
    baseCreditCost: 210,
    growthPerRank: 70,
    valuePerRank: 2,
    minPlayerLevel: 7,
    availablePlanetCodes: ["verdant-halo"]
  }
];

const SPECIES_BASE_STATS: Record<string, CombatStatBlock> = {
  rookmite: createCombatStats({
    health: 118,
    skill: 12,
    speed: 10,
    damage: 13,
    critical_hit: 145,
    critical_chance: 4,
    deflection: 9,
    accuracy: 90,
    evasion: 3,
    resilience: 9,
    counter: 3,
    lifesteal: 0
  }),
  "volt-jackal": createCombatStats({
    health: 102,
    skill: 14,
    speed: 17,
    damage: 18,
    critical_hit: 160,
    critical_chance: 8,
    deflection: 4,
    accuracy: 94,
    evasion: 7,
    resilience: 5,
    counter: 3,
    lifesteal: 0
  }),
  gravemaw: createCombatStats({
    health: 135,
    skill: 13,
    speed: 8,
    damage: 15,
    critical_hit: 148,
    critical_chance: 4,
    deflection: 11,
    accuracy: 88,
    evasion: 2,
    resilience: 12,
    counter: 4,
    lifesteal: 0
  }),
  "ember-clast": createCombatStats({
    health: 110,
    skill: 13,
    speed: 12,
    damage: 19,
    critical_hit: 155,
    critical_chance: 6,
    deflection: 5,
    accuracy: 91,
    evasion: 4,
    resilience: 6,
    counter: 2,
    lifesteal: 0
  }),
  "mist-lynx": createCombatStats({
    health: 95,
    skill: 15,
    speed: 19,
    damage: 16,
    critical_hit: 158,
    critical_chance: 7,
    deflection: 3,
    accuracy: 95,
    evasion: 9,
    resilience: 4,
    counter: 3,
    lifesteal: 0
  }),
  "thorn-crawler": createCombatStats({
    health: 122,
    skill: 11,
    speed: 11,
    damage: 14,
    critical_hit: 146,
    critical_chance: 4,
    deflection: 8,
    accuracy: 89,
    evasion: 4,
    resilience: 10,
    counter: 4,
    lifesteal: 1
  }),
  "quarry-beetle": createCombatStats({
    health: 128,
    skill: 10,
    speed: 9,
    damage: 17,
    critical_hit: 150,
    critical_chance: 4,
    deflection: 10,
    accuracy: 88,
    evasion: 2,
    resilience: 11,
    counter: 3,
    lifesteal: 0
  }),
  "spore-howler": createCombatStats({
    health: 104,
    skill: 16,
    speed: 13,
    damage: 15,
    critical_hit: 152,
    critical_chance: 5,
    deflection: 5,
    accuracy: 93,
    evasion: 6,
    resilience: 7,
    counter: 2,
    lifesteal: 2
  })
};

const SPECIES_DEFAULT_ABILITIES: Record<string, string[]> = {
  rookmite: ["scrap-burst", "brace-shell"],
  "volt-jackal": ["static-pounce", "relay-feint"],
  gravemaw: ["mass-lock", "deflection-field"],
  "ember-clast": ["cinder-lance", "counter-rig"],
  "mist-lynx": ["mirage-rush", "relay-feint"],
  "thorn-crawler": ["thorn-bind", "brace-shell"],
  "quarry-beetle": ["scrap-burst", "counter-rig"],
  "spore-howler": ["verdant-siphon", "thorn-bind"]
};

const MONSTER_BUILD_SEEDS = new Map<string, MonsterBuildState>([
  [
    "monster-1",
    {
      abilityCodes: ["scrap-burst", "brace-shell"],
      upgrades: [
        {
          attribute: "health",
          rank: 1
        }
      ]
    }
  ],
  [
    "monster-2",
    {
      abilityCodes: ["static-pounce", "relay-feint", "mirage-rush"],
      upgrades: [
        {
          attribute: "speed",
          rank: 1
        },
        {
          attribute: "critical_chance",
          rank: 1
        }
      ]
    }
  ],
  [
    "monster-3",
    {
      abilityCodes: ["mass-lock", "deflection-field", "counter-rig"],
      upgrades: [
        {
          attribute: "deflection",
          rank: 2
        }
      ]
    }
  ]
]);

const GEAR_STAT_BONUSES: Record<string, Partial<CombatStatBlock>> = {
  "dockside-focus-core": {
    health: 22,
    resilience: 4,
    deflection: 2
  },
  "ion-fang-emitter": {
    damage: 8,
    accuracy: 4,
    critical_chance: 2
  },
  "basalt-plate-harness": {
    health: 16,
    deflection: 5,
    resilience: 5,
    speed: -1
  },
  "cinder-lance-blade": {
    damage: 10,
    critical_hit: 18,
    speed: 2
  },
  "mist-signal-charm": {
    speed: 4,
    evasion: 4,
    critical_chance: 2,
    accuracy: 2
  },
  "quarry-breaker-array": {
    damage: 12,
    deflection: 2,
    accuracy: 3
  },
  "spore-siphon-band": {
    lifesteal: 4,
    skill: 3,
    resilience: 2
  }
};

const BATTLE_ARCHETYPES: BattleArchetype[] = [
  {
    code: "dock-bruiser",
    displayName: "Dock Bruiser",
    speciesCode: "rookmite",
    role: "bulwark",
    aiProfile: "aggressive",
    statBias: {
      health: 14,
      deflection: 2,
      resilience: 2
    },
    abilityCodes: ["scrap-burst", "brace-shell"],
    tags: ["armor", "pressure"]
  },
  {
    code: "relay-duelist",
    displayName: "Relay Duelist",
    speciesCode: "volt-jackal",
    role: "striker",
    aiProfile: "tactical",
    statBias: {
      speed: 4,
      critical_chance: 2,
      damage: 2
    },
    abilityCodes: ["static-pounce", "relay-feint"],
    tags: ["speed", "critical"]
  },
  {
    code: "gravity-warden",
    displayName: "Gravity Warden",
    speciesCode: "gravemaw",
    role: "bulwark",
    aiProfile: "cautious",
    statBias: {
      health: 10,
      deflection: 3,
      resilience: 3
    },
    abilityCodes: ["mass-lock", "deflection-field"],
    tags: ["control", "guard"]
  },
  {
    code: "cinder-lancer",
    displayName: "Cinder Lancer",
    speciesCode: "ember-clast",
    role: "striker",
    aiProfile: "aggressive",
    statBias: {
      damage: 4,
      critical_hit: 10
    },
    abilityCodes: ["cinder-lance", "counter-rig"],
    tags: ["burst", "volatile"]
  },
  {
    code: "mist-stalker",
    displayName: "Mist Stalker",
    speciesCode: "mist-lynx",
    role: "saboteur",
    aiProfile: "disruptive",
    statBias: {
      speed: 5,
      evasion: 3,
      skill: 2
    },
    abilityCodes: ["mirage-rush", "relay-feint"],
    tags: ["evasion", "setup"]
  },
  {
    code: "thorn-sentinel",
    displayName: "Thorn Sentinel",
    speciesCode: "thorn-crawler",
    role: "support",
    aiProfile: "tactical",
    statBias: {
      health: 8,
      deflection: 2,
      lifesteal: 1
    },
    abilityCodes: ["thorn-bind", "brace-shell"],
    tags: ["bleed", "hold"]
  },
  {
    code: "quarry-breaker",
    displayName: "Quarry Breaker",
    speciesCode: "quarry-beetle",
    role: "balanced",
    aiProfile: "aggressive",
    statBias: {
      health: 6,
      damage: 3,
      resilience: 2
    },
    abilityCodes: ["scrap-burst", "counter-rig"],
    tags: ["impact", "counter"]
  },
  {
    code: "spore-hexer",
    displayName: "Spore Hexer",
    speciesCode: "spore-howler",
    role: "support",
    aiProfile: "disruptive",
    statBias: {
      skill: 4,
      accuracy: 2,
      lifesteal: 1
    },
    abilityCodes: ["verdant-siphon", "thorn-bind"],
    tags: ["drain", "debuff"]
  }
];

const PLANET_TRACKS: PlanetTrackDefinition[] = [
  {
    planetCode: "port-meridian",
    planetName: "Port Meridian",
    encounterType: "arena",
    trackCode: "dockline-circuit",
    trackName: "Dockline Circuit",
    baseMinLevel: 1,
    battleCount: 25,
    difficultyMultiplier: 1,
    rewardCreditsBase: 70,
    rewardExperienceBase: 45,
    allowedArchetypes: ["dock-bruiser", "relay-duelist", "thorn-sentinel"],
    commanderPool: ["Quartermaster Vale", "Rigger Sol", "Broker Fen", "Marshal Ivo"],
    dropItemCodes: ["scrap-metal", "wild-resin"],
    tags: ["starter", "arena", "dock"]
  },
  {
    planetCode: "port-meridian",
    planetName: "Port Meridian",
    encounterType: "wild",
    trackCode: "salvage-runs",
    trackName: "Salvage Runs",
    baseMinLevel: 1,
    battleCount: 25,
    difficultyMultiplier: 1.05,
    rewardCreditsBase: 80,
    rewardExperienceBase: 50,
    allowedArchetypes: ["dock-bruiser", "quarry-breaker", "spore-hexer"],
    commanderPool: ["Scout Dera", "Hauler Brix", "Picker Moss", "Runner Pell"],
    dropItemCodes: ["scrap-metal", "ancient-circuit"],
    tags: ["starter", "wild", "salvage"]
  },
  {
    planetCode: "port-meridian",
    planetName: "Port Meridian",
    encounterType: "rival",
    trackCode: "broker-duels",
    trackName: "Broker Duels",
    baseMinLevel: 2,
    battleCount: 25,
    difficultyMultiplier: 1.12,
    rewardCreditsBase: 95,
    rewardExperienceBase: 58,
    allowedArchetypes: ["relay-duelist", "mist-stalker", "gravity-warden"],
    commanderPool: ["Broker Lin", "Adept Roan", "Patron Kest", "Agent Vela"],
    dropItemCodes: ["wild-resin", "ancient-circuit"],
    tags: ["starter", "rival", "precision"]
  },
  {
    planetCode: "port-meridian",
    planetName: "Port Meridian",
    encounterType: "champion",
    trackCode: "harbor-crowns",
    trackName: "Harbor Crowns",
    baseMinLevel: 3,
    battleCount: 25,
    difficultyMultiplier: 1.18,
    rewardCreditsBase: 120,
    rewardExperienceBase: 70,
    allowedArchetypes: ["dock-bruiser", "relay-duelist", "gravity-warden"],
    commanderPool: ["Harbormaster Nyra", "Champion Dax", "Foreman Quill", "Captain Oren"],
    dropItemCodes: ["ancient-circuit"],
    tags: ["starter", "champion", "boss"]
  },
  {
    planetCode: "ashen-reach",
    planetName: "Ashen Reach",
    encounterType: "arena",
    trackCode: "cinder-pits",
    trackName: "Cinder Pits",
    baseMinLevel: 4,
    battleCount: 25,
    difficultyMultiplier: 1.24,
    rewardCreditsBase: 155,
    rewardExperienceBase: 90,
    allowedArchetypes: ["cinder-lancer", "gravity-warden", "quarry-breaker"],
    commanderPool: ["Pit Boss Kora", "Sponsor Halvek", "Runner Brask", "Scald Master Yune"],
    dropItemCodes: ["scrap-metal", "wild-resin"],
    tags: ["volcanic", "arena", "heavy"]
  },
  {
    planetCode: "ashen-reach",
    planetName: "Ashen Reach",
    encounterType: "wild",
    trackCode: "magma-sweeps",
    trackName: "Magma Sweeps",
    baseMinLevel: 5,
    battleCount: 25,
    difficultyMultiplier: 1.28,
    rewardCreditsBase: 165,
    rewardExperienceBase: 96,
    allowedArchetypes: ["cinder-lancer", "quarry-breaker", "spore-hexer"],
    commanderPool: ["Surveyor Kess", "Ravager Holt", "Miner Sera", "Scout Varn"],
    dropItemCodes: ["wild-resin", "ancient-circuit"],
    tags: ["volcanic", "wild", "hazard"]
  },
  {
    planetCode: "ashen-reach",
    planetName: "Ashen Reach",
    encounterType: "rival",
    trackCode: "sponsor-feuds",
    trackName: "Sponsor Feuds",
    baseMinLevel: 5,
    battleCount: 25,
    difficultyMultiplier: 1.34,
    rewardCreditsBase: 190,
    rewardExperienceBase: 104,
    allowedArchetypes: ["cinder-lancer", "relay-duelist", "mist-stalker"],
    commanderPool: ["Patron Voss", "Broker Aela", "Rival Hext", "Promoter Ilya"],
    dropItemCodes: ["ancient-circuit"],
    tags: ["volcanic", "rival", "critical"]
  },
  {
    planetCode: "ashen-reach",
    planetName: "Ashen Reach",
    encounterType: "champion",
    trackCode: "basalt-crowns",
    trackName: "Basalt Crowns",
    baseMinLevel: 6,
    battleCount: 25,
    difficultyMultiplier: 1.42,
    rewardCreditsBase: 225,
    rewardExperienceBase: 116,
    allowedArchetypes: ["cinder-lancer", "gravity-warden", "quarry-breaker"],
    commanderPool: ["Champion Serr", "Basalt King Thane", "Crucible Ada", "Warden Pyre"],
    dropItemCodes: ["ancient-circuit"],
    tags: ["volcanic", "champion", "elite"]
  },
  {
    planetCode: "verdant-halo",
    planetName: "Verdant Halo",
    encounterType: "arena",
    trackCode: "canopy-trials",
    trackName: "Canopy Trials",
    baseMinLevel: 7,
    battleCount: 25,
    difficultyMultiplier: 1.36,
    rewardCreditsBase: 205,
    rewardExperienceBase: 118,
    allowedArchetypes: ["mist-stalker", "thorn-sentinel", "spore-hexer"],
    commanderPool: ["Researcher Nima", "Tracker Vale", "Scout Anwen", "Warden Sy"],
    dropItemCodes: ["wild-resin", "ancient-circuit"],
    tags: ["verdant", "arena", "precision"]
  },
  {
    planetCode: "verdant-halo",
    planetName: "Verdant Halo",
    encounterType: "wild",
    trackCode: "fringe-hunts",
    trackName: "Fringe Hunts",
    baseMinLevel: 7,
    battleCount: 25,
    difficultyMultiplier: 1.4,
    rewardCreditsBase: 215,
    rewardExperienceBase: 124,
    allowedArchetypes: ["thorn-sentinel", "spore-hexer", "mist-stalker"],
    commanderPool: ["Tracker Loom", "Researcher Iri", "Ranger Pavo", "Hunter Tess"],
    dropItemCodes: ["wild-resin", "ancient-circuit"],
    tags: ["verdant", "wild", "rare"]
  },
  {
    planetCode: "verdant-halo",
    planetName: "Verdant Halo",
    encounterType: "rival",
    trackCode: "survey-feuds",
    trackName: "Survey Feuds",
    baseMinLevel: 8,
    battleCount: 25,
    difficultyMultiplier: 1.46,
    rewardCreditsBase: 235,
    rewardExperienceBase: 132,
    allowedArchetypes: ["mist-stalker", "relay-duelist", "spore-hexer"],
    commanderPool: ["Survey Chief Nyx", "Archivist Kade", "Broker Lumen", "Scout Oro"],
    dropItemCodes: ["ancient-circuit"],
    tags: ["verdant", "rival", "tactical"]
  },
  {
    planetCode: "verdant-halo",
    planetName: "Verdant Halo",
    encounterType: "champion",
    trackCode: "wild-crowns",
    trackName: "Wild Crowns",
    baseMinLevel: 9,
    battleCount: 25,
    difficultyMultiplier: 1.55,
    rewardCreditsBase: 270,
    rewardExperienceBase: 145,
    allowedArchetypes: ["mist-stalker", "thorn-sentinel", "spore-hexer", "gravity-warden"],
    commanderPool: ["Prime Speaker Eira", "Crown Beast Solon", "Mist Queen Vara", "Marshal Thorn"],
    dropItemCodes: ["ancient-circuit"],
    tags: ["verdant", "champion", "endurance"]
  }
];

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function createCombatStats(overrides: Partial<CombatStatBlock> = {}): CombatStatBlock {
  return {
    ...DEFAULT_COMBAT_STATS,
    ...overrides
  };
}

function roundStat(value: number): number {
  return Math.max(0, Math.round(value));
}

function scaleCombatStats(
  speciesCode: string,
  level: number,
  difficultyMultiplier: number,
  bias: Partial<CombatStatBlock>
): CombatStatBlock {
  const baseStats = SPECIES_BASE_STATS[speciesCode] ?? DEFAULT_COMBAT_STATS;
  const safeLevel = Math.max(1, level);
  const levelScalar = 1 + (safeLevel - 1) * 0.085;
  const healthScalar = 1 + (safeLevel - 1) * 0.11;

  return {
    health: roundStat((baseStats.health + (bias.health ?? 0)) * healthScalar * difficultyMultiplier),
    skill: roundStat((baseStats.skill + (bias.skill ?? 0)) * levelScalar),
    speed: roundStat((baseStats.speed + (bias.speed ?? 0)) * levelScalar),
    damage: roundStat((baseStats.damage + (bias.damage ?? 0)) * levelScalar),
    critical_hit: roundStat((baseStats.critical_hit + (bias.critical_hit ?? 0)) * (1 + (safeLevel - 1) * 0.018)),
    critical_chance: roundStat(
      (baseStats.critical_chance + (bias.critical_chance ?? 0)) * (1 + (safeLevel - 1) * 0.025)
    ),
    deflection: roundStat((baseStats.deflection + (bias.deflection ?? 0)) * (1 + (safeLevel - 1) * 0.04)),
    accuracy: roundStat((baseStats.accuracy + (bias.accuracy ?? 0)) * (1 + (safeLevel - 1) * 0.01)),
    evasion: roundStat((baseStats.evasion + (bias.evasion ?? 0)) * (1 + (safeLevel - 1) * 0.03)),
    resilience: roundStat((baseStats.resilience + (bias.resilience ?? 0)) * (1 + (safeLevel - 1) * 0.04)),
    counter: roundStat((baseStats.counter + (bias.counter ?? 0)) * (1 + (safeLevel - 1) * 0.025)),
    lifesteal: roundStat((baseStats.lifesteal + (bias.lifesteal ?? 0)) * (1 + (safeLevel - 1) * 0.02))
  };
}

function getSkillShopUpgradeCost(
  definition: SkillShopUpgradeDefinition,
  currentRank: number
): number {
  return Math.floor(
    definition.baseCreditCost + currentRank * definition.growthPerRank
  );
}

function getTotalSkillShopUpgradeCost(
  definition: SkillShopUpgradeDefinition,
  currentRank: number,
  ranksToBuy: number
): number {
  let totalCost = 0;

  for (let rankOffset = 0; rankOffset < ranksToBuy; rankOffset += 1) {
    totalCost += getSkillShopUpgradeCost(definition, currentRank + rankOffset);
  }

  return totalCost;
}

function applyAttributeUpgrades(
  baseStats: CombatStatBlock,
  definitions: SkillShopUpgradeDefinition[],
  upgrades: AttributeUpgradeState[]
): CombatStatBlock {
  const nextStats = {
    ...baseStats
  };

  for (const upgrade of upgrades) {
    const definition = definitions.find(
      (entry) => entry.attribute === upgrade.attribute
    );
    if (!definition || upgrade.rank <= 0) {
      continue;
    }

    const effectiveRank = Math.min(upgrade.rank, definition.maxRanks);
    nextStats[upgrade.attribute] += definition.valuePerRank * effectiveRank;
  }

  return nextStats;
}

function applyGearBonuses(
  baseStats: CombatStatBlock,
  equippedGear: GearInventoryEntry[]
): CombatStatBlock {
  const nextStats = {
    ...baseStats
  };

  for (const gear of equippedGear) {
    const bonusProfile = GEAR_STAT_BONUSES[gear.gearCode];
    if (!bonusProfile) {
      continue;
    }

    for (const [attribute, value] of Object.entries(bonusProfile) as Array<
      [CombatAttributeKey, number | undefined]
    >) {
      if (value == null) {
        continue;
      }

      nextStats[attribute] += value;
    }
  }

  return nextStats;
}

function normalizePositiveWholeNumber(
  value: number | undefined,
  fieldName: string
): number {
  if (value == null || !Number.isFinite(value) || value <= 0) {
    throw new DomainError(`${fieldName} must be a positive whole number.`);
  }

  return Math.floor(value);
}

function getArchetypeOrThrow(archetypeCode: string): BattleArchetype {
  const archetype = BATTLE_ARCHETYPES.find((entry) => entry.code === archetypeCode);
  if (!archetype) {
    throw new Error(`Unknown battle archetype: ${archetypeCode}`);
  }

  return archetype;
}

function getSpeciesAbilityCodes(speciesCode: string): string[] {
  return clone(SPECIES_DEFAULT_ABILITIES[speciesCode] ?? ["scrap-burst"]);
}

function createNpcBattleCatalog(): NpcBattleTemplate[] {
  const battles: NpcBattleTemplate[] = [];

  for (const track of PLANET_TRACKS) {
    for (let battleIndex = 1; battleIndex <= track.battleCount; battleIndex += 1) {
      const recommendedPlayerLevel =
        track.baseMinLevel + Math.floor((battleIndex - 1) / 4);
      const minPlayerLevel = Math.max(1, recommendedPlayerLevel - 1);
      const isMajorBossBattle =
        track.encounterType === "champion" && battleIndex % 5 === 0;
      const opponentCount =
        track.encounterType === "champion"
          ? 3
          : track.encounterType === "wild"
            ? 1 + ((battleIndex + 1) % 3)
            : 1 + (battleIndex % 2);
      const primaryArchetype = getArchetypeOrThrow(
        track.allowedArchetypes[(battleIndex - 1) % track.allowedArchetypes.length]
      );
      const commanderName =
        track.commanderPool[(battleIndex - 1) % track.commanderPool.length];
      const battleCode = `${track.planetCode}-${track.trackCode}-${String(
        battleIndex
      ).padStart(2, "0")}`;
      const opponents: NpcCombatantTemplate[] = [];

      for (let slotIndex = 0; slotIndex < opponentCount; slotIndex += 1) {
        const archetype = getArchetypeOrThrow(
          track.allowedArchetypes[
            (battleIndex + slotIndex) % track.allowedArchetypes.length
          ]
        );
        const level =
          recommendedPlayerLevel +
          slotIndex +
          (track.encounterType === "champion" ? 2 : 0);
        const isMajorBoss = isMajorBossBattle && slotIndex === 0;

        opponents.push({
          code: `${battleCode}-opponent-${slotIndex + 1}`,
          callsign: `${archetype.displayName} ${slotIndex + 1}`,
          speciesCode: archetype.speciesCode,
          level,
          role: archetype.role,
          aiProfile: archetype.aiProfile,
          isCollectable: !isMajorBoss,
          stats: scaleCombatStats(
            archetype.speciesCode,
            level,
            track.difficultyMultiplier + slotIndex * 0.04,
            archetype.statBias
          ),
          abilityCodes: clone(archetype.abilityCodes)
        });
      }

      battles.push({
        code: battleCode,
        planetCode: track.planetCode,
        planetName: track.planetName,
        encounterType: track.encounterType,
        trackCode: track.trackCode,
        trackName: track.trackName,
        battleIndex,
        name: `${track.trackName} ${String(battleIndex).padStart(2, "0")}`,
        npcCommanderName: commanderName,
        description: `${commanderName} leads a ${primaryArchetype.displayName.toLowerCase()} squad focused on ${primaryArchetype.tags.join(", ")} pressure.`,
        isMajorBossBattle,
        minPlayerLevel,
        recommendedPlayerLevel,
        tags: Array.from(new Set([...track.tags, ...primaryArchetype.tags])),
        opponents,
        rewards: {
          credits:
            track.rewardCreditsBase +
            battleIndex * 14 +
            opponentCount * 26 +
            recommendedPlayerLevel * 8,
          playerExperience:
            track.rewardExperienceBase +
            battleIndex * 9 +
            opponentCount * 12,
          guaranteedItemCodes: [
            track.dropItemCodes[(battleIndex - 1) % track.dropItemCodes.length]
          ],
          possibleGearCodes: [
            `${track.planetCode}-${track.trackCode}-weapon-${((battleIndex - 1) % 8) + 1}`,
            `${track.planetCode}-${track.trackCode}-trinket-${((battleIndex - 1) % 6) + 1}`
          ],
          possibleIngredientCodes: [
            `${track.planetCode}-ingredient-${((battleIndex - 1) % 10) + 1}`
          ],
          rareDropTableCode: isMajorBossBattle
            ? `${track.trackCode}-mythic-cache`
            : null
        }
      });
    }
  }

  return battles;
}

const NPC_BATTLES = createNpcBattleCatalog();

export class CombatService {
  private readonly monsterBuildState = new Map<string, MonsterBuildState>();

  constructor(
    private readonly economyService: EconomyService,
    private readonly factionService?: FactionService
  ) {
    for (const [monsterId, buildState] of MONSTER_BUILD_SEEDS.entries()) {
      this.monsterBuildState.set(monsterId, clone(buildState));
    }
  }

  getCatalogSummary(): {
    totalBattles: number;
    abilityTemplateCount: number;
  } {
    return {
      totalBattles: NPC_BATTLES.length,
      abilityTemplateCount: ABILITY_TEMPLATES.length
    };
  }

  getAbilityTemplate(abilityCode: string): CombatAbilityTemplate {
    const ability = ABILITY_TEMPLATES.find((entry) => entry.code === abilityCode);
    if (!ability) {
      throw new DomainError(`Unknown combat ability: ${abilityCode}`, 404);
    }

    return clone(ability);
  }

  getStateForPlayer(playerId: string): CombatStateSnapshot {
    const player = this.economyService.getPlayerAccount(playerId);
    const pricingContext = this.getPricingContext(player.id, player.currentPlanetCode);
    const monsters = this.economyService
      .getSnapshot()
      .monsters.filter((entry) => entry.ownerPlayerId === playerId);
    const shopOfferings = SKILL_SHOP_UPGRADES.filter((entry) =>
      entry.availablePlanetCodes.includes(player.currentPlanetCode)
    ).map((entry) => ({
      ...entry,
      unlockedForPlayer: player.playerLevel >= entry.minPlayerLevel
    }));

    return {
      player,
      totalNpcBattles: NPC_BATTLES.length,
      abilityTemplates: clone(ABILITY_TEMPLATES),
      featuredBattles: this.listNpcBattles(playerId, {
        planetCode: player.currentPlanetCode,
        limit: 6
      }).battles,
      skillShop: {
        currency: "credits",
        locationPlanetCode: player.currentPlanetCode,
        offerings: shopOfferings
      },
      monsterProfiles: monsters.map((monster) =>
        this.buildMonsterProfile(player, monster, shopOfferings, pricingContext)
      )
    };
  }

  getMonsterProfileForPlayer(
    playerId: string,
    monsterId: string
  ): MonsterCombatProfile {
    const player = this.economyService.getPlayerAccount(playerId);
    const pricingContext = this.getPricingContext(player.id, player.currentPlanetCode);
    const monster = this.getOwnedMonsterOrThrow(player.id, monsterId);
    const shopOfferings = SKILL_SHOP_UPGRADES.filter((entry) =>
      entry.availablePlanetCodes.includes(player.currentPlanetCode)
    ).map((entry) => ({
      ...entry,
      unlockedForPlayer: player.playerLevel >= entry.minPlayerLevel
    }));

    return this.buildMonsterProfile(player, monster, shopOfferings, pricingContext);
  }

  listNpcBattles(
    playerId: string,
    filters: ListNpcBattleFilters = {}
  ): NpcBattleCatalogPage {
    const player = this.economyService.getPlayerAccount(playerId);
    const offset = Math.max(0, filters.offset ?? 0);
    const limit = Math.min(100, Math.max(1, filters.limit ?? 25));
    const filteredBattles = NPC_BATTLES.filter((battle) => {
      if (filters.planetCode && battle.planetCode !== filters.planetCode) {
        return false;
      }

      if (filters.encounterType && battle.encounterType !== filters.encounterType) {
        return false;
      }

      return true;
    });
    const entries = filteredBattles.map((battle) => ({
      ...clone(battle),
      isUnlocked: battle.minPlayerLevel <= player.playerLevel
    }));

    return {
      totalBattles: NPC_BATTLES.length,
      filteredBattles: entries.length,
      unlockedBattles: entries.filter((entry) => entry.isUnlocked).length,
      offset,
      limit,
      battles: entries.slice(offset, offset + limit)
    };
  }

  getNpcBattleTemplateForPlayer(
    playerId: string,
    battleCode: string
  ): NpcBattleCatalogEntry {
    const player = this.economyService.getPlayerAccount(playerId);
    const battle = NPC_BATTLES.find((entry) => entry.code === battleCode);
    if (!battle) {
      throw new DomainError(`Unknown NPC battle: ${battleCode}`, 404);
    }

    if (battle.minPlayerLevel > player.playerLevel) {
      throw new DomainError(
        `Battle ${battle.name} requires player level ${battle.minPlayerLevel}.`,
        403
      );
    }

    return {
      ...clone(battle),
      isUnlocked: true
    };
  }

  purchaseSkillUpgrade(
    input: PurchaseSkillUpgradeInput
  ): SkillShopPurchaseResult {
    const player = this.economyService.getPlayerAccount(input.playerId);
    const monster = this.getOwnedMonsterOrThrow(player.id, input.monsterId);
    if (
      monster.inventoryStatus === "market_locked" ||
      monster.inventoryStatus === "trade_locked" ||
      monster.inventoryStatus === "retired"
    ) {
      throw new DomainError(
        "This monster is not available for skill shop upgrades right now."
      );
    }

    const definition = SKILL_SHOP_UPGRADES.find(
      (entry) => entry.code === input.upgradeCode
    );
    if (!definition) {
      throw new DomainError(`Unknown skill shop upgrade: ${input.upgradeCode}`, 404);
    }

    if (!definition.availablePlanetCodes.includes(player.currentPlanetCode)) {
      throw new DomainError(
        `Upgrade ${definition.displayName} is not sold on ${player.currentPlanetCode}.`
      );
    }

    if (player.playerLevel < definition.minPlayerLevel) {
      throw new DomainError(
        `${definition.displayName} requires player level ${definition.minPlayerLevel}.`
      );
    }

    const purchasedRanks = normalizePositiveWholeNumber(input.ranks ?? 1, "ranks");
    const buildState = this.getOrCreateMonsterBuildState(monster);
    const upgradeState = this.getOrCreateUpgradeState(buildState, definition.attribute);

    if (upgradeState.rank + purchasedRanks > definition.maxRanks) {
      throw new DomainError(
        `${definition.displayName} can only be upgraded to rank ${definition.maxRanks}.`
      );
    }

    const totalCost = getTotalSkillShopUpgradeCost(
      definition,
      upgradeState.rank,
      purchasedRanks
    );
    const pricingContext = this.getPricingContext(player.id, player.currentPlanetCode);
    const adjustedTotalCost = roundTradePrice(
      totalCost,
      pricingContext.skillShopPriceMultiplier
    );
    const updatedPlayer = this.economyService.spendCredits(player.id, adjustedTotalCost);
    upgradeState.rank += purchasedRanks;
    const shopOfferings = SKILL_SHOP_UPGRADES.filter((entry) =>
      entry.availablePlanetCodes.includes(updatedPlayer.currentPlanetCode)
    ).map((entry) => ({
      ...entry,
      unlockedForPlayer: updatedPlayer.playerLevel >= entry.minPlayerLevel
    }));
    const monsterProfile = this.buildMonsterProfile(
      updatedPlayer,
      monster,
      shopOfferings,
      pricingContext
    );

    return {
      purchase: {
        monsterId: monster.id,
        upgradeCode: definition.code,
        attribute: definition.attribute,
        purchasedRanks,
        creditsSpent: adjustedTotalCost,
        remainingCredits: updatedPlayer.credits,
        newRank: upgradeState.rank
      },
      player: updatedPlayer,
      monsterProfile
    };
  }

  private buildMonsterProfile(
    player: PlayerAccount,
    monster: MonsterInventoryEntry,
    shopOfferings: SkillShopOfferingView[],
    pricingContext: CombatPricingContext
  ): MonsterCombatProfile {
    const buildState = this.getOrCreateMonsterBuildState(monster);
    const baseStats = scaleCombatStats(monster.speciesCode, monster.level, 1, {});
    const equippedGear = this.getEquippedGearForMonster(player.id, monster.id);
    const upgradedStats = applyAttributeUpgrades(
      baseStats,
      SKILL_SHOP_UPGRADES,
      buildState.upgrades
    );
    const effectiveStats = applyGearBonuses(upgradedStats, equippedGear);

    return {
      monsterId: monster.id,
      ownerPlayerId: monster.ownerPlayerId,
      speciesCode: monster.speciesCode,
      nickname: monster.nickname,
      level: monster.level,
      baseStats,
      effectiveStats,
      abilityCodes: clone(buildState.abilityCodes),
      upgrades: clone(buildState.upgrades),
      equippedGear: equippedGear.map((gear) => ({
        id: gear.id,
        gearCode: gear.gearCode,
        slot: gear.slot
      })),
      availableUpgrades: shopOfferings.map((definition) =>
        this.createUpgradeOption(player, buildState, definition, pricingContext)
      )
    };
  }

  private createUpgradeOption(
    player: PlayerAccount,
    buildState: MonsterBuildState,
    definition: SkillShopUpgradeDefinition,
    pricingContext: CombatPricingContext
  ): MonsterUpgradeOption {
    const currentRank =
      buildState.upgrades.find((entry) => entry.attribute === definition.attribute)
        ?.rank ?? 0;
    const isMaxed = currentRank >= definition.maxRanks;
    const nextCost = isMaxed
      ? null
      : roundTradePrice(
          getSkillShopUpgradeCost(definition, currentRank),
          pricingContext.skillShopPriceMultiplier
        );
    let blockedReason: string | null = null;

    if (player.playerLevel < definition.minPlayerLevel) {
      blockedReason = `Requires player level ${definition.minPlayerLevel}.`;
    } else if (isMaxed) {
      blockedReason = "Max rank reached.";
    } else if (nextCost != null && player.credits < nextCost) {
      blockedReason = "Not enough credits.";
    }

    return {
      code: definition.code,
      attribute: definition.attribute,
      displayName: definition.displayName,
      description: definition.description,
      currentRank,
      maxRanks: definition.maxRanks,
      nextRankCreditCost: nextCost,
      nextRankValue: isMaxed ? null : definition.valuePerRank,
      availableNow: blockedReason == null,
      blockedReason
    };
  }

  private getOwnedMonsterOrThrow(
    playerId: string,
    monsterId: string
  ): MonsterInventoryEntry {
    const monster = this.economyService
      .getSnapshot()
      .monsters.find((entry) => entry.id === monsterId);
    if (!monster) {
      throw new DomainError(`Unknown monster: ${monsterId}`, 404);
    }

    if (monster.ownerPlayerId !== playerId) {
      throw new DomainError("Player does not own this monster.", 403);
    }

    return monster;
  }

  private getOrCreateMonsterBuildState(monster: MonsterInventoryEntry): MonsterBuildState {
    const existing = this.monsterBuildState.get(monster.id);
    if (existing) {
      return existing;
    }

    const created: MonsterBuildState = {
      abilityCodes: getSpeciesAbilityCodes(monster.speciesCode),
      upgrades: []
    };
    this.monsterBuildState.set(monster.id, created);
    return created;
  }

  private getEquippedGearForMonster(
    playerId: string,
    monsterId: string
  ): GearInventoryEntry[] {
    return this.economyService
      .getSnapshot()
      .gear.filter(
        (entry) =>
          entry.ownerPlayerId === playerId &&
          entry.equippedMonsterId === monsterId &&
          entry.inventoryStatus === "equipped"
      );
  }

  private getOrCreateUpgradeState(
    buildState: MonsterBuildState,
    attribute: CombatAttributeKey
  ): AttributeUpgradeState {
    const existing = buildState.upgrades.find((entry) => entry.attribute === attribute);
    if (existing) {
      return existing;
    }

    const created: AttributeUpgradeState = {
      attribute,
      rank: 0
    };
    buildState.upgrades.push(created);
    return created;
  }

  private getPricingContext(playerId: string, planetCode: string): CombatPricingContext {
    return {
      skillShopPriceMultiplier:
        this.factionService?.getTradeTermsForPlayer(playerId, planetCode)
          .skillShopPriceMultiplier ?? 1
    };
  }
}

export function createCombatService(
  economyService: EconomyService,
  factionService?: FactionService
): CombatService {
  return new CombatService(economyService, factionService);
}
