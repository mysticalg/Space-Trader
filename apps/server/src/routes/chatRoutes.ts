import type { FastifyInstance } from "fastify";
import type { AuthService } from "../domain/auth.js";
import { ChatService } from "../domain/chat.js";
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

function asOptionalWholeNumber(
  value: unknown,
  fieldName: string
): number | undefined {
  if (value == null) {
    return undefined;
  }

  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new DomainError(`${fieldName} must be a non-negative whole number.`);
  }

  return Math.floor(value);
}

export async function registerChatRoutes(
  app: FastifyInstance,
  chatService: ChatService,
  authService: AuthService
) {
  app.get("/api/chat/general", async (request) => {
    await requireAuthSession(request, authService);
    const query = (request.query ?? {}) as Record<string, unknown>;

    return {
      channel: "general",
      messages: chatService.listGeneralMessages(
        asOptionalWholeNumber(query.limit, "limit")
      )
    };
  });

  app.post("/api/chat/general/messages", async (request, reply) => {
    const session = await requireAuthSession(request, authService);
    const body = asObject(request.body, "request.body");
    const message = chatService.sendGeneralMessage(
      session.playerId,
      asString(body.message, "message")
    );

    return reply.code(201).send({
      channel: "general",
      message,
      messages: chatService.listGeneralMessages(50)
    });
  });

  app.get("/api/chat/private/:otherPlayerId", async (request) => {
    const session = await requireAuthSession(request, authService);
    const params = asObject(request.params, "request.params");
    const query = (request.query ?? {}) as Record<string, unknown>;

    return {
      threads: chatService.listPrivateThreads(session.playerId),
      messages: chatService.listPrivateMessages(
        session.playerId,
        asString(params.otherPlayerId, "otherPlayerId"),
        asOptionalWholeNumber(query.limit, "limit")
      )
    };
  });

  app.post("/api/chat/private/messages", async (request, reply) => {
    const session = await requireAuthSession(request, authService);
    const body = asObject(request.body, "request.body");
    const message = chatService.sendPrivateMessage({
      senderPlayerId: session.playerId,
      recipientPlayerId: asString(body.recipientPlayerId, "recipientPlayerId"),
      message: asString(body.message, "message")
    });

    return reply.code(201).send({
      message,
      threads: chatService.listPrivateThreads(session.playerId),
      messages: chatService.listPrivateMessages(
        session.playerId,
        message.recipientPlayerId,
        50
      )
    });
  });
}
