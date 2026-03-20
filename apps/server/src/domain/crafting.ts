import { DomainError } from "./DomainError.js";
import { type FactionService, roundTradePrice } from "./factions.js";
import type { EconomyService, GearInventoryEntry, InventoryItemEntry, PlayerAccount } from "./economy.js";

export type CraftingStationType = "factory" | "ship_galley";

export interface CraftingIngredientRequirement {
  itemCode: string;
  quantity: number;
}

export interface CraftingRecipeDefinition {
  code: string;
  name: string;
  stationType: CraftingStationType;
  planetCode: string | null;
  outputType: "gear" | "item";
  outputCode: string;
  outputQuantity: number;
  minPlayerLevel: number;
  creditCost: number;
  ingredients: CraftingIngredientRequirement[];
  description: string;
}

export interface CraftingRecipeView extends CraftingRecipeDefinition {
  availableHere: boolean;
  unlockedForPlayer: boolean;
  craftableNow: boolean;
  missingIngredients: CraftingIngredientRequirement[];
}

export interface CraftingStateSnapshot {
  player: PlayerAccount;
  recipes: CraftingRecipeView[];
}

export interface CraftRecipeResult {
  recipe: CraftingRecipeDefinition;
  player: PlayerAccount;
  grantedGear: GearInventoryEntry[];
  grantedItems: InventoryItemEntry[];
}

const CRAFTING_RECIPES: CraftingRecipeDefinition[] = [
  {
    code: "factory-cinder-blade",
    name: "Factory: Cinder Lance Blade",
    stationType: "factory",
    planetCode: "ashen-reach",
    outputType: "gear",
    outputCode: "cinder-lance-blade",
    outputQuantity: 1,
    minPlayerLevel: 6,
    creditCost: 180,
    ingredients: [
      {
        itemCode: "ember-root",
        quantity: 4
      },
      {
        itemCode: "ancient-circuit",
        quantity: 2
      }
    ],
    description: "Forge a heat-tuned weapon in the Ashen Reach factory."
  },
  {
    code: "factory-quarry-array",
    name: "Factory: Quarry Breaker Array",
    stationType: "factory",
    planetCode: "ashen-reach",
    outputType: "gear",
    outputCode: "quarry-breaker-array",
    outputQuantity: 1,
    minPlayerLevel: 9,
    creditCost: 260,
    ingredients: [
      {
        itemCode: "scrap-metal",
        quantity: 8
      },
      {
        itemCode: "wild-resin",
        quantity: 3
      },
      {
        itemCode: "ancient-circuit",
        quantity: 2
      }
    ],
    description: "Forge a heavy weapon array for endgame bruisers."
  },
  {
    code: "galley-ship-stew",
    name: "Galley: Ship Stew",
    stationType: "ship_galley",
    planetCode: null,
    outputType: "item",
    outputCode: "ship-stew",
    outputQuantity: 1,
    minPlayerLevel: 1,
    creditCost: 25,
    ingredients: [
      {
        itemCode: "port-kelp",
        quantity: 2
      },
      {
        itemCode: "halo-moss",
        quantity: 1
      }
    ],
    description: "Cook a sustaining meal back on your ship."
  }
];

export class CraftingService {
  constructor(
    private readonly economyService: EconomyService,
    private readonly factionService?: FactionService
  ) {}

  getStateForPlayer(playerId: string): CraftingStateSnapshot {
    const player = this.economyService.getPlayerAccount(playerId);
    const priceMultiplier = this.getCraftingPriceMultiplier(player.id, player.currentPlanetCode);

    return {
      player,
      recipes: CRAFTING_RECIPES.map((recipe) =>
        this.toRecipeView(player, recipe, priceMultiplier)
      )
    };
  }

