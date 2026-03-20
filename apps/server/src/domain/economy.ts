import { DomainError } from "./DomainError.js";
import type { PlayerFactionCode } from "./factions.js";

type InventoryAssetType = "monster" | "gear" | "item";
export type GearSlot = "core" | "weapon" | "armor" | "trinket";
type MonsterInventoryStatus =
  | "stored"
  | "assigned"
  | "market_locked"
  | "trade_locked"
  | "retired";
type GearInventoryStatus =
  | "stored"
  | "equipped"
  | "market_locked"
  | "trade_locked"
  | "consumed"
  | "destroyed";
type MarketListingStatus = "active" | "sold" | "cancelled" | "expired";
type MarketListingType = "fixed_price" | "auction";
type InventoryLedgerAction =
  | "grant"
  | "loot"
  | "quest_reward"
  | "purchase"
  | "sale"
  | "trade_in"
  | "trade_out"
  | "listing_lock"
  | "listing_release"
  | "equip"
  | "unequip"
  | "consume"
  | "destroy"
  | "admin_adjustment";

export interface PlayerAccount {
  id: string;
  username: string;
  playerLevel: number;
  credits: number;
  currentPlanetCode: string;
  factionCode: PlayerFactionCode | null;
}

export interface MonsterInventoryEntry {
  id: string;
  ownerPlayerId: string;
  speciesCode: string;
  nickname: string | null;
  level: number;
  inventoryStatus: MonsterInventoryStatus;
}

export interface GearInventoryEntry {
  id: string;
  ownerPlayerId: string;
  gearCode: string;
  slot: GearSlot;
  inventoryStatus: GearInventoryStatus;
  equippedMonsterId: string | null;
  quantity: number;
}

export interface InventoryItemEntry {
  id: string;
  playerId: string;
  itemCode: string;
  quantity: number;
  reservedQuantity: number;
}

