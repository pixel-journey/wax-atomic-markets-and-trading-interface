/**
 * Educational atomicmarket auction action shapes.
 * Does not broadcast. Does not read auction rows or balances.
 *
 * Pair with `auctionRules.ts` previews before the host packs a session.transact.
 * One asset per auction (v2). Bundle listings are not supported in this lab.
 */

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const DEC = /^\d+$/;
const QUANTITY = /^\d+(\.\d+)?\s+[A-Z]{1,7}$/;

export const ATOMICMARKET = "atomicmarket";

export function buildAnnounceAuctionAction(input: {
  seller: string;
  assetId: string;
  startingBid: string;
  durationSec: number;
  makerMarketplace?: string;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; actions: ChainAction[]; executed: false } {
  if (!NAME.test(input.seller)) return { ok: false, reason: "seller must be an Antelope name" };
  if (!DEC.test(input.assetId)) return { ok: false, reason: "asset_id must be a decimal string" };
  if (!QUANTITY.test(input.startingBid.trim())) {
    return { ok: false, reason: "starting_bid must look like \"1.00000000 WAX\"" };
  }
  if (!Number.isInteger(input.durationSec) || input.durationSec <= 0) {
    return { ok: false, reason: "duration must be a positive integer (seconds)" };
  }
  const maker = input.makerMarketplace ?? "";
  if (maker !== "" && !NAME.test(maker)) {
    return { ok: false, reason: "maker_marketplace must be empty or an Antelope name" };
  }

  return {
    ok: true,
    executed: false,
    actions: [
      {
        account: ATOMICMARKET,
        name: "announceauct",
        authorization: [
          { actor: input.seller, permission: input.permission ?? "active" },
        ],
        data: {
          seller: input.seller,
          asset_ids: [input.assetId],
          starting_bid: input.startingBid.trim(),
          duration: input.durationSec,
          maker_marketplace: maker,
        },
      },
    ],
  };
}

export function buildAuctionBidAction(input: {
  bidder: string;
  auctionId: string;
  bid: string;
  takerMarketplace?: string;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; actions: ChainAction[]; executed: false } {
  if (!NAME.test(input.bidder)) return { ok: false, reason: "bidder must be an Antelope name" };
  if (!DEC.test(input.auctionId)) return { ok: false, reason: "auction_id must be a decimal string" };
  if (!QUANTITY.test(input.bid.trim())) {
    return { ok: false, reason: "bid must look like \"1.00000000 WAX\"" };
  }
  const taker = input.takerMarketplace ?? "";
  if (taker !== "" && !NAME.test(taker)) {
    return { ok: false, reason: "taker_marketplace must be empty or an Antelope name" };
  }

  return {
    ok: true,
    executed: false,
    actions: [
      {
        account: ATOMICMARKET,
        name: "auctionbid",
        authorization: [
          { actor: input.bidder, permission: input.permission ?? "active" },
        ],
        data: {
          bidder: input.bidder,
          auction_id: input.auctionId,
          bid: input.bid.trim(),
          taker_marketplace: taker,
        },
      },
    ],
  };
}

export function buildCancelAuctionAction(input: {
  actor: string;
  auctionId: string;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; actions: ChainAction[]; executed: false } {
  if (!NAME.test(input.actor)) return { ok: false, reason: "actor must be an Antelope name" };
  if (!DEC.test(input.auctionId)) return { ok: false, reason: "auction_id must be a decimal string" };

  return {
    ok: true,
    executed: false,
    actions: [
      {
        account: ATOMICMARKET,
        name: "cancelauct",
        authorization: [
          { actor: input.actor, permission: input.permission ?? "active" },
        ],
        data: {
          auction_id: input.auctionId,
        },
      },
    ],
  };
}

/** Preview rules decide whether a bid/cancel is legal; builders only shape the body. */
export function buildersDoNotReplacePreviewRules(): true {
  return true;
}
