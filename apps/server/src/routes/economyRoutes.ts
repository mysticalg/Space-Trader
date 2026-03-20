import type { FastifyInstance } from "fastify";
import type { AuthService } from "../domain/auth.js";
import {
  type CreateMarketListingInput,
  type DirectTradeSettlementInput,
  EconomyService,
  type TradeAssetOffer
} from "../domain/economy.js";
import { DomainError } from "../domain/DomainError.js";
import type { FactionService } from "../domain/factions.js";
import { requireAuthSession } from "./authContext.js";

type ListingBody = Omit<CreateMarketListingInput, "sellerPlayerId">;
type TradeBody = Omit<DirectTradeSettlementInput, "initiatorPlayerId">;

function asObject(value: unknown, fieldName: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new DomainError(`${fieldName} must be an object.`);
  }

  return value as Record<string, unknown>;
}

function asString(value: unknown, fieldName: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new DomainError(`${fieldName} must be a non-empty string.`);
  }

  return value;
}

function asOptionalString(value: unknown, fieldName: string): string | undefined {
  if (value == null) {
    return undefined;
  }

  return asString(value, fieldName);
}

function asPositiveWholeNumber(value: unknown, fieldName: string): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new DomainError(`${fieldName} must be a positive whole number.`);
  }

  return Math.floor(value);
}

function asOptionalNonNegativeWholeNumber(
  value: unknown,
  fieldName: string
): number | undefined {
  if (value == null) {
    return undefined;
  }

  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new DomainError(`${fieldName} must be a non-negative whole number.`);
  }

  return Math.floor(value);
}

function asAssetType(
  value: unknown,
  fieldName: string
): TradeAssetOffer["assetType"] {
  const normalized = asString(value, fieldName);
  if (normalized === "monster" || normalized === "gear" || normalized === "item") {
    return normalized;
  }

  throw new DomainError(`${fieldName} must be one of: monster, gear, item.`);
}

function asListingType(
  value: unknown,
  fieldName: string
): CreateMarketListingInput["listingType"] {
  if (value == null) {
    return undefined;
  }

  const normalized = asString(value, fieldName);
  if (normalized === "fixed_price" || normalized === "auction") {
    return normalized;
  }

  throw new DomainError(`${fieldName} must be one of: fixed_price, auction.`);
}

function asOfferArray(value: unknown, fieldName: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new DomainError(`${fieldName} must be an array.`);
  }

  return value;
}

function parseTradeAssetOffer(value: unknown, index: number): TradeAssetOffer {
  const raw = asObject(value, `offer[${index}]`);
  const assetType = asAssetType(raw.assetType, `offer[${index}].assetType`);

  if (assetType === "monster") {
    return {
      assetType,
      monsterInstanceId: asString(
        raw.monsterInstanceId,
        `offer[${index}].monsterInstanceId`
      )
    };
  }

  if (assetType === "gear") {
    return {
      assetType,
      gearInstanceId: asString(raw.gearInstanceId, `offer[${index}].gearInstanceId`)
    };
  }

  return {
    assetType,
    inventoryItemId: asString(
      raw.inventoryItemId,
      `offer[${index}].inventoryItemId`
    ),
    itemQuantity: asPositiveWholeNumber(
      raw.itemQuantity,
      `offer[${index}].itemQuantity`
    )
  };
}

function parseCreateMarketListingBody(body: unknown): ListingBody {
  const raw = asObject(body, "request.body");

  return {
    listingType: asListingType(raw.listingType, "listingType"),
    assetType: asAssetType(raw.assetType, "assetType"),
    monsterInstanceId: asOptionalString(raw.monsterInstanceId, "monsterInstanceId"),
    gearInstanceId: asOptionalString(raw.gearInstanceId, "gearInstanceId"),
    inventoryItemId: asOptionalString(raw.inventoryItemId, "inventoryItemId"),
    listedQuantity:
      raw.listedQuantity == null
        ? undefined
        : asPositiveWholeNumber(raw.listedQuantity, "listedQuantity"),
    fixedPriceCredits: asOptionalNonNegativeWholeNumber(
      raw.fixedPriceCredits,
      "fixedPriceCredits"
    ),
    startingBidCredits: asOptionalNonNegativeWholeNumber(
      raw.startingBidCredits,
      "startingBidCredits"
    ),
    buyoutPriceCredits: asOptionalNonNegativeWholeNumber(
      raw.buyoutPriceCredits,
      "buyoutPriceCredits"
    ),
    expiresAt: asOptionalString(raw.expiresAt, "expiresAt")
  };
}

function parseDirectTradeSettlementBody(body: unknown): TradeBody {
  const raw = asObject(body, "request.body");
  const initiatorOffers = asOfferArray(
    raw.initiatorOffers,
    "initiatorOffers"
  ).map((offer, index) => parseTradeAssetOffer(offer, index));
  const recipientOffers = asOfferArray(
    raw.recipientOffers,
    "recipientOffers"
  ).map((offer, index) => parseTradeAssetOffer(offer, index));

  return {
    recipientPlayerId: asString(raw.recipientPlayerId, "recipientPlayerId"),
    initiatorCredits: asOptionalNonNegativeWholeNumber(
      raw.initiatorCredits,
      "initiatorCredits"
    ),
    recipientCredits: asOptionalNonNegativeWholeNumber(
      raw.recipientCredits,
      "recipientCredits"
    ),
    initiatorOffers,
    recipientOffers
  };
}

function resolveListingAnchorPrice(body: ListingBody): number {
  return body.fixedPriceCredits ?? body.buyoutPriceCredits ?? body.startingBidCredits ?? 0;
}

