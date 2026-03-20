import assert from "node:assert/strict";
import test from "node:test";
import { createChatService } from "./chat.js";
import { createEconomyService } from "./economy.js";

test("general chat accepts authenticated-style messages", () => {
  const chatService = createChatService(createEconomyService());
  const before = chatService.listGeneralMessages(50).length;

  const message = chatService.sendGeneralMessage(
    "player-1",
    "Looking for mythic weapon parts."
  );

  assert.equal(message.senderUsername, "captain-aria");
  assert.equal(chatService.listGeneralMessages(50).length, before + 1);
});

test("private chat stores direct messages between players", () => {
  const chatService = createChatService(createEconomyService());

  chatService.sendPrivateMessage({
    senderPlayerId: "player-1",
    recipientPlayerId: "player-2",
    message: "Let me know if you want to trade circuits."
  });

  const thread = chatService.listPrivateMessages("player-1", "player-2", 50);
  assert.ok(
    thread.some((message) => message.message.includes("trade circuits"))
  );
  assert.ok(chatService.listPrivateThreads("player-1").length > 0);
});
