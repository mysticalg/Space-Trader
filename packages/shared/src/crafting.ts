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

export interface CraftRecipeRequest {
  recipeCode: string;
}