export interface MarketListingRecord {
  id: string;
  sellerPlayerId: string;
  listingType: MarketListingType;
  assetType: InventoryAssetType;
  monsterInstanceId: string | null;
  gearInstanceId: string | null;
  inventoryItemId: string | null;
  listedQuantity: number | null;
  fixedPriceCredits: number | null;
  startingBidCredits: number | null;
  buyoutPriceCredits: number | null;
  status: MarketListingStatus;
  buyerPlayerId: string | null;
  expiresAt: string | null;
  soldAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryLedgerEntry {
  id: string;
  playerId: string;
  relatedPlayerId: string | null;
  assetType: InventoryAssetType;
  actionType: InventoryLedgerAction;
  monsterInstanceId: string | null;
  gearInstanceId: string | null;
  inventoryItemId: string | null;
  itemCode: string | null;
  quantityDelta: number;
  balanceAfter: number | null;
  marketListingId: string | null;
  directTradeId: string | null;
  notes: string | null;
  createdAt: string;
}

export interface TradeAssetOffer {
  assetType: InventoryAssetType;
  monsterInstanceId?: string;
  gearInstanceId?: string;
  inventoryItemId?: string;
  itemQuantity?: number;
}

export interface DirectTradeSettlementInput {
  initiatorPlayerId: string;
  recipientPlayerId: string;
  initiatorCredits?: number;
  recipientCredits?: number;
  initiatorOffers: TradeAssetOffer[];
  recipientOffers: TradeAssetOffer[];
}

export interface CompletedTradeRecord {
  id: string;
  initiatorPlayerId: string;
  recipientPlayerId: string;
  initiatorCredits: number;
  recipientCredits: number;
  initiatorOffers: TradeAssetOffer[];
  recipientOffers: TradeAssetOffer[];
  completedAt: string;
}

export interface EconomyState {
  players: PlayerAccount[];
  monsters: MonsterInventoryEntry[];
  gear: GearInventoryEntry[];
  inventoryItems: InventoryItemEntry[];
  marketListings: MarketListingRecord[];
  inventoryLedger: InventoryLedgerEntry[];
  completedTrades: CompletedTradeRecord[];
}

export interface CreateMarketListingInput {
  sellerPlayerId: string;
  listingType?: MarketListingType;
  assetType: InventoryAssetType;
  monsterInstanceId?: string;
  gearInstanceId?: string;
  inventoryItemId?: string;
  listedQuantity?: number;
  fixedPriceCredits?: number;
  startingBidCredits?: number;
  buyoutPriceCredits?: number;
  expiresAt?: string;
}

interface ValidatedTradeOffer {
  sourcePlayerId: string;
  targetPlayerId: string;
  offer: TradeAssetOffer;
  monster?: MonsterInventoryEntry;
  gear?: GearInventoryEntry;
  inventoryItem?: InventoryItemEntry;
  itemQuantity?: number;
}

interface GearTemplateDefinition {
  code: string;
  slot: GearSlot;
}

interface InventoryItemRequirement {
  itemCode: string;
  quantity: number;
}

interface IdCounters {
  listing: number;
  ledger: number;
  trade: number;
  gear: number;
  inventoryItem: number;
}

const GEAR_TEMPLATES: Record<string, GearTemplateDefinition> = {
  "dockside-focus-core": {
    code: "dockside-focus-core",
    slot: "core"
  },
  "ion-fang-emitter": {
    code: "ion-fang-emitter",
    slot: "weapon"
  },
  "basalt-plate-harness": {
    code: "basalt-plate-harness",
    slot: "armor"
  },
  "cinder-lance-blade": {
    code: "cinder-lance-blade",
    slot: "weapon"
  },
  "mist-signal-charm": {
    code: "mist-signal-charm",
    slot: "trinket"
  },
  "quarry-breaker-array": {
    code: "quarry-breaker-array",
    slot: "weapon"
  },
  "spore-siphon-band": {
    code: "spore-siphon-band",
    slot: "trinket"
  }
};

const SAMPLE_STATE: EconomyState = {
  players: [
    {
      id: "player-1",
      username: "captain-aria",
      playerLevel: 6,
      credits: 1600,
      currentPlanetCode: "port-meridian",
      factionCode: null
    },
    {
      id: "player-2",
      username: "broker-nyx",
      playerLevel: 11,
      credits: 1250,
      currentPlanetCode: "ashen-reach",
      factionCode: null
    }
  ],
  monsters: [
    {
      id: "monster-1",
      ownerPlayerId: "player-1",
      speciesCode: "rookmite",
      nickname: "Rivet",
      level: 5,
      inventoryStatus: "stored"
    },
    {
      id: "monster-2",
      ownerPlayerId: "player-1",
      speciesCode: "volt-jackal",
      nickname: "Arc",
      level: 8,
      inventoryStatus: "assigned"
    },
    {
      id: "monster-3",
      ownerPlayerId: "player-2",
      speciesCode: "gravemaw",
      nickname: "Maw",
      level: 10,
      inventoryStatus: "stored"
    }
  ],
  gear: [
    {
      id: "gear-1",
      ownerPlayerId: "player-1",
      gearCode: "dockside-focus-core",
      slot: "core",
      inventoryStatus: "stored",
      equippedMonsterId: null,
      quantity: 1
    },
    {
      id: "gear-2",
      ownerPlayerId: "player-2",
      gearCode: "ion-fang-emitter",
      slot: "weapon",
      inventoryStatus: "stored",
      equippedMonsterId: null,
      quantity: 1
    },
    {
      id: "gear-3",
      ownerPlayerId: "player-1",
      gearCode: "cinder-lance-blade",
      slot: "weapon",
      inventoryStatus: "stored",
      equippedMonsterId: null,
      quantity: 1
    },
    {
      id: "gear-4",
      ownerPlayerId: "player-1",
      gearCode: "mist-signal-charm",
      slot: "trinket",
      inventoryStatus: "stored",
      equippedMonsterId: null,
      quantity: 1
    }
  ],
  inventoryItems: [
    {
      id: "stack-1",
      playerId: "player-1",
      itemCode: "scrap-metal",
      quantity: 24,
      reservedQuantity: 0
    },
    {
      id: "stack-2",
      playerId: "player-1",
      itemCode: "wild-resin",
      quantity: 8,
      reservedQuantity: 0
    },
    {
      id: "stack-3",
      playerId: "player-2",
      itemCode: "ancient-circuit",
      quantity: 2,
      reservedQuantity: 0
    },
    {
      id: "stack-4",
      playerId: "player-1",
      itemCode: "ember-root",
      quantity: 6,
      reservedQuantity: 0
    },
    {
      id: "stack-5",
      playerId: "player-1",
      itemCode: "port-kelp",
      quantity: 5,
      reservedQuantity: 0
    },
    {
      id: "stack-6",
      playerId: "player-1",
      itemCode: "halo-moss",
      quantity: 2,
      reservedQuantity: 0
    },
    {
      id: "stack-7",
      playerId: "player-1",
      itemCode: "ancient-circuit",
      quantity: 3,
      reservedQuantity: 0
    }
  ],
  marketListings: [],
  inventoryLedger: [],
  completedTrades: []
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function nowIso(): string {
  return new Date().toISOString();
}

function normalizeCredits(value: number | undefined): number {
  if (value == null) {
    return 0;
  }

  if (!Number.isFinite(value) || value < 0) {
    throw new DomainError("Credits must be a non-negative number.");
  }

  return Math.floor(value);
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

export class EconomyService {
  private state: EconomyState;
  private counters: IdCounters;

  constructor(initialState: EconomyState) {
    this.state = clone(initialState);
    this.counters = {
      listing: initialState.marketListings.length + 1,
      ledger: initialState.inventoryLedger.length + 1,
      trade: initialState.completedTrades.length + 1,
      gear: initialState.gear.length + 1,
      inventoryItem: initialState.inventoryItems.length + 1
    };
  }

  getSnapshot(): EconomyState {
    return clone(this.state);
  }

  getPlayerAccount(playerId: string): PlayerAccount {
    return clone(this.getPlayerOrThrow(playerId));
  }

  spendCredits(playerId: string, amount: number): PlayerAccount {
    const player = this.getPlayerOrThrow(playerId);
    const normalizedAmount = normalizeCredits(amount);
    if (normalizedAmount <= 0) {
      throw new DomainError("Credits spent must be a positive whole number.");
    }

    if (player.credits < normalizedAmount) {
      throw new DomainError("Player does not have enough credits.");
    }

    player.credits -= normalizedAmount;
    return clone(player);
  }

  grantCredits(playerId: string, amount: number): PlayerAccount {
    const player = this.getPlayerOrThrow(playerId);
    const normalizedAmount = normalizeCredits(amount);
    if (normalizedAmount <= 0) {
      throw new DomainError("Credits granted must be a positive whole number.");
    }

    player.credits += normalizedAmount;
    return clone(player);
  }

  setCurrentPlanet(playerId: string, planetCode: string): PlayerAccount {
    const player = this.getPlayerOrThrow(playerId);
    if (typeof planetCode !== "string" || planetCode.trim() === "") {
      throw new DomainError("planetCode must be a non-empty string.");
    }

    player.currentPlanetCode = planetCode;
    return clone(player);
  }

  setPlayerFaction(playerId: string, factionCode: PlayerFactionCode): PlayerAccount {
    const player = this.getPlayerOrThrow(playerId);
    player.factionCode = factionCode;
    return clone(player);
  }

  equipGear(playerId: string, gearId: string, monsterId: string): GearInventoryEntry {
    const gear = this.getGearOrThrow(gearId);
    const monster = this.getMonsterOrThrow(monsterId);
    if (gear.ownerPlayerId !== playerId || monster.ownerPlayerId !== playerId) {
      throw new DomainError("Player must own both the gear and the monster.", 403);
    }

    if (monster.inventoryStatus === "market_locked" || monster.inventoryStatus === "trade_locked") {
      throw new DomainError("Locked monsters cannot have their loadout changed.");
    }

    if (monster.inventoryStatus === "retired") {
      throw new DomainError("Retired monsters cannot equip gear.");
    }

    if (gear.inventoryStatus === "equipped" && gear.equippedMonsterId === monster.id) {
      return clone(gear);
    }

    if (gear.inventoryStatus !== "stored") {
      throw new DomainError("Only stored gear can be equipped.");
    }

    const existingGearInSlot = this.state.gear.find(
      (entry) =>
        entry.ownerPlayerId === playerId &&
        entry.id !== gear.id &&
        entry.equippedMonsterId === monster.id &&
        entry.inventoryStatus === "equipped" &&
        entry.slot === gear.slot
    );

    if (existingGearInSlot) {
      existingGearInSlot.inventoryStatus = "stored";
      existingGearInSlot.equippedMonsterId = null;
      this.appendLedgerEntry({
        playerId,
        relatedPlayerId: null,
        assetType: "gear",
        actionType: "unequip",
        monsterInstanceId: monster.id,
        gearInstanceId: existingGearInSlot.id,
        inventoryItemId: null,
        itemCode: existingGearInSlot.gearCode,
        quantityDelta: 0,
        balanceAfter: existingGearInSlot.quantity,
        marketListingId: null,
        directTradeId: null,
        notes: `Unequipped ${existingGearInSlot.slot} gear to make room for a new loadout item.`
      });
    }

    gear.inventoryStatus = "equipped";
    gear.equippedMonsterId = monster.id;
    this.appendLedgerEntry({
      playerId,
      relatedPlayerId: null,
      assetType: "gear",
      actionType: "equip",
      monsterInstanceId: monster.id,
      gearInstanceId: gear.id,
      inventoryItemId: null,
      itemCode: gear.gearCode,
      quantityDelta: 0,
      balanceAfter: gear.quantity,
      marketListingId: null,
      directTradeId: null,
      notes: `Equipped ${gear.slot} gear to monster ${monster.id}.`
    });

    return clone(gear);
  }

  unequipGear(playerId: string, gearId: string): GearInventoryEntry {
    const gear = this.getGearOrThrow(gearId);
    if (gear.ownerPlayerId !== playerId) {
      throw new DomainError("Player does not own this gear.", 403);
    }

    if (gear.inventoryStatus !== "equipped" || !gear.equippedMonsterId) {
      throw new DomainError("Only equipped gear can be unequipped.");
    }

    const monsterId = gear.equippedMonsterId;
    gear.inventoryStatus = "stored";
    gear.equippedMonsterId = null;
    this.appendLedgerEntry({
      playerId,
      relatedPlayerId: null,
      assetType: "gear",
      actionType: "unequip",
      monsterInstanceId: monsterId,
      gearInstanceId: gear.id,
      inventoryItemId: null,
      itemCode: gear.gearCode,
      quantityDelta: 0,
      balanceAfter: gear.quantity,
      marketListingId: null,
      directTradeId: null,
      notes: `Unequipped ${gear.slot} gear from monster ${monsterId}.`
    });

    return clone(gear);
  }

  getAvailableItemQuantityByCode(playerId: string, itemCode: string): number {
    const item = this.state.inventoryItems.find(
      (entry) => entry.playerId === playerId && entry.itemCode === itemCode
    );
    if (!item) {
      return 0;
    }

    return this.getAvailableQuantity(item);
  }

  consumeInventoryItems(
    playerId: string,
    requirements: InventoryItemRequirement[],
    notes: string
  ): InventoryItemEntry[] {
    const normalizedRequirements = requirements.map((requirement) => ({
      itemCode: requirement.itemCode,
      quantity: normalizePositiveWholeNumber(requirement.quantity, requirement.itemCode)
    }));

    for (const requirement of normalizedRequirements) {
      const availableQuantity = this.getAvailableItemQuantityByCode(
        playerId,
        requirement.itemCode
      );
      if (availableQuantity < requirement.quantity) {
        throw new DomainError(
          `Player needs ${requirement.quantity} ${requirement.itemCode} but only ${availableQuantity} are available.`
        );
      }
    }

    return normalizedRequirements.map((requirement) => {
      const stack = this.getInventoryItemByCodeOrThrow(playerId, requirement.itemCode);
      stack.quantity -= requirement.quantity;
      this.appendLedgerEntry({
        playerId,
        relatedPlayerId: null,
        assetType: "item",
        actionType: "consume",
        monsterInstanceId: null,
        gearInstanceId: null,
        inventoryItemId: stack.id,
        itemCode: stack.itemCode,
        quantityDelta: -requirement.quantity,
        balanceAfter: stack.quantity,
        marketListingId: null,
        directTradeId: null,
        notes
      });
      return clone(stack);
    });
  }

  grantInventoryItem(
    playerId: string,
    itemCode: string,
    quantity: number,
    notes: string
  ): InventoryItemEntry {
    const normalizedQuantity = normalizePositiveWholeNumber(quantity, "quantity");
    const stack = this.findOrCreateInventoryItem(playerId, itemCode);
    stack.quantity += normalizedQuantity;
    this.appendLedgerEntry({
      playerId,
      relatedPlayerId: null,
      assetType: "item",
      actionType: "grant",
      monsterInstanceId: null,
      gearInstanceId: null,
      inventoryItemId: stack.id,
      itemCode: stack.itemCode,
      quantityDelta: normalizedQuantity,
      balanceAfter: stack.quantity,
      marketListingId: null,
      directTradeId: null,
      notes
    });

    return clone(stack);
  }

  grantGear(playerId: string, gearCode: string, notes: string): GearInventoryEntry {
    const template = this.getGearTemplateOrThrow(gearCode);
    const gear: GearInventoryEntry = {
      id: this.createId("gear"),
      ownerPlayerId: playerId,
      gearCode,
      slot: template.slot,
      inventoryStatus: "stored",
      equippedMonsterId: null,
      quantity: 1
    };
    this.state.gear.push(gear);
    this.appendLedgerEntry({
      playerId,
      relatedPlayerId: null,
      assetType: "gear",
      actionType: "grant",
      monsterInstanceId: null,
      gearInstanceId: gear.id,
      inventoryItemId: null,
      itemCode: gear.gearCode,
      quantityDelta: 1,
      balanceAfter: 1,
      marketListingId: null,
      directTradeId: null,
      notes
    });

    return clone(gear);
  }

  createListing(input: CreateMarketListingInput): MarketListingRecord {
    const seller = this.getPlayerOrThrow(input.sellerPlayerId);
    const listingType = input.listingType ?? "fixed_price";
    const createdAt = nowIso();
    const listing: MarketListingRecord = {
      id: this.createId("listing"),
      sellerPlayerId: seller.id,
      listingType,
      assetType: input.assetType,
      monsterInstanceId: null,
      gearInstanceId: null,
      inventoryItemId: null,
      listedQuantity: null,
      fixedPriceCredits:
        input.fixedPriceCredits == null
          ? null
          : normalizePositiveWholeNumber(input.fixedPriceCredits, "fixedPriceCredits"),
      startingBidCredits:
        input.startingBidCredits == null
          ? null
          : normalizePositiveWholeNumber(input.startingBidCredits, "startingBidCredits"),
      buyoutPriceCredits:
        input.buyoutPriceCredits == null
          ? null
          : normalizePositiveWholeNumber(input.buyoutPriceCredits, "buyoutPriceCredits"),
      status: "active",
      buyerPlayerId: null,
      expiresAt: input.expiresAt ?? null,
      soldAt: null,
      createdAt,
      updatedAt: createdAt
    };

    if (
      listing.fixedPriceCredits == null &&
      listing.buyoutPriceCredits == null &&
      listing.startingBidCredits == null
    ) {
      throw new DomainError(
        "Listings need at least one price field: fixedPriceCredits, buyoutPriceCredits, or startingBidCredits."
      );
    }

    switch (input.assetType) {
      case "monster": {
        const monsterId = input.monsterInstanceId;
        if (!monsterId) {
          throw new DomainError("monsterInstanceId is required for monster listings.");
        }

        const monster = this.getMonsterOrThrow(monsterId);
        if (monster.ownerPlayerId !== seller.id) {
          throw new DomainError("Seller does not own this monster.", 403);
        }

        if (monster.inventoryStatus !== "stored") {
          throw new DomainError(
            "Only stored monsters can be listed. Assigned, locked, or retired monsters are not listable."
          );
        }

        monster.inventoryStatus = "market_locked";
        listing.monsterInstanceId = monster.id;
        this.state.marketListings.push(listing);
        this.appendLedgerEntry({
          playerId: seller.id,
          relatedPlayerId: null,
          assetType: "monster",
          actionType: "listing_lock",
          monsterInstanceId: monster.id,
          gearInstanceId: null,
          inventoryItemId: null,
          itemCode: null,
          quantityDelta: 0,
          balanceAfter: 1,
          marketListingId: listing.id,
          directTradeId: null,
          notes: "Monster reserved for marketplace listing."
        });
        break;
      }
      case "gear": {
        const gearId = input.gearInstanceId;
        if (!gearId) {
          throw new DomainError("gearInstanceId is required for gear listings.");
        }

        const gear = this.getGearOrThrow(gearId);
        if (gear.ownerPlayerId !== seller.id) {
          throw new DomainError("Seller does not own this gear.", 403);
        }

        if (gear.inventoryStatus !== "stored") {
          throw new DomainError(
            "Only stored gear can be listed. Equipped or locked gear must be freed first."
          );
        }

        gear.inventoryStatus = "market_locked";
        listing.gearInstanceId = gear.id;
        this.state.marketListings.push(listing);
        this.appendLedgerEntry({
          playerId: seller.id,
          relatedPlayerId: null,
          assetType: "gear",
          actionType: "listing_lock",
          monsterInstanceId: null,
          gearInstanceId: gear.id,
          inventoryItemId: null,
          itemCode: gear.gearCode,
          quantityDelta: 0,
          balanceAfter: gear.quantity,
          marketListingId: listing.id,
          directTradeId: null,
          notes: "Gear reserved for marketplace listing."
        });
        break;
      }
      case "item": {
        const inventoryItemId = input.inventoryItemId;
        if (!inventoryItemId) {
          throw new DomainError("inventoryItemId is required for item listings.");
        }

        const listedQuantity = normalizePositiveWholeNumber(
          input.listedQuantity,
          "listedQuantity"
        );
        const stack = this.getInventoryItemOrThrow(inventoryItemId);
        if (stack.playerId !== seller.id) {
          throw new DomainError("Seller does not own this item stack.", 403);
        }

        const availableQuantity = this.getAvailableQuantity(stack);
        if (availableQuantity < listedQuantity) {
          throw new DomainError(
            `Only ${availableQuantity} units are available to list from this stack.`
          );
        }

        stack.reservedQuantity += listedQuantity;
        listing.inventoryItemId = stack.id;
        listing.listedQuantity = listedQuantity;
        this.state.marketListings.push(listing);
        this.appendLedgerEntry({
          playerId: seller.id,
          relatedPlayerId: null,
          assetType: "item",
          actionType: "listing_lock",
          monsterInstanceId: null,
          gearInstanceId: null,
          inventoryItemId: stack.id,
          itemCode: stack.itemCode,
          quantityDelta: 0,
          balanceAfter: stack.quantity,
          marketListingId: listing.id,
          directTradeId: null,
          notes: `${listedQuantity} units reserved for marketplace listing.`
        });
        break;
      }
      default:
        throw new DomainError("Unsupported asset type for listing.");
    }

    return clone(listing);
  }

  cancelListing(listingId: string, sellerPlayerId: string): MarketListingRecord {
    const listing = this.getListingOrThrow(listingId);
    if (listing.sellerPlayerId !== sellerPlayerId) {
      throw new DomainError("Only the seller can cancel this listing.", 403);
    }

    return this.releaseListing(listing, "cancelled");
  }

  expireListingForSeller(
    listingId: string,
    sellerPlayerId: string
  ): MarketListingRecord {
    const listing = this.getListingOrThrow(listingId);
    if (listing.sellerPlayerId !== sellerPlayerId) {
      throw new DomainError("Only the seller can expire this listing.", 403);
    }

    return this.releaseListing(listing, "expired");
  }

  expireListing(listingId: string): MarketListingRecord {
    const listing = this.getListingOrThrow(listingId);
    return this.releaseListing(listing, "expired");
  }

  purchaseListing(listingId: string, buyerPlayerId: string): MarketListingRecord {
    const listing = this.getListingOrThrow(listingId);
    const buyer = this.getPlayerOrThrow(buyerPlayerId);
    const seller = this.getPlayerOrThrow(listing.sellerPlayerId);

    if (listing.status !== "active") {
      throw new DomainError("Only active listings can be purchased.");
    }

    if (buyer.id === seller.id) {
      throw new DomainError("Players cannot purchase their own listings.");
    }

    const purchasePrice = this.resolvePurchasePrice(listing);
    if (buyer.credits < purchasePrice) {
      throw new DomainError("Buyer does not have enough credits.");
    }

    switch (listing.assetType) {
      case "monster": {
        const monster = this.getMonsterOrThrowRequired(
          listing.monsterInstanceId,
          "Listing is missing monster data."
        );
        if (monster.ownerPlayerId !== seller.id || monster.inventoryStatus !== "market_locked") {
          throw new DomainError("Monster listing is out of sync with inventory state.");
        }

        monster.ownerPlayerId = buyer.id;
        monster.inventoryStatus = "stored";
        this.appendLedgerEntry({
          playerId: seller.id,
          relatedPlayerId: buyer.id,
          assetType: "monster",
          actionType: "sale",
          monsterInstanceId: monster.id,
          gearInstanceId: null,
          inventoryItemId: null,
          itemCode: monster.speciesCode,
          quantityDelta: -1,
          balanceAfter: 0,
          marketListingId: listing.id,
          directTradeId: null,
          notes: `Sold monster for ${purchasePrice} credits.`
        });
        this.appendLedgerEntry({
          playerId: buyer.id,
          relatedPlayerId: seller.id,
          assetType: "monster",
          actionType: "purchase",
          monsterInstanceId: monster.id,
          gearInstanceId: null,
          inventoryItemId: null,
          itemCode: monster.speciesCode,
          quantityDelta: 1,
          balanceAfter: 1,
          marketListingId: listing.id,
          directTradeId: null,
          notes: `Purchased monster for ${purchasePrice} credits.`
        });
        break;
      }
      case "gear": {
        const gear = this.getGearOrThrowRequired(
          listing.gearInstanceId,
          "Listing is missing gear data."
        );
        if (gear.ownerPlayerId !== seller.id || gear.inventoryStatus !== "market_locked") {
          throw new DomainError("Gear listing is out of sync with inventory state.");
        }

        gear.ownerPlayerId = buyer.id;
        gear.inventoryStatus = "stored";
        gear.equippedMonsterId = null;
        this.appendLedgerEntry({
          playerId: seller.id,
          relatedPlayerId: buyer.id,
          assetType: "gear",
          actionType: "sale",
          monsterInstanceId: null,
          gearInstanceId: gear.id,
          inventoryItemId: null,
          itemCode: gear.gearCode,
          quantityDelta: -1,
          balanceAfter: 0,
          marketListingId: listing.id,
          directTradeId: null,
          notes: `Sold gear for ${purchasePrice} credits.`
        });
        this.appendLedgerEntry({
          playerId: buyer.id,
          relatedPlayerId: seller.id,
          assetType: "gear",
          actionType: "purchase",
          monsterInstanceId: null,
          gearInstanceId: gear.id,
          inventoryItemId: null,
          itemCode: gear.gearCode,
          quantityDelta: 1,
          balanceAfter: 1,
          marketListingId: listing.id,
          directTradeId: null,
          notes: `Purchased gear for ${purchasePrice} credits.`
        });
        break;
      }
      case "item": {
        const stack = this.getInventoryItemOrThrowRequired(
          listing.inventoryItemId,
          "Listing is missing inventory item data."
        );
        const listedQuantity = normalizePositiveWholeNumber(
          listing.listedQuantity ?? 0,
          "listedQuantity"
        );
        if (stack.playerId !== seller.id || stack.reservedQuantity < listedQuantity) {
          throw new DomainError("Item listing is out of sync with reserved inventory.");
        }

        stack.reservedQuantity -= listedQuantity;
        stack.quantity -= listedQuantity;
        const buyerStack = this.findOrCreateInventoryItem(buyer.id, stack.itemCode);
        buyerStack.quantity += listedQuantity;

        this.appendLedgerEntry({
          playerId: seller.id,
          relatedPlayerId: buyer.id,
          assetType: "item",
          actionType: "sale",
          monsterInstanceId: null,
          gearInstanceId: null,
          inventoryItemId: stack.id,
          itemCode: stack.itemCode,
          quantityDelta: -listedQuantity,
          balanceAfter: stack.quantity,
          marketListingId: listing.id,
          directTradeId: null,
          notes: `Sold ${listedQuantity} units for ${purchasePrice} credits.`
        });
        this.appendLedgerEntry({
          playerId: buyer.id,
          relatedPlayerId: seller.id,
          assetType: "item",
          actionType: "purchase",
          monsterInstanceId: null,
          gearInstanceId: null,
          inventoryItemId: buyerStack.id,
          itemCode: buyerStack.itemCode,
          quantityDelta: listedQuantity,
          balanceAfter: buyerStack.quantity,
          marketListingId: listing.id,
          directTradeId: null,
          notes: `Purchased ${listedQuantity} units for ${purchasePrice} credits.`
        });
        break;
      }
      default:
        throw new DomainError("Unsupported asset type for purchase.");
    }

    buyer.credits -= purchasePrice;
    seller.credits += purchasePrice;
    listing.status = "sold";
    listing.buyerPlayerId = buyer.id;
    listing.soldAt = nowIso();
    listing.updatedAt = listing.soldAt;

    return clone(listing);
  }

  settleDirectTrade(input: DirectTradeSettlementInput): CompletedTradeRecord {
    const initiator = this.getPlayerOrThrow(input.initiatorPlayerId);
    const recipient = this.getPlayerOrThrow(input.recipientPlayerId);
    if (initiator.id === recipient.id) {
      throw new DomainError("A player cannot trade with themselves.");
    }

    const initiatorCredits = normalizeCredits(input.initiatorCredits);
    const recipientCredits = normalizeCredits(input.recipientCredits);

    if (initiator.credits < initiatorCredits) {
      throw new DomainError("Initiator does not have enough credits.");
    }

    if (recipient.credits < recipientCredits) {
      throw new DomainError("Recipient does not have enough credits.");
    }

    const validatedInitiatorOffers = this.validateTradeOffers(
      initiator.id,
      recipient.id,
      input.initiatorOffers
    );
    const validatedRecipientOffers = this.validateTradeOffers(
      recipient.id,
      initiator.id,
      input.recipientOffers
    );

    this.lockTradeOffers(validatedInitiatorOffers);
    this.lockTradeOffers(validatedRecipientOffers);

    initiator.credits = initiator.credits - initiatorCredits + recipientCredits;
    recipient.credits = recipient.credits - recipientCredits + initiatorCredits;

    const tradeId = this.createId("trade");
    this.transferTradeOffers(validatedInitiatorOffers, tradeId);
    this.transferTradeOffers(validatedRecipientOffers, tradeId);

    const tradeRecord: CompletedTradeRecord = {
      id: tradeId,
      initiatorPlayerId: initiator.id,
      recipientPlayerId: recipient.id,
      initiatorCredits,
      recipientCredits,
      initiatorOffers: clone(input.initiatorOffers),
      recipientOffers: clone(input.recipientOffers),
      completedAt: nowIso()
    };

    this.state.completedTrades.push(tradeRecord);
    return clone(tradeRecord);
  }

  private validateTradeOffers(
    sourcePlayerId: string,
    targetPlayerId: string,
    offers: TradeAssetOffer[]
  ): ValidatedTradeOffer[] {
    const validatedOffers: ValidatedTradeOffer[] = [];
    const seenUniqueAssets = new Set<string>();
    const requestedItemQuantities = new Map<string, number>();

    for (const offer of offers) {
      switch (offer.assetType) {
        case "monster": {
          const monsterId = offer.monsterInstanceId;
          if (!monsterId) {
            throw new DomainError("monsterInstanceId is required in a monster trade offer.");
          }

          if (seenUniqueAssets.has(`monster:${monsterId}`)) {
            throw new DomainError("A monster cannot be offered more than once in the same trade.");
          }

          seenUniqueAssets.add(`monster:${monsterId}`);
          const monster = this.getMonsterOrThrow(monsterId);
          if (monster.ownerPlayerId !== sourcePlayerId) {
            throw new DomainError("A trade offer contains a monster the player does not own.", 403);
          }

          if (monster.inventoryStatus !== "stored") {
            throw new DomainError("Only stored monsters can be traded.");
          }

          validatedOffers.push({
            sourcePlayerId,
            targetPlayerId,
            offer,
            monster
          });
          break;
        }
        case "gear": {
          const gearId = offer.gearInstanceId;
          if (!gearId) {
            throw new DomainError("gearInstanceId is required in a gear trade offer.");
          }

          if (seenUniqueAssets.has(`gear:${gearId}`)) {
            throw new DomainError("A gear item cannot be offered more than once in the same trade.");
          }

          seenUniqueAssets.add(`gear:${gearId}`);
          const gear = this.getGearOrThrow(gearId);
          if (gear.ownerPlayerId !== sourcePlayerId) {
            throw new DomainError("A trade offer contains gear the player does not own.", 403);
          }

          if (gear.inventoryStatus !== "stored") {
            throw new DomainError("Only stored gear can be traded.");
          }

          validatedOffers.push({
            sourcePlayerId,
            targetPlayerId,
            offer,
            gear
          });
          break;
        }
        case "item": {
          const stackId = offer.inventoryItemId;
          if (!stackId) {
            throw new DomainError("inventoryItemId is required in an item trade offer.");
          }

          const quantity = normalizePositiveWholeNumber(
            offer.itemQuantity,
            "itemQuantity"
          );
          const stack = this.getInventoryItemOrThrow(stackId);
          if (stack.playerId !== sourcePlayerId) {
            throw new DomainError("A trade offer contains items the player does not own.", 403);
          }

          const requestedQuantity =
            (requestedItemQuantities.get(stack.id) ?? 0) + quantity;
          requestedItemQuantities.set(stack.id, requestedQuantity);
          const availableQuantity = this.getAvailableQuantity(stack);
          if (requestedQuantity > availableQuantity) {
            throw new DomainError(
              `Trade offer exceeds available quantity for item stack ${stack.id}.`
            );
          }

          validatedOffers.push({
            sourcePlayerId,
            targetPlayerId,
            offer,
            inventoryItem: stack,
            itemQuantity: quantity
          });
          break;
        }
        default:
          throw new DomainError("Unsupported trade offer asset type.");
      }
    }

    return validatedOffers;
  }

  private lockTradeOffers(offers: ValidatedTradeOffer[]) {
    for (const offer of offers) {
      if (offer.monster) {
        offer.monster.inventoryStatus = "trade_locked";
      }

      if (offer.gear) {
        offer.gear.inventoryStatus = "trade_locked";
      }

      if (offer.inventoryItem && offer.itemQuantity) {
        offer.inventoryItem.reservedQuantity += offer.itemQuantity;
      }
    }
  }

  private transferTradeOffers(offers: ValidatedTradeOffer[], tradeId: string) {
    for (const offer of offers) {
      if (offer.monster) {
        const monster = offer.monster;
        monster.ownerPlayerId = offer.targetPlayerId;
        monster.inventoryStatus = "stored";
        this.appendLedgerEntry({
          playerId: offer.sourcePlayerId,
          relatedPlayerId: offer.targetPlayerId,
          assetType: "monster",
          actionType: "trade_out",
          monsterInstanceId: monster.id,
          gearInstanceId: null,
          inventoryItemId: null,
          itemCode: monster.speciesCode,
          quantityDelta: -1,
          balanceAfter: 0,
          marketListingId: null,
          directTradeId: tradeId,
          notes: "Monster transferred out through direct trade."
        });
        this.appendLedgerEntry({
          playerId: offer.targetPlayerId,
          relatedPlayerId: offer.sourcePlayerId,
          assetType: "monster",
          actionType: "trade_in",
          monsterInstanceId: monster.id,
          gearInstanceId: null,
          inventoryItemId: null,
          itemCode: monster.speciesCode,
          quantityDelta: 1,
          balanceAfter: 1,
          marketListingId: null,
          directTradeId: tradeId,
          notes: "Monster received through direct trade."
        });
      }

      if (offer.gear) {
        const gear = offer.gear;
        gear.ownerPlayerId = offer.targetPlayerId;
        gear.inventoryStatus = "stored";
        gear.equippedMonsterId = null;
        this.appendLedgerEntry({
          playerId: offer.sourcePlayerId,
          relatedPlayerId: offer.targetPlayerId,
          assetType: "gear",
          actionType: "trade_out",
          monsterInstanceId: null,
          gearInstanceId: gear.id,
          inventoryItemId: null,
          itemCode: gear.gearCode,
          quantityDelta: -1,
          balanceAfter: 0,
          marketListingId: null,
          directTradeId: tradeId,
          notes: "Gear transferred out through direct trade."
        });
        this.appendLedgerEntry({
          playerId: offer.targetPlayerId,
          relatedPlayerId: offer.sourcePlayerId,
          assetType: "gear",
          actionType: "trade_in",
          monsterInstanceId: null,
          gearInstanceId: gear.id,
          inventoryItemId: null,
          itemCode: gear.gearCode,
          quantityDelta: 1,
          balanceAfter: 1,
          marketListingId: null,
          directTradeId: tradeId,
          notes: "Gear received through direct trade."
        });
      }

      if (offer.inventoryItem && offer.itemQuantity) {
        const sourceStack = offer.inventoryItem;
        sourceStack.reservedQuantity -= offer.itemQuantity;
        sourceStack.quantity -= offer.itemQuantity;
        const targetStack = this.findOrCreateInventoryItem(
          offer.targetPlayerId,
          sourceStack.itemCode
        );
        targetStack.quantity += offer.itemQuantity;
        this.appendLedgerEntry({
          playerId: offer.sourcePlayerId,
          relatedPlayerId: offer.targetPlayerId,
          assetType: "item",
          actionType: "trade_out",
          monsterInstanceId: null,
          gearInstanceId: null,
          inventoryItemId: sourceStack.id,
          itemCode: sourceStack.itemCode,
          quantityDelta: -offer.itemQuantity,
          balanceAfter: sourceStack.quantity,
          marketListingId: null,
          directTradeId: tradeId,
          notes: `${offer.itemQuantity} units transferred out through direct trade.`
        });
        this.appendLedgerEntry({
          playerId: offer.targetPlayerId,
          relatedPlayerId: offer.sourcePlayerId,
          assetType: "item",
          actionType: "trade_in",
          monsterInstanceId: null,
          gearInstanceId: null,
          inventoryItemId: targetStack.id,
          itemCode: targetStack.itemCode,
          quantityDelta: offer.itemQuantity,
          balanceAfter: targetStack.quantity,
          marketListingId: null,
          directTradeId: tradeId,
          notes: `${offer.itemQuantity} units received through direct trade.`
        });
      }
    }
  }

  private releaseListing(
    listing: MarketListingRecord,
    nextStatus: Extract<MarketListingStatus, "cancelled" | "expired">
  ): MarketListingRecord {
    if (listing.status !== "active") {
      throw new DomainError("Only active listings can be released.");
    }

    const sellerId = listing.sellerPlayerId;
    switch (listing.assetType) {
      case "monster": {
        const monster = this.getMonsterOrThrowRequired(
          listing.monsterInstanceId,
          "Listing is missing monster data."
        );
        if (monster.ownerPlayerId !== sellerId || monster.inventoryStatus !== "market_locked") {
          throw new DomainError("Monster listing is out of sync with inventory state.");
        }

        monster.inventoryStatus = "stored";
        this.appendLedgerEntry({
          playerId: sellerId,
          relatedPlayerId: null,
          assetType: "monster",
          actionType: "listing_release",
          monsterInstanceId: monster.id,
          gearInstanceId: null,
          inventoryItemId: null,
          itemCode: monster.speciesCode,
          quantityDelta: 0,
          balanceAfter: 1,
          marketListingId: listing.id,
          directTradeId: null,
          notes: `Monster listing ${nextStatus}.`
        });
        break;
      }
      case "gear": {
        const gear = this.getGearOrThrowRequired(
          listing.gearInstanceId,
          "Listing is missing gear data."
        );
        if (gear.ownerPlayerId !== sellerId || gear.inventoryStatus !== "market_locked") {
          throw new DomainError("Gear listing is out of sync with inventory state.");
        }

        gear.inventoryStatus = "stored";
        this.appendLedgerEntry({
          playerId: sellerId,
          relatedPlayerId: null,
          assetType: "gear",
          actionType: "listing_release",
          monsterInstanceId: null,
          gearInstanceId: gear.id,
          inventoryItemId: null,
          itemCode: gear.gearCode,
          quantityDelta: 0,
          balanceAfter: gear.quantity,
          marketListingId: listing.id,
          directTradeId: null,
          notes: `Gear listing ${nextStatus}.`
        });
        break;
      }
      case "item": {
        const stack = this.getInventoryItemOrThrowRequired(
          listing.inventoryItemId,
          "Listing is missing inventory item data."
        );
        const quantity = normalizePositiveWholeNumber(
          listing.listedQuantity ?? 0,
          "listedQuantity"
        );
        if (stack.playerId !== sellerId || stack.reservedQuantity < quantity) {
          throw new DomainError("Item listing is out of sync with reserved inventory.");
        }

        stack.reservedQuantity -= quantity;
        this.appendLedgerEntry({
          playerId: sellerId,
          relatedPlayerId: null,
          assetType: "item",
          actionType: "listing_release",
          monsterInstanceId: null,
          gearInstanceId: null,
          inventoryItemId: stack.id,
          itemCode: stack.itemCode,
          quantityDelta: 0,
          balanceAfter: stack.quantity,
          marketListingId: listing.id,
          directTradeId: null,
          notes: `${quantity} reserved units released after listing ${nextStatus}.`
        });
        break;
      }
      default:
        throw new DomainError("Unsupported asset type for listing release.");
    }

    listing.status = nextStatus;
    listing.updatedAt = nowIso();
    return clone(listing);
  }

  private getPlayerOrThrow(playerId: string): PlayerAccount {
    const player = this.state.players.find((entry) => entry.id === playerId);
    if (!player) {
      throw new DomainError(`Unknown player: ${playerId}`, 404);
    }

    return player;
  }

  private getMonsterOrThrow(monsterId: string): MonsterInventoryEntry {
    const monster = this.state.monsters.find((entry) => entry.id === monsterId);
    if (!monster) {
      throw new DomainError(`Unknown monster: ${monsterId}`, 404);
    }

    return monster;
  }

  private getMonsterOrThrowRequired(
    monsterId: string | null,
    errorMessage: string
  ): MonsterInventoryEntry {
    if (!monsterId) {
      throw new DomainError(errorMessage);
    }

    return this.getMonsterOrThrow(monsterId);
  }

  private getGearOrThrow(gearId: string): GearInventoryEntry {
    const gear = this.state.gear.find((entry) => entry.id === gearId);
    if (!gear) {
      throw new DomainError(`Unknown gear: ${gearId}`, 404);
    }

    return gear;
  }

  private getGearOrThrowRequired(
    gearId: string | null,
    errorMessage: string
  ): GearInventoryEntry {
    if (!gearId) {
      throw new DomainError(errorMessage);
    }

    return this.getGearOrThrow(gearId);
  }

  private getInventoryItemOrThrow(inventoryItemId: string): InventoryItemEntry {
    const item = this.state.inventoryItems.find((entry) => entry.id === inventoryItemId);
    if (!item) {
      throw new DomainError(`Unknown inventory stack: ${inventoryItemId}`, 404);
    }

    return item;
  }

  private getInventoryItemOrThrowRequired(
    inventoryItemId: string | null,
    errorMessage: string
  ): InventoryItemEntry {
    if (!inventoryItemId) {
      throw new DomainError(errorMessage);
    }

    return this.getInventoryItemOrThrow(inventoryItemId);
  }

  private getInventoryItemByCodeOrThrow(
    playerId: string,
    itemCode: string
  ): InventoryItemEntry {
    const item = this.state.inventoryItems.find(
      (entry) => entry.playerId === playerId && entry.itemCode === itemCode
    );
    if (!item) {
      throw new DomainError(`Unknown inventory item code for player: ${itemCode}`, 404);
    }

    return item;
  }

  private getListingOrThrow(listingId: string): MarketListingRecord {
    const listing = this.state.marketListings.find((entry) => entry.id === listingId);
    if (!listing) {
      throw new DomainError(`Unknown listing: ${listingId}`, 404);
    }

    return listing;
  }

  private getAvailableQuantity(item: InventoryItemEntry): number {
    return item.quantity - item.reservedQuantity;
  }

  private getGearTemplateOrThrow(gearCode: string): GearTemplateDefinition {
    const template = GEAR_TEMPLATES[gearCode];
    if (!template) {
      throw new DomainError(`Unknown gear template: ${gearCode}`, 404);
    }

    return template;
  }

  private findOrCreateInventoryItem(
    playerId: string,
    itemCode: string
  ): InventoryItemEntry {
    const existing = this.state.inventoryItems.find(
      (entry) => entry.playerId === playerId && entry.itemCode === itemCode
    );
    if (existing) {
      return existing;
    }

    const entry: InventoryItemEntry = {
      id: this.createId("inventoryItem"),
      playerId,
      itemCode,
      quantity: 0,
      reservedQuantity: 0
    };
    this.state.inventoryItems.push(entry);
    return entry;
  }

  private resolvePurchasePrice(listing: MarketListingRecord): number {
    const purchasePrice = listing.fixedPriceCredits ?? listing.buyoutPriceCredits;
    if (purchasePrice == null) {
      throw new DomainError(
        "This listing does not have a direct purchase price yet. Bid resolution is not implemented."
      );
    }

    return purchasePrice;
  }

  private appendLedgerEntry(
    entry: Omit<InventoryLedgerEntry, "id" | "createdAt">
  ): InventoryLedgerEntry {
    const ledgerEntry: InventoryLedgerEntry = {
      ...entry,
      id: this.createId("ledger"),
      createdAt: nowIso()
    };
    this.state.inventoryLedger.push(ledgerEntry);
    return ledgerEntry;
  }

  private createId(kind: keyof IdCounters): string {
    const value = this.counters[kind];
    this.counters[kind] += 1;
    return `${kind}-${value}`;
  }
}

export function createEconomyService(): EconomyService {
  return new EconomyService(SAMPLE_STATE);
}
