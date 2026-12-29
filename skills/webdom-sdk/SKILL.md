---
name: webdom-sdk
description: Use when the user wants to understand TON DNS, explain what .ton or .t.me domains are for, assess whether a domain is valuable, analyze naming quality or marketability, search .ton or .t.me domains, inspect domain details, find deals, buy a domain, bid in an auction, accept an offer, link a wallet to a domain, check domain or user activity, analyze Webdom market data, set up or maintain an auto-bidder or auto-buyer that bids and buys domains automatically, or prepare and send domain-related transactions on TON blockchain. Uses the Webdom CLI and SDK under the hood, including transaction broadcasting via external wallet tools such as @ton/mcp@alpha.
---

# Webdom SDK

Use this skill for Webdom marketplace tasks such as finding domains, buying them, bidding, accepting offers, linking wallets, checking history, or preparing sale and purchase flows.

Prefer the workflow CLI for operational tasks. Prefer the TypeScript SDK surface only when the user wants code, integration help, or SDK changes.

## Domain Context

This skill covers two different needs:

- conceptual TON DNS questions
- operational Webdom marketplace workflows

If the user asks what TON DNS is, why domains matter, how `.ton` differs from `.t.me`, what makes a name valuable, how renewals affect the market, or how Webdom fits into the broader ecosystem, load the relevant reference before answering:

- TON DNS basics and mental model: `references/ton-dns-primer.md`
- broader ecosystem, market structure, and platform roles: `references/ton-dns-ecosystem.md`
- valuation and naming quality heuristics: `references/domain-valuation.md`

## Fast Path

For discovery and one-off operations, start with:

```bash
npx @webdom/sdk commands --layer workflow --pretty
npx @webdom/sdk help <command>
npx @webdom/sdk schema <command> --pretty
```

If the package is already installed globally, `webdom ...` is equivalent of `npx @webdom/sdk`. Prefer these self-describing CLI commands over guessing command names or payload shapes.

## Preferred Workflow

For most user intents, use this sequence:

1. Inspect the asset or market state with workflow commands
2. Build the transaction with `build-*` commands or `sdk.tx.*`
3. If execution is required, send the prepared `messages` through an external wallet tool (e.g. @ton/mcp@alpha)
4. Poll the resulting transaction hash until it is completed or failed

Do not claim that this SDK broadcasts transactions. It intentionally stops at prepared transaction data. Use other tools like @ton/mcp@alpha for signing and broadcasting transactions

## Common Commands

### Read-only discovery

```bash
npx @webdom/sdk find-domain --query gold --zone ton --limit 5
npx @webdom/sdk get-domain --domain example.ton
npx @webdom/sdk resolve-domain --domain example.ton
npx @webdom/sdk reverse-resolve-domain --address UQ...
npx @webdom/sdk find-deal --domain example.ton --limit 10
npx @webdom/sdk get-deal --deal EQ...
npx @webdom/sdk get-best-offer --domain example.ton
npx @webdom/sdk list-domain-transactions --domain example.ton --limit 20
```

### Authenticated reads

```bash
npx @webdom/sdk auth.authenticate
npx @webdom/sdk list-my-offers
npx @webdom/sdk list-user-activity --address UQ... --limit 20
npx @webdom/sdk automation.bidder-status
npx @webdom/sdk automation.buyer-status
```

Token storage defaults to `~/.config/webdom/agent-token`. You can override it with `--token-file` or `WEBDOM_AGENT_TOKEN_FILE`.

A token carries only the scopes its challenge asked for, and that list is frozen at mint time — there
is no elevation endpoint. `auth.authenticate` with no `--scopes` mints today's `read`-only token,
which is enough for every read above. The seven `/automation/**/prepare` routes need `automation`,
so re-run the sign-in for it:

```bash
npx @webdom/sdk auth.authenticate --scopes read,automation
```

## Intent Recipes

Map common user requests to concrete commands instead of inventing new workflows.

### "List my domains" / "Show my domains"

This requires a wallet address. Prefer the owner address unless the user explicitly asks about linked-wallet records.

```bash
npx @webdom/sdk find-domain --owner-address UQ... --limit 100 --pretty
```

