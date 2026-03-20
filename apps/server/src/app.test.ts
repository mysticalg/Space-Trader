import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "./app.js";

async function login(app: Awaited<ReturnType<typeof createApp>>, username: string, password: string) {
  const response = await app.inject({
    method: "POST",
    url: "/api/auth/login",
    payload: {
      username,
      password
    }
  });

  assert.equal(response.statusCode, 201);
  return response.json().session.token as string;
}

test("bootstrap marks login as required and offline play as disabled", async () => {
  const app = await createApp({ logger: false });

  try {
    const response = await app.inject({
      method: "GET",
      url: "/api/bootstrap"
    });

    assert.equal(response.statusCode, 200);
    const payload = response.json();
    assert.equal(payload.auth.loginRequired, true);
    assert.equal(payload.auth.offlinePlaySupported, false);
  } finally {
    await app.close();
  }
});

test("economy routes reject unauthenticated requests", async () => {
  const app = await createApp({ logger: false });

  try {
    const response = await app.inject({
      method: "GET",
      url: "/api/economy/state"
    });

    assert.equal(response.statusCode, 401);
    assert.match(response.json().error, /Authentication required/);
  } finally {
    await app.close();
  }
});

test("invalid listing requests are rejected after authentication", async () => {
  const app = await createApp({ logger: false });

  try {
    const token = await login(app, "captain-aria", "Dockside#123");
    const response = await app.inject({
      method: "POST",
      url: "/api/market/listings",
      headers: {
        authorization: `Bearer ${token}`
      },
      payload: {
        assetType: "spaceship",
        fixedPriceCredits: 150
      }
    });

    assert.equal(response.statusCode, 400);
    const payload = response.json();
    assert.match(payload.error, /assetType must be one of/);
  } finally {
    await app.close();
  }
});

test("listing endpoints reserve item inventory through the authenticated HTTP API", async () => {
  const app = await createApp({ logger: false });

  try {
    const token = await login(app, "captain-aria", "Dockside#123");
    const createResponse = await app.inject({
      method: "POST",
      url: "/api/market/listings",
      headers: {
        authorization: `Bearer ${token}`
      },
      payload: {
        assetType: "item",
        inventoryItemId: "stack-1",
        listedQuantity: 4,
        fixedPriceCredits: 120
      }
    });

    assert.equal(createResponse.statusCode, 201);
    const createPayload = createResponse.json();
    assert.equal(createPayload.listing.status, "active");

    const stateResponse = await app.inject({
      method: "GET",
      url: "/api/economy/state",
      headers: {
        authorization: `Bearer ${token}`
      }
    });

    assert.equal(stateResponse.statusCode, 200);
    const statePayload = stateResponse.json();
    const reservedStack = statePayload.state.inventoryItems.find(
      (entry: { id: string; reservedQuantity: number }) => entry.id === "stack-1"
    );
    assert.ok(reservedStack);
    assert.equal(reservedStack.reservedQuantity, 4);
  } finally {
    await app.close();
  }
});

test("logout revokes the current session token", async () => {
  const app = await createApp({ logger: false });

  try {
    const token = await login(app, "captain-aria", "Dockside#123");

    const logoutResponse = await app.inject({
      method: "POST",
      url: "/api/auth/logout",
      headers: {
        authorization: `Bearer ${token}`
      }
    });

    assert.equal(logoutResponse.statusCode, 204);

    const sessionResponse = await app.inject({
      method: "GET",
      url: "/api/auth/session",
      headers: {
        authorization: `Bearer ${token}`
      }
    });

    assert.equal(sessionResponse.statusCode, 401);
    assert.match(sessionResponse.json().error, /Authentication required/);
  } finally {
    await app.close();
  }
});

test("combat state returns a large authenticated NPC battle catalog", async () => {
  const app = await createApp({ logger: false });

  try {
    const token = await login(app, "captain-aria", "Dockside#123");
    const response = await app.inject({
      method: "GET",
      url: "/api/combat/state",
      headers: {
        authorization: `Bearer ${token}`
      }
    });

    assert.equal(response.statusCode, 200);
    const payload = response.json();
    assert.equal(payload.state.totalNpcBattles, 300);
    assert.ok(payload.state.featuredBattles.length > 0);
    assert.ok(payload.state.monsterProfiles.length > 0);
  } finally {
    await app.close();
  }
});

