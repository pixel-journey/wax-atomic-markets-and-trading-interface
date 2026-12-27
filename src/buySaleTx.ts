/**
 * The two actions a buyer usually submits to complete an AtomicMarket sale.
 * Does not broadcast. Does not read sale rows or balances.
 *
 * Order:
 *   1. eosio.token::transfer to atomicmarket, memo "deposit"
 *   2. atomicmarket::purchasesale
 *
 * The deposit quantity must cover the listing price in that token.
 * This lab does not invent a price — the host supplies quantity from the sale row.
 */

import { buildPurchaseSale } from "./purchaseSale";

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const QTY = /^[0-9]+\.[0-9]{8} [A-Z]{1,7}$/;

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

export function buildDepositToMarket(input: {
  buyer: string;
  quantity: string;
  /** Token contract. WAX is eosio.token. */
  tokenContract?: string;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction } {
  const token = input.tokenContract ?? "eosio.token";
  if (!NAME.test(input.buyer) || !NAME.test(token)) {
    return { ok: false, reason: "buyer and tokenContract must be Antelope names" };
  }
  if (!QTY.test(input.quantity) || input.quantity.startsWith("0.00000000")) {
    return { ok: false, reason: "quantity must be a positive 8-decimal symbol string" };
  }
  return {
    ok: true,
    action: {
      account: token,
      name: "transfer",
      authorization: [{ actor: input.buyer, permission: input.permission ?? "active" }],
      data: {
        from: input.buyer,
        to: "atomicmarket",
        quantity: input.quantity,
        memo: "deposit",
      },
    },
  };
}

export function buildBuySaleActions(input: {
  buyer: string;
  saleId: string;
  depositQuantity: string;
  intendedDelphiMedian: number;
  takerMarketplace?: string;
  seller?: string;
  tokenContract?: string;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; actions: ChainAction[]; executed: false } {
  const deposit = buildDepositToMarket({
    buyer: input.buyer,
    quantity: input.depositQuantity,
    tokenContract: input.tokenContract,
    permission: input.permission,
  });
  if (!deposit.ok) return deposit;

  const purchase = buildPurchaseSale({
    buyer: input.buyer,
    saleId: input.saleId,
    intendedDelphiMedian: input.intendedDelphiMedian,
    takerMarketplace: input.takerMarketplace,
    seller: input.seller,
    permission: input.permission,
  });
  if (!purchase.ok) return purchase;

  return { ok: true, actions: [deposit.action, purchase.action], executed: false };
}

/** Memo must be exactly deposit for AtomicMarket to credit the buyer. */
export function depositMemoIsLiteral(): true {
  return true;
}
