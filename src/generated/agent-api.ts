/**
 * This file is auto-generated from openapi/agent-api-openapi.yaml.
 * Run `npm run openapi:generate` after updating the OpenAPI spec snapshot.
 */

export interface paths {
    "/analytics/market/charts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get market chart data
         * @description Derived from a precomputed snapshot, not real-time; `snapshot_updated_at` dates it.
         */
        get: operations["getMarketCharts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/analytics/market/overview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get market overview analytics
         * @description Derived from a precomputed snapshot, not real-time; `snapshot_updated_at` dates it.
         */
        get: operations["getMarketOverview"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/analytics/market/top-sales": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get top sales list
         * @description Derived from a precomputed snapshot, not real-time; `snapshot_updated_at` dates it.
         */
        get: operations["listTopSales"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/analytics/prices/jettons": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get jetton price baselines
         * @description Latest jetton price baselines. `source_timestamp` dates the upstream quote the values
         *     came from; `generated_at` dates this response.
         */
        get: operations["getJettonPrices"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/analytics/users/rankings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get user rankings */
        get: operations["listUserRankings"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/tokens/current": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Introspect the current agent API token
         * @description What this bearer token is and how long it lasts. Non-destructive — the `DELETE` on the
         *     same path revokes, so an agent can check what it holds without spending it.
         *
         *     The token string itself is never echoed back. A live token has `revoked_at: null` and
         *     either a future `expires_at` or none at all.
         */
        get: operations["introspectCurrentToken"];
        put?: never;
        post?: never;
        /** Revoke the current agent API token */
        delete: operations["revokeCurrentToken"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/ton-proof/payload": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get TON Proof challenge for agent authentication
         * @description Single-use, short-lived payload to sign via TON Proof and then exchange for a bearer
         *     API token.
         *
         *     **The scope list is fixed here, at challenge time, and can never be widened later.**
         *     There is deliberately no scope-elevation endpoint: a token minted with `["read"]` cannot
         *     be upgraded to `["read","automation"]`, and no request, refresh or re-exchange will do
         *     it. An agent that intends to call the `/automation/**\/prepare` routes must therefore
         *     hold wallet key material and mint a *fresh* token for the wider scope set:
         *
         *         GET /auth/ton-proof/payload?scopes=read,automation
         *         -> sign the returned `payload` with the wallet
         *         -> POST /auth/ton-proof/tokens
         *
         *     This is the single most common integration surprise on this API. Plan the scope set
         *     before asking the user for the signature — `requested_scopes` on the response echoes
         *     what the proof will actually buy, so a scope the deployment does not currently grant is
         *     visible *before* the wallet is asked to sign rather than as a `403` on the first
         *     prepare. An unknown or currently non-grantable scope is a `400`, carrying
         *     `error.details.grantable_scopes`.
         */
        get: operations["getTonProofPayload"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/ton-proof/tokens": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Exchange TON Proof for an agent API token
         * @description Verifies wallet ownership via TON Proof and issues a bearer token bound to that wallet.
         *     The plaintext token is returned only once.
         */
        post: operations["exchangeTonProofForToken"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/automation/bidder": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the caller's Autobidder contract, fee card and funding requirement
         * @description The caller's Autobidder: contract card, the price *this* wallet pays per domain, and the
         *     portfolio funding requirement as last stored by the engine (at most ~30 s behind its sweep).
         *
         *     **Always `200`.** A wallet with no contract gets `bidder: null` and `funding: null`,
         *     never a `404`.
         *
         *     The poll target named by `completion.poll` on all four bidder prepares. The predicates in
         *     `completion.satisfied_when` name fields as a caller reasons about them (`status`,
         *     `int_seqno`); on the wire they live under `data.bidder`.
         *
         *     `funding` is read off the stored row, never recomputed. The engine sweeps `active`
         *     bidders only, so a provisioning, paused or never-swept contract gets `null` — do not
         *     flatten that to zeros, which would read as "fully funded". The engine rewrites the stored
         *     figures when `required_total` changes and otherwise at most every 30 seconds, so
         *     `funding.computed_at` can be up to ~30 s older than the engine's last sweep. After topping
         *     the contract up, check `funding.computed_at` before concluding the shortfall cleared.
         *
         *     Blocked domains are published per entry as `blocked_reason` on
         *     `GET /automation/bidder/domains`; there is no whole-feed count here.
         *
         *     Requires the `read` scope. `rate_limit_cost`: 1.
         */
        get: operations["getAutomationBidderStatus"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/automation/bidder/actions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the Autobidder action ledger
         * @description Newest-first ledger of everything the engine signed on this contract's behalf: bids,
         *     NFT claims and fund withdrawals.
         *
         *     `rejected` is a **non-bouncing** error reply from the auction: the bid never registered
         *     and the funds came back, but it still burned its growth-guard slot and still raised the
         *     contract's per-entry high-water mark. An ordinary bounce sets the same flag and has
         *     the same consequence — the mechanism stays readable as `status == "bounced"`. Repair
         *     either through
         *     `POST /automation/bidder/domains/{domain}/update/prepare`, which rewrites `current_bid`.
         *
         *     `id` is a **string**, like every identifier on this surface. Identify rows by
         *     `id`, not `seqno`: a seqno slot is reusable after an expiry and is not unique.
         *
         *     `?id=` is an exact fetch that ignores every other filter and the cursor. An unknown id is
         *     `404`, never `403`, even when the row exists on another wallet's contract. `?domain=`
         *     accepts a name or an address; an unresolvable name is `404` rather than an empty page.
         *
         *     Unlike the domains feed, every filter here is applied in the query, so a page is never
         *     short of `limit` while `has_more` is `true`. Keyset cursor over `(created_at, id)`.
         *
         *     Requires the `read` scope. A wallet with no contract gets an empty page.
         *     `rate_limit_cost`: 1.
         */
        get: operations["listAutomationBidderActions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/automation/bidder/config": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Autobidder limits, fees and suggested attach values
         * @description Marketplace-wide Autobidder constants: every limit the prepare routes validate against,
         *     the list price per tracked domain, and the attach values for the three unsigned
         *     internals a client builds itself (`BatchRemoveDomains`, `Withdraw`, `ClaimNft`).
         *
         *     The one automation route that needs no token and no scope, so an agent can discover the
         *     feature and its cost before asking for a wallet signature. Every figure here is a list
         *     price or a global limit; the caller's own prices are on `GET /automation/bidder`.
         *
         *     `rate_limit_cost`: 1.
         */
        get: operations["getAutomationBidderConfig"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/automation/bidder/deploy/prepare": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Prepare a backend-signed Autobidder deploy
         * @description Returns a backend-signed `DeployRequest` for the Deployer to instantiate the caller's
         *     Autobidder. Nothing is broadcast: sign `transaction_request` with the wallet and send it
         *     yourself, then poll `completion.poll`.
         *
         *     **`binding.nonce` is `null` here** — the contract does not exist yet, so there is no
         *     seqno to bind to and `expiry` is the *whole* of this payload's replay protection.
         *     Broadcasting the same signed cell twice before that deadline deploys twice.
         *
         *     `initial_balance` (nanoton, optional) rides on top of the deploy floor and lands on the
         *     fresh contract as bidding balance. There is no commission on a deploy and no
         *     initial-domains seed — domains go through the fee-carrying add/replace routes after
         *     activation.
         *
         *     **Re-preparing is idempotent.** Every prepare from a given wallet derives the same
         *     address, so a prepared-but-never-broadcast deploy leaves a `provisioning` row that a
         *     re-prepare signs over again rather than colliding with.
         *
         *     Requires the `automation` scope. No club-NFT gate. `rate_limit_cost`: 3.
         */
        post: operations["prepareAutomationBidderDeploy"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/automation/bidder/domains": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List tracked domains with per-entry actionability
         * @description The Autobidder's tracked set, one page at a time, each entry carrying the engine's own
         *     actionability numbers: `next_bid`, `required_balance` and `blocked_reason`.
         *
         *     **`status` filters the page, not the feed.** Activity is evaluated at request time
         *     against live auction end times, so it cannot be pushed into the query: the page is
         *     sliced first, classified second, filtered third, and `page_info` comes from the
         *     *unfiltered* slice. So `items` may be shorter than `limit` — or empty — while `has_more`
         *     is `true`; keep following `next_cursor` until `has_more` is `false`. Only `status=all`
         *     is complete under paging, since a row can change class between two page fetches.
         *
         *     `counts.tracked` is the contract's own whole-feed counter, and the number to reconcile a
         *     client-side mirror against. It is the only count published: per-page active/inactive
         *     tallies are countable from `items`, and there is no whole-feed active count.
         *
         *     `current_bid` is the contract's high-water mark of **our own attempted** bids and can
         *     legitimately sit **above** the auction's standing bid (`live_auction.last_bid_value`,
         *     `0` when there are no bids) — a bounced or rejected bid still raises it. That gap is what
         *     explains "my cap is being consumed and I am not winning"; repair it with
         *     `POST /automation/bidder/domains/{domain}/update/prepare`.
         *
         *     `blocked_reason: auction_not_biddable` means no bid amount is derivable for this auction
         *     at all — permanent for that auction, so stop tracking the entry rather than raising the
         *     cap. `cap_reached` means the computed bid genuinely exceeded `max_bid_amount`.
         *
         *     `inactive_reason: auction_address_mismatch` means the domain has been re-listed at an
         *     address the contract is not co-approved to pay; chase the auction named in that entry's
         *     `live_auction.auction_address` via the update prepare.
         *
         *     Keyset cursor over `(created_at, id)`, so a row is returned by exactly one page fetch
         *     even while the engine writes to the feed.
         *
         *     Requires the `read` scope. A wallet with no contract gets an empty page, not a `404`.
         *     `rate_limit_cost`: 1.
         */
        get: operations["listAutomationBidderDomains"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/automation/bidder/domains/{domain}/update/prepare": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Prepare a co-signed update of one tracked domain
         * @description Returns a co-signed `UpdateDomain` payload for one already-tracked entry, addressed by
         *     the path. Nothing is broadcast; sign `transaction_request` and send it yourself, then
         *     poll `completion.poll`.
         *
         *     `binding.nonce` is **non-null** — `{"kind": "int_seqno", "value": N}`, matching the
         *     top-level `int_seqno`, so the contract rejects a re-broadcast rather than applying the
         *     entry rewrite twice.
         *
         *     **The signed payload replaces the whole entry, `current_bid` included.** That makes this
         *     the only route that can be:
         *
         *     - the only repair path for the contract's per-entry **high-water mark** after a bounced
         *       or rejected bid. `GET /automation/bidder/actions` reports those as `rejected`, and
         *       `GET /automation/bidder/domains` shows the consequence as a `current_bid` sitting
         *       above `live_auction.last_bid_value`;
         *     - the only way to chase a re-listing that `GET /automation/bidder/domains` flags with
         *       `inactive_reason: "auction_address_mismatch"` — point `auction_address` at the auction
         *       named in that entry's `live_auction.auction_address`.
         *
         *     Every field omitted from the body defaults to the confirmed mirror, so a partial update
         *     is safe. `current_bid == max_bid_amount` is **legal**; only `current_bid >
         *     max_bid_amount` is rejected.
         *
         *     There is no `commission` and no `domains` on this response: an update rewrites an entry
         *     that is already tracked, so nothing is new and nothing is charged. `domain_address` and
         *     `auction_address` come back **resolved** — the path may have carried a name, and
         *     `auction_address` defaults to the mirror's value.
         *
         *     The domain comes from the path. Sending `domain`, `domain_address` or `domain_name` in
         *     the body is a `400` rather than a precedence rule.
         *
         *     Requires the `automation` scope. An untracked domain is `404` `NOT_TRACKED` — use the add
         *     route instead. `rate_limit_cost`: 3.
         */
        post: operations["prepareAutomationBidderUpdateDomain"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/automation/bidder/domains/add/prepare": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Prepare a co-signed batch add of tracked domains
         * @description Returns a co-signed `BatchAddDomains` payload for entries that are all **new** to the
         *     contract. Nothing is broadcast; sign `transaction_request` and send it yourself, then
         *     poll `completion.poll` until `completion.satisfied_when` holds.
         *
         *     `binding.nonce` is **non-null** on this route — `{"kind": "int_seqno", "value": N}`, the
         *     same `N` as the top-level `int_seqno`. The signed cell pins that counter with strict
         *     equality, so a re-broadcast is rejected by the contract rather than applied twice.
         *
         *     **There is no single-domain shorthand**: one domain is `{"domains": [{…}]}`. Entry fields
         *     at the top level of the body are refused.
         *
         *     Read `domains[]` back. Omitted fields are filled in server-side (`auction_address`,
         *     `min_bid_increment_bp`, `bid_timing_seconds`, `current_bid`) and **the resolved values
         *     are what the signature commits to**.
         *
         *     `auction_address` defaults to the live auction if one is running, otherwise to the domain
         *     item itself. An unminted `.ton` or `.t.me` name resolves to its deterministic item
         *     address — that is how a future primary auction is pre-armed, and is a supported use.
         *
         *     `commission` is priced from an NFT holdings snapshot taken at prepare time and is
         *     signature-locked in flight: an NFT sold before broadcasting keeps the price the caller
         *     consented to, and the payload cannot be re-priced.
         *
         *     The already-tracked check runs against the indexer mirror and is **advisory** — the
         *     contract's own duplicate bar is the hard gate, so a `409` `ALREADY_TRACKED` here can be a
         *     one-cycle-stale mirror. Use the replace or update route rather than retrying blind.
         *
         *     Requires the `automation` scope. `rate_limit_cost`: 3.
         */
        post: operations["prepareAutomationBidderAddDomains"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/automation/bidder/domains/replace/prepare": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Prepare a co-signed replacement of the whole tracked set
         * @description Returns a co-signed `ReplaceDomains` payload carrying the **complete desired tracked
         *     set**. Idempotent and self-repairing. Nothing is broadcast; sign `transaction_request`
         *     and send it yourself, then poll `completion.poll`.
         *
         *     `binding.nonce` is **non-null** — `{"kind": "int_seqno", "value": N}`, matching the
         *     top-level `int_seqno`. The counter is pinned with strict equality, so this payload cannot
         *     be replayed against the contract.
         *
         *     **`domains` is required and may be empty. An omitted key is a `400`, not "no change".**
         *     `{"domains": []}` clears the contract; to leave the tracked set alone, do not call this
         *     route. As with add, one domain is `{"domains": [{…}]}` — there is no shorthand.
         *
         *     The fee applies only to `new_domains` — entries tracked by neither the confirmed mirror
         *     nor the live on-chain dict — and, like add, `commission` is priced from a holdings
         *     snapshot at prepare time and signature-locked in flight. Echoed entries are resolved
         *     server-side and `domains[]` in the response is what the signature commits to.
         *
         *     Entries the caller merely echoed back unchanged whose auctions have finished are
         *     **stripped in place** and reported as `stripped_inactive`, a subset of `removed_domains`
         *     — report them as clean-up, not as a choice. `keep_inactive: true` turns that off.
         *     Changing any setting on an entry counts as a deliberate re-arm and is never stripped.
         *
         *     `current_bid == max_bid_amount` is **legal**; only `current_bid > max_bid_amount` is
         *     rejected. The engine legitimately signs a bid exactly at the cap, so read-modify-write
         *     over `GET /automation/bidder/domains` will echo that case and must not "fix" it.
         *
         *     Requires the `automation` scope. `rate_limit_cost`: **5**.
         */
        post: operations["prepareAutomationBidderReplaceDomains"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/automation/buyer": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the caller's Autobuyer contract, health and pending trees
         * @description The caller's Autobuyer: contract card, a derived `health`, the single call that moves the
         *     caller forward, the eligibility block, and every outstanding pending tree.
         *
         *     **Always `200`** — `buyer: null` for a wallet with no contract, eligible or not.
         *
         *     The poll target named by `completion.poll` on all three buyer prepares.
         *
         *     `health` is `ok`, `provisioning` or `desynced`. **`desynced`** means the on-chain root
         *     reconciles to no tree the backend knows: purchases are suspended until the user re-signs.
         *     `next_action` is an HTTP route or `null`.
         *
         *     `pending` is a **list**, not a row — adoption retains other recent entries, so a buyer
         *     routinely holds several. The polling predicate to implement after a tree update is
         *     therefore `confirmed_root in {p.root for p in pending}`, weaker than the strict equality
         *     `POST /automation/buyer/tree/prepare` returns in `completion.satisfied_when`. An empty
         *     list means no tree update is outstanding. The list is ordered by `root`, not by recency:
         *     re-preparing an existing root refreshes its signature without touching
         *     `pending[].created_at`. No `expires_at` is synthesized here either — the `expiry` a
         *     prepare returned is the only value that tracks a signature.
         *
         *     Requires the `read` scope. `rate_limit_cost`: 1.
         */
        get: operations["getAutomationBuyerStatus"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/automation/buyer/config": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Autobuyer limits and the caller's NFT eligibility
         * @description Static Autobuyer limits plus the `eligibility` block that explains why the other buyer
         *     reads may be empty and what would change that.
         *
         *     **Answers `200` for an ineligible caller**, as do `GET /automation/buyer`,
         *     `/subscriptions` and `/purchases`. The routes that *do* refuse are listed verbatim in
         *     `eligibility.gated_endpoints`.
         *
         *     `limits.leaf_cap` is the effective per-desired-set ceiling for *this* caller.
         *     `max_commission_factor_bp` is on the basis-point scale described on
         *     `BuyerContract.commission_factor_bp`.
         *
         *     Requires the `read` scope. `rate_limit_cost`: 1.
         */
        get: operations["getAutomationBuyerConfig"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/automation/buyer/config/prepare": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Prepare a co-signed Autobuyer config update
         * @description Returns a co-signed `UpdateConfig` carrying the commission factor, the rate-limit window
         *     and action budget, and optionally one additional proxy verifier. Nothing is broadcast;
         *     the destination is the Autobuyer itself and the attached value is a small gas constant,
         *     both supplied in `transaction_request`.
         *
         *     **`binding.nonce` is `null` here**, for the same reason as the tree update: the Autobuyer
         *     has no sequence number, so `expiry` is the whole of this payload's replay protection.
         *
         *     Every omitted field defaults to the buyer's **current** value, and the response echoes
         *     all four resolved values, because the underlying signer returns none of them — the echo
         *     is the only statement of what the signed message actually carries.
         *
         *     `commission_factor` in the request and `commission_factor_bp` in the response are the
         *     same number: **basis points, `0..10000`**. Not the float *fraction*
         *     `pricing.commission_factor` carries on deals elsewhere in this API (5 % reads as `0.05`)
         *     — same word, 10 000× apart.
         *
         *     `add_proxy` is a single nested object, `{sale_code_hash, address}`. `sale_code_hash` is
         *     the 64-character hex key exactly as `GET /automation/buyer` publishes it under
         *     `buyer.proxy_verifiers` (a `0x` prefix is accepted and stripped), so a key read from that
         *     response can be written straight back.
         *
         *     **The completion predicate here is the weakest of the seven.** With no sequence number,
         *     value-equality on the config fields is the only observable, and nothing server-side
         *     records that a message is outstanding, so a no-op update satisfies the predicate
         *     **before** the message is even broadcast. Treat "already equal at the first poll" as
         *     **inconclusive** and bound the wait by `expiry`.
         *
         *     **Club-gated** (`403` `PRECONDITION_FAILED`). Requires the `automation` scope. A wallet
         *     with no deployed Autobuyer is `404` `NOT_DEPLOYED`. `rate_limit_cost`: **1**.
         */
        post: operations["prepareAutomationBuyerConfig"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/automation/buyer/deploy/prepare": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Prepare a co-signed Autobuyer deploy with its initial desired set
         * @description Returns a co-signed `DeployRequest` for the auto-buy Deployer together with the initial
         *     Merkle tree over the desired set. Nothing is broadcast; sign `transaction_request` and
         *     send it yourself, then poll `completion.poll` until `status == "active"`.
         *
         *     The wallet sends to the **Deployer**, not to the Autobuyer, which does not exist yet —
         *     which is also why `state_init` is `null`. `funding_amount` is a floor (per-proxy deploys,
         *     storage cushion, deploy gas) plus whatever `initial_balance` was requested; the Deployer
         *     bounces and refunds if it under-shoots.
         *
         *     **`binding.nonce` is `null` here** — there is no counter to pin yet, so
         *     `expiry` is the *whole* of this payload's replay protection and re-broadcasting
         *     before that deadline funds a second deploy.
         *
         *     The desired set is `regexes` and/or `domains`, at least one entry, at most 512 generators
         *     combined. Every `max_price` is a nanoton cap — a digit string or a JSON integer, never a
         *     float and never a boolean. `0` is **not** "unlimited": it is a cap nothing can satisfy
         *     and is rejected. A malformed entry is `400` `INVALID_DESIRED_SET` carrying an RFC 6901
         *     `details.pointer` at the offending entry.
         *
         *     Size the set with `GET /automation/buyer/match-preview` first, and read its
         *     note that a subscription matches on the regex alone, so any length constraint must
         *     be written into the pattern.
         *
         *     `commission_factor` in the **request** is a raw basis-point integer in `0..10000`, echoed
         *     on `GET /automation/buyer` as `commission_factor_bp`. Not the float fraction
         *     `pricing.commission_factor` carries on deals elsewhere in this API — 10 000× apart.
         *
         *     `EXPANSION_PENDING` is **`503` with `Retry-After`, never `202`**: a regex in the set is
         *     still expanding on a **global, unordered** queue, so `Retry-After` is computed from the
         *     live queue depth (`details.queue_depth`). Honour the header rather than a fixed interval.
         *
         *     Re-preparing is idempotent: the subwallet id is pinned and refused as an input, so every
         *     prepare from a wallet derives the same address and lands on the same `provisioning` row.
         *
         *     **Club-gated**: `403` `PRECONDITION_FAILED` when the wallet holds too few TON DNS Club
         *     NFTs and no invest NFT, with the N-of-M in `details`. Requires the `automation` scope.
         *     `rate_limit_cost`: **10**.
         */
        post: operations["prepareAutomationBuyerDeploy"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/automation/buyer/match-preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Preview what a pattern would auto-buy
         * @description Scans the whole namespace and reports how many labels a pattern would match, with a
         *     sample. Use it to size a subscription **before** paying for a tree build.
         *
         *     Matches on the regex alone, exactly as a subscription does. Constrain label length in
         *     the pattern itself (`^[a-z]{4,8}$`).
         *
         *     `match_count` is `null` once the count passes the caller's `limits.leaf_cap` — an
         *     integer or `null`, never a string.
         *
         *     `engine` is auto-detected from the pattern when omitted, exactly as the subscription
         *     path detects it. An invalid pattern, PCRE2-only syntax on the `re2` engine, or a
         *     non-ASCII pattern is a `400` carrying the engine's own reason.
         *
         *     **Club-gated** (or any invest NFT, see `AutomationEligibility`): an ineligible caller
         *     gets `403` `PRECONDITION_FAILED` with `details.club_nft_count`,
         *     `details.required_club_nfts` and `details.invest_nft_count`. Works whether or not an
         *     Autobuyer is deployed.
         *
         *     Requires the `read` scope plus club eligibility. `rate_limit_cost`: **10**.
         */
        get: operations["getAutomationBuyerMatchPreview"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/automation/buyer/purchases": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the Autobuyer purchase ledger
         * @description Newest-first ledger of purchases this Autobuyer signed. `status` defaults to `settled`;
         *     pass `status=all` to see in-flight (`sent`), `failed` and `superseded` rows too, which is
         *     what reconciling what the buyer fired against what landed needs.
         *
         *     **`?query_id=` alone is not filtered by status.** The `settled` default applies to the
         *     feed, not to an exact-identifier lookup: a `query_id` supplied without an explicit
         *     `status` searches every state. Supply `status` explicitly to narrow it.
         *
         *     `price`, `commission` and `sale_address` are an **audit snapshot**, not a live valuation:
         *     the values the signed purchase consented to, recorded at send time and never re-derived.
         *     They stay correct for a row whose sale has since been cancelled, re-priced or re-listed.
         *
         *     Both `id` and `query_id` are **strings**. `query_id` is a 63-bit random value that
         *     routinely exceeds 2^53, which any parser backed by doubles corrupts. It is unique **per
         *     buyer**, not globally.
         *
         *     `tx_hash` is the settlement transaction and is `null` for anything not settled.
         *
         *     Keyset cursor over `(created_at, id)`.
         *
         *     Requires the `read` scope. A wallet with no contract gets an empty page.
         *     `rate_limit_cost`: 1.
         */
        get: operations["listAutomationBuyerPurchases"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/automation/buyer/subscriptions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the confirmed on-chain desired set
         * @description The **confirmed** desired set — the regexes and plain domains the on-chain Merkle tree
         *     actually commits to. Never pending edits: a set prepared but not yet adopted appears in
         *     `pending` on `GET /automation/buyer`, not here.
         *
         *     Unpaginated: a desired set is capped at 512 generators by construction.
         *
         *     `regexes[].expansion_status: failed` is a real and otherwise invisible state — the tree
         *     holds leaves for a pattern that will never match again — and `failure_reason` travels
         *     with it. `leaf_count` is `null` until the pattern has been expanded at least once.
         *
         *     `domains[].domain_name` is `null` for a not-yet-minted target, which has no indexed row.
         *
         *     Requires the `read` scope. A wallet with no contract gets
         *     `{confirmed_root: null, regexes: [], domains: []}`. `rate_limit_cost`: 1.
         */
        get: operations["listAutomationBuyerSubscriptions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/automation/buyer/tree/prepare": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Prepare a co-signed replacement of the Autobuyer desired set
         * @description Returns a co-signed `UpdateTree` for a new desired set. **Dry run and prepare are one
         *     call**: one call means one namespace snapshot, so the `preview` you approve *is* the tree
         *     you sign.
         *
         *     Nothing is broadcast. The destination is the Autobuyer itself (an `UpdateTree` is an
         *     internal message from the owner) and the attached value is a fixed gas constant sized for
         *     the `remove_list` loop — both are supplied in `transaction_request`.
         *
         *     **`binding.nonce` is `null` here** — the Autobuyer exposes no sequence number at all, so
         *     `expiry` is the *whole* of this payload's replay protection: this cell stays
         *     broadcastable until then and would apply the tree update a second time.
         *
         *     The desired set is a **complete replacement**, not a delta, and follows the same rules as
         *     the deploy: at least one entry, at most 512 generators, `max_price` in nanoton as a digit
         *     string or JSON integer, never `0`, and a malformed entry is `400` `INVALID_DESIRED_SET`
         *     with an RFC 6901 `details.pointer`.
         *
         *     `remove_list` names processed-NFT entries this update drops on its way through. Not a
         *     caller choice and not an error — surfaced so an agent can report it.
         *
         *     `completion.satisfied_when` here compares `confirmed_root` to **this** root, the strict
         *     form. The predicate to implement is `confirmed_root in {p.root for p in pending}` against
         *     `GET /automation/buyer`, since adoption retains other recent rows. If that endpoint
         *     reports `health: "desynced"`, the on-chain root reconciles to no known tree — re-sign rather
         *     than keep waiting.
         *
         *     `EXPANSION_PENDING` is **`503` with `Retry-After`, never `202`**; the queue is global and
         *     unordered, so honour the header rather than a fixed interval.
         *
         *     **Club-gated** (`403` `PRECONDITION_FAILED`). Requires the `automation` scope. A wallet
         *     with no deployed Autobuyer is `404` `NOT_DEPLOYED`. `rate_limit_cost`: **10**.
         */
        post: operations["prepareAutomationBuyerTree"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/catalog/deals": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Search deals
         * @description Deal search with cursor pagination. Multi-value filters (`types`, `states`) combine
         *     with OR.
         *
         *     One request looks at no more than about 80,000 deals. A page can therefore have fewer
         *     items than `limit`, or none, and still `has_more: true`: continue with `next_cursor`.
         *     With a price sort a page that deep is a `400` `INVALID_ARGUMENT` instead; narrow the
         *     search down, for example with `states=active`.
         */
        get: operations["listDeals"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/catalog/domains": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Search domains
         * @description Domain discovery with cursor pagination. Results are exactly what the filters and sort
         *     produce: nothing pinned or promoted is injected into any page.
         *
         *     Multi-value filters combine with OR (`states`, `categories`, `marketplaces`, `clubs`)
         *     or with AND (`dns_record_types`, `characters`, and `search` + `regex` together).
         */
        get: operations["listDomains"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/catalog/domains/available-labels": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Search available .ton labels
         * @description Searches a prepared availability snapshot for currently unminted `.ton` labels.
         *     A cursor binds to the exact filter set AND to the snapshot it was issued against, so
         *     reusing one with different filters or after the snapshot is rebuilt returns `400`.
         */
        get: operations["listAvailableDomainLabels"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/catalog/nfts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Search TON DNS Club NFTs
         * @description TON DNS Club NFTs with their current sale status and price, cursor-paginated. The
         *     collection is fixed at 333 items, indices `0`..`332`. `status` values combine with OR.
         */
        get: operations["listNfts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/deals/{deal_address}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get deal details */
        get: operations["getDeal"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/deals/{deal_address}/bids": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get auction bid history
         * @description Bids on one auction, ordered by descending chain position: `lt`, then `tx_hash`.
         */
        get: operations["listDealBids"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/domains/{domain_name}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get domain details */
        get: operations["getDomain"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/domains/{domain_name}/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get domain transaction history
         * @description Ordered by descending chain position: `lt`, then `tx_hash`. Two pagination modes that
         *     must not be mixed: `cursor`, which is what `page_info` describes, and `after_lt`, an
         *     exclusive seek bound on blockchain logical time.
         */
        get: operations["listDomainTransactions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/domains/back-resolve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Back resolve wallet address to domain
         * @description A miss is `200` with `domain_name = null`, never `404`.
         */
        get: operations["backResolveDomain"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/domains/resolve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Resolve domain name to wallet-related data
         * @description `404` means the domain does not exist; `200` with `resolved_wallet_address = null` means
         *     it exists but has no linked wallet or wallet DNS record.
         */
        get: operations["resolveDomain"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/history/auctions/bids": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get global auction bid feed
         * @description Bids across all auctions, ordered by descending chain position: `lt`, then `tx_hash`.
         */
        get: operations["listAuctionBids"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/history/nfts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get global TON DNS Club NFT transaction feed
         * @description Transaction feed across all TON DNS Club NFTs.
         */
        get: operations["listNftTransactionsGlobal"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/history/sales": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get global completed sale feed
         * @description Pre-filtered view over `GET /history/transactions`, hard-scoped to the
         *     `primary_purchase` and `secondary_purchase` action types. A caller-supplied `types` is
         *     silently discarded, not rejected — use `GET /history/transactions` for arbitrary
         *     action-type filtering; every other parameter of that endpoint is honoured. Defaults to
         *     descending chain position (`lt`, then `tx_hash`). `price_ton.*` EXCLUDES rows with no
         *     normalized TON price before sorting — that is filtering, not `nulls_last`.
         */
        get: operations["listSales"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/history/transactions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get global transaction feed
         * @description Global transaction feed. `time.*` orders by chain position (`lt`, `tx_hash`);
         *     `domain.*` by `domain_name` and `price_ton.*` by normalized TON value, both with `lt`
         *     and `tx_hash` as tie-breakers. `price_ton.*` EXCLUDES rows with no normalized TON price
         *     before sorting — that is filtering, not `nulls_last`.
         */
        get: operations["listTransactions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/marketplace/config": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get marketplace deploy configuration
         * @description Deploy fees, commission defaults and per-contract deployment constraints for the webdom
         *     marketplace.
         */
        get: operations["getMarketplaceConfig"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/nfts/{nft_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get TON DNS Club NFT details
         * @description One TON DNS Club NFT, identified by its 0-based index (`0`..`332`) or its item contract
         *     address.
         */
        get: operations["getNft"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/nfts/{nft_id}/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get TON DNS Club NFT transaction history
         * @description Transaction history for one TON DNS Club NFT, identified by its 0-based index
         *     (`0`..`332`) or by its item contract address.
         */
        get: operations["listNftTransactions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/offers/{offer_address}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get offer details */
        get: operations["getOffer"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/offers/best": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get best offer for a domain
         * @description `404` means the domain does not exist; `200` with `offer = null` means it exists but has
         *     no active offers.
         */
        get: operations["getBestOffer"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/offers/my": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get incoming and outgoing offers for current authenticated user
         * @description `incoming` covers offers targeting domains the authenticated user currently controls,
         *     including domain-level multiple offers. Both lists carry only active, unexpired rows.
         */
        get: operations["listMyOffers"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get data-plane freshness and indexer lag
         * @description Reports how stale the data the other endpoints serve is, so a caller can decide whether to
         *     act on a price or wait.
         *
         *     Always returns `200`, including when its own sources are unreachable — a non-`ok` `state`
         *     is a valid answer, not a failed request. Top-level `state` is `ok`, `degraded` or `stale`
         *     and reflects the worst of the indexer, the update queues and the subsystems; individual
         *     sections may also report `unknown`. `cache_age_seconds` gives the age of the cached
         *     snapshot you received. No authentication required.
         */
        get: operations["getStatus"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/users/{address}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get public user profile and stats
         * @description Viewer-dependent fields resolve against the authenticated caller; without a token
         *     `viewer_context.is_owner` and `is_watching` are `false` and `subscription` is `null`.
         *     `subscription` is non-null only when the caller is authenticated as the requested
         *     address.
         *
         *     Never returns `404`: an address with no stored profile returns `200` with a zeroed
         *     placeholder. A syntactically invalid address returns `400`.
         */
        get: operations["getUser"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/users/{address}/activity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get user-related transaction history
         * @description Transactions involving this address, ordered by descending chain position: `lt`, then
         *     `tx_hash`. Never returns `404`: an address with no recorded activity returns `200` with
         *     an empty page. A syntactically invalid address returns `400`.
         */
        get: operations["listUserActivity"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/users/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Search users
         * @description Searches users across public identity fields, ranked deterministically for the given
         *     `search` value. Reuse a cursor only with the same `search`.
         */
        get: operations["searchUsers"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /**
         * @description User-friendly TON address. Wallet addresses are non-bounceable (`UQ...`), contract
         *     addresses bounceable (`EQ...`); both are 48 characters of URL-safe base64.
         * @example EQBE486yq6DUJMt-cvqj-_kk4Ft0NkPW5t8tjWLZkIR_WEB3
         */
        AddressObject: string;
        AgentApiToken: {
            /** @description Returned only at token creation time. */
            access_token: string;
            /** Format: date-time */
            expires_at: string | null;
            /** @description Capabilities granted to this token. Read endpoints require no scope. */
            scopes: ("read" | "automation")[];
            /**
             * Format: uuid
             * @description Stable public identifier of this credential. Unlike `access_token` it is not a
             *     secret, so it is safe to log.
             */
            token_id: string;
            wallet_address: components["schemas"]["AddressObject"];
        };
        AgentApiTokenEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["AgentApiToken"];
        };
        /**
         * @description Lifecycle of an automation contract's indexed mirror row. `provisioning` means a deploy
         *     has been signed but the indexer has not yet adopted it; only `active` contracts are
         *     swept by the engines.
         * @enum {string}
         */
        AutomationContractStatus: "provisioning" | "active" | "paused" | "closed";
        /**
         * @description Whether this wallet may use the club-gated auto-buy routes, and what is missing if not.
         *     Published by `GET /automation/buyer/config`, `GET /automation/buyer`, and inside
         *     `error.details` of every `403` the gate raises.
         *
         *     No bidder route appears in `gated_endpoints`: the Autobidder charges non-holders a
         *     per-domain fee instead of refusing them.
         */
        AutomationEligibility: {
            /**
             * @description An operator grant, never a revocation: an allow-listed wallet is eligible regardless
             *     of `club_nft_count`.
             */
            allowlisted: boolean;
            /** @description TON DNS Club NFTs currently owned by this wallet. */
            club_nft_count: number;
            /** @description The routes this gate applies to, as `METHOD /path` strings. */
            gated_endpoints: string[];
            /**
             * @description "webdom.market invest" NFTs currently owned by this wallet. One is enough: an investor
             *     is eligible regardless of `club_nft_count`.
             */
            invest_nft_count: number;
            /** @description How many are needed. Reported even for an allow-listed caller. */
            required_club_nfts: number;
        };
        AvailableLabelFilterOptions: {
            categories: string[];
            tags: components["schemas"]["AvailableLabelFilterTag"][];
        };
        AvailableLabelFilterTag: {
            label: string;
            /** @enum {string} */
            value: "eth_minted" | "sol_minted" | "top_100_web2" | "top_200_web2" | "top_500_web2" | "top_1k_web2" | "top_2k_web2" | "top_5k_web2" | "top_10k_web2" | "top_50k_web2" | "top_100k_web2" | "top_200k_web2" | "top_500k_web2" | "top_1m_web2";
        };
        AvailableLabelItem: {
            /** @description Dataset category, when the label has one. */
            category: string | null;
            /** @description The label, without the `.ton` suffix. */
            label: string;
            tags: ("eth_minted" | "sol_minted" | "top_100_web2" | "top_200_web2" | "top_500_web2" | "top_1k_web2" | "top_2k_web2" | "top_5k_web2" | "top_10k_web2" | "top_50k_web2" | "top_100k_web2" | "top_200k_web2" | "top_500k_web2" | "top_1m_web2")[];
        };
        AvailableLabelListEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: {
                filter_options: components["schemas"]["AvailableLabelFilterOptions"];
                /** @description Available `.ton` labels with their dataset metadata. */
                items: components["schemas"]["AvailableLabelItem"][];
            };
            page_info: components["schemas"]["PageInfo"];
        };
        BackResolveEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["BackResolveResult"];
        };
        BackResolveResult: {
            /** @description Domain resolved from the address. `null` when no reverse mapping exists. */
            domain_name: string | null;
            /** Format: date-time */
            last_updated_at: string | null;
        };
        BaseEnvelope: {
            meta: components["schemas"]["Meta"];
            /** @enum {boolean} */
            success: true;
        };
        BestOfferEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: {
                domain_name: string;
                /** @description Best active offer. `null` when the domain exists but has none. */
                offer: components["schemas"]["BestOfferSummary"] | null;
            };
        };
        BestOfferSummary: {
            offer_address: components["schemas"]["AddressObject"];
            offer_type: components["schemas"]["OfferType"];
            price: components["schemas"]["Money"];
            /** Format: date-time */
            valid_until: string;
        };
        Bid: {
            auction_address: components["schemas"]["AddressObject"];
            bid_value: components["schemas"]["Money"];
            bidder_address: components["schemas"]["AddressObject"];
            domains_list: string[];
            /** Format: date-time */
            timestamp: string;
            tx_hash: string;
        };
        /** @description One row of the Autobidder action ledger. */
        BidderAction: {
            /** @description Bid amount for `bid` rows. */
            amount: components["schemas"]["Money"] | null;
            /** @description Also recorded at send time; the auction may since have been replaced. */
            auction_address: (string & components["schemas"]["AddressObject"]) | null;
            /** Format: date-time */
            created_at: string;
            /** @description `null` on `withdraw` rows, which key on the contract rather than a domain. */
            domain_address: (string & components["schemas"]["AddressObject"]) | null;
            /**
             * @description Recorded at send time, not resolved now — the domain may since have been renamed
             *     away.
             */
            domain_name: string | null;
            /**
             * @description **A string, not a number.** These identifiers exceed 2^53, and a JSON parser backed by
             *     doubles silently corrupts anything above that. Use this to identify a row — `seqno` is
             *     not unique.
             */
            id: string;
            kind: (string & components["schemas"]["BidderActionKind"]) | null;
            outbid: boolean;
            /**
             * @description A **non-bouncing** error reply from the auction: the bid never registered and the
             *     funds came back, but it still burned its growth-guard slot and still raised the
             *     contract's per-entry high-water mark. Repair that with
             *     `POST /automation/bidder/domains/{domain}/update/prepare`.
             */
            rejected: boolean;
            /**
             * @description The contract nonce slot this action used. **Not unique**, not even within one
             *     contract: a slot is reusable after an expiry. Identify rows by `id`.
             */
            seqno: number;
            status: (string & components["schemas"]["BidderActionStatus"]) | null;
            /** @description Settlement transaction hash, `null` until settled. */
            tx_hash: string | null;
        };
        /**
         * @description `bid` is an auction bid; `claim` claims a won NFT; `withdraw` is a backend-fired fund
         *     withdrawal.
         * @enum {string}
         */
        BidderActionKind: "bid" | "claim" | "withdraw";
        BidderActionListEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: {
                items: components["schemas"]["BidderAction"][];
            };
            /**
             * @description Keyset cursor over `(created_at, id)`. Every filter on this feed is applied in the
             *     query, so unlike the domains feed a page is never short of `limit` while
             *     `has_more` is `true`.
             */
            page_info: components["schemas"]["PageInfo"];
        };
        /**
         * @description `sent` and `accepted` are in flight; `confirmed` landed; `expired` never made it on chain
         *     before its validity window closed; `bounced` was returned by the target contract.
         * @enum {string}
         */
        BidderActionStatus: "sent" | "accepted" | "confirmed" | "expired" | "bounced";
        BidderAddDomainsPrepare: components["schemas"]["PrepareBase"] & {
            autobidder_address: components["schemas"]["AddressObject"];
            /**
             * @description Priced from an NFT holdings snapshot taken at prepare time and
             *     **signature-locked in flight**: selling an NFT before broadcasting keeps this
             *     price, and the payload cannot be re-priced.
             */
            commission: components["schemas"]["Money"];
            /** @description Every entry as resolved — what the signature commits to. */
            domains: components["schemas"]["BidderPreparedEntry"][];
            /**
             * @description The contract nonce this payload is signed against, with strict equality. The
             *     `completion` predicate tests it advancing past this value, which is proof the
             *     contract accepted **this** message.
             */
            int_seqno: number;
        };
        BidderAddDomainsPrepareEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["BidderAddDomainsPrepare"];
        };
        /**
         * @description **`domains` is required and must be a list, even for a single entry** — one domain is
         *     `{"domains": [{…}]}`. Entry fields at the top level of the body are refused. Every entry
         *     must be new to the contract.
         *
         *     Keys naming the sender are refused — see the `Automation` tag description.
         */
        BidderAddDomainsPrepareRequest: {
            domains: components["schemas"]["BidderDomainEntryInput"][];
        };
        /**
         * @description Why the engine will not bid on this entry right now, most actionable first.
         *
         *     `auction_not_biddable` — no bid amount is derivable for this auction **at all**;
         *     permanent for that auction, so stop tracking the entry rather than raising the cap.
         *     `cap_reached` — the computed bid genuinely exceeded `max_bid_amount`; raising the cap
         *     helps. `we_are_top` is the one non-problem in the list.
         *
         *     Not modelled: the engine also skips while one of its own bids is still in flight. That
         *     clears within a sweep or two and is visible as a `sent`/`accepted` row on
         *     `GET /automation/bidder/actions`.
         * @enum {string}
         */
        BidderBlockedReason: "auction_not_biddable" | "cap_reached" | "we_are_top" | "insufficient_balance" | "not_in_window";
        /**
         * @description Marketplace-wide Autobidder constants. Unauthenticated, so every figure here is a list
         *     price or a global limit, never this caller's own.
         */
        BidderConfig: {
            /**
             * @description The Deployer's own floor for a deploy: its compute plus the fresh contract's
             *     storage cushion. `POST /automation/bidder/deploy/prepare` attaches this plus any
             *     `initial_balance` requested, as one total — this is how a caller tells the two
             *     apart.
             */
            deploy_floor: components["schemas"]["Money"];
            /**
             * @description Whether the bid engine is running. Reported honestly, and **not** a gate — the
             *     prepare routes do not check it. `false` means domains you pay to track will not be
             *     bid on.
             */
            enabled: boolean;
            fees: {
                /**
                 * @description **List price** — what a wallet holding no TON DNS Club NFTs pays per newly
                 *     tracked domain, and the top of a sliding scale rather than one half of a
                 *     cliff: each club NFT held takes a `free_club_nft_count`-th off, and
                 *     `free_club_nft_count` of them take it to zero. A single "webdom.market invest"
                 *     NFT also takes it to zero. This route is unauthenticated,
                 *     so it can only quote the list price; the caller's own place on the scale is
                 *     `fee.fee_per_domain` on `GET /automation/bidder`.
                 */
                fee_per_domain: components["schemas"]["Money"];
                /**
                 * @description TON DNS Club NFTs that take `fee_per_domain` to zero, and the denominator of
                 *     the discount step — the step is derived from this threshold, not configured
                 *     beside it. At the default of `8`, each club NFT is worth 12.5%.
                 */
                free_club_nft_count: number;
            };
            limits: {
                /** @description Applied when an entry omits `bid_timing_seconds`. */
                default_bid_timing_seconds: number;
                /** @description Ceiling for `min_bid_increment_bp`, in basis points. */
                max_bid_increment_bp: number;
                max_bid_timing_seconds: number;
                /** @description Hard ceiling on entries one contract may track. */
                max_domains: number;
                /** @description Entries per `POST /automation/bidder/domains/add/prepare` call. */
                max_domains_per_batch: number;
                /**
                 * @description Entries per `POST /automation/bidder/domains/replace/prepare` call — a separate
                 *     and **lower** ceiling than `max_domains`. Apply larger desired sets in several
                 *     rounds; exceeding it is `TOO_MANY_DOMAINS`.
                 */
                max_domains_per_replace: number;
                /** @description Floor for `min_bid_increment_bp`, in basis points. */
                min_bid_increment_bp: number;
                /**
                 * @description Floor for `bid_timing_seconds`. The engine additionally refuses to fire inside
                 *     its own minimum lead time, so this floor does not make a bid fire that close to
                 *     an auction's end.
                 */
                min_bid_timing_seconds: number;
                /** @description Floor for a per-entry `max_bid_amount`. */
                min_bid_value: components["schemas"]["Money"];
            };
            /**
             * @description How long a co-signature stays acceptable to the contract — the window to budget
             *     between preparing and broadcasting. The authoritative deadline for one prepared
             *     message is the `expiry` that prepare returned.
             */
            signature_validity_seconds: number;
            /**
             * @description Suggested attach values for the three unsigned internals a client builds itself
             *     (`BatchRemoveDomains`, `Withdraw`, `ClaimNft`), which have no prepare route.
             */
            wallet_messages: {
                /**
                 * @description **Flat value, sized for a contract tracking zero domains: it under-covers past
                 *     roughly 58 tracked domains**, and an under-attached `ClaimNft` strands the NFT it
                 *     was meant to rescue. An authenticated client MUST prefer
                 *     `bidder.claim_nft_value` on `GET /automation/bidder`, which is exact for that
                 *     contract.
                 */
                claim_nft_value: components["schemas"]["Money"];
                /** @description Gas to attach to a self-built owner message. */
                user_message_value: components["schemas"]["Money"];
            };
        };
        BidderConfigEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["BidderConfig"];
        };
        /** @description The caller's Autobidder contract as the indexer currently mirrors it. */
        BidderContract: {
            address: components["schemas"]["AddressObject"];
            /** @description On-contract balance as of the last indexed state. */
            balance: components["schemas"]["Money"];
            /**
             * @description Exact value to attach to a self-built `ClaimNft` for **this** contract, computed from
             *     its domain count and current balance. Prefer it over
             *     `wallet_messages.claim_nft_value` on `GET /automation/bidder/config`, a flat
             *     approximation that under-covers a contract tracking many domains.
             */
            claim_nft_value: components["schemas"]["Money"];
            /** Format: date-time */
            created_at: string;
            /** @description Entries currently tracked. Exact, and the number to reconcile a mirror against. */
            domains_count: number;
            /**
             * @description Internal-message nonce. The co-signed writes embed a strict-equality value in the
             *     signed payload, so this advancing past the `int_seqno` a prepare returned is proof
             *     the contract accepted **that** message — which is what those prepares'
             *     `satisfied_when` predicates test.
             */
            int_seqno: number;
            owner_address: components["schemas"]["AddressObject"];
            status: (string & components["schemas"]["AutomationContractStatus"]) | null;
            /**
             * @description `balance` minus the storage the contract must retain at this domain count,
             *     floored at zero.
             */
            withdrawable: components["schemas"]["Money"];
        };
        BidderDeployPrepare: components["schemas"]["PrepareBase"] & {
            /**
             * @description The address the contract will have. Derived deterministically from the wallet, so
             *     re-preparing always returns the same one.
             */
            autobidder_address: components["schemas"]["AddressObject"];
        };
        BidderDeployPrepareEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["BidderDeployPrepare"];
        };
        /**
         * @description All fields optional; `{}` is a valid body. As on every prepare, keys naming the sender
         *     are refused — see the `Automation` tag description.
         */
        BidderDeployPrepareRequest: {
            /**
             * @description Extra nanoton to leave on the fresh contract as bidding balance, on top of the deploy
             *     floor. Defaults to `0`. A JSON integer is also accepted; a float or boolean is not.
             */
            initial_balance?: components["schemas"]["NanotonAmount"];
        };
        /**
         * @description `tracked` is whole-feed and exact — the contract's own counter. There is no
         *     whole-feed active/inactive count.
         */
        BidderDomainCounts: {
            /** @description Entries this contract currently tracks, across the whole feed. */
            tracked: number;
        };
        /**
         * @description One tracked domain, with the engine's own actionability numbers attached.
         *     `inactive_reason`, `next_bid`, `required_balance` and `blocked_reason` are all evaluated
         *     at request time, not stored — which is why the `status` filter on this feed filters the
         *     page rather than the feed.
         */
        BidderDomainEntry: {
            /**
             * @description The auction address this contract is **co-approved to pay**. It will never pay
             *     anywhere else, so a live auction at any other address is unbiddable.
             */
            auction_address: components["schemas"]["AddressObject"];
            /**
             * @description How long before an auction's end the engine starts bidding. The engine also enforces
             *     its own minimum lead, so a very small value does not make a bid fire closer to the
             *     end than that floor allows.
             */
            bid_timing_seconds: number;
            /** @description `null` means nothing is blocking this entry. */
            blocked_reason: (string & components["schemas"]["BidderBlockedReason"]) | null;
            /**
             * @description The contract's high-water mark of **our own attempted** bids. It can legitimately
             *     exceed the auction's standing bid (`live_auction.last_bid_value`), because a bounced
             *     or rejected bid still raises it. `current_bid == max_bid_amount` is **legal** — only
             *     `current_bid > max_bid_amount` is rejected on write — so read-modify-write over this
             *     feed will echo that case and must not "fix" it. Repair a wrong high-water mark with
             *     `POST /automation/bidder/domains/{domain}/update/prepare`, the only route that
             *     rewrites this field.
             */
            current_bid: components["schemas"]["Money"];
            domain_address: components["schemas"]["AddressObject"];
            /** @description `null` when the item is not indexed — the same condition as `inactive_reason: domain_not_indexed`. */
            domain_name: string | null;
            inactive_reason: (string & components["schemas"]["BidderInactiveReason"]) | null;
            live_auction: components["schemas"]["BidderLiveAuction"] | null;
            /** @description The per-entry cap the engine will not bid above. */
            max_bid_amount: components["schemas"]["Money"];
            /**
             * @description Minimum step in basis points over the auction's standing bid. The contract also
             *     enforces it over `current_bid`, the high-water mark of its **own attempted** bids.
             *     The engine bids the largest of the two and the auction's own minimum, but never
             *     more than a `.t.me` or webdom buy-now price, which already wins.
             */
            min_bid_increment_bp: number;
            /**
             * @description The amount the engine would attach next. `null` when no bid is derivable — with no
             *     co-approved live auction, or when `blocked_reason` is `auction_not_biddable` or
             *     `cap_reached`.
             */
            next_bid: components["schemas"]["Money"] | null;
            owner_address: (string & components["schemas"]["AddressObject"]) | null;
            /** @description Contract balance needed for `next_bid` to be sendable at this domain count. */
            required_balance: components["schemas"]["Money"] | null;
        };
        /**
         * @description One desired tracked entry. Identify the domain with **exactly one** of `domain` or
         *     `domain_address`: names are lower-cased and resolved through the indexer, addresses are
         *     parsed verbatim. An unminted `.ton` / `.t.me` name resolves to its
         *     deterministic item address, which is how a future primary auction is pre-armed.
         *
         *     Every field except the identifier and `max_bid_amount` has a server-side default; the
         *     resolved values are echoed in the response and **those are what the signature commits
         *     to**.
         */
        BidderDomainEntryInput: {
            /**
             * @description The only address this contract will ever pay for this domain. Defaults to the live
             *     auction if one is running, otherwise to the domain item itself, which is what makes
             *     pre-arming a future primary auction work.
             */
            auction_address?: components["schemas"]["AddressObject"];
            /**
             * @description How long before an auction's end to start bidding. Server default applies when
             *     omitted; the engine additionally enforces its own minimum lead.
             */
            bid_timing_seconds?: number;
            /**
             * @description The high-water mark to record for this entry. Defaults to `0` on add and to the
             *     confirmed mirror value on update. `current_bid == max_bid_amount` is **legal**; only
             *     `current_bid > max_bid_amount` is rejected.
             */
            current_bid?: components["schemas"]["NanotonAmount"];
            /** @description Zone-qualified domain name, for example `alice.ton`. */
            domain?: string;
            /** @description Item contract address. Takes precedence over the name forms. */
            domain_address?: components["schemas"]["AddressObject"];
            /**
             * @description **Required.** Per-entry cap, in nanoton, at or above `limits.min_bid_value` from
             *     `GET /automation/bidder/config`. A JSON integer is also accepted.
             */
            max_bid_amount: components["schemas"]["NanotonAmount"];
            /**
             * @description Minimum step in basis points over the auction's standing bid and over
             *     `current_bid`; the engine bids the larger of these and the auction's own minimum.
             *     Server default applies when omitted.
             */
            min_bid_increment_bp?: number;
        };
        BidderDomainListEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: {
                counts: components["schemas"]["BidderDomainCounts"];
                /**
                 * @description May be shorter than `limit`, or empty, while `page_info.has_more` is `true` —
                 *     `status` filters this page after it was sliced. An empty page is not the end
                 *     of the feed.
                 */
                items: components["schemas"]["BidderDomainEntry"][];
            };
            /**
             * @description Derived from the **unfiltered** slice, so it advances even when every row in the
             *     page was filtered out. `next_cursor` is a keyset cursor over `(created_at, id)`.
             */
            page_info: components["schemas"]["PageInfo"];
        };
        /** @description What **this** wallet pays per newly tracked domain. */
        BidderFeeCard: {
            allowlisted: boolean;
            /**
             * @description Club NFTs this wallet beneficially owns — its position on the scale. One listed for
             *     sale still counts; ownership only moves when the sale settles. Not clamped to
             *     `free_club_nft_count`.
             */
            club_nft_count: number;
            /**
             * @description **Effective price** for this wallet — what the add/replace prepares charge per
             *     *newly* tracked domain, and the figure they multiply by the new-domain count
             *     (`commission == fee_per_domain × new_count`, exactly).
             *
             *     A point on a sliding scale off `full_fee_per_domain`, not one of two values:
             *     `full_fee_per_domain × max(0, free_club_nft_count - club_nft_count) //
             *     free_club_nft_count`, floored to whole base units so it rounds in the wallet's
             *     favour. `0` when `allowlisted`, when `invest_nft_count > 0`, once `club_nft_count`
             *     reaches `free_club_nft_count`, or when `free_club_nft_count <= 0`.
             */
            fee_per_domain: components["schemas"]["Money"];
            /** @description Club NFTs that take `fee_per_domain` to zero — the denominator of the scale above. */
            free_club_nft_count: number;
            /**
             * @description **List price** before any club-NFT discount — the same figure
             *     `GET /automation/bidder/config` publishes as `fees.fee_per_domain`, repeated here
             *     so an authenticated caller can report "6.25 of 10 TON per domain, 3 of 8 club
             *     NFTs" without a second, unauthenticated call. Derive any percentage from these
             *     two amounts, which are what the co-signed payload charges.
             */
            full_fee_per_domain: components["schemas"]["Money"];
            /** @description "webdom.market invest" NFTs this wallet beneficially owns. Any at all waives the fee. */
            invest_nft_count: number;
        };
        /**
         * @description The portfolio funding requirement as last stored by the engine (rewritten when it changes,
         *     otherwise at most every 30 s) — read off the stored row, never recomputed per request.
         *
         *     The whole object is `null` for a contract the engine has not swept (provisioning, paused,
         *     or newly deployed). Do not flatten that to zeros: a zero here would read as "fully
         *     funded".
         */
        BidderFunding: {
            /**
             * Format: date-time
             * @description When the engine computed `required_total`, never as of this request. The engine stores
             *     it when it changes and otherwise at most every 30 seconds, so this can be up to ~30 s
             *     older than its last sweep. After topping the contract up, check this before concluding
             *     the shortfall has cleared.
             */
            computed_at: string;
            /**
             * @description Sum of the per-entry bid requirement over every entry live at its co-approved auction
             *     where this contract is not already the top bidder.
             */
            required_total: components["schemas"]["Money"];
            /**
             * @description `required_total` minus the contract's balance as currently stored (refreshed by
             *     settlement independently of the sweep), floored at zero.
             */
            shortfall: components["schemas"]["Money"];
        };
        /**
         * @description Why a tracked entry is not currently biddable. `domain_not_indexed` — the item has no
         *     indexed row yet, which is normal for a pre-armed unminted name. `no_live_auction` — no
         *     auction is running. `auction_address_mismatch` — an auction **is** running, but at an
         *     address this contract is not co-approved to pay; `live_auction.auction_address` names it,
         *     and `POST /automation/bidder/domains/{domain}/update/prepare` is how to chase it.
         * @enum {string}
         */
        BidderInactiveReason: "domain_not_indexed" | "no_live_auction" | "auction_address_mismatch";
        /**
         * @description The auction actually running on this domain right now, or `null` when there is none. This
         *     is the **live** auction, not necessarily the entry's co-approved `auction_address` — when
         *     the two differ, the entry is inactive with `inactive_reason: auction_address_mismatch`
         *     and this block names the auction to chase.
         */
        BidderLiveAuction: {
            auction_address: components["schemas"]["AddressObject"];
            /** Format: date-time */
            end_time: string | null;
            /**
             * @description Which auction implementation this is. Published because the bid arithmetic differs
             *     per family.
             * @enum {string}
             */
            family: "ton_primary" | "telemint" | "webdom" | "getgems";
            /**
             * @description The auction's **standing** bid (`0` when there are no bids), pairing with
             *     `last_bidder_address`. Distinct from the entry-level `current_bid`, this contract's
             *     high-water mark of its **own attempted** bids, which can legitimately sit above this
             *     value because a bounced or rejected bid still raises it.
             */
            last_bid_value: components["schemas"]["Money"] | null;
            last_bidder_address: (string & components["schemas"]["AddressObject"]) | null;
            /** @description The family's hard top, where it has one. */
            max_bid_value: components["schemas"]["Money"] | null;
            /** @description The family's own next-minimum-bid arithmetic, in registered-bid terms. */
            next_min_bid: components["schemas"]["Money"] | null;
            we_are_top: boolean;
        };
        /**
         * @description One entry as **resolved** by the server, with every omitted field filled in. These are the
         *     values the co-signature commits to.
         */
        BidderPreparedEntry: {
            /**
             * @description The resolved co-approved auction: the caller's value if supplied, else the live
             *     auction, else the domain item itself.
             */
            auction_address: components["schemas"]["AddressObject"];
            bid_timing_seconds: number;
            current_bid: components["schemas"]["Money"];
            domain_address: components["schemas"]["AddressObject"];
            max_bid_amount: components["schemas"]["Money"];
            min_bid_increment_bp: number;
        };
        BidderReplaceDomainsPrepare: components["schemas"]["PrepareBase"] & {
            autobidder_address: components["schemas"]["AddressObject"];
            /**
             * @description Charged only for `new_domains`, priced from a holdings snapshot at prepare time and
             *     signature-locked in flight.
             */
            commission: components["schemas"]["Money"];
            /** @description The complete resolved desired set — what the signature commits to. */
            domains: components["schemas"]["BidderPreparedEntry"][];
            /** @description The contract nonce this payload is signed against, with strict equality. */
            int_seqno: number;
            /**
             * @description Entries tracked by neither the confirmed mirror nor the live on-chain set. The fee
             *     base.
             */
            new_domains: components["schemas"]["AddressObject"][];
            /** @description Entries this replacement drops from the tracked set. */
            removed_domains: components["schemas"]["AddressObject"][];
            /**
             * @description **A subset of `removed_domains`**: entries the caller echoed back unchanged whose
             *     auctions have finished, stripped in place. Report them as clean-up rather than as
             *     something the user chose to remove. `keep_inactive: true` turns the behaviour off.
             */
            stripped_inactive: components["schemas"]["AddressObject"][];
        };
        BidderReplaceDomainsPrepareEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["BidderReplaceDomainsPrepare"];
        };
        /**
         * @description **`domains` is required and may be empty; an omitted key is a `400`, not "no change".**
         *     The list is the COMPLETE desired tracked set: `{"domains": []}` clears the contract; to
         *     leave the tracked set alone, do not call this route. As with add, one domain is
         *     `{"domains": [{…}]}` — there is no single-entry shorthand.
         *
         *     Keys naming the sender are refused — see the `Automation` tag description.
         */
        BidderReplaceDomainsPrepareRequest: {
            /** @description The complete desired tracked set. May be empty, which clears the contract. */
            domains: components["schemas"]["BidderDomainEntryInput"][];
            /**
             * @description By default, entries the caller merely echoed back unchanged whose auctions have
             *     finished are stripped in place and reported as `stripped_inactive`. Set `true` to keep
             *     them. Changing any setting on an entry counts as a deliberate re-arm and is never
             *     stripped regardless.
             * @default false
             */
            keep_inactive: boolean;
        };
        /**
         * @description Always returned with `200`, including for a wallet that has never deployed, in which
         *     case `bidder` and `funding` are `null`.
         */
        BidderStatus: {
            bidder: components["schemas"]["BidderContract"] | null;
            /** @description Whether the bid engine is running. Not a gate on the prepare routes. */
            enabled: boolean;
            fee: components["schemas"]["BidderFeeCard"];
            funding: components["schemas"]["BidderFunding"] | null;
        };
        BidderStatusEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["BidderStatus"];
        };
        BidderUpdateDomainPrepare: components["schemas"]["PrepareBase"] & {
            /** @description Resolved — the caller's value if supplied, else the confirmed mirror's. */
            auction_address: components["schemas"]["AddressObject"];
            autobidder_address: components["schemas"]["AddressObject"];
            /** @description Resolved from the path segment, which may have carried a name. */
            domain_address: components["schemas"]["AddressObject"];
            /** @description The contract nonce this payload is signed against, with strict equality. */
            int_seqno: number;
        };
        BidderUpdateDomainPrepareEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["BidderUpdateDomainPrepare"];
        };
        /**
         * @description Every field is optional and defaults to the confirmed mirror, so a partial update is safe
         *     — but the signed payload replaces the **whole** entry, which is what makes this the only
         *     route that can rewrite `current_bid`.
         *
         *     The domain comes from the URL path. Sending `domain`, `domain_address` or `domain_name`
         *     in the body is a `400`, not a precedence rule, as are the keys naming the sender — see
         *     the `Automation` tag description. Offending keys come back in `details.rejected_fields`.
         */
        BidderUpdateDomainPrepareRequest: {
            /**
             * @description Re-point the co-approved auction. This is how a re-listing flagged
             *     `inactive_reason: "auction_address_mismatch"` on `GET /automation/bidder/domains` is
             *     chased — use the address from that entry's `live_auction.auction_address`.
             */
            auction_address?: components["schemas"]["AddressObject"];
            bid_timing_seconds?: number;
            /**
             * @description Rewrite the contract's per-entry high-water mark — the repair path after a
             *     `rejected` action. `current_bid == max_bid_amount` is legal; only
             *     `current_bid > max_bid_amount` is rejected.
             */
            current_bid?: components["schemas"]["NanotonAmount"];
            max_bid_amount?: components["schemas"]["NanotonAmount"];
            min_bid_increment_bp?: number;
        };
        BidListEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: {
                items: components["schemas"]["Bid"][];
            };
            page_info: components["schemas"]["PageInfo"];
        };
        /** @description One additional proxy verifier, sent as a single nested object. */
        BuyerAddProxyInput: {
            /** @description The proxy verifier's contract address. */
            address: components["schemas"]["AddressObject"];
            /**
             * @description The 64-character hex sale-code hash, exactly as `buyer.proxy_verifiers` publishes its
             *     keys on `GET /automation/buyer` — a `0x` prefix is accepted and stripped, and a
             *     leading-zero hash may be shorter. It must name a sale family the marketplace knows.
             */
            sale_code_hash: string;
        };
        /**
         * @description Static Autobuyer limits plus this caller's eligibility. Returned with `200` to everyone,
         *     eligible or not.
         */
        BuyerConfig: {
            eligibility: components["schemas"]["AutomationEligibility"];
            enabled: boolean;
            limits: {
                /**
                 * @description Effective ceiling on leaves in one desired set **for this caller** — a per-user
                 *     override where one exists, otherwise the deployment default.
                 */
                leaf_cap: number;
                max_actions_limit: number;
                max_actions_per_second: number;
                /** @description Ceiling for `commission_factor`, in **basis points**. */
                max_commission_factor_bp: number;
                /** @description `regexes` plus `domains`, summed, per desired set. */
                max_desired_generators: number;
                /**
                 * @description Size ceiling on the signed external message. A large desired set usually hits this
                 *     before it hits `leaf_cap`, as `TREE_TOO_LARGE`.
                 */
                max_ext_msg_bytes: number;
                /** @description Ceiling on the rate-limit window, in seconds. */
                max_limit_time_window: number;
                /** @description Ceiling on entries one tree update may prune. */
                max_remove_list: number;
            };
            /**
             * @description Window to budget between preparing and broadcasting. The authoritative deadline for
             *     one prepared message is the `expiry` that prepare returned.
             */
            signature_validity_seconds: number;
            /**
             * @description Suggested attach value for the unsigned internals a client builds itself — the
             *     auto-buy counterpart of `wallet_messages` on `GET /automation/bidder/config`.
             *
             *     The two **co-signed** buyer messages are absent: `UpdateTree` and `UpdateConfig` each
             *     publish their own value as `transaction_request.messages[0].amount` on their prepare
             *     route.
             *
             *     `WithdrawNft` (op `0x91000002`) is **not covered here and has no published value
             *     yet.** It is client-built like the withdraw, but it funds a full TEP-62 transfer plus
             *     `forwardAmount` out of the attached value with `CARRY_ALL_REMAINING_MESSAGE_VALUE`,
             *     so `user_message_value` does not size it and must not be reused for it.
             */
            wallet_messages: {
                /**
                 * @description Gas to attach to a self-built owner message — specifically the unsigned
                 *     `WithdrawInternalMessage` (op `0xAB000004`). The handler sends its outbound with
                 *     carry-all-balance / pay-fees-separately, so the withdrawn value and its forward
                 *     fee come off the Autobuyer's own balance and this covers only compute.
                 */
                user_message_value: components["schemas"]["Money"];
            };
        };
        BuyerConfigEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["BuyerConfig"];
        };
        BuyerConfigPrepare: components["schemas"]["PrepareBase"] & {
            actions_limit: number;
            /** @description The proxy verifier this update adds, normalized, or `null` when none was requested. */
            add_proxy: {
                address: components["schemas"]["AddressObject"];
                /**
                 * @description Re-emitted as a 64-character lowercase hex string, comparable to
                 *     `buyer.proxy_verifiers` keys without further normalization.
                 */
                sale_code_hash: string;
            } | null;
            /** @description Also the `transaction_request` destination. */
            autobuyer_address: components["schemas"]["AddressObject"];
            /**
             * @description **Basis points, `0..10000`** — the same scale as the request field
             *     `commission_factor`, and 10 000× away from the float fraction
             *     `pricing.commission_factor` carries on deals elsewhere in this API.
             */
            commission_factor_bp: number;
            limit_time_window: number;
        };
        BuyerConfigPrepareEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["BuyerConfigPrepare"];
        };
        /**
         * @description Every field is optional and defaults to the buyer's **current** value, so a partial update
         *     is safe. `{}` prepares a genuine no-op — see the route description for why a no-op makes
         *     the completion predicate inconclusive.
         *
         *     The flat `add_proxy_sale_code_hash` / `add_proxy_address` spellings are refused with `400`
         *     carrying `details.pointer` at the offending key; use the nested `add_proxy` object.
         *
         *     Keys naming the sender are refused — see the `Automation` tag description.
         */
        BuyerConfigPrepareRequest: {
            /**
             * @description Actions per `limit_time_window`, `1..256`, **and also bounded by the window**: the
             *     effective ceiling is `min(256, limits.max_actions_per_second × limit_time_window)`,
             *     where `max_actions_per_second` comes from `GET /automation/buyer/config` (it is `2`).
             *     With a 10-second window the largest accepted value is `20`, not `256`; violating
             *     either bound is `400` `INVALID_LIMITS`.
             *
             *     Send `limit_time_window` and `actions_limit` together whenever you change one — a
             *     partial update leaves the other at its stored value, and the cross-field rule is
             *     evaluated against that stored value.
             */
            actions_limit?: number;
            add_proxy?: components["schemas"]["BuyerAddProxyInput"];
            /**
             * @description **Basis points, `0..10000`**, echoed back as `commission_factor_bp`. Not the float
             *     fraction `pricing.commission_factor` uses on deals.
             */
            commission_factor?: number;
            limit_time_window?: number;
        };
        /** @description The caller's Autobuyer contract as the indexer currently mirrors it. */
        BuyerContract: {
            /** @description Actions the contract will take per `limit_time_window`. */
            actions_limit: number;
            address: components["schemas"]["AddressObject"];
            balance: components["schemas"]["Money"];
            /**
             * @description **Basis points, `0..10000`.** Not `pricing.commission_factor` on deals, which is a
             *     float **fraction** (5 % reads as `0.05`) — same word, 10 000× apart, so a deal parser
             *     reused here would read a 5 % commission as 500 %.
             */
            commission_factor_bp: number;
            /**
             * @description The Merkle root the contract currently commits to — a 256-bit hash in hex, **not** an
             *     address. `null` until the first tree lands on chain.
             */
            confirmed_root: string | null;
            /** Format: date-time */
            created_at: string;
            /** @description Rate-limit window the contract enforces on its own actions, in seconds. */
            limit_time_window: number;
            owner_address: components["schemas"]["AddressObject"];
            /**
             * @description Sale-code-hash to proxy-verifier address. The **keys** are 64-character hex hashes and
             *     the values are addresses; a key read from here can be written straight back as
             *     `add_proxy.sale_code_hash` on `POST /automation/buyer/config/prepare`.
             */
            proxy_verifiers: {
                [key: string]: components["schemas"]["AddressObject"];
            };
            status: (string & components["schemas"]["AutomationContractStatus"]) | null;
        };
        BuyerDeployPrepare: components["schemas"]["PrepareBase"] & {
            /**
             * @description The address the contract will have, derived deterministically from the wallet — so
             *     re-preparing is idempotent and returns the same one.
             */
            autobuyer_address: components["schemas"]["AddressObject"];
            /**
             * @description **The `transaction_request` destination**, since the Autobuyer does not exist yet
             *     — which is also why `state_init` is `null`.
             */
            deployer_address: components["schemas"]["AddressObject"];
            /**
             * @description Deploy floor (per-proxy deploys, storage cushion, deploy gas) plus any
             *     `initial_balance` requested. The Deployer bounces and refunds if the attached value
             *     under-shoots.
             */
            funding_amount: components["schemas"]["Money"];
            /** @description Root of the initial tree, in hex. Compare against `confirmed_root` after adoption. */
            merkle_root: string;
            preview: components["schemas"]["TreePreview"] | null;
        };
        BuyerDeployPrepareEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["BuyerDeployPrepare"];
        };
        BuyerDeployPrepareRequest: components["schemas"]["BuyerDesiredSet"] & {
            /**
             * @description Actions per `limit_time_window`. Defaults to `60`, and must not exceed
             *     `limits.max_actions_per_second` times the window.
             */
            actions_limit?: number;
            /**
             * @description **Basis points, `0..10000`** — the same scale the response echoes as
             *     `commission_factor_bp`. Not the float fraction `pricing.commission_factor` uses on
             *     deals elsewhere in this API. Defaults to `0`.
             */
            commission_factor?: number;
            /**
             * @description Extra nanoton to leave on the fresh contract, on top of the funding floor.
             *     Defaults to `0`. The response's `funding_amount` is floor plus this.
             */
            initial_balance?: components["schemas"]["NanotonAmount"];
            /** @description Rate-limit window in seconds. Defaults to `3600`. */
            limit_time_window?: number;
        };
        /** @description One plain-domain generator in a desired set. */
        BuyerDesiredDomainInput: {
            /** @description **Required.** Price cap in nanoton; `0` is rejected, not "unlimited". */
            max_price: components["schemas"]["NanotonAmount"];
            /** @description **Required**, a zone-qualified domain name such as `alice.ton`. */
            name: string;
        };
        /** @description One regex generator in a desired set. */
        BuyerDesiredRegexInput: {
            /**
             * @description Omit to let the server detect the dialect from the pattern.
             * @enum {string}
             */
            engine?: "re2" | "pcre2";
            /**
             * @description **Required.** Price cap in nanoton, as a digit string or a JSON integer — never a
             *     float and never a boolean. `0` is **not** "unlimited": it is a cap nothing can satisfy
             *     and is rejected.
             */
            max_price: components["schemas"]["NanotonAmount"];
            /**
             * @description **Required**, a non-empty string. Preview it with
             *     `GET /automation/buyer/match-preview` first. Any length constraint must be written
             *     into the pattern itself — a subscription matches on the regex alone.
             */
            pattern: string;
            /** @description Namespace this pattern applies to. Defaults to `ton`. */
            zone?: components["schemas"]["DomainZoneValue"];
        };
        /**
         * @description The desired set: at least one entry across `regexes` and `domains`, and at most
         *     `limits.max_desired_generators` (512) combined. A malformed entry is `400`
         *     `INVALID_DESIRED_SET` with an RFC 6901 `details.pointer` at the offending entry.
         *
         *     Identical generators are de-duplicated server-side, keeping the highest price.
         */
        BuyerDesiredSet: {
            domains?: components["schemas"]["BuyerDesiredDomainInput"][];
            regexes?: components["schemas"]["BuyerDesiredRegexInput"][];
        };
        /**
         * @description Whether this buyer will buy. `ok` — buying. `provisioning` — deployed but not yet adopted
         *     by the indexer; nothing to do but poll. `desynced` — the on-chain root reconciles to no
         *     tree the backend knows, purchases are suspended, and the only remedy is to re-sign a tree
         *     update.
         *
         *     `paused` and `closed` are not health values; they live on `buyer.status`.
         * @enum {string}
         */
        BuyerHealth: "ok" | "desynced" | "provisioning";
        /**
         * @description A tree that has been prepared and stored but not yet confirmed on chain. A buyer routinely
         *     holds several — adoption retains other recent entries — so the polling predicate after a
         *     tree update is `confirmed_root in {p.root for p in pending}`.
         */
        BuyerPendingTree: {
            /**
             * Format: date-time
             * @description **Not a recency ordering.** Re-preparing an existing root refreshes its signature
             *     without touching this timestamp, which is why the list is ordered by `root` instead.
             *     No `expires_at` is synthesized either — the `expiry` a prepare returned is the only
             *     value that tracks a signature.
             */
            created_at: string;
            leaf_count: number;
            /** @description Merkle root in hex. */
            root: string;
        };
        /** @description One row of the Autobuyer purchase ledger. */
        BuyerPurchase: {
            /** @description Also an audit snapshot from send time. */
            commission: components["schemas"]["Money"] | null;
            /** Format: date-time */
            created_at: string;
            domain_address: (string & components["schemas"]["AddressObject"]) | null;
            domain_name: string | null;
            /** @description **A string, not a number** — see `query_id`. */
            id: string;
            kind: (string & components["schemas"]["BuyerPurchaseKind"]) | null;
            /**
             * @description **Audit snapshot, not a live valuation.** The value the signed purchase consented to,
             *     written at send time and never re-derived: it stays correct for a row whose sale has
             *     since been cancelled, re-priced or re-listed.
             */
            price: components["schemas"]["Money"] | null;
            /**
             * @description The on-chain query id, as a decimal digit **string**. It is a 63-bit random value, so
             *     it routinely exceeds 2^53 and any JSON parser backed by doubles corrupts it. Unique
             *     **per buyer**, not globally.
             */
            query_id: string;
            /** @description Also an audit snapshot from send time. */
            sale_address: (string & components["schemas"]["AddressObject"]) | null;
            status: (string & components["schemas"]["BuyerPurchaseStatus"]) | null;
            /** @description Settlement transaction hash. `null` for anything not settled. */
            tx_hash: string | null;
        };
        /** @enum {string} */
        BuyerPurchaseKind: "purchase" | "withdraw";
        BuyerPurchaseListEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: {
                items: components["schemas"]["BuyerPurchase"][];
            };
            /** @description Keyset cursor over `(created_at, id)`. */
            page_info: components["schemas"]["PageInfo"];
        };
        /**
         * @description `sent` is in flight, `settled` landed, `failed` did not, `superseded` was replaced by a
         *     later query for the same target.
         * @enum {string}
         */
        BuyerPurchaseStatus: "sent" | "settled" | "failed" | "superseded";
        /**
         * @description Always returned with `200`, including for a wallet that has never deployed and for one
         *     that is not eligible to.
         */
        BuyerStatus: {
            buyer: components["schemas"]["BuyerContract"] | null;
            eligibility: components["schemas"]["AutomationEligibility"];
            enabled: boolean;
            /** @description `null` when nothing is deployed. */
            health: (string & components["schemas"]["BuyerHealth"]) | null;
            /**
             * @description The single call that moves the caller forward, as `METHOD /path`, or `null` when
             *     polling is all there is. An ineligible caller gets `null` — the `eligibility` block,
             *     not a route, is what tells it what to do.
             * @example POST /automation/buyer/tree/prepare
             */
            next_action: string | null;
            /**
             * @description Every outstanding prepared tree, ordered by `root`. Empty means no tree update is
             *     outstanding.
             */
            pending: components["schemas"]["BuyerPendingTree"][];
        };
        BuyerStatusEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["BuyerStatus"];
        };
        /**
         * @description The **confirmed** on-chain desired set — never pending edits, which live in `pending` on
         *     `GET /automation/buyer`. Unpaginated: a desired set is capped at 512 generators by
         *     construction.
         */
        BuyerSubscriptions: {
            /** @description The Merkle root these subscriptions were read from. `null` when nothing is deployed. */
            confirmed_root: string | null;
            domains: components["schemas"]["DomainSubscription"][];
            regexes: components["schemas"]["RegexSubscription"][];
        };
        BuyerSubscriptionsEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["BuyerSubscriptions"];
        };
        BuyerTreePrepare: components["schemas"]["PrepareBase"] & {
            /**
             * @description Also the `transaction_request` destination: a tree update is an internal message
             *     from the owner to the contract itself.
             */
            autobuyer_address: components["schemas"]["AddressObject"];
            /**
             * @description Root of the new tree, in hex. `completion.satisfied_when` compares `confirmed_root`
             *     to this value, which is the strict form — the predicate to implement is
             *     `confirmed_root in {p.root for p in pending}` against `GET /automation/buyer`.
             */
            merkle_root: string;
            preview: components["schemas"]["TreePreview"] | null;
            /**
             * @description Processed-NFT entries this update prunes on its way through. Not a caller choice
             *     and not an error — surfaced so an agent can report it.
             */
            remove_list: components["schemas"]["AddressObject"][];
        };
        BuyerTreePrepareEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["BuyerTreePrepare"];
        };
        /**
         * @description The desired set is a **complete replacement**, not a delta: whatever is not in this
         *     body stops being subscribed once the update is adopted.
         *
         *     Keys naming the sender are refused — see the `Automation` tag description.
         */
        BuyerTreePrepareRequest: components["schemas"]["BuyerDesiredSet"];
        /**
         * @description Character-set filter for the domain label. Filters are AND-ed, so these pairs return an
         *     empty result set (`200` with `items: []`) rather than an error: `idn_domains` +
         *     `exclude_punycode`, `digits_only` + `exclude_digits`, `letters_only` + `digits_only`,
         *     `with_hyphens` + `exclude_hyphens`, `hyphen_separated` + `exclude_hyphens`.
         * @enum {string}
         */
        CharacterFilter: "exclude_hyphens" | "exclude_digits" | "idn_domains" | "exclude_punycode" | "digits_only" | "letters_only" | "with_hyphens" | "hyphen_separated";
        /**
         * @description How to tell the message landed, identical in shape on all seven prepares. There is no
         *     confirm endpoint: broadcast, then poll `poll` until `satisfied_when` holds, giving up at
         *     the top-level `expiry`. Size the poll interval from
         *     `meta.data_as_of.indexer_lag_seconds`.
         */
        Completion: {
            /**
             * @description The endpoint whose response carries the observable, as `METHOD /path`. Always
             *     `GET /automation/bidder` or `GET /automation/buyer`.
             * @example GET /automation/bidder
             */
            poll: string;
            /**
             * @description The predicate to evaluate against the polled response, written over the fields as a
             *     caller reasons about them — on the wire they live under `data.bidder` / `data.buyer`.
             *     A `confirmed_root == "…"` predicate is the strict form; see `GET /automation/buyer`
             *     for the weaker one to implement, and `POST /automation/buyer/config/prepare` for the
             *     case where the predicate can be satisfied before the message is broadcast.
             * @example int_seqno > 7
             */
            satisfied_when: string;
        };
        CurrencyAmountTotals: {
            TON: components["schemas"]["Money"];
            USDT: components["schemas"]["Money"];
            WEB3: components["schemas"]["Money"];
        };
        /** @enum {string} */
        CurrencyCode: "TON" | "USDT" | "WEB3" | "NOT" | "WOOF";
        CurrencyCountTotals: {
            TON: number;
            USDT: number;
            WEB3: number;
        };
        /**
         * @description The live listing a domain is on: a fix-price sale, a secondary auction, a swap, or a
         *     primary `.ton` / `.t.me` auction — the last has no deal contract, so `address` is the
         *     domain's own item contract and this object is the whole surface for it.
         *
         *     The four bid fields are always present, and are `null` for a fix-price sale and a swap.
         *     On an auction with no bid yet only `last_bidder_address` is reliably `null`:
         *     `last_bid_value` is `0`, and `max_bid_value` / `min_bid_increment` carry the configured
         *     terms.
         */
        CurrentSaleSummary: {
            address: components["schemas"]["AddressObject"];
            /** Format: date-time */
            created_at: string;
            deal_type: components["schemas"]["DealType"];
            last_bid_value: components["schemas"]["Money"] | null;
            last_bidder_address: (string & components["schemas"]["AddressObject"]) | null;
            /**
             * @description Instant-buy price of the auction, `null` when it has none. A contract `0` meaning "no
             *     instant buy" is reported as `null` here, so this field never reads as "free".
             */
            max_bid_value: components["schemas"]["Money"] | null;
            /**
             * Format: double
             * @description Multiplicative bid step, for example `1.05` for +5% — a multiplier, never a
             *     percentage. It is the relative term only, and the absolute term differs by zone:
             *       * `.t.me` primary auction — `max(last_bid + 1 TON, ceil(last_bid * increment))`;
             *         the 1 TON floor dominates below ~20 TON at a 5% step.
             *       * `.ton` primary auction — no absolute step; the floor is exactly
             *         `floor(last_bid * 105 / 100)`.
             *       * secondary auctions — see `DealPricing.min_bid_increment`.
             *     `price` above already carries the resulting next minimum bid — prefer it over
             *     re-deriving the ladder.
             */
            min_bid_increment: number | null;
            /** @description Asking price of a fix-price sale, or `next_min_bid` of an auction. `null` for a swap. */
            price: components["schemas"]["Money"] | null;
            /** Format: date-time */
            valid_until: string;
        };
        Deal: components["schemas"]["MarketRecordBase"] & {
            capabilities: components["schemas"]["DealCapabilities"];
            marketplace: {
                address: components["schemas"]["AddressObject"];
                name: string;
            };
            pricing: components["schemas"]["DealPricing"];
            state: components["schemas"]["DealState"];
            timing: components["schemas"]["DealTiming"];
            type: components["schemas"]["DealType"];
        };
        DealCapabilities: {
            /**
             * @description Whether a bid would be accepted right now; `false` on non-auction deals. A future
             *     `start_time` blocks a bid only when `timing.is_deferred` is `false` — a deferred lot
             *     that has not opened yet stays biddable.
             *
             *     It does NOT tell you how much to attach: see `pricing.bid_msg_value_overhead` and
             *     `pricing.bid_gas_value`.
             */
            bid_available: boolean;
            /**
             * @description Whether a genuine cancel would succeed right now — never settlement (see
             *     `settlement_available`).
             *
             *     On an auction: the lot is ACTIVE and has NO bids, which is time-unrestricted and
             *     works before `start_time` and mid-window alike. Once a bid stands the cancel op
             *     throws until the auction has ended, and after that it settles instead. On a fix-price
             *     sale: the sale is ACTIVE. On a swap: it is still awaiting a participant — expiry is a
             *     REASON to cancel, not a bar, and a swap declined before expiry keeps a future
             *     `valid_until` forever, so `state` governs, not `valid_until`.
             *
             *     The flag cannot express sender scope, and the contracts do: the zero-bid auction
             *     cancel is seller-or-admin only.
             */
            cancellation_available: boolean;
            /**
             * @description Whether a purchase would be accepted right now. On a fix-price sale at
             *     `version_index` 7 or above it also carries the contract's domain-freshness
             *     precondition, asserted separately from `valid_until`: the SALE contract's own last
             *     renewal must be within the last 365 days or the purchase is rejected with exit
             *     code 45. So this can be `false` on a sale whose `valid_until` is years away.
             *     Single-domain Telegram-username sales on webdom are exempt from the freshness rule.
             */
            purchase_available: boolean;
            /**
             * @description Whether the auction's cancel/stop op would SETTLE rather than cancel: the lot is
             *     ACTIVE, a bid stands, and `valid_until` has passed. Settlement pays the seller and
             *     transfers the domains to the last bidder, and accepts the last bidder as sender as
             *     well as the seller or admin.
             *
             *     `false` on fix-price sales, swaps, and any auction not past its end with a bid
             *     standing.
             */
            settlement_available?: boolean;
        };
        DealEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["Deal"];
        };
        DealListEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: {
                items: components["schemas"]["Deal"][];
            };
            page_info: components["schemas"]["PageInfo"];
        };
        /**
         * @description A swap OMITS `bid_amount_is_msg_value`, `bid_msg_value_overhead`, `bid_gas_value`,
         *     `commission_factor` and `max_commission` entirely rather than sending them as `null`.
         */
        DealPricing: {
            /**
             * @description How a bid must be funded, which differs per contract family. `true` — TON-settled:
             *     the bid IS the message value, and `bid_msg_value_overhead` must be attached on top of
             *     `next_min_bid`. `false` — jetton-settled: `next_min_bid` is a jetton amount
             *     transferred UNCHANGED, and the TON requirement rides separately on the transfer as
             *     `bid_gas_value` — itself `null` on getgems jetton auctions, so `false` does not
             *     guarantee a published TON figure. `null` on fix-price sales.
             */
            bid_amount_is_msg_value?: boolean | null;
            /**
             * @description Minimum TON that must ride on a JETTON bid as the `forward_ton_amount` of the TEP-74
             *     transfer. Never added to the jetton amount, which is compared to `next_min_bid`
             *     verbatim.
             *
             *     Falling short is rejected with `EXC_OUT_OF_GAS` (13), not `EXC_BID_TOO_LOW`, and the
             *     jettons come back as a transfer notification whose comment is literally
             *     `Error. Code 13` — that string is the detection signal. A `forward_ton_amount` of 0
             *     suppresses the notification entirely: the jettons land in the auction's wallet and no
             *     bid registers.
             *
             *     Over-attaching IS safe here, unlike `bid_msg_value_overhead`: the surplus stays on
             *     the auction's TON balance and never joins the registered jetton bid.
             *
             *     `null` on TON-settled auctions, on getgems/telemint auctions, and on fix-price
             *     sales.
             */
            bid_gas_value?: components["schemas"]["Money"] | null;
            /**
             * @description TON to attach ON TOP OF `next_min_bid` on this specific deal (see
             *     `bid_amount_is_msg_value`). When this value is non-zero the contract deducts it from
             *     the message value before checking the minimum, so attaching exactly `next_min_bid` is
             *     rejected with `EXC_BID_TOO_LOW` (61), and the rejection does not bounce: the funds
             *     come back, the bid never registers, the window keeps ticking, and there is no error
             *     to catch.
             *
             *     Attach exactly this value — a surplus is registered as part of your own bid, so
             *     over-attaching outbids yourself by it.
             *
             *     `0` for getgems/telemint auctions, which register the message value verbatim. `null`
             *     on webdom jetton auctions (use `bid_gas_value`), on fix-price sales, and on the
             *     legacy multiple-TON revisions whose reserve this API cannot read.
             */
            bid_msg_value_overhead?: components["schemas"]["Money"] | null;
            /**
             * Format: double
             * @description THIS deal's own commission factor, frozen at deploy and already scaled down by the
             *     seller's discount — not `/marketplace/config`'s pre-discount default, which almost no
             *     live deal carries. It is withheld from the SELLER's payout; a buyer sends only the
             *     price or bid and never adds it.
             *
             *     An auction withholds `min(winning_bid * commission_factor, max_commission)`. A
             *     fix-price sale has no cap — `max_commission` is `null` there — and withholds
             *     `price * commission_factor`, re-derived from an absolute stored commission, so it is
             *     exact only to 1e-4 of price.
             */
            commission_factor?: number | null;
            execution_price_ton: components["schemas"]["Money"] | null;
            /** @description Standing highest bid — a Money of `0`, not `null`, before the first bid. `null` on non-auction deals. */
            last_bid_value: components["schemas"]["Money"] | null;
            /**
             * @description Instant-buy price of an auction. `0` means "no instant buy", NOT "free"; on an auction
             *     with no winner `price` is `null` in that case, which is how the two are told apart. `null` on fix-price
             *     sales and swaps.
             */
            max_bid_value: components["schemas"]["Money"] | null;
            /**
             * @description Per-deal cap on the commission. `commission_factor` alone overstates the fee whenever
             *     this cap binds, which it commonly does. `null` on fix-price sales and on getgems
             *     auctions.
             */
            max_commission?: components["schemas"]["Money"] | null;
            /**
             * Format: double
             * @description Multiplicative bid step, for example `1.05` for +5% — a multiplier, never a
             *     percentage, on every contract family. It is the relative term only: the next legal
             *     bid is `max(last_bid_value * min_bid_increment, last_bid_value + absolute_step)`, and
             *     on a cheap auction the absolute term wins. That term is 0.1 TON on TON auctions,
             *     1000 base units of the settlement jetton on multiple-jetton auctions, and nothing on
             *     simple-jetton auctions. Prefer the published `next_min_bid` over re-deriving it.
             *     `null` on non-auction deals.
             */
            min_bid_increment: number | null;
            min_bid_value: components["schemas"]["Money"] | null;
            next_min_bid: components["schemas"]["Money"] | null;
            /**
             * @description Asking price of a fix-price sale. An auction has no price of its own, so for one this
             *     carries the winning bid (`last_bid_value`) once it has settled with a bidder, and the
             *     instant-buy price (`max_bid_value`) in every other state, cancelled included — never
             *     the unused buy-now cap of an auction that settled with a winner. `null` on a swap,
             *     and on an auction with no instant buy and no winner.
             */
            price: components["schemas"]["Money"] | null;
        };
        /**
         * @description Lifecycle state of a deal; the reachable set depends on the deal type.
         *     `fix_price_sale` and `auction` emit `uninitialized`, `active`, `completed` or
         *     `cancelled`; `domains_swap` emits `waiting_for_left`, `waiting_for_right` — naming the
         *     side that has not yet delivered its domains or payment — `completed` or `cancelled`.
         *
         *     As a `states` filter on `GET /catalog/deals`, `active` also selects swaps in either
         *     waiting state, so a type-agnostic "live deals" query works. `uninitialized` never
         *     matches a swap.
         * @enum {string}
         */
        DealState: "uninitialized" | "active" | "waiting_for_left" | "waiting_for_right" | "completed" | "cancelled";
        DealTiming: {
            /** Format: date-time */
            created_at: string;
            /**
             * @description `valid_until - start_time`, the auction's configured window length. Load-bearing when
             *     `valid_until_is_provisional` is `true`: it, not `valid_until`, is what the first bid
             *     carries forward. `null` on non-auction deals.
             */
            duration_seconds?: number | null;
            /**
             * @description Whether the auction opens later rather than immediately; `false` on fix-price sales
             *     and swaps. `true` implies the auction had not opened as of `last_updated_at`.
             *
             *     A future `start_time` therefore means two different things, and
             *     `capabilities.bid_available` reflects both:
             *       * `true` — the lot IS biddable; the first bid is what STARTS the auction,
             *         re-anchoring `start_time`/`valid_until` (see `valid_until_is_provisional`).
             *       * `false` — the lot is NOT biddable until `start_time`; a bid is rejected with exit
             *         code 44 (deal not active) and the funds are returned in a plain non-bounce
             *         message, so do not read the absence of a bounce as success.
             */
            is_deferred: boolean;
            /** Format: date-time */
            last_bid_time: string | null;
            /** Format: date-time */
            start_time: string | null;
            /**
             * @description Anti-snipe prolongation, in seconds. A bid guarantees at least this many seconds
             *     remain: the end becomes `max(current_end, bid_time + time_increment_seconds)`, a
             *     RESET rather than an extension of the existing end. Projecting
             *     `valid_until + time_increment_seconds` therefore overstates the new deadline, and the
             *     realised extension is always strictly less than the full increment — re-read
             *     `valid_until` after a bid instead of predicting it.
             *
             *     Multiple-domain auctions additionally cap the new end at the lot's LAST DOMAIN
             *     RENEWAL plus ~1 year, which can only shorten the extension.
             *
             *     Not the same number as `/marketplace/config`'s `min_time_increment`, the deploy-time
             *     floor a seller may configure. On getgems auctions below `version_index` 110 it is a
             *     synthesized default of `300`, not read from the contract. `null` on non-auction
             *     deals.
             */
            time_increment_seconds: number | null;
            /** Format: date-time */
            valid_until: string;
            /**
             * @description `true` when a deferred auction has not opened yet, in which case `valid_until` is an
             *     UPPER BOUND, not the deadline: the first bid re-anchors the window to the bid moment,
             *     keeping the DURATION and discarding the remaining lead time, so the effective end
             *     after a bid at time `T` is `T + max(duration_seconds, time_increment_seconds)` —
             *     earlier than the published `valid_until` by the whole remaining lead, which can be
             *     months. `valid_until` holds only if nobody bids before `start_time`.
             *
             *     `false` on non-auction deals, on auctions that have already opened, and on
             *     getgems/telemint auctions.
             */
            valid_until_is_provisional?: boolean;
        };
        /** @enum {string} */
        DealType: "fix_price_sale" | "auction" | "domains_swap";
        DnsRecords: {
            /** @description Free-form text. */
            description: string | null;
            /** @description Usually an image URL. */
            image: string | null;
            /** @description Newline-separated list of links. */
            links: string | null;
            /** @description Usually an image URL or a TON Storage bag id. */
            picture: string | null;
            raw: {
                [key: string]: unknown;
            };
            status: components["schemas"]["DnsRecordsStatus"];
            ton_site: string | null;
            ton_storage: string | null;
            wallet: string | null;
        };
        /**
         * @description Why the record set looks the way it does. An empty `raw` on its own is ambiguous —
         *     `empty` and `broken` both produce one — so read this before telling a user a domain
         *     has no DNS records.
         *
         *     - `empty` — the domain genuinely has no records.
         *     - `ok` — every record was read.
         *     - `partial` — read, but at least one value cell was not decodable; it appears in
         *       `raw` as the literal string `unknown_value`.
         *     - `broken` — the records could not be read at all. Most often the item's content
         *       is not the DNS content cell the domain contract stores but an ordinary
         *       off-chain-content cell (e.g. `xn--c1ad6acp.ton`); it also covers a records
         *       hashmap that fails to deserialize. `raw` is `{}` here and must NOT be presented
         *       as "no DNS records".
         * @enum {string}
         */
        DnsRecordsStatus: "empty" | "ok" | "partial" | "broken";
        /** @enum {string} */
        DnsRecordType: "wallet" | "ton_storage" | "ton_site" | "picture" | "image" | "description" | "links" | "no_records" | "broken_records";
        Domain: {
            address: components["schemas"]["AddressObject"];
            categories: string[];
            current_sale: components["schemas"]["CurrentSaleSummary"] | null;
            description: string | null;
            dns_records: components["schemas"]["DnsRecords"];
            domain_zone: components["schemas"]["DomainZoneValue"];
            /** Format: date-time */
            last_renewal_time: string;
            last_sale: components["schemas"]["LastSaleSummary"] | null;
            /** Format: date-time */
            last_updated_at: string;
            linked_wallet_address: (string & components["schemas"]["AddressObject"]) | null;
            name: string;
            name_length: number;
            owner: (string & components["schemas"]["AddressObject"]) | null;
            owner_inited: boolean;
            /** Format: date-time */
            registration_time: string | null;
            sale_address: (string & components["schemas"]["AddressObject"]) | null;
            /** @enum {string|null} */
            sale_type: "fix_price" | "auction" | "domain_swap" | null;
            status: components["schemas"]["DomainStatus"];
            /** @enum {string} */
            type: "domain";
            watchlists_count: number;
        };
        /** @enum {string} */
        DomainActionType: "primary_purchase" | "secondary_purchase" | "put_on_sale" | "cancel_sale" | "put_on_auction" | "dns_auction_bid" | "cancel_auction" | "transfer" | "renew" | "change_records" | "change_sale_price";
        /**
         * @description Everything `DomainActionType` accepts, plus the two halves of `primary_purchase`.
         *
         *     `mint_purchase` selects the primary sales of never-owned domains; `expired_purchase`
         *     selects the re-auctions of domains that expired after a year unrenewed. They are
         *     FILTER NAMES only -- a matching row is still returned with
         *     `action_type: primary_purchase` and the `expired_purchase` flag -- and asking for
         *     `primary_purchase` itself keeps returning both halves. Requesting a half narrows only
         *     the primary-purchase rows: any other type in the same request comes back untouched.
         * @enum {string}
         */
        DomainActionTypeFilter: "primary_purchase" | "mint_purchase" | "expired_purchase" | "secondary_purchase" | "put_on_sale" | "cancel_sale" | "put_on_auction" | "dns_auction_bid" | "cancel_auction" | "transfer" | "renew" | "change_records" | "change_sale_price";
        DomainEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["Domain"];
        };
        DomainLengthAnalyticsEntry: {
            /** Format: double */
            average_price_ton?: number | null;
            /** Format: double */
            floor_price_ton: number;
            on_sale_count: number;
            total_count: number;
        };
        DomainListEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: {
                items: components["schemas"]["Domain"][];
            };
            page_info: components["schemas"]["PageInfo"];
        };
        /** @enum {string} */
        DomainStateFilter: "for_primary_auction" | "for_sale" | "for_secondary_auction" | "not_for_sale" | "collection" | "expired" | "for_auction_with_bids";
        DomainStatus: {
            is_banned: boolean;
            is_expired: boolean;
            is_for_sale: boolean;
            is_on_primary_auction: boolean;
            is_on_secondary_auction: boolean;
            is_on_swap_contract: boolean;
        };
        DomainStatusAnalytics: {
            expired: number;
            expiring_in_1_day: number;
            expiring_in_7_days: number;
            not_for_sale: number;
            on_auction: number;
            on_sale: number;
        };
        /** @description One confirmed plain-domain subscription in the on-chain desired set. */
        DomainSubscription: {
            /** @description `null` for an unminted target, which has no indexed row yet. */
            domain_name: string | null;
            max_price: components["schemas"]["Money"];
            nft_address: components["schemas"]["AddressObject"];
        };
        /** @enum {string} */
        DomainZoneValue: "ton" | "t.me";
        ErrorEnvelope: {
            error: components["schemas"]["ErrorObject"];
            meta: components["schemas"]["Meta"];
            /** @enum {boolean} */
            success: false;
        };
        /**
         * @description Machine-readable failure description. Branch on `code`; `message` is human-oriented and
         *     may be reworded without notice. `details` is the only other field ever emitted, and only
         *     where the raising site attaches one.
         */
        ErrorObject: {
            /**
             * @description Stable machine-readable reason. Several codes share one HTTP status, so branch on
             *     `code` rather than the status alone:
             *     - `400` — `INVALID_ARGUMENT`
             *     - `401` — `UNAUTHORIZED` (no credential presented where one is required), `TOKEN_INVALID`, `TOKEN_EXPIRED`, `TOKEN_REVOKED`
             *     - `403` — `FORBIDDEN`, `INSUFFICIENT_SCOPE` (token lacks the required scope), `PRECONDITION_FAILED` (caller is authorized but the resource is not in an actionable state)
             *     - `404` — `NOT_FOUND`
             *     - `405` — `METHOD_NOT_ALLOWED`
             *     - `409` — `CONFLICT`
             *     - `429` — `TOO_MANY_REQUESTS`
             *     - `500` — `INTERNAL_ERROR`
             *     - `503` — `SERVICE_UNAVAILABLE`
             *
             *     The `Automation` routes add a second, finer vocabulary. Each carries the same HTTP
             *     status on every route that can raise it:
             *     - `400` — `INVALID_DOMAIN`, `INVALID_ADDRESS`, `INVALID_AMOUNT`, `INVALID_LIMITS`,
             *       `INVALID_COMMISSION`, `INVALID_DESIRED_SET` (carries `details.pointer`, an RFC 6901
             *       pointer at the offending `regexes`/`domains` entry), `TOO_MANY_DOMAINS`,
             *       `TREE_TOO_LARGE`, `PATTERN_UNBOUNDED`, `INSUFFICIENT_BALANCE` (top the contract up
             *       and re-prepare).
             *     - `404` — `NOT_DEPLOYED` (no contract for this wallet yet), `NOT_TRACKED` (the domain
             *       is not in the tracked set — use the add route instead).
             *     - `409` — `ALREADY_DEPLOYED`, `ALREADY_TRACKED`, `ACTION_IN_FLIGHT`.
             *     - `429` — `RATE_LIMITED`, the *contract's* per-window action limit rather than this
             *       API's request budget (which is `TOO_MANY_REQUESTS`). **No prepare route raises it
             *       today** — only the backend-fired withdraw does.
             *     - `503` — `CHAIN_UNAVAILABLE` (transient, retry), `EXPANSION_PENDING` (a regex in the
             *       desired set is still expanding; carries `Retry-After`) and
             *       `NOT_CONFIGURED`. `details.terminal` disambiguates: `false` means back off and
             *       retry, `true` means an operator must act and retrying will never succeed.
             * @enum {string}
             */
            code: "INVALID_ARGUMENT" | "UNAUTHORIZED" | "TOKEN_INVALID" | "TOKEN_EXPIRED" | "TOKEN_REVOKED" | "FORBIDDEN" | "INSUFFICIENT_SCOPE" | "PRECONDITION_FAILED" | "NOT_FOUND" | "METHOD_NOT_ALLOWED" | "CONFLICT" | "TOO_MANY_REQUESTS" | "INTERNAL_ERROR" | "SERVICE_UNAVAILABLE" | "NOT_CONFIGURED" | "CHAIN_UNAVAILABLE" | "EXPANSION_PENDING" | "ALREADY_DEPLOYED" | "ALREADY_TRACKED" | "ACTION_IN_FLIGHT" | "NOT_DEPLOYED" | "NOT_TRACKED" | "INSUFFICIENT_BALANCE" | "TOO_MANY_DOMAINS" | "TREE_TOO_LARGE" | "PATTERN_UNBOUNDED" | "RATE_LIMITED" | "INVALID_DOMAIN" | "INVALID_ADDRESS" | "INVALID_LIMITS" | "INVALID_AMOUNT" | "INVALID_COMMISSION" | "INVALID_DESIRED_SET";
            /**
             * @description Structured context, present only for codes that define it:
             *     `TOO_MANY_REQUESTS` — `scope` (`wallet`, `ip`, `auth`, `anonymous`, `authenticated` or `server`), `limit_rps`, `burst`,
             *     `retry_after_seconds`, `message` (`server` has no `limit_rps` and `burst`);
             *     `INSUFFICIENT_SCOPE` — `required_scope`, `granted_scopes`;
             *     `TOKEN_EXPIRED` — `expires_at`; `TOKEN_REVOKED` — `revoked_at`;
             *     `METHOD_NOT_ALLOWED` — `allowed_methods`;
             *     `INVALID_ARGUMENT` — `max_bytes` on an oversized body, `max_length` on an
             *     over-long `Idempotency-Key`, `max_expires_in_seconds` on a token TTL above the
             *     ceiling, `rejected_fields` plus `pointer` when the body named a sender the route
             *     takes from the token (all seven prepares) or repeated the domain the route takes from
             *     the path (`rejected_fields` only), and `required_shape` when the bidder add/replace
             *     body omitted `domains` or sent it as something other than a list;
             *     `INVALID_DESIRED_SET` — `pointer` (RFC 6901) and, on an oversized set,
             *     `max_desired_generators` and `supplied`;
             *     `EXPANSION_PENDING` — `pending` (the patterns this caller is waiting on),
             *     `queue_depth` (the whole global queue, other tenants included) and `terminal: false`;
             *     `NOT_CONFIGURED` / `CHAIN_UNAVAILABLE` — `terminal`;
             *     `PRECONDITION_FAILED` on the buyer routes — `club_nft_count`, `required_club_nfts`,
             *     `invest_nft_count`, `allowlisted`;
             *     `CONFLICT` from the `Idempotency-Key` layer — `reason`, either
             *     `idempotency_key_reused` (same key, different request) or `idempotency_key_in_flight`.
             */
            details?: {
                [key: string]: unknown;
            };
            message: string;
        };
        JettonPrices: {
            /**
             * Format: date-time
             * @description When this response was generated.
             */
            generated_at: string;
            /**
             * Format: date-time
             * @description Newest mtime of the two daily price-history files that back the fallback path. `null`
             *     when it is not readable.
             */
            history_files_updated_at: string | null;
            /**
             * Format: date-time
             * @description When the worker that answered this request last completed a live upstream quote
             *     fetch. `null` when it never has — the prices above are then the history-file
             *     fallback, dated by `history_files_updated_at`. Per-process, so two workers may report
             *     different timestamps for the same instant; each is the true age of what that worker
             *     served. A partial upstream outage deliberately backdates it.
             */
            source_timestamp: string | null;
            /** Format: float */
            usdt_price_ton: number;
            /** Format: float */
            web3_price_ton: number;
        };
        JettonPricesEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["JettonPrices"];
        };
        LastSaleSummary: {
            price: components["schemas"]["Money"];
            /** Format: date-time */
            time: string;
        };
        MarketCharts: {
            domains_length: {
                [key: string]: components["schemas"]["DomainLengthAnalyticsEntry"];
            };
            mints_count_in_1_year: components["schemas"]["CurrencyCountTotals"];
            mints_count_in_7_days: components["schemas"]["CurrencyCountTotals"];
            mints_count_in_30_days: components["schemas"]["CurrencyCountTotals"];
            mints_count_in_60_days: components["schemas"]["CurrencyCountTotals"];
            mints_count_in_90_days: components["schemas"]["CurrencyCountTotals"];
            mints_history: {
                TON: components["schemas"]["SalesHistoryPoint"][];
                USDT: components["schemas"]["SalesHistoryPoint"][];
                WEB3: components["schemas"]["SalesHistoryPoint"][];
            };
            mints_volume_in_1_year: components["schemas"]["CurrencyAmountTotals"];
            mints_volume_in_7_days: components["schemas"]["CurrencyAmountTotals"];
            mints_volume_in_30_days: components["schemas"]["CurrencyAmountTotals"];
            mints_volume_in_60_days: components["schemas"]["CurrencyAmountTotals"];
            mints_volume_in_90_days: components["schemas"]["CurrencyAmountTotals"];
            primary_sales_count: components["schemas"]["CurrencyCountTotals"];
            primary_sales_volume: components["schemas"]["CurrencyAmountTotals"];
            sales_count_in_1_year: components["schemas"]["CurrencyCountTotals"];
            sales_count_in_7_days: components["schemas"]["CurrencyCountTotals"];
            sales_count_in_30_days: components["schemas"]["CurrencyCountTotals"];
            sales_count_in_60_days: components["schemas"]["CurrencyCountTotals"];
            sales_count_in_90_days: components["schemas"]["CurrencyCountTotals"];
            sales_history: {
                TON: components["schemas"]["SalesHistoryPoint"][];
                USDT: components["schemas"]["SalesHistoryPoint"][];
                WEB3: components["schemas"]["SalesHistoryPoint"][];
            };
            sales_volume_in_1_year: components["schemas"]["CurrencyAmountTotals"];
            sales_volume_in_7_days: components["schemas"]["CurrencyAmountTotals"];
            sales_volume_in_30_days: components["schemas"]["CurrencyAmountTotals"];
            sales_volume_in_60_days: components["schemas"]["CurrencyAmountTotals"];
            sales_volume_in_90_days: components["schemas"]["CurrencyAmountTotals"];
            secondary_sales_count: components["schemas"]["CurrencyCountTotals"];
            secondary_sales_volume: components["schemas"]["CurrencyAmountTotals"];
            /** Format: date-time */
            snapshot_updated_at: string;
        };
        MarketChartsEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["MarketCharts"];
        };
        MarketOverview: {
            domains_count: number;
            domains_owners: number;
            domains_statuses: components["schemas"]["DomainStatusAnalytics"];
            /** Format: date-time */
            snapshot_updated_at: string;
        };
        MarketOverviewEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["MarketOverview"];
        };
        MarketParticipants: {
            buyer_address: (string & components["schemas"]["AddressObject"]) | null;
            last_bidder_address: (string & components["schemas"]["AddressObject"]) | null;
            owner_address: (string & components["schemas"]["AddressObject"]) | null;
            seller_address: (string & components["schemas"]["AddressObject"]) | null;
        };
        MarketplaceConfig: {
            address: components["schemas"]["AddressObject"];
            deploy_configs: {
                [key: string]: components["schemas"]["MarketplaceDeployConfig"];
            };
            /** Format: date-time */
            last_updated_at: string;
            name: string;
            promotion_prices: components["schemas"]["MarketplacePromotionPrices"];
            /**
             * @deprecated
             * @description **DEPRECATED — use the per-deal `pricing.bid_msg_value_overhead` and
             *     `pricing.bid_gas_value` instead.** This scalar is correct only for a webdom
             *     SINGLE-domain TON auction at the current code hash (`type: auction`,
             *     `pricing.next_min_bid.currency == "TON"`, one entry in `domain_names`, plus
             *     `marketplace.name == "webdom"` and `version_index` at or above `8` — without the
             *     last two the test also matches getgems and pre-v8 webdom rows).
             *
             *     It is wrong everywhere else: older revisions of that family deduct a different fixed
             *     amount, up to 0.11 TON; multiple-domain TON auctions scale the reserve with
             *     `domains_total` and already exceed this value at one domain;
             *     jetton-settled auctions deduct nothing from the bid and instead require TON on the
             *     transfer notification (see `pricing.bid_gas_value`); and getgems-family auctions
             *     credit `msg_value` verbatim and need no padding at all.
             */
            webdom_auction_bid_overhead: components["schemas"]["Money"];
        };
        MarketplaceConfigEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["MarketplaceConfig"];
        };
        /**
         * @description Deploy-time defaults for one contract family on the WEBDOM marketplace only — they say
         *     nothing about getgems-family or Fragment deals, which are a large share of the catalog.
         *
         *     `commission_factor*` and `max_commission*` are PRE-DISCOUNT deploy inputs: each deal
         *     freezes its own discounted copy at deploy and never tracks later changes, so read a
         *     deal's actual terms from `pricing.commission_factor` and `pricing.max_commission`.
         *     `min_time_increment*` is the floor a seller may configure, not any deal's actual
         *     anti-snipe increment (see `timing.time_increment_seconds`).
         */
        MarketplaceDeployConfig: {
            alias: string;
            code_hash: string;
            /** Format: double */
            commission_factor?: number | null;
            /** Format: double */
            commission_factor_usdt?: number | null;
            /** Format: double */
            commission_factor_web3?: number | null;
            completion_commission?: components["schemas"]["Money"] | null;
            deploy_fee: components["schemas"]["Money"];
            deploy_function_code_hash: string;
            deploy_type: string;
            max_commission?: components["schemas"]["Money"] | null;
            max_commission_usdt?: components["schemas"]["Money"] | null;
            max_commission_web3?: components["schemas"]["Money"] | null;
            min_duration?: number | null;
            min_duration_usdt?: number | null;
            min_duration_web3?: number | null;
            min_price?: components["schemas"]["Money"] | null;
            min_price_usdt?: components["schemas"]["Money"] | null;
            min_price_web3?: components["schemas"]["Money"] | null;
            min_time_increment?: number | null;
            min_time_increment_usdt?: number | null;
            min_time_increment_web3?: number | null;
        };
        MarketplacePromotionPeriodPrices: {
            colored_price: components["schemas"]["Money"];
            hot_price: components["schemas"]["Money"];
        };
        MarketplacePromotionPrices: {
            move_up_price: components["schemas"]["Money"];
            period_prices: {
                [key: string]: components["schemas"]["MarketplacePromotionPeriodPrices"];
            };
        };
        MarketRecordBase: {
            address: components["schemas"]["AddressObject"];
            domain_names: string[];
            /**
             * @description The contract's own `domains_total`; the multiple-domain families scale their per-bid
             *     TON reserve by it. May differ from `domain_names.length` while domains are still
             *     being transferred in.
             */
            domains_total?: number | null;
            /** Format: date-time */
            last_updated_at: string;
            participants: components["schemas"]["MarketParticipants"];
            /** @description Contract version, inferred from the on-chain code hash. */
            version_index: number;
        };
        /** @description What a pattern would match across the whole namespace right now. */
        MatchPreview: {
            /**
             * @description The engine actually used — the detected one when the request omitted it.
             * @enum {string}
             */
            engine: "re2" | "pcre2";
            /**
             * @description Labels matched, or `null` once the count passes the caller's leaf cap (the scan
             *     stops there). An integer or `null`, never a string — there is no `"INF"` sentinel.
             *     The cap is `limits.leaf_cap` on `GET /automation/buyer/config`.
             */
            match_count: number | null;
            pattern: string;
            /** @description A sample of matched labels, without the zone suffix. */
            sample_labels: string[];
            zone: components["schemas"]["DomainZoneValue"];
        };
        MatchPreviewEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["MatchPreview"];
        };
        Meta: {
            api_version: string;
            /**
             * @description How far behind the chain the indexer was when this response was served — a compact
             *     form of `GET /status`. Absent on errors raised before the handler runs, on
             *     `GET /status` itself, on `405` and `OPTIONS` responses, and when the deployment
             *     cannot compute it.
             */
            data_as_of?: {
                /**
                 * Format: date-time
                 * @description Chain generation time of the newest block the indexer has processed.
                 */
                chain_time: string | null;
                /** @description Wall clock minus `chain_time`, clamped at zero. */
                indexer_lag_seconds: number | null;
                state: components["schemas"]["StatusState"];
            };
            /**
             * @description `true` when this response was replayed verbatim from a stored `Idempotency-Key`
             *     record rather than freshly computed. Present only on a replay; never `false`.
             *
             *     This is the **only** signal that the payload is the original one and not a second
             *     co-signature over the same intent — which means `expiry`,
             *     `transaction_request.valid_until` are the *original*
             *     deadlines and may already have passed. A client that treats a replay as a fresh
             *     prepare will broadcast a stale cell and see it rejected. On seeing this flag,
             *     re-read the deadline before signing; if it has expired, retry with a **new**
             *     `Idempotency-Key`.
             */
            idempotent_replay?: boolean;
            /** @description Correlation id, also returned as the `X-Request-ID` header. */
            request_id: string;
        };
        /**
         * @description A currency amount, carried as a base-unit integer string plus its scale so no precision
         *     is lost, with the shifted value alongside it.
         *
         *     Every field is a string or an integer; nothing here is a float. `amount_decimal` is
         *     published precisely so a caller never writes `amount / 10 ** decimals` itself — that
         *     expression is a double in most languages, and these values routinely exceed 2^53.
         * @example {
         *       "amount": "10100000000",
         *       "decimals": 9,
         *       "currency": "TON",
         *       "amount_decimal": "10.1"
         *     }
         */
        Money: {
            /** @description Amount in the currency's smallest unit, as a decimal integer string. */
            amount: string;
            /**
             * @description `amount` shifted by `decimals`, as an exact decimal **string** — never a number.
             *     Trailing zeros are trimmed and an integral value carries no decimal point, so
             *     `10100000000` at 9 decimals is `"10.1"` and `11000000000` is `"11"`. Never
             *     scientific notation. Parse it with a decimal type if you intend to do arithmetic
             *     on it; `amount` + `decimals` remain the canonical pair.
             * @example 10.1
             */
            amount_decimal: string;
            currency: components["schemas"]["CurrencyCode"];
            /** @description Decimal places between the base unit and the major unit. */
            decimals: number;
        };
        MultipleOfferContract: components["schemas"]["OfferContractBase"] & {
            /**
             * @description Every settlement currency present across this offer's rows. More than one entry
             *     means `pricing.price` is not attributable to an arbitrary name; mixed-currency
             *     offers are routine.
             */
            distinct_currencies?: components["schemas"]["CurrencyCode"][];
            /** @enum {string} */
            offer_type: "multiple_offer";
            /**
             * @description The subset of `domain_names` the contract would accept right now — unsold,
             *     unexpired on that domain's OWN expiry, and funded in that domain's OWN currency.
             *     `domain_names` also lists names whose sale would be rejected.
             */
            sellable_domain_names?: string[];
        } & {
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            offer_type: "MultipleOfferContract";
        };
        MyOffers: {
            /** Format: date-time */
            generated_at: string;
            incoming: components["schemas"]["Offer"][];
            outgoing: components["schemas"]["Offer"][];
        };
        MyOffersEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["MyOffers"];
        };
        /**
         * @description An amount in nanoton (1 TON = 10^9 nanoton) as a decimal integer string. Sent as a string
         *     because these values routinely exceed what a double can hold exactly. A JSON integer is
         *     also accepted on input; a float or a boolean is not, and is rejected as `INVALID_AMOUNT`.
         * @example 100000000000
         */
        NanotonAmount: string;
        Nft: {
            /** @description Item contract address, bounceable form. */
            address: string;
            /** @description Collection contract address. */
            collection_address: string;
            current_sale: components["schemas"]["NftCurrentSaleSummary"] | null;
            /** @description 0-based index within the TON DNS Club collection. */
            index: number;
            last_sale: components["schemas"]["NftLastSaleSummary"] | null;
            /** Format: date-time */
            last_updated_at: string | null;
            /** @description Display name, for example `TON DNS Club #10`. */
            name: string;
            /** @description 1-based display number, equal to `index + 1`. */
            number: number;
            owner: (string & components["schemas"]["AddressObject"]) | null;
            owner_inited: boolean;
            sale_address: (string & components["schemas"]["AddressObject"]) | null;
            /** @enum {string|null} */
            sale_type: "fix_price" | "auction" | "domain_swap" | null;
            status: components["schemas"]["NftStatus"];
            /** @enum {string} */
            type: "club_nft";
        };
        /**
         * @description Action type of a TON DNS Club NFT transaction. `primary_purchase` is the mint itself,
         *     sold through a minter contract; the collection is fully minted, so no new ones occur.
         *     `revenue_claim` is the holder collecting the item's revenue share: the NFT goes to the
         *     RevenueDistributor and comes straight back, and that round trip is one row (the
         *     transfer in); the return is not a separate `transfer`.
         * @enum {string}
         */
        NftActionType: "primary_purchase" | "secondary_purchase" | "put_on_sale" | "cancel_sale" | "put_on_auction" | "auction_bid" | "cancel_auction" | "transfer" | "change_sale_price" | "revenue_claim";
        NftCurrentSaleSummary: {
            address: components["schemas"]["AddressObject"];
            /** Format: date-time */
            created_at: string | null;
            /** @enum {string} */
            deal_type: "fix_price_sale" | "auction" | "domains_swap";
            marketplace: {
                address: components["schemas"]["AddressObject"];
                name: string;
            };
            price: components["schemas"]["Money"] | null;
            /** Format: date-time */
            valid_until: string | null;
        };
        NftEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["Nft"];
        };
        NftLastSaleSummary: {
            price: components["schemas"]["Money"] | null;
            price_ton: components["schemas"]["Money"] | null;
            /** Format: date-time */
            time: string | null;
        };
        NftListEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: {
                items: components["schemas"]["Nft"][];
            };
            page_info: components["schemas"]["PageInfo"];
        };
        NftStatus: {
            is_for_sale: boolean;
            is_not_for_sale: boolean;
            is_on_auction: boolean;
            is_on_swap_contract: boolean;
        };
        /** @enum {string} */
        NftStatusFilter: "for_sale" | "on_auction" | "not_for_sale" | "on_swap";
        NftTransaction: {
            action_type: components["schemas"]["NftActionType"];
            actors: components["schemas"]["TransactionActors"];
            block_ref: string | null;
            deal_address: (string & components["schemas"]["AddressObject"]) | null;
            is_webdom: boolean;
            lt: string;
            nft_address: string | null;
            nft_index: number | null;
            nft_name: string | null;
            nft_number: number | null;
            other_info: components["schemas"]["TransactionOtherInfo"];
            price: components["schemas"]["Money"] | null;
            /** Format: date-time */
            timestamp: string | null;
            tx_hash: string;
            /** @enum {string} */
            type: "club_nft_transaction";
        };
        NftTransactionListEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: {
                items: components["schemas"]["NftTransaction"][];
            };
            page_info: components["schemas"]["PageInfo"];
        };
        Offer: components["schemas"]["PurchaseOfferContract"] | components["schemas"]["MultipleOfferContract"];
        OfferCapabilities: {
            cancellation_available: boolean;
            /**
             * @description On a `purchase_offer`, whether the offer would accept the domain right now.
             *
             *     On a `multiple_offer`, whether AT LEAST ONE domain on the offer is sellable — NOT
             *     that any given name in `domain_names` is. Each domain is funded and expires
             *     independently, so an offer can be `true` here and still reject a specific domain,
             *     returning the NFT. Use `sellable_domain_names` or `GET /offers/best?domain=` for a
             *     per-domain answer.
             */
            sale_available: boolean;
        };
        OfferContractBase: components["schemas"]["MarketRecordBase"] & {
            capabilities: components["schemas"]["OfferCapabilities"];
            pricing: components["schemas"]["OfferPricing"];
            state: components["schemas"]["OfferState"];
            timing: components["schemas"]["OfferTiming"];
        };
        OfferEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["Offer"];
        };
        OfferPricing: {
            /**
             * @description Marketplace commission on a per-domain `multiple_offer` row, in that row's own
             *     currency. The offer MAKER funds it ON TOP OF the price — the offer's balance is
             *     debited `price + commission`, and a sale against a balance covering only `price` is
             *     rejected with the NFT returned. Present only on per-domain rows; `null` on the
             *     aggregated offer record and on `purchase_offer`s.
             */
            commission?: components["schemas"]["Money"] | null;
            /**
             * @description For a `purchase_offer`, the offered amount. For a `multiple_offer`, the price of a
             *     REPRESENTATIVE row — the highest-valued active listing, or the latest-expiring row
             *     when none is active — and NOT attributable to any particular name in `domain_names`:
             *     each domain carries its own price, currency and expiry, and one offer routinely mixes
             *     currencies (see `distinct_currencies`). Use `GET /offers/best?domain=` for a
             *     per-domain answer. `null` only when the multiple offer has no rows at all.
             */
            price: components["schemas"]["Money"] | null;
            /**
             * @description The seller's outstanding counterproposal on a `purchase_offer`, in the offer's own
             *     currency. Decisive, not informational: raising the offer's price to at least this
             *     value EXECUTES the purchase immediately at that price rather than merely bidding it
             *     up, and any price change made while a counterproposal stands costs an extra 0.05 TON
             *     to the marketplace.
             *
             *     `null` when no counterproposal stands, and always `null` on `multiple_offer`s and on
             *     getgems offers.
             */
            seller_price?: components["schemas"]["Money"] | null;
        };
        /** @enum {string} */
        OfferState: "active" | "completed" | "cancelled" | "inactive";
        OfferTiming: {
            /** Format: date-time */
            created_at: string | null;
            /** Format: date-time */
            valid_until: string;
        };
        /** @enum {string} */
        OfferType: "purchase_offer" | "multiple_offer";
        /**
         * @example {
         *       "next_cursor": null,
         *       "has_more": false
         *     }
         */
        PageInfo: {
            /** @description `true` when another page is available for the same query and ordering. */
            has_more: boolean;
            /** @description Continuation token for the next page. `null` when there is no next page. */
            next_cursor: string | null;
        };
        /**
         * @description The fields every prepare response carries, in the order the server emits them:
         *     `transaction_request`, `binding`, `completion`, `expiry`.
         *
         *     `expiry` and `transaction_request.valid_until` are **one instant in two encodings** —
         *     ISO-8601 on the first, a unix integer on the second because that is what a wallet
         *     compares against its clock.
         */
        PrepareBase: {
            /**
             * @description The wallet this payload was signed for and what stops it being replayed. Read
             *     `binding.nonce`: `null` means the deadline is the only replay protection there is.
             */
            binding: components["schemas"]["PrepareBinding"];
            completion: components["schemas"]["Completion"];
            /**
             * Format: date-time
             * @description When this co-signature goes stale and the request must be re-prepared.
             */
            expiry: string;
            transaction_request: components["schemas"]["TransactionRequest"];
        };
        /**
         * @description Which wallet this payload was signed for and what stops it being replayed. Emitted by
         *     all seven `*\/prepare` routes, between `transaction_request` and `completion`.
         *
         *     **`nonce` is the field to read.** Non-null means the signed cell embeds a strict-equality
         *     contract counter, so re-broadcasting is rejected on chain. A **`null` nonce means the
         *     top-level `expiry` is the *only* protection**, because the target contract exposes no
         *     counter to bind to — re-broadcasting a deadline-only payload before it
         *     **executes twice**. Broadcast once, then poll `completion`.
         */
        PrepareBinding: {
            /**
             * @description The contract counter this payload is pinned to, or `null`. Non-null on exactly the
             *     three co-signed **bidder** writes — add, replace and update — which embed a
             *     strict-equality `intSeqno` in the signed cell. `null` on **both deploys** (no
             *     contract yet) and **both buyer writes** (the Autobuyer exposes no seqno at all);
             *     those four are bound by the top-level `expiry` alone.
             */
            nonce: {
                /**
                 * @description Which counter. Only `int_seqno` exists today.
                 * @enum {string}
                 */
                kind: "int_seqno";
                /**
                 * Format: int64
                 * @description The counter value the signature commits to — the same number the response
                 *     publishes as `int_seqno`, and the one `completion.satisfied_when` tests
                 *     advancing past.
                 */
                value: number;
            } | null;
            /**
             * @description The wallet this payload was signed for, taken from the access token and never from the
             *     request body. Rendered **non-bounceable** (`UQ…`); every other address on these routes
             *     is a contract and is bounceable (`EQ…`).
             */
            wallet_address: components["schemas"]["AddressObject"];
        };
        PurchaseOfferContract: components["schemas"]["OfferContractBase"] & {
            /** @enum {string} */
            offer_type: "purchase_offer";
        } & {
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            offer_type: "PurchaseOfferContract";
        };
        /**
         * @description Expansion state of the pattern backing a subscription. `pending` — still being expanded;
         *     `ready` — expanded and matching; `failed` — the tree still holds leaves for this
         *     subscription but the pattern will never match again, and `failure_reason` says why.
         * @enum {string}
         */
        RegexExpansionStatus: "pending" | "ready" | "failed";
        /** @description One confirmed regex subscription in the on-chain desired set. */
        RegexSubscription: {
            /** @enum {string} */
            engine: "re2" | "pcre2";
            expansion_status: (string & components["schemas"]["RegexExpansionStatus"]) | null;
            /** @description Set when `expansion_status` is `failed`. */
            failure_reason: string | null;
            /** @description `null` until the pattern has been expanded at least once. */
            leaf_count: number | null;
            /** @description Price cap this subscription will buy up to. */
            max_price: components["schemas"]["Money"];
            pattern: string;
            /** @description The spelling every other endpoint on this API takes and returns. */
            zone: components["schemas"]["DomainZoneValue"];
        };
        ResolveEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["ResolveResult"];
        };
        ResolveResult: {
            /** Format: date-time */
            last_updated_at: string;
            /** @description Resolved wallet. `null` when the domain exists but has no linked wallet or wallet DNS record. */
            resolved_wallet_address: (string & components["schemas"]["AddressObject"]) | null;
        };
        SalesHistoryPoint: {
            count: number;
            /** Format: date */
            date: string;
            volume_ton: components["schemas"]["Money"];
            volume_usdt: components["schemas"]["Money"];
            volume_web3: components["schemas"]["Money"];
        };
        Status: {
            /** @description Age of the snapshot served to you. Zero on the request that built it. */
            cache_age_seconds: number;
            /**
             * Format: date-time
             * @description When this snapshot was built, `cache_age_seconds` before it was served to you.
             */
            checked_at: string;
            indexer: components["schemas"]["StatusIndexer"];
            issues: components["schemas"]["StatusIssue"][];
            /** @description Worst of the indexer, the update queues and every subsystem. Only `ok`, `degraded` or `stale` here. */
            state: components["schemas"]["StatusState"];
            /**
             * @description Per-surface freshness, keyed by `domains`, `deals`, `nfts`, `analytics`,
             *     `top_sales`, `user_stats` and `jetton_prices`.
             */
            subsystems: {
                [key: string]: components["schemas"]["StatusSubsystem"];
            };
            thresholds: components["schemas"]["StatusThresholds"];
            update_queues: components["schemas"]["StatusUpdateQueues"];
        };
        StatusEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["Status"];
        };
        /**
         * @description Advisory heartbeat from the block scanner: it distinguishes "alive but wedged" (present,
         *     large `stalled_for_seconds`) from "dead" (absent). A missing heartbeat alone is not an
         *     outage — the indexed block tip stays authoritative.
         */
        StatusHeartbeat: {
            /** @description Seconds since the heartbeat was published. `null` when no heartbeat was readable. */
            age_seconds: number | null;
            present: boolean;
            /** @description How long the scanner has reported no forward progress. */
            stalled_for_seconds: number | null;
        };
        /** @description Newest fully processed masterchain reference block. */
        StatusIndexedBlock: {
            /**
             * Format: date-time
             * @description Generation time on chain, not the time it was indexed.
             */
            chain_time: string | null;
            ref_mc_seqno: number | null;
        };
        /**
         * @description How far behind the chain the indexer is. `lag_seconds` comes from the indexed block tip;
         *     `chain_head_seqno` comes from the heartbeat and is `null` without one; the block gap is
         *     `chain_head_seqno - indexer_position_seqno`.
         */
        StatusIndexer: {
            chain_head_seqno: number | null;
            heartbeat: components["schemas"]["StatusHeartbeat"];
            indexer_position_seqno: number | null;
            /** @description Wall clock minus the newest processed block's chain time. Clamped at zero. */
            lag_seconds: number | null;
            last_indexed_block: components["schemas"]["StatusIndexedBlock"];
            state: components["schemas"]["StatusState"];
            /** @description Indexed shard blocks not yet processed. */
            unprocessed_blocks: number | null;
        };
        /** @description One reason the reported state is not `ok`. The list is empty when everything is healthy. */
        StatusIssue: {
            /**
             * @description Machine-readable reason: `INDEXER_LAG_HIGH`, `INDEXER_LAG_BLOCKS_HIGH`,
             *     `INDEXER_HEARTBEAT_STALE`, `INDEXER_SCANNER_STALLED`, `INDEXER_STATUS_UNAVAILABLE`,
             *     `HEARTBEAT_UNAVAILABLE`, `DATABASE_UNAVAILABLE`, `QUEUE_BACKLOG_OLD`,
             *     `QUEUE_DEPTH_HIGH`, `QUEUES_UNAVAILABLE`, `SNAPSHOT_STALE`, `SNAPSHOT_UNAVAILABLE`,
             *     `STATISTICS_FILE_MALFORMED`, `STATISTICS_FILE_UNAVAILABLE`,
             *     `TOP_SALES_FILE_UNAVAILABLE`, `USER_STATS_SNAPSHOT_UNAVAILABLE` or
             *     `JETTON_PRICES_UNAVAILABLE`. The list is not closed — treat an unrecognized code as
             *     a generic degradation of `subsystem`.
             */
            code: string;
            /** @description Measured value that tripped the threshold. `null` for availability issues. */
            observed: number | null;
            /** @description Dotted path of the thing at fault, e.g. `indexer` or `update_queues.domains`. */
            subsystem: string;
            /** @description Threshold the observed value crossed. `null` when the issue is not threshold-based. */
            threshold: number | null;
            /** @description Unit of `observed` and `threshold` — `seconds`, `blocks` or `items`. `null` when both are `null`. */
            unit: string | null;
        };
        /**
         * @description One update queue. Read depth together with age: a large queue draining in seconds is
         *     healthy, while three items enqueued minutes ago means the consumer is wedged.
         */
        StatusQueue: {
            depth: number;
            /**
             * Format: date-time
             * @description Enqueue time of the oldest pending item. `null` when the queue is empty.
             */
            oldest_enqueued_at: string | null;
        };
        /**
         * @description Freshness verdict for one part of the data plane. `unknown` means the source could not
         *     be read at all and is never evidence of health; rolled up, it counts as `degraded`.
         * @enum {string}
         */
        StatusState: "ok" | "degraded" | "stale" | "unknown";
        /**
         * @description Freshness of one read surface. For chain-backed surfaces `as_of` is the worse of the
         *     indexed chain tip and the oldest event accepted but not yet applied.
         */
        StatusSubsystem: {
            /** Format: date-time */
            as_of: string | null;
            state: components["schemas"]["StatusState"];
        };
        /**
         * @description The deployment-configurable values this report compared against, echoed so a client need
         *     not hardcode its own limits.
         */
        StatusThresholds: {
            analytics_max_age_seconds: number;
            heartbeat_max_age_seconds: number;
            indexer_lag_degraded_blocks: number;
            indexer_lag_degraded_seconds: number;
            indexer_lag_stale_seconds: number;
            jetton_prices_max_age_seconds: number;
            queue_age_degraded_seconds: number;
            queue_depth_degraded: number;
            /**
             * @description How long the scanner may report no forward progress before `INDEXER_SCANNER_STALLED`
             *     is raised. Distinct from `heartbeat_max_age_seconds`: a wedged scanner keeps
             *     publishing a fresh heartbeat, so only `heartbeat.stalled_for_seconds` catches it.
             */
            scanner_stalled_degraded_seconds: number;
            user_stats_max_age_seconds: number;
        };
        StatusUpdateQueues: {
            /** @description Items parked after repeated failures. Excluded from `state`. */
            dead_letter_depth: number | null;
            /** @description Keyed by queue name — `domains`, `deals`, `marketplace`, `club`, `invest`. Empty when unreadable. */
            queues: {
                [key: string]: components["schemas"]["StatusQueue"];
            };
            retrying_items: number | null;
            state: components["schemas"]["StatusState"];
        };
        /**
         * @description A bearer token described without disclosing it. No `active` flag and no
         *     `expires_in_seconds`: both were computable from `expires_at` + `revoked_at` here, and
         *     both went stale the instant they were serialized.
         */
        TokenIntrospection: {
            /**
             * Format: date-time
             * @description When this token stops being accepted. `null` means it does not expire.
             */
            expires_at: string | null;
            /** Format: date-time */
            issued_at: string;
            /** @description Operator-supplied label, or `null`. */
            label: string | null;
            /**
             * Format: date-time
             * @description `null` until the token authenticates a request.
             */
            last_used_at: string | null;
            /**
             * Format: date-time
             * @description `null` for a token that has not been revoked.
             */
            revoked_at: string | null;
            /** @description Capabilities granted at mint time. Fixed for the life of the token. */
            scopes: ("read" | "automation")[];
            /** Format: uuid */
            token_id: string;
            /** @description The wallet this token was minted for. */
            wallet_address: components["schemas"]["AddressObject"];
        };
        TokenIntrospectionEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["TokenIntrospection"];
        };
        TokenRevocationEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["TokenRevocationResult"];
        };
        TokenRevocationResult: {
            revoked: boolean;
            /** Format: date-time */
            revoked_at: string;
        };
        TonProofChallenge: {
            /** Format: uuid */
            challenge_id: string;
            /** Format: date-time */
            expires_at: string;
            /** Format: date-time */
            issued_at: string;
            payload: string;
            /**
             * @description Scopes the token minted from this challenge will carry — the resolved list, not the
             *     list that was asked for. Echoed here so a scope the deployment does not grant is
             *     visible before the wallet signs, rather than as a `403` on the first call that needs
             *     it. This list is frozen for the life of the token it mints.
             */
            requested_scopes: ("read" | "automation")[];
        };
        TonProofChallengeEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["TonProofChallenge"];
        };
        TonProofDomain: {
            lengthBytes: number;
            value: string;
        };
        TonProofProof: {
            domain: components["schemas"]["TonProofDomain"];
            payload: string;
            /** @description Base64-encoded TON Proof signature. */
            signature: string;
            state_init?: string | null;
            timestamp: number;
        };
        TonProofTokenExchangeRequest: {
            /** Format: uuid */
            challenge_id: string;
            /** @description Token TTL. The server default is used when omitted. */
            expires_in_seconds?: number | null;
            proof: components["schemas"]["TonProofProof"];
            wallet_address: components["schemas"]["AddressObject"];
            /** @description Hex-encoded wallet public key. */
            wallet_public_key: string;
        };
        TopSaleEntry: {
            buyer_address: (string & components["schemas"]["AddressObject"]) | null;
            buyer_nickname: string | null;
            domain_name: string;
            price_native: components["schemas"]["Money"];
            /** @description Normalized TON value in base units. */
            price_ton_normalized: string;
            /** @description Normalized USDT value in base units. */
            price_usdt_normalized: string | null;
            /** @description Normalized WEB3 value in base units. */
            price_web3_normalized: string | null;
            seller_address: (string & components["schemas"]["AddressObject"]) | null;
            seller_nickname: string | null;
            tx_hash: string;
            /** Format: date-time */
            tx_timestamp: string;
        };
        TopSaleListEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: {
                items: components["schemas"]["TopSaleEntry"][];
                limit: number;
                offset: number;
                /** Format: date-time */
                snapshot_updated_at: string;
                total_results: number;
            };
        };
        Transaction: {
            action_type: components["schemas"]["DomainActionType"];
            actors: components["schemas"]["TransactionActors"];
            block_ref: string | null;
            deal_address: (string & components["schemas"]["AddressObject"]) | null;
            domain_name: string | null;
            /**
             * @description `.ton` only, and meaningful on `primary_purchase` (and on the `dns_auction_bid`
             *     rows of the same auction). `true` marks the re-auction of a domain that went a
             *     full year unrenewed: anyone may then send `op::dns_balance_release`, which zeroes
             *     the owner and opens a one-week auction. `false` is the mint of a never-owned
             *     domain, sold by the collection in a one-hour auction.
             *
             *     Both settle as `action_type: primary_purchase` with the DNS collection as the
             *     seller and no previous owner, so this flag is the only thing that tells them
             *     apart. It is published as a field rather than a new action type deliberately --
             *     clients matching on `action_type` keep working unchanged.
             */
            expired_purchase: boolean;
            is_webdom: boolean;
            lt: string;
            other_info: components["schemas"]["TransactionOtherInfo"];
            price: components["schemas"]["Money"] | null;
            /** Format: date-time */
            timestamp: string;
            tx_hash: string;
            /** @enum {string} */
            type: "transaction";
        };
        TransactionActors: {
            bidder_address: (string & components["schemas"]["AddressObject"]) | null;
            buyer_address: (string & components["schemas"]["AddressObject"]) | null;
            new_owner_address: (string & components["schemas"]["AddressObject"]) | null;
            prev_owner_address: (string & components["schemas"]["AddressObject"]) | null;
            seller_address: (string & components["schemas"]["AddressObject"]) | null;
        };
        TransactionListEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: {
                items: components["schemas"]["Transaction"][];
            };
            page_info: components["schemas"]["PageInfo"];
        };
        TransactionMessage: {
            /**
             * @description The message destination as a plain 48-character friendly string, exactly like every
             *     other address on this API — **not** an object. Always bounceable (`EQ…`): the
             *     Deployer on the two deploys, the Autobidder/Autobuyer itself on the five co-signed
             *     writes.
             */
            address: components["schemas"]["AddressObject"];
            /**
             * @description Value to attach to the message. Always denominated in **TON** on all seven prepares,
             *     and never `null`.
             */
            amount: components["schemas"]["Money"];
            /** @description Base64-encoded BOC of the message body. */
            payload: string;
            /**
             * @description Base64 BOC state init, or `null`. `null` on all seven current prepares: the two
             *     deploys send an internal message to a Deployer contract rather than to an
             *     uninitialised account, and the co-signed writes target a contract that is already
             *     live.
             */
            state_init: string | null;
        };
        /**
         * @description Action-specific detail decoded from the transaction. Every property is optional and
         *     present only when the action that produced the row carried it, so `other_info` is
         *     frequently `{}` — on a plain transfer, for instance.
         *
         *     A Money-valued or timestamp property is `null` rather than absent when the value could
         *     not be scaled or decoded.
         */
        TransactionOtherInfo: {
            /** @description Single `{record_key: value}` entry added by a `change_records` action. */
            added_record?: {
                [key: string]: unknown;
            };
            /** @description Set on the `dns_auction_bid` row that opened the auction. */
            auction_started?: boolean;
            /** @description Whether a tracked webdom auto-bidder placed the bid. */
            auto_bid?: boolean;
            /** @description Auto-bidder contract. Present only when `auto_bid` is true. */
            auto_bidder_address?: string & components["schemas"]["AddressObject"];
            /** @description Whether a tracked webdom auto-buyer executed the purchase. */
            auto_buy?: boolean;
            /** @description Auto-buyer contract. Present only when `auto_buy` is true. */
            auto_buyer_address?: string & components["schemas"]["AddressObject"];
            /**
             * @description The bid the item actually REGISTERED on a `dns_auction_bid`, which is the basis for
             *     the next bid's threshold. The only amount such a row carries; the top-level `price`
             *     mirrors it when no normalized sale price exists.
             *
             *     On auction-OPENING rows (`auction_started: true`) this is the value the item
             *     received, which sits slightly BELOW the amount the bidder sent to the collection —
             *     the collection forwards it with fees deducted. The registered value is what governs
             *     the ladder.
             */
            bid_value?: components["schemas"]["Money"] | null;
            /**
             * @description Marketplace commission withheld from a completed sale, in the sale's own currency.
             *     Absent when the decoded value fell outside `0 .. price` and was therefore suppressed.
             */
            commission?: components["schemas"]["Money"] | null;
            /**
             * Format: date-time
             * @description Auction closing time as known when this action occurred.
             */
            end_time?: string | null;
            /**
             * Format: date-time
             * @description Listing expiry, from the deal's `valid_until`.
             */
            expiration_at?: string | null;
            /** @description Whether the deal covers more than one NFT. */
            is_collection?: boolean;
            marketplace_address?: (string & components["schemas"]["AddressObject"]) | null;
            /** @description Lower-cased marketplace name, for example `webdom`, `getgems` or `fragment`. */
            marketplace_name?: string | null;
            /**
             * @description Instant-buy price configured on `put_on_auction`. `0` means "no instant buy" —
             *     webdom's on-chain max-coins sentinel for that case is normalized to `0` here, so one
             *     convention covers webdom, Fragment, Getgems and Marketapp rows alike.
             */
            max_bid?: components["schemas"]["Money"] | null;
            /** @description Opening bid configured on `put_on_auction`. */
            min_bid?: components["schemas"]["Money"] | null;
            /**
             * Format: double
             * @description Multiplicative bid step of a `.t.me` auction, for example `1.05` for +5%. The
             *     relative term ONLY: the rule is
             *     `max(last_bid + 1 TON, ceil(last_bid * min_bid_increment))` with the ceiling taken on
             *     NANOTONS, a bid below it throws exit code 211, and the 1 TON floor dominates below
             *     ~20 TON at a 5% step, so `last_bid * min_bid_increment` alone understates the next
             *     legal bid on cheap lots.
             *
             *     For a LIVE auction use the domain's `current_sale.price`, which is already the
             *     authoritative next rung; this field is for reconstructing a ladder from history.
             *     `.t.me` only — `.ton` primary auctions have no absolute step.
             */
            min_bid_increment?: number;
            /** @description Full DNS record set written by a `change_records` action, verbatim. */
            new_records?: {
                [key: string]: unknown;
            } | string;
            /** @description Price after a `change_sale_price` action. */
            next_price?: components["schemas"]["Money"] | null;
            /** @description Whether the ownership change was settled through an offer contract. */
            offer?: boolean;
            /** @description Price before a `change_sale_price` action. */
            previous_price?: components["schemas"]["Money"] | null;
            proxy_transfer?: boolean;
            /** @description Record keys removed by a `change_records` action. */
            removed_record?: string[];
            /**
             * Format: date-time
             * @description Auction opening time, for a deferred auction.
             */
            start_time?: string | null;
            /**
             * @description Anti-snipe prolongation, in seconds. A bid RESETS the auction end to
             *     `bid_time + this value` rather than adding it to the previous end, so the realised
             *     extension is always less than this number.
             */
            time_increment?: number;
        };
        /**
         * @description A TonConnect-shaped, **unsigned by the wallet and unbroadcast** transaction request,
         *     returned by all seven `*\/prepare` routes: the agent signs it and sends it with its own
         *     wallet tooling.
         *
         *     `amount` is a `Money` object and `state_init` is snake_case, unlike TonConnect's own
         *     spellings; a TonConnect client adapts them at the edge.
         */
        TransactionRequest: {
            /** @description Always exactly one message today; an array because that is TonConnect's shape. */
            messages: components["schemas"]["TransactionMessage"][];
            /**
             * Format: int64
             * @description Unix timestamp after which the co-signature is worthless, mirroring TonConnect's own
             *     `validUntil`. The same instant appears as the ISO-8601 `expiry` at the top of every
             *     prepare response.
             */
            valid_until: number;
        };
        /**
         * @description What the Merkle tree this prepare built actually contains. Because the dry run and the
         *     prepare are one call, this describes **the very tree being signed**, not an estimate a
         *     mint or a de-listing could have invalidated in between.
         */
        TreePreview: {
            /** @description Leaves in the built tree. */
            leaf_count: number | null;
            /** @description A sample of the matched NFT item addresses. */
            sample: components["schemas"]["AddressObject"][];
        };
        User: {
            address: components["schemas"]["AddressObject"];
            avatar_url: string | null;
            last_linked_domain: string | null;
            link: string | null;
            nickname: string | null;
            stats: components["schemas"]["UserSearchStats"];
        };
        UserEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["UserProfile"];
        };
        UserListEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: {
                items: components["schemas"]["User"][];
            };
            page_info: components["schemas"]["PageInfo"];
        };
        /**
         * @description Public user profile. Viewer-dependent fields resolve against the authenticated caller;
         *     see `GET /users/{address}` for what an unauthenticated caller gets.
         */
        UserProfile: {
            address: components["schemas"]["AddressObject"];
            profile: components["schemas"]["UserProfileIdentity"];
            stats_by_zone: components["schemas"]["UserProfileStatsByZone"];
            /** @description Present in every response; `null` unless the caller is authenticated as this address, and also `null` for such a caller with no subscription. */
            subscription: components["schemas"]["UserSubscription"] | null;
            summary: components["schemas"]["UserProfileSummary"];
            viewer_context: components["schemas"]["UserProfileViewerContext"];
        };
        UserProfileIdentity: {
            avatar_url: string | null;
            /** Format: date-time */
            created_at: string;
            last_linked_domain: string | null;
            link: string | null;
            nickname: string | null;
        };
        UserProfileRankings: {
            domains_count: number | null;
            primary_purchases_count: number | null;
            primary_purchases_volume: number | null;
            sales_count: number | null;
            sales_volume: number | null;
            secondary_purchases_count: number | null;
            secondary_purchases_volume: number | null;
            total_purchases_volume: number | null;
        };
        /** @description Statistics split by zone: `all`, `ton` (`.ton` domains) and `tme` (Telegram usernames). */
        UserProfileStatsByZone: {
            all: components["schemas"]["UserZoneStats"];
            tme: components["schemas"]["UserZoneStats"];
            ton: components["schemas"]["UserZoneStats"];
        };
        UserProfileSummary: {
            domains_on_auction_count: number;
            domains_on_sale_count: number;
            rankings: components["schemas"]["UserProfileRankings"];
        };
        UserProfileViewerContext: {
            is_owner: boolean;
            is_watching: boolean;
        };
        UserRankingEntry: {
            rating_value: number;
            user: components["schemas"]["User"];
        };
        UserRankingEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: {
                /**
                 * Format: date-time
                 * @description When this envelope was built. It does not describe the numbers — use
                 *     `snapshot_updated_at`.
                 */
                generated_at: string;
                /**
                 * @description Whether the age of `snapshot_updated_at` has crossed the freshness threshold
                 *     echoed as `thresholds.user_stats_max_age_seconds` by `GET /status`. `null`
                 *     when the age is unknown.
                 */
                is_stale: boolean | null;
                items: components["schemas"]["UserRankingEntry"][];
                /**
                 * Format: date-time
                 * @description When the user-stats these rankings read from were last rewritten — the honest
                 *     "as of" for every `rating_value` below. May fall back to a conservative lower
                 *     bound that can only over-report age. `null` when unreadable.
                 */
                snapshot_updated_at: string | null;
            };
        };
        UserSearchStats: {
            domains_count: number;
            primary_purchase_volume: components["schemas"]["Money"] | null;
            primary_purchases_count: number;
            sales_count: number;
            secondary_purchase_volume: components["schemas"]["Money"] | null;
            secondary_purchases_count: number;
            total_sale_volume: components["schemas"]["Money"] | null;
        };
        UserSubscription: {
            /** Format: date-time */
            end_at: string | null;
            /** @enum {string} */
            level: "free" | "premium" | "nft";
        };
        UserTopDeal: {
            domain_name: string;
            price_ton: number;
            tx_hash: string;
        } | null;
        UserZoneStats: {
            domains_count: number;
            domains_count_by_length: {
                [key: string]: number;
            };
            estimated_value_ton: number | null;
            most_expensive_purchase: components["schemas"]["UserTopDeal"];
            most_expensive_sale: components["schemas"]["UserTopDeal"];
            primary_purchases_count: number;
            primary_purchases_volume_ton: number;
            sales_count: number;
            sales_volume_ton: number;
            secondary_purchases_count: number;
            secondary_purchases_volume_ton: number;
        };
    };
    responses: {
        /** @description Invalid request parameters or payload */
        BadRequest: {
            headers: {
                "X-Request-ID": components["headers"]["RequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ErrorEnvelope"];
            };
        };
        /**
         * @description The request collides with state that already exists. `error.code` names which:
         *     `ALREADY_DEPLOYED`, `ALREADY_TRACKED`, `ACTION_IN_FLIGHT`, or `CONFLICT` from the
         *     `Idempotency-Key` layer. For the first three, re-read the corresponding `GET` before
         *     retrying — a blind retry of the same request will collide again.
         *
         *     A `CONFLICT` from the idempotency layer carries `details.reason`:
         *     `idempotency_key_reused` (same key, different request — **change the key**, not the body)
         *     or `idempotency_key_in_flight` (the identical request is already running — **re-send it
         *     under the same key** rather than minting a new one). See the `Idempotency-Key` parameter.
         */
        Conflict: {
            headers: {
                "X-Request-ID": components["headers"]["RequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ErrorEnvelope"];
            };
        };
        /**
         * @description The credential is valid but the call is not allowed. `error.code` distinguishes the
         *     cases: `INSUFFICIENT_SCOPE` (the token was minted without the scope this route needs —
         *     scopes cannot be added to an existing token, mint a new one via
         *     `GET /auth/ton-proof/payload?scopes=…`), `PRECONDITION_FAILED` (the caller is authorized
         *     but a state precondition fails — on the auto-buy routes, too few TON DNS Club NFTs and no
         *     invest NFT, with `details.club_nft_count`, `details.required_club_nfts` and
         *     `details.invest_nft_count`), or `FORBIDDEN`.
         */
        Forbidden: {
            headers: {
                "X-Request-ID": components["headers"]["RequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ErrorEnvelope"];
            };
        };
        /** @description Internal server error */
        InternalError: {
            headers: {
                "X-Request-ID": components["headers"]["RequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ErrorEnvelope"];
            };
        };
        /**
         * @description HTTP method not supported by this route. `error.details.allowed_methods` lists the
         *     supported verbs.
         */
        MethodNotAllowed: {
            headers: {
                Allow: components["headers"]["Allow"];
                "X-Request-ID": components["headers"]["RequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ErrorEnvelope"];
            };
        };
        /** @description Requested resource does not exist */
        NotFound: {
            headers: {
                "X-Request-ID": components["headers"]["RequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ErrorEnvelope"];
            };
        };
        /**
         * @description A dependency or precomputed snapshot this endpoint reads is temporarily unavailable.
         *     The request itself was well-formed.
         *
         *     On the `Automation` routes, **retry only when `error.details.terminal` is `false`**.
         *     `CHAIN_UNAVAILABLE` and `EXPANSION_PENDING` are transient; `NOT_CONFIGURED` carries
         *     `terminal: true` and means an operator must act — retrying it will never succeed.
         *     `EXPANSION_PENDING` additionally carries `Retry-After`, computed from the live global
         *     expansion queue depth (`error.details.queue_depth`); honour the header rather than
         *     polling on a fixed interval. `/catalog/domains/available-labels` sends it too while its
         *     snapshot is missing or being rebuilt.
         */
        ServiceUnavailable: {
            headers: {
                "Retry-After": components["headers"]["RetryAfter"];
                "X-Request-ID": components["headers"]["RequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ErrorEnvelope"];
            };
        };
        /**
         * @description Rate limit exceeded. `error.details.retry_after_seconds` repeats `Retry-After`, and
         *     `error.details.scope` names the bucket that rejected the request.
         */
        TooManyRequests: {
            headers: {
                "Retry-After": components["headers"]["RetryAfter"];
                "X-RateLimit-Limit": components["headers"]["RateLimitLimit"];
                "X-RateLimit-Policy": components["headers"]["RateLimitPolicy"];
                "X-RateLimit-Remaining": components["headers"]["RateLimitRemaining"];
                "X-RateLimit-Reset": components["headers"]["RateLimitReset"];
                "X-RateLimit-Scope": components["headers"]["RateLimitScope"];
                "X-Request-ID": components["headers"]["RequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ErrorEnvelope"];
            };
        };
        /**
         * @description No credential where one is required, or a malformed, unknown, expired or revoked bearer
         *     token. `error.code` distinguishes the cases.
         */
        Unauthorized: {
            headers: {
                /** @description Always `Bearer`. */
                "WWW-Authenticate"?: string;
                "X-Request-ID": components["headers"]["RequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ErrorEnvelope"];
            };
        };
    };
    parameters: {
        /**
         * @description Action-ledger kind filter. `bid` is an auction bid, `claim` an NFT claim, `withdraw` a
         *     backend-fired fund withdrawal.
         */
        ActionKindFilter: "bid" | "claim" | "withdraw";
        /**
         * @description Action-ledger status filter. `sent` and `accepted` are in flight; `confirmed` landed;
         *     `expired` never made it on chain before its `valid_until`; `bounced` was returned by the
         *     auction contract.
         */
        ActionStatusFilter: "sent" | "accepted" | "confirmed" | "expired" | "bounced";
        /** @description Inclusive lower bound for the transaction timestamp. */
        AfterTime: string;
        /**
         * @description Activity filter for `GET /automation/bidder/domains`. **Filters the page, not the feed**:
         *     the page is sliced first, classified second, filtered third, and `page_info` comes from
         *     the *unfiltered* slice. So `items` may be shorter than `limit`, or empty, while
         *     `has_more` is `true` — **an empty page is not the end of the feed**. Only `status=all` is
         *     complete under paging.
         */
        AutomationDomainStatusFilter: "active" | "inactive" | "all";
        /** @description Inclusive upper bound for the transaction timestamp. */
        BeforeTime: string;
        /**
         * @description The tracked domain to update — either a zone-qualified name (`alice.ton`, `alice.t.me`)
         *     or the item contract address. Names are lower-cased and resolved through the indexer;
         *     addresses are parsed verbatim, so a base64 address is never case-folded.
         *
         *     Repeating it in the body as `domain`, `domain_address` or `domain_name` is a `400`, not a
         *     precedence rule.
         */
        BidderDomainPath: string;
        /**
         * @description Opaque server-generated continuation token. Reuse it only with the same filters and the
         *     same `sort`; a different `sort` returns `400`. The token is an offset into the live
         *     result set rather than a snapshot, so rows inserted, removed or reordered between
         *     requests can produce duplicates or skips. The feed ends at `page_info.has_more = false`
         *     with `page_info.next_cursor = null`.
         */
        Cursor: string;
        /** @description Deal contract address. */
        DealAddressPath: components["schemas"]["AddressObject"];
        /** @description Domain name including zone suffix, for example `alice.ton` or `alice.t.me`. */
        DomainNamePath: string;
        /** @description Domain zone filter. `ton` for `.ton` domains, `t.me` for Telegram usernames. */
        DomainZone: "ton" | "t.me";
        /**
         * @description Optional replay guard for the seven `*\/prepare` routes. A key is scoped to
         *     `(wallet, route template, key)` and remembers the response for 24 hours: re-sending the
         *     **same** key with the **same** request returns the stored `200` verbatim instead of
         *     producing a second co-signed payload.
         *
         *     **The key is reserved before the prepare runs, not after it answers**, so a concurrent
         *     duplicate is refused before a second Merkle tree is built, a second `query_id` allocated
         *     or a second backend signature produced. Two `409`s come out of this layer:
         *
         *     - `details.reason: idempotency_key_reused` — the key is live but was issued for a
         *       **different** request. **Change the key, not the body**; retrying is futile.
         *     - `details.reason: idempotency_key_in_flight` — the **same** request is running right now
         *       under this key. **Wait and re-send it identically**, and the original answer is
         *       replayed. Do not mint a new key.
         *
         *     A reservation is released as soon as the prepare fails, so a transient `503` never burns
         *     the key. If the worker dies first, the next request takes the reservation over after
         *     300 s rather than the key being held for the full 24 h TTL.
         *
         *     The fingerprint covers method, the **resolved** path (path parameters included), the
         *     sorted query string and the canonical body with keys sorted — so re-serialising the same
         *     dict still counts as the same request, while the same key on
         *     `/automation/bidder/domains/a.ton/update/prepare` and on `…/b.ton/update/prepare` does
         *     not collide.
         *
         *     Two things this does not buy. It makes the *prepare* safe to retry, not the broadcast:
         *     two prepares produce two independently valid signed payloads. And a replay returns the
         *     **original** `expiry` / `transaction_request.valid_until`, never a fresh signature, so a
         *     replay whose deadline has passed is the signal to retry under a *new* key.
         */
        IdempotencyKey: string;
        /** @description Page size, up to `100`. */
        Limit: number;
        /** @description Either the 0-based index (`0`..`332`) or the item contract address. */
        NftIdPath: string;
        /** @description Page size, up to `333` — the whole collection. */
        NftLimit: number;
        /** @description Offer contract address. */
        OfferAddressPath: components["schemas"]["AddressObject"];
        /** @description Inclusive upper bound for normalized TON price, in TON rather than nanotons, such as `10.1`. */
        PriceTonMax: string;
        /** @description Inclusive lower bound for normalized TON price, in TON rather than nanotons, such as `10.1`. */
        PriceTonMin: string;
        /**
         * @description Purchase-ledger state filter. `sent` is in flight, `failed` did not settle, `superseded`
         *     was replaced by a later query for the same target; pass `all` to reconcile what the buyer
         *     fired against what landed.
         *
         *     **The `settled` default applies to the feed only.** When `query_id` is supplied and
         *     `status` is omitted, **no** status filter is applied. An explicit `status` alongside
         *     `query_id` is still honoured; an empty `status=` counts as omitted.
         */
        PurchaseStatusFilter: "sent" | "settled" | "failed" | "superseded" | "all";
        /** @description Case-insensitive regex matched against the full domain name. AND-ed with `search`. */
        Regex: string;
        /** @description Domain zone. `ton` for `.ton` domains, `t.me` for Telegram usernames. */
        RequiredDomainZone: "ton" | "t.me";
        /** @description Free-form search string. */
        Search: string;
        /**
         * @description Domain ordering mode. For `current_price_ton.*`, `last_price_ton.*`, `last_sale_time.*`,
         *     `sale_created_at.*` and `deal_ending_time.*`, rows without the sort key are placed last
         *     regardless of direction.
         */
        SortCatalogDomains: "relevance.desc" | "name.asc" | "name.desc" | "name_length.asc" | "name_length.desc" | "last_renewal_time.desc" | "last_renewal_time.asc" | "registration_time.desc" | "registration_time.asc" | "current_price_ton.desc" | "current_price_ton.asc" | "last_price_ton.desc" | "last_price_ton.asc" | "last_sale_time.desc" | "last_sale_time.asc" | "last_price_difference_ton.desc" | "last_price_difference_ton.asc" | "sale_created_at.asc" | "sale_created_at.desc" | "deal_ending_time.asc" | "watchlists_count.desc";
        /** @description User wallet address. */
        UserAddressPath: components["schemas"]["AddressObject"];
    };
    requestBodies: never;
    headers: {
        /** @description Comma-separated list of methods the route accepts. */
        Allow: string;
        /** @description Burst size of the narrowest bucket applied to this request. */
        RateLimitLimit: number;
        /** @description Applied policy, for example `5rps; burst=20`. */
        RateLimitPolicy: string;
        /** @description Remaining whole requests currently available in that bucket. */
        RateLimitRemaining: number;
        /** @description Seconds until the next request is allowed for the exceeded scope. */
        RateLimitReset: number;
        /**
         * @description Which bucket the figures describe. `wallet` and `ip` are the ordinary request buckets;
         *     `auth` is the tighter bucket charged for presenting a bad bearer credential and appears
         *     only on a `429` that replaced a `401`. `anonymous` and `authenticated` are the ceilings
         *     that all requests without or with a bearer share; they appear only on a `429`, whose
         *     figures then do not describe the caller's own limit. `server` means too many slow
         *     requests are running at this moment; that `429` carries no other `X-RateLimit-*` header.
         */
        RateLimitScope: "wallet" | "ip" | "auth" | "anonymous" | "authenticated" | "server";
        /**
         * @description Correlation id, echoed from the caller's `X-Request-ID` or generated when absent.
         *     Present on every response, including errors, and mirrored in `meta.request_id`.
         */
        RequestId: string;
        /** @description Seconds until the next request is allowed for the scope that was exceeded. */
        RetryAfter: number;
    };
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    getMarketCharts: {
        parameters: {
            query: {
                /** @description Domain zone. `ton` for `.ton` domains, `t.me` for Telegram usernames. */
                domain_zone: components["parameters"]["RequiredDomainZone"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Market charts */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketChartsEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    getMarketOverview: {
        parameters: {
            query: {
                /** @description Domain zone. `ton` for `.ton` domains, `t.me` for Telegram usernames. */
                domain_zone: components["parameters"]["RequiredDomainZone"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Market overview */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketOverviewEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    listTopSales: {
        parameters: {
            query: {
                /** @description Currency used to rank and normalize the results. */
                currency?: components["schemas"]["CurrencyCode"];
                /** @description Domain zone. `ton` for `.ton` domains, `t.me` for Telegram usernames. */
                domain_zone: components["parameters"]["RequiredDomainZone"];
                /** @description Page size, up to `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description Zero-based page offset. */
                offset?: number;
                /** @description Sale segment — `primary` for mints, `secondary` for resales. */
                sale_segment: "primary" | "secondary";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Top sales */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TopSaleListEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    getJettonPrices: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Jetton prices */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["JettonPricesEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    listUserRankings: {
        parameters: {
            query: {
                /** @description Domain zone filter. `ton` for `.ton` domains, `t.me` for Telegram usernames. */
                domain_zone?: components["parameters"]["DomainZone"];
                /** @description Page size, up to `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description Ranking metric used to order users. */
                rating: "domains_count" | "sales_count" | "sales_volume" | "primary_purchases_count" | "primary_purchases_volume" | "secondary_purchases_count" | "secondary_purchases_volume" | "total_purchases_volume";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description User rankings */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserRankingEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    introspectCurrentToken: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Current token introspection */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TokenIntrospectionEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    revokeCurrentToken: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Agent API token revoked */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TokenRevocationEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    getTonProofPayload: {
        parameters: {
            query?: {
                /**
                 * @description Capabilities the token minted from this challenge will carry. Repeat the parameter or
                 *     send one comma-separated value; `read` is always included and never has to be asked
                 *     for. Omit the parameter entirely to get exactly today's `["read"]` challenge.
                 * @example [
                 *       "read",
                 *       "automation"
                 *     ]
                 */
                scopes?: ("read" | "automation")[];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description TON Proof challenge */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TonProofChallengeEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    exchangeTonProofForToken: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TonProofTokenExchangeRequest"];
            };
        };
        responses: {
            /** @description Agent API token created */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AgentApiTokenEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    getAutomationBidderStatus: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Autobidder status */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BidderStatusEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    listAutomationBidderActions: {
        parameters: {
            query?: {
                /**
                 * @description Opaque server-generated continuation token. Reuse it only with the same filters and the
                 *     same `sort`; a different `sort` returns `400`. The token is an offset into the live
                 *     result set rather than a snapshot, so rows inserted, removed or reordered between
                 *     requests can produce duplicates or skips. The feed ends at `page_info.has_more = false`
                 *     with `page_info.next_cursor = null`.
                 */
                cursor?: components["parameters"]["Cursor"];
                /**
                 * @description Restrict to one domain, given either as a zone-qualified name (`alice.ton`) or as the
                 *     item contract address. An unresolvable name is `404`.
                 */
                domain?: string;
                /**
                 * @description Exact action id (the string from `items[].id`). Ignores `kind`, `status`, `domain`,
                 *     `cursor` and `limit`, and returns a one-item page. Unknown id is `404`.
                 */
                id?: string;
                /**
                 * @description Action-ledger kind filter. `bid` is an auction bid, `claim` an NFT claim, `withdraw` a
                 *     backend-fired fund withdrawal.
                 */
                kind?: components["parameters"]["ActionKindFilter"];
                /** @description Page size, up to `100`. */
                limit?: components["parameters"]["Limit"];
                /**
                 * @description Action-ledger status filter. `sent` and `accepted` are in flight; `confirmed` landed;
                 *     `expired` never made it on chain before its `valid_until`; `bounced` was returned by the
                 *     auction contract.
                 */
                status?: components["parameters"]["ActionStatusFilter"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Action ledger page */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BidderActionListEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    getAutomationBidderConfig: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Autobidder configuration */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BidderConfigEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    prepareAutomationBidderDeploy: {
        parameters: {
            query?: never;
            header?: {
                /**
                 * @description Optional replay guard for the seven `*\/prepare` routes. A key is scoped to
                 *     `(wallet, route template, key)` and remembers the response for 24 hours: re-sending the
                 *     **same** key with the **same** request returns the stored `200` verbatim instead of
                 *     producing a second co-signed payload.
                 *
                 *     **The key is reserved before the prepare runs, not after it answers**, so a concurrent
                 *     duplicate is refused before a second Merkle tree is built, a second `query_id` allocated
                 *     or a second backend signature produced. Two `409`s come out of this layer:
                 *
                 *     - `details.reason: idempotency_key_reused` — the key is live but was issued for a
                 *       **different** request. **Change the key, not the body**; retrying is futile.
                 *     - `details.reason: idempotency_key_in_flight` — the **same** request is running right now
                 *       under this key. **Wait and re-send it identically**, and the original answer is
                 *       replayed. Do not mint a new key.
                 *
                 *     A reservation is released as soon as the prepare fails, so a transient `503` never burns
                 *     the key. If the worker dies first, the next request takes the reservation over after
                 *     300 s rather than the key being held for the full 24 h TTL.
                 *
                 *     The fingerprint covers method, the **resolved** path (path parameters included), the
                 *     sorted query string and the canonical body with keys sorted — so re-serialising the same
                 *     dict still counts as the same request, while the same key on
                 *     `/automation/bidder/domains/a.ton/update/prepare` and on `…/b.ton/update/prepare` does
                 *     not collide.
                 *
                 *     Two things this does not buy. It makes the *prepare* safe to retry, not the broadcast:
                 *     two prepares produce two independently valid signed payloads. And a replay returns the
                 *     **original** `expiry` / `transaction_request.valid_until`, never a fresh signature, so a
                 *     replay whose deadline has passed is the signal to retry under a *new* key.
                 */
                "Idempotency-Key"?: components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["BidderDeployPrepareRequest"];
            };
        };
        responses: {
            /** @description Signed Autobidder deploy request */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BidderDeployPrepareEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            405: components["responses"]["MethodNotAllowed"];
            409: components["responses"]["Conflict"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listAutomationBidderDomains: {
        parameters: {
            query?: {
                /**
                 * @description Opaque server-generated continuation token. Reuse it only with the same filters and the
                 *     same `sort`; a different `sort` returns `400`. The token is an offset into the live
                 *     result set rather than a snapshot, so rows inserted, removed or reordered between
                 *     requests can produce duplicates or skips. The feed ends at `page_info.has_more = false`
                 *     with `page_info.next_cursor = null`.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Page size, up to `100`. */
                limit?: components["parameters"]["Limit"];
                /**
                 * @description Activity filter for `GET /automation/bidder/domains`. **Filters the page, not the feed**:
                 *     the page is sliced first, classified second, filtered third, and `page_info` comes from
                 *     the *unfiltered* slice. So `items` may be shorter than `limit`, or empty, while
                 *     `has_more` is `true` — **an empty page is not the end of the feed**. Only `status=all` is
                 *     complete under paging.
                 */
                status?: components["parameters"]["AutomationDomainStatusFilter"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Tracked domains page */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BidderDomainListEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    prepareAutomationBidderUpdateDomain: {
        parameters: {
            query?: never;
            header?: {
                /**
                 * @description Optional replay guard for the seven `*\/prepare` routes. A key is scoped to
                 *     `(wallet, route template, key)` and remembers the response for 24 hours: re-sending the
                 *     **same** key with the **same** request returns the stored `200` verbatim instead of
                 *     producing a second co-signed payload.
                 *
                 *     **The key is reserved before the prepare runs, not after it answers**, so a concurrent
                 *     duplicate is refused before a second Merkle tree is built, a second `query_id` allocated
                 *     or a second backend signature produced. Two `409`s come out of this layer:
                 *
                 *     - `details.reason: idempotency_key_reused` — the key is live but was issued for a
                 *       **different** request. **Change the key, not the body**; retrying is futile.
                 *     - `details.reason: idempotency_key_in_flight` — the **same** request is running right now
                 *       under this key. **Wait and re-send it identically**, and the original answer is
                 *       replayed. Do not mint a new key.
                 *
                 *     A reservation is released as soon as the prepare fails, so a transient `503` never burns
                 *     the key. If the worker dies first, the next request takes the reservation over after
                 *     300 s rather than the key being held for the full 24 h TTL.
                 *
                 *     The fingerprint covers method, the **resolved** path (path parameters included), the
                 *     sorted query string and the canonical body with keys sorted — so re-serialising the same
                 *     dict still counts as the same request, while the same key on
                 *     `/automation/bidder/domains/a.ton/update/prepare` and on `…/b.ton/update/prepare` does
                 *     not collide.
                 *
                 *     Two things this does not buy. It makes the *prepare* safe to retry, not the broadcast:
                 *     two prepares produce two independently valid signed payloads. And a replay returns the
                 *     **original** `expiry` / `transaction_request.valid_until`, never a fresh signature, so a
                 *     replay whose deadline has passed is the signal to retry under a *new* key.
                 */
                "Idempotency-Key"?: components["parameters"]["IdempotencyKey"];
            };
            path: {
                /**
                 * @description The tracked domain to update — either a zone-qualified name (`alice.ton`, `alice.t.me`)
                 *     or the item contract address. Names are lower-cased and resolved through the indexer;
                 *     addresses are parsed verbatim, so a base64 address is never case-folded.
                 *
                 *     Repeating it in the body as `domain`, `domain_address` or `domain_name` is a `400`, not a
                 *     precedence rule.
                 */
                domain: components["parameters"]["BidderDomainPath"];
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["BidderUpdateDomainPrepareRequest"];
            };
        };
        responses: {
            /** @description Co-signed single-entry update */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BidderUpdateDomainPrepareEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            405: components["responses"]["MethodNotAllowed"];
            409: components["responses"]["Conflict"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    prepareAutomationBidderAddDomains: {
        parameters: {
            query?: never;
            header?: {
                /**
                 * @description Optional replay guard for the seven `*\/prepare` routes. A key is scoped to
                 *     `(wallet, route template, key)` and remembers the response for 24 hours: re-sending the
                 *     **same** key with the **same** request returns the stored `200` verbatim instead of
                 *     producing a second co-signed payload.
                 *
                 *     **The key is reserved before the prepare runs, not after it answers**, so a concurrent
                 *     duplicate is refused before a second Merkle tree is built, a second `query_id` allocated
                 *     or a second backend signature produced. Two `409`s come out of this layer:
                 *
                 *     - `details.reason: idempotency_key_reused` — the key is live but was issued for a
                 *       **different** request. **Change the key, not the body**; retrying is futile.
                 *     - `details.reason: idempotency_key_in_flight` — the **same** request is running right now
                 *       under this key. **Wait and re-send it identically**, and the original answer is
                 *       replayed. Do not mint a new key.
                 *
                 *     A reservation is released as soon as the prepare fails, so a transient `503` never burns
                 *     the key. If the worker dies first, the next request takes the reservation over after
                 *     300 s rather than the key being held for the full 24 h TTL.
                 *
                 *     The fingerprint covers method, the **resolved** path (path parameters included), the
                 *     sorted query string and the canonical body with keys sorted — so re-serialising the same
                 *     dict still counts as the same request, while the same key on
                 *     `/automation/bidder/domains/a.ton/update/prepare` and on `…/b.ton/update/prepare` does
                 *     not collide.
                 *
                 *     Two things this does not buy. It makes the *prepare* safe to retry, not the broadcast:
                 *     two prepares produce two independently valid signed payloads. And a replay returns the
                 *     **original** `expiry` / `transaction_request.valid_until`, never a fresh signature, so a
                 *     replay whose deadline has passed is the signal to retry under a *new* key.
                 */
                "Idempotency-Key"?: components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BidderAddDomainsPrepareRequest"];
            };
        };
        responses: {
            /** @description Co-signed batch add */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BidderAddDomainsPrepareEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            405: components["responses"]["MethodNotAllowed"];
            409: components["responses"]["Conflict"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    prepareAutomationBidderReplaceDomains: {
        parameters: {
            query?: never;
            header?: {
                /**
                 * @description Optional replay guard for the seven `*\/prepare` routes. A key is scoped to
                 *     `(wallet, route template, key)` and remembers the response for 24 hours: re-sending the
                 *     **same** key with the **same** request returns the stored `200` verbatim instead of
                 *     producing a second co-signed payload.
                 *
                 *     **The key is reserved before the prepare runs, not after it answers**, so a concurrent
                 *     duplicate is refused before a second Merkle tree is built, a second `query_id` allocated
                 *     or a second backend signature produced. Two `409`s come out of this layer:
                 *
                 *     - `details.reason: idempotency_key_reused` — the key is live but was issued for a
                 *       **different** request. **Change the key, not the body**; retrying is futile.
                 *     - `details.reason: idempotency_key_in_flight` — the **same** request is running right now
                 *       under this key. **Wait and re-send it identically**, and the original answer is
                 *       replayed. Do not mint a new key.
                 *
                 *     A reservation is released as soon as the prepare fails, so a transient `503` never burns
                 *     the key. If the worker dies first, the next request takes the reservation over after
                 *     300 s rather than the key being held for the full 24 h TTL.
                 *
                 *     The fingerprint covers method, the **resolved** path (path parameters included), the
                 *     sorted query string and the canonical body with keys sorted — so re-serialising the same
                 *     dict still counts as the same request, while the same key on
                 *     `/automation/bidder/domains/a.ton/update/prepare` and on `…/b.ton/update/prepare` does
                 *     not collide.
                 *
                 *     Two things this does not buy. It makes the *prepare* safe to retry, not the broadcast:
                 *     two prepares produce two independently valid signed payloads. And a replay returns the
                 *     **original** `expiry` / `transaction_request.valid_until`, never a fresh signature, so a
                 *     replay whose deadline has passed is the signal to retry under a *new* key.
                 */
                "Idempotency-Key"?: components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BidderReplaceDomainsPrepareRequest"];
            };
        };
        responses: {
            /** @description Co-signed replacement of the tracked set */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BidderReplaceDomainsPrepareEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            405: components["responses"]["MethodNotAllowed"];
            409: components["responses"]["Conflict"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getAutomationBuyerStatus: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Autobuyer status */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BuyerStatusEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    getAutomationBuyerConfig: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Autobuyer configuration */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BuyerConfigEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    prepareAutomationBuyerConfig: {
        parameters: {
            query?: never;
            header?: {
                /**
                 * @description Optional replay guard for the seven `*\/prepare` routes. A key is scoped to
                 *     `(wallet, route template, key)` and remembers the response for 24 hours: re-sending the
                 *     **same** key with the **same** request returns the stored `200` verbatim instead of
                 *     producing a second co-signed payload.
                 *
                 *     **The key is reserved before the prepare runs, not after it answers**, so a concurrent
                 *     duplicate is refused before a second Merkle tree is built, a second `query_id` allocated
                 *     or a second backend signature produced. Two `409`s come out of this layer:
                 *
                 *     - `details.reason: idempotency_key_reused` — the key is live but was issued for a
                 *       **different** request. **Change the key, not the body**; retrying is futile.
                 *     - `details.reason: idempotency_key_in_flight` — the **same** request is running right now
                 *       under this key. **Wait and re-send it identically**, and the original answer is
                 *       replayed. Do not mint a new key.
                 *
                 *     A reservation is released as soon as the prepare fails, so a transient `503` never burns
                 *     the key. If the worker dies first, the next request takes the reservation over after
                 *     300 s rather than the key being held for the full 24 h TTL.
                 *
                 *     The fingerprint covers method, the **resolved** path (path parameters included), the
                 *     sorted query string and the canonical body with keys sorted — so re-serialising the same
                 *     dict still counts as the same request, while the same key on
                 *     `/automation/bidder/domains/a.ton/update/prepare` and on `…/b.ton/update/prepare` does
                 *     not collide.
                 *
                 *     Two things this does not buy. It makes the *prepare* safe to retry, not the broadcast:
                 *     two prepares produce two independently valid signed payloads. And a replay returns the
                 *     **original** `expiry` / `transaction_request.valid_until`, never a fresh signature, so a
                 *     replay whose deadline has passed is the signal to retry under a *new* key.
                 */
                "Idempotency-Key"?: components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["BuyerConfigPrepareRequest"];
            };
        };
        responses: {
            /** @description Co-signed config update */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BuyerConfigPrepareEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            405: components["responses"]["MethodNotAllowed"];
            409: components["responses"]["Conflict"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    prepareAutomationBuyerDeploy: {
        parameters: {
            query?: never;
            header?: {
                /**
                 * @description Optional replay guard for the seven `*\/prepare` routes. A key is scoped to
                 *     `(wallet, route template, key)` and remembers the response for 24 hours: re-sending the
                 *     **same** key with the **same** request returns the stored `200` verbatim instead of
                 *     producing a second co-signed payload.
                 *
                 *     **The key is reserved before the prepare runs, not after it answers**, so a concurrent
                 *     duplicate is refused before a second Merkle tree is built, a second `query_id` allocated
                 *     or a second backend signature produced. Two `409`s come out of this layer:
                 *
                 *     - `details.reason: idempotency_key_reused` — the key is live but was issued for a
                 *       **different** request. **Change the key, not the body**; retrying is futile.
                 *     - `details.reason: idempotency_key_in_flight` — the **same** request is running right now
                 *       under this key. **Wait and re-send it identically**, and the original answer is
                 *       replayed. Do not mint a new key.
                 *
                 *     A reservation is released as soon as the prepare fails, so a transient `503` never burns
                 *     the key. If the worker dies first, the next request takes the reservation over after
                 *     300 s rather than the key being held for the full 24 h TTL.
                 *
                 *     The fingerprint covers method, the **resolved** path (path parameters included), the
                 *     sorted query string and the canonical body with keys sorted — so re-serialising the same
                 *     dict still counts as the same request, while the same key on
                 *     `/automation/bidder/domains/a.ton/update/prepare` and on `…/b.ton/update/prepare` does
                 *     not collide.
                 *
                 *     Two things this does not buy. It makes the *prepare* safe to retry, not the broadcast:
                 *     two prepares produce two independently valid signed payloads. And a replay returns the
                 *     **original** `expiry` / `transaction_request.valid_until`, never a fresh signature, so a
                 *     replay whose deadline has passed is the signal to retry under a *new* key.
                 */
                "Idempotency-Key"?: components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BuyerDeployPrepareRequest"];
            };
        };
        responses: {
            /** @description Co-signed Autobuyer deploy request */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BuyerDeployPrepareEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            405: components["responses"]["MethodNotAllowed"];
            409: components["responses"]["Conflict"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    getAutomationBuyerMatchPreview: {
        parameters: {
            query: {
                /**
                 * @description Regex engine. Omit to let the server detect it from the pattern, which is what the
                 *     subscription path does — pin it only to force a specific dialect.
                 */
                engine?: "re2" | "pcre2";
                /** @description The regex to preview, matched against the label without its zone suffix. */
                pattern: string;
                /** @description How many matched labels to return in `sample_labels`. */
                sample_limit?: number;
                /** @description Namespace to scan. `ton` for `.ton` domains, `t.me` for Telegram usernames. */
                zone?: "ton" | "t.me";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Pattern match preview */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MatchPreviewEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    listAutomationBuyerPurchases: {
        parameters: {
            query?: {
                /**
                 * @description Opaque server-generated continuation token. Reuse it only with the same filters and the
                 *     same `sort`; a different `sort` returns `400`. The token is an offset into the live
                 *     result set rather than a snapshot, so rows inserted, removed or reordered between
                 *     requests can produce duplicates or skips. The feed ends at `page_info.has_more = false`
                 *     with `page_info.next_cursor = null`.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Page size, up to `100`. */
                limit?: components["parameters"]["Limit"];
                /**
                 * @description Restrict to one on-chain query id, as returned in `items[].query_id`: a decimal digit
                 *     string in `0..2^63-1` (above that is a `400`), unique within this contract only.
                 *     Supplying this without `status` searches every state.
                 */
                query_id?: string;
                /**
                 * @description Purchase-ledger state filter. `sent` is in flight, `failed` did not settle, `superseded`
                 *     was replaced by a later query for the same target; pass `all` to reconcile what the buyer
                 *     fired against what landed.
                 *
                 *     **The `settled` default applies to the feed only.** When `query_id` is supplied and
                 *     `status` is omitted, **no** status filter is applied. An explicit `status` alongside
                 *     `query_id` is still honoured; an empty `status=` counts as omitted.
                 */
                status?: components["parameters"]["PurchaseStatusFilter"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Purchase ledger page */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BuyerPurchaseListEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    listAutomationBuyerSubscriptions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Confirmed desired set */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BuyerSubscriptionsEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    prepareAutomationBuyerTree: {
        parameters: {
            query?: never;
            header?: {
                /**
                 * @description Optional replay guard for the seven `*\/prepare` routes. A key is scoped to
                 *     `(wallet, route template, key)` and remembers the response for 24 hours: re-sending the
                 *     **same** key with the **same** request returns the stored `200` verbatim instead of
                 *     producing a second co-signed payload.
                 *
                 *     **The key is reserved before the prepare runs, not after it answers**, so a concurrent
                 *     duplicate is refused before a second Merkle tree is built, a second `query_id` allocated
                 *     or a second backend signature produced. Two `409`s come out of this layer:
                 *
                 *     - `details.reason: idempotency_key_reused` — the key is live but was issued for a
                 *       **different** request. **Change the key, not the body**; retrying is futile.
                 *     - `details.reason: idempotency_key_in_flight` — the **same** request is running right now
                 *       under this key. **Wait and re-send it identically**, and the original answer is
                 *       replayed. Do not mint a new key.
                 *
                 *     A reservation is released as soon as the prepare fails, so a transient `503` never burns
                 *     the key. If the worker dies first, the next request takes the reservation over after
                 *     300 s rather than the key being held for the full 24 h TTL.
                 *
                 *     The fingerprint covers method, the **resolved** path (path parameters included), the
                 *     sorted query string and the canonical body with keys sorted — so re-serialising the same
                 *     dict still counts as the same request, while the same key on
                 *     `/automation/bidder/domains/a.ton/update/prepare` and on `…/b.ton/update/prepare` does
                 *     not collide.
                 *
                 *     Two things this does not buy. It makes the *prepare* safe to retry, not the broadcast:
                 *     two prepares produce two independently valid signed payloads. And a replay returns the
                 *     **original** `expiry` / `transaction_request.valid_until`, never a fresh signature, so a
                 *     replay whose deadline has passed is the signal to retry under a *new* key.
                 */
                "Idempotency-Key"?: components["parameters"]["IdempotencyKey"];
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BuyerTreePrepareRequest"];
            };
        };
        responses: {
            /** @description Co-signed tree update */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BuyerTreePrepareEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            403: components["responses"]["Forbidden"];
            404: components["responses"]["NotFound"];
            405: components["responses"]["MethodNotAllowed"];
            409: components["responses"]["Conflict"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listDeals: {
        parameters: {
            query?: {
                /** @description Filter by buyer or latest bidder wallet address, depending on deal type. */
                buyer_address?: components["schemas"]["AddressObject"];
                /** @description Inclusive lower bound for deal creation time. */
                created_after?: string;
                /** @description Inclusive upper bound for deal creation time. */
                created_before?: string;
                /** @description Filter by the deal's native pricing currency. */
                currency?: components["schemas"]["CurrencyCode"];
                /**
                 * @description Opaque server-generated continuation token. Reuse it only with the same filters and the
                 *     same `sort`; a different `sort` returns `400`. The token is an offset into the live
                 *     result set rather than a snapshot, so rows inserted, removed or reordered between
                 *     requests can produce duplicates or skips. The feed ends at `page_info.has_more = false`
                 *     with `page_info.next_cursor = null`.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Exact domain-name filter. Matches deals containing that domain. */
                domain_name?: string;
                /** @description Domain zone filter. `ton` for `.ton` domains, `t.me` for Telegram usernames. */
                domain_zone?: components["parameters"]["DomainZone"];
                /** @description Inclusive lower bound for deal expiration. */
                expiration_after?: string;
                /** @description Inclusive upper bound for deal expiration. */
                expiration_before?: string;
                /** @description Multi-domain filter. `true` keeps multi-domain deals; `false` keeps single-domain deals. */
                is_collection?: boolean;
                /** @description Page size, up to `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description Filter by marketplace contract address. */
                marketplace_address?: components["schemas"]["AddressObject"];
                /** @description Inclusive upper bound for normalized TON price, in TON rather than nanotons, such as `10.1`. */
                price_ton_max?: components["parameters"]["PriceTonMax"];
                /** @description Inclusive lower bound for normalized TON price, in TON rather than nanotons, such as `10.1`. */
                price_ton_min?: components["parameters"]["PriceTonMin"];
                /** @description Filter by seller wallet address. */
                seller_address?: components["schemas"]["AddressObject"];
                /**
                 * @description Deal ordering mode. `execution_price.*` sorts by TON-normalized execution price.
                 *     For `price_ton.*` and `execution_price.*`, deals without the sort key are placed
                 *     last, and `domains_swap` rows never interleave with priced deals.
                 */
                sort?: "created_at.desc" | "created_at.asc" | "expiration.desc" | "expiration.asc" | "price_ton.desc" | "price_ton.asc" | "execution_price.desc" | "execution_price.asc";
                /** @description Deal state filters, OR-ed. */
                states?: components["schemas"]["DealState"][];
                /** @description Deal type filters, OR-ed. */
                types?: components["schemas"]["DealType"][];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Deal search results */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DealListEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    listDomains: {
        parameters: {
            query?: {
                /** @description Category filters, OR-ed. Use uncategorized for domains with no assigned categories (empty or null). */
                categories?: string[];
                /**
                 * @description Character-set filters for the domain label, AND-ed. An unrecognized value returns
                 *     `400`; see `CharacterFilter` for pairs that yield an empty result set instead.
                 */
                characters?: components["schemas"]["CharacterFilter"][];
                /** @description Club-membership filters, OR-ed. */
                clubs?: ("club_10k" | "club_100k" | "club_1m" | "club_10m" | "club_100m")[];
                /**
                 * @description Opaque server-generated continuation token. Reuse it only with the same filters and the
                 *     same `sort`; a different `sort` returns `400`. The token is an offset into the live
                 *     result set rather than a snapshot, so rows inserted, removed or reordered between
                 *     requests can produce duplicates or skips. The feed ends at `page_info.has_more = false`
                 *     with `page_info.next_cursor = null`.
                 */
                cursor?: components["parameters"]["Cursor"];
                /**
                 * @description DNS record presence filters, AND-ed. `no_records` and `broken_records` are the
                 *     inverses: `no_records` matches domains that genuinely carry no records,
                 *     `broken_records` those whose records could not be read (see
                 *     `DnsRecordsStatus`). Neither combines with anything — pairing either with any
                 *     other value, or with each other, yields an empty result set rather than a
                 *     `400`.
                 */
                dns_record_types?: components["schemas"]["DnsRecordType"][];
                /** @description Domain zone filter. `ton` for `.ton` domains, `t.me` for Telegram usernames. */
                domain_zone?: components["parameters"]["DomainZone"];
                /** @description Inclusive lower bound for domain expiration time. */
                expiration_after?: string;
                /** @description Inclusive upper bound for domain expiration time. */
                expiration_before?: string;
                /** @description Filter by the moderation flag. */
                is_banned?: boolean;
                /** @description Page size, up to `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description Filter by the wallet address linked from the domain's wallet record. */
                linked_wallet_address?: components["schemas"]["AddressObject"];
                /** @description Marketplace filters, OR-ed. */
                marketplaces?: ("webdom" | "getgems" | "fragment" | "marketapp")[];
                /** @description Inclusive upper bound for the label length, excluding the zone suffix. */
                name_length_max?: number;
                /** @description Inclusive lower bound for the label length, excluding the zone suffix. */
                name_length_min?: number;
                /** @description Filter by the current owner wallet address. */
                owner_address?: components["schemas"]["AddressObject"];
                /** @description Inclusive upper bound for normalized TON price, in TON rather than nanotons, such as `10.1`. */
                price_ton_max?: components["parameters"]["PriceTonMax"];
                /** @description Inclusive lower bound for normalized TON price, in TON rather than nanotons, such as `10.1`. */
                price_ton_min?: components["parameters"]["PriceTonMin"];
                /** @description Case-insensitive regex matched against the full domain name. AND-ed with `search`. */
                regex?: components["parameters"]["Regex"];
                /** @description Free-form search string. */
                search?: components["parameters"]["Search"];
                /**
                 * @description Domain ordering mode. For `current_price_ton.*`, `last_price_ton.*`, `last_sale_time.*`,
                 *     `sale_created_at.*` and `deal_ending_time.*`, rows without the sort key are placed last
                 *     regardless of direction.
                 */
                sort?: components["parameters"]["SortCatalogDomains"];
                /** @description Domain state filters, OR-ed. */
                states?: components["schemas"]["DomainStateFilter"][];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Domain search results */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DomainListEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    listAvailableDomainLabels: {
        parameters: {
            query: {
                /** @description Exact-match dataset category filters, OR-ed. */
                categories?: string[];
                /**
                 * @description Opaque server-generated continuation token. Reuse it only with the same filters and the
                 *     same `sort`; a different `sort` returns `400`. The token is an offset into the live
                 *     result set rather than a snapshot, so rows inserted, removed or reordered between
                 *     requests can produce duplicates or skips. The feed ends at `page_info.has_more = false`
                 *     with `page_info.next_cursor = null`.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description First-character filter. A single lowercase ASCII letter or digit. */
                first_char?: string;
                /** @description Filter by whether the label contains at least one digit. */
                has_digit?: boolean;
                /** @description Filter by whether the label contains a hyphen. */
                has_hyphen?: boolean;
                /** @description Filter by whether the label contains at least one ASCII letter. */
                has_letter?: boolean;
                /** @description Filter by whether the label is punycode-encoded (`xn--` prefix). */
                is_idn?: boolean;
                /** @description Filter by whether the label reads the same forward and backward. */
                is_palindrome?: boolean;
                /** @description Page size, up to `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description Maximum label length. */
                max_len?: number;
                /** @description Minimum label length. */
                min_len?: number;
                /** @description Regex over the label only, without the `.ton` suffix. Slash delimiters are accepted. */
                regex: string;
                /** @description Lexicographic sort direction. */
                sort_order?: "asc" | "desc";
                /**
                 * @description Dataset tag filters. Repeat the parameter or send a comma-separated list. Minted
                 *     tags are AND-ed, WEB2 rank tags are OR-ed, and the two groups are AND-ed together.
                 */
                tags?: ("eth_minted" | "sol_minted" | "top_100_web2" | "top_200_web2" | "top_500_web2" | "top_1k_web2" | "top_2k_web2" | "top_5k_web2" | "top_10k_web2" | "top_50k_web2" | "top_100k_web2" | "top_200k_web2" | "top_500k_web2" | "top_1m_web2")[];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Available label search results */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AvailableLabelListEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
            503: components["responses"]["ServiceUnavailable"];
        };
    };
    listNfts: {
        parameters: {
            query?: {
                /**
                 * @description Opaque server-generated continuation token. Reuse it only with the same filters and the
                 *     same `sort`; a different `sort` returns `400`. The token is an offset into the live
                 *     result set rather than a snapshot, so rows inserted, removed or reordered between
                 *     requests can produce duplicates or skips. The feed ends at `page_info.has_more = false`
                 *     with `page_info.next_cursor = null`.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Inclusive upper bound for the 0-based NFT index. */
                index_max?: number;
                /** @description Inclusive lower bound for the 0-based NFT index. */
                index_min?: number;
                /** @description Page size, up to `333` — the whole collection. */
                limit?: components["parameters"]["NftLimit"];
                /** @description Filter by the current owner wallet address. */
                owner_address?: components["schemas"]["AddressObject"];
                /**
                 * @description NFT ordering mode. For `current_price_ton.*`, `last_sale_time.*` and
                 *     `sale_created_at.*`, rows without the sort key are placed last regardless of
                 *     direction.
                 */
                sort?: "index.asc" | "index.desc" | "current_price_ton.asc" | "current_price_ton.desc" | "last_sale_time.desc" | "last_sale_time.asc" | "sale_created_at.desc" | "sale_created_at.asc";
                /** @description NFT status filters, OR-ed. */
                status?: components["schemas"]["NftStatusFilter"][];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description NFT search results */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NftListEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    getDeal: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Deal contract address. */
                deal_address: components["parameters"]["DealAddressPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Deal details */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DealEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    listDealBids: {
        parameters: {
            query?: {
                /**
                 * @description Opaque server-generated continuation token. Reuse it only with the same filters and the
                 *     same `sort`; a different `sort` returns `400`. The token is an offset into the live
                 *     result set rather than a snapshot, so rows inserted, removed or reordered between
                 *     requests can produce duplicates or skips. The feed ends at `page_info.has_more = false`
                 *     with `page_info.next_cursor = null`.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Page size, up to `100`. */
                limit?: components["parameters"]["Limit"];
            };
            header?: never;
            path: {
                /** @description Deal contract address. */
                deal_address: components["parameters"]["DealAddressPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Auction bid history */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BidListEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    getDomain: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Domain name including zone suffix, for example `alice.ton` or `alice.t.me`. */
                domain_name: components["parameters"]["DomainNamePath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Domain details */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DomainEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    listDomainTransactions: {
        parameters: {
            query?: {
                /** @description Action-type filters, OR-ed. */
                action_types?: components["schemas"]["DomainActionTypeFilter"][];
                /** @description Exclusive seek bound on blockchain logical time (`lt`), for descending pagination. */
                after_lt?: string;
                /** @description Inclusive lower bound for the transaction timestamp. */
                after_time?: components["parameters"]["AfterTime"];
                /** @description Inclusive upper bound for the transaction timestamp. */
                before_time?: components["parameters"]["BeforeTime"];
                /**
                 * @description Opaque server-generated continuation token. Reuse it only with the same filters and the
                 *     same `sort`; a different `sort` returns `400`. The token is an offset into the live
                 *     result set rather than a snapshot, so rows inserted, removed or reordered between
                 *     requests can produce duplicates or skips. The feed ends at `page_info.has_more = false`
                 *     with `page_info.next_cursor = null`.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Page size, up to `100`. */
                limit?: components["parameters"]["Limit"];
            };
            header?: never;
            path: {
                /** @description Domain name including zone suffix, for example `alice.ton` or `alice.t.me`. */
                domain_name: components["parameters"]["DomainNamePath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Domain history */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TransactionListEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    backResolveDomain: {
        parameters: {
            query: {
                /** @description Wallet address to back resolve. */
                address: components["schemas"]["AddressObject"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Back resolve result */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BackResolveEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    resolveDomain: {
        parameters: {
            query: {
                /** @description Domain name to resolve. */
                domain_name: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Resolve result */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ResolveEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    listAuctionBids: {
        parameters: {
            query?: {
                /** @description Inclusive lower bound for the transaction timestamp. */
                after_time?: components["parameters"]["AfterTime"];
                /** @description Inclusive upper bound for the transaction timestamp. */
                before_time?: components["parameters"]["BeforeTime"];
                /**
                 * @description Opaque server-generated continuation token. Reuse it only with the same filters and the
                 *     same `sort`; a different `sort` returns `400`. The token is an offset into the live
                 *     result set rather than a snapshot, so rows inserted, removed or reordered between
                 *     requests can produce duplicates or skips. The feed ends at `page_info.has_more = false`
                 *     with `page_info.next_cursor = null`.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Page size, up to `100`. */
                limit?: components["parameters"]["Limit"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Auction bid feed */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BidListEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    listNftTransactionsGlobal: {
        parameters: {
            query?: {
                /**
                 * @description Action-type filters, OR-ed. `types` is a deprecated alias; `action_types` wins when
                 *     both are sent.
                 */
                action_types?: components["schemas"]["NftActionType"][];
                /** @description Exclusive seek bound on blockchain logical time (`lt`), for descending pagination. */
                after_lt?: string;
                /** @description Inclusive lower bound for the transaction timestamp. */
                after_time?: components["parameters"]["AfterTime"];
                /** @description Inclusive upper bound for the transaction timestamp. */
                before_time?: components["parameters"]["BeforeTime"];
                /**
                 * @description Opaque server-generated continuation token. Reuse it only with the same filters and the
                 *     same `sort`; a different `sort` returns `400`. The token is an offset into the live
                 *     result set rather than a snapshot, so rows inserted, removed or reordered between
                 *     requests can produce duplicates or skips. The feed ends at `page_info.has_more = false`
                 *     with `page_info.next_cursor = null`.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Filter by deal contract address. */
                deal_address?: components["schemas"]["AddressObject"];
                /** @description Page size, up to `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description Filter by the 0-based NFT index. */
                nft_index?: number;
                /** @description Feed ordering mode. */
                sort?: "time.desc" | "time.asc" | "price_ton.desc" | "price_ton.asc";
                /**
                 * @deprecated
                 * @description Deprecated alias for `action_types`. Ignored when `action_types` is also supplied.
                 */
                types?: components["schemas"]["NftActionType"][];
                /** @description Filter for transactions involving this wallet address. */
                user_address?: components["schemas"]["AddressObject"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description NFT transaction feed */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NftTransactionListEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    listSales: {
        parameters: {
            query?: {
                /** @description Inclusive lower bound for the transaction timestamp. */
                after_time?: components["parameters"]["AfterTime"];
                /** @description Inclusive upper bound for the transaction timestamp. */
                before_time?: components["parameters"]["BeforeTime"];
                /**
                 * @description Opaque server-generated continuation token. Reuse it only with the same filters and the
                 *     same `sort`; a different `sort` returns `400`. The token is an offset into the live
                 *     result set rather than a snapshot, so rows inserted, removed or reordered between
                 *     requests can produce duplicates or skips. The feed ends at `page_info.has_more = false`
                 *     with `page_info.next_cursor = null`.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Filter by deal contract address. */
                deal_address?: components["schemas"]["AddressObject"];
                /** @description Exact domain-name filter. */
                domain_name?: string;
                /** @description Domain zone filter. `ton` for `.ton` domains, `t.me` for Telegram usernames. */
                domain_zone?: components["parameters"]["DomainZone"];
                /** @description Page size, up to `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description Restrict the feed to sales attributed to webdom. */
                only_webdom?: boolean;
                /** @description Inclusive upper bound for normalized TON price, in TON rather than nanotons, such as `10.1`. */
                price_ton_max?: components["parameters"]["PriceTonMax"];
                /** @description Inclusive lower bound for normalized TON price, in TON rather than nanotons, such as `10.1`. */
                price_ton_min?: components["parameters"]["PriceTonMin"];
                /** @description Feed ordering mode. */
                sort?: "time.desc" | "time.asc" | "price_ton.desc" | "price_ton.asc" | "domain.asc" | "domain.desc";
                /** @description Filter for sales involving this wallet address. */
                user_address?: components["schemas"]["AddressObject"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Completed sale feed */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TransactionListEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    listTransactions: {
        parameters: {
            query?: {
                /** @description Inclusive lower bound for the transaction timestamp. */
                after_time?: components["parameters"]["AfterTime"];
                /** @description Inclusive upper bound for the transaction timestamp. */
                before_time?: components["parameters"]["BeforeTime"];
                /**
                 * @description Opaque server-generated continuation token. Reuse it only with the same filters and the
                 *     same `sort`; a different `sort` returns `400`. The token is an offset into the live
                 *     result set rather than a snapshot, so rows inserted, removed or reordered between
                 *     requests can produce duplicates or skips. The feed ends at `page_info.has_more = false`
                 *     with `page_info.next_cursor = null`.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Filter by deal contract address. */
                deal_address?: components["schemas"]["AddressObject"];
                /** @description Exact domain-name filter. */
                domain_name?: string;
                /** @description Domain zone filter. `ton` for `.ton` domains, `t.me` for Telegram usernames. */
                domain_zone?: components["parameters"]["DomainZone"];
                /** @description Page size, up to `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description Restrict the feed to transactions attributed to webdom. */
                only_webdom?: boolean;
                /** @description Inclusive upper bound for normalized TON price, in TON rather than nanotons, such as `10.1`. */
                price_ton_max?: components["parameters"]["PriceTonMax"];
                /** @description Inclusive lower bound for normalized TON price, in TON rather than nanotons, such as `10.1`. */
                price_ton_min?: components["parameters"]["PriceTonMin"];
                /** @description Feed ordering mode. */
                sort?: "time.desc" | "time.asc" | "price_ton.desc" | "price_ton.asc" | "domain.asc" | "domain.desc";
                /** @description Action-type filters, OR-ed. */
                types?: components["schemas"]["DomainActionTypeFilter"][];
                /** @description Filter for transactions involving this wallet address. */
                user_address?: components["schemas"]["AddressObject"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Transaction feed */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TransactionListEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    getMarketplaceConfig: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Marketplace configuration */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MarketplaceConfigEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    getNft: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Either the 0-based index (`0`..`332`) or the item contract address. */
                nft_id: components["parameters"]["NftIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description NFT details */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NftEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    listNftTransactions: {
        parameters: {
            query?: {
                /**
                 * @description Action-type filters, OR-ed. `types` is a deprecated alias; `action_types` wins when
                 *     both are sent.
                 */
                action_types?: components["schemas"]["NftActionType"][];
                /** @description Exclusive seek bound on blockchain logical time (`lt`), for descending pagination. */
                after_lt?: string;
                /** @description Inclusive lower bound for the transaction timestamp. */
                after_time?: components["parameters"]["AfterTime"];
                /** @description Inclusive upper bound for the transaction timestamp. */
                before_time?: components["parameters"]["BeforeTime"];
                /**
                 * @description Opaque server-generated continuation token. Reuse it only with the same filters and the
                 *     same `sort`; a different `sort` returns `400`. The token is an offset into the live
                 *     result set rather than a snapshot, so rows inserted, removed or reordered between
                 *     requests can produce duplicates or skips. The feed ends at `page_info.has_more = false`
                 *     with `page_info.next_cursor = null`.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Filter by deal contract address. */
                deal_address?: components["schemas"]["AddressObject"];
                /** @description Page size, up to `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description NFT history ordering mode. */
                sort?: "time.desc" | "time.asc" | "price_ton.desc" | "price_ton.asc";
                /**
                 * @deprecated
                 * @description Deprecated alias for `action_types`. Ignored when `action_types` is also supplied.
                 */
                types?: components["schemas"]["NftActionType"][];
                /** @description Filter for transactions involving this wallet address. */
                user_address?: components["schemas"]["AddressObject"];
            };
            header?: never;
            path: {
                /** @description Either the 0-based index (`0`..`332`) or the item contract address. */
                nft_id: components["parameters"]["NftIdPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description NFT history */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NftTransactionListEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    getOffer: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description Offer contract address. */
                offer_address: components["parameters"]["OfferAddressPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Offer details */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OfferEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    getBestOffer: {
        parameters: {
            query: {
                /** @description Domain name to return the best active offer for. */
                domain_name: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Best offer */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BestOfferEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            404: components["responses"]["NotFound"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    listMyOffers: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Incoming and outgoing offers */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MyOffersEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    getStatus: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Freshness report */
            200: {
                headers: {
                    /** @description Always `no-store`. */
                    "Cache-Control"?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StatusEnvelope"];
                };
            };
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    getUser: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description User wallet address. */
                address: components["parameters"]["UserAddressPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description User profile */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    listUserActivity: {
        parameters: {
            query?: {
                /**
                 * @description Opaque server-generated continuation token. Reuse it only with the same filters and the
                 *     same `sort`; a different `sort` returns `400`. The token is an offset into the live
                 *     result set rather than a snapshot, so rows inserted, removed or reordered between
                 *     requests can produce duplicates or skips. The feed ends at `page_info.has_more = false`
                 *     with `page_info.next_cursor = null`.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Page size, up to `100`. */
                limit?: components["parameters"]["Limit"];
            };
            header?: never;
            path: {
                /** @description User wallet address. */
                address: components["parameters"]["UserAddressPath"];
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description User activity */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TransactionListEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
    searchUsers: {
        parameters: {
            query: {
                /**
                 * @description Opaque server-generated continuation token. Reuse it only with the same filters and the
                 *     same `sort`; a different `sort` returns `400`. The token is an offset into the live
                 *     result set rather than a snapshot, so rows inserted, removed or reordered between
                 *     requests can produce duplicates or skips. The feed ends at `page_info.has_more = false`
                 *     with `page_info.next_cursor = null`.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Page size, up to `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description Free-form string matched against public user identity fields. */
                search: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description User search results */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserListEnvelope"];
                };
            };
            400: components["responses"]["BadRequest"];
            401: components["responses"]["Unauthorized"];
            405: components["responses"]["MethodNotAllowed"];
            429: components["responses"]["TooManyRequests"];
            500: components["responses"]["InternalError"];
        };
    };
}

export type AddressObject = components["schemas"]["AddressObject"];
export type AgentApiToken = components["schemas"]["AgentApiToken"];
export type AgentApiTokenEnvelope = components["schemas"]["AgentApiTokenEnvelope"];
export type AutomationContractStatus = components["schemas"]["AutomationContractStatus"];
export type AutomationEligibility = components["schemas"]["AutomationEligibility"];
export type AvailableLabelFilterOptions = components["schemas"]["AvailableLabelFilterOptions"];
export type AvailableLabelFilterTag = components["schemas"]["AvailableLabelFilterTag"];
export type AvailableLabelItem = components["schemas"]["AvailableLabelItem"];
export type AvailableLabelListEnvelope = components["schemas"]["AvailableLabelListEnvelope"];
export type BackResolveEnvelope = components["schemas"]["BackResolveEnvelope"];
export type BackResolveResult = components["schemas"]["BackResolveResult"];
export type BestOfferEnvelope = components["schemas"]["BestOfferEnvelope"];
export type BestOfferSummary = components["schemas"]["BestOfferSummary"];
export type Bid = components["schemas"]["Bid"];
export type BidderAction = components["schemas"]["BidderAction"];
export type BidderActionKind = components["schemas"]["BidderActionKind"];
export type BidderActionListEnvelope = components["schemas"]["BidderActionListEnvelope"];
export type BidderActionStatus = components["schemas"]["BidderActionStatus"];
export type BidderAddDomainsPrepare = components["schemas"]["BidderAddDomainsPrepare"];
export type BidderAddDomainsPrepareEnvelope = components["schemas"]["BidderAddDomainsPrepareEnvelope"];
export type BidderAddDomainsPrepareRequest = components["schemas"]["BidderAddDomainsPrepareRequest"];
export type BidderBlockedReason = components["schemas"]["BidderBlockedReason"];
export type BidderConfig = components["schemas"]["BidderConfig"];
export type BidderConfigEnvelope = components["schemas"]["BidderConfigEnvelope"];
export type BidderContract = components["schemas"]["BidderContract"];
export type BidderDeployPrepare = components["schemas"]["BidderDeployPrepare"];
export type BidderDeployPrepareEnvelope = components["schemas"]["BidderDeployPrepareEnvelope"];
export type BidderDeployPrepareRequest = components["schemas"]["BidderDeployPrepareRequest"];
export type BidderDomainCounts = components["schemas"]["BidderDomainCounts"];
export type BidderDomainEntry = components["schemas"]["BidderDomainEntry"];
export type BidderDomainEntryInput = components["schemas"]["BidderDomainEntryInput"];
export type BidderDomainListEnvelope = components["schemas"]["BidderDomainListEnvelope"];
export type BidderFeeCard = components["schemas"]["BidderFeeCard"];
export type BidderFunding = components["schemas"]["BidderFunding"];
export type BidderInactiveReason = components["schemas"]["BidderInactiveReason"];
export type BidderLiveAuction = components["schemas"]["BidderLiveAuction"];
export type BidderPreparedEntry = components["schemas"]["BidderPreparedEntry"];
export type BidderReplaceDomainsPrepare = components["schemas"]["BidderReplaceDomainsPrepare"];
export type BidderReplaceDomainsPrepareEnvelope = components["schemas"]["BidderReplaceDomainsPrepareEnvelope"];
export type BidderReplaceDomainsPrepareRequest = components["schemas"]["BidderReplaceDomainsPrepareRequest"];
export type BidderStatus = components["schemas"]["BidderStatus"];
export type BidderStatusEnvelope = components["schemas"]["BidderStatusEnvelope"];
export type BidderUpdateDomainPrepare = components["schemas"]["BidderUpdateDomainPrepare"];
export type BidderUpdateDomainPrepareEnvelope = components["schemas"]["BidderUpdateDomainPrepareEnvelope"];
export type BidderUpdateDomainPrepareRequest = components["schemas"]["BidderUpdateDomainPrepareRequest"];
export type BidListEnvelope = components["schemas"]["BidListEnvelope"];
export type BuyerAddProxyInput = components["schemas"]["BuyerAddProxyInput"];
export type BuyerConfig = components["schemas"]["BuyerConfig"];
export type BuyerConfigEnvelope = components["schemas"]["BuyerConfigEnvelope"];
export type BuyerConfigPrepare = components["schemas"]["BuyerConfigPrepare"];
export type BuyerConfigPrepareEnvelope = components["schemas"]["BuyerConfigPrepareEnvelope"];
export type BuyerConfigPrepareRequest = components["schemas"]["BuyerConfigPrepareRequest"];
export type BuyerContract = components["schemas"]["BuyerContract"];
export type BuyerDeployPrepare = components["schemas"]["BuyerDeployPrepare"];
export type BuyerDeployPrepareEnvelope = components["schemas"]["BuyerDeployPrepareEnvelope"];
export type BuyerDeployPrepareRequest = components["schemas"]["BuyerDeployPrepareRequest"];
export type BuyerDesiredDomainInput = components["schemas"]["BuyerDesiredDomainInput"];
export type BuyerDesiredRegexInput = components["schemas"]["BuyerDesiredRegexInput"];
export type BuyerDesiredSet = components["schemas"]["BuyerDesiredSet"];
export type BuyerHealth = components["schemas"]["BuyerHealth"];
export type BuyerPendingTree = components["schemas"]["BuyerPendingTree"];
export type BuyerPurchase = components["schemas"]["BuyerPurchase"];
export type BuyerPurchaseKind = components["schemas"]["BuyerPurchaseKind"];
export type BuyerPurchaseListEnvelope = components["schemas"]["BuyerPurchaseListEnvelope"];
export type BuyerPurchaseStatus = components["schemas"]["BuyerPurchaseStatus"];
export type BuyerStatus = components["schemas"]["BuyerStatus"];
export type BuyerStatusEnvelope = components["schemas"]["BuyerStatusEnvelope"];
export type BuyerSubscriptions = components["schemas"]["BuyerSubscriptions"];
export type BuyerSubscriptionsEnvelope = components["schemas"]["BuyerSubscriptionsEnvelope"];
export type BuyerTreePrepare = components["schemas"]["BuyerTreePrepare"];
export type BuyerTreePrepareEnvelope = components["schemas"]["BuyerTreePrepareEnvelope"];
export type BuyerTreePrepareRequest = components["schemas"]["BuyerTreePrepareRequest"];
export type CharacterFilter = components["schemas"]["CharacterFilter"];
export type Completion = components["schemas"]["Completion"];
export type CurrencyAmountTotals = components["schemas"]["CurrencyAmountTotals"];
export type CurrencyCode = components["schemas"]["CurrencyCode"];
export type CurrencyCountTotals = components["schemas"]["CurrencyCountTotals"];
export type CurrentSaleSummary = components["schemas"]["CurrentSaleSummary"];
export type Deal = components["schemas"]["Deal"];
export type DealCapabilities = components["schemas"]["DealCapabilities"];
export type DealEnvelope = components["schemas"]["DealEnvelope"];
export type DealListEnvelope = components["schemas"]["DealListEnvelope"];
export type DealPricing = components["schemas"]["DealPricing"];
export type DealState = components["schemas"]["DealState"];
export type DealTiming = components["schemas"]["DealTiming"];
export type DealType = components["schemas"]["DealType"];
export type DnsRecords = components["schemas"]["DnsRecords"];
export type DnsRecordsStatus = components["schemas"]["DnsRecordsStatus"];
export type DnsRecordType = components["schemas"]["DnsRecordType"];
export type Domain = components["schemas"]["Domain"];
export type DomainActionType = components["schemas"]["DomainActionType"];
export type DomainActionTypeFilter = components["schemas"]["DomainActionTypeFilter"];
export type DomainEnvelope = components["schemas"]["DomainEnvelope"];
export type DomainLengthAnalyticsEntry = components["schemas"]["DomainLengthAnalyticsEntry"];
export type DomainListEnvelope = components["schemas"]["DomainListEnvelope"];
export type DomainStateFilter = components["schemas"]["DomainStateFilter"];
export type DomainStatus = components["schemas"]["DomainStatus"];
export type DomainStatusAnalytics = components["schemas"]["DomainStatusAnalytics"];
export type DomainSubscription = components["schemas"]["DomainSubscription"];
export type DomainZoneValue = components["schemas"]["DomainZoneValue"];
export type ErrorEnvelope = components["schemas"]["ErrorEnvelope"];
export type ErrorObject = components["schemas"]["ErrorObject"];
export type JettonPrices = components["schemas"]["JettonPrices"];
export type JettonPricesEnvelope = components["schemas"]["JettonPricesEnvelope"];
export type LastSaleSummary = components["schemas"]["LastSaleSummary"];
export type MarketCharts = components["schemas"]["MarketCharts"];
export type MarketChartsEnvelope = components["schemas"]["MarketChartsEnvelope"];
export type MarketOverview = components["schemas"]["MarketOverview"];
export type MarketOverviewEnvelope = components["schemas"]["MarketOverviewEnvelope"];
export type MarketParticipants = components["schemas"]["MarketParticipants"];
export type MarketplaceConfig = components["schemas"]["MarketplaceConfig"];
export type MarketplaceConfigEnvelope = components["schemas"]["MarketplaceConfigEnvelope"];
export type MarketplaceDeployConfig = components["schemas"]["MarketplaceDeployConfig"];
export type MarketplacePromotionPeriodPrices = components["schemas"]["MarketplacePromotionPeriodPrices"];
export type MarketplacePromotionPrices = components["schemas"]["MarketplacePromotionPrices"];
export type MarketRecordBase = components["schemas"]["MarketRecordBase"];
export type MatchPreview = components["schemas"]["MatchPreview"];
export type MatchPreviewEnvelope = components["schemas"]["MatchPreviewEnvelope"];
export type Meta = components["schemas"]["Meta"];
export type Money = components["schemas"]["Money"];
export type MultipleOfferContract = components["schemas"]["MultipleOfferContract"];
export type MyOffers = components["schemas"]["MyOffers"];
export type MyOffersEnvelope = components["schemas"]["MyOffersEnvelope"];
export type NanotonAmount = components["schemas"]["NanotonAmount"];
export type Nft = components["schemas"]["Nft"];
export type NftActionType = components["schemas"]["NftActionType"];
export type NftCurrentSaleSummary = components["schemas"]["NftCurrentSaleSummary"];
export type NftEnvelope = components["schemas"]["NftEnvelope"];
export type NftLastSaleSummary = components["schemas"]["NftLastSaleSummary"];
export type NftListEnvelope = components["schemas"]["NftListEnvelope"];
export type NftStatus = components["schemas"]["NftStatus"];
export type NftStatusFilter = components["schemas"]["NftStatusFilter"];
export type NftTransaction = components["schemas"]["NftTransaction"];
export type NftTransactionListEnvelope = components["schemas"]["NftTransactionListEnvelope"];
export type Offer = components["schemas"]["Offer"];
export type OfferCapabilities = components["schemas"]["OfferCapabilities"];
export type OfferContractBase = components["schemas"]["OfferContractBase"];
export type OfferEnvelope = components["schemas"]["OfferEnvelope"];
export type OfferPricing = components["schemas"]["OfferPricing"];
export type OfferState = components["schemas"]["OfferState"];
export type OfferTiming = components["schemas"]["OfferTiming"];
export type OfferType = components["schemas"]["OfferType"];
export type PageInfo = components["schemas"]["PageInfo"];
export type PrepareBase = components["schemas"]["PrepareBase"];
export type PrepareBinding = components["schemas"]["PrepareBinding"];
export type PurchaseOfferContract = components["schemas"]["PurchaseOfferContract"];
export type RegexExpansionStatus = components["schemas"]["RegexExpansionStatus"];
export type RegexSubscription = components["schemas"]["RegexSubscription"];
export type ResolveEnvelope = components["schemas"]["ResolveEnvelope"];
export type ResolveResult = components["schemas"]["ResolveResult"];
export type SalesHistoryPoint = components["schemas"]["SalesHistoryPoint"];
export type Status = components["schemas"]["Status"];
export type StatusEnvelope = components["schemas"]["StatusEnvelope"];
export type StatusHeartbeat = components["schemas"]["StatusHeartbeat"];
export type StatusIndexedBlock = components["schemas"]["StatusIndexedBlock"];
export type StatusIndexer = components["schemas"]["StatusIndexer"];
export type StatusIssue = components["schemas"]["StatusIssue"];
export type StatusQueue = components["schemas"]["StatusQueue"];
export type StatusState = components["schemas"]["StatusState"];
export type StatusSubsystem = components["schemas"]["StatusSubsystem"];
export type StatusThresholds = components["schemas"]["StatusThresholds"];
export type StatusUpdateQueues = components["schemas"]["StatusUpdateQueues"];
export type TokenIntrospection = components["schemas"]["TokenIntrospection"];
export type TokenIntrospectionEnvelope = components["schemas"]["TokenIntrospectionEnvelope"];
export type TokenRevocationEnvelope = components["schemas"]["TokenRevocationEnvelope"];
export type TokenRevocationResult = components["schemas"]["TokenRevocationResult"];
export type TonProofChallenge = components["schemas"]["TonProofChallenge"];
export type TonProofChallengeEnvelope = components["schemas"]["TonProofChallengeEnvelope"];
export type TonProofDomain = components["schemas"]["TonProofDomain"];
export type TonProofProof = components["schemas"]["TonProofProof"];
export type TonProofTokenExchangeRequest = components["schemas"]["TonProofTokenExchangeRequest"];
export type TopSaleEntry = components["schemas"]["TopSaleEntry"];
export type TopSaleListEnvelope = components["schemas"]["TopSaleListEnvelope"];
export type Transaction = components["schemas"]["Transaction"];
export type TransactionActors = components["schemas"]["TransactionActors"];
export type TransactionListEnvelope = components["schemas"]["TransactionListEnvelope"];
export type TransactionMessage = components["schemas"]["TransactionMessage"];
export type TransactionOtherInfo = components["schemas"]["TransactionOtherInfo"];
export type TransactionRequest = components["schemas"]["TransactionRequest"];
export type TreePreview = components["schemas"]["TreePreview"];
export type User = components["schemas"]["User"];
export type UserEnvelope = components["schemas"]["UserEnvelope"];
export type UserListEnvelope = components["schemas"]["UserListEnvelope"];
export type UserProfile = components["schemas"]["UserProfile"];
export type UserProfileIdentity = components["schemas"]["UserProfileIdentity"];
export type UserProfileRankings = components["schemas"]["UserProfileRankings"];
export type UserProfileStatsByZone = components["schemas"]["UserProfileStatsByZone"];
export type UserProfileSummary = components["schemas"]["UserProfileSummary"];
export type UserProfileViewerContext = components["schemas"]["UserProfileViewerContext"];
export type UserRankingEntry = components["schemas"]["UserRankingEntry"];
export type UserRankingEnvelope = components["schemas"]["UserRankingEnvelope"];
export type UserSearchStats = components["schemas"]["UserSearchStats"];
export type UserSubscription = components["schemas"]["UserSubscription"];
export type UserTopDeal = components["schemas"]["UserTopDeal"];
export type UserZoneStats = components["schemas"]["UserZoneStats"];

export type BaseEnvelope<T> = components["schemas"]["BaseEnvelope"] & {
    data: T;
};
export type PaginatedEnvelope<T> = BaseEnvelope<{ items: T[] }> & {
    page_info: PageInfo;
};
type OperationParamsPart<T> = [NonNullable<T>] extends [never] ? Record<never, never> : NonNullable<T>;
type Simplify<T> = { [K in keyof T]: T[K] } & {};
type MergeOperationParams<TPath, TQuery> = Simplify<OperationParamsPart<TPath> & OperationParamsPart<TQuery>>;

export type BackResolveDomainParams = MergeOperationParams<operations["backResolveDomain"]["parameters"]["path"], operations["backResolveDomain"]["parameters"]["query"]>;
export type GetAutomationBuyerMatchPreviewParams = MergeOperationParams<operations["getAutomationBuyerMatchPreview"]["parameters"]["path"], operations["getAutomationBuyerMatchPreview"]["parameters"]["query"]>;
export type GetBestOfferParams = MergeOperationParams<operations["getBestOffer"]["parameters"]["path"], operations["getBestOffer"]["parameters"]["query"]>;
export type GetDealParams = MergeOperationParams<operations["getDeal"]["parameters"]["path"], operations["getDeal"]["parameters"]["query"]>;
export type GetDomainParams = MergeOperationParams<operations["getDomain"]["parameters"]["path"], operations["getDomain"]["parameters"]["query"]>;
export type GetMarketChartsParams = MergeOperationParams<operations["getMarketCharts"]["parameters"]["path"], operations["getMarketCharts"]["parameters"]["query"]>;
export type GetMarketOverviewParams = MergeOperationParams<operations["getMarketOverview"]["parameters"]["path"], operations["getMarketOverview"]["parameters"]["query"]>;
export type GetNftParams = MergeOperationParams<operations["getNft"]["parameters"]["path"], operations["getNft"]["parameters"]["query"]>;
export type GetOfferParams = MergeOperationParams<operations["getOffer"]["parameters"]["path"], operations["getOffer"]["parameters"]["query"]>;
export type GetTonProofPayloadParams = MergeOperationParams<operations["getTonProofPayload"]["parameters"]["path"], operations["getTonProofPayload"]["parameters"]["query"]>;
export type GetUserParams = MergeOperationParams<operations["getUser"]["parameters"]["path"], operations["getUser"]["parameters"]["query"]>;
export type ListAuctionBidsParams = MergeOperationParams<operations["listAuctionBids"]["parameters"]["path"], operations["listAuctionBids"]["parameters"]["query"]>;
export type ListAutomationBidderActionsParams = MergeOperationParams<operations["listAutomationBidderActions"]["parameters"]["path"], operations["listAutomationBidderActions"]["parameters"]["query"]>;
export type ListAutomationBidderDomainsParams = MergeOperationParams<operations["listAutomationBidderDomains"]["parameters"]["path"], operations["listAutomationBidderDomains"]["parameters"]["query"]>;
export type ListAutomationBuyerPurchasesParams = MergeOperationParams<operations["listAutomationBuyerPurchases"]["parameters"]["path"], operations["listAutomationBuyerPurchases"]["parameters"]["query"]>;
export type ListAvailableDomainLabelsParams = MergeOperationParams<operations["listAvailableDomainLabels"]["parameters"]["path"], operations["listAvailableDomainLabels"]["parameters"]["query"]>;
export type ListDealBidsParams = MergeOperationParams<operations["listDealBids"]["parameters"]["path"], operations["listDealBids"]["parameters"]["query"]>;
export type ListDealsParams = MergeOperationParams<operations["listDeals"]["parameters"]["path"], operations["listDeals"]["parameters"]["query"]>;
export type ListDomainsParams = MergeOperationParams<operations["listDomains"]["parameters"]["path"], operations["listDomains"]["parameters"]["query"]>;
export type ListDomainTransactionsParams = MergeOperationParams<operations["listDomainTransactions"]["parameters"]["path"], operations["listDomainTransactions"]["parameters"]["query"]>;
export type ListNftsParams = MergeOperationParams<operations["listNfts"]["parameters"]["path"], operations["listNfts"]["parameters"]["query"]>;
export type ListNftTransactionsGlobalParams = MergeOperationParams<operations["listNftTransactionsGlobal"]["parameters"]["path"], operations["listNftTransactionsGlobal"]["parameters"]["query"]>;
export type ListNftTransactionsParams = MergeOperationParams<operations["listNftTransactions"]["parameters"]["path"], operations["listNftTransactions"]["parameters"]["query"]>;
export type ListSalesParams = MergeOperationParams<operations["listSales"]["parameters"]["path"], operations["listSales"]["parameters"]["query"]>;
export type ListTopSalesParams = MergeOperationParams<operations["listTopSales"]["parameters"]["path"], operations["listTopSales"]["parameters"]["query"]>;
export type ListTransactionsParams = MergeOperationParams<operations["listTransactions"]["parameters"]["path"], operations["listTransactions"]["parameters"]["query"]>;
export type ListUserActivityParams = MergeOperationParams<operations["listUserActivity"]["parameters"]["path"], operations["listUserActivity"]["parameters"]["query"]>;
export type ListUserRankingsParams = MergeOperationParams<operations["listUserRankings"]["parameters"]["path"], operations["listUserRankings"]["parameters"]["query"]>;
export type PrepareAutomationBidderUpdateDomainParams = MergeOperationParams<operations["prepareAutomationBidderUpdateDomain"]["parameters"]["path"], operations["prepareAutomationBidderUpdateDomain"]["parameters"]["query"]>;
export type ResolveDomainParams = MergeOperationParams<operations["resolveDomain"]["parameters"]["path"], operations["resolveDomain"]["parameters"]["query"]>;
export type SearchUsersParams = MergeOperationParams<operations["searchUsers"]["parameters"]["path"], operations["searchUsers"]["parameters"]["query"]>;