If the wallet address is already in the shell environment:

```bash
npx @webdom/sdk find-domain --owner-address "$WEBDOM_WALLET_ADDRESS" --limit 100 --pretty
```

If the user means domains linked through DNS wallet records rather than ownership:

```bash
npx @webdom/sdk find-domain --linked-wallet-address UQ... --limit 100 --pretty
```

If no wallet address is available from the request or environment, ask for it. Do not guess "my domains" from an auth token alone.

### "Show domain details for X"

```bash
npx @webdom/sdk get-domain --domain example.ton --pretty
```

### "Find deals for X" / "Is X for sale?"

```bash
npx @webdom/sdk find-deal --domain example.ton --state active --limit 20 --pretty
```

### "Show the best offer for X"

```bash
npx @webdom/sdk get-best-offer --domain example.ton --pretty
```

### "Show my offers"

This requires Webdom auth.

```bash
npx @webdom/sdk list-my-offers --pretty
```

### "Show activity for this wallet"

```bash
npx @webdom/sdk list-user-activity --address UQ... --limit 20 --pretty
```

### "Show balances for this wallet" / "Do I have enough balance?"

All main balances:

```bash
npx @webdom/sdk get-wallet-balances --address UQ... --pretty
```

Asset-specific checks:

```bash
npx @webdom/sdk get-ton-balance --address UQ... --pretty
npx @webdom/sdk get-usdt-balance --address UQ... --pretty
npx @webdom/sdk get-web3-balance --address UQ... --pretty
```

### "Show marketplace tariffs" / "Show marketplace fees" / "Show commissions" / "Show promotion prices"

Use `marketplace.config` as the source of truth for deploy fees, commissions, and promotion pricing:

```bash
npx @webdom/sdk marketplace.config --pretty
```

What to read from the response:

- deploy fees and deal-specific commissions: `deploy_configs`
- move-up promotion price: `promotion_prices.move_up_price`
- hot and colored promotion prices by period: `promotion_prices.period_prices`

Useful direct selections:

```bash
npx @webdom/sdk marketplace.config --select deploy_configs --pretty
npx @webdom/sdk marketplace.config --select promotion_prices --pretty
```

### "Show transactions for this domain"

```bash
npx @webdom/sdk list-domain-transactions --domain example.ton --limit 20 --pretty
```

### "Reverse resolve this wallet" / "What domain belongs to this address?"

```bash
npx @webdom/sdk reverse-resolve-domain --address UQ... --pretty
```

### "Show global transactions" / "Show recent marketplace sales"

Transactions:

```bash
npx @webdom/sdk list-transactions-history --limit 20 --pretty
```

Sales:

```bash
npx @webdom/sdk list-sales-history --zone ton --limit 20 --pretty
```

Auction bids:

```bash
npx @webdom/sdk list-auction-bids-history --limit 20 --pretty
```

### "Show market overview" / "Show charts" / "Show top sales"

Overview:

```bash
npx @webdom/sdk get-market-overview --zone ton --pretty
```

Charts:

```bash
npx @webdom/sdk get-market-charts --zone ton --pretty
```

Top sales:

```bash
npx @webdom/sdk list-top-sales --zone ton --segment secondary --limit 10 --pretty
```

User rankings:

```bash
npx @webdom/sdk list-user-rankings --rating total_purchases_volume --limit 10 --pretty
```

### "Buy this domain"

For a fixed-price TON sale:

```bash
npx @webdom/sdk find-deal --domain example.ton --state active --limit 20 --pretty
npx @webdom/sdk build-purchase-tx --sale-address EQ... --pretty
```

Then send the resulting `.messages` with `@ton/mcp@alpha send_raw_transaction`.

### "Place a bid on this auction"

For a secondary auction:

```bash
npx @webdom/sdk get-deal --deal EQ... --pretty
npx @webdom/sdk build-auction-bid-tx --auction-address EQ... --bid-value 1000000000 --pretty
```

For a primary DNS auction:

```bash
npx @webdom/sdk get-domain --domain example.ton --pretty
npx @webdom/sdk build-primary-auction-bid-tx --domain-address EQ... --bid-value 1000000000 --pretty
```

