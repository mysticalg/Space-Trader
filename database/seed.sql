INSERT INTO planets (
    code,
    name,
    tier,
    min_player_level,
    description,
    is_starter_planet,
    travel_cost_credits,
    sort_order
)
VALUES
    (
        'port-meridian',
        'Port Meridian',
        1,
        1,
        'The shared starter hub with docks, market traffic, and beginner arena contracts.',
        1,
        0,
        1
    ),
    (
        'ashen-reach',
        'Ashen Reach',
        2,
        4,
        'A volcanic trade world known for tougher arena challengers and high-value salvage.',
        0,
        150,
        2
    ),
    (
        'verdant-halo',
        'Verdant Halo',
        3,
        7,
        'A lush frontier planet filled with wild hunting grounds and rare biological materials.',
        0,
        325,
        3
    )
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    tier = VALUES(tier),
    min_player_level = VALUES(min_player_level),
    description = VALUES(description),
    is_starter_planet = VALUES(is_starter_planet),
    travel_cost_credits = VALUES(travel_cost_credits),
    sort_order = VALUES(sort_order);

INSERT INTO monster_species (
    code,
    name,
    tier,
    rarity,
    base_health,
    base_attack,
    base_defense,
    base_speed,
    growth_health,
    growth_attack,
    growth_defense,
    growth_speed,
    special_ability_name,
    special_ability_description,
    base_sell_value
)
VALUES
    (
        'rookmite',
        'Rookmite',
        1,
        'common',
        72,
        18,
        15,
        14,
        1.15,
        1.05,
        1.08,
        1.02,
        NULL,
        NULL,
        45
    ),
    (
        'volt-jackal',
        'Volt Jackal',
        2,
        'uncommon',
        64,
        24,
        13,
        22,
        1.08,
        1.18,
        1.00,
        1.20,
        'Static Pounce',
        'Deals bonus damage on the first turn and has a chance to shock the target.',
        130
    ),
    (
        'gravemaw',
        'Gravemaw',
        3,
        'rare',
        96,
        20,
        25,
        10,
        1.24,
        1.08,
        1.20,
        0.94,
        'Mass Lock',
        'Reduces the enemy speed for two rounds and improves survivability.',
        280
    )
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    tier = VALUES(tier),
    rarity = VALUES(rarity),
    base_health = VALUES(base_health),
    base_attack = VALUES(base_attack),
    base_defense = VALUES(base_defense),
    base_speed = VALUES(base_speed),
    growth_health = VALUES(growth_health),
    growth_attack = VALUES(growth_attack),
    growth_defense = VALUES(growth_defense),
    growth_speed = VALUES(growth_speed),
    special_ability_name = VALUES(special_ability_name),
    special_ability_description = VALUES(special_ability_description),
    base_sell_value = VALUES(base_sell_value);

INSERT INTO gear_templates (
    code,
    name,
    slot,
    rarity,
    item_level,
    bonus_health,
    bonus_attack,
    bonus_defense,
    bonus_speed,
    bonus_crit_chance,
    bonus_loot_chance,
    value_credits
)
VALUES
    (
        'dockside-focus-core',
        'Dockside Focus Core',
        'core',
        'common',
        1,
        10,
        2,
        0,
        0,
        0.00,
        1.50,
        60
    ),
    (
        'ion-fang-emitter',
        'Ion Fang Emitter',
        'weapon',
        'enhanced',
        4,
        0,
        6,
        0,
        2,
        2.50,
        0.00,
        180
    ),
    (
        'basalt-plate-harness',
        'Basalt Plate Harness',
        'armor',
        'epic',
        7,
        22,
        0,
        8,
        -1,
        0.00,
        0.00,
        420
    )
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    slot = VALUES(slot),
    rarity = VALUES(rarity),
    item_level = VALUES(item_level),
    bonus_health = VALUES(bonus_health),
    bonus_attack = VALUES(bonus_attack),
    bonus_defense = VALUES(bonus_defense),
    bonus_speed = VALUES(bonus_speed),
    bonus_crit_chance = VALUES(bonus_crit_chance),
    bonus_loot_chance = VALUES(bonus_loot_chance),
    value_credits = VALUES(value_credits);

