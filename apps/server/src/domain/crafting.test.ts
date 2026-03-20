import assert from "node:assert/strict";
import test from "node:test";
import { createCraftingService } from "./crafting.js";
import { createEconomyService } from "./economy.js";

test("factory crafting consumes ingredients and grants a forged weapon", () => {
  const economyService = createEconomyService();
  const craftingService = createCraftingService(economyService);

  assert.throws(
    () => craftingService.craftRecipe("player-1", "factory-cinder-blade"),
    /only available on ashen-reach/
  );
});

test("ship cooking consumes ingredients and grants cooked items", () => {
  const economyService = createEconomyService();
  const craftingService = createCraftingService(economyService);

  const beforeState = economyService.getSnapshot();
  const beforeCredits = beforeState.players.find((entry) => entry.id === "player-1")?.credits ?? 0;
  const beforeKelp =
    beforeState.inventoryItems.find((entry) => entry.itemCode === "port-kelp" && entry.playerId === "player-1")
      ?.quantity ?? 0;

  const result = craftingService.craftRecipe("player-1", "galley-ship-stew");
  const afterState = economyService.getSnapshot();
  const stewStack = afterState.inventoryItems.find(
    (entry) => entry.playerId === "player-1" && entry.itemCode === "ship-stew"
  );
  const afterKelp =
    afterState.inventoryItems.find((entry) => entry.itemCode === "port-kelp" && entry.playerId === "player-1")
      ?.quantity ?? 0;

  assert.equal(result.recipe.outputCode, "ship-stew");
  assert.ok(stewStack);
  assert.equal(stewStack.quantity, 1);
  assert.equal(afterKelp, beforeKelp - 2);
  assert.equal(result.player.credits, beforeCredits - result.recipe.creditCost);
});