  craftRecipe(playerId: string, recipeCode: string): CraftRecipeResult {
    const player = this.economyService.getPlayerAccount(playerId);
    const recipe = this.getRecipeOrThrow(recipeCode);
    const priceMultiplier = this.getCraftingPriceMultiplier(player.id, player.currentPlanetCode);
    this.validateRecipeForPlayer(player, recipe);

    for (const ingredient of recipe.ingredients) {
      const availableQuantity = this.economyService.getAvailableItemQuantityByCode(
        player.id,
        ingredient.itemCode
      );
      if (availableQuantity < ingredient.quantity) {
        throw new DomainError(
          `Recipe ${recipe.code} needs ${ingredient.quantity} ${ingredient.itemCode} but only ${availableQuantity} are available.`
        );
      }
    }

    const notes = `Consumed ingredients for ${recipe.code}.`;
    const adjustedCreditCost = roundTradePrice(recipe.creditCost, priceMultiplier);
    this.economyService.spendCredits(player.id, adjustedCreditCost);
    this.economyService.consumeInventoryItems(player.id, recipe.ingredients, notes);

    const grantedGear: GearInventoryEntry[] = [];
    const grantedItems: InventoryItemEntry[] = [];
    if (recipe.outputType === "gear") {
      for (let count = 0; count < recipe.outputQuantity; count += 1) {
        grantedGear.push(
          this.economyService.grantGear(
            player.id,
            recipe.outputCode,
            `Crafted from recipe ${recipe.code}.`
          )
        );
      }
    } else {
      grantedItems.push(
        this.economyService.grantInventoryItem(
          player.id,
          recipe.outputCode,
          recipe.outputQuantity,
          `Cooked from recipe ${recipe.code}.`
        )
      );
    }

    return {
      recipe,
      player: this.economyService.getPlayerAccount(player.id),
      grantedGear,
      grantedItems
    };
  }

  private toRecipeView(
    player: PlayerAccount,
    recipe: CraftingRecipeDefinition,
    priceMultiplier: number
  ): CraftingRecipeView {
    const adjustedCreditCost = roundTradePrice(recipe.creditCost, priceMultiplier);
    const availableHere =
      recipe.planetCode == null || recipe.planetCode === player.currentPlanetCode;
    const unlockedForPlayer = player.playerLevel >= recipe.minPlayerLevel;
    const missingIngredients = recipe.ingredients
      .map((ingredient) => ({
        itemCode: ingredient.itemCode,
        quantity:
          ingredient.quantity -
          this.economyService.getAvailableItemQuantityByCode(player.id, ingredient.itemCode)
      }))
      .filter((ingredient) => ingredient.quantity > 0);
    const craftableNow =
      availableHere &&
      unlockedForPlayer &&
      player.credits >= adjustedCreditCost &&
      missingIngredients.length === 0;

    return {
      ...recipe,
      creditCost: adjustedCreditCost,
      availableHere,
      unlockedForPlayer,
      craftableNow,
      missingIngredients
    };
  }

  private getRecipeOrThrow(recipeCode: string): CraftingRecipeDefinition {
    const recipe = CRAFTING_RECIPES.find((entry) => entry.code === recipeCode);
    if (!recipe) {
      throw new DomainError(`Unknown crafting recipe: ${recipeCode}`, 404);
    }

    return recipe;
  }

  private validateRecipeForPlayer(
    player: PlayerAccount,
    recipe: CraftingRecipeDefinition
  ) {
    if (player.playerLevel < recipe.minPlayerLevel) {
      throw new DomainError(
        `Recipe ${recipe.name} requires player level ${recipe.minPlayerLevel}.`
      );
    }

    if (recipe.planetCode && recipe.planetCode !== player.currentPlanetCode) {
      throw new DomainError(
        `Recipe ${recipe.name} is only available on ${recipe.planetCode}.`
      );
    }
  }

  private getCraftingPriceMultiplier(playerId: string, planetCode: string): number {
    return (
      this.factionService?.getTradeTermsForPlayer(playerId, planetCode)
        .craftingPriceMultiplier ?? 1
    );
  }
}

export function createCraftingService(
  economyService: EconomyService,
  factionService?: FactionService
): CraftingService {
  return new CraftingService(economyService, factionService);
}
