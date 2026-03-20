import { DomainError } from "./DomainError.js";
import type { EconomyService, PlayerAccount } from "./economy.js";
import { starterPlanets } from "../gameData.js";

export type PlayerFactionCode =
  | "pirates"
  | "corps"
  | "industrial"
  | "commercial"
  | "military"
  | "civilian";

export type NpcFactionCode =
  | "meridian-trade-union"
  | "ashen-foundry-league"
  | "halo-wardens"
  | "black-flag-cartel"
  | "orbital-corporate-board"
  | "frontier-defense-command"
  | "salvager-coalition"
  | "arena-syndicate";

export type ReputationTier =
  | "hostile"
  | "suspicious"
  | "neutral"
  | "favored"
  | "trusted"
  | "allied";

export interface PlayerFactionDefinition {
  code: PlayerFactionCode;
  name: string;
  description: string;
  perks: string[];
  pressurePoints: string[];
}

export interface NpcFactionDefinition {
  code: NpcFactionCode;
  name: string;
  description: string;
  friendFactionCodes: NpcFactionCode[];
  enemyFactionCodes: NpcFactionCode[];
}

export interface FactionReputationView {
  factionCode: NpcFactionCode;
  factionName: string;
  standingScore: number;
  trustScore: number;
  reputationTier: ReputationTier;
  negotiationRating: number;
  buyPriceMultiplier: number;
  sellPriceMultiplier: number;
  summary: string;
}

export interface PlanetTradeTerms {
  planetCode: string;
  authorityFactionCode: NpcFactionCode;
  authorityFactionName: string;
  standingScore: number;
  trustScore: number;
  reputationTier: ReputationTier;
  negotiationRating: number;
  buyPriceMultiplier: number;
  sellPriceMultiplier: number;
  skillShopPriceMultiplier: number;
  craftingPriceMultiplier: number;
  marketBrokerFeePercent: number;
  marketPurchaseFeePercent: number;
  summary: string;
}

export interface FactionStateSnapshot {
  player: {
    id: string;
    username: string;
    factionCode: PlayerFactionCode | null;
    factionName: string | null;
  };
  canSelectFaction: boolean;
  availablePlayerFactions: PlayerFactionDefinition[];
  npcFactions: NpcFactionDefinition[];
  reputations: FactionReputationView[];
  currentPlanetTradeTerms: PlanetTradeTerms;
}

export interface SelectPlayerFactionResult {
  player: PlayerAccount;
  faction: PlayerFactionDefinition;
  state: FactionStateSnapshot;
}

interface PlayerFactionMemory {
  reputationDeltaByNpcFaction: Map<NpcFactionCode, number>;
  trustDeltaByNpcFaction: Map<NpcFactionCode, number>;
}

const PLAYER_FACTIONS: PlayerFactionDefinition[] = [
  {
    code: "pirates",
    name: "Pirates",
    description: "Fast-money raiders with black-market pull and hostile patrol records.",
    perks: ["Sharper black-market leverage", "Stronger cartel introductions"],
    pressurePoints: ["Security forces distrust you", "Lawful brokers charge harder"]
  },
  {
    code: "corps",
    name: "Corps",
    description: "Licensed operators backed by private boards, contracts, and deep capital.",
    perks: ["Better corporate rates", "Safer access to lawful infrastructure"],
    pressurePoints: ["Pirate factions undercut you", "Civilians may see you as extractive"]
  },
  {
    code: "industrial",
    name: "Industrial",
    description: "Factory-linked haulers and forge crews who specialize in production worlds.",
    perks: ["Cheaper fabrication", "Better standing with foundries and salvagers"],
    pressurePoints: ["Less welcome in pure luxury markets", "Pirates still pressure shipments"]
  },
  {
    code: "commercial",
    name: "Commercial",
    description: "Broker captains focused on trade routes, pricing spreads, and marketplace reach.",
    perks: ["Best negotiation leverage", "Lower broker friction on open markets"],
    pressurePoints: ["Pirates target your routes", "Military factions watch your neutrality"]
  },
  {
    code: "military",
    name: "Military",
    description: "Disciplined convoy escorts and strike crews tied to defense commands.",
    perks: ["Trusted by patrols", "Better access to secure worlds and armories"],
    pressurePoints: ["Cartels hate your presence", "Entertainment syndicates keep distance"]
  },
  {
    code: "civilian",
    name: "Civilian",
    description: "Independent crews, settlers, and frontier responders with broad social goodwill.",
    perks: ["Higher trust on frontier worlds", "Flexible diplomacy with neutral hubs"],
    pressurePoints: ["Less clout with hardline boards", "Limited pull in outlaw ports"]
  }
];

