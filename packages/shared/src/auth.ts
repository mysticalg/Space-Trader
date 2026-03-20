export interface LoginRequest {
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
