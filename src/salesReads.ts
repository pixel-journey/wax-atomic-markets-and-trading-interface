/**
 * Unsent AtomicMarket sales list queries.
 * Path: GET /atomicmarket/v1/sales on an Atomic API host, not a chain RPC.
 * This file does not open a socket and does not buy.
 *
 * A query with no seller, buyer, collection, or asset id is the whole market.
 * This lab refuses that. page stops at 20. limit stops at 100.
 *
 * State integers match the public AtomicMarket sale states commonly published
 * as waiting 0, listed 1, canceled 2, sold 3, invalid 4. They were not
 * re-checked against a node in this pass.
 */

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;

export const PAGE_MAX = 20;
export const LIMIT_MAX = 100;

export const SALE_STATE = {
  waiting: 0,
  listed: 1,
  canceled: 2,
  sold: 3,
  invalid: 4,
} as const;

export type SaleStateName = keyof typeof SALE_STATE;

export type SalesQuery = {
  seller?: string;
  buyer?: string;
  collection_name?: string;
  /** Decimal string. Do not pass a JS number; large ids lose digits. */
  asset_id?: string;
  state?: SaleStateName;
  symbol?: string;
  page?: number;
  limit?: number;
  order?: "asc" | "desc";
};

export type UnsentSales = {
  method: "GET";
  url: string;
  executed: false;
  family: "atomicmarket";
  why: string;
};

function fail(reason: string): { ok: false; reason: string } {
  return { ok: false, reason };
}

function nameOk(value: string | undefined, label: string): { ok: false; reason: string } | { ok: true } {
  if (value === undefined) return { ok: true };
  if (!NAME.test(value)) return fail(`${label} must be an Antelope name`);
  return { ok: true };
}

/** Inventory is /atomicassets/v1/assets. Sales are listings. */
export function salesIsWrongTool(need: "nft-inventory" | "wax-balance" | "spot-book" | "listings"): boolean {
  return need !== "listings";
}

/** Listed is what a buy button may show. Sold is history. */
export function isBuyableState(state: SaleStateName): boolean {
  return state === "listed";
}

export function buildSales(
  origin: string,
  query: SalesQuery = {}
): { ok: false; reason: string } | { ok: true; request: UnsentSales } {
  let base: URL;
  try {
    base = new URL(origin);
  } catch {
    return fail("origin must be an https URL");
  }
  if (base.protocol !== "https:" || base.username || base.password || base.search || base.hash || base.pathname !== "/") {
    return fail("origin must be https with no path, query, user, or hash");
  }

  const seller = nameOk(query.seller, "seller");
  if (!seller.ok) return seller;
  const buyer = nameOk(query.buyer, "buyer");
  if (!buyer.ok) return buyer;
  const collection = nameOk(query.collection_name, "collection_name");
  if (!collection.ok) return collection;

  if (!query.seller && !query.buyer && !query.collection_name && !query.asset_id) {
    return fail("a sales read needs a seller, buyer, collection_name, or asset_id; otherwise it is the whole market");
  }
  if (query.asset_id !== undefined && !/^\d+$/.test(query.asset_id)) {
    return fail("asset_id must be a decimal string, not a JavaScript number");
  }

  const stateName: SaleStateName = query.state ?? "listed";
  if (!(stateName in SALE_STATE)) return fail("state must be waiting, listed, canceled, sold, or invalid");

  const symbol = query.symbol ?? "WAX";
  if (!/^[A-Z]{1,7}$/.test(symbol)) return fail("symbol must be 1 to 7 uppercase letters");

  const page = query.page ?? 1;
  const limit = query.limit ?? 20;
  if (!Number.isInteger(page) || page < 1 || page > PAGE_MAX) {
    return fail("page must be an integer from 1 to 20");
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > LIMIT_MAX) {
    return fail("limit must be an integer from 1 to 100");
  }
  const order = query.order ?? "desc";
  if (order !== "asc" && order !== "desc") return fail("order must be asc or desc");

  const url = new URL("/atomicmarket/v1/sales", base);
  if (query.seller) url.searchParams.set("seller", query.seller);
  if (query.buyer) url.searchParams.set("buyer", query.buyer);
  if (query.collection_name) url.searchParams.set("collection_name", query.collection_name);
  if (query.asset_id) url.searchParams.set("asset_id", query.asset_id);
  url.searchParams.set("state", String(SALE_STATE[stateName]));
  url.searchParams.set("symbol", symbol);
  url.searchParams.set("page", String(page));
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("order", order);

  const why = isBuyableState(stateName)
    ? "Listed sales only. A row is not a purchase. Buy still needs assertsale, a deposit transfer, and purchasesale, unsigned here."
    : `State ${stateName} is not a buy button. Sold and canceled rows are history.`;

  return {
    ok: true,
    request: {
      method: "GET",
      url: url.toString(),
      executed: false,
      family: "atomicmarket",
      why,
    },
  };
}
