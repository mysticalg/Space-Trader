export interface ServerConfig {
  host: string;
  port: number;
  allowInMemoryServices: boolean;
  mysqlUrl?: string;
}

function parsePort(rawPort: string | undefined): number {
  if (!rawPort) {
    return 4000;
  }

  const port = Number(rawPort);
  if (!Number.isInteger(port) || port <= 0) {
    throw new Error("PORT must be a positive integer.");
  }

  return port;
}

function parseBoolean(rawValue: string | undefined, defaultValue: boolean): boolean {
  if (rawValue == null) {
    return defaultValue;
  }

  const normalized = rawValue.trim().toLowerCase();
  if (["1", "true", "yes", "on"].includes(normalized)) {
    return true;
  }

  if (["0", "false", "no", "off"].includes(normalized)) {
    return false;
  }

  throw new Error("ALLOW_IN_MEMORY_SERVICES must be a boolean value.");
}

export function getServerConfig(): ServerConfig {
  return {
    host: process.env.HOST ?? "0.0.0.0",
    port: parsePort(process.env.PORT),
    allowInMemoryServices: parseBoolean(
      process.env.ALLOW_IN_MEMORY_SERVICES,
      false
    ),
    mysqlUrl: process.env.MYSQL_URL
  };
}
