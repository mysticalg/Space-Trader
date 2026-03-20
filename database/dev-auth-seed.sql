INSERT INTO players (
    username,
    display_name,
    email,
    password_hash,
    player_level,
    experience_points,
    credits,
    current_planet_id,
    cargo_capacity,
    ship_name,
    last_login_at
)
SELECT
    'captain-aria',
    'Captain Aria',
    'captain-aria@space-trader.local',
    'scrypt$60fbf2e8e9b0c24f0689f848a8fa3435$c0cb55f9f9f7a7fba4e4df42e0db4b6b80cfb499495cd9a8c905bc9619a9a7e87c0b7450e4fa562162839654b762c6974db184296ef50223dce4f2cd65c8b5ef',
    1,
    0,
    1600,
    p.id,
    2,
    'Rustbucket',
    NULL
FROM planets p
WHERE p.code = 'port-meridian'
ON DUPLICATE KEY UPDATE
    display_name = VALUES(display_name),
    email = VALUES(email),
    password_hash = VALUES(password_hash),
    current_planet_id = VALUES(current_planet_id),
    cargo_capacity = VALUES(cargo_capacity),
    ship_name = VALUES(ship_name);

INSERT INTO players (
    username,
    display_name,
    email,
    password_hash,
    player_level,
    experience_points,
    credits,
    current_planet_id,
    cargo_capacity,
    ship_name,
    last_login_at
)
SELECT
    'broker-nyx',
    'Broker Nyx',
    'broker-nyx@space-trader.local',
    'scrypt$eb4f6b12ed6f5a2742f57f255c7d6ed6$2c8e248280dff4865f9e88ee5cd96e650ca6a14817bb26f4bd38fbdb5c7c928d4f4abe813bfbe0cfdc1582e1f67ed3c25e36a0d1b5960729a081053dfe6f1e55',
    1,
    0,
    1250,
    p.id,
    2,
    'Rustbucket',
    NULL
FROM planets p
WHERE p.code = 'port-meridian'
ON DUPLICATE KEY UPDATE
    display_name = VALUES(display_name),
    email = VALUES(email),
    password_hash = VALUES(password_hash),
    current_planet_id = VALUES(current_planet_id),
    cargo_capacity = VALUES(cargo_capacity),
    ship_name = VALUES(ship_name);