### "List this domain for sale" / "Put my domain on sale"

Use the workflow CLI command:

```bash
npx @webdom/sdk build-sale-tx \
  --user-address UQ... \
  --domain-address EQ... \
  --domain-name example.ton \
  --currency USDT \
  --price 1000000000 \
  --valid-until 1767225600 \
  --pretty
```

**Prices are in minor units of the chosen currency, and the scale differs: TON has 9 decimals,
USDT and WEB3 have 6.** So `--price 1000000000` is `1` TON but `1000` USDT. Multiply the human
amount by `10**9` for TON and `10**6` for USDT/WEB3 — getting this wrong misprices by 1000x.
`--valid-until` is a Unix timestamp in **seconds**, not milliseconds.

Variations:

- TON sale: `--currency TON`
- USDT sale: `--currency USDT`
- WEB3 sale: `--currency WEB3`
- Optional auto-renew for the sale: `--auto-renew-cooldown <seconds>` and `--auto-renew-iterations <count>`

### "Make an offer for this domain" / "Place a purchase offer"

Use the workflow CLI command:

```bash
npx @webdom/sdk build-offer-tx \
  --domain-name example.ton \
  --seller-address UQ... \
  --currency TON \
  --price 1000000000 \
  --valid-until 1767225600 \
  --pretty
```

For USDT or WEB3 offers, also pass the buyer wallet:

```bash
npx @webdom/sdk build-offer-tx \
  --domain-name example.ton \
  --seller-address UQ... \
  --user-address UQ... \
  --currency USDT \
  --price 1000000000 \
  --valid-until 1767225600 \
  --pretty
```

Prices are in minor units, same rule as sales: `10**9` for TON, `10**6` for USDT/WEB3.
`commission` is optional; if omitted it is loaded from `marketplace.config`.

### "Change the price of this offer"

TON offer:

```bash
npx @webdom/sdk build-change-offer-price-tx \
  --offer-address EQ... \
  --commission-rate 0.05 \
  --new-price 2000000000 \
  --new-valid-until 1767225600 \
  --pretty
```

USDT or WEB3 offer:

```bash
npx @webdom/sdk build-change-offer-price-tx \
  --offer-address EQ... \
  --user-address UQ... \
  --commission-rate 0.05 \
  --new-price 2000000 \
  --new-valid-until 1767225600 \
  --pretty
```

### "Start an auction for this domain"

Use the workflow CLI command:

```bash
npx @webdom/sdk build-auction-tx \
  --user-address UQ... \
  --domain-address EQ... \
  --domain-name example.ton \
  --currency TON \
  --start-time 1766620800 \
  --end-time 1767225600 \
  --min-bid-value 1000000000 \
  --max-bid-value 100000000000 \
  --min-bid-increment 5 \
  --time-increment 300 \
  --pretty
```

### "Accept this purchase offer"

```bash
npx @webdom/sdk get-best-offer --domain example.ton --pretty
npx @webdom/sdk build-accept-offer-tx \
  --domain-address EQ... \
  --offer-address EQ... \
  --user-address UQ... \
  --pretty
```

### "Link this wallet to the domain" / "Clear the linked wallet"

Link:

```bash
npx @webdom/sdk build-link-wallet-tx --domain-address EQ... --wallet-address UQ... --pretty
```

Clear:

```bash
npx @webdom/sdk build-link-wallet-tx --domain-address EQ... --pretty
```

### "Renew this domain"

```bash
npx @webdom/sdk build-renew-domain-tx --domain-name example.ton --pretty
```

The CLI loads the domain and picks the renewal path automatically:

- direct renew when the domain is not on a deal
- sale renew when the domain is on a Webdom fixed-price sale
- auction renew when the domain is on a Webdom auction

It rejects unsupported states such as primary DNS auctions, swap contracts, or external marketplaces.

### "Cancel this sale"

Simple sale:

```bash
npx @webdom/sdk build-cancel-deal-tx --deal-type sale --deal-address EQ... --pretty
```

Multiple sale:

