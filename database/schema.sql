CREATE TABLE planets (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    tier SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    min_player_level INT UNSIGNED NOT NULL DEFAULT 1,
    description TEXT NULL,
    is_starter_planet TINYINT(1) NOT NULL DEFAULT 0,
    travel_cost_credits INT UNSIGNED NOT NULL DEFAULT 0,
    sort_order INT UNSIGNED NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_planets_code (code)
);

CREATE TABLE players (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    username VARCHAR(32) NOT NULL,
    display_name VARCHAR(50) NOT NULL,
    email VARCHAR(255) NULL,
    password_hash VARCHAR(255) NULL,
    player_level INT UNSIGNED NOT NULL DEFAULT 1,
    experience_points BIGINT UNSIGNED NOT NULL DEFAULT 0,
    credits BIGINT UNSIGNED NOT NULL DEFAULT 0,
    current_planet_id BIGINT UNSIGNED NOT NULL,
    cargo_capacity INT UNSIGNED NOT NULL DEFAULT 2,
    ship_name VARCHAR(100) NOT NULL DEFAULT 'Rustbucket',
    last_login_at DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_players_username (username),
    UNIQUE KEY uq_players_email (email),
    CONSTRAINT chk_players_level_cap CHECK (player_level BETWEEN 1 AND 60),
    CONSTRAINT fk_players_current_planet
        FOREIGN KEY (current_planet_id) REFERENCES planets (id)
);

CREATE TABLE player_sessions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    player_id BIGINT UNSIGNED NOT NULL,
    session_token_hash CHAR(64) NOT NULL,
    refresh_token_hash CHAR(64) NULL,
    expires_at DATETIME NOT NULL,
    last_seen_at DATETIME NULL,
    ip_address VARCHAR(64) NULL,
    user_agent VARCHAR(255) NULL,
    is_revoked TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_player_sessions_session_token_hash (session_token_hash),
    UNIQUE KEY uq_player_sessions_refresh_token_hash (refresh_token_hash),
    KEY idx_player_sessions_player (player_id),
    KEY idx_player_sessions_expires_at (expires_at),
    CONSTRAINT fk_player_sessions_player
        FOREIGN KEY (player_id) REFERENCES players (id)
);

CREATE TABLE player_planet_unlocks (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    player_id BIGINT UNSIGNED NOT NULL,
    planet_id BIGINT UNSIGNED NOT NULL,
    unlocked_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_player_planet_unlocks_player_planet (player_id, planet_id),
    CONSTRAINT fk_player_planet_unlocks_player
        FOREIGN KEY (player_id) REFERENCES players (id),
    CONSTRAINT fk_player_planet_unlocks_planet
        FOREIGN KEY (planet_id) REFERENCES planets (id)
);

CREATE TABLE monster_species (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    tier SMALLINT UNSIGNED NOT NULL DEFAULT 1,
    rarity ENUM('common', 'uncommon', 'rare', 'elite', 'legendary') NOT NULL DEFAULT 'common',
    base_health INT UNSIGNED NOT NULL,
    base_attack INT UNSIGNED NOT NULL,
    base_defense INT UNSIGNED NOT NULL,
    base_speed INT UNSIGNED NOT NULL,
    growth_health DECIMAL(6,2) NOT NULL DEFAULT 1.00,
    growth_attack DECIMAL(6,2) NOT NULL DEFAULT 1.00,
    growth_defense DECIMAL(6,2) NOT NULL DEFAULT 1.00,
    growth_speed DECIMAL(6,2) NOT NULL DEFAULT 1.00,
    special_ability_name VARCHAR(100) NULL,
    special_ability_description TEXT NULL,
    base_sell_value INT UNSIGNED NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_monster_species_code (code)
);

