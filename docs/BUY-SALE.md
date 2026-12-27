# Buy a listed sale

> **Trust:** `educational-reference`. `src/buySaleTx.ts` does not broadcast or read sale rows.

A complete buy is usually **two** actions in one transaction:

| Order | Action | Role |
| --- | --- | --- |
| 1 | `eosio.token::transfer` → `atomicmarket`, memo **`deposit`** | Credits the buyer's market balance |
| 2 | `atomicmarket::purchasesale` | Settles the sale from that balance |

`buildBuySaleActions` returns that pair. `executed` is always **false**.

| Field | Rule |
| --- | --- |
| `depositQuantity` | Host supplies from the live sale price (8-decimal symbol string) |
| `sale_id` | Decimal string from the sale row |
| `intended_delphi_median` | `0` when the sale is already in the settlement token; otherwise re-check Delphi |
| Buyer = seller | **Refused** when seller is known |

## Host submit

```ts
import { buildBuySaleActions } from "./src/buySaleTx";

const built = buildBuySaleActions({
  buyer: "alice",
  saleId: sale.id,
  depositQuantity: sale.price, // from AtomicMarket API / table
  intendedDelphiMedian: 0,
  seller: sale.seller,
});
if (!built.ok) throw new Error(built.reason);

const result = await session.transact({ actions: built.actions });
```

If the buyer already holds enough market balance, the host may submit `purchasesale` alone (`buildPurchaseSale`). A wrong deposit memo is not a market credit.

Listing path (seller): [LISTING.md](LISTING.md). Offer half: [wax-atomicassets-v2-action-previews](https://github.com/pixel-journey/wax-atomicassets-v2-action-previews) `OFFER-SHAPE.md`.

## What this page will not claim

- That the deposit quantity matches today's sale price for any id.
- That the buyer holds liquid WAX.
- A broadcast from this repository.
