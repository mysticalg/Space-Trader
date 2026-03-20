# Economy API Prototype

This prototype server keeps economy state in memory so the marketplace and trade rules can be exercised before the MySQL persistence layer is wired in.

This mode is for development only. Player-facing online deployment should use MySQL-backed services and should not rely on the in-memory economy runtime.

## Available Endpoints

- `POST /api/auth/login`
- `GET /api/auth/session`
- `POST /api/auth/logout`
- `GET /api/economy/state`
- `POST /api/market/listings`
- `POST /api/market/listings/:listingId/cancel`
- `POST /api/market/listings/:listingId/expire`
- `POST /api/market/listings/:listingId/purchase`
- `POST /api/trades/settle`

## Sample Players

- `player-1`: `captain-aria`
- `player-2`: `broker-nyx`

Prototype login credentials:

- `captain-aria` / `Dockside#123`
- `broker-nyx` / `TradeRoute#456`

## Login Request

```json
{
  "username": "captain-aria",
  "password": "Dockside#123"
}
```

Use the returned bearer token on the protected economy routes:

```text
Authorization: Bearer <token>
```

## Create Item Listing

```json
{
  "assetType": "item",
  "inventoryItemId": "stack-1",
  "listedQuantity": 5,
  "fixedPriceCredits": 150
}
```

## Create Monster Listing

```json
{
  "assetType": "monster",
  "monsterInstanceId": "monster-1",
  "fixedPriceCredits": 320
}
```

## Purchase Listing

Purchase uses the authenticated player from the bearer token, so the request body can be empty.

## Settle Direct Trade

```json
{
  "recipientPlayerId": "player-2",
  "initiatorCredits": 120,
  "recipientCredits": 0,
  "initiatorOffers": [
    {
      "assetType": "item",
      "inventoryItemId": "stack-2",
      "itemQuantity": 3
    }
  ],
  "recipientOffers": [
    {
      "assetType": "gear",
      "gearInstanceId": "gear-2"
    }
  ]
}
```

## Current Behavior

- all economy routes require a valid login token
- Listings reserve inventory before sale.
- Cancelling or expiring a listing releases the reservation.
- Purchasing a listing transfers ownership and writes inventory ledger entries.
- Direct trades validate ownership, lock offered assets, transfer them, and write ledger entries.
- Credits are updated in memory, but a dedicated credit ledger is still a future step.
- The browser command-deck prototype now uses these routes through the Cargo screen market terminal.