CREATE TABLE monster_instances (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    owner_player_id BIGINT UNSIGNED NOT NULL,
    species_id BIGINT UNSIGNED NOT NULL,
    nickname VARCHAR(100) NULL,
    level INT UNSIGNED NOT NULL DEFAULT 1,
    experience_points BIGINT UNSIGNED NOT NULL DEFAULT 0,
    health_iv SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    attack_iv SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    defense_iv SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    speed_iv SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    current_health INT UNSIGNED NOT NULL,
    is_favorite TINYINT(1) NOT NULL DEFAULT 0,
    inventory_status ENUM('stored', 'assigned', 'market_locked', 'trade_locked', 'retired') NOT NULL DEFAULT 'stored',
    acquired_from ENUM('starter', 'arena', 'wild', 'quest', 'shop', 'trade', 'market') NOT NULL,
    acquired_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_monster_instances_owner (owner_player_id),
    KEY idx_monster_instances_species (species_id),
    CONSTRAINT fk_monster_instances_owner
        FOREIGN KEY (owner_player_id) REFERENCES players (id),
    CONSTRAINT fk_monster_instances_species
        FOREIGN KEY (species_id) REFERENCES monster_species (id)
);

CREATE TABLE gear_templates (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    slot ENUM('core', 'weapon', 'armor', 'trinket') NOT NULL,
    rarity ENUM('common', 'enhanced', 'epic', 'legendary', 'mythical') NOT NULL,
    item_level INT UNSIGNED NOT NULL DEFAULT 1,
    bonus_health INT NOT NULL DEFAULT 0,
    bonus_attack INT NOT NULL DEFAULT 0,
    bonus_defense INT NOT NULL DEFAULT 0,
    bonus_speed INT NOT NULL DEFAULT 0,
    bonus_crit_chance DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    bonus_loot_chance DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    value_credits INT UNSIGNED NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_gear_templates_code (code)
);

CREATE TABLE gear_instances (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    owner_player_id BIGINT UNSIGNED NOT NULL,
    gear_template_id BIGINT UNSIGNED NOT NULL,
    equipped_monster_id BIGINT UNSIGNED NULL,
    durability INT UNSIGNED NOT NULL DEFAULT 100,
    quantity INT UNSIGNED NOT NULL DEFAULT 1,
    inventory_status ENUM('stored', 'equipped', 'market_locked', 'trade_locked', 'consumed', 'destroyed') NOT NULL DEFAULT 'stored',
    source_type ENUM('arena', 'wild', 'quest', 'shop', 'trade', 'market') NOT NULL,
    acquired_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_gear_instances_owner (owner_player_id),
    KEY idx_gear_instances_equipped_monster (equipped_monster_id),
    CONSTRAINT fk_gear_instances_owner
        FOREIGN KEY (owner_player_id) REFERENCES players (id),
    CONSTRAINT fk_gear_instances_template
        FOREIGN KEY (gear_template_id) REFERENCES gear_templates (id),
    CONSTRAINT fk_gear_instances_equipped_monster
        FOREIGN KEY (equipped_monster_id) REFERENCES monster_instances (id)
);

CREATE TABLE item_templates (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    category ENUM(
        'material',
        'ingredient',
        'meal',
        'trade_good',
        'junk',
        'consumable',
        'quest',
        'blueprint'
    ) NOT NULL,
    stack_limit INT UNSIGNED NOT NULL DEFAULT 999,
    base_value_credits INT UNSIGNED NOT NULL DEFAULT 0,
    description TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_item_templates_code (code)
);

CREATE TABLE player_inventory_items (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    player_id BIGINT UNSIGNED NOT NULL,
    item_template_id BIGINT UNSIGNED NOT NULL,
    quantity INT UNSIGNED NOT NULL DEFAULT 0,
    reserved_quantity INT UNSIGNED NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_player_inventory_items_player_item (player_id, item_template_id),
    CONSTRAINT chk_player_inventory_items_reserved CHECK (reserved_quantity <= quantity),
    CONSTRAINT fk_player_inventory_items_player
        FOREIGN KEY (player_id) REFERENCES players (id),
    CONSTRAINT fk_player_inventory_items_template
        FOREIGN KEY (item_template_id) REFERENCES item_templates (id)
);

