# Auction claim (unsigned)

> **Trust:** `educational-reference`. `src/auctionClaimActions.ts` does not broadcast.

| Side | Action | Preview |
| --- | --- | --- |
| Buyer | `auctclaimbuy` | `previewClaimAuction({ side: "buyer", ... })` |
| Seller | `auctclaimsel` | `previewClaimAuction({ side: "seller", ... })` |

**Gates (from claimRules)**

- Auction must exist and be active (`assetsTransferred`)
- Must be past `endTime`
- Must have at least one bid
- Side must not already have claimed

```ts
const built = buildAuctionClaimBuy({
  claimant: "alice",
  auctionId: "42",
  exists: true,
  assetsTransferred: true,
  hasBid: true,
  now: headTime,
  endTime: row.end_time,
  claimedByBuyer: false,
  claimedBySeller: false,
  assetCount: 1,
});
```

Bundle dissolve paths stay in the preview (`effect: "dissolve"`). Fees and payouts are **not** recomputed here.

## What this page will not claim

- Live auction row freshness without a host read.
- Exact royalty / marketplace fee math.
- A broadcast from this repository.