```bash
npx @webdom/sdk build-cancel-deal-tx --deal-type sale --deal-address EQ... --pretty
```

The CLI detects whether the sale is Webdom or Getgems automatically and reads the number of domains from the deal itself.

### "Cancel this offer"

Offer currency is detected automatically:

```bash
npx @webdom/sdk build-cancel-deal-tx --deal-type offer --deal-address EQ... --pretty
```

### "Cancel this auction" / "Stop this auction"

```bash
npx @webdom/sdk build-cancel-deal-tx --deal-type auction --deal-address EQ... --pretty
```

### "Promote this sale" / "Move this sale up" / "Make this sale hot" / "Make this sale colored"

Move up:

```bash
npx @webdom/sdk build-promote-sale-tx \
  --promotion-type move_up \
  --user-address UQ... \
  --sale-address EQ... \
  --pretty
```

Hot:

```bash
npx @webdom/sdk build-promote-sale-tx \
  --promotion-type hot \
  --user-address UQ... \
  --sale-address EQ... \
  --period 86400 \
  --pretty
```

Colored:

```bash
npx @webdom/sdk build-promote-sale-tx \
  --promotion-type colored \
  --user-address UQ... \
  --sale-address EQ... \
  --period 86400 \
  --pretty
```

Promotion prices are resolved from `marketplace.config`.

### "Buy marketplace subscription"

```bash
npx @webdom/sdk build-buy-subscription-tx \
  --user-address UQ... \
  --subscription-level 1 \
  --subscription-period 2592000 \
  --pretty
```

A subscription is paid in WEB3. The period is in seconds: `2592000` for a month, `31622400` for a
year. The price follows the WEB3 rate and is read from the contract, so build the transaction right
before signing: a payment of any other amount is returned.

### "Set up an auto-bidder for X" / "Bid for me automatically"

The Autobidder is an on-chain contract that bids in auctions on a set of domains you pay it to
track. Read the limits and the cost first — `automation.bidder-config` is the one automation command
that needs no token, and it exists so you can explain the feature before asking for a signature:

```bash
npx @webdom/sdk automation.bidder-config --pretty
```

**How it bids.** A backend engine sweeps every active Autobidder about once a second. For each
tracked domain it resolves the auction currently running on that name and then, in order:

1. **Checks the address.** The contract will only ever pay `auction_address`, the address you
   co-approved for that entry. If the live auction is at a different address — a re-listing, say —
   nothing is bid and the entry reports `inactive_reason: "auction_address_mismatch"`. Chase it with
   `build-autobid-update-domain-tx --auction-address ...`.
2. **Waits for the window.** It bids only inside the last `bid_timing_seconds` before the auction
   ends, never after. The engine also enforces its own minimum lead of ~15 s, so a smaller
   `bid_timing_seconds` does not make a bid fire closer to the end.
3. **Re-reads the chain.** Inside the window it refreshes from block-fresh state rather than the
   indexer mirror, and backs out if the auction self-prolonged.
4. **Computes the amount** as the largest of: what the auction family requires next, your growth
   guard over `current_bid` (`bid ≥ current_bid × (1 + min_bid_increment_bp/10000)`), and the 0.1 TON
   protocol floor. Because it is a `max`, your increment can only raise the bid — when the auction
   asks for more, the auction wins. **If the result exceeds `max_bid_amount` it does not bid at all**
   (it never bids the cap as a fallback) and the entry reports `blocked_reason: "cap_reached"`.
5. **Checks the balance.** The contract must hold `required_balance` for that bid. Short, and the bid
   is skipped with `blocked_reason: "insufficient_balance"` — fund the contract, the cap is fine.

After a win the engine claims the NFT itself; those land in `automation.bidder-actions` as `claim`
rows. You only build a ClaimNft yourself to rescue one it could not.

**Per-domain settings.** Set when you add the domain. Bounds come from `automation.bidder-config`,
which is the authority — they are deployment-configurable.

