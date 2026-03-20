# Combat And Social API Prototype

These endpoints are still prototype-grade and currently backed by in-memory services, but they establish the authenticated contract for combat content, skill shops, equipment loadouts, crafting, ship cooking, general chat, and private messaging.

## Authentication

All endpoints below require a bearer token from `POST /api/auth/login`.

## Combat

### `GET /api/combat/state`

Returns:

- authenticated player combat state
- current-planet skill shop offerings
- owned monster combat profiles with advanced stats and upgrade options
- featured NPC battles
- combat ability templates

### `GET /api/combat/npc-battles`

Optional query parameters:

- `planetCode`
- `encounterType`: `arena`, `wild`, `rival`, `champion`
- `offset`
- `limit`

Returns:

- total NPC battle count
- filtered and unlocked counts for the current player
- paginated battle templates with opponent stats, abilities, collectibility flags, and boss markers

Current prototype target:

- 300 generated NPC battles across the first three planets

## Battle Sessions

### `GET /api/battles/active`

Returns:

- the authenticated player's active battle session, if one exists
- current turn state, combat log, enemy queue, and pending rewards

### `POST /api/battles/start`

Body:

```json
{
  "battleCode": "port-meridian-dockline-circuit-01",
  "monsterId": "monster-2"
}
```

Behavior:

- validates that the player has no other active battle
- validates battle unlock rules and monster ownership
- creates a turn-based battle session from the NPC catalog entry
- snapshots the player's current effective combat stats, including equipped gear

### `POST /api/battles/:sessionId/turns`

Body:

```json
{
  "action": "ability",
  "abilityCode": "static-pounce"
}
```

Behavior:

- resolves a single turn for the active battle
- supports `basic_attack` and `ability`
- advances the enemy queue, updates the combat log, and grants rewards on victory

### `POST /api/battles/:sessionId/forfeit`

Marks the authenticated player's active session as forfeited and closes the current run.

### `POST /api/combat/skill-shop/purchase`

Body:

```json
{
  "monsterId": "monster-1",
  "upgradeCode": "fortified-core",
  "ranks": 1
}
```

Behavior:

- validates monster ownership
- checks the player's current planet shop inventory
- enforces player-level and max-rank rules
- spends credits from the authoritative player balance
- returns the updated monster combat profile

## Equipment

### `POST /api/equipment/equip`

Body:

```json
{
  "monsterId": "monster-1",
  "gearInstanceId": "gear-3"
}
```

Behavior:

- validates that the player owns both the gear and monster
- equips stored gear to the monster
- automatically clears an existing item in the same slot if needed
- returns the updated economy state

### `POST /api/equipment/unequip`

Body:

```json
{
  "gearInstanceId": "gear-3"
}
```

Returns the updated gear entry and economy state after removing it from the monster.

## Crafting And Cooking

### `GET /api/crafting/state`

Returns:

- the authenticated player's crafting state
- recipe availability based on planet, player level, credits, and ingredient inventory

### `POST /api/crafting/recipes/:recipeCode/craft`

Behavior:

- validates recipe availability at the current planet or ship
- spends credits from the online player account
- consumes required ingredients from authoritative inventory
- grants the crafted weapon/gear item or cooked ship item

Current prototype recipes include:

- a factory-forged weapon on Ashen Reach
- a ship-galley meal cooked from gathered ingredients

## Chat

### `GET /api/chat/general`

Optional query parameters:

- `limit`

Returns the latest general chat messages.

### `POST /api/chat/general/messages`

Body:

```json
{
  "message": "Port Meridian cooks are paying for fresh ingredients."
}
```

Posts a general chat message as the authenticated player.

### `GET /api/chat/private/:otherPlayerId`

Optional query parameters:

- `limit`

Returns:

- the private thread with the specified player
- recent private thread summaries for the authenticated player

### `POST /api/chat/private/messages`

Body:

```json
{
  "recipientPlayerId": "player-2",
  "message": "I can trade ingredients for weapon parts."
}
```

Creates a private message between players and returns the updated thread view.

## Design Notes

- Standard NPC monsters are intended to be collectible over time.
- Major boss encounters are flagged separately and should focus on rare drop tables instead of capture rewards.
- Equipped weapons, cores, armor, and trinkets feed into the player's effective battle stats during battle session creation.
- Skill shops spend credits only; no client-authoritative stat writes are allowed.
- Crafting and cooking also spend from authoritative credits and inventory only.
- Equipment changes are server-side loadout mutations, not client-side toggles.
- Chat is authenticated and server-stored; no offline or local-only messaging mode is planned.
