import { describe, expect, it } from "vitest";
import { assertIsNotPayment, buildAssertSale } from "./assertSale";

describe("assertSale", () => {
  it("builds a pin with empty auth by default", () => {
    const ok = buildAssertSale({
      saleId: "42",
      assetIds: ["1099511627776"],
      listingPrice: "1.50000000 WAX",
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.action.name).toBe("assertsale");
      expect(ok.action.authorization).toEqual([]);
      expect(ok.executed).toBe(false);
    }

    expect(
      buildAssertSale({
        saleId: "42",
        assetIds: ["1", "2"],
        listingPrice: "1.50000000 WAX",
      }).ok
    ).toBe(false);

    expect(assertIsNotPayment()).toBe(true);
  });
});
