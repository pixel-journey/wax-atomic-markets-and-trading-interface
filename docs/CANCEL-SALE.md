# Cancel a sale

> **Trust:** `educational-reference`. `src/listingShape.ts` / `src/listSaleTx.ts` do not broadcast.

| Rule | Result |
| --- | --- |
| Actor | Seller (or authority the sale row accepts) |
| `sale_id` | **Decimal string** — never `Number` |
| State | Only meaningful while the sale is still listed; sold/cancelled rows fail on chain |
| Broadcast | Host only, after user confirm |

## Host submit

```ts
import { buildCancelSale } from "../src/listSaleTx";

const built = buildCancelSale({ seller: "alice", saleId: "42" });
if (!built.ok) throw new Error(built.reason);

const result = await session.transact({ actions: [built.action] });
```

Read the sale first (`state=1` listed) — [SALES-READS.md](SALES-READS.md). Cancelling does not refund a buyer deposit; deposit handling is buyer-side.

After cancel, the AtomicAssets offer toward the market may still need cleanup on some flows; confirm against the ABI and market version you ship against.

## What this page will not claim

- That the seller still owns every asset id after a partial or race condition.
- Auto-cancel of v1 multi-asset rows (v2 is single-asset).
- A broadcast from this repository.
