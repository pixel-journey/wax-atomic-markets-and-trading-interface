# assertsale (pin, not payment)

> **Trust:** `educational-reference`. `src/assertSale.ts` does not broadcast.

| Action | Role |
| --- | --- |
| `assertsale` | Pin sale id, asset ids, listing price text |
| transfer + memo `deposit` | Fund AtomicMarket balance |
| `purchasesale` | Spend the balance |

```ts
const pin = buildAssertSale({
  saleId: "42",
  assetIds: ["1099511627776"],
  listingPrice: "1.50000000 WAX",
});
// pin.action.authorization is [] unless withBuyerAuth is set
```

Compose with deposit + purchase via `planAssertedBuy` in `assertedBuy.ts`.

## What this page will not claim

- That empty authorization is permanent without a live ABI check.
- Cross-token / Delphi listings (refused in this builder).
- A broadcast from this repository.
