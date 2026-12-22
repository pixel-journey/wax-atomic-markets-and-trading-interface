# Listing a sale (announcesale)

> **Trust:** `educational-reference`. `src/listingShape.ts` does not broadcast.

| Step | Action | Note |
| --- | --- | --- |
| 1 | `atomicmarket::announcesale` | Exactly **one** asset id (v2). Price > 0. |
| 2 | AtomicAssets **offer** toward the market | Required before the sale is active; not built here |
| Cancel | `atomicmarket::cancelsale` | Seller; `sale_id` is a **decimal string** |
| Buy | assert + deposit + `purchasesale` | [README](../README.md) buy triple |

`announceAloneIsNotListed` is true: without the offer step, `purchasesale` fails with the contract string about an inactive sale.

WAX price in this preview is `digits.8digits WAX`. Cross-symbol settlement needs a real Delphi median — [DELPHI.md](DELPHI.md).

## What this page will not claim

- Live marketplace registry checks.
- Bundle listings (v2 refuses them).
- A broadcast.
