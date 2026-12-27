import { describe, expect, it } from "vitest";
import { assertIsNotPayment, planAssertedBuy } from "./assertedBuy";
import { SAMPLE_SALES } from "./sales";

describe("assertedBuy", () => {
  it("builds assertsale+deposit+purchasesale for listed single-asset WAX", () => {
    const listed = SAMPLE_SALES.find((s) => s.saleId === "9007199254740993")!;
    const plan = planAssertedBuy({ sale: listed, buyer: "carol" });
    expect(plan.ok).toBe(true);
    if (plan.ok) {
      expect(plan.executed).toBe(false);
      expect(plan.actions.map((a) => a.name)).toEqual([
        "assertsale",
        "transfer",
        "purchasesale",
      ]);
      expect(plan.actions[1].data.memo).toBe("deposit");
      expect(plan.actions[0].authorization).toEqual([]);
    }

    const sold = SAMPLE_SALES.find((s) => s.state === "sold")!;
    expect(planAssertedBuy({ sale: sold, buyer: "carol" }).ok).toBe(false);

    expect(assertIsNotPayment()).toBe(true);
  });
});