test("combat skill shop purchases upgrade monster stats through the HTTP API", async () => {
  const app = await createApp({ logger: false });

  try {
    const token = await login(app, "captain-aria", "Dockside#123");
    const response = await app.inject({
      method: "POST",
      url: "/api/combat/skill-shop/purchase",
      headers: {
        authorization: `Bearer ${token}`
      },
      payload: {
        monsterId: "monster-1",
        upgradeCode: "fortified-core"
      }
    });

    assert.equal(response.statusCode, 201);
    const payload = response.json();
    assert.equal(payload.result.purchase.monsterId, "monster-1");
    assert.ok(payload.result.purchase.creditsSpent > 0);
    assert.ok(payload.result.monsterProfile.effectiveStats.health > 0);
  } finally {
    await app.close();
  }
});

test("battle endpoints let authenticated players start and resolve a playable fight", async () => {
  const app = await createApp({ logger: false });

  try {
    const token = await login(app, "captain-aria", "Dockside#123");
    const combatStateResponse = await app.inject({
      method: "GET",
      url: "/api/combat/state",
      headers: {
        authorization: `Bearer ${token}`
      }
    });

    assert.equal(combatStateResponse.statusCode, 200);
    const combatPayload = combatStateResponse.json();
    const battleCode = combatPayload.state.featuredBattles[0].code as string;

    const startResponse = await app.inject({
      method: "POST",
      url: "/api/battles/start",
      headers: {
        authorization: `Bearer ${token}`
      },
      payload: {
        battleCode,
        monsterId: "monster-2"
      }
    });

    assert.equal(startResponse.statusCode, 201);
    const startPayload = startResponse.json();
    assert.equal(startPayload.session.status, "active");

    const activeResponse = await app.inject({
      method: "GET",
      url: "/api/battles/active",
      headers: {
        authorization: `Bearer ${token}`
      }
    });

    assert.equal(activeResponse.statusCode, 200);
    const activePayload = activeResponse.json();
    assert.equal(activePayload.session.id, startPayload.session.id);

    const turnResponse = await app.inject({
      method: "POST",
      url: `/api/battles/${startPayload.session.id}/turns`,
      headers: {
        authorization: `Bearer ${token}`
      },
      payload: {
        action: "ability",
        abilityCode: startPayload.session.playerCombatant.abilityCodes[0]
      }
    });

    assert.equal(turnResponse.statusCode, 200);
    const turnPayload = turnResponse.json();
    assert.ok(turnPayload.session.log.length > 0);
  } finally {
    await app.close();
  }
});

test("general chat lets authenticated players post and read messages", async () => {
  const app = await createApp({ logger: false });

  try {
    const token = await login(app, "captain-aria", "Dockside#123");
    const postResponse = await app.inject({
      method: "POST",
      url: "/api/chat/general/messages",
      headers: {
        authorization: `Bearer ${token}`
      },
      payload: {
        message: "Port Meridian cooks are paying for fresh ingredients."
      }
    });

    assert.equal(postResponse.statusCode, 201);
    const getResponse = await app.inject({
      method: "GET",
      url: "/api/chat/general",
      headers: {
        authorization: `Bearer ${token}`
      }
    });

    assert.equal(getResponse.statusCode, 200);
    const payload = getResponse.json();
    assert.ok(
      payload.messages.some((message: { message: string }) =>
        message.message.includes("fresh ingredients")
      )
    );
  } finally {
    await app.close();
  }
});

test("private chat delivers direct messages between players", async () => {
  const app = await createApp({ logger: false });

  try {
    const token = await login(app, "captain-aria", "Dockside#123");
    const postResponse = await app.inject({
      method: "POST",
      url: "/api/chat/private/messages",
      headers: {
        authorization: `Bearer ${token}`
      },
      payload: {
        recipientPlayerId: "player-2",
        message: "I can trade ingredients for weapon parts."
      }
    });

    assert.equal(postResponse.statusCode, 201);
    const getResponse = await app.inject({
      method: "GET",
      url: "/api/chat/private/player-2",
      headers: {
        authorization: `Bearer ${token}`
      }
    });

    assert.equal(getResponse.statusCode, 200);
    const payload = getResponse.json();
    assert.ok(
      payload.messages.some((message: { message: string }) =>
        message.message.includes("weapon parts")
      )
    );
  } finally {
    await app.close();
  }
});

