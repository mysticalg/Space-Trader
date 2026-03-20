export type InventoryAssetType = "monster" | "gear" | "item";

export type MonsterInventoryStatus =
  | "stored"
  | "assigned"
  | "market_locked"
  | "trade_locked"
  | "retired";

export type GearInventoryStatus =
  | "stored"
  | "equipped"
  | "market_locked"
  | "trade_locked"
  | "consumed"
  | "destroyed";

export type MarketListingStatus = "active" | "sold" | "cancelled" | "expired";
export type MarketListingType = "fixed_price" | "auction";

export type InventoryLedgerAction =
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

export interface TradeAssetOffer {
  assetType: InventoryAssetType;
  monsterInstanceId?: string;
  gearInstanceId?: string;
  inventoryItemId?: string;
  itemQuantity?: number;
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

export interface DirectTradeSettlementInput {
  initiatorPlayerId: string;
  recipientPlayerId: string;
  initiatorCredits?: number;
  recipientCredits?: number;
  initiatorOffers: TradeAssetOffer[];
  recipientOffers: TradeAssetOffer[];
}
