import { describe, expect, it } from "vitest";
import {
  buildAnnounceAuctionAction,
  buildAuctionBidAction,
  buildCancelAuctionAction,
  buildersDoNotReplacePreviewRules,
} from "./auctionActions";

describe("auctionActions", () => {
  it("builds announce / bid / cancel and refuses bad names", () => {
    const a = buildAnnounceAuctionAction({
      seller: "alice",
      assetId: "1099511627776",
      startingBid: "1.00000000 WAX",
      durationSec: 86400,
    });
    expect(a.ok).toBe(true);
    if (a.ok) {
      expect(a.actions[0].name).toBe("announceauct");
      expect(a.executed).toBe(false);
    }

    const b = buildAuctionBidAction({
      bidder: "bob",
      auctionId: "42",
      bid: "1.10000000 WAX",
    });
    expect(b.ok).toBe(true);
    if (b.ok) expect(b.actions[0].name).toBe("auctionbid");

    const c = buildCancelAuctionAction({ actor: "alice", auctionId: "42" });
    expect(c.ok).toBe(true);
    if (c.ok) expect(c.actions[0].name).toBe("cancelauct");

    expect(
      buildAnnounceAuctionAction({
        seller: "ALICE",
        assetId: "1",
        startingBid: "1.00000000 WAX",
        durationSec: 1,
      }).ok
    ).toBe(false);

    expect(buildersDoNotReplacePreviewRules()).toBe(true);
  });
});