CREATE TABLE quest_templates (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(64) NOT NULL,
    planet_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    min_player_level INT UNSIGNED NOT NULL DEFAULT 1,
    quest_type ENUM('hunt', 'delivery', 'gather', 'arena', 'discovery', 'trade') NOT NULL,
    reward_credits INT UNSIGNED NOT NULL DEFAULT 0,
    reward_item_template_id BIGINT UNSIGNED NULL,
    reward_item_quantity INT UNSIGNED NOT NULL DEFAULT 0,
    reward_monster_species_id BIGINT UNSIGNED NULL,
    is_repeatable TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_quest_templates_code (code),
    CONSTRAINT fk_quest_templates_planet
        FOREIGN KEY (planet_id) REFERENCES planets (id),
    CONSTRAINT fk_quest_templates_reward_item
        FOREIGN KEY (reward_item_template_id) REFERENCES item_templates (id),
    CONSTRAINT fk_quest_templates_reward_monster
        FOREIGN KEY (reward_monster_species_id) REFERENCES monster_species (id)
);

CREATE TABLE player_quests (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    player_id BIGINT UNSIGNED NOT NULL,
    quest_template_id BIGINT UNSIGNED NOT NULL,
    status ENUM('available', 'active', 'completed', 'claimed', 'failed') NOT NULL DEFAULT 'available',
    progress_current INT UNSIGNED NOT NULL DEFAULT 0,
    progress_required INT UNSIGNED NOT NULL DEFAULT 1,
    accepted_at DATETIME NULL,
    completed_at DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_player_quests_player_template (player_id, quest_template_id),
    CONSTRAINT fk_player_quests_player
        FOREIGN KEY (player_id) REFERENCES players (id),
    CONSTRAINT fk_player_quests_template
        FOREIGN KEY (quest_template_id) REFERENCES quest_templates (id)
);

CREATE TABLE market_listings (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    seller_player_id BIGINT UNSIGNED NOT NULL,
    listing_type ENUM('fixed_price', 'auction') NOT NULL,
    asset_type ENUM('monster', 'gear', 'item') NOT NULL,
    monster_instance_id BIGINT UNSIGNED NULL,
    gear_instance_id BIGINT UNSIGNED NULL,
    inventory_item_id BIGINT UNSIGNED NULL,
    listed_quantity INT UNSIGNED NULL,
    currency_type ENUM('credits', 'item_trade') NOT NULL DEFAULT 'credits',
    fixed_price_credits BIGINT UNSIGNED NULL,
    starting_bid_credits BIGINT UNSIGNED NULL,
    buyout_price_credits BIGINT UNSIGNED NULL,
    status ENUM('active', 'sold', 'cancelled', 'expired') NOT NULL DEFAULT 'active',
    expires_at DATETIME NULL,
    sold_at DATETIME NULL,
    buyer_player_id BIGINT UNSIGNED NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_market_listings_status (status),
    KEY idx_market_listings_seller (seller_player_id),
    CONSTRAINT fk_market_listings_seller
        FOREIGN KEY (seller_player_id) REFERENCES players (id),
    CONSTRAINT fk_market_listings_buyer
        FOREIGN KEY (buyer_player_id) REFERENCES players (id),
    CONSTRAINT fk_market_listings_monster
        FOREIGN KEY (monster_instance_id) REFERENCES monster_instances (id),
    CONSTRAINT fk_market_listings_gear
        FOREIGN KEY (gear_instance_id) REFERENCES gear_instances (id),
    CONSTRAINT fk_market_listings_inventory_item
        FOREIGN KEY (inventory_item_id) REFERENCES player_inventory_items (id)
);

CREATE TABLE market_bids (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    listing_id BIGINT UNSIGNED NOT NULL,
    bidder_player_id BIGINT UNSIGNED NOT NULL,
    bid_amount_credits BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_market_bids_listing (listing_id),
    KEY idx_market_bids_bidder (bidder_player_id),
    CONSTRAINT fk_market_bids_listing
        FOREIGN KEY (listing_id) REFERENCES market_listings (id),
    CONSTRAINT fk_market_bids_bidder
        FOREIGN KEY (bidder_player_id) REFERENCES players (id)
);

