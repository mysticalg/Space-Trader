import type { Pool, RowDataPacket } from "mysql2/promise";
import {
  createSessionToken,
  createSessionWindow,
  type AuthService,
  type AuthSession
} from "../../domain/auth.js";
import { DomainError } from "../../domain/DomainError.js";
import {
  hashSessionToken,
  verifyPasswordHash
} from "../passwordHash.js";

interface PlayerRow extends RowDataPacket {
  id: number;
  username: string;
  password_hash: string | null;
}

interface SessionRow extends RowDataPacket {
  player_id: number;
  username: string;
  created_at: Date | string;
  expires_at: Date | string;
  is_revoked: number;
}

function toRuntimePlayerId(playerId: number, username: string): string {
  const normalizedUsername = username.trim().toLowerCase();

  if (normalizedUsername === "captain-aria") {
    return "player-1";
  }

  if (normalizedUsername === "broker-nyx") {
    return "player-2";
  }

  return `player-${playerId}`;
}

export class MySqlAuthService implements AuthService {
  constructor(private readonly pool: Pool) {}

  async login(username: string, password: string): Promise<AuthSession> {
    const normalizedUsername = username.trim().toLowerCase();
    const [rows] = await this.pool.query<PlayerRow[]>(
      `
        SELECT id, username, password_hash
        FROM players
        WHERE LOWER(username) = ?
        LIMIT 1
      `,
      [normalizedUsername]
    );

    const player = rows[0];
    if (!player || !verifyPasswordHash(password, player.password_hash)) {
      throw new DomainError("Invalid username or password.", 401);
    }

    const token = createSessionToken();
    const tokenHash = hashSessionToken(token);
    const { createdAt, expiresAt } = createSessionWindow();

    await this.pool.execute(
      `
        INSERT INTO player_sessions (
          player_id,
          session_token_hash,
          expires_at,
          last_seen_at
        )
        VALUES (?, ?, ?, ?)
      `,
      [player.id, tokenHash, expiresAt, createdAt]
    );

    await this.pool.execute(
      `
        UPDATE players
        SET last_login_at = ?
        WHERE id = ?
      `,
      [createdAt, player.id]
    );

    return {
      token,
      playerId: toRuntimePlayerId(player.id, player.username),
      username: player.username,
      createdAt,
      expiresAt
    };
  }

  async getSession(token: string): Promise<AuthSession | null> {
    const tokenHash = hashSessionToken(token);
    const [rows] = await this.pool.query<SessionRow[]>(
      `
        SELECT
          ps.player_id,
          p.username,
          ps.created_at,
          ps.expires_at,
          ps.is_revoked
        FROM player_sessions ps
        INNER JOIN players p ON p.id = ps.player_id
        WHERE ps.session_token_hash = ?
        LIMIT 1
      `,
      [tokenHash]
    );

    const session = rows[0];
    if (!session || session.is_revoked) {
      return null;
    }

    const expiresAt =
      session.expires_at instanceof Date
        ? session.expires_at.toISOString()
        : new Date(session.expires_at).toISOString();
    const createdAt =
      session.created_at instanceof Date
        ? session.created_at.toISOString()
        : new Date(session.created_at).toISOString();

    if (Date.parse(expiresAt) <= Date.now()) {
      return null;
    }

    await this.pool.execute(
      `
        UPDATE player_sessions
        SET last_seen_at = CURRENT_TIMESTAMP
        WHERE session_token_hash = ?
      `,
      [tokenHash]
    );

    return {
      token,
      playerId: toRuntimePlayerId(session.player_id, session.username),
      username: session.username,
      createdAt,
      expiresAt
    };
  }

  async requireSession(token: string): Promise<AuthSession> {
    const session = await this.getSession(token);
    if (!session) {
      throw new DomainError("Authentication required.", 401);
    }

    return session;
  }

  async revokeSession(token: string): Promise<void> {
    const tokenHash = hashSessionToken(token);
    await this.pool.execute(
      `
        UPDATE player_sessions
        SET is_revoked = 1
        WHERE session_token_hash = ?
      `,
      [tokenHash]
    );
  }
}
