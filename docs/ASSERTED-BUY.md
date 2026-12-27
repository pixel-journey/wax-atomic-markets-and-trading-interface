# Asserted buy (listed only)

> **Trust:** `educational-reference`. `src/assertedBuy.ts` does not broadcast.

When the host already has a **listed** sale row (from API or table):

| Order | Action |
| --- | --- |
| 1 | `atomicmarket::assertsale` — pin id, asset, price text |
| 2 | `eosio.token::transfer` memo **`deposit`** |
| 3 | `atomicmarket::purchasesale` |

`planAssertedBuy` refuses non-listed states, multi-asset v1 rows, non-WAX prices, and buyer === seller (via `buyPreview`).

Shorter path without assert: [BUY-SALE.md](BUY-SALE.md) (`buildBuySaleActions`).

```ts
const plan = planAssertedBuy({ sale: row, buyer: "carol" });
if (!plan.ok) throw new Error(plan.reason);
// await session.transact({ actions: plan.actions })
```

`assertsale` is a **pin**, not payment. Confirm whether your ABI requires auth on assert before shipping.

## What this page will not claim

- Live sale availability at push time.
- That empty taker marketplace means zero fees.
- A broadcast from this repository.