INSERT INTO item_templates (
    code,
    name,
    category,
    stack_limit,
    base_value_credits,
    description
)
VALUES
    (
        'scrap-metal',
        'Scrap Metal',
        'junk',
        999,
        6,
        'Common ship debris sold in bulk at most trading posts.'
    ),
    (
        'wild-resin',
        'Wild Resin',
        'material',
        999,
        18,
        'Organic material harvested from wild creatures on frontier planets.'
    ),
    (
        'ancient-circuit',
        'Ancient Circuit',
        'trade_good',
        99,
        75,
        'A rare pre-collapse component prized by collectors and specialist vendors.'
    )
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    category = VALUES(category),
    stack_limit = VALUES(stack_limit),
    base_value_credits = VALUES(base_value_credits),
    description = VALUES(description);

INSERT INTO combat_ability_templates (
    code,
    name,
    description,
    target_type,
    energy_cost,
    cooldown_turns,
    effects_json
)
VALUES
    (
        'scrap-burst',
        'Scrap Burst',
        'Launches jagged debris for damage and accuracy pressure.',
        'enemy',
        2,
        1,
        JSON_ARRAY(
            JSON_OBJECT('type', 'damage', 'target', 'enemy', 'power', 18),
            JSON_OBJECT('type', 'stat_debuff', 'target', 'enemy', 'attribute', 'accuracy', 'power', 4, 'durationTurns', 2)
        )
    ),
    (
        'static-pounce',
        'Static Pounce',
        'A speed-heavy strike with bonus critical pressure.',
        'enemy',
        3,
        2,
        JSON_ARRAY(
            JSON_OBJECT('type', 'damage', 'target', 'enemy', 'power', 26),
            JSON_OBJECT('type', 'stat_buff', 'target', 'self', 'attribute', 'critical_chance', 'power', 6, 'durationTurns', 2)
        )
    ),
    (
        'mass-lock',
        'Mass Lock',
        'Pins down fast targets and hardens the user.',
        'enemy',
        3,
        2,
        JSON_ARRAY(
            JSON_OBJECT('type', 'stat_debuff', 'target', 'enemy', 'attribute', 'speed', 'power', 7, 'durationTurns', 2),
            JSON_OBJECT('type', 'stat_buff', 'target', 'self', 'attribute', 'resilience', 'power', 6, 'durationTurns', 2)
        )
    ),
    (
        'verdant-siphon',
        'Verdant Siphon',
        'Drains vitality and converts it into sustain.',
        'enemy',
        3,
        2,
        JSON_ARRAY(
            JSON_OBJECT('type', 'damage', 'target', 'enemy', 'power', 20),
            JSON_OBJECT('type', 'heal', 'target', 'self', 'power', 14),
            JSON_OBJECT('type', 'stat_buff', 'target', 'self', 'attribute', 'lifesteal', 'power', 4, 'durationTurns', 2)
        )
    )
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    description = VALUES(description),
    target_type = VALUES(target_type),
    energy_cost = VALUES(energy_cost),
    cooldown_turns = VALUES(cooldown_turns),
    effects_json = VALUES(effects_json);

INSERT INTO monster_species_combat_profiles (
    monster_species_id,
    base_health,
    base_skill,
    base_speed,
    base_damage,
    base_critical_hit,
    base_critical_chance,
    base_deflection,
    base_accuracy,
    base_evasion,
    base_resilience,
    base_counter,
    base_lifesteal
)
SELECT id, 118, 12, 10, 13, 145, 4.00, 9.00, 90.00, 3.00, 9.00, 3.00, 0.00
FROM monster_species
WHERE code = 'rookmite'
ON DUPLICATE KEY UPDATE
    base_health = VALUES(base_health),
    base_skill = VALUES(base_skill),
    base_speed = VALUES(base_speed),
    base_damage = VALUES(base_damage),
    base_critical_hit = VALUES(base_critical_hit),
    base_critical_chance = VALUES(base_critical_chance),
    base_deflection = VALUES(base_deflection),
    base_accuracy = VALUES(base_accuracy),
    base_evasion = VALUES(base_evasion),
    base_resilience = VALUES(base_resilience),
    base_counter = VALUES(base_counter),
    base_lifesteal = VALUES(base_lifesteal);

