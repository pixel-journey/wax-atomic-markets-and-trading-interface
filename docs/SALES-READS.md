# Reading AtomicMarket sales

> **Trust:** `educational-reference`. `src/salesReads.ts` builds the URL and does not send it. A listed row is not a purchase.

The buy preview in this repo (`assertsale`, `eosio.token::transfer` memo `deposit`, `purchasesale`) is what you build **after** you already have one sale id and a price string. Getting that row is a different host and a different path.

The example origin `https://wax.api.atomicassets.io` serves both `/atomicassets/v1` and `/atomicmarket/v1`. It is not a chain RPC and not a promise that it is up. A custom `https` origin is allowed. It stays on the atomic list. [wax-public-endpoint-failover](https://github.com/pixel-journey/wax-public-endpoint-failover).

## Which read

| You need | Path | Required filter |
| --- | --- | --- |
| Listings you might buy | `GET /atomicmarket/v1/sales` | seller, buyer, `collection_name`, or `asset_id` |
| Copies someone holds | `GET /atomicassets/v1/assets` | Not this file. `salesIsWrongTool("nft-inventory")` is true. |
| A WAX balance | Chain `get_currency_balance` | Wrong tool. The deposit still needs a signed transfer. |
| The spot book | Alcor | Wrong tool. |

Locked, unsent, listed sales for one seller:

```http
GET https://wax.api.atomicassets.io/atomicmarket/v1/sales?seller=eosio&state=1&symbol=WAX&page=1&limit=20&order=desc
```

## States

These integers are the public sale states commonly published for AtomicMarket. This pass did not re-read them from a node.

| Name | Integer | Buy button? |
| --- | --- | --- |
| waiting | 0 | No |
| listed | 1 | The only state `isBuyableState` treats as a candidate |
| canceled | 2 | No. History. |
| sold | 3 | No. History. The `why` string says so. |
| invalid | 4 | No |

Default state is `listed`. Default symbol is `WAX`. Default order is `desc`. Default page is 1, default limit is 20.

## Refusals

| Shape | Why |
| --- | --- |
| No seller, buyer, collection, or asset id | That is every sale on the market. |
| `limit` above **100** or `page` above **20** | This lab's caps. Raise neither to dump a collection. |
| `asset_id` that is not a decimal string | `9007199254740993` stays text. A JavaScript number would round it. |
| A symbol that is not 1–7 uppercase letters | Matches the price string this repo already requires for WAX buys. |

## After the row

1. Keep the price as the string the API returned. Do not reformat it through `Number`.
2. `buyPreview` still refuses sold, cancelled, self-buy, more than one asset id, and a price that is not 8-decimal WAX.
3. The three actions stay unsigned. `purchasesale` is last.
4. Collection fee is not recomputed here. That split lives in [wax-atomic-collection-config-visualizer](https://github.com/pixel-journey/wax-atomic-collection-config-visualizer).

## Security

- No private key in the query string.
- One request in flight. A 429 waits. A 404 switches atomic origin. Do not prefix `/atomicmarket` onto a chain RPC.
- Show the origin. Let the user replace it.
- Do not poll `state=1` for every collection on a timer.

## What to re-read

| Page | Why |
| --- | --- |
| [atomicmarket-contract v2.0.0](https://github.com/atomicassets/atomicmarket-contract/tree/v2.0.0) | One asset per sale, purchase strings |
| [AtomicAssets HTTP API](https://docs.wax.io/build/tutorials/howto_atomicassets) | Same host family, different path |
| This repo's [EDUCATION.md](../EDUCATION.md) | The unsigned buy triple |

## What this page will not claim

- That the host answered today.
- That state integers were verified on chain in this pass.
- A broadcast, a RAM estimate, or a fee split.
