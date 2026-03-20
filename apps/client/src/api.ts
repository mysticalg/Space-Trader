export interface HealthPayload {
  status: string;
  checkedAt: string;
  auth: {
    loginRequired: boolean;
    offlinePlaySupported: boolean;
  };
  combat: {
    totalBattles: number;
    abilityTemplateCount: number;
  };
  crafting: {
    cookingLocation: string;
    factoryForgingEnabled: boolean;
  };
}

export interface TradeTermsPayload {
  planetCode: string;
  authorityFactionCode: string;
  authorityFactionName: string;
  standingScore: number;
  trustScore: number;
  reputationTier: string;
  negotiationRating: number;
  buyPriceMultiplier: number;
  sellPriceMultiplier: number;
  skillShopPriceMultiplier: number;
  craftingPriceMultiplier: number;
  marketBrokerFeePercent: number;
  marketPurchaseFeePercent: number;
  summary: string;
}

export interface AuthSessionPayload {
  session: {
    token: string;
    playerId: string;
    username: string;
    createdAt: string;
    expiresAt: string;
  };
}

export interface EconomyStatePayload {
  state: {
    players: Array<{
      id: string;
      username: string;
      playerLevel: number;
      credits: number;
      currentPlanetCode: string;
      factionCode: string | null;
    }>;
    monsters: Array<{
      id: string;
      ownerPlayerId: string;
      speciesCode: string;
      nickname: string | null;
      level: number;
      inventoryStatus: string;
    }>;
    gear: Array<{
      id: string;
      ownerPlayerId: string;
      gearCode: string;
      slot: string;
      inventoryStatus: string;
      equippedMonsterId: string | null;
      quantity: number;
    }>;
    inventoryItems: Array<{
      id: string;
      playerId: string;
      itemCode: string;
      quantity: number;
      reservedQuantity: number;
    }>;
    marketListings: Array<{
      id: string;
      sellerPlayerId: string;
      listingType: string;
      assetType: "monster" | "gear" | "item";
      monsterInstanceId: string | null;
      gearInstanceId: string | null;
      inventoryItemId: string | null;
      listedQuantity: number | null;
      fixedPriceCredits: number | null;
      startingBidCredits: number | null;
      buyoutPriceCredits: number | null;
      status: "active" | "sold" | "cancelled" | "expired";
      buyerPlayerId: string | null;
      createdAt: string;
      updatedAt: string;
    }>;
  };
  tradeTerms: TradeTermsPayload;
}

export interface TravelStatePayload {
  player: {
    id: string;
    username: string;
    playerLevel: number;
    credits: number;
    currentPlanetCode: string;
    factionCode: string | null;
  };
  currentPlanetTradeTerms: TradeTermsPayload;
  planets: Array<{
    code: string;
    name: string;
    minLevel: number;
    role: string;
    authorityFactionCode: string;
    authorityFactionName: string;
    isCurrent: boolean;
    isUnlocked: boolean;
    buyPriceMultiplier: number;
    marketBrokerFeePercent: number;
    blockedReason: string | null;
  }>;
}

export interface CombatStatePayload {
  state: {
    player: {
      id: string;
      username: string;
      playerLevel: number;
      credits: number;
      currentPlanetCode: string;
      factionCode: string | null;
    };
    totalNpcBattles: number;
    featuredBattles: Array<{
      code: string;
      name: string;
      npcCommanderName: string;
      encounterType: string;
      recommendedPlayerLevel: number;
      isMajorBossBattle: boolean;
      rewards: {
        credits: number;
        guaranteedItemCodes: string[];
        possibleGearCodes: string[];
        rareDropTableCode: string | null;
      };
    }>;
    monsterProfiles: Array<{
      monsterId: string;
      speciesCode: string;
      nickname: string | null;
      level: number;
      abilityCodes: string[];
      effectiveStats: Record<string, number>;
      equippedGear: Array<{
        id: string;
        gearCode: string;
        slot: string;
      }>;
      availableUpgrades: Array<{
        code: string;
        displayName: string;
        currentRank: number;
        maxRanks: number;
        nextRankCreditCost: number | null;
        availableNow: boolean;
        blockedReason: string | null;
      }>;
    }>;
  };
  tradeTerms: TradeTermsPayload;
}

export interface BattleActorPayload {
  id: string;
  name: string;
  speciesCode: string;
  level: number;
  maxHealth: number;
  currentHealth: number;
  stats: Record<string, number>;
  abilityCodes: string[];
}

export interface BattleSession {
  id: string;
  playerId: string;
  battleCode: string;
  battleName: string;
  monsterId: string;
  status: "active" | "won" | "lost" | "forfeited";
  turn: number;
  currentEnemyIndex: number;
  playerCombatant: BattleActorPayload;
  enemies: BattleActorPayload[];
  currentEnemy: BattleActorPayload;
  log: Array<{
    turn: number;
    message: string;
  }>;
  rewards: {
    credits: number;
    itemCodes: string[];
    gearCodes: string[];
  } | null;
}

export interface BattleSessionPayload {
  session: BattleSession | null;
}

export interface CraftingStatePayload {
  state: {
    player: {
      id: string;
      username: string;
      playerLevel: number;
      credits: number;
      currentPlanetCode: string;
      factionCode: string | null;
    };
    recipes: Array<{
      code: string;
      name: string;
      stationType: "factory" | "ship_galley";
      planetCode: string | null;
      outputType: "gear" | "item";
      outputCode: string;
      outputQuantity: number;
      minPlayerLevel: number;
      creditCost: number;
      craftableNow: boolean;
      missingIngredients: Array<{
        itemCode: string;
        quantity: number;
      }>;
      description: string;
    }>;
  };
  tradeTerms: TradeTermsPayload;
}

export interface FactionStatePayload {
  state: {
    player: {
      id: string;
      username: string;
      factionCode: string | null;
      factionName: string | null;
    };
    canSelectFaction: boolean;
    availablePlayerFactions: Array<{
      code: string;
      name: string;
      description: string;
      perks: string[];
      pressurePoints: string[];
    }>;
    npcFactions: Array<{
      code: string;
      name: string;
      description: string;
      friendFactionCodes: string[];
      enemyFactionCodes: string[];
    }>;
    reputations: Array<{
      factionCode: string;
      factionName: string;
      standingScore: number;
      trustScore: number;
      reputationTier: string;
      negotiationRating: number;
      buyPriceMultiplier: number;
      sellPriceMultiplier: number;
      summary: string;
    }>;
    currentPlanetTradeTerms: TradeTermsPayload;
  };
}

export interface GeneralChatPayload {
  messages: Array<{
    id: string;
    senderUsername: string;
    message: string;
    createdAt: string;
  }>;
}

export interface PrivateChatPayload {
  threads: Array<{
    otherPlayerId: string;
    otherUsername: string;
    lastMessagePreview: string;
    lastMessageAt: string;
  }>;
  messages: Array<{
    id: string;
    senderUsername: string;
    recipientUsername: string;
    message: string;
    createdAt: string;
  }>;
}

export async function apiRequest<T>(
  baseUrl: string,
  path: string,
  options: {
    method?: "GET" | "POST";
    token?: string | null;
    body?: unknown;
  } = {}
): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    method: options.method ?? "GET",
    headers: {
      ...(options.token
        ? {
            Authorization: `Bearer ${options.token}`
          }
        : {}),
      ...(options.body
        ? {
            "Content-Type": "application/json"
          }
        : {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const payload = (await response.json()) as { error?: string };
      if (payload.error) {
        message = payload.error;
      }
    } catch {
      // Ignore body parsing failures and keep the generic message.
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
