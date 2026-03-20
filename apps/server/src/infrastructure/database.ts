import mysql, { type Pool } from "mysql2/promise";

export interface DatabaseRuntimeInfo {
  driver: "mysql";
  configured: boolean;
  status: "not_configured" | "connected" | "connection_failed";
  error?: string;
}

export interface DatabaseRuntime {
  info: DatabaseRuntimeInfo;
  pool: Pool | null;
  close(): Promise<void>;
}

export async function createDatabaseRuntime(
  mysqlUrl?: string
): Promise<DatabaseRuntime> {
  if (!mysqlUrl) {
    return {
      info: {
        driver: "mysql",
        configured: false,
        status: "not_configured"
      },
      pool: null,
      async close() {}
    };
  }

  try {
    const pool = mysql.createPool({
      uri: mysqlUrl,
      connectionLimit: 4
    });

    await pool.query("SELECT 1");

    return {
      info: {
        driver: "mysql",
        configured: true,
        status: "connected"
      },
      pool,
      async close() {
        await pool.end();
      }
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown database connection error";

    return {
      info: {
        driver: "mysql",
        configured: true,
        status: "connection_failed",
        error: message
      },
      pool: null,
      async close() {}
    };
  }
}
