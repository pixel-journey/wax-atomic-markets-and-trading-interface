import { describe, expect, it } from "vitest";
import { previewAnnounceSale, previewCreateBuyOffer, previewPurchaseSale } from "./marketRules";

describe("atomicmarket v2.0.0 shape", () => {
  it("lists one asset and refuses a second, a duplicate, and a zero price", () => {
    expect(previewAnnounceSale({ assetCount: 1, priceAmount: 100, sellerAlreadyListedThisAsset: false })).toEqual({
      ok: true,
      action: "announcesale",
    });
    expect(previewAnnounceSale({ assetCount: 2, priceAmount: 100, sellerAlreadyListedThisAsset: false }).ok).toBe(false);
    const duplicate = previewAnnounceSale({ assetCount: 1, priceAmount: 100, sellerAlreadyListedThisAsset: true });
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) expect(duplicate.reason).toContain("cancelsale");
    const zeroPrice = previewAnnounceSale({ assetCount: 1, priceAmount: 0, sellerAlreadyListedThisAsset: false });
    expect(zeroPrice.ok).toBe(false);
    if (!zeroPrice.ok) expect(zeroPrice.reason).toBe("The sale price must be greater than zero");
  });

  it("builds one buy offer and refuses a self-offer, a bundle, and a long memo", () => {
    expect(previewCreateBuyOffer({
      buyer: "alice", recipient: "bob", assetCount: 1, priceAmount: 5, memo: "x",
    })).toEqual({ ok: true, action: "createbuyo" });
    const selfOffer = previewCreateBuyOffer({
      buyer: "alice", recipient: "alice", assetCount: 1, priceAmount: 5, memo: "",
    });
    expect(selfOffer.ok).toBe(false);
    if (!selfOffer.ok) expect(selfOffer.reason).toBe("buyer and recipient can't be the same account");
    const bundle = previewCreateBuyOffer({
      buyer: "alice", recipient: "bob", assetCount: 2, priceAmount: 5, memo: "",
    });
    expect(bundle.ok).toBe(false);
    if (!bundle.ok) expect(bundle.reason).toContain("one buyoffer per asset");
    const longMemo = previewCreateBuyOffer({
      buyer: "alice", recipient: "bob", assetCount: 1, priceAmount: 5, memo: "x".repeat(257),
    });
    expect(longMemo.ok).toBe(false);
    if (!longMemo.ok) expect(longMemo.reason).toBe("A buyoffer memo can only be 256 characters max");
  });

  it("buys an open sale and refuses a missing row, a self-buy, and a sale with no offer", () => {
    expect(previewPurchaseSale({ saleExists: true, buyer: "bob", seller: "alice", offerOpen: true })).toEqual({
      ok: true,
      action: "purchasesale",
    });
    const missing = previewPurchaseSale({ saleExists: false, buyer: "bob", seller: "alice", offerOpen: true });
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.reason).toBe("No sale with this sale_id exists");
    const selfBuy = previewPurchaseSale({ saleExists: true, buyer: "alice", seller: "alice", offerOpen: true });
    expect(selfBuy.ok).toBe(false);
    if (!selfBuy.ok) expect(selfBuy.reason).toBe("You can't purchase your own sale");
    const inactive = previewPurchaseSale({ saleExists: true, buyer: "bob", seller: "alice", offerOpen: false });
    expect(inactive.ok).toBe(false);
    if (!inactive.ok) expect(inactive.reason).toContain("not active yet");
  });
});
