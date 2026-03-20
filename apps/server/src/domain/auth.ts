import crypto from "node:crypto";
import { DomainError } from "./DomainError.js";

export interface AuthAccount {
  playerId: string;
  username: string;
  password: string;
}

export interface AuthSession {
  token: string;
  playerId: string;
  username: string;
  createdAt: string;
  expiresAt: string;
}

export interface AuthService {
  login(username: string, password: string): Promise<AuthSession> | AuthSession;
  getSession(token: string): Promise<AuthSession | null> | AuthSession | null;
  requireSession(token: string): Promise<AuthSession> | AuthSession;
  revokeSession(token: string): Promise<void> | void;
}

const SESSION_DURATION_MS = 1000 * 60 * 60 * 12;

const SAMPLE_ACCOUNTS: AuthAccount[] = [
  {
    playerId: "player-1",
    username: "captain-aria",
    password: "Dockside#123"
  },
  {
    playerId: "player-2",
    username: "broker-nyx",
    password: "TradeRoute#456"
  }
];

function now(): number {
  return Date.now();
}

function toIso(timestamp: number): string {
  return new Date(timestamp).toISOString();
}

export function createSessionWindow(startTimestamp = now()) {
  return {
    createdAt: toIso(startTimestamp),
    expiresAt: toIso(startTimestamp + SESSION_DURATION_MS)
  };
}

export function createSessionToken(): string {
  return crypto.randomBytes(24).toString("hex");
}

export class InMemoryAuthService implements AuthService {
  private readonly accounts = SAMPLE_ACCOUNTS;
  private readonly sessions = new Map<string, AuthSession>();

  login(username: string, password: string): AuthSession {
    const normalizedUsername = username.trim().toLowerCase();
    const account = this.accounts.find(
      (entry) => entry.username.toLowerCase() === normalizedUsername
    );

    if (!account || account.password !== password) {
      throw new DomainError("Invalid username or password.", 401);
    }

    const { createdAt, expiresAt } = createSessionWindow();
    const session: AuthSession = {
      token: createSessionToken(),
      playerId: account.playerId,
      username: account.username,
      createdAt,
      expiresAt
    };

    this.sessions.set(session.token, session);
    return session;
  }

  getSession(token: string): AuthSession | null {
    const session = this.sessions.get(token);
    if (!session) {
      return null;
    }

    if (Date.parse(session.expiresAt) <= now()) {
      this.sessions.delete(token);
      return null;
    }

    return session;
  }

  requireSession(token: string): AuthSession {
    const session = this.getSession(token);
    if (!session) {
      throw new DomainError("Authentication required.", 401);
    }

    return session;
  }

  revokeSession(token: string): void {
    this.sessions.delete(token);
  }
}

export function createInMemoryAuthService(): AuthService {
  return new InMemoryAuthService();
}
