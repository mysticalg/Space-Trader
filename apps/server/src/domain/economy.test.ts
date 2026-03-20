import assert from "node:assert/strict";
import test from "node:test";
import { DomainError } from "./DomainError.js";
import { createEconomyService } from "./economy.js";

test("item listings reserve quantity and release it on cancel", () => {
  const service = createEconomyService();

  const listing = service.createListing({
    sellerPlayerId: "player-1",
    assetType: "item",
    inventoryItemId: "stack-1",
    listedQuantity: 5,
    fixedPriceCredits: 150
  });

  let snapshot = service.getSnapshot();
  const sourceStack = snapshot.inventoryItems.find((entry) => entry.id === "stack-1");
  assert.ok(sourceStack);
  assert.equal(sourceStack.reservedQuantity, 5);
  assert.equal(listing.status, "active");
  assert.equal(snapshot.inventoryLedger.length, 1);

  const cancelledListing = service.cancelListing(listing.id, "player-1");
  snapshot = service.getSnapshot();
  const releasedStack = snapshot.inventoryItems.find((entry) => entry.id === "stack-1");
  assert.ok(releasedStack);
  assert.equal(releasedStack.reservedQuantity, 0);
  assert.equal(cancelledListing.status, "cancelled");
  assert.equal(snapshot.inventoryLedger.length, 2);
});

test("purchasing a monster listing transfers ownership and credits", () => {
  const service = createEconomyService();
  const listing = service.createListing({
    sellerPlayerId: "player-1",
    assetType: "monster",
    monsterInstanceId: "monster-1",
    fixedPriceCredits: 320
  });

  const soldListing = service.purchaseListing(listing.id, "player-2");
  const snapshot = service.getSnapshot();
  const soldMonster = snapshot.monsters.find((entry) => entry.id === "monster-1");
  const seller = snapshot.players.find((entry) => entry.id === "player-1");
  const buyer = snapshot.players.find((entry) => entry.id === "player-2");

  assert.ok(soldMonster);
  assert.ok(seller);
  assert.ok(buyer);
  assert.equal(soldListing.status, "sold");
  assert.equal(soldListing.buyerPlayerId, "player-2");
  assert.equal(soldMonster.ownerPlayerId, "player-2");
  assert.equal(soldMonster.inventoryStatus, "stored");
  assert.equal(seller.credits, 1920);
  assert.equal(buyer.credits, 930);
  assert.equal(snapshot.inventoryLedger.length, 3);
});

test("direct trades transfer items, gear, and credits", () => {
  const service = createEconomyService();

  const trade = service.settleDirectTrade({
    initiatorPlayerId: "player-1",
    recipientPlayerId: "player-2",
    initiatorCredits: 120,
    recipientCredits: 0,
    initiatorOffers: [
      {
        assetType: "item",
        inventoryItemId: "stack-2",
        itemQuantity: 3
      }
    ],
    recipientOffers: [
      {
        assetType: "gear",
        gearInstanceId: "gear-2"
      }
    ]
  });

  const snapshot = service.getSnapshot();
  const sender = snapshot.players.find((entry) => entry.id === "player-1");
  const recipient = snapshot.players.find((entry) => entry.id === "player-2");
  const sourceStack = snapshot.inventoryItems.find((entry) => entry.id === "stack-2");
  const receivedStack = snapshot.inventoryItems.find(
    (entry) => entry.playerId === "player-2" && entry.itemCode === "wild-resin"
  );
  const tradedGear = snapshot.gear.find((entry) => entry.id === "gear-2");

  assert.equal(trade.initiatorPlayerId, "player-1");
  assert.ok(sender);
  assert.ok(recipient);
  assert.ok(sourceStack);
  assert.ok(receivedStack);
  assert.ok(tradedGear);
  assert.equal(sender.credits, 1480);
  assert.equal(recipient.credits, 1370);
  assert.equal(sourceStack.quantity, 5);
  assert.equal(sourceStack.reservedQuantity, 0);
  assert.equal(receivedStack.quantity, 3);
  assert.equal(tradedGear.ownerPlayerId, "player-1");
  assert.equal(tradedGear.inventoryStatus, "stored");
  assert.equal(snapshot.inventoryLedger.length, 4);
});

test("assigned monsters cannot be listed", () => {
  const service = createEconomyService();

  assert.throws(
    () =>
      service.createListing({
        sellerPlayerId: "player-1",
        assetType: "monster",
        monsterInstanceId: "monster-2",
        fixedPriceCredits: 250
      }),
    (error: unknown) =>
      error instanceof DomainError &&
      error.message.includes("Only stored monsters can be listed")
  );
});

test("equipping gear assigns it to the monster and frees the old slot item", () => {
  const service = createEconomyService();

  service.equipGear("player-1", "gear-3", "monster-1");
  service.equipGear("player-1", "gear-4", "monster-1");
  const replacement = service.grantGear(
    "player-1",
    "quarry-breaker-array",
    "Granted for slot replacement test."
  );
  service.equipGear("player-1", replacement.id, "monster-1");

  const snapshot = service.getSnapshot();
  const equippedWeapon = snapshot.gear.find((entry) => entry.id === replacement.id);
  const previousWeapon = snapshot.gear.find((entry) => entry.id === "gear-3");
  const trinket = snapshot.gear.find((entry) => entry.id === "gear-4");

  assert.ok(equippedWeapon);
  assert.ok(previousWeapon);
  assert.ok(trinket);
  assert.equal(equippedWeapon.inventoryStatus, "equipped");
  assert.equal(equippedWeapon.equippedMonsterId, "monster-1");
  assert.equal(previousWeapon.inventoryStatus, "stored");
  assert.equal(previousWeapon.equippedMonsterId, null);
  assert.equal(trinket.inventoryStatus, "equipped");
});

test("unequipping gear returns it to stored state", () => {
  const service = createEconomyService();

  service.equipGear("player-1", "gear-3", "monster-1");
  const updatedGear = service.unequipGear("player-1", "gear-3");

  assert.equal(updatedGear.inventoryStatus, "stored");
  assert.equal(updatedGear.equippedMonsterId, null);
});
