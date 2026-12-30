/**
 * Educational atomicmarket::withdraw shape.
 * Pulls tokens out of the buyer's AtomicMarket balance back to their account.
 * Does not broadcast. Does not read balances.
 *
 * Deposit path is buildDepositToMarket in buySaleTx.ts (transfer + memo "deposit").
 * Withdraw is the inverse balance move — not cancelsale / cancelbuyo.
 */

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const QTY = /^[0-9]+\.[0-9]{8} [A-Z]{1,7}$/;

export function buildMarketWithdraw(input: {
  owner: string;
  /** Positive 8-decimal quantity string, e.g. "1.00000000 WAX" */
  tokenToWithdraw: string;
  permission?: string;
}):
  | { ok: false; reason: string }
  | { ok: true; action: ChainAction; executed: false; notes: string[] } {
  if (!NAME.test(input.owner)) {
    return { ok: false, reason: "owner must be an Antelope name" };
  }
  if (!QTY.test(input.tokenToWithdraw) || input.tokenToWithdraw.startsWith("0.00000000")) {
    return {
      ok: false,
      reason: "token_to_withdraw must be a positive 8-decimal symbol string",
    };
  }

  return {
    ok: true,
    executed: false,
    notes: [
      "Withdraws from AtomicMarket internal balance, not from eosio.token directly.",
      "Host must read the market balances table before packing quantity.",
      "This is not cancelsale, cancelbuyo, or a refund of a failed purchase.",
    ],
    action: {
      account: "atomicmarket",
      name: "withdraw",
      authorization: [
        { actor: input.owner, permission: input.permission ?? "active" },
      ],
      data: {
        owner: input.owner,
        token_to_withdraw: input.tokenToWithdraw,
      },
    },
  };
}

/** Deposit memo "deposit" funds the balance; withdraw empties it. */
export function withdrawIsInverseOfDeposit(): true {
  return true;
}
