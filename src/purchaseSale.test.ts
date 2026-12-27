import { describe, expect, it } from "vitest";
import { buildPurchaseSale, purchaseNeedsDepositBalance } from "./purchaseSale";

describe("purchasesale", () => {
  it("builds the market action and refuses a self-buy", () => {
    const ok = buildPurchaseSale({
      buyer: "bob",
      saleId: "42",
      intendedDelphiMedian: 0,
      seller: "alice",
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.executed).toBe(false);
      expect(ok.action.name).toBe("purchasesale");
      expect(ok.action.data.sale_id).toBe("42");
    }
    expect(
      buildPurchaseSale({ buyer: "alice", saleId: "42", intendedDelphiMedian: 0, seller: "alice" }).ok
    ).toBe(false);
    expect(purchaseNeedsDepositBalance()).toBe(true);
  });
});
