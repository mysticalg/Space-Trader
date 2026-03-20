# Game Design Document

## High Concept

Space Trader is a 2D multiplayer online RPG that combines monster collection, turn-based battles, planetary exploration, ship progression, and player-driven trading. The player fantasy is not only to become a stronger battler, but also a smarter merchant who knows where to find rare monsters, valuable gear, and profitable trade opportunities.

## Design Pillars

1. Trading is progression
   Players should feel that buying, selling, and moving goods is as meaningful as combat.
2. Monsters are the heart of identity
   A player's collection, builds, and rare finds should define their playstyle.
3. Every planet should feel economically and mechanically distinct
   Each location needs its own monster pool, quest flavor, and local trade profile.
4. Multiplayer should add stories, not friction
   Meeting players, dueling, chatting, and trading should feel natural and rewarding.

## Player Fantasy

The player starts as a small-time space trader with a modest ship and room for only two monsters. Over time they build a roster of battle monsters, gear them up, travel to higher-tier planets, discover rarer species, and grow their reputation as both a champion and a merchant.

## Core Gameplay Loop

1. Launch from a planet hub.
2. Battle in the arena or hunt in the wilds.
3. Earn credits, monsters, gear, materials, and quest progress.
4. Return to town to heal, trade, upgrade, and manage inventory.
5. Improve the ship and monster team.
6. Unlock tougher planets and repeat the loop at higher stakes.

## Primary Systems

## Player Progression

- Player level gates access to higher-tier planets, quest lines, and stores.
- Player level is capped at 60.
- Leveling uses a dynamic experience curve so early levels move quickly and late levels take longer.
- Players must log in to the online server to access progression.
- All player progression stats are stored server-side, not locally on the client.
- Reputation can be used later for faction vendors, premium quests, or hub status.
- Credits act as the main general-purpose currency.

Suggested progression model:

- levels 1 to 10 should teach the full loop quickly
- levels 11 to 30 should widen build variety and planet access
- levels 31 to 60 should emphasize optimization, trading efficiency, and harder planet tiers

## Ship Progression

- Cargo hold determines how many monsters the player can store.
- Ship upgrades can also later expand fuel range, travel efficiency, or equipment slots.
- The ship is the player's long-term progression anchor beyond monster power.

## Monster System

- Monsters are captured or acquired after defeat, quest rewards, special events, or player trade.
- Most standard encounter monsters should eventually be collectible.
- Major boss characters should stay non-collectible and instead anchor the rarest drop tables.
- Monsters have:
  - species
  - level
  - rarity
  - stats
  - one or more abilities
  - gear slots
  - trade value
- Higher-tier monsters unlock special abilities and stronger stat growth.
- Some species are local to specific planets or wild biomes.

## Battle System

- MVP recommendation: turn-based battles with one active monster per side.
- NPC battle content should scale into hundreds of templates across arenas, wild zones, rival tracks, and boss ladders.
- Monster combat should use a richer attribute block:
  - health
  - skill
  - speed
  - damage
  - critical hit strength
  - critical chance
  - deflection
  - accuracy
  - evasion
  - resilience
  - counter chance
  - lifesteal
- Arena battles are structured and reward credits, ranking progress, and occasional loot.
- Wild battles are less predictable and focus on farming, discovery, and material drops.
- Battle outcomes should feel different:
  - arenas are reliable income
  - wilds are riskier but better for rare finds
- Major boss battles should lean into rare drop tables, weapon rewards, and blueprint unlocks more than capture rewards.

## Gear System

Gear drops from battles, quests, and occasional shops. Each item belongs to one of these tiers:

- Common
- Enhanced
- Epic
- Legendary
- Mythical

Equipment roles:

- weapons should primarily improve damage, critical pressure, or on-hit effects
- armor should improve survivability, deflection, or resilience
- trinkets should add utility like speed, loot chance, lifesteal, or skill scaling
- monsters should be able to wear a full gear loadout instead of a single item

