/**
 * Educational three-action buy when the host has a full listed sale row.
 * Does not broadcast. Does not fetch the sale.
 */

import { buyPreview, type SaleRow } from "./sales";
import type { ChainAction } from "./buySaleTx";

export function planAssertedBuy(input: {
  sale: SaleRow;
  buyer: string;
  takerMarketplace?: string;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; actions: ChainAction[]; notes: string[]; executed: false } {
  if (input.sale.state !== "listed") {
    return { ok: false, reason: `sale is ${input.sale.state}. Only a listed sale can be bought.` };
  }
  const preview = buyPreview(input.sale, input.buyer, input.takerMarketplace ?? "");
  if (!preview.ok) return preview;

  const permission = input.permission ?? "active";
  const actions: ChainAction[] = preview.actions.map((a) => {
    const needsAuth = a.name !== "assertsale";
    return {
      account: a.account,
      name: a.name,
      authorization: needsAuth
        ? [{ actor: input.buyer, permission }]
        : [],
      data: { ...a.data },
    };
  });

  return {
    ok: true,
    actions,
    notes: preview.notes,
    executed: false,
  };
}

/** assertsale is a pin, not payment. */
export function assertIsNotPayment(): true {
  return true;
}