INSERT INTO monster_species_combat_profiles (
    monster_species_id,
    base_health,
    base_skill,
    base_speed,
    base_damage,
    base_critical_hit,
    base_critical_chance,
    base_deflection,
    base_accuracy,
    base_evasion,
    base_resilience,
    base_counter,
    base_lifesteal
)
SELECT id, 102, 14, 17, 18, 160, 8.00, 4.00, 94.00, 7.00, 5.00, 3.00, 0.00
FROM monster_species
WHERE code = 'volt-jackal'
ON DUPLICATE KEY UPDATE
    base_health = VALUES(base_health),
    base_skill = VALUES(base_skill),
    base_speed = VALUES(base_speed),
    base_damage = VALUES(base_damage),
    base_critical_hit = VALUES(base_critical_hit),
    base_critical_chance = VALUES(base_critical_chance),
    base_deflection = VALUES(base_deflection),
    base_accuracy = VALUES(base_accuracy),
    base_evasion = VALUES(base_evasion),
    base_resilience = VALUES(base_resilience),
    base_counter = VALUES(base_counter),
    base_lifesteal = VALUES(base_lifesteal);

INSERT INTO monster_species_combat_profiles (
    monster_species_id,
    base_health,
    base_skill,
    base_speed,
    base_damage,
    base_critical_hit,
    base_critical_chance,
    base_deflection,
    base_accuracy,
    base_evasion,
    base_resilience,
    base_counter,
    base_lifesteal
)
SELECT id, 135, 13, 8, 15, 148, 4.00, 11.00, 88.00, 2.00, 12.00, 4.00, 0.00
FROM monster_species
WHERE code = 'gravemaw'
ON DUPLICATE KEY UPDATE
    base_health = VALUES(base_health),
    base_skill = VALUES(base_skill),
    base_speed = VALUES(base_speed),
    base_damage = VALUES(base_damage),
    base_critical_hit = VALUES(base_critical_hit),
    base_critical_chance = VALUES(base_critical_chance),
    base_deflection = VALUES(base_deflection),
    base_accuracy = VALUES(base_accuracy),
    base_evasion = VALUES(base_evasion),
    base_resilience = VALUES(base_resilience),
    base_counter = VALUES(base_counter),
    base_lifesteal = VALUES(base_lifesteal);

INSERT INTO skill_shop_offerings (
    code,
    planet_id,
    display_name,
    description,
    attribute_key,
    max_ranks,
    min_player_level,
    base_credit_cost,
    growth_per_rank,
    value_per_rank,
    is_active
)
SELECT
    'fortified-core',
    p.id,
    'Fortified Core',
    'Raises base health for longer arena and wild runs.',
    'health',
    8,
    1,
    110,
    35,
    18.00,
    1
FROM planets p
WHERE p.code = 'port-meridian'
ON DUPLICATE KEY UPDATE
    planet_id = VALUES(planet_id),
    display_name = VALUES(display_name),
    description = VALUES(description),
    attribute_key = VALUES(attribute_key),
    max_ranks = VALUES(max_ranks),
    min_player_level = VALUES(min_player_level),
    base_credit_cost = VALUES(base_credit_cost),
    growth_per_rank = VALUES(growth_per_rank),
    value_per_rank = VALUES(value_per_rank),
    is_active = VALUES(is_active);

INSERT INTO skill_shop_offerings (
    code,
    planet_id,
    display_name,
    description,
    attribute_key,
    max_ranks,
    min_player_level,
    base_credit_cost,
    growth_per_rank,
    value_per_rank,
    is_active
)
SELECT
    'finisher-coils',
    p.id,
    'Finisher Coils',
    'Makes each critical hit land harder.',
    'critical_hit',
    6,
    4,
    180,
    65,
    12.00,
    1
FROM planets p
WHERE p.code = 'ashen-reach'
ON DUPLICATE KEY UPDATE
    planet_id = VALUES(planet_id),
    display_name = VALUES(display_name),
    description = VALUES(description),
    attribute_key = VALUES(attribute_key),
    max_ranks = VALUES(max_ranks),
    min_player_level = VALUES(min_player_level),
    base_credit_cost = VALUES(base_credit_cost),
    growth_per_rank = VALUES(growth_per_rank),
    value_per_rank = VALUES(value_per_rank),
    is_active = VALUES(is_active);

INSERT INTO skill_shop_offerings (
    code,
    planet_id,
    display_name,
    description,
    attribute_key,
    max_ranks,
    min_player_level,
    base_credit_cost,
    growth_per_rank,
    value_per_rank,
    is_active
)
SELECT
    'siphon-glands',
    p.id,
    'Siphon Glands',
    'Recovers health from aggressive attacks.',
    'lifesteal',
    5,
    7,
    210,
    70,
    2.00,
    1
