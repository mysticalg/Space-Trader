# Technical Architecture

## Architecture Goals

- Keep persistent player and economy data safe and authoritative.
- Support real-time multiplayer in shared hub scenes.
- Isolate fast-changing gameplay systems from long-lived account data.
- Make new planets, monsters, and gear data-driven.
- Store all player progression online with no client-authoritative stat writes.
- Require online authentication before gameplay begins.

## Recommended Stack

This is a practical starting stack for the project:

- Client: TypeScript, Phaser for 2D gameplay, React for menus and management screens
- Backend API: Node.js with TypeScript
- Real-time layer: WebSocket server for hub presence, chat, trade, and battle session updates
- Database: MySQL 8 on AWS RDS
- Hosting: AWS EC2 or ECS for game services, RDS for persistence, S3/CloudFront for web assets if deployed to browser

## Cross-Platform Delivery Strategy

The cleanest way to support PC, macOS, and mobile is a web-first client with responsive layouts:

- Windows and macOS can play through the browser immediately
- mobile devices can use the same client with touch-first interactions
- a desktop app can be added later with Tauri or Electron if needed
- a mobile app wrapper can be added later with Capacitor if app store distribution becomes important

This keeps one gameplay codebase while still leaving room for platform packaging later.

## Service Split

## Client

Responsibilities:

- render world and battles
- show UI panels
- send player actions to the server
- render authoritative state from the backend
- adapt controls and layout for desktop and mobile form factors

## API Service

Responsibilities:

- account/session handling
- inventory and collection management
- quest state
- shop interactions
- market listings
- persistence

## Realtime Service

Responsibilities:

- shared hub presence
- chat
- general chat channels
- private messaging
- direct trade sessions
- PvP challenge negotiation
- battle room events

## Database

Responsibilities:

- players
- monsters
- items
- recipes
- chat history
- planets
- quests
- listings
- trade logs
- progression state
- inventory ownership and reservation history

## Why MySQL Alone Is Not Enough

MySQL is well suited for durable storage, but not as the only synchronization layer for multiplayer movement, chat, or live interactions. The project should use:

- MySQL for persistence
- server-side authoritative game services for live state
- WebSockets for low-latency client updates

## Player Progression Rules

- player progression is server-authoritative
- the client may cache UI state, but never the source of truth for player stats
- player level cap is 60
- experience uses a dynamic curve controlled by shared backend rules
- planet access checks should use server-side level validation

## Data Model Strategy

Use template tables and instance tables:

- template tables define content, such as monster species and gear templates
- instance tables store player-owned entities, such as a specific monster or item with unique stats
- battle templates, loot tables, combat abilities, and recipe definitions should also be template-driven

This keeps balancing easier and prevents content duplication.

## Inventory Integrity Rules

- all inventory is stored online and updated only by the server
- monsters and gear should have explicit ownership and inventory state
- stackable items should support reserved quantities for listings and trades
- every inventory mutation should be written to an append-only history table
- marketplace purchases should settle inventory changes inside database transactions
- collectible monsters should become real monster instances when captured, while major boss characters remain loot-only encounter entities

## Combat Content Rules

- combat should support hundreds of NPC battle templates without hardcoding each encounter in gameplay code
- NPC combatants need full stat blocks, ability loadouts, AI profiles, and collectibility flags
- major boss encounters should be marked explicitly so the reward flow can prefer rare drop tables over capture
- skill shops should spend credits against server-authoritative player balances and persist upgrade ranks per monster instance
- battle rewards should point into shared loot tables so gear, ingredients, meals, and collectibles can scale without custom code for every fight

## Crafting And Cooking

- recipes should be server-authored templates with ingredient lists, station types, and outputs
- factory crafting should focus on forged weapons and combat gear
- ship cooking should focus on meals and consumables made from collected ingredients
- recipe unlocks should be stored per player so planets, quests, and bosses can gate progression cleanly

## Recommended MVP Backend Boundaries

For the first version, keep the backend simple:

- one API service
- one realtime service
- one MySQL database

Avoid microservices until player load or team size justifies them.

## Client Architecture Notes

To stay cross-platform friendly:

- keep battle, inventory, and progression logic separate from device-specific input
- map keyboard, mouse, and touch events into shared gameplay commands
- build UI panels as responsive overlays instead of desktop-only windows
- avoid gameplay actions that depend on right-click or hover-only behavior
- keep art, animation, and update rates within mid-range mobile performance budgets

## Key Flows

## Login Flow

1. Client authenticates with the API.
2. API creates or loads the player profile.
3. Client connects to the realtime service with a session token.
4. Player is placed into the starter hub or last valid location.

Authentication rules:

- all playable sessions require a valid server-side login
- there is no offline or local-only fallback mode for players
- session validation should happen before world, inventory, or battle data is returned
- session tokens should be tracked server-side and revocable
- in-memory auth or economy services are acceptable only for development prototypes, not for player-facing deployment

## Battle Flow

1. Client requests a battle.
2. Server creates a battle session.
3. Battle state is simulated authoritatively on the server.
4. Clients receive battle events and updated rewards.
5. Results are persisted to MySQL.

## Trade Flow

1. Player A opens trade with Player B.
2. Realtime service validates both players are available.
3. Both players lock offers.
4. Server validates ownership and capacity.
5. API persists the transfer atomically.

## Market Listing Flow

1. Player submits a listing.
2. API validates ownership and removes the item from active use.
3. Listing is stored and exposed to buyers.
4. On purchase or bid resolution, ownership and credits are updated atomically.

## Security and Integrity

Important server rules:

- Never trust client-side inventory, battle, or credit values.
- Never trust client-side player level, experience, or stat changes.
- Validate all trade and listing ownership server-side.
- Use transactions for purchases, trades, and reward grants.
- Log important economy actions for rollback and fraud review.
- Reserve inventory before exposing it to the market.

## Scaling Path

When the player base grows:

- split realtime rooms by planet
- cache read-heavy content data
- move chat and presence to dedicated infrastructure if needed
- add analytics for economy balancing and retention

## Content Pipeline

Content should be stored in a form that is easy to edit without code changes:

- monster species data
- gear tables
- planet definitions
- quest templates
- loot tables

The server should load these from structured content files or admin-managed tables.

Content groups now include:

- combat ability templates
- NPC battle templates and combatants
- loot tables for standard fights and bosses
- factory and ship-galley recipes
- chat channel definitions