CREATE TABLE direct_trades (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    initiator_player_id BIGINT UNSIGNED NOT NULL,
    recipient_player_id BIGINT UNSIGNED NOT NULL,
    status ENUM('pending', 'locked', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    completed_at DATETIME NULL,
    PRIMARY KEY (id),
    KEY idx_direct_trades_initiator (initiator_player_id),
    KEY idx_direct_trades_recipient (recipient_player_id),
    CONSTRAINT fk_direct_trades_initiator
        FOREIGN KEY (initiator_player_id) REFERENCES players (id),
    CONSTRAINT fk_direct_trades_recipient
        FOREIGN KEY (recipient_player_id) REFERENCES players (id)
);

CREATE TABLE direct_trade_offers (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    trade_id BIGINT UNSIGNED NOT NULL,
    offering_player_id BIGINT UNSIGNED NOT NULL,
    asset_type ENUM('credits', 'monster', 'gear', 'item') NOT NULL,
    credits_amount BIGINT UNSIGNED NULL,
    monster_instance_id BIGINT UNSIGNED NULL,
    gear_instance_id BIGINT UNSIGNED NULL,
    inventory_item_id BIGINT UNSIGNED NULL,
    item_quantity INT UNSIGNED NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_direct_trade_offers_trade (trade_id),
    CONSTRAINT fk_direct_trade_offers_trade
        FOREIGN KEY (trade_id) REFERENCES direct_trades (id),
    CONSTRAINT fk_direct_trade_offers_player
        FOREIGN KEY (offering_player_id) REFERENCES players (id),
    CONSTRAINT fk_direct_trade_offers_monster
        FOREIGN KEY (monster_instance_id) REFERENCES monster_instances (id),
    CONSTRAINT fk_direct_trade_offers_gear
        FOREIGN KEY (gear_instance_id) REFERENCES gear_instances (id),
    CONSTRAINT fk_direct_trade_offers_inventory_item
        FOREIGN KEY (inventory_item_id) REFERENCES player_inventory_items (id)
);

CREATE TABLE inventory_transaction_log (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    player_id BIGINT UNSIGNED NOT NULL,
    related_player_id BIGINT UNSIGNED NULL,
    asset_type ENUM('monster', 'gear', 'item') NOT NULL,
    action_type ENUM(
        'grant',
        'loot',
        'quest_reward',
        'purchase',
        'sale',
        'trade_in',
        'trade_out',
        'listing_lock',
        'listing_release',
        'equip',
        'unequip',
        'consume',
        'destroy',
        'admin_adjustment'
    ) NOT NULL,
    monster_instance_id BIGINT UNSIGNED NULL,
    gear_instance_id BIGINT UNSIGNED NULL,
    inventory_item_id BIGINT UNSIGNED NULL,
    item_template_id BIGINT UNSIGNED NULL,
    quantity_delta INT NOT NULL DEFAULT 0,
    balance_after INT NULL,
    market_listing_id BIGINT UNSIGNED NULL,
    direct_trade_id BIGINT UNSIGNED NULL,
    battle_session_id BIGINT UNSIGNED NULL,
    quest_template_id BIGINT UNSIGNED NULL,
    notes VARCHAR(255) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_inventory_transaction_log_player_created (player_id, created_at),
    KEY idx_inventory_transaction_log_asset_monster (monster_instance_id),
    KEY idx_inventory_transaction_log_asset_gear (gear_instance_id),
    KEY idx_inventory_transaction_log_asset_item (inventory_item_id),
    CONSTRAINT fk_inventory_transaction_log_player
        FOREIGN KEY (player_id) REFERENCES players (id),
    CONSTRAINT fk_inventory_transaction_log_related_player
        FOREIGN KEY (related_player_id) REFERENCES players (id),
    CONSTRAINT fk_inventory_transaction_log_monster
        FOREIGN KEY (monster_instance_id) REFERENCES monster_instances (id),
    CONSTRAINT fk_inventory_transaction_log_gear
        FOREIGN KEY (gear_instance_id) REFERENCES gear_instances (id),
    CONSTRAINT fk_inventory_transaction_log_inventory_item
        FOREIGN KEY (inventory_item_id) REFERENCES player_inventory_items (id),
    CONSTRAINT fk_inventory_transaction_log_item_template
        FOREIGN KEY (item_template_id) REFERENCES item_templates (id),
    CONSTRAINT fk_inventory_transaction_log_market_listing
        FOREIGN KEY (market_listing_id) REFERENCES market_listings (id),
    CONSTRAINT fk_inventory_transaction_log_direct_trade
        FOREIGN KEY (direct_trade_id) REFERENCES direct_trades (id),
    CONSTRAINT fk_inventory_transaction_log_quest_template
        FOREIGN KEY (quest_template_id) REFERENCES quest_templates (id)
);

CREATE TABLE battle_sessions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    battle_type ENUM('wild', 'arena', 'pvp', 'quest') NOT NULL,
    planet_id BIGINT UNSIGNED NOT NULL,
    player_id BIGINT UNSIGNED NOT NULL,
    opponent_player_id BIGINT UNSIGNED NULL,
    result ENUM('won', 'lost', 'escaped', 'draw') NULL,
    credits_earned BIGINT UNSIGNED NOT NULL DEFAULT 0,
    experience_earned BIGINT UNSIGNED NOT NULL DEFAULT 0,
    ended_at DATETIME NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_battle_sessions_player (player_id),
    KEY idx_battle_sessions_planet (planet_id),
    CONSTRAINT fk_battle_sessions_planet
        FOREIGN KEY (planet_id) REFERENCES planets (id),
    CONSTRAINT fk_battle_sessions_player
        FOREIGN KEY (player_id) REFERENCES players (id),
    CONSTRAINT fk_battle_sessions_opponent_player
        FOREIGN KEY (opponent_player_id) REFERENCES players (id)
);

