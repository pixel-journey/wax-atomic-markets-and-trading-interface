import { describe, expect, it } from "vitest";
import {
  buildAuctionClaimBuy,
  buildAuctionClaimSell,
  claimsDoNotRecomputeFees,
} from "./auctionClaimActions";

const base = {
  claimant: "alice",
  auctionId: "42",
  exists: true,
  assetsTransferred: true,
  hasBid: true,
  now: 2000,
  endTime: 1000,
  claimedByBuyer: false,
  claimedBySeller: false,
  assetCount: 1,
};

describe("auctionClaimActions", () => {
  it("builds buyer and seller claims when finished", () => {
    const buy = buildAuctionClaimBuy(base);
    expect(buy.ok).toBe(true);
    if (buy.ok) {
      expect(buy.action.name).toBe("auctclaimbuy");
      expect(buy.executed).toBe(false);
    }

    const sell = buildAuctionClaimSell({ ...base, claimant: "seller" });
    expect(sell.ok).toBe(true);
    if (sell.ok) expect(sell.action.name).toBe("auctclaimsel");

    expect(
      buildAuctionClaimBuy({ ...base, now: 500, endTime: 1000 }).ok
    ).toBe(false);

    expect(claimsDoNotRecomputeFees()).toBe(true);
  });
});