FROM planets p
WHERE p.code = 'verdant-halo'
ON DUPLICATE KEY UPDATE
    planet_id = VALUES(planet_id),
    display_name = VALUES(display_name),
    description = VALUES(description),
    attribute_key = VALUES(attribute_key),
    max_ranks = VALUES(max_ranks),
    min_player_level = VALUES(min_player_level),
    base_credit_cost = VALUES(base_credit_cost),
    growth_per_rank = VALUES(growth_per_rank),
    value_per_rank = VALUES(value_per_rank),
    is_active = VALUES(is_active);

INSERT INTO chat_channels (
    code,
    name,
    channel_type,
    planet_id,
    is_default_joined
)
VALUES
    (
        'general',
        'General Chat',
        'general',
        NULL,
        1
    ),
    (
        'trade-floor',
        'Trade Floor',
        'trade',
        NULL,
        1
    )
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    channel_type = VALUES(channel_type),
    planet_id = VALUES(planet_id),
    is_default_joined = VALUES(is_default_joined);

INSERT INTO crafting_recipes (
    code,
    name,
    station_type,
    planet_id,
    output_kind,
    output_gear_template_id,
    output_item_template_id,
    output_quantity,
    min_player_level,
    craft_credit_cost,
    description,
    is_repeatable
)
SELECT
    'factory-cinder-blade',
    'Factory: Cinder Lance Blade',
    'factory',
    p.id,
    'gear_template',
    g.id,
    NULL,
    1,
    6,
    180,
    'Forge a heat-tuned weapon at the Ashen Reach factory.',
    1
FROM planets p
JOIN gear_templates g ON g.code = 'cinder-lance-blade'
WHERE p.code = 'ashen-reach'
ON DUPLICATE KEY UPDATE
    planet_id = VALUES(planet_id),
    output_kind = VALUES(output_kind),
    output_gear_template_id = VALUES(output_gear_template_id),
    output_item_template_id = VALUES(output_item_template_id),
    output_quantity = VALUES(output_quantity),
    min_player_level = VALUES(min_player_level),
    craft_credit_cost = VALUES(craft_credit_cost),
    description = VALUES(description),
    is_repeatable = VALUES(is_repeatable);

INSERT INTO crafting_recipe_ingredients (
    crafting_recipe_id,
    item_template_id,
    required_quantity
)
SELECT
    r.id,
    i.id,
    4
FROM crafting_recipes r
JOIN item_templates i ON i.code = 'ember-root'
WHERE r.code = 'factory-cinder-blade'
ON DUPLICATE KEY UPDATE
    required_quantity = VALUES(required_quantity);

INSERT INTO crafting_recipe_ingredients (
    crafting_recipe_id,
    item_template_id,
    required_quantity
)
SELECT
    r.id,
    i.id,
    2
FROM crafting_recipes r
JOIN item_templates i ON i.code = 'ancient-circuit'
WHERE r.code = 'factory-cinder-blade'
ON DUPLICATE KEY UPDATE
    required_quantity = VALUES(required_quantity);

INSERT INTO crafting_recipe_ingredients (
    crafting_recipe_id,
    item_template_id,
    required_quantity
)
SELECT
    r.id,
    i.id,
    2
FROM crafting_recipes r
JOIN item_templates i ON i.code = 'port-kelp'
WHERE r.code = 'galley-ship-stew'
ON DUPLICATE KEY UPDATE
    required_quantity = VALUES(required_quantity);

INSERT INTO crafting_recipe_ingredients (
    crafting_recipe_id,
    item_template_id,
    required_quantity
)
SELECT
    r.id,
    i.id,
    1
FROM crafting_recipes r
JOIN item_templates i ON i.code = 'halo-moss'
WHERE r.code = 'galley-ship-stew'
ON DUPLICATE KEY UPDATE
    required_quantity = VALUES(required_quantity);

INSERT INTO crafting_recipes (
    code,
    name,
    station_type,
    planet_id,
    output_kind,
    output_gear_template_id,
    output_item_template_id,
    output_quantity,
    min_player_level,
    craft_credit_cost,
    description,
    is_repeatable
)
SELECT
    'galley-ship-stew',
    'Galley: Ship Stew',
    'ship_galley',
    NULL,
    'item_template',
    NULL,
    i.id,
    1,
    1,
    25,
    'Cook a sustaining meal back on your ship.',
    1
FROM item_templates i
WHERE i.code = 'ship-stew'
ON DUPLICATE KEY UPDATE
    planet_id = VALUES(planet_id),
    output_kind = VALUES(output_kind),
    output_gear_template_id = VALUES(output_gear_template_id),
    output_item_template_id = VALUES(output_item_template_id),
    output_quantity = VALUES(output_quantity),
    min_player_level = VALUES(min_player_level),
    craft_credit_cost = VALUES(craft_credit_cost),
    description = VALUES(description),
    is_repeatable = VALUES(is_repeatable);