const NPC_FACTIONS: NpcFactionDefinition[] = [
  {
    code: "meridian-trade-union",
    name: "Meridian Trade Union",
    description: "The brokers and dock unions that control Port Meridian tariffs and trader access.",
    friendFactionCodes: ["orbital-corporate-board", "arena-syndicate"],
    enemyFactionCodes: ["black-flag-cartel"]
  },
  {
    code: "ashen-foundry-league",
    name: "Ashen Foundry League",
    description: "Factory houses, weapon forges, and industrial combines on Ashen Reach.",
    friendFactionCodes: ["salvager-coalition", "orbital-corporate-board"],
    enemyFactionCodes: ["black-flag-cartel"]
  },
  {
    code: "halo-wardens",
    name: "Halo Wardens",
    description: "Conservation marshals and expedition stewards operating around Verdant Halo.",
    friendFactionCodes: ["frontier-defense-command", "salvager-coalition"],
    enemyFactionCodes: ["black-flag-cartel"]
  },
  {
    code: "black-flag-cartel",
    name: "Black Flag Cartel",
    description: "Raiders, smugglers, and shadow markets moving contraband across frontier lanes.",
    friendFactionCodes: ["arena-syndicate"],
    enemyFactionCodes: [
      "meridian-trade-union",
      "orbital-corporate-board",
      "frontier-defense-command",
      "halo-wardens"
    ]
  },
  {
    code: "orbital-corporate-board",
    name: "Orbital Corporate Board",
    description: "The high-capital corporate houses underwriting lawful expansion and logistics.",
    friendFactionCodes: ["meridian-trade-union", "ashen-foundry-league"],
    enemyFactionCodes: ["black-flag-cartel"]
  },
  {
    code: "frontier-defense-command",
    name: "Frontier Defense Command",
    description: "Patrol fleets and security task forces policing convoy space and known warzones.",
    friendFactionCodes: ["halo-wardens", "meridian-trade-union"],
    enemyFactionCodes: ["black-flag-cartel", "arena-syndicate"]
  },
  {
    code: "salvager-coalition",
    name: "Salvager Coalition",
    description: "Independent scrap crews, miners, and reclaimers selling parts into industrial worlds.",
    friendFactionCodes: ["ashen-foundry-league", "halo-wardens"],
    enemyFactionCodes: []
  },
  {
    code: "arena-syndicate",
    name: "Arena Syndicate",
    description: "Promoters, handlers, and spectacle brokers who monetize monster combat circuits.",
    friendFactionCodes: ["meridian-trade-union", "black-flag-cartel"],
    enemyFactionCodes: ["frontier-defense-command"]
  }
];

const PLAYER_TO_NPC_AFFINITY: Record<
  PlayerFactionCode,
  Record<NpcFactionCode, number>
> = {
  pirates: {
    "meridian-trade-union": -3,
    "ashen-foundry-league": -1,
    "halo-wardens": -2,
    "black-flag-cartel": 3,
    "orbital-corporate-board": -3,
    "frontier-defense-command": -3,
    "salvager-coalition": 1,
    "arena-syndicate": 2
  },
  corps: {
    "meridian-trade-union": 2,
    "ashen-foundry-league": 1,
    "halo-wardens": -1,
    "black-flag-cartel": -3,
    "orbital-corporate-board": 3,
    "frontier-defense-command": 1,
    "salvager-coalition": -1,
    "arena-syndicate": 0
  },
  industrial: {
    "meridian-trade-union": 1,
    "ashen-foundry-league": 3,
    "halo-wardens": -1,
    "black-flag-cartel": -1,
    "orbital-corporate-board": 1,
    "frontier-defense-command": 0,
    "salvager-coalition": 2,
    "arena-syndicate": 1
  },
  commercial: {
    "meridian-trade-union": 3,
    "ashen-foundry-league": 1,
    "halo-wardens": 0,
    "black-flag-cartel": -2,
    "orbital-corporate-board": 2,
    "frontier-defense-command": 0,
    "salvager-coalition": 1,
    "arena-syndicate": 1
  },
  military: {
    "meridian-trade-union": 1,
    "ashen-foundry-league": 0,
    "halo-wardens": 2,
    "black-flag-cartel": -3,
    "orbital-corporate-board": 0,
    "frontier-defense-command": 3,
    "salvager-coalition": -1,
    "arena-syndicate": -1
  },
  civilian: {
    "meridian-trade-union": 1,
    "ashen-foundry-league": 0,
    "halo-wardens": 2,
    "black-flag-cartel": -2,
    "orbital-corporate-board": -1,
    "frontier-defense-command": 1,
    "salvager-coalition": 2,
    "arena-syndicate": 0
  }
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.max(minimum, Math.min(maximum, value));
}

function roundMultiplier(value: number): number {
  return Math.round(value * 1000) / 1000;
}

