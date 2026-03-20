import type { FastifyRequest } from "fastify";
import type { AuthService, AuthSession } from "../domain/auth.js";
import { DomainError } from "../domain/DomainError.js";

function extractBearerToken(request: FastifyRequest): string {
  const authorization = request.headers.authorization;
  if (!authorization) {
    throw new DomainError("Authentication required.", 401);
  }

  const [scheme, token] = authorization.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) {
    throw new DomainError("Authorization header must use Bearer tokens.", 401);
  }

  return token;
}

export function requireAuthSession(
  request: FastifyRequest,
  authService: AuthService
): Promise<AuthSession> {
  return Promise.resolve(authService.requireSession(extractBearerToken(request)));
}