CREATE TABLE battle_rewards (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    battle_session_id BIGINT UNSIGNED NOT NULL,
    reward_type ENUM('monster', 'gear', 'item', 'credits') NOT NULL,
    monster_instance_id BIGINT UNSIGNED NULL,
    gear_instance_id BIGINT UNSIGNED NULL,
    item_template_id BIGINT UNSIGNED NULL,
    item_quantity INT UNSIGNED NULL,
    credits_amount BIGINT UNSIGNED NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_battle_rewards_session (battle_session_id),
    CONSTRAINT fk_battle_rewards_session
        FOREIGN KEY (battle_session_id) REFERENCES battle_sessions (id),
    CONSTRAINT fk_battle_rewards_monster
        FOREIGN KEY (monster_instance_id) REFERENCES monster_instances (id),
    CONSTRAINT fk_battle_rewards_gear
        FOREIGN KEY (gear_instance_id) REFERENCES gear_instances (id),
    CONSTRAINT fk_battle_rewards_item
        FOREIGN KEY (item_template_id) REFERENCES item_templates (id)
);

ALTER TABLE inventory_transaction_log
    ADD CONSTRAINT fk_inventory_transaction_log_battle_session
        FOREIGN KEY (battle_session_id) REFERENCES battle_sessions (id);

CREATE TABLE combat_ability_templates (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    target_type ENUM('self', 'ally', 'enemy', 'all_enemies') NOT NULL,
    energy_cost INT UNSIGNED NOT NULL DEFAULT 0,
    cooldown_turns INT UNSIGNED NOT NULL DEFAULT 0,
    effects_json JSON NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_combat_ability_templates_code (code)
);

CREATE TABLE monster_species_combat_profiles (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    monster_species_id BIGINT UNSIGNED NOT NULL,
    base_health INT UNSIGNED NOT NULL,
    base_skill INT UNSIGNED NOT NULL,
    base_speed INT UNSIGNED NOT NULL,
    base_damage INT UNSIGNED NOT NULL,
    base_critical_hit INT UNSIGNED NOT NULL DEFAULT 150,
    base_critical_chance DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    base_deflection DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    base_accuracy DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    base_evasion DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    base_resilience DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    base_counter DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    base_lifesteal DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_monster_species_combat_profiles_species (monster_species_id),
    CONSTRAINT fk_monster_species_combat_profiles_species
        FOREIGN KEY (monster_species_id) REFERENCES monster_species (id)
);

