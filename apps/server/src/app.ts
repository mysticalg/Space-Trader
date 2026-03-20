import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import websocket from "@fastify/websocket";
import { createInMemoryAuthService, type AuthService } from "./domain/auth.js";
import {
  createBattleService,
  type BattleService
} from "./domain/battle.js";
import {
  createChatService,
  type ChatService
} from "./domain/chat.js";
import {
  createCombatService,
  type CombatService
} from "./domain/combat.js";
import {
  createCraftingService,
  type CraftingService
} from "./domain/crafting.js";
import { DomainError } from "./domain/DomainError.js";
import {
  createEconomyService,
  type EconomyService
} from "./domain/economy.js";
import {
  createFactionService,
  type FactionService
} from "./domain/factions.js";
import {
  bootstrapAuth,
  bootstrapCombat,
  bootstrapCrafting,
  bootstrapEconomy,
  bootstrapFactions,
  bootstrapProgression,
  starterPlanets,
  toolbar
} from "./gameData.js";
import type { DatabaseRuntimeInfo } from "./infrastructure/database.js";
import { registerAuthRoutes } from "./routes/authRoutes.js";
import { registerBattleRoutes } from "./routes/battleRoutes.js";
import { registerChatRoutes } from "./routes/chatRoutes.js";
import { registerCombatRoutes } from "./routes/combatRoutes.js";
import { registerCraftingRoutes } from "./routes/craftingRoutes.js";
import { registerEconomyRoutes } from "./routes/economyRoutes.js";
import { registerFactionRoutes } from "./routes/factionRoutes.js";
import { registerTravelRoutes } from "./routes/travelRoutes.js";

export interface CreateAppOptions {
  authService?: AuthService;
  authBackend?: "memory" | "mysql";
  battleService?: BattleService;
  battleBackend?: "memory-prototype" | "mysql";
  chatService?: ChatService;
  chatBackend?: "memory-prototype" | "mysql";
  combatService?: CombatService;
  combatBackend?: "memory-prototype" | "mysql";
  craftingService?: CraftingService;
  craftingBackend?: "memory-prototype" | "mysql";
  economyService?: EconomyService;
  economyBackend?: "memory-prototype" | "mysql";
  factionService?: FactionService;
  factionBackend?: "memory-prototype" | "mysql";
  runtimeMode?: "development-prototype" | "online-server";
  databaseInfo?: DatabaseRuntimeInfo;
  logger?: boolean;
}

export async function createApp(
  options: CreateAppOptions = {}
): Promise<FastifyInstance> {
  const app = Fastify({
    logger: options.logger ?? true
  });
  const authService = options.authService ?? createInMemoryAuthService();
  const economyService = options.economyService ?? createEconomyService();
  const factionService = options.factionService ?? createFactionService(economyService);
  const chatService = options.chatService ?? createChatService(economyService);
  const combatService =
    options.combatService ?? createCombatService(economyService, factionService);
  const battleService =
    options.battleService ?? createBattleService(combatService, economyService);
  const craftingService =
    options.craftingService ?? createCraftingService(economyService, factionService);

  await app.register(cors, {
    origin: true
  });

  await app.register(websocket);
  await registerAuthRoutes(app, authService);
  await registerBattleRoutes(app, battleService, authService);
  await registerChatRoutes(app, chatService, authService);
  await registerCombatRoutes(app, combatService, factionService, authService);
  await registerCraftingRoutes(app, craftingService, factionService, authService);
  await registerEconomyRoutes(app, economyService, factionService, authService);
  await registerFactionRoutes(app, factionService, authService);
  await registerTravelRoutes(app, economyService, battleService, factionService, authService);

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof DomainError) {
      return reply.status(error.statusCode).send({
        error: error.message
      });
    }

    app.log.error(error);
    return reply.status(500).send({
      error: "Internal server error"
    });
  });

  app.get("/health", async () => {
    return {
      status: "ok",
      service: "space-trader-server",
      checkedAt: new Date().toISOString(),
      auth: bootstrapAuth,
      database: options.databaseInfo ?? {
        driver: "mysql",
        configured: false,
        status: "not_configured"
      },
      services: {
        runtimeMode: options.runtimeMode ?? "development-prototype",
        authBackend: options.authBackend ?? "memory",
        battleBackend: options.battleBackend ?? "memory-prototype",
        chatBackend: options.chatBackend ?? "memory-prototype",
        combatBackend: options.combatBackend ?? "memory-prototype",
        craftingBackend: options.craftingBackend ?? "memory-prototype",
        economyBackend: options.economyBackend ?? "memory-prototype",
        factionBackend: options.factionBackend ?? "memory-prototype"
      },
      economy: {
        mode: options.economyBackend ?? "memory-prototype",
        ...bootstrapEconomy
      },
      combat: {
        mode: options.combatBackend ?? "memory-prototype",
        ...bootstrapCombat,
        ...combatService.getCatalogSummary()
      },
      crafting: {
        mode: options.craftingBackend ?? "memory-prototype",
        ...bootstrapCrafting
      },
      factions: {
        mode: options.factionBackend ?? "memory-prototype",
        ...bootstrapFactions
      }
    };
  });

  app.get("/api/bootstrap", async () => {
    return {
      game: "Space Trader",
      platforms: ["windows", "macos", "mobile-web"],
      combatMode: "turn-based",
      combat: {
        ...bootstrapCombat,
        ...combatService.getCatalogSummary()
      },
      crafting: bootstrapCrafting,
      progression: bootstrapProgression,
      auth: bootstrapAuth,
      economy: bootstrapEconomy,
      factions: bootstrapFactions,
      toolbar,
      starterPlanets
    };
  });

  app.get("/ws", { websocket: true }, (socket) => {
    socket.send(
      JSON.stringify({
        type: "welcome",
        message: "Realtime service placeholder connected"
      })
    );

    socket.on("message", (rawMessage: unknown) => {
      socket.send(
        JSON.stringify({
          type: "echo",
          received: String(rawMessage)
        })
      );
    });
  });

  return app;
}
