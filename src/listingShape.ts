/**
 * Unsigned AtomicMarket listing shapes.
 * previewAnnounceSale rules stay in marketRules.ts.
 * A full live listing also needs an AtomicAssets offer toward the market;
 * this file does not build that offer.
 * Does not broadcast.
 */

import { previewAnnounceSale } from "./marketRules";

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const WAX_QTY = /^(\d+)\.(\d{8}) WAX$/;
const DEC = /^\d+$/;

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

export function isWaxPrice(q: string): boolean {
  return WAX_QTY.test(q);
}

export function buildAnnounceSale(input: {
  seller: string;
  assetIds: readonly string[];
  listingPrice: string;
  settlementSymbol?: string;
  makerMarketplace?: string;
  sellerAlreadyListedThisAsset: boolean;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction } {
  if (!NAME.test(input.seller)) return { ok: false, reason: "seller must be an Antelope name" };
  if (input.assetIds.length !== 1 || !DEC.test(input.assetIds[0]!)) {
    return { ok: false, reason: "asset_ids must contain exactly one decimal asset id" };
  }
  if (!isWaxPrice(input.listingPrice)) {
    return { ok: false, reason: "listing_price must be digits.8digits WAX for this preview" };
  }
  const units = BigInt(input.listingPrice.split(".")[0]!) * 100_000_000n + BigInt(input.listingPrice.split(".")[1]!.slice(0, 8));
  const shape = previewAnnounceSale({
    assetCount: 1,
    priceAmount: Number(units > 0n ? 1 : 0),
    sellerAlreadyListedThisAsset: input.sellerAlreadyListedThisAsset,
  });
  if (!shape.ok) return shape;
  if (units <= 0n) return { ok: false, reason: "The sale price must be greater than zero" };

  return {
    ok: true,
    action: {
      account: "atomicmarket",
      name: "announcesale",
      authorization: [{ actor: input.seller, permission: input.permission ?? "active" }],
      data: {
        seller: input.seller,
        asset_ids: input.assetIds,
        listing_price: input.listingPrice,
        settlement_symbol: input.settlementSymbol ?? "8,WAX",
        maker_marketplace: input.makerMarketplace ?? "",
      },
    },
  };
}

export function buildCancelSale(input: {
  seller: string;
  saleId: string;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction } {
  if (!NAME.test(input.seller)) return { ok: false, reason: "seller must be an Antelope name" };
  if (!DEC.test(input.saleId)) return { ok: false, reason: "sale_id must be a decimal string" };
  return {
    ok: true,
    action: {
      account: "atomicmarket",
      name: "cancelsale",
      authorization: [{ actor: input.seller, permission: input.permission ?? "active" }],
      data: { sale_id: input.saleId },
    },
  };
}

/** Listing is announce + AtomicAssets offer; announce alone is not a live sale. */
export function announceAloneIsNotListed(): true {
  return true;
}
