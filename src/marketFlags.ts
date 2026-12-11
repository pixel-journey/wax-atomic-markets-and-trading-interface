/**
 * Extra shape checks on the AtomicMarket v2.0.0 sale rules.
 * Numbers are arguments. No AtomicMarket contract is called.
 */

import { previewAnnounceSale, previewCreateBuyOffer, previewPurchaseSale } from "./marketRules";

export function isSingleAssetSale(assetCount: number): boolean {
  return previewAnnounceSale({
    assetCount,
    priceAmount: 1,
    sellerAlreadyListedThisAsset: false,
  }).ok;
}

export function isPositivePrice(priceAmount: number): boolean {
  return previewAnnounceSale({
    assetCount: 1,
    priceAmount,
    sellerAlreadyListedThisAsset: false,
  }).ok;
}

export function isSelfBuy(buyer: string, recipient: string): boolean {
  const row = previewCreateBuyOffer({
    buyer,
    recipient,
    assetCount: 1,
    priceAmount: 1,
    memo: "",
  });
  return !row.ok && row.reason.includes("can't be the same");
}

export function isOwnSale(buyer: string, seller: string): boolean {
  const row = previewPurchaseSale({
    saleExists: true,
    buyer,
    seller,
    offerOpen: true,
  });
  return !row.ok && row.reason.includes("your own sale");
}

export function memoFits(memo: string): boolean {
  const row = previewCreateBuyOffer({
    buyer: "alice",
    recipient: "bob",
    assetCount: 1,
    priceAmount: 1,
    memo,
  });
  return row.ok;
}