export function roundTradePrice(basePrice: number, multiplier: number): number {
  return Math.max(1, Math.round(basePrice * multiplier));
}

function formatMultiplier(multiplier: number, positiveLabel: string, negativeLabel: string): string {
  const percentage = Math.round(Math.abs((multiplier - 1) * 100));
  if (percentage === 0) {
    return "flat rates";
  }

  return multiplier < 1
    ? `${percentage}% ${positiveLabel}`
    : `${percentage}% ${negativeLabel}`;
}

function getReputationTier(score: number): ReputationTier {
  if (score < 20) {
    return "hostile";
  }

  if (score < 40) {
    return "suspicious";
  }

  if (score < 60) {
    return "neutral";
  }

  if (score < 75) {
    return "favored";
  }

  if (score < 90) {
    return "trusted";
  }

  return "allied";
}

function getFactionDefinitionOrThrow(
  factionCode: PlayerFactionCode
): PlayerFactionDefinition;
function getFactionDefinitionOrThrow(
  factionCode: NpcFactionCode
): NpcFactionDefinition;
function getFactionDefinitionOrThrow(
  factionCode: PlayerFactionCode | NpcFactionCode
) {
  const playerFaction = PLAYER_FACTIONS.find((entry) => entry.code === factionCode);
  if (playerFaction) {
    return playerFaction;
  }

  const npcFaction = NPC_FACTIONS.find((entry) => entry.code === factionCode);
  if (npcFaction) {
    return npcFaction;
  }

  throw new DomainError(`Unknown faction: ${factionCode}`, 404);
}

export class FactionService {
  private readonly memoryByPlayer = new Map<string, PlayerFactionMemory>();

  constructor(private readonly economyService: EconomyService) {}

  getStateForPlayer(playerId: string): FactionStateSnapshot {
    const player = this.economyService.getPlayerAccount(playerId);

    return {
      player: {
        id: player.id,
        username: player.username,
        factionCode: player.factionCode,
        factionName: player.factionCode
          ? getFactionDefinitionOrThrow(player.factionCode).name
          : null
      },
      canSelectFaction: player.factionCode == null,
      availablePlayerFactions: clone(PLAYER_FACTIONS),
      npcFactions: clone(NPC_FACTIONS),
      reputations: NPC_FACTIONS.map((faction) =>
        this.buildReputationView(player, faction.code)
      ).sort((left, right) => right.standingScore - left.standingScore),
      currentPlanetTradeTerms: this.getTradeTermsForPlayer(playerId, player.currentPlanetCode)
    };
  }

  selectPlayerFaction(
    playerId: string,
    factionCode: PlayerFactionCode
  ): SelectPlayerFactionResult {
    const player = this.economyService.getPlayerAccount(playerId);
    const faction = getFactionDefinitionOrThrow(factionCode);

    if (player.factionCode && player.factionCode !== factionCode) {
      throw new DomainError(
        `Player already chose ${getFactionDefinitionOrThrow(player.factionCode).name}.`,
        409
      );
    }

    if (!player.factionCode) {
      this.economyService.setPlayerFaction(playerId, factionCode);
      const memory = this.getOrCreateMemory(playerId);
      for (const npcFaction of NPC_FACTIONS) {
        const affinity = this.getAffinity(factionCode, npcFaction.code);
        memory.reputationDeltaByNpcFaction.set(npcFaction.code, affinity * 2);
        memory.trustDeltaByNpcFaction.set(npcFaction.code, affinity);
      }
    }

    return {
      player: this.economyService.getPlayerAccount(playerId),
      faction: clone(faction),
      state: this.getStateForPlayer(playerId)
    };
  }

