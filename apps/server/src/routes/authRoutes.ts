import type { FastifyInstance } from "fastify";
import type { AuthService } from "../domain/auth.js";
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

export async function registerAuthRoutes(
  app: FastifyInstance,
  authService: AuthService
) {
  app.post("/api/auth/login", async (request, reply) => {
    const body = asObject(request.body, "request.body");
    const session = await authService.login(
      asString(body.username, "username"),
      asString(body.password, "password")
    );

    return reply.code(201).send({
      session
    });
  });

  app.get("/api/auth/session", async (request) => {
    const session = await requireAuthSession(request, authService);
    return {
      session
    };
  });

  app.post("/api/auth/logout", async (request, reply) => {
    const session = await requireAuthSession(request, authService);
    await authService.revokeSession(session.token);

    return reply.code(204).send();
  });
}
