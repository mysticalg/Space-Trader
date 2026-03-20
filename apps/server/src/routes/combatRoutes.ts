import type { FastifyInstance } from "fastify";
import type { AuthService } from "../domain/auth.js";
import {
  CombatService,
  type CombatEncounterType
} from "../domain/combat.js";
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

function asOptionalString(value: unknown, fieldName: string): string | undefined {
  if (value == null) {
    return undefined;
  }

  return asString(value, fieldName);
}

function asOptionalWholeNumber(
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

function asOptionalEncounterType(
  value: unknown,
  fieldName: string
): CombatEncounterType | undefined {
  if (value == null) {
    return undefined;
  }

  const normalized = asString(value, fieldName);
  if (
    normalized === "arena" ||
    normalized === "wild" ||
    normalized === "rival" ||
    normalized === "champion"
  ) {
    return normalized;
  }

  throw new DomainError(
    `${fieldName} must be one of: arena, wild, rival, champion.`
  );
}

export async function registerCombatRoutes(
  app: FastifyInstance,
  combatService: CombatService,
  factionService: FactionService,
  authService: AuthService
) {
  app.get("/api/combat/state", async (request) => {
    const session = await requireAuthSession(request, authService);

    return {
      state: combatService.getStateForPlayer(session.playerId),
      tradeTerms: factionService.getTradeTermsForPlayer(session.playerId)
    };
  });

  app.get("/api/combat/npc-battles", async (request) => {
    const session = await requireAuthSession(request, authService);
    const query = (request.query ?? {}) as Record<string, unknown>;

    return {
      catalog: combatService.listNpcBattles(session.playerId, {
        planetCode: asOptionalString(query.planetCode, "planetCode"),
        encounterType: asOptionalEncounterType(
          query.encounterType,
          "encounterType"
        ),
        offset: asOptionalWholeNumber(query.offset, "offset"),
        limit: asOptionalWholeNumber(query.limit, "limit")
      })
    };
  });

  app.post("/api/combat/skill-shop/purchase", async (request, reply) => {
    const session = await requireAuthSession(request, authService);
    const body = asObject(request.body, "request.body");
    const result = combatService.purchaseSkillUpgrade({
      playerId: session.playerId,
      monsterId: asString(body.monsterId, "monsterId"),
      upgradeCode: asString(body.upgradeCode, "upgradeCode"),
      ranks: asOptionalWholeNumber(body.ranks, "ranks")
    });

    return reply.code(201).send({
      result,
      state: combatService.getStateForPlayer(session.playerId),
      tradeTerms: factionService.getTradeTermsForPlayer(session.playerId)
    });
  });
}
