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

export interface PlayerFactionOption {
  code: PlayerFactionCode;
  name: string;
  description: string;
  perks: string[];
  pressurePoints: string[];
}

export interface NpcFactionSummary {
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

export interface FactionStatePayloadShape {
  player: {
    id: string;
    username: string;
    factionCode: PlayerFactionCode | null;
    factionName: string | null;
  };
  canSelectFaction: boolean;
  availablePlayerFactions: PlayerFactionOption[];
  npcFactions: NpcFactionSummary[];
  reputations: FactionReputationView[];
  currentPlanetTradeTerms: PlanetTradeTerms;
}
