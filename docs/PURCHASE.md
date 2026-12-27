# Submit purchasesale

> **Trust:** `educational-reference`. `src/purchaseSale.ts` does not broadcast and does not read the sale.

`buildPurchaseSale` returns `atomicmarket::purchasesale`:

| Field | Rule |
| --- | --- |
| `buyer` | Signs the action |
| `sale_id` | Decimal string |
| `intended_delphi_median` | Non-negative integer. **0** when the listing is already in the settlement token. Re-check Delphi before you sign a non-WAX price. |
| `taker_marketplace` | Empty or an account name |
| Seller = buyer | **Refused** when you pass `seller` |
| `executed` | Always **false** |

The action spends the buyer's **AtomicMarket balance**, not their liquid `eosio.token` balance. Fund it first with a transfer to `atomicmarket`, memo `deposit` ([px-memo-action-router](https://github.com/pixel-journey/px-memo-action-router)).

## Host submit

```ts
import { buildPurchaseSale } from "./src/purchaseSale";

const built = buildPurchaseSale({
  buyer: "bob",
  saleId: "42",
  intendedDelphiMedian: 0,
  seller: "alice",
});
if (!built.ok) throw new Error(built.reason);

const result = await session.transact({ actions: [built.action] });
```

Listing is still announce plus an AtomicAssets offer: [docs/LISTING.md](docs/LISTING.md). This action does not create that offer.

## What this page will not claim

- That sale 42 is listed, priced in WAX, or still available.
- That the buyer's market balance covers the price.
- A broadcast from this repository.