Example gear effects:

- flat stat boosts
- status resistance
- critical chance
- ability cooldown reduction
- bonus loot chance

Weapon progression:

- weapons can drop from battles, especially bosses and quests
- factory planets should be able to forge stronger weapons from materials and blueprints
- mythical weapons should feel build-defining rather than just incremental stat bumps

## Crafting And Cooking

- Farming should feed both profit and production loops by dropping ingredients, monster parts, salvage, and rare components.
- Factory crafting focuses on weapons, trinkets, and specialized gear.
- Ship cooking focuses on meals and consumables made from dropped ingredients.
- Cooking on the ship reinforces the ship as a progression home base, not just transport.

## Trading and Economy

The economy should support both NPC and player-driven systems.

NPC economy:

- Trading posts buy and sell monsters, gear, materials, and junk.
- Planets can have different market modifiers to encourage route planning.

Player economy:

- Direct player-to-player trades
- Fixed-price listings
- Timed bid listings
- Item-for-item swaps
- sale of ingredients, meals, forged weapons, trinkets, and rare boss loot

Marketplace inventory rules:

- every monster, gear item, and stackable inventory item is stored online
- listed inventory stays recorded even while reserved for sale or trade
- marketplace actions should create a permanent server-side inventory history entry
- the client should only display inventory state, never authoritatively change it

Design goal:

- Players should be able to specialize as battlers, collectors, farmers, or merchants.

## Planets and Progression Bands

Suggested early structure:

- Tier 1: starter worlds with basic monsters, beginner quests, safe travel routes
- Tier 2: improved arena rewards, uncommon species, better gear drops
- Tier 3: hostile wild zones, advanced quests, elite arena opponents
- Tier 4+: rare species, advanced market activity, high-risk travel and farming

Each planet should include:

- social hub
- trading post
- arena
- quest giver set
- wild encounter zone
- local monster table
- recommended level range

## Quests

Quest types should include:

- defeat specific monsters
- deliver cargo
- gather materials
- win arena rounds
- discover a new species
- trade specific goods for a reward

Rewards:

- credits
- items
- gear
- monsters
- unlocks

## Multiplayer

Shared spaces should center around hubs where players can:

- chat
- inspect each other
- trade
- duel
- party up later
- use a general chat window
- send private messages directly to another player

Recommended MVP multiplayer features:

- shared starter hub
- local and global chat
- private messaging
- direct trading
- visible online players list

## User Interface

Core toolbar actions:

- Map
- Players Online
- Inventory
- Monsters
- Ship
- Quests
- Market
- Launch

Important UI views:

- planet navigation map
- monster detail and gear screen
- inventory and loot management
- trade and listing screens
- quest log

Cross-platform UI principles:

- desktop uses keyboard and mouse friendly navigation
- mobile uses touch-first panels and larger tap targets
- the toolbar should collapse cleanly on smaller screens
- battles and inventory screens should work in both portrait-friendly and landscape-friendly layouts
- no gameplay-critical action should depend on hover states

## Content Strategy

To keep the game expandable:

- separate monster species data from monster instance data
- separate gear templates from generated loot instances
- separate item templates from crafting recipes and cooking recipes
- keep battle templates, ability templates, loot tables, and boss flags data-driven
- make planets data-driven
- use quest templates with server-side state tracking

## MVP Definition

The MVP should answer one question: is the mix of monster battling, planet progression, and trading fun enough to retain players?

MVP feature list:

- account creation and server login
- starter planet
- two additional planets
- wild encounters
- arena battles
- monster capture/acquisition flow
- credits and shops
- gear drops and equipment
- cargo expansion
- basic quests
- hub chat
- direct player trading
- responsive desktop and mobile layout
- server-authoritative player saves and progression

## Future Expansions

- multi-monster party battles
- guilds or factions
- seasonal leaderboards
- crafting from monster materials
- planetary events
- rare world bosses
- player-owned shops
- auction house analytics
