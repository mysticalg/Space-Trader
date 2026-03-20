import { DomainError } from "./DomainError.js";
import type { EconomyService } from "./economy.js";

export interface GeneralChatMessage {
  id: string;
  channel: "general";
  senderPlayerId: string;
  senderUsername: string;
  message: string;
  createdAt: string;
}

export interface PrivateChatMessage {
  id: string;
  senderPlayerId: string;
  senderUsername: string;
  recipientPlayerId: string;
  recipientUsername: string;
  message: string;
  createdAt: string;
}

export interface PrivateChatThreadSummary {
  otherPlayerId: string;
  otherUsername: string;
  lastMessagePreview: string;
  lastMessageAt: string;
}

interface SendPrivateMessageInput {
  senderPlayerId: string;
  recipientPlayerId: string;
  message: string;
}

function nowIso(): string {
  return new Date().toISOString();
}

function trimMessage(value: string): string {
  const normalized = value.trim();
  if (!normalized) {
    throw new DomainError("message must be a non-empty string.");
  }

  if (normalized.length > 300) {
    throw new DomainError("message must be 300 characters or fewer.");
  }

  return normalized;
}

export class ChatService {
  private generalMessages: GeneralChatMessage[] = [];
  private privateMessages: PrivateChatMessage[] = [];
  private nextMessageId = 1;

  constructor(private readonly economyService: EconomyService) {
    const aria = this.economyService.getPlayerAccount("player-1");
    const nyx = this.economyService.getPlayerAccount("player-2");

    this.generalMessages.push(
      {
        id: this.createMessageId(),
        channel: "general",
        senderPlayerId: aria.id,
        senderUsername: aria.username,
        message: "Port Meridian market is active today. Good prices on salvage.",
        createdAt: nowIso()
      },
      {
        id: this.createMessageId(),
        channel: "general",
        senderPlayerId: nyx.id,
        senderUsername: nyx.username,
        message: "Ashen Reach weapons vendor just rotated into rare stock.",
        createdAt: nowIso()
      }
    );
    this.privateMessages.push({
      id: this.createMessageId(),
      senderPlayerId: nyx.id,
      senderUsername: nyx.username,
      recipientPlayerId: aria.id,
      recipientUsername: aria.username,
      message: "If you find ancient circuits, I am buying.",
      createdAt: nowIso()
    });
  }

  listGeneralMessages(limit = 50): GeneralChatMessage[] {
    return this.generalMessages.slice(-Math.max(1, Math.min(limit, 100)));
  }

  sendGeneralMessage(playerId: string, message: string): GeneralChatMessage {
    const player = this.economyService.getPlayerAccount(playerId);
    const chatMessage: GeneralChatMessage = {
      id: this.createMessageId(),
      channel: "general",
      senderPlayerId: player.id,
      senderUsername: player.username,
      message: trimMessage(message),
      createdAt: nowIso()
    };
    this.generalMessages.push(chatMessage);
    return chatMessage;
  }

  listPrivateMessages(
    playerId: string,
    otherPlayerId: string,
    limit = 50
  ): PrivateChatMessage[] {
    this.economyService.getPlayerAccount(playerId);
    this.economyService.getPlayerAccount(otherPlayerId);

    return this.privateMessages
      .filter(
        (message) =>
          (message.senderPlayerId === playerId &&
            message.recipientPlayerId === otherPlayerId) ||
          (message.senderPlayerId === otherPlayerId &&
            message.recipientPlayerId === playerId)
      )
      .slice(-Math.max(1, Math.min(limit, 100)));
  }

  listPrivateThreads(playerId: string): PrivateChatThreadSummary[] {
    this.economyService.getPlayerAccount(playerId);
    const latestByOtherPlayer = new Map<string, PrivateChatMessage>();

    for (const message of this.privateMessages) {
      const otherPlayerId =
        message.senderPlayerId === playerId
          ? message.recipientPlayerId
          : message.recipientPlayerId === playerId
            ? message.senderPlayerId
            : null;
      if (!otherPlayerId) {
        continue;
      }

      const existing = latestByOtherPlayer.get(otherPlayerId);
      if (!existing || existing.createdAt < message.createdAt) {
        latestByOtherPlayer.set(otherPlayerId, message);
      }
    }

    return Array.from(latestByOtherPlayer.entries())
      .map(([otherPlayerId, message]) => ({
        otherPlayerId,
        otherUsername:
          message.senderPlayerId === playerId
            ? message.recipientUsername
            : message.senderUsername,
        lastMessagePreview: message.message.slice(0, 80),
        lastMessageAt: message.createdAt
      }))
      .sort((left, right) => right.lastMessageAt.localeCompare(left.lastMessageAt));
  }

  sendPrivateMessage(input: SendPrivateMessageInput): PrivateChatMessage {
    if (input.senderPlayerId === input.recipientPlayerId) {
      throw new DomainError("Private messages must target another player.");
    }

    const sender = this.economyService.getPlayerAccount(input.senderPlayerId);
    const recipient = this.economyService.getPlayerAccount(input.recipientPlayerId);
    const chatMessage: PrivateChatMessage = {
      id: this.createMessageId(),
      senderPlayerId: sender.id,
      senderUsername: sender.username,
      recipientPlayerId: recipient.id,
      recipientUsername: recipient.username,
      message: trimMessage(input.message),
      createdAt: nowIso()
    };
    this.privateMessages.push(chatMessage);
    return chatMessage;
  }

  private createMessageId(): string {
    const messageId = `chat-${this.nextMessageId}`;
    this.nextMessageId += 1;
    return messageId;
  }
}

export function createChatService(economyService: EconomyService): ChatService {
  return new ChatService(economyService);
}
