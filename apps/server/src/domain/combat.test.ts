import assert from "node:assert/strict";
import test from "node:test";
import { createCombatService } from "./combat.js";
import { createEconomyService } from "./economy.js";

test("combat service exposes hundreds of NPC battles with level gating", () => {
  const economyService = createEconomyService();
  const combatService = createCombatService(economyService);

  const page = combatService.listNpcBattles("player-1", {
    limit: 20
  });

  assert.equal(page.totalBattles, 300);
  assert.equal(page.battles.length, 20);
  assert.ok(page.unlockedBattles > 0);
  assert.ok(page.filteredBattles >= page.battles.length);
  assert.ok(
    page.battles.every((battle) => battle.recommendedPlayerLevel >= battle.minPlayerLevel)
  );
});

test("skill shop purchases spend credits and improve monster stats", () => {
  const economyService = createEconomyService();
  const combatService = createCombatService(economyService);

  const beforeState = combatService.getStateForPlayer("player-1");
  const beforeMonster = beforeState.monsterProfiles.find(
    (monster) => monster.monsterId === "monster-1"
  );
  assert.ok(beforeMonster);

  const result = combatService.purchaseSkillUpgrade({
    playerId: "player-1",
    monsterId: "monster-1",
    upgradeCode: "fortified-core"
  });

  assert.ok(result.purchase.creditsSpent > 0);
  assert.equal(
    result.player.credits,
    beforeState.player.credits - result.purchase.creditsSpent
  );
  assert.ok(
    result.monsterProfile.effectiveStats.health > beforeMonster.effectiveStats.health
  );
});

test("skill shop upgrades respect planet inventory", () => {
  const economyService = createEconomyService();
  const combatService = createCombatService(economyService);

  assert.throws(
    () =>
      combatService.purchaseSkillUpgrade({
        playerId: "player-1",
        monsterId: "monster-1",
        upgradeCode: "ghost-veils"
      }),
    /not sold on/
  );
});
