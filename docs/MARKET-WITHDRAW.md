# atomicmarket::withdraw

> **Trust:** `educational-reference`. `src/marketWithdraw.ts` does not broadcast.

| Direction | Mechanism |
| --- | --- |
| In | `eosio.token::transfer` → `atomicmarket` with memo **`deposit`** (`buildDepositToMarket`) |
| Out | `atomicmarket::withdraw` (`buildMarketWithdraw`) |
| Spend on sale | `purchasesale` (uses internal balance) |

```ts
const built = buildMarketWithdraw({
  owner: "alice",
  tokenToWithdraw: "1.50000000 WAX",
});
```

**Not the same as**

- `cancelsale` / `cancelbuyo` (listing lifecycle)
- Token transfer to another user
- Automatic refund after a failed purchase

Host must read the market balances table before choosing quantity.

## What this page will not claim

- Live balance without a host read.
- Cross-token precision other than the teaching 8-decimal pattern.
- A broadcast from this repository.