INSERT INTO quest_templates (
    code,
    planet_id,
    name,
    description,
    min_player_level,
    quest_type,
    reward_credits,
    reward_item_template_id,
    reward_item_quantity,
    reward_monster_species_id,
    is_repeatable
)
SELECT
    'pm-dockside-sweep',
    p.id,
    'Dockside Sweep',
    'Defeat local pests in the lower docks and bring back proof of the route being cleared.',
    1,
    'hunt',
    80,
    i.id,
    5,
    NULL,
    1
FROM planets p
JOIN item_templates i ON i.code = 'scrap-metal'
WHERE p.code = 'port-meridian'
ON DUPLICATE KEY UPDATE
    planet_id = VALUES(planet_id),
    name = VALUES(name),
    description = VALUES(description),
    min_player_level = VALUES(min_player_level),
    quest_type = VALUES(quest_type),
    reward_credits = VALUES(reward_credits),
    reward_item_template_id = VALUES(reward_item_template_id),
    reward_item_quantity = VALUES(reward_item_quantity),
    reward_monster_species_id = VALUES(reward_monster_species_id),
    is_repeatable = VALUES(is_repeatable);

INSERT INTO monster_species (
    code,
    name,
    tier,
    rarity,
    base_health,
    base_attack,
    base_defense,
    base_speed,
    growth_health,
    growth_attack,
    growth_defense,
    growth_speed,
    special_ability_name,
    special_ability_description,
    base_sell_value
)
VALUES
    (
        'ember-clast',
        'Ember Clast',
        2,
        'uncommon',
        76,
        28,
        14,
        15,
        1.12,
        1.19,
        1.04,
        1.08,
        'Cinder Lance',
        'A heated strike that can break through fragile targets.',
        155
    ),
    (
        'mist-lynx',
        'Mist Lynx',
        3,
        'rare',
        68,
        22,
        12,
        29,
        1.05,
        1.12,
        1.00,
        1.24,
        'Mirage Rush',
        'A blur-speed combo that boosts critical pressure.',
        245
    ),
    (
        'thorn-crawler',
        'Thorn Crawler',
        2,
        'uncommon',
        88,
        20,
        19,
        15,
        1.16,
        1.07,
        1.12,
        1.05,
        'Thorn Bind',
        'Applies a snare and damage-over-time effect.',
        160
    ),
    (
        'quarry-beetle',
        'Quarry Beetle',
        3,
        'rare',
        92,
        26,
        22,
        11,
        1.18,
        1.12,
        1.14,
        0.98,
        'Counter Rig',
        'Sets a crushing counter stance.',
        265
    ),
    (
        'spore-howler',
        'Spore Howler',
        3,
        'rare',
        74,
        21,
        16,
        18,
        1.10,
        1.08,
        1.06,
        1.10,
        'Verdant Siphon',
        'Drains vitality and turns it into sustain.',
        250
    )
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    tier = VALUES(tier),
    rarity = VALUES(rarity),
    base_health = VALUES(base_health),
    base_attack = VALUES(base_attack),
    base_defense = VALUES(base_defense),
    base_speed = VALUES(base_speed),
    growth_health = VALUES(growth_health),
    growth_attack = VALUES(growth_attack),
    growth_defense = VALUES(growth_defense),
    growth_speed = VALUES(growth_speed),
    special_ability_name = VALUES(special_ability_name),
    special_ability_description = VALUES(special_ability_description),
    base_sell_value = VALUES(base_sell_value);

