import type { FastifyInstance } from "fastify";
import type { AuthService } from "../domain/auth.js";
import {
  type BattleActionKind,
  type BattleService
} from "../domain/battle.js";
import { DomainError } from "../domain/DomainError.js";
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

function asAction(value: unknown, fieldName: string): BattleActionKind {
  const normalized = asString(value, fieldName);
  if (normalized === "basic_attack" || normalized === "ability") {
    return normalized;
  }

  throw new DomainError(`${fieldName} must be one of: basic_attack, ability.`);
}

export async function registerBattleRoutes(
  app: FastifyInstance,
  battleService: BattleService,
  authService: AuthService
) {
  app.get("/api/battles/active", async (request) => {
    const session = await requireAuthSession(request, authService);

    return {
      session: battleService.getActiveBattleForPlayer(session.playerId)
    };
  });

  app.post("/api/battles/start", async (request, reply) => {
    const session = await requireAuthSession(request, authService);
    const body = asObject(request.body, "request.body");

    const battleSession = battleService.startNpcBattle({
      playerId: session.playerId,
      battleCode: asString(body.battleCode, "battleCode"),
      monsterId: asString(body.monsterId, "monsterId")
    });

    return reply.code(201).send({
      session: battleSession
    });
  });

  app.post("/api/battles/:sessionId/turns", async (request) => {
    const session = await requireAuthSession(request, authService);
    const body = asObject(request.body, "request.body");
    const params = request.params as Record<string, unknown>;
    const action = asAction(body.action, "action");
    const abilityCode = asOptionalString(body.abilityCode, "abilityCode");

    if (action === "ability" && !abilityCode) {
      throw new DomainError("abilityCode is required when action is ability.");
    }

    return {
      session: battleService.resolveTurn({
        playerId: session.playerId,
        sessionId: asString(params.sessionId, "sessionId"),
        action,
        abilityCode
      })
    };
  });

  app.post("/api/battles/:sessionId/forfeit", async (request) => {
    const session = await requireAuthSession(request, authService);
    const params = request.params as Record<string, unknown>;

    return {
      session: battleService.forfeitBattle(
        session.playerId,
        asString(params.sessionId, "sessionId")
      )
    };
  });
}
