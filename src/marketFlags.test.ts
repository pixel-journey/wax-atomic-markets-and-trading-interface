import { describe, expect, it } from "vitest";
import { isOwnSale, isPositivePrice, isSelfBuy, isSingleAssetSale, memoFits } from "./marketFlags";

describe("market flags", () => {
  it("keeps one asset, a positive price, and refuses self deals", () => {
    expect(isSingleAssetSale(1)).toBe(true);
    expect(isSingleAssetSale(2)).toBe(false);
    expect(isPositivePrice(1)).toBe(true);
    expect(isPositivePrice(0)).toBe(false);
    expect(isSelfBuy("alice", "alice")).toBe(true);
    expect(isSelfBuy("alice", "bob")).toBe(false);
    expect(isOwnSale("alice", "alice")).toBe(true);
    expect(memoFits("a".repeat(256))).toBe(true);
    expect(memoFits("a".repeat(257))).toBe(false);
  });
});
