import { describe, expect, it } from "vitest";
import {
  buildCancelSale,
  buildListSaleActions,
  buildMarketListingOffer,
  listRequiresOffer,
} from "./listSaleTx";

describe("list sale bundle", () => {
  it("builds announce then createoffer and refuses zero price", () => {
    const ok = buildListSaleActions({
      seller: "alice",
      assetId: "1001",
      listingPrice: "12.50000000 WAX",
      sellerAlreadyListedThisAsset: false,
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.executed).toBe(false);
      expect(ok.actions).toHaveLength(2);
      expect(ok.actions[0]!.name).toBe("announcesale");
      expect(ok.actions[1]!.name).toBe("createoffer");
      expect(ok.actions[1]!.data.recipient).toBe("atomicmarket");
      expect(ok.actions[1]!.data.sender_asset_ids).toEqual(["1001"]);
    }

    expect(
      buildListSaleActions({
        seller: "alice",
        assetId: "1001",
        listingPrice: "0.00000000 WAX",
        sellerAlreadyListedThisAsset: false,
      }).ok
    ).toBe(false);

    expect(
      buildListSaleActions({
        seller: "alice",
        assetId: "1001",
        listingPrice: "12.50000000 WAX",
        sellerAlreadyListedThisAsset: true,
      }).ok
    ).toBe(false);

    const offer = buildMarketListingOffer({ seller: "alice", assetId: "9007199254740993" });
    expect(offer.ok).toBe(true);
    if (offer.ok) {
      expect(offer.action.data.sender_asset_ids).toEqual(["9007199254740993"]);
    }

    const cancel = buildCancelSale({ seller: "alice", saleId: "42" });
    expect(cancel.ok).toBe(true);
    if (cancel.ok) {
      expect(cancel.action.name).toBe("cancelsale");
      expect(cancel.action.data.sale_id).toBe("42");
    }
    expect(buildCancelSale({ seller: "alice", saleId: "not-a-number" }).ok).toBe(false);
    expect(listRequiresOffer()).toBe(true);
  });
});