| Setting | Required | What it does |
|---|---|---|
| `max_bid_amount` | yes | Hard cap. The engine never bids above it; hitting it is `cap_reached`, not an error. At least `limits.min_bid_value`. |
| `bid_timing_seconds` | no | How long before the auction ends to start bidding. Bounded by `limits.min_bid_timing_seconds` / `max_bid_timing_seconds`; defaults to `limits.default_bid_timing_seconds`. The ~15 s engine floor still applies. |
| `min_bid_increment_bp` | no | Growth guard in basis points over `current_bid` — `100` means each bid must be ≥1% above *your own last attempted bid*, not above the auction's standing bid. It is a floor, never a ceiling: the engine bids `max(what the auction requires, this guard, 0.1 TON)`, so setting it low never underbids, and setting it high overbids and burns your cap faster. Bounded by `limits.min_bid_increment_bp` / `max_bid_increment_bp`; never validated against any individual auction's terms. |
| `auction_address` | no | The only address this entry will ever pay. Defaults to the live auction, or to the domain item itself when none is running — which is how you pre-arm a not-yet-started primary auction. |
| `current_bid` | no | The contract's high-water mark of bids it has *attempted*. Defaults to `0` on add. Only `build-autobid-update-domain-tx` rewrites it, which is the repair path after a rejected bid. |

**Changing an entry.** Re-point `auction_address`, raise a cap, or repair `current_bid`:

```bash
npx @webdom/sdk build-autobid-update-domain-tx --domain gold.ton --max-bid-amount 40000000000 --pretty
npx @webdom/sdk build-autobid-update-domain-tx --domain gold.ton --auction-address EQ... --pretty
npx @webdom/sdk build-autobid-update-domain-tx --domain gold.ton --current-bid 0 --pretty
```

Anything you do not pass keeps its confirmed on-chain value, so a partial update is safe. The domain
goes in the path, never the body.

To rewrite the *whole* tracked set at once use `build-autobid-replace-domains-tx` — but note it is
**destructive by omission**: every domain absent from `--domains` stops being tracked. Read the
current set with `automation.bidder-domains --status all` and echo it back in full, or pass
`--domains '[]'` deliberately to clear the contract.

Tracking costs a per-newly-tracked-domain fee, charged on add and replace. `fees.fee_per_domain` from
`automation.bidder-config` is the *list* price; each TON DNS Club NFT the wallet holds takes
`1 / fees.free_club_nft_count` off it, so `fees.free_club_nft_count` of them make tracking free. A
wallet holding none pays the list price; any holding in between pays a real partial price. What THIS
wallet pays is
`fee.fee_per_domain` on `automation.bidder-status`, beside `fee.full_fee_per_domain` and
`fee.club_nft_count` — quote the batch as that per-domain price times the number of *newly* tracked
domains, and work out any percentage from the two amounts rather than from the NFT count, since the
amounts are what the co-signed payload charges. Deploying costs the `deploy_floor` plus whatever
`--initial-balance` you attach as bidding funds.

Everything after this needs auth, and the prepare-backed `build-*` commands need a token minted with the
`automation` scope. That scope cannot be added to an existing token — there is no elevation endpoint,
so a `read`-only token can never be upgraded. Mint a fresh one, which requires the user's wallet key
material and is a full sign-in:

```bash
npx @webdom/sdk auth.authenticate --scopes read,automation
```

If the user has no wallet key material configured, say so instead of retrying: every prepare will
`403` until that token exists.

Check whether a contract already exists. This never 404s; a wallet with no contract gets
`bidder: null`:

```bash
npx @webdom/sdk automation.bidder-status --pretty
```

Deploy one if not:

```bash
npx @webdom/sdk build-autobid-deploy-tx --initial-balance 5000000000 --pretty
```

Then track domains:

```bash
npx @webdom/sdk build-autobid-add-domains-tx --domain example.ton --max-bid-amount 25000000000 --pretty
npx @webdom/sdk build-autobid-add-domains-tx --domains '[{"domain":"gold.ton","max_bid_amount":"25000000000"},{"domain":"rare.ton","max_bid_amount":"9000000000"}]' --pretty
```

Monitor and maintain:

