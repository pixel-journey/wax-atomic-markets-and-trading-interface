import { describe, expect, it } from "vitest";
import { previewAnnounceAuction, previewAuctionBid, previewCancelAuction } from "./auctionRules";

const announce = {
  assetCount: 1,
  sellerAlreadyListed: false,
  startingBid: 10,
  duration: 3600,
  minimumDuration: 60,
  maximumDuration: 86400,
};

const bid = {
  exists: true,
  assetCount: 1,
  claimedBySeller: false,
  claimedByBuyer: false,
  bidder: "bob",
  seller: "alice",
  assetsTransferred: true,
  now: 100,
  endTime: 200,
  bidSymbol: "WAX",
  auctionSymbol: "WAX",
  bidAmount: 10,
  currentBid: 10,
  hasBidder: false,
  minimumIncrease: 0.1,
};

describe("auctions", () => {
  it("announces one asset inside the duration window", () => {
    expect(previewAnnounceAuction(announce)).toEqual({ ok: true, action: "announceauct" });
    const bundle = previewAnnounceAuction({ ...announce, assetCount: 2 });
    expect(bundle.ok).toBe(false);
    if (!bundle.ok) expect(bundle.reason).toContain("one auction per asset");
    const short = previewAnnounceAuction({ ...announce, duration: 10 });
    expect(short.ok).toBe(false);
    if (!short.ok) expect(short.reason).toContain("shorter than the minimum");
    const duplicate = previewAnnounceAuction({ ...announce, sellerAlreadyListed: true });
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) expect(duplicate.reason).toContain("cancelauct");
  });

  it("takes a first bid at the floor and a later bid only after the configured raise", () => {
    expect(previewAuctionBid(bid)).toEqual({ ok: true, action: "auctionbid" });
    const underFloor = previewAuctionBid({ ...bid, bidAmount: 9 });
    expect(underFloor.ok).toBe(false);
    if (!underFloor.ok) expect(underFloor.reason).toBe("The bid must be at least as high as the minimum bid");
    const smallRaise = previewAuctionBid({ ...bid, hasBidder: true, currentBid: 100, bidAmount: 109 });
    expect(smallRaise.ok).toBe(false);
    if (!smallRaise.ok) expect(smallRaise.reason).toContain("minimum bid increase");
    expect(previewAuctionBid({ ...bid, hasBidder: true, currentBid: 100, bidAmount: 111 }).ok).toBe(true);
  });

  it("dissolves a legacy bundle bid and refuses a cancel after a real bid", () => {
    expect(previewAuctionBid({ ...bid, assetCount: 2 })).toEqual({ ok: true, action: "dissolve" });
    const claimedBundle = previewAuctionBid({ ...bid, assetCount: 2, claimedByBuyer: true });
    expect(claimedBundle.ok).toBe(false);
    if (!claimedBundle.ok) expect(claimedBundle.reason).toContain("claim actions");
    const cancelAfterBid = previewCancelAuction({
      exists: true, assetCount: 1, assetsTransferred: true, hasBid: true, actorIsSeller: true,
    });
    expect(cancelAfterBid.ok).toBe(false);
    if (!cancelAfterBid.ok) {
      expect(cancelAfterBid.reason).toBe("This auction already has a bid. Auctions with bids can't be cancelled");
    }
    expect(previewCancelAuction({
      exists: true, assetCount: 2, assetsTransferred: true, hasBid: true, actorIsSeller: false,
    })).toEqual({ ok: true, action: "cancelauct" });
  });
});
