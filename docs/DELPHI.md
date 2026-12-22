# Delphi median and AtomicMarket purchases

> **Trust:** `educational-reference`. `src/delphi.ts` does not read delphioracle live and does not broadcast.

`purchasesale` takes `intended_delphi_median`. For a **direct WAX listing settled in WAX**, the value is **`"0"`**. That is what `buyPreview` already writes.

For a listing whose settlement symbol differs from the listing symbol, **zero is wrong**. You need a median from **delphioracle** (or the path your market contract documents). This lab will not invent that number.

## Locked rules

| Case | Result |
| --- | --- |
| Listing WAX, settlement WAX | `intendedMedian` → `"0"` |
| Listing WAX, settlement USD, no median passed | Refused |
| Listing WAX, settlement USD, median `"123456"` | Uses that string; not fetched here |
| Median age **601** s | `medianIsStale` true (teaching cutoff **600** s) |
| Unsent pairs table | `POST /v1/chain/get_table_rows` code `delphioracle` table `pairs` limit **20** |

`delphioracle` is a **chain** table. Hyperion is the wrong family. Bound the read like any other `get_table_rows` ([TABLE-ROWS.md](https://github.com/pixel-journey/wax-public-endpoint-failover/blob/main/docs/TABLE-ROWS.md)).

## How this sits next to `buyPreview`

1. `buyPreview` only accepts `digits.8digits WAX` listing prices.
2. It sets `intended_delphi_median` to `"0"` and notes why.
3. A USD fixture in `SAMPLE_SALES` is visible but not buyable — so the Delphi gap stays visible without a fake median.
4. Quantity strings stay exact precision ([px-invariant-kit](https://github.com/pixel-journey/px-invariant-kit)).

## What this page will not claim

- A live median from delphioracle.
- That every market pair uses the `pairs` table shape without checking the contract you call.
- That 600 seconds is a chain consensus rule — it is a UI staleness cutoff in this lab.
