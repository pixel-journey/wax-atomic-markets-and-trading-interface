import { describe, expect, it } from "vitest";
import {
  MEDIAN_STALE_AFTER_SEC,
  buildDelphiPairs,
  intendedMedian,
  medianIsStale,
  sameSymbolSettlement,
} from "./delphi";

describe("delphi median rules", () => {
  it("allows zero only for same-symbol settlement", () => {
    expect(sameSymbolSettlement({ listingSymbol: "WAX", settlementSymbol: "WAX" })).toBe(true);
    const same = intendedMedian({ listingSymbol: "WAX", settlementSymbol: "WAX" });
    expect(same.ok).toBe(true);
    if (same.ok) expect(same.median).toBe("0");

    const cross = intendedMedian({ listingSymbol: "WAX", settlementSymbol: "USD" });
    expect(cross.ok).toBe(false);

    const withMedian = intendedMedian(
      { listingSymbol: "WAX", settlementSymbol: "USD" },
      "123456"
    );
    expect(withMedian.ok).toBe(true);
    if (withMedian.ok) expect(withMedian.median).toBe("123456");

    expect(medianIsStale(MEDIAN_STALE_AFTER_SEC + 1)).toBe(true);
    expect(medianIsStale(60)).toBe(false);

    const req = buildDelphiPairs("https://wax.greymass.com");
    expect(req.ok).toBe(true);
    if (req.ok) {
      expect(req.request.executed).toBe(false);
      expect(req.request.body).toMatchObject({
        code: "delphioracle",
        table: "pairs",
        limit: 20,
      });
    }
  });
});
