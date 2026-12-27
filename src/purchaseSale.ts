/**
 * Unsigned atomicmarket::purchasesale a wallet can submit.
 * Does not broadcast. Does not read the sale row or the buyer's deposit.
 *
 * The buyer pays from their AtomicMarket token balance, not from this action.
 * Funding that balance is a separate eosio.token::transfer to atomicmarket
 * with memo "deposit". This file does not build that transfer.
 */

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const DEC = /^\d+$/;

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

export function buildPurchaseSale(input: {
  buyer: string;
  saleId: string;
  /** 0 when the sale is already in the settlement token. Re-check Delphi before sign. */
  intendedDelphiMedian: number;
  takerMarketplace?: string;
  /** When known, refuse buying your own sale. */
  seller?: string;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction; executed: false } {
  if (!NAME.test(input.buyer)) return { ok: false, reason: "buyer must be an Antelope name" };
  if (!DEC.test(input.saleId)) return { ok: false, reason: "sale_id must be a decimal string" };
  if (!Number.isInteger(input.intendedDelphiMedian) || input.intendedDelphiMedian < 0) {
    return { ok: false, reason: "intended_delphi_median must be a non-negative integer" };
  }
  const taker = input.takerMarketplace ?? "";
  if (taker !== "" && !NAME.test(taker)) {
    return { ok: false, reason: "taker_marketplace must be empty or an Antelope name" };
  }
  if (input.seller !== undefined && input.seller === input.buyer) {
    return { ok: false, reason: "buyer cannot be the seller of this sale" };
  }

  return {
    ok: true,
    executed: false,
    action: {
      account: "atomicmarket",
      name: "purchasesale",
      authorization: [{ actor: input.buyer, permission: input.permission ?? "active" }],
      data: {
        buyer: input.buyer,
        sale_id: input.saleId,
        intended_delphi_median: input.intendedDelphiMedian,
        taker_marketplace: taker,
      },
    },
  };
}

/** purchasesale does not move eosio.token by itself. */
export function purchaseNeedsDepositBalance(): true {
  return true;
}
