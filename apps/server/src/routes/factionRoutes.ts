import type { FastifyInstance } from "fastify";
import type { AuthService } from "../domain/auth.js";
import {
  FactionService,
  type PlayerFactionCode
} from "../domain/factions.js";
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

function asPlayerFactionCode(value: unknown, fieldName: string): PlayerFactionCode {
  const normalized = asString(value, fieldName);
  if (
    normalized === "pirates" ||
    normalized === "corps" ||
    normalized === "industrial" ||
    normalized === "commercial" ||
    normalized === "military" ||
    normalized === "civilian"
  ) {
    return normalized;
  }

  throw new DomainError(
    `${fieldName} must be one of: pirates, corps, industrial, commercial, military, civilian.`
  );
}

export async function registerFactionRoutes(
  app: FastifyInstance,
  factionService: FactionService,
  authService: AuthService
) {
  app.get("/api/factions/state", async (request) => {
    const session = await requireAuthSession(request, authService);

    return {
      state: factionService.getStateForPlayer(session.playerId)
    };
  });

  app.post("/api/factions/select", async (request, reply) => {
    const session = await requireAuthSession(request, authService);
    const body = asObject(request.body, "request.body");
    const result = factionService.selectPlayerFaction(
      session.playerId,
      asPlayerFactionCode(body.factionCode, "factionCode")
    );

    return reply.code(201).send(result);
  });
}
