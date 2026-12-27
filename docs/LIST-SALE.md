# List a sale (announce + createoffer)

> **Trust:** `educational-reference`. `src/listSaleTx.ts` does not broadcast.

| Step | Action | Note |
| --- | --- | --- |
| 1 | `atomicmarket::announcesale` | Exactly **one** asset id (v2). Price > 0. 8-decimal WAX in this preview. |
| 2 | `atomicassets::createoffer` | Sender = seller, recipient = **`atomicmarket`**, one sender asset, empty recipient assets |
| Cancel | `atomicmarket::cancelsale` | Seller; `sale_id` is a **decimal string** — [CANCEL-SALE.md](CANCEL-SALE.md) |
| Buy | deposit + `purchasesale` | [BUY-SALE.md](BUY-SALE.md) |

`listRequiresOffer` is **true**: without the offer step, `purchasesale` fails with the contract string about an inactive sale.

## Host submit

```ts
import { buildListSaleActions } from "../src/listSaleTx";

const built = buildListSaleActions({
  seller: "alice",
  assetId: "1001",
  listingPrice: "12.50000000 WAX",
  sellerAlreadyListedThisAsset: false, // host must know from a prior sales read
});
if (!built.ok) throw new Error(built.reason);

// User confirms both actions in the wallet.
const result = await session.transact({ actions: built.actions });
```

Asset ids stay **strings**. `9007199254740993` is larger than a safe JavaScript integer and must never pass through `Number`.

Cross-symbol settlement needs a real Delphi median — [DELPHI.md](DELPHI.md). This lab does not invent one.

Companion pure offer shape (same market recipient rule): [wax-atomicassets-v2-action-previews](https://github.com/pixel-journey/wax-atomicassets-v2-action-previews) `OFFER-SHAPE.md`.

## What this page will not claim

- Live ownership of the asset id (host must verify before asking the user to sign).
- That every market recipient on every Antelope chain is named `atomicmarket`.
- A broadcast from this repository.