```bash
npx @webdom/sdk automation.bidder-domains --status all --limit 50 --pretty
npx @webdom/sdk automation.bidder-actions --kind bid --limit 20 --pretty
npx @webdom/sdk build-autobid-update-domain-tx --domain example.ton --max-bid-amount 40000000000 --pretty
npx @webdom/sdk build-autobid-claim-nft-tx --nft-address EQ... --pretty
npx @webdom/sdk build-autobid-remove-domains-tx --domain-addresses EQ... --pretty
npx @webdom/sdk build-autobid-withdraw-tx --amount 5000000000 --pretty
```

What to get right:

- These commands stop at prepared transaction data like every other `build-*` command. Broadcast
  with external wallet tooling, **exactly once**, then poll `prepare.completion.poll`.
- On `build-autobid-deploy-tx`, `prepare.binding.nonce` is `null`: there is no on-chain replay
  protection at all and the top-level `prepare.expiry` is the whole of it. A second broadcast
  deploys twice. `build-autobid-add-domains-tx` is the safe one — the contract itself rejects a re-broadcast.
- Never compute the ClaimNft attach value yourself. `build-autobid-claim-nft-tx` reads
  `bidder.claim_nft_value` from `automation.bidder-status`, which is exact for that contract; the
  flat `wallet_messages.claim_nft_value` in `automation.bidder-config` under-covers past roughly 58
  tracked domains, and an under-attached ClaimNft strands the NFT with no visible error.
- `automation.bidder-domains` filters the page, not the feed: an empty page is not the end of the
  feed. Follow `pageInfo.nextCursor` until `hasMore` is `false`.
- `current_bid` is the contract's high-water mark of our own attempted bids and can sit above the
  auction's standing bid, because a bounced or rejected bid still raises it. That is what explains
  "my cap is being consumed and I am not winning".

### "Set up an auto-buyer for X" / "Buy anything matching this pattern"

The Autobuyer is an on-chain contract that buys any domain matching a signed desired set. It is
gated by TON DNS Club NFT ownership: an ineligible wallet still gets `200` from the reads, so check `eligibility` rather than
inferring from an error.

```bash
npx @webdom/sdk automation.buyer-config --pretty
npx @webdom/sdk automation.buyer-status --pretty
```

Size the pattern before paying for a tree build:

```bash
npx @webdom/sdk automation.buyer-match-preview --pattern '^[a-z]{4}$' --pretty
```

Then sign a desired set:

```bash
npx @webdom/sdk build-autobuy-tree-tx --pattern '^[a-z]{4}$' --max-price 50000000000 --pretty
npx @webdom/sdk build-autobuy-tree-tx --regexes '[{"pattern":"^[a-z]{4}$","max_price":"50000000000"}]' --domains '[{"name":"gold.ton","max_price":"120000000000"}]' --pretty
```

Monitor and maintain:

```bash
npx @webdom/sdk automation.buyer-subscriptions --pretty
npx @webdom/sdk automation.buyer-purchases --status all --limit 20 --pretty
npx @webdom/sdk build-autobuy-withdraw-tx --pretty
npx @webdom/sdk build-autobuy-withdraw-nft-tx --nft-address EQ... --value 100000000 --pretty
```

What to get right:

- The preview matches on the regex alone, exactly as a subscription does. Write any length
  constraint into the pattern itself (`^[a-z]{4,8}$`) — that is the only spelling that binds the
  subscription you build from the preview.
- The desired set is a **complete replacement**, not a delta. Read `automation.buyer-subscriptions`
  first and resend everything the user still wants.
- `prepare.binding.nonce` is `null` on the tree update too: broadcast exactly once. Poll
  `automation.buyer-status` and use `confirmed_root in {p.root for p in pending}` — adoption retains
  other recent pending rows, so the strict equality in `prepare.completion.satisfied_when` is too
  narrow. `health: desynced` means re-sign, not keep waiting.

### Automation coverage

The workflow layer covers **all seven** automation prepares:

| Prepare | Command |
|---|---|
| bidder `deploy` | `build-autobid-deploy-tx` |
| bidder `domains/add` | `build-autobid-add-domains-tx` |
| bidder `domains/replace` | `build-autobid-replace-domains-tx` |
| bidder `domains/{domain}/update` | `build-autobid-update-domain-tx` |
| buyer `deploy` | `build-autobuy-deploy-tx` |
| buyer `tree` | `build-autobuy-tree-tx` |
| buyer `config` | `build-autobuy-config-tx` |

