import { describe, expect, it } from "vitest";
import {
  announceAloneIsNotListed,
  buildAnnounceSale,
  buildCancelSale,
} from "./listingShape";

describe("listing shapes", () => {
  it("builds announce/cancel and refuses bundles", () => {
    const ok = buildAnnounceSale({
      seller: "alice",
      assetIds: ["1001"],
      listingPrice: "10.00000000 WAX",
      sellerAlreadyListedThisAsset: false,
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(ok.action.name).toBe("announcesale");

    expect(
      buildAnnounceSale({
        seller: "alice",
        assetIds: ["1001", "1002"],
        listingPrice: "10.00000000 WAX",
        sellerAlreadyListedThisAsset: false,
      }).ok
    ).toBe(false);

    expect(
      buildAnnounceSale({
        seller: "alice",
        assetIds: ["1001"],
        listingPrice: "10.0 WAX",
        sellerAlreadyListedThisAsset: false,
      }).ok
    ).toBe(false);

    const cancel = buildCancelSale({ seller: "alice", saleId: "42" });
    expect(cancel.ok).toBe(true);
    expect(announceAloneIsNotListed()).toBe(true);
  });
});