  getTradeTermsForPlayer(playerId: string, planetCode?: string): PlanetTradeTerms {
    const player = this.economyService.getPlayerAccount(playerId);
    const effectivePlanetCode = planetCode ?? player.currentPlanetCode;
    const authorityFaction = this.getPlanetAuthorityForPlanet(effectivePlanetCode);
    const reputation = this.buildReputationView(player, authorityFaction.code);
    const skillShopPriceMultiplier = roundMultiplier(
      clamp(reputation.buyPriceMultiplier * 0.97, 0.76, 1.16)
    );
    const craftingPriceMultiplier = roundMultiplier(
      clamp(reputation.buyPriceMultiplier * 0.95, 0.74, 1.14)
    );
    const marketBrokerFeePercent = clamp(
      Math.round(6 - (reputation.standingScore - 50) * 0.08 - (reputation.trustScore - 50) * 0.04),
      1,
      12
    );
    const marketPurchaseFeePercent = clamp(
      Math.round(4 - (reputation.standingScore - 50) * 0.05 - (reputation.negotiationRating - 50) * 0.03),
      0,
      9
    );
    const factionLabel = player.factionCode
      ? getFactionDefinitionOrThrow(player.factionCode).name
      : "Unaligned";

    return {
      planetCode: effectivePlanetCode,
      authorityFactionCode: authorityFaction.code,
      authorityFactionName: authorityFaction.name,
      standingScore: reputation.standingScore,
      trustScore: reputation.trustScore,
      reputationTier: reputation.reputationTier,
      negotiationRating: reputation.negotiationRating,
      buyPriceMultiplier: reputation.buyPriceMultiplier,
      sellPriceMultiplier: reputation.sellPriceMultiplier,
      skillShopPriceMultiplier,
      craftingPriceMultiplier,
      marketBrokerFeePercent,
      marketPurchaseFeePercent,
      summary: `${authorityFaction.name} classify ${factionLabel} traders as ${reputation.reputationTier}. Vendors are offering ${formatMultiplier(
        reputation.buyPriceMultiplier,
        "cheaper purchase rates",
        "higher purchase rates"
      )}, with broker fees at ${marketBrokerFeePercent}%.`
    };
  }

  adjustReputation(
    playerId: string,
    factionCode: NpcFactionCode,
    options: {
      reputationDelta?: number;
      trustDelta?: number;
    }
  ) {
    const memory = this.getOrCreateMemory(playerId);
    if (options.reputationDelta) {
      memory.reputationDeltaByNpcFaction.set(
        factionCode,
        (memory.reputationDeltaByNpcFaction.get(factionCode) ?? 0) + options.reputationDelta
      );
    }

    if (options.trustDelta) {
      memory.trustDeltaByNpcFaction.set(
        factionCode,
        (memory.trustDeltaByNpcFaction.get(factionCode) ?? 0) + options.trustDelta
      );
    }
  }

  getPlanetAuthorityForPlanet(planetCode: string): NpcFactionDefinition {
    const planet = starterPlanets.find((entry) => entry.code === planetCode);
    if (!planet) {
      throw new DomainError(`Unknown planet for faction authority: ${planetCode}`, 404);
    }

    return clone(getFactionDefinitionOrThrow(planet.authorityFactionCode));
  }

  private buildReputationView(
    player: PlayerAccount,
    factionCode: NpcFactionCode
  ): FactionReputationView {
    const faction = getFactionDefinitionOrThrow(factionCode);
    const memory = this.getOrCreateMemory(player.id);
    const affinity = this.getAffinity(player.factionCode, factionCode);
    const standingScore = clamp(
      50 + affinity * 11 + (memory.reputationDeltaByNpcFaction.get(factionCode) ?? 0),
      0,
      100
    );
    const trustScore = clamp(
      50 + affinity * 9 + (memory.trustDeltaByNpcFaction.get(factionCode) ?? 0),
      0,
      100
    );
    const negotiationRating = clamp(
      Math.round(50 + affinity * 8 + (standingScore - 50) * 0.45 + (trustScore - 50) * 0.3),
      0,
      100
    );
    const reputationTier = getReputationTier(standingScore);
    const buyPriceMultiplier = roundMultiplier(
      clamp(1 - (standingScore - 50) * 0.004 - (trustScore - 50) * 0.002, 0.78, 1.18)
    );
    const sellPriceMultiplier = roundMultiplier(
      clamp(1 + (standingScore - 50) * 0.0025 + (trustScore - 50) * 0.0015, 0.76, 1.16)
    );

    return {
      factionCode,
      factionName: faction.name,
      standingScore,
      trustScore,
      reputationTier,
      negotiationRating,
      buyPriceMultiplier,
      sellPriceMultiplier,
      summary: `${faction.name}: ${reputationTier} standing, ${formatMultiplier(
        buyPriceMultiplier,
        "buy rates",
        "buy rates"
      )}, ${formatMultiplier(sellPriceMultiplier, "better sell rates", "weaker sell rates")}.`
    };
  }

  private getAffinity(
    playerFactionCode: PlayerFactionCode | null,
    npcFactionCode: NpcFactionCode
  ): number {
    if (!playerFactionCode) {
      return 0;
    }

    return PLAYER_TO_NPC_AFFINITY[playerFactionCode][npcFactionCode] ?? 0;
  }

  private getOrCreateMemory(playerId: string): PlayerFactionMemory {
    const existing = this.memoryByPlayer.get(playerId);
    if (existing) {
      return existing;
    }

    const created: PlayerFactionMemory = {
      reputationDeltaByNpcFaction: new Map(),
      trustDeltaByNpcFaction: new Map()
    };
    this.memoryByPlayer.set(playerId, created);
    return created;
  }
}

export function createFactionService(economyService: EconomyService): FactionService {
  return new FactionService(economyService);
}