Every one stops at prepared transaction data and forwards the backend's BOC verbatim. The
TypeScript surface (`sdk.api.automation.*`) remains available if you need the raw prepare response
without the `PreparedTransaction` wrapper.

Before broadcasting any prepared transaction, check the wallet has enough balance for the required
asset and enough TON for gas: `get-wallet-balances`, `get-ton-balance`, `get-usdt-balance`,
`get-web3-balance`.

For one-domain write flows, prefer workflow CLI commands over raw SDK calls.

Use raw SDK tx builders only when the workflow layer does not cover the case yet, such as:

- multiple-domain sale deployment
- multiple-domain auction deployment
- counterproposal flows and other advanced offer management beyond the workflow layer

## Broadcasting Prepared Transactions

Prepared transactions contain a `messages` array. That array can be passed directly to `@ton/mcp@alpha send_raw_transaction`.

Canonical shell flow:

```bash
TX_JSON=$(npx @webdom/sdk build-purchase-tx --sale-address EQ... --price 70000000000000)
MESSAGES=$(echo "$TX_JSON" | jq -c '.messages')

HASH=$(
  npx -y @ton/mcp@alpha send_raw_transaction \
    --messages "$MESSAGES" \
  | jq -r '.normalizedHash'
)

npx -y @ton/mcp@alpha get_transaction_status --normalizedHash "$HASH"
```

Important details:

- pass only `messages` to `send_raw_transaction`
- do not pass SDK `meta` or `queryId` as broadcast fields
- SDK `amount` values are already in nanotons
- `payload` and `stateInit` are already base64-encoded when present
- if `MNEMONIC` or `PRIVATE_KEY` is not set, `@ton/mcp@alpha` falls back to the local TON config registry
- in registry mode, you can add `--walletSelector`

If the user asks to complete a purchase end-to-end and a wallet is available, the expected flow is:

1. find the active deal
2. build the correct transaction
3. send it with `@ton/mcp@alpha send_raw_transaction`
4. poll `get_transaction_status`

## TypeScript Guidance

Use the SDK directly when the user wants application code:

- `createWebdomSdk()` is the main entry point
- `sdk.api` is the high-level unwrapped API
- `sdk.raw` preserves the original API envelope
- `sdk.auth` handles TON Proof auth and token persistence
- `sdk.tx` builds prepared transactions

For transaction code, start with:

- `src/tx/sales.ts`
- `src/tx/auctions.ts`
- `src/tx/domains.ts`
- `src/tx/offers.ts`
- `src/tx/automation.ts`
- `src/tx/shared.ts`

`src/tx/automation.ts` is the exception to "every builder constructs cells locally": four of its five
builders are synchronous and offline, `buyer.withdrawNft` is async because it resolves the NFT's
owner on chain, and everything backend-signed comes from `sdk.api.automation.*.prepare*` as an
opaque BOC that `toPreparedTransaction` (`src/tx/shared.ts`) forwards verbatim.

## References

`references/cli-examples.md` carries a worked invocation and the real captured response for every
command — read it rather than guessing a response shape.

To discover commands and their arguments at runtime:

- `npx @webdom/sdk commands --layer workflow --pretty`
- `npx @webdom/sdk help <command>`
- `npx @webdom/sdk schema <command> --pretty`
- package docs on npm or GitHub
- if more operational guidance for `@ton/mcp@alpha` is needed, install TON skills with `npx skills add ton-org/kit/packages/mcp`

## Guardrails

- Prefer workflow commands over low-level `namespace.method` commands unless the workflow layer lacks the needed capability
- Prefer `npx @webdom/sdk ...` in examples unless you know `webdom` is installed globally
- Verify whether the target flow is fixed-price sale, secondary auction, primary auction, offer acceptance, or wallet linking before building a transaction
- If the user asks for on-chain execution, make the handoff to an external wallet tool explicit
- If a wallet or token is missing, say what is missing instead of improvising