CREATE TABLE loot_tables (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    context_type ENUM('wild', 'arena', 'boss', 'quest', 'factory', 'cooking') NOT NULL,
    description TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_loot_tables_code (code)
);

CREATE TABLE loot_table_entries (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    loot_table_id BIGINT UNSIGNED NOT NULL,
    reward_kind ENUM('monster_species', 'gear_template', 'item_template', 'credits') NOT NULL,
    monster_species_id BIGINT UNSIGNED NULL,
    gear_template_id BIGINT UNSIGNED NULL,
    item_template_id BIGINT UNSIGNED NULL,
    credits_min INT UNSIGNED NULL,
    credits_max INT UNSIGNED NULL,
    quantity_min INT UNSIGNED NOT NULL DEFAULT 1,
    quantity_max INT UNSIGNED NOT NULL DEFAULT 1,
    drop_weight INT UNSIGNED NOT NULL DEFAULT 1,
    is_guaranteed TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_loot_table_entries_loot_table (loot_table_id),
    CONSTRAINT fk_loot_table_entries_loot_table
        FOREIGN KEY (loot_table_id) REFERENCES loot_tables (id),
    CONSTRAINT fk_loot_table_entries_species
        FOREIGN KEY (monster_species_id) REFERENCES monster_species (id),
    CONSTRAINT fk_loot_table_entries_gear
        FOREIGN KEY (gear_template_id) REFERENCES gear_templates (id),
    CONSTRAINT fk_loot_table_entries_item
        FOREIGN KEY (item_template_id) REFERENCES item_templates (id)
);

CREATE TABLE npc_battle_templates (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(64) NOT NULL,
    planet_id BIGINT UNSIGNED NOT NULL,
    encounter_type ENUM('arena', 'wild', 'rival', 'champion') NOT NULL,
    track_code VARCHAR(64) NOT NULL,
    track_name VARCHAR(100) NOT NULL,
    battle_index INT UNSIGNED NOT NULL,
    name VARCHAR(150) NOT NULL,
    commander_name VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    min_player_level INT UNSIGNED NOT NULL DEFAULT 1,
    recommended_player_level INT UNSIGNED NOT NULL DEFAULT 1,
    is_major_boss_battle TINYINT(1) NOT NULL DEFAULT 0,
    primary_loot_table_id BIGINT UNSIGNED NULL,
    rare_loot_table_id BIGINT UNSIGNED NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_npc_battle_templates_code (code),
    KEY idx_npc_battle_templates_planet_track (planet_id, track_code, battle_index),
    CONSTRAINT fk_npc_battle_templates_planet
        FOREIGN KEY (planet_id) REFERENCES planets (id),
    CONSTRAINT fk_npc_battle_templates_primary_loot_table
        FOREIGN KEY (primary_loot_table_id) REFERENCES loot_tables (id),
    CONSTRAINT fk_npc_battle_templates_rare_loot_table
        FOREIGN KEY (rare_loot_table_id) REFERENCES loot_tables (id)
);