INSERT INTO gear_templates (
    code,
    name,
    slot,
    rarity,
    item_level,
    bonus_health,
    bonus_attack,
    bonus_defense,
    bonus_speed,
    bonus_crit_chance,
    bonus_loot_chance,
    value_credits
)
VALUES
    (
        'cinder-lance-blade',
        'Cinder Lance Blade',
        'weapon',
        'epic',
        8,
        0,
        11,
        0,
        1,
        3.50,
        0.00,
        520
    ),
    (
        'mist-signal-charm',
        'Mist Signal Charm',
        'trinket',
        'legendary',
        10,
        8,
        0,
        0,
        4,
        4.00,
        2.00,
        780
    ),
    (
        'quarry-breaker-array',
        'Quarry Breaker Array',
        'weapon',
        'legendary',
        12,
        12,
        14,
        0,
        -1,
        2.00,
        0.00,
        940
    ),
    (
        'spore-siphon-band',
        'Spore Siphon Band',
        'trinket',
        'mythical',
        14,
        18,
        0,
        4,
        2,
        5.00,
        3.50,
        1420
    )
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    slot = VALUES(slot),
    rarity = VALUES(rarity),
    item_level = VALUES(item_level),
    bonus_health = VALUES(bonus_health),
    bonus_attack = VALUES(bonus_attack),
    bonus_defense = VALUES(bonus_defense),
    bonus_speed = VALUES(bonus_speed),
    bonus_crit_chance = VALUES(bonus_crit_chance),
    bonus_loot_chance = VALUES(bonus_loot_chance),
    value_credits = VALUES(value_credits);

INSERT INTO item_templates (
    code,
    name,
    category,
    stack_limit,
    base_value_credits,
    description
)
VALUES
    (
        'port-kelp',
        'Port Kelp',
        'ingredient',
        999,
        10,
        'A salty edible frond used in cheap ship meals.'
    ),
    (
        'ember-root',
        'Ember Root',
        'ingredient',
        999,
        22,
        'A hot mineral-rich root pulled from Ashen Reach fissures.'
    ),
    (
        'halo-moss',
        'Halo Moss',
        'ingredient',
        999,
        28,
        'A fragrant verdant growth prized for ship cooking.'
    ),
    (
        'circuit-spice',
        'Circuit Spice',
        'ingredient',
        999,
        35,
        'A rare seasoning blend sold by high-end traders.'
    ),
    (
        'ship-stew',
        'Ship Stew',
        'meal',
        99,
        75,
        'A hearty shipboard meal that can power up long runs.'
    ),
    (
        'forge-pattern-ember',
        'Forge Pattern: Ember',
        'blueprint',
        99,
        120,
        'A factory blueprint for heat-forged weapons.'
    )
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    category = VALUES(category),
    stack_limit = VALUES(stack_limit),
    base_value_credits = VALUES(base_value_credits),
    description = VALUES(description);

INSERT INTO quest_templates (
    code,
    planet_id,
    name,
    description,
    min_player_level,
    quest_type,
    reward_credits,
    reward_item_template_id,
    reward_item_quantity,
    reward_monster_species_id,
    is_repeatable
)
SELECT
    'ar-pit-trial',
    p.id,
    'Pit Trial Contract',
    'Win an arena exhibition match in Ashen Reach to earn your first sponsor payout.',
    4,
    'arena',
    220,
    NULL,
    0,
    NULL,
    1
FROM planets p
WHERE p.code = 'ashen-reach'
ON DUPLICATE KEY UPDATE
    planet_id = VALUES(planet_id),
    name = VALUES(name),
    description = VALUES(description),
    min_player_level = VALUES(min_player_level),
    quest_type = VALUES(quest_type),
    reward_credits = VALUES(reward_credits),
    reward_item_template_id = VALUES(reward_item_template_id),
    reward_item_quantity = VALUES(reward_item_quantity),
    reward_monster_species_id = VALUES(reward_monster_species_id),
    is_repeatable = VALUES(is_repeatable);

INSERT INTO quest_templates (
    code,
    planet_id,
    name,
    description,
    min_player_level,
    quest_type,
    reward_credits,
    reward_item_template_id,
    reward_item_quantity,
    reward_monster_species_id,
    is_repeatable
)
SELECT
    'vh-first-discovery',
    p.id,
    'First Discovery',
    'Survey the fringe wilds of Verdant Halo and log a rare encounter for the research exchange.',
    7,
    'discovery',
    350,
    i.id,
    2,
    m.id,
    0
FROM planets p
JOIN item_templates i ON i.code = 'ancient-circuit'
JOIN monster_species m ON m.code = 'volt-jackal'
WHERE p.code = 'verdant-halo'
ON DUPLICATE KEY UPDATE
    planet_id = VALUES(planet_id),
    name = VALUES(name),
    description = VALUES(description),
    min_player_level = VALUES(min_player_level),
    quest_type = VALUES(quest_type),
    reward_credits = VALUES(reward_credits),
    reward_item_template_id = VALUES(reward_item_template_id),
    reward_item_quantity = VALUES(reward_item_quantity),
    reward_monster_species_id = VALUES(reward_monster_species_id),
    is_repeatable = VALUES(is_repeatable);
