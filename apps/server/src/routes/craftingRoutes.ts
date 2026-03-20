import type { FastifyInstance } from "fastify";
import type { AuthService } from "../domain/auth.js";
import { CraftingService } from "../domain/crafting.js";
import { DomainError } from "../domain/DomainError.js";
import type { FactionService } from "../domain/factions.js";
import { requireAuthSession } from "./authContext.js";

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

export async function registerCraftingRoutes(
  app: FastifyInstance,
  craftingService: CraftingService,
  factionService: FactionService,
  authService: AuthService
) {
  app.get("/api/crafting/state", async (request) => {
    const session = await requireAuthSession(request, authService);

    return {
      state: craftingService.getStateForPlayer(session.playerId),
      tradeTerms: factionService.getTradeTermsForPlayer(session.playerId)
    };
  });

  app.post("/api/crafting/recipes/:recipeCode/craft", async (request, reply) => {
    const session = await requireAuthSession(request, authService);
    const params = asObject(request.params, "request.params");
    const result = craftingService.craftRecipe(
      session.playerId,
      asString(params.recipeCode, "recipeCode")
    );

    return reply.code(201).send({
      result,
      state: craftingService.getStateForPlayer(session.playerId),
      tradeTerms: factionService.getTradeTermsForPlayer(session.playerId)
    });
  });
}
