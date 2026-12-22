import { describe, expect, it } from "vitest";
import { buildSales, isBuyableState, salesIsWrongTool } from "./salesReads";

const ORIGIN = "https://wax.api.atomicassets.io";

describe("atomicmarket sales reads", () => {
  it("lists one seller and refuses an unfiltered market scan", () => {
    const listed = buildSales(ORIGIN, { seller: "eosio" });
    expect(listed.ok).toBe(true);
    if (!listed.ok) return;
    expect(listed.request.executed).toBe(false);
    expect(listed.request.url).toBe(
      "https://wax.api.atomicassets.io/atomicmarket/v1/sales?seller=eosio&state=1&symbol=WAX&page=1&limit=20&order=desc"
    );
    expect(listed.request.why).toMatch(/not a purchase/);

    const sold = buildSales(ORIGIN, { collection_name: "pixeljourney", state: "sold", page: 2 });
    expect(sold.ok).toBe(true);
    if (!sold.ok) return;
    expect(sold.request.url).toContain("state=3");
    expect(sold.request.url).toContain("page=2");
    expect(sold.request.why).toMatch(/not a buy button/);

    expect(buildSales(ORIGIN, {}).ok).toBe(false);
    expect(buildSales(ORIGIN, { seller: "eosio", limit: 101 }).ok).toBe(false);
    expect(buildSales(ORIGIN, { seller: "eosio", page: 21 }).ok).toBe(false);
    expect(buildSales(ORIGIN, { asset_id: "9007199254740993" }).ok).toBe(true);
    expect(buildSales(ORIGIN, { asset_id: "12.5" }).ok).toBe(false);
    expect(isBuyableState("listed")).toBe(true);
    expect(isBuyableState("sold")).toBe(false);
    expect(salesIsWrongTool("nft-inventory")).toBe(true);
    expect(salesIsWrongTool("listings")).toBe(false);
  });
});
