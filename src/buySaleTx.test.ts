import { describe, expect, it } from "vitest";
import { buildBuySaleActions, depositMemoIsLiteral } from "./buySaleTx";

describe("buy sale bundle", () => {
  it("deposits then purchases, unsent", () => {
    const ok = buildBuySaleActions({
      buyer: "alice",
      saleId: "42",
      depositQuantity: "10.00000000 WAX",
      intendedDelphiMedian: 0,
      seller: "bob",
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.executed).toBe(false);
      expect(ok.actions.map((a) => a.name)).toEqual(["transfer", "purchasesale"]);
      expect(ok.actions[0]?.data.memo).toBe("deposit");
      expect(ok.actions[0]?.data.to).toBe("atomicmarket");
    }
    expect(
      buildBuySaleActions({
        buyer: "alice",
        saleId: "42",
        depositQuantity: "10.00000000 WAX",
        intendedDelphiMedian: 0,
        seller: "alice",
      }).ok
    ).toBe(false);
    expect(depositMemoIsLiteral()).toBe(true);
  });
});
