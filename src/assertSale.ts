/**
 * Educational atomicmarket::assertsale shape.
 * Pins sale id, asset ids, and listing price text before purchase.
 * Does not broadcast. Does not read sale rows.
 *
 * Public AtomicMarket docs often show assertsale with empty authorization.
 * Hosts must confirm the live ABI before depending on that.
 */

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

const DEC = /^\d+$/;
const WAX_PRICE = /^[0-9]+\.[0-9]{8} WAX$/;

export function buildAssertSale(input: {
  saleId: string;
  assetIds: readonly string[];
  listingPrice: string;
  settlementSymbol?: string;
  /** When true, include buyer auth (some deployments may require it) */
  withBuyerAuth?: { actor: string; permission?: string };
}):
  | { ok: false; reason: string }
  | { ok: true; action: ChainAction; executed: false; notes: string[] } {
  if (!DEC.test(input.saleId)) {
    return { ok: false, reason: "sale_id must be a decimal string" };
  }
  if (input.assetIds.length !== 1 || !DEC.test(input.assetIds[0])) {
    return {
      ok: false,
      reason: "assertsale preview covers exactly one asset id as a decimal string",
    };
  }
  if (!WAX_PRICE.test(input.listingPrice)) {
    return {
      ok: false,
      reason: "This builder only pins direct 8-decimal WAX listing prices",
    };
  }
  const settlement = input.settlementSymbol ?? "8,WAX";

  const authorization: Auth[] = input.withBuyerAuth
    ? [
        {
          actor: input.withBuyerAuth.actor,
          permission: input.withBuyerAuth.permission ?? "active",
        },
      ]
    : [];

  return {
    ok: true,
    executed: false,
    notes: [
      "assertsale is a pin, not payment.",
      "Empty authorization matches common public docs — re-check the live ABI.",
      "Use planAssertedBuy when composing assert + deposit + purchasesale.",
    ],
    action: {
      account: "atomicmarket",
      name: "assertsale",
      authorization,
      data: {
        sale_id: input.saleId,
        asset_ids_to_assert: [...input.assetIds],
        listing_price_to_assert: input.listingPrice,
        settlement_symbol_to_assert: settlement,
      },
    },
  };
}

export function assertIsNotPayment(): true {
  return true;
}
