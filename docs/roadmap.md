# Development Roadmap

## Phase 0: Foundation

Goal: lock the vision and prepare implementation.

- Finalize the core battle model
- Lock cross-platform strategy for Windows, macOS, iOS, and Android
- Confirm engine and frontend stack
- Define shared input support for mouse, keyboard, and touch
- Stand up repository structure
- Establish AWS environment plan
- Create initial database schema

## Phase 1: First Playable Slice

Goal: a user can log in, move through the starter planet flow, battle once, and receive rewards.

- Player account and profile
- Starter planet hub scene
- Monster collection screen
- Inventory and gear UI
- Single wild encounter flow
- Reward handling
- Basic save/load
- Responsive layout for desktop and mobile
- Input support for mouse and touch

Exit criteria:

- A new player can receive a starter monster, win a fight, gain credits, and return to the hub with saved progress.

## Phase 2: Core Progression

Goal: the game has a complete solo loop across multiple planets.

- Planet travel map
- Planet unlock requirements
- Arena battles
- Quest system
- Trading post
- Cargo upgrades
- Additional monster species
- Additional gear tiers

Exit criteria:

- A player can progress from the starter planet to at least two more planets through combat and quests.

## Phase 3: Multiplayer Core

Goal: players can see, chat with, and trade with each other in real time.

- Shared hub presence
- Local chat
- Friends or nearby player list
- Direct player trading
- PvP challenge flow
- Online status updates

Exit criteria:

- Two players can log in together, meet on the starter planet, chat, and complete a direct trade.

## Phase 4: Economy Depth

Goal: make the game economy self-sustaining and interesting.

- Fixed-price market listings
- Bid-based listings
- Planet market modifiers
- Sell history and price balancing tools
- Anti-dupe and anti-fraud protections

Exit criteria:

- Players can buy and sell monsters and gear through a shared listing system.

## Phase 5: Content Expansion

Goal: increase retention through variety and higher progression depth.

- More planets
- More monster families
- Special monster abilities
- Elite arenas
- Rare spawn systems
- Quest chains
- Late-game loot tables

## Milestone Priorities

The best build order for momentum is:

1. First battle loop
2. Inventory and monster progression
3. Trading post
4. Planet unlock flow
5. Shared hub multiplayer
6. Player trading
7. Market listings

## Risks To Watch Early

- Scope creep from too many planets or monster types too soon
- Real-time multiplayer complexity before the solo loop is fun
- Economy inflation if credit sources outpace sinks
- Database coupling to battle logic
- UI overload if too many systems appear too early
- Performance and readability issues on lower-end mobile devices

## Recommended Team Sequence

If development is split across tracks:

- Track 1: client gameplay and UI
- Track 2: backend services and multiplayer sync
- Track 3: data/content pipeline for monsters, planets, gear, and quests
