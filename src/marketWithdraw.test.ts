import { describe, expect, it } from "vitest";
import {
  buildMarketWithdraw,
  withdrawIsInverseOfDeposit,
} from "./marketWithdraw";

describe("marketWithdraw", () => {
  it("builds withdraw and refuses zero quantity", () => {
    const ok = buildMarketWithdraw({
      owner: "alice",
      tokenToWithdraw: "1.50000000 WAX",
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.action.name).toBe("withdraw");
      expect(ok.action.account).toBe("atomicmarket");
      expect(ok.executed).toBe(false);
    }

    expect(
      buildMarketWithdraw({
        owner: "alice",
        tokenToWithdraw: "0.00000000 WAX",
      }).ok
    ).toBe(false);

    expect(withdrawIsInverseOfDeposit()).toBe(true);
  });
});
