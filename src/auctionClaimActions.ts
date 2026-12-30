/**
 * Educational atomicmarket auction claim wire shapes.
 * Pair with previewClaimAuction in claimRules.ts before packing.
 * Does not broadcast. Does not recompute fees or read auction rows.
 */

import { previewClaimAuction } from "./claimRules";

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const DEC = /^\d+$/;

export function buildAuctionClaimBuy(input: {
  claimant: string;
  auctionId: string;
  /** Host-fed row facts for the preview gate */
  exists: boolean;
  assetsTransferred: boolean;
  hasBid: boolean;
  now: number;
  endTime: number;
  claimedByBuyer: boolean;
  claimedBySeller: boolean;
  assetCount: number;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; action: ChainAction; executed: false; previewEffect: string } {
  if (!NAME.test(input.claimant)) {
    return { ok: false, reason: "claimant must be an Antelope name" };
  }
  if (!DEC.test(input.auctionId)) {
    return { ok: false, reason: "auction_id must be a decimal string" };
  }
  const preview = previewClaimAuction({
    side: "buyer",
    exists: input.exists,
    actorIsClaimant: true,
    assetsTransferred: input.assetsTransferred,
    hasBid: input.hasBid,
    now: input.now,
    endTime: input.endTime,
    claimedByBuyer: input.claimedByBuyer,
    claimedBySeller: input.claimedBySeller,
    assetCount: input.assetCount,
    auctionId: input.auctionId,
  });
  if (!preview.ok) return preview;

  return {
    ok: true,
    executed: false,
    previewEffect: preview.effect,
    action: {
      account: "atomicmarket",
      name: "auctclaimbuy",
      authorization: [
        { actor: input.claimant, permission: input.permission ?? "active" },
      ],
      data: {
        auction_id: input.auctionId,
      },
    },
  };
}

export function buildAuctionClaimSell(input: {
  claimant: string;
  auctionId: string;
  exists: boolean;
  assetsTransferred: boolean;
  hasBid: boolean;
  now: number;
  endTime: number;
  claimedByBuyer: boolean;
  claimedBySeller: boolean;
  assetCount: number;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; action: ChainAction; executed: false; previewEffect: string } {
  if (!NAME.test(input.claimant)) {
    return { ok: false, reason: "claimant must be an Antelope name" };
  }
  if (!DEC.test(input.auctionId)) {
    return { ok: false, reason: "auction_id must be a decimal string" };
  }
  const preview = previewClaimAuction({
    side: "seller",
    exists: input.exists,
    actorIsClaimant: true,
    assetsTransferred: input.assetsTransferred,
    hasBid: input.hasBid,
    now: input.now,
    endTime: input.endTime,
    claimedByBuyer: input.claimedByBuyer,
    claimedBySeller: input.claimedBySeller,
    assetCount: input.assetCount,
    auctionId: input.auctionId,
  });
  if (!preview.ok) return preview;

  return {
    ok: true,
    executed: false,
    previewEffect: preview.effect,
    action: {
      account: "atomicmarket",
      name: "auctclaimsel",
      authorization: [
        { actor: input.claimant, permission: input.permission ?? "active" },
      ],
      data: {
        auction_id: input.auctionId,
      },
    },
  };
}

/** Fees and payouts are chain-side; this lab does not recompute them. */
export function claimsDoNotRecomputeFees(): true {
  return true;
}
