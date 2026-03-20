import "dotenv/config";
import { createApp } from "./app.js";
import { createInMemoryAuthService } from "./domain/auth.js";
import { createBattleService } from "./domain/battle.js";
import { createChatService } from "./domain/chat.js";
import { createCombatService } from "./domain/combat.js";
import { createCraftingService } from "./domain/crafting.js";
import { createEconomyService } from "./domain/economy.js";
import { createFactionService } from "./domain/factions.js";
import { getServerConfig } from "./config.js";
import { createDatabaseRuntime } from "./infrastructure/database.js";
import { MySqlAuthService } from "./infrastructure/mysql/MySqlAuthService.js";

async function main() {
  const config = getServerConfig();
  const databaseRuntime = await createDatabaseRuntime(config.mysqlUrl);

  try {
    if (!config.allowInMemoryServices) {
      if (databaseRuntime.info.status !== "connected" || !databaseRuntime.pool) {
        throw new Error(
          "Online server startup requires a working MYSQL_URL connection. Set ALLOW_IN_MEMORY_SERVICES=true only for development prototyping."
        );
      }

      throw new Error(
        "MySQL-backed economy persistence is not wired yet. Refusing to start the online server with in-memory gameplay state. Set ALLOW_IN_MEMORY_SERVICES=true only for development prototyping."
      );
    }

    const authService = databaseRuntime.pool
      ? new MySqlAuthService(databaseRuntime.pool)
      : createInMemoryAuthService();
    const economyService = createEconomyService();
    const factionService = createFactionService(economyService);
    const chatService = createChatService(economyService);
    const combatService = createCombatService(economyService, factionService);
    const battleService = createBattleService(combatService, economyService);
    const craftingService = createCraftingService(economyService, factionService);
    const app = await createApp({
      authService,
      authBackend: databaseRuntime.pool ? "mysql" : "memory",
      battleService,
      battleBackend: "memory-prototype",
      chatService,
      chatBackend: "memory-prototype",
      combatService,
      combatBackend: "memory-prototype",
      craftingService,
      craftingBackend: "memory-prototype",
      economyService,
      economyBackend: "memory-prototype",
      factionService,
      factionBackend: "memory-prototype",
      databaseInfo: databaseRuntime.info,
      runtimeMode: "development-prototype",
      logger: true
    });

    await app.listen({ port: config.port, host: config.host });

    async function shutdown() {
      await app.close();
      await databaseRuntime.close();
    }

    process.on("SIGINT", () => {
      void shutdown().finally(() => process.exit(0));
    });

    process.on("SIGTERM", () => {
      void shutdown().finally(() => process.exit(0));
    });
  } catch (error) {
    await databaseRuntime.close();
    throw error;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
