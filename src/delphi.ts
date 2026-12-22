/**
 * When purchasesale may use intended_delphi_median "0".
 * This file does not call delphioracle and does not broadcast.
 *
 * Same listing and settlement symbol (direct WAX for WAX) → median "0".
 * Different symbols → a real median is required. This lab refuses to invent one.
 *
 * delphioracle is a chain table read (family chain), not Hyperion.
 */

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const SYMBOL = /^[A-Z]{1,7}$/;

/** Common teaching cutoff. A median older than this is too old to trust in a UI. */
export const MEDIAN_STALE_AFTER_SEC = 600;

export type SymbolPair = {
  /** e.g. WAX */
  listingSymbol: string;
  /** e.g. WAX or USD */
  settlementSymbol: string;
};

function fail(reason: string): { ok: false; reason: string } {
  return { ok: false, reason };
}

export function sameSymbolSettlement(pair: SymbolPair): boolean {
  return pair.listingSymbol === pair.settlementSymbol;
}

/**
 * Returns the median string to put in purchasesale, or refuses.
 * Zero is only for same-symbol. Cross-symbol is not guessed here.
 */
export function intendedMedian(
  pair: SymbolPair,
  knownMedian?: string
): { ok: false; reason: string } | { ok: true; median: string; why: string } {
  if (!SYMBOL.test(pair.listingSymbol) || !SYMBOL.test(pair.settlementSymbol)) {
    return fail("symbols must be 1 to 7 uppercase letters");
  }
  if (sameSymbolSettlement(pair)) {
    if (knownMedian !== undefined && knownMedian !== "0") {
      return fail("same-symbol settlement uses median 0; do not pass a non-zero median");
    }
    return {
      ok: true,
      median: "0",
      why: "Listing and settlement symbols match. intended_delphi_median is 0.",
    };
  }
  if (knownMedian === undefined || knownMedian === "" || knownMedian === "0") {
    return fail(
      "cross-symbol settlement needs a real delphioracle median; this lab does not invent one"
    );
  }
  if (!/^\d+$/.test(knownMedian)) return fail("median must be a decimal string");
  return {
    ok: true,
    median: knownMedian,
    why: "Cross-symbol settlement uses a median you already read. Not fetched here.",
  };
}

export function medianIsStale(medianAgeSec: number): boolean {
  if (!Number.isInteger(medianAgeSec) || medianAgeSec < 0) return true;
  return medianAgeSec > MEDIAN_STALE_AFTER_SEC;
}

/** Unsent get_table_rows for delphioracle pairs. limit required. */
export function buildDelphiPairs(
  origin: string,
  scope = "delphioracle",
  limit = 20
): { ok: false; reason: string } | { ok: true; request: { method: "POST"; url: string; body: Record<string, unknown>; executed: false } } {
  let base: URL;
  try {
    base = new URL(origin);
  } catch {
    return fail("origin must be an https URL");
  }
  if (base.protocol !== "https:" || base.pathname !== "/") {
    return fail("origin must be https with no path");
  }
  if (!NAME.test(scope)) return fail("scope must be an Antelope name");
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    return fail("limit must be an integer from 1 to 100");
  }
  return {
    ok: true,
    request: {
      method: "POST",
      url: new URL("/v1/chain/get_table_rows", base).toString(),
      body: {
        json: true,
        code: "delphioracle",
        scope,
        table: "pairs",
        limit,
      },
      executed: false,
    },
  };
}