test("equipment endpoints let authenticated players equip and unequip gear", async () => {
  const app = await createApp({ logger: false });

  try {
    const token = await login(app, "captain-aria", "Dockside#123");
    const equipResponse = await app.inject({
      method: "POST",
      url: "/api/equipment/equip",
      headers: {
        authorization: `Bearer ${token}`
      },
      payload: {
        monsterId: "monster-1",
        gearInstanceId: "gear-3"
      }
    });

    assert.equal(equipResponse.statusCode, 200);

    const unequipResponse = await app.inject({
      method: "POST",
      url: "/api/equipment/unequip",
      headers: {
        authorization: `Bearer ${token}`
      },
      payload: {
        gearInstanceId: "gear-3"
      }
    });

    assert.equal(unequipResponse.statusCode, 200);
    const payload = unequipResponse.json();
    assert.equal(payload.gear.inventoryStatus, "stored");
  } finally {
    await app.close();
  }
});

test("crafting endpoints expose recipes and let authenticated players cook on the ship", async () => {
  const app = await createApp({ logger: false });

  try {
    const token = await login(app, "captain-aria", "Dockside#123");
    const stateResponse = await app.inject({
      method: "GET",
      url: "/api/crafting/state",
      headers: {
        authorization: `Bearer ${token}`
      }
    });

    assert.equal(stateResponse.statusCode, 200);
    const statePayload = stateResponse.json();
    assert.ok(statePayload.state.recipes.length > 0);

    const craftResponse = await app.inject({
      method: "POST",
      url: "/api/crafting/recipes/galley-ship-stew/craft",
      headers: {
        authorization: `Bearer ${token}`
      }
    });

    assert.equal(craftResponse.statusCode, 201);
    const craftPayload = craftResponse.json();
    assert.equal(craftPayload.result.recipe.outputCode, "ship-stew");
  } finally {
    await app.close();
  }
});

test("travel endpoints let authenticated players move to unlocked planets", async () => {
  const app = await createApp({ logger: false });

  try {
    const token = await login(app, "captain-aria", "Dockside#123");
    const travelStateResponse = await app.inject({
      method: "GET",
      url: "/api/travel/state",
      headers: {
        authorization: `Bearer ${token}`
      }
    });

    assert.equal(travelStateResponse.statusCode, 200);
    const travelStatePayload = travelStateResponse.json();
    assert.ok(
      travelStatePayload.planets.some(
        (planet: { code: string; isUnlocked: boolean }) =>
          planet.code === "ashen-reach" && planet.isUnlocked
      )
    );

    const travelResponse = await app.inject({
      method: "POST",
      url: "/api/travel/plot-course",
      headers: {
        authorization: `Bearer ${token}`
      },
      payload: {
        planetCode: "ashen-reach"
      }
    });

    assert.equal(travelResponse.statusCode, 200);
    const travelPayload = travelResponse.json();
    assert.equal(travelPayload.player.currentPlanetCode, "ashen-reach");

    const combatStateResponse = await app.inject({
      method: "GET",
      url: "/api/combat/state",
      headers: {
        authorization: `Bearer ${token}`
      }
    });

    assert.equal(combatStateResponse.statusCode, 200);
    assert.equal(combatStateResponse.json().state.player.currentPlanetCode, "ashen-reach");
  } finally {
    await app.close();
  }
});

test("players can choose a starting faction and improve local trade terms", async () => {
  const app = await createApp({ logger: false });

  try {
    const token = await login(app, "captain-aria", "Dockside#123");

    const beforeResponse = await app.inject({
      method: "GET",
      url: "/api/factions/state",
      headers: {
        authorization: `Bearer ${token}`
      }
    });

    assert.equal(beforeResponse.statusCode, 200);
    const beforePayload = beforeResponse.json();
    assert.equal(beforePayload.state.canSelectFaction, true);

    const selectResponse = await app.inject({
      method: "POST",
      url: "/api/factions/select",
      headers: {
        authorization: `Bearer ${token}`
      },
      payload: {
        factionCode: "commercial"
      }
    });

    assert.equal(selectResponse.statusCode, 201);
    const selectPayload = selectResponse.json();
    assert.equal(selectPayload.player.factionCode, "commercial");

    const afterResponse = await app.inject({
      method: "GET",
      url: "/api/factions/state",
      headers: {
        authorization: `Bearer ${token}`
      }
    });

    assert.equal(afterResponse.statusCode, 200);
    const afterPayload = afterResponse.json();
    assert.equal(afterPayload.state.player.factionCode, "commercial");
    assert.ok(
      afterPayload.state.currentPlanetTradeTerms.marketBrokerFeePercent <
        beforePayload.state.currentPlanetTradeTerms.marketBrokerFeePercent
    );
    assert.ok(afterPayload.state.currentPlanetTradeTerms.buyPriceMultiplier < 1);
  } finally {
    await app.close();
  }
});
