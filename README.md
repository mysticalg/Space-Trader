# Space Trader

Space Trader is a 2D multiplayer monster-trading RPG set across a network of planets. Players collect battle monsters, fight in arenas and wild zones, earn credits, upgrade their ships, and trade monsters and gear with other players in a shared online world.

## Project Goals

- Build a strong MVP around collecting, battling, traveling, and trading.
- Launch on Windows, macOS, and mobile from one shared core client.
- Support a persistent multiplayer economy backed by AWS-hosted services and MySQL.
- Keep the first release focused enough to ship, then expand into deeper social and market systems.

## Core Fantasy

You are a galactic trader with a cargo hold full of battle monsters. You travel from planet to planet to discover creatures, win arena matches, gather loot, complete quests, and grow from a rookie hauler into a high-tier monster merchant and champion.

## Docs

- [Game Design](./docs/game-design.md)
- [Roadmap](./docs/roadmap.md)
- [Architecture](./docs/architecture.md)
- [Economy API Prototype](./docs/economy-api.md)
- [Combat and Social API Prototype](./docs/combat-social-api.md)
- [Environment Example](./.env.example)
- [Database Schema](./database/schema.sql)
- [Starter Seed Data](./database/seed.sql)
- [Dev Auth Seed](./database/dev-auth-seed.sql)

## Repository Layout

- `apps/client`: web-first client scaffold for desktop and mobile browsers
- `apps/server`: API and realtime service scaffold
- `packages/shared`: shared types for future client and server contracts
- `docs`: vision, roadmap, and architecture
- `database`: MySQL schema and starter seed data

## Recommended MVP Scope

The first playable version should include:

- Shared starter planet and local chat
- Turn-based monster battles
- Wild encounters and arena battles
- Planet travel with level-gated progression
- Trading post with NPC buying and selling
- Monster collection, leveling, and gear
- Ship cargo upgrades
- Basic quests and rewards
- Responsive UI for desktop and touch devices

## Current Direction

This repository now contains a working authenticated prototype loop on top of the project foundation documents and MySQL schema. The browser demo can currently log in, launch NPC arena battles, resolve turn-based combat, buy skill upgrades, equip gear, craft or cook items, travel between unlocked planets, create marketplace listings, purchase listings, and use general or private chat against the development server.

The next implementation step is moving these prototype services from in-memory runtime state into MySQL-backed persistence:

1. Auth sessions beyond development mode
2. Battle sessions and rewards
3. Inventory, crafting, and equipment persistence
4. Marketplace and direct trade settlement
5. Planet travel, quests, and progression saves

The current recommendation is a web-first client so we can support Windows, macOS, and mobile from the same codebase, with optional native packaging later.

## Getting Started

This repo now includes a monorepo scaffold for the client, server, and shared package. To run it locally you will need Node.js and npm installed on your machine first.

Suggested first run once Node is available:

1. `npm install`
2. Copy `.env.example` to `.env`
3. Apply [schema.sql](./database/schema.sql), [seed.sql](./database/seed.sql), and [dev-auth-seed.sql](./database/dev-auth-seed.sql) to MySQL if you want database-backed login
4. For temporary prototype-only local work, set `ALLOW_IN_MEMORY_SERVICES=true`
5. `npm run dev:client`
6. `npm run dev:server`

Verification commands:

1. `npm run build`
2. `npm test`

## Prototype Economy Endpoints

The server scaffold now includes in-memory economy flows for development:

- `GET /health`
- `POST /api/auth/login`
- `GET /api/auth/session`
- `POST /api/auth/logout`
- `GET /api/chat/general`
- `POST /api/chat/general/messages`
- `GET /api/chat/private/:otherPlayerId`
- `POST /api/chat/private/messages`
- `GET /api/combat/state`
- `GET /api/combat/npc-battles`
- `POST /api/combat/skill-shop/purchase`
- `GET /api/battles/active`
- `POST /api/battles/start`
- `POST /api/battles/:sessionId/turns`
- `POST /api/battles/:sessionId/forfeit`
- `GET /api/travel/state`
- `POST /api/travel/plot-course`
- `GET /api/crafting/state`
- `POST /api/crafting/recipes/:recipeCode/craft`
- `POST /api/equipment/equip`
- `POST /api/equipment/unequip`
- `GET /api/economy/state`
- `POST /api/market/listings`
- `POST /api/market/listings/:listingId/cancel`
- `POST /api/market/listings/:listingId/expire`
- `POST /api/market/listings/:listingId/purchase`
- `POST /api/trades/settle`

## Working Assumptions

- Combat starts as turn-based for easier balancing and multiplayer sync.
- MySQL stores persistent state, while real-time gameplay uses server-side authoritative WebSocket services.
- Players must authenticate with the server before they can play.
- There is no offline or local-only gameplay fallback for players.
- All player progression and stats are stored online and controlled by the server.
- All player inventory is stored online and tracked server-side for trading, listings, and audits.
- Standard NPC monsters are intended to be collectible, while major boss encounters stay non-collectible and focus on rare drops.
- Combat uses advanced attributes like skill, speed, damage, critical hit strength, critical chance, deflection, accuracy, evasion, resilience, counter chance, and lifesteal.
- Skill shops spend credits to tune monster combat attributes and are expected to be planet-specific.
- Weapons, trinkets, armor, and other gear can drop, be traded, and later be forged through factory recipes.
- Ingredients, meals, and other collectible drops feed both ship cooking and broader crafting loops.
- Factory recipes are planet-bound while ship-galley recipes can be used from the player ship.
- Monsters can equip multiple gear slots, and server-side equipment changes are part of the authoritative inventory model.
- The multiplayer layer includes general chat and private messaging in addition to direct trade and future realtime presence.
- The main server startup should use MySQL-backed services; in-memory services are development-only.
- Players begin with two cargo slots and unlock more via ship upgrades.
- Player level uses a dynamic experience curve with a level cap of 60.
- The starter planet is the main social hub where all new players spawn.
- Desktop and mobile share the same gameplay systems, with UI and input adapting by device.

[Buy me a coffee](https://buymeacoffee.com/dhooksterm)

Donate with crypto — Solana (SOL): `G7UcLGoFL8fMuJk1D2eHBCtX8sLYedLZygg4kmK9Kwuw`
