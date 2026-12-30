# Auction actions (unsigned)

> **Trust:** `educational-reference`. `src/auctionActions.ts` does not broadcast.

| Action | Role |
| --- | --- |
| `announceauct` | Seller opens a one-asset auction |
| `auctionbid` | Bidder places a bid (host must still deposit / pay per live rules) |
| `cancelauct` | Cancel when the preview allows it |

**Order of teaching**

1. Run `previewAnnounceAuction` / `previewAuctionBid` / `previewCancelAuction` in `auctionRules.ts`.
2. Only if the preview is `ok`, build the matching unsigned action.
3. Host packs with a fresh TAPOS header and a user session — this lab never pushes.

```ts
const built = buildAuctionBidAction({
  bidder: "bob",
  auctionId: "42",
  bid: "1.10000000 WAX",
});
```

One asset per auction in this lab (AtomicMarket v2). Legacy multi-asset rows need the claim/dissolve path from the rules engine.

## What this page will not claim

- Today's minimum increase or duration bounds on mainnet (read the config table).
- That a bid action alone moves tokens without the market's deposit path.
- A broadcast from this repository.
