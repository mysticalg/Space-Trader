import type { FastifyInstance } from "fastify";
import type { AuthService } from "../domain/auth.js";
import type { BattleService } from "../domain/battle.js";
import type { EconomyService } from "../domain/economy.js";
import { DomainError } from "../domain/DomainError.js";
import type { FactionService } from "../domain/factions.js";
import { starterPlanets } from "../gameData.js";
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

export async function registerTravelRoutes(
  app: FastifyInstance,
  economyService: EconomyService,
  battleService: BattleService,
  factionService: FactionService,
  authService: AuthService
) {
  app.get("/api/travel/state", async (request) => {
    const session = await requireAuthSession(request, authService);
    const player = economyService.getPlayerAccount(session.playerId);

    return {
      player,
      currentPlanetTradeTerms: factionService.getTradeTermsForPlayer(session.playerId),
      planets: starterPlanets.map((planet) => ({
        ...planet,
        authorityFactionName: factionService.getPlanetAuthorityForPlanet(planet.code).name,
        isCurrent: player.currentPlanetCode === planet.code,
        isUnlocked: player.playerLevel >= planet.minLevel,
        buyPriceMultiplier: factionService.getTradeTermsForPlayer(
          session.playerId,
          planet.code
        ).buyPriceMultiplier,
        marketBrokerFeePercent: factionService.getTradeTermsForPlayer(
          session.playerId,
          planet.code
        ).marketBrokerFeePercent,
        blockedReason:
          player.playerLevel >= planet.minLevel
            ? null
            : `Requires player level ${planet.minLevel}.`
      }))
    };
  });

  app.post("/api/travel/plot-course", async (request) => {
    const session = await requireAuthSession(request, authService);
    const body = asObject(request.body, "request.body");
    const player = economyService.getPlayerAccount(session.playerId);
    const planetCode = asString(body.planetCode, "planetCode");
    const destination = starterPlanets.find((planet) => planet.code === planetCode);

    if (!destination) {
      throw new DomainError(`Unknown planet: ${planetCode}`, 404);
    }

    if (player.playerLevel < destination.minLevel) {
      throw new DomainError(
        `${destination.name} requires player level ${destination.minLevel}.`,
        403
      );
    }

    if (battleService.getActiveBattleForPlayer(session.playerId)) {
      throw new DomainError("Finish or forfeit the active battle before traveling.", 409);
    }

    const updatedPlayer = economyService.setCurrentPlanet(session.playerId, destination.code);

    return {
      player: updatedPlayer,
      currentPlanetTradeTerms: factionService.getTradeTermsForPlayer(
        session.playerId,
        destination.code
      ),
      destination: {
        ...destination,
        authorityFactionName: factionService.getPlanetAuthorityForPlanet(destination.code).name,
        isCurrent: true,
        isUnlocked: true,
        buyPriceMultiplier: factionService.getTradeTermsForPlayer(
          session.playerId,
          destination.code
        ).buyPriceMultiplier,
        marketBrokerFeePercent: factionService.getTradeTermsForPlayer(
          session.playerId,
          destination.code
        ).marketBrokerFeePercent,
        blockedReason: null
      }
    };
  });
}
