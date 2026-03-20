import assert from "node:assert/strict";
import test from "node:test";
import { createBattleService } from "./battle.js";
import { createCombatService } from "./combat.js";
import { createEconomyService } from "./economy.js";

test("battle service can complete a starter fight and award credits plus drops", () => {
  const economyService = createEconomyService();
  const combatService = createCombatService(economyService);
  const battleService = createBattleService(combatService, economyService);
  const starterBattle = combatService.listNpcBattles("player-1", {
    limit: 1
  }).battles[0];
  const startingCredits = economyService.getPlayerAccount("player-1").credits;
  const startingItemTotal = economyService
    .getSnapshot()
    .inventoryItems.filter((entry) => entry.playerId === "player-1")
    .reduce((total, entry) => total + entry.quantity, 0);

  let session = battleService.startNpcBattle({
    playerId: "player-1",
    battleCode: starterBattle.code,
    monsterId: "monster-2"
  });

  let turnCount = 0;
  while (session.status === "active" && turnCount < 20) {
    session = battleService.resolveTurn({
      playerId: "player-1",
      sessionId: session.id,
      action: "ability",
      abilityCode: session.playerCombatant.abilityCodes[0]
    });
    turnCount += 1;
  }

  assert.equal(session.status, "won");
  assert.ok(session.rewards);
  assert.ok(session.rewards.credits > 0);
  assert.ok(session.rewards.itemCodes.length > 0);
  assert.ok(economyService.getPlayerAccount("player-1").credits > startingCredits);
  const endingItemTotal = economyService
    .getSnapshot()
    .inventoryItems.filter((entry) => entry.playerId === "player-1")
    .reduce((total, entry) => total + entry.quantity, 0);
  assert.ok(endingItemTotal > startingItemTotal);
});

test("battle service lets players forfeit an active fight", () => {
  const economyService = createEconomyService();
  const combatService = createCombatService(economyService);
  const battleService = createBattleService(combatService, economyService);
  const starterBattle = combatService.listNpcBattles("player-1", {
    limit: 1
  }).battles[0];

  const session = battleService.startNpcBattle({
    playerId: "player-1",
    battleCode: starterBattle.code,
    monsterId: "monster-1"
  });
  const forfeitedSession = battleService.forfeitBattle("player-1", session.id);

  assert.equal(forfeitedSession.status, "forfeited");
  assert.match(
    forfeitedSession.log[forfeitedSession.log.length - 1]?.message ?? "",
    /disengages/
  );
});