CREATE TABLE npc_battle_combatants (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    npc_battle_template_id BIGINT UNSIGNED NOT NULL,
    slot_index INT UNSIGNED NOT NULL DEFAULT 0,
    callsign VARCHAR(100) NOT NULL,
    monster_species_id BIGINT UNSIGNED NOT NULL,
    level INT UNSIGNED NOT NULL DEFAULT 1,
    role ENUM('balanced', 'bulwark', 'striker', 'saboteur', 'support') NOT NULL,
    ai_profile ENUM('aggressive', 'cautious', 'tactical', 'disruptive') NOT NULL,
    is_collectable TINYINT(1) NOT NULL DEFAULT 1,
    base_health INT UNSIGNED NOT NULL,
    base_skill INT UNSIGNED NOT NULL,
    base_speed INT UNSIGNED NOT NULL,
    base_damage INT UNSIGNED NOT NULL,
    base_critical_hit INT UNSIGNED NOT NULL DEFAULT 150,
    base_critical_chance DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    base_deflection DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    base_accuracy DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    base_evasion DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    base_resilience DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    base_counter DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    base_lifesteal DECIMAL(6,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_npc_battle_combatants_template_slot (npc_battle_template_id, slot_index),
    CONSTRAINT fk_npc_battle_combatants_template
        FOREIGN KEY (npc_battle_template_id) REFERENCES npc_battle_templates (id),
    CONSTRAINT fk_npc_battle_combatants_species
        FOREIGN KEY (monster_species_id) REFERENCES monster_species (id)
);

CREATE TABLE npc_battle_combatant_abilities (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    npc_battle_combatant_id BIGINT UNSIGNED NOT NULL,
    combat_ability_template_id BIGINT UNSIGNED NOT NULL,
    sort_order INT UNSIGNED NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_npc_battle_combatant_abilities_unique (
        npc_battle_combatant_id,
        combat_ability_template_id
    ),
    CONSTRAINT fk_npc_battle_combatant_abilities_combatant
        FOREIGN KEY (npc_battle_combatant_id) REFERENCES npc_battle_combatants (id),
    CONSTRAINT fk_npc_battle_combatant_abilities_ability
        FOREIGN KEY (combat_ability_template_id) REFERENCES combat_ability_templates (id)
);

CREATE TABLE skill_shop_offerings (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(64) NOT NULL,
    planet_id BIGINT UNSIGNED NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    attribute_key ENUM(
        'health',
        'skill',
        'speed',
        'damage',
        'critical_hit',
        'critical_chance',
        'deflection',
        'accuracy',
        'evasion',
        'resilience',
        'counter',
        'lifesteal'
    ) NOT NULL,
    max_ranks INT UNSIGNED NOT NULL DEFAULT 1,
    min_player_level INT UNSIGNED NOT NULL DEFAULT 1,
    base_credit_cost INT UNSIGNED NOT NULL DEFAULT 0,
    growth_per_rank INT UNSIGNED NOT NULL DEFAULT 0,
    value_per_rank DECIMAL(8,2) NOT NULL DEFAULT 0.00,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_skill_shop_offerings_code (code),
    CONSTRAINT fk_skill_shop_offerings_planet
        FOREIGN KEY (planet_id) REFERENCES planets (id)
);

CREATE TABLE monster_instance_attribute_upgrades (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    monster_instance_id BIGINT UNSIGNED NOT NULL,
    skill_shop_offering_id BIGINT UNSIGNED NOT NULL,
    current_rank INT UNSIGNED NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_monster_instance_attribute_upgrades_monster_offering (
        monster_instance_id,
        skill_shop_offering_id
    ),
    CONSTRAINT fk_monster_instance_attribute_upgrades_monster
        FOREIGN KEY (monster_instance_id) REFERENCES monster_instances (id),
    CONSTRAINT fk_monster_instance_attribute_upgrades_offering
        FOREIGN KEY (skill_shop_offering_id) REFERENCES skill_shop_offerings (id)
);

CREATE TABLE skill_shop_transactions (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    player_id BIGINT UNSIGNED NOT NULL,
    monster_instance_id BIGINT UNSIGNED NOT NULL,
    skill_shop_offering_id BIGINT UNSIGNED NOT NULL,
    purchased_ranks INT UNSIGNED NOT NULL DEFAULT 1,
    credits_spent BIGINT UNSIGNED NOT NULL,
    resulting_rank INT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_skill_shop_transactions_player_created (player_id, created_at),
    CONSTRAINT fk_skill_shop_transactions_player
        FOREIGN KEY (player_id) REFERENCES players (id),
    CONSTRAINT fk_skill_shop_transactions_monster
        FOREIGN KEY (monster_instance_id) REFERENCES monster_instances (id),
    CONSTRAINT fk_skill_shop_transactions_offering
        FOREIGN KEY (skill_shop_offering_id) REFERENCES skill_shop_offerings (id)
);

CREATE TABLE crafting_recipes (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    station_type ENUM('factory', 'ship_galley') NOT NULL,
    planet_id BIGINT UNSIGNED NULL,
    output_kind ENUM('gear_template', 'item_template') NOT NULL,
    output_gear_template_id BIGINT UNSIGNED NULL,
    output_item_template_id BIGINT UNSIGNED NULL,
    output_quantity INT UNSIGNED NOT NULL DEFAULT 1,
    min_player_level INT UNSIGNED NOT NULL DEFAULT 1,
    craft_credit_cost INT UNSIGNED NOT NULL DEFAULT 0,
    description TEXT NULL,
    is_repeatable TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_crafting_recipes_code (code),
    CONSTRAINT fk_crafting_recipes_planet
        FOREIGN KEY (planet_id) REFERENCES planets (id),
    CONSTRAINT fk_crafting_recipes_output_gear
        FOREIGN KEY (output_gear_template_id) REFERENCES gear_templates (id),
    CONSTRAINT fk_crafting_recipes_output_item
        FOREIGN KEY (output_item_template_id) REFERENCES item_templates (id)
);

CREATE TABLE crafting_recipe_ingredients (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    crafting_recipe_id BIGINT UNSIGNED NOT NULL,
    item_template_id BIGINT UNSIGNED NOT NULL,
    required_quantity INT UNSIGNED NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_crafting_recipe_ingredients_recipe_item (
        crafting_recipe_id,
        item_template_id
    ),
    CONSTRAINT fk_crafting_recipe_ingredients_recipe
        FOREIGN KEY (crafting_recipe_id) REFERENCES crafting_recipes (id),
    CONSTRAINT fk_crafting_recipe_ingredients_item
        FOREIGN KEY (item_template_id) REFERENCES item_templates (id)
);

CREATE TABLE player_recipe_unlocks (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    player_id BIGINT UNSIGNED NOT NULL,
    crafting_recipe_id BIGINT UNSIGNED NOT NULL,
    unlocked_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_player_recipe_unlocks_player_recipe (player_id, crafting_recipe_id),
    CONSTRAINT fk_player_recipe_unlocks_player
        FOREIGN KEY (player_id) REFERENCES players (id),
    CONSTRAINT fk_player_recipe_unlocks_recipe
        FOREIGN KEY (crafting_recipe_id) REFERENCES crafting_recipes (id)
);

CREATE TABLE chat_channels (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code VARCHAR(64) NOT NULL,
    name VARCHAR(100) NOT NULL,
    channel_type ENUM('general', 'planet', 'trade', 'system') NOT NULL,
    planet_id BIGINT UNSIGNED NULL,
    is_default_joined TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_chat_channels_code (code),
    CONSTRAINT fk_chat_channels_planet
        FOREIGN KEY (planet_id) REFERENCES planets (id)
);

CREATE TABLE chat_messages (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    chat_channel_id BIGINT UNSIGNED NOT NULL,
    sender_player_id BIGINT UNSIGNED NOT NULL,
    message_text VARCHAR(500) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_chat_messages_channel_created (chat_channel_id, created_at),
    KEY idx_chat_messages_sender_created (sender_player_id, created_at),
    CONSTRAINT fk_chat_messages_channel
        FOREIGN KEY (chat_channel_id) REFERENCES chat_channels (id),
    CONSTRAINT fk_chat_messages_sender
        FOREIGN KEY (sender_player_id) REFERENCES players (id)
);

CREATE TABLE private_messages (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    sender_player_id BIGINT UNSIGNED NOT NULL,
    recipient_player_id BIGINT UNSIGNED NOT NULL,
    message_text VARCHAR(500) NOT NULL,
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_private_messages_sender_created (sender_player_id, created_at),
    KEY idx_private_messages_recipient_created (recipient_player_id, created_at),
    CONSTRAINT fk_private_messages_sender
        FOREIGN KEY (sender_player_id) REFERENCES players (id),
    CONSTRAINT fk_private_messages_recipient
        FOREIGN KEY (recipient_player_id) REFERENCES players (id)
);