function resolveListingPurchasePrice(
  economyService: EconomyService,
  listingId: string
): number {
  const listing = economyService
    .getSnapshot()
    .marketListings.find((entry) => entry.id === listingId);
  if (!listing) {
    throw new DomainError(`Unknown listing: ${listingId}`, 404);
  }

  const purchasePrice = listing.fixedPriceCredits ?? listing.buyoutPriceCredits;
  if (purchasePrice == null) {
    throw new DomainError("This listing is not yet available for direct purchase.");
  }

  return purchasePrice;
}

export async function registerEconomyRoutes(
  app: FastifyInstance,
  economyService: EconomyService,
  factionService: FactionService,
  authService: AuthService
) {
  app.get("/api/economy/state", async (request) => {
    const session = await requireAuthSession(request, authService);

    return {
      state: economyService.getSnapshot(),
      tradeTerms: factionService.getTradeTermsForPlayer(session.playerId)
    };
  });

  app.post("/api/equipment/equip", async (request) => {
    const session = await requireAuthSession(request, authService);
    const body = asObject(request.body, "request.body");
    const gear = economyService.equipGear(
      session.playerId,
      asString(body.gearInstanceId, "gearInstanceId"),
      asString(body.monsterId, "monsterId")
    );

    return {
      gear,
      state: economyService.getSnapshot()
    };
  });

  app.post("/api/equipment/unequip", async (request) => {
    const session = await requireAuthSession(request, authService);
    const body = asObject(request.body, "request.body");
    const gear = economyService.unequipGear(
      session.playerId,
      asString(body.gearInstanceId, "gearInstanceId")
    );

    return {
      gear,
      state: economyService.getSnapshot()
    };
  });

  app.post("/api/market/listings", async (request, reply) => {
    const session = await requireAuthSession(request, authService);
    const listingBody = parseCreateMarketListingBody(request.body);
    const tradeTerms = factionService.getTradeTermsForPlayer(session.playerId);
    const anchorPrice = resolveListingAnchorPrice(listingBody);
    const brokerageFeeCredits = Math.max(
      0,
      Math.round((anchorPrice * tradeTerms.marketBrokerFeePercent) / 100)
    );
    if (
      brokerageFeeCredits > 0 &&
      economyService.getPlayerAccount(session.playerId).credits < brokerageFeeCredits
    ) {
      throw new DomainError(
        `Creating this listing needs ${brokerageFeeCredits} credits in broker fees.`
      );
    }

    const listing = economyService.createListing({
      sellerPlayerId: session.playerId,
      ...listingBody
    });
    if (brokerageFeeCredits > 0) {
      economyService.spendCredits(session.playerId, brokerageFeeCredits);
    }
    factionService.adjustReputation(session.playerId, tradeTerms.authorityFactionCode, {
      reputationDelta: 1,
      trustDelta: 1
    });

    return reply.code(201).send({
      listing,
      brokerageFeeCredits,
      tradeTerms: factionService.getTradeTermsForPlayer(session.playerId),
      state: economyService.getSnapshot()
    });
  });

  app.post("/api/market/listings/:listingId/cancel", async (request) => {
    const session = await requireAuthSession(request, authService);
    const params = asObject(request.params, "request.params");
    const listing = economyService.cancelListing(
      asString(params.listingId, "listingId"),
      session.playerId
    );

    return {
      listing,
      tradeTerms: factionService.getTradeTermsForPlayer(session.playerId),
      state: economyService.getSnapshot()
    };
  });

  app.post("/api/market/listings/:listingId/expire", async (request) => {
    const session = await requireAuthSession(request, authService);
    const params = asObject(request.params, "request.params");
    const listing = economyService.expireListingForSeller(
      asString(params.listingId, "listingId"),
      session.playerId
    );

    return {
      listing,
      tradeTerms: factionService.getTradeTermsForPlayer(session.playerId),
      state: economyService.getSnapshot()
    };
  });

  app.post("/api/market/listings/:listingId/purchase", async (request) => {
    const session = await requireAuthSession(request, authService);
    const params = asObject(request.params, "request.params");
    const listingId = asString(params.listingId, "listingId");
    const purchasePrice = resolveListingPurchasePrice(economyService, listingId);
    const tradeTerms = factionService.getTradeTermsForPlayer(session.playerId);
    const purchaseFeeCredits = Math.max(
      0,
      Math.round((purchasePrice * tradeTerms.marketPurchaseFeePercent) / 100)
    );
    if (
      economyService.getPlayerAccount(session.playerId).credits <
      purchasePrice + purchaseFeeCredits
    ) {
      throw new DomainError(
        `Buying this listing needs ${purchasePrice + purchaseFeeCredits} credits total.`
      );
    }

    const listing = economyService.purchaseListing(
      listingId,
      session.playerId
    );
    if (purchaseFeeCredits > 0) {
      economyService.spendCredits(session.playerId, purchaseFeeCredits);
    }
    factionService.adjustReputation(session.playerId, tradeTerms.authorityFactionCode, {
      reputationDelta: 1,
      trustDelta: 1
    });

    return {
      listing,
      purchaseFeeCredits,
      tradeTerms: factionService.getTradeTermsForPlayer(session.playerId),
      state: economyService.getSnapshot()
    };
  });

  app.post("/api/trades/settle", async (request, reply) => {
    const session = await requireAuthSession(request, authService);
    const trade = economyService.settleDirectTrade({
      initiatorPlayerId: session.playerId,
      ...parseDirectTradeSettlementBody(request.body)
    });

    return reply.code(201).send({
      trade,
      tradeTerms: factionService.getTradeTermsForPlayer(session.playerId),
      state: economyService.getSnapshot()
    });
  });
}
