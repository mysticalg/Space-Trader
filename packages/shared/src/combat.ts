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

export interface MonsterCombatProfile {
  monsterId: string;
  ownerPlayerId: string;
  speciesCode: string;
  level: number;
  baseStats: CombatStatBlock;
  effectiveStats: CombatStatBlock;
  abilityCodes: string[];
  upgrades: AttributeUpgradeState[];
}

export interface MonsterUpgradeOption {
  code: string;
  attribute: CombatAttributeKey;
  displayName: string;
  currentRank: number;
  maxRanks: number;
  nextRankCreditCost: number | null;
  nextRankValue: number | null;
  availableNow: boolean;
  blockedReason: string | null;
}

export interface SkillShopPurchaseReceipt {
  monsterId: string;
  upgradeCode: string;
  attribute: CombatAttributeKey;
  purchasedRanks: number;
  creditsSpent: number;
  remainingCredits: number;
}

export const DEFAULT_COMBAT_STATS: CombatStatBlock = {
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

export function createCombatStats(
  overrides: Partial<CombatStatBlock> = {}
): CombatStatBlock {
  return {
    ...DEFAULT_COMBAT_STATS,
    ...overrides
  };
}

export function getSkillShopUpgradeCost(
  definition: SkillShopUpgradeDefinition,
  currentRank: number
): number {
  return Math.floor(
    definition.baseCreditCost + currentRank * definition.growthPerRank
  );
}

export function getTotalSkillShopUpgradeCost(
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

export function applyAttributeUpgrades(
  baseStats: CombatStatBlock,
  definitions: SkillShopUpgradeDefinition[],
  upgrades: AttributeUpgradeState[]
): CombatStatBlock {
  const nextStats = { ...baseStats };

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
