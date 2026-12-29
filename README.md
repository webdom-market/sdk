# Webdom Agent SDK

Agent skills & TypeScript SDK for the [Webdom Agent API](https://webdom.market/api/docs/agent-api), Webdom transaction builders, and low-level smart contracts helpers.

## Overview

TON DNS is one of the [clearest](https://webdom.market/analytics) on-chain narratives in the TON
ecosystem outside of Telegram-native NFTs, with `.ton` mint volume and secondary-market activity
both well above their multi-year averages. Live figures are on the
[analytics dashboard](https://webdom.market/analytics).

`@webdom/sdk` gives AI agents and developers access to that ecosystem: discover domains, check
ownership and market status, authenticate with TON wallets, and prepare transactions for buying,
selling, bidding, renewing and managing domains — every action a real user can take.

## Short demo

https://github.com/user-attachments/assets/846cbfd2-012b-46e0-97d8-553a401d174b

## Installation

```bash
npm install @webdom/sdk        # the SDK, for `import`
npm install -g @webdom/sdk     # the `webdom` CLI, for the shell
npx skills add webdom-market/sdk
```

## Quick Start

```ts
import { createWebdomSdk } from '@webdom/sdk';

const sdk = createWebdomSdk();

const domains = await sdk.api.catalog.listDomains({
    search: 'gold',
    domain_zone: 'ton',
    limit: 5
});

console.log(domains.items.map((domain) => domain.name));

const labels = await sdk.api.catalog.listAvailableDomainLabels({
    regex: '^[a-z]{4}$',
    limit: 5,
    has_letter: true
});

console.log(labels.labels);
console.log(labels.items[0]?.category, labels.items[0]?.tags);

const details = await sdk.api.domains.get({
    domain_name: 'example.ton'
});

console.log(details.owner);
```

## Surface

`createWebdomSdk()` returns an isolated SDK instance with these namespaces:

- `sdk.api`
- `sdk.raw`
- `sdk.auth`
- `sdk.balances`
- `sdk.tx`
- `sdk.context`

Each SDK instance keeps its own API base URL, token storage, fetch implementation, TON client, and contract addresses.

## Configuration

```ts
import { createWebdomSdk } from '@webdom/sdk';

const sdk = createWebdomSdk({
    apiBaseUrl: 'https://api.webdom.market/api/agent/v1',
    toncenterEndpoint: 'https://ton.access.orbs.network/route/1/mainnet/ton-api-v4',
    tokenStorage: {
        async getToken() {
            return process.env.WEBDOM_AGENT_TOKEN ?? null;
        },
        async setToken(token) {
            process.env.WEBDOM_AGENT_TOKEN = token ?? '';
        }
    },
    contracts: {
        marketplace: 'EQD7-a6WPtb7w5VgoUfHJmMvakNFgitXPk3sEM8Gf_WEBDOM'
    }
});
```

Defaults:

- `apiBaseUrl`: `https://api.webdom.market/api/agent/v1`
- `toncenterEndpoint`: `https://ton.access.orbs.network/route/1/mainnet/ton-api-v4`
- built-in Webdom contract addresses
- per-instance in-memory token storage

## Authentication

The auth client manages the TON Proof flow and token persistence for one SDK instance.

```ts
const token = await sdk.auth.authenticate({
    mnemonic: process.env.WALLET_MNEMONIC!.split(' '),
    walletVersion: 'v4r2'
});

console.log(token.access_token);
```

### Scopes

A token carries the scopes its **challenge** asked for, and that list is frozen when the challenge
is issued: a token minted with `["read"]` can never gain `automation`. Decide the scope set before
asking the user to sign.

```ts
// read-only: no `scopes` parameter is sent
await sdk.auth.authenticate({ mnemonic, walletVersion: 'v4r2' });

// mints a token the seven `/automation/**/prepare` routes will accept
await sdk.auth.authenticate({ mnemonic, walletVersion: 'v4r2', scopes: ['read', 'automation'] });
```

`requested_scopes` on the challenge echoes the **resolved** list, so a scope this deployment does
not grant is visible before the wallet is asked to sign rather than as a `403` on the first prepare:

```ts
const challenge = await sdk.auth.getTonProofPayload({ scopes: ['read', 'automation'] });

if (!challenge.requested_scopes.includes('automation')) {
    throw new Error('this deployment will not grant automation; do not ask the wallet to sign');
}
```

An unknown or currently non-grantable scope is a `400` carrying `error.details.grantable_scopes`.
`scopes` and a pre-fetched `challenge` cannot be combined on `authenticate`; passing both throws.

### Externally produced signatures

If the signature is produced outside the SDK, exchange the external proof directly:

```ts
const challenge = await sdk.auth.getTonProofPayload();

const token = await sdk.auth.exchangeTonProofForToken({
    challenge_id: challenge.challenge_id,
    wallet_address: 'UQ...',
    wallet_public_key: 'deadbeef',
    proof: externalProof
});
```

Token helpers:

```ts
await sdk.auth.setToken('existing-token');
console.log(await sdk.auth.getToken());
await sdk.auth.clearToken();
```

Advanced auth helpers live under `@webdom/sdk/auth`:

```ts
import { signTonProof, buildTonProofTokenExchangeRequest } from '@webdom/sdk/auth';
```

## High-Level vs Raw API

High-level namespaces unwrap `data`, `page_info`, and `meta`:

```ts
const result = await sdk.api.catalog.listDomains({ limit: 10 });
console.log(result.items, result.pageInfo, result.meta);

const availableLabels = await sdk.api.catalog.listAvailableDomainLabels({
    regex: '^gold',
    limit: 10
});
console.log(availableLabels.labels, availableLabels.filterOptions);
console.log(availableLabels.items, availableLabels.pageInfo, availableLabels.meta);

const marketplaceConfig = await sdk.api.marketplace.getConfig();
console.log(marketplaceConfig.deploy_configs);
```

Raw namespaces preserve the original API envelope:

```ts
const envelope = await sdk.raw.catalog.listDomains({ limit: 10 });
console.log(envelope.data.items, envelope.meta.request_id);

const rawAvailableLabels = await sdk.raw.catalog.listAvailableDomainLabels({
    regex: '^[a-z]{4}$',
    limit: 10
});
console.log(rawAvailableLabels.data.items, rawAvailableLabels.data.filter_options, rawAvailableLabels.page_info);

const rawMarketplaceConfig = await sdk.raw.marketplace.getConfig();
console.log(rawMarketplaceConfig.data.deploy_configs);
```

## Transactions

Transaction builders are grouped by domain:

- `sdk.tx.domains`
- `sdk.tx.sales`
- `sdk.tx.auctions`
- `sdk.tx.offers`
- `sdk.tx.swaps`
- `sdk.tx.marketplace`
- `sdk.tx.nft`
- `sdk.tx.automation`

Each builder returns a `PreparedTransaction` with TonConnect-ready `messages`:

```ts
const tx = await sdk.tx.sales.purchaseTonSimple({
    saleAddress: 'EQ...'
});

console.log(tx.messages);
```

A marketplace subscription is paid in WEB3. Its price follows the WEB3 rate, so it is read from the contract
unless you pass `subscriptionPrice` (WEB3 base units, 3 decimals). A payment of any other amount is returned:

```ts
const tx = await sdk.tx.marketplace.buySubscription({
    userAddress: 'UQ...',
    subscriptionLevel: 1,
    subscriptionPeriod: 2592000 // seconds: 2592000 for a month, 31622400 for a year
});
```

Advanced tx helpers are also available via:

```ts
import { createTxClient } from '@webdom/sdk/tx';
```

### Sending Transactions With `@ton/mcp@alpha`

The SDK only prepares transaction data. To actually sign and send that transaction to TON, pass `PreparedTransaction.messages` into the raw CLI command `@ton/mcp@alpha send_raw_transaction`.

Minimal flow:

1. Build the transaction with `webdom` or `sdk.tx.*`
2. Take the `messages` array from the result
3. Pass that array to `npx -y @ton/mcp@alpha send_raw_transaction --messages ...`
4. Poll `get_transaction_status` with the returned `normalizedHash`

Example:

```bash
export MNEMONIC="word1 word2 ..."

TX_JSON=$(webdom build-purchase-tx --sale-address EQ... --price 70000000000000)
MESSAGES=$(echo "$TX_JSON" | jq -c '.messages')

HASH=$(
  npx -y @ton/mcp@alpha send_raw_transaction \
    --messages "$MESSAGES" \
  | jq -r '.normalizedHash'
)

npx -y @ton/mcp@alpha get_transaction_status --normalizedHash "$HASH"
```

`send_raw_transaction` accepts the same message fields that the SDK already returns: `address`, `amount`, `payload`, and optional `stateInit`. The extra SDK fields such as `meta` and `queryId` are not part of the broadcast request.

If `MNEMONIC` or `PRIVATE_KEY` is not set, `@ton/mcp@alpha` uses the local TON config registry at `~/.config/ton/config.json`. In that mode you can also pass `--walletSelector` to choose a specific wallet.

Where to read more:

- `@ton/mcp` README: <https://github.com/ton-org/kit/blob/main/packages/mcp/README.md>
- install TON skills for an agent: `npx skills add ton-org/kit/packages/mcp`

## Automation: Autobidder And Autobuyer

Two on-chain contracts a wallet can operate through this SDK. The Autobidder bids in auctions on
a tracked set of domains; the Autobuyer buys anything matching a signed desired set. Reads live
under `sdk.api.automation.*`, transactions split across two very different paths.

```ts
const config = await sdk.api.automation.bidder.config();   // public: no token, no scope
const status = await sdk.api.automation.bidder.status();   // always 200, `bidder: null` when absent
const tracked = await sdk.api.automation.bidder.domains({ status: 'all', limit: 50 });

console.log(tracked.items, tracked.counts.tracked, tracked.pageInfo.hasMore);
```

`GET /automation/bidder/config` is the one public route in the family; every other read needs the
`read` scope and every prepare needs the `automation` scope. **The `automation` scope cannot be
added to an existing token** — it has to be requested when the token is minted:

```ts
await sdk.auth.authenticate({
    mnemonic: process.env.WALLET_MNEMONIC!.split(' '),
    walletVersion: 'v4r2',
    scopes: ['read', 'automation']
});
```

`sdk.api.automation.bidder.domains()` returns `counts` alongside `items`. `counts.tracked` is the
contract's own domain counter and the number to reconcile a client-side mirror against. `status` filters the page rather than the feed,
so an empty page is not the end of the feed: follow `pageInfo.nextCursor` until `hasMore` is
`false`.

### Two transaction paths, and the line between them

`sdk.tx.automation.*` builds cells locally with `@ton/core`; the `/automation/**/prepare` routes
return a payload the server assembled and signed. The two must not be confused.

**Locally built (`sdk.tx.automation.*`)** — the five unsigned, sender-authenticated ops. The
backend contributes no signature, no nonce and no expiry to any of them:

```ts
const remove = sdk.tx.automation.bidder.removeDomains({ autobidderAddress, domainAddresses, value });
const drain = sdk.tx.automation.bidder.withdraw({ autobidderAddress, value });      // omit `amount` to drain
const claim = sdk.tx.automation.bidder.claimNft({ autobidderAddress, nftAddress, value });
const cash = sdk.tx.automation.buyer.withdraw({ autobuyerAddress, value });
const rescue = await sdk.tx.automation.buyer.withdrawNft({ nftAddress, proxyVerifiers, value });
```

Four of those five are synchronous and fully offline. `buyer.withdrawNft` is **async and does a
liteserver read**: it resolves the NFT's current on-chain owner and throws unless that owner is
one of the caller's proxy verifiers.

Every `value` is an explicit argument rather than an SDK constant, because one of them is a
per-user number only the API can compute: `claimNft` takes `bidder.claim_nft_value` from
`GET /automation/bidder`, **not** the flat `wallet_messages.claim_nft_value` from
`GET /automation/bidder/config`: the flat one is sized for a drained contract tracking zero
domains and under-covers past roughly 58 tracked domains, and an under-attached `ClaimNft` is
accepted on chain, runs out of gas mid-handler and strands the NFT it was meant to rescue.

**Server-prepared (`sdk.api.automation.*.prepare*`)** — both deploys and every co-signed write.
These carry a backend signature over a payload the server assembled, so the SDK **forwards the
prepare's opaque BOC verbatim and never reconstructs, re-encodes or corrects it**.

```ts
import { toPreparedTransaction } from '@webdom/sdk/tx';

const prepared = await sdk.api.automation.bidder.prepareAddDomains({
    domains: [{ domain: 'gold.ton', max_bid_amount: '25000000000' }]
});

const tx = toPreparedTransaction('AutobidderBatchAddDomains', prepared.transaction_request);
console.log(tx.messages, tx.validUntil);
```

### Broadcasting and polling

The Agent API has no broadcast endpoint and no confirm endpoint.
Sign and send the messages with your own wallet tooling, **broadcast exactly once**, then poll
`completion.poll` until `completion.satisfied_when` holds.

"Exactly once" is load-bearing. `binding.nonce` is non-null only on the three co-signed bidder
writes, where the signed cell pins `int_seqno` with strict equality and the contract rejects a
re-broadcast. It is **`null` on both deploys, on the buyer tree update and on the buyer config
update** — those contracts expose no sequence number to bind to, so the top-level `expiry` is the
whole of the payload's replay protection and a second broadcast before that deadline applies the
message twice.

### Idempotency

Every `POST /automation/**/prepare` sends an `Idempotency-Key` by default: a fresh UUID per call,
so an SDK- or CLI-level retry replays the stored response instead of minting a second co-signed
payload. Pass a string to reuse an exact key for the same intent, or opt out entirely:

```ts
await sdk.api.automation.bidder.prepareDeploy({}, { idempotencyKey: 'deploy-2026-07-27' });
await sdk.api.automation.bidder.prepareDeploy({}, { idempotencyKey: false });
```

## CLI

The CLI has two layers:

- workflow commands optimized for humans and AI agents
- low-level `namespace.method` commands for full API coverage

Workflow examples:

```bash
webdom find-domain --query gold --limit 5
webdom find-domain --regex '^gold.*\\.ton$' --limit 5
webdom find-available-labels --regex '^[a-z]{4}$' --limit 5
webdom find-available-labels --regex '^ton' --has-letter true --first-char t
webdom get-domain --domain example.ton
webdom get-wallet-balances --address UQ...
webdom build-purchase-tx --sale-address EQ... --price 1500000000
webdom build-sale-tx --user-address UQ... --domain-address EQ... --domain-name example.ton --currency USDT --price 1000000000 --valid-until 1767225600
webdom build-offer-tx --domain-name example.ton --seller-address UQ... --currency TON --price 1000000000 --valid-until 1767225600
webdom build-auction-tx --user-address UQ... --domain-address EQ... --domain-name example.ton --currency TON --start-time 1766620800 --end-time 1767225600 --min-bid-value 1000000000 --max-bid-value 100000000000 --min-bid-increment 5 --time-increment 300
```

Automation examples (every one of these needs an auth token except `automation.bidder-config`, and
every `build-*` prepare needs one carrying the `automation` scope):

```bash
webdom auth.authenticate --scopes read,automation --pretty
webdom automation.bidder-config --pretty
webdom automation.bidder-status --pretty
webdom automation.bidder-domains --status all --limit 50 --pretty
webdom build-autobid-deploy-tx --initial-balance 5000000000 --pretty
webdom build-autobid-add-domains-tx --domain example.ton --max-bid-amount 25000000000 --pretty
webdom build-autobid-claim-nft-tx --nft-address EQ... --pretty
webdom build-autobid-withdraw-tx --amount 5000000000 --pretty
webdom automation.buyer-match-preview --pattern '^[a-z]{4}$' --pretty
webdom build-autobuy-tree-tx --pattern '^[a-z]{4}$' --max-price 50000000000 --pretty
webdom build-autobuy-withdraw-nft-tx --nft-address EQ... --value 100000000 --pretty
```

The `build-autobid-*` and `build-autobuy-*` commands cover all seven of the API's prepares.
Use `sdk.api.automation.*` for the raw prepare response without the `PreparedTransaction` wrapper.

Low-level examples:

```bash
webdom catalog.list-domains --search gold --limit 5
webdom catalog.list-domains --regex '^gold.*\\.ton$' --limit 5
webdom catalog.list-available-domain-labels --regex '^[a-z]{4}$' --limit 5
webdom domains.get --domain-name example.ton
webdom marketplace.config
webdom auth.get-ton-proof-payload --scopes read,automation
webdom auth.authenticate
webdom auth.token.get
```

By default the CLI persists tokens in `~/.config/webdom/agent-token`. Override it with `--token-file` or `WEBDOM_AGENT_TOKEN_FILE`.

Agent-oriented features:

```bash
webdom commands
webdom schema find-domain
webdom help domains.get
echo '{"domain":"example.ton"}' | webdom get-domain --input -
webdom find-domain --query gold --select items --jsonl
```

Defaults:

- success responses are compact JSON on `stdout`
- errors are structured JSON on `stderr`
- `--pretty` enables formatted JSON
- `--input -` reads JSON params from stdin
- `--select path.to.field` extracts a nested value before printing
- `--jsonl` emits arrays as one JSON object per line

Use `webdom help <command>` for human help, `webdom schema <command>` for machine-readable metadata, or `webdom commands` to inspect the full command catalog. Worked invocations with real captured responses for every command are in [skills/webdom-sdk/references/cli-examples.md](https://github.com/webdom-market/sdk/blob/main/skills/webdom-sdk/references/cli-examples.md).

## Entry Points

The package uses a focused root export plus explicit advanced entrypoints:

- `@webdom/sdk`: `createWebdomSdk`, config helpers, `WebdomApiError`, `toNano`, `fromNano`
- `@webdom/sdk/api`: raw and high-level API factories/types
- `@webdom/sdk/auth`: TON Proof helpers and auth client exports
- `@webdom/sdk/tx`: transaction client exports
- `@webdom/sdk/contracts`: low-level contract helpers
- `@webdom/sdk/types`: generated API schema types
- `@webdom/sdk/cli`: CLI runner and command metadata

## Rate Limits

The Agent API applies rate limits to every endpoint.

- authenticated requests: `5 RPS` with burst `20`, limited both per wallet and per client IP
- unauthenticated requests: `1 RPS` per client IP

When a limit is exceeded, the API returns `429 Too Many Requests` and includes standard retry metadata in headers such as `Retry-After`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, and `X-RateLimit-Scope`.

If you need higher limits, contact `t.me/domainer`.
