/**
 * The two actions a seller usually submits to open an AtomicMarket listing.
 * Does not broadcast. Does not read asset ownership or sale rows.
 *
 * Order:
 *   1. atomicmarket::announcesale
 *   2. atomicassets::createoffer  (sender asset → recipient atomicmarket)
 *
 * Without the offer, announcesale leaves an inactive sale (v2).
 * Cancel is a separate action — buildCancelSale in listingShape.ts.
 */

import { buildAnnounceSale, buildCancelSale, type ChainAction } from "./listingShape";

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const DEC = /^\d+$/;

export const ATOMICMARKET = "atomicmarket";

export function buildMarketListingOffer(input: {
  seller: string;
  assetId: string;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction } {
  if (!NAME.test(input.seller)) return { ok: false, reason: "seller must be an Antelope name" };
  if (!DEC.test(input.assetId)) return { ok: false, reason: "asset_id must be a decimal string" };
  return {
    ok: true,
    action: {
      account: "atomicassets",
      name: "createoffer",
      authorization: [{ actor: input.seller, permission: input.permission ?? "active" }],
      data: {
        sender: input.seller,
        recipient: ATOMICMARKET,
        sender_asset_ids: [input.assetId],
        recipient_asset_ids: [],
        memo: "",
      },
    },
  };
}

export function buildListSaleActions(input: {
  seller: string;
  assetId: string;
  listingPrice: string;
  settlementSymbol?: string;
  makerMarketplace?: string;
  sellerAlreadyListedThisAsset: boolean;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; actions: ChainAction[]; executed: false } {
  const announce = buildAnnounceSale({
    seller: input.seller,
    assetIds: [input.assetId],
    listingPrice: input.listingPrice,
    settlementSymbol: input.settlementSymbol,
    makerMarketplace: input.makerMarketplace,
    sellerAlreadyListedThisAsset: input.sellerAlreadyListedThisAsset,
    permission: input.permission,
  });
  if (!announce.ok) return announce;

  const offer = buildMarketListingOffer({
    seller: input.seller,
    assetId: input.assetId,
    permission: input.permission,
  });
  if (!offer.ok) return offer;

  return { ok: true, actions: [announce.action, offer.action], executed: false };
}

/** Re-export cancel for a single import surface on the seller side. */
export { buildCancelSale };

/** announcesale without createoffer is not an active sale. */
export function listRequiresOffer(): true {
  return true;
}
