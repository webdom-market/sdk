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
         * @description Returns analytics derived from a precomputed snapshot.
         *     The response is not transactionally real-time.
         *     `snapshot_updated_at` is the snapshot generation timestamp exposed by the API.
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
         * @description Returns analytics derived from a precomputed snapshot.
         *     The response is not transactionally real-time.
         *     `snapshot_updated_at` is the snapshot generation timestamp exposed by the API.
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
         * @description Returns analytics derived from a precomputed snapshot.
         *     The response is not transactionally real-time.
         *     `snapshot_updated_at` is the snapshot generation timestamp exposed by the API.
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
         * @description Returns the latest jetton price snapshot exposed by the API.
         *     `source_timestamp` is the timestamp of the upstream price source snapshot used for these values.
         *     `generated_at` is the timestamp when this response payload was generated.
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
        get?: never;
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
         * @description Returns a single-use payload that the agent must sign via TON Proof.
         *     The payload is short-lived and is later exchanged for a bearer API token.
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
         * @description Verifies wallet ownership via TON Proof and issues a bearer API token bound to
         *     the authenticated wallet. The plaintext token is returned only once at creation time.
         */
        post: operations["exchangeTonProofForToken"];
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
         * @description Cursor contract:
         *     - `cursor` is an opaque server-generated continuation token.
         *     - The token is offset-based over the current ordered result set, not snapshot-based.
         *     - Reuse `next_cursor` only with the same `sort` and the same filter set.
         *     - Reusing a cursor with a different `sort` returns `400`.
         *     - If matching rows are inserted, removed, or reordered between requests, duplicates or skips are possible.
         *     - The end of the feed is indicated by `page_info.has_more = false` and `page_info.next_cursor = null`.
         *     Price-sort handling:
         *     - For `price_ton.*` and `execution_price.*`, deals without the corresponding sort key are always placed at the end of the result set (`nulls_last`).
         *     - `domains_swap` rows do not interleave with priced deals for price-based sorts; they remain in the tail portion of the result set.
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
         * @description Machine-oriented domain discovery endpoint with cursor pagination.
         *     All query parameters are optional unless explicitly marked as required.
         *     Response shaping rules:
         *     - The endpoint returns only domains produced by the requested filtering and sorting.
         *     - No pinned or promoted domains are injected into the first page or any later page.
         *     - No `pinned_count` or similar out-of-band pinned-domain metadata is returned.
         *     Cursor contract:
         *     - `cursor` is an opaque server-generated continuation token.
         *     - The token is offset-based over the current ordered result set, not snapshot-based.
         *     - Reuse `next_cursor` only with the same `sort` and the same filter set.
         *     - Reusing a cursor with a different `sort` returns `400`.
         *     - If matching rows are inserted, removed, or reordered between requests, duplicates or skips are possible.
         *     - The end of the feed is indicated by `page_info.has_more = false` and `page_info.next_cursor = null`.
         *     Sort-key null handling:
         *     - For `current_price_ton.*`, `last_price_ton.*`, `last_sale_time.*`, `sale_created_at.*`, and `deal_ending_time.*`, rows without the sort key are always placed at the end of the result set (`nulls_last`), regardless of sort direction.
         *     Multi-value filter semantics:
         *     - `states`: OR
         *     - `categories`: OR
         *     - `marketplaces`: OR
         *     - `clubs`: OR
         *     - `dns_record_types`: AND
         *     - `search` + `regex`: AND when both are provided.
         *     - `characters`: AND. An unrecognized value returns `400`. The following combinations are
         *       mutually exclusive rather than invalid: they always yield an empty result set
         *       (`200` with `items: []`), never an error —
         *       `idn_domains` + `exclude_punycode`,
         *       `digits_only` + `exclude_digits`,
         *       `letters_only` + `digits_only`,
         *       `with_hyphens` + `exclude_hyphens`,
         *       `hyphen_separated` + `exclude_hyphens`.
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
         * @description Searches the prepared availability snapshot for currently unminted `.ton` labels.
         *     Cursor contract:
         *     - `cursor` is an opaque server-generated continuation token.
         *     - The token binds to the normalized regex, sort order, length filters, boolean filters, first-character filter, dataset tags, dataset categories, and the current snapshot token.
         *     - Reusing a cursor with different filters or after the snapshot is rebuilt returns `400`.
         *     - The end of the feed is indicated by `page_info.has_more = false` and `page_info.next_cursor = null`.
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
         * @description Lists TON DNS Club NFTs with their current sale status and price, using cursor pagination.
         *     The collection is fixed-size: indices run from `0` to `332` inclusive (333 NFTs).
         *     Cursor contract:
         *     - `cursor` is an opaque server-generated continuation token.
         *     - The token is offset-based over the current ordered result set, not snapshot-based.
         *     - Reuse `next_cursor` only with the same `sort` and the same filter set.
         *     - Reusing a cursor with a different `sort` returns `400`.
         *     - If matching rows are inserted, removed, or reordered between requests, duplicates or skips are possible.
         *     - The end of the feed is indicated by `page_info.has_more = false` and `page_info.next_cursor = null`.
         *     Sort-key null handling:
         *     - For `current_price_ton.*`, `last_sale_time.*`, and `sale_created_at.*`, rows without the sort key are always placed at the end of the result set (`nulls_last`), regardless of sort direction.
         *     Multi-value filter semantics:
         *     - `status`: OR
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
         * @description Results are ordered by chain position descending: `lt DESC`, then `tx_hash DESC`.
         *     Cursor contract:
         *     - `cursor` is an opaque server-generated continuation token.
         *     - The token is offset-based over the current ordered result set, not snapshot-based.
         *     - Reuse `next_cursor` only with the same request parameters.
         *     - If matching rows are inserted, removed, or reordered between requests, duplicates or skips are possible.
         *     - The end of the feed is indicated by `page_info.has_more = false` and `page_info.next_cursor = null`.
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
         * @description Ordered by descending blockchain position: `lt DESC`, then `tx_hash DESC`.
         *     Two pagination modes are available and should not be mixed:
         *     - `cursor`, the opaque continuation token echoed back as `page_info.next_cursor`. This is the mode `page_info` describes.
         *     - `after_lt`, an exclusive seek bound on blockchain logical time, for callers that prefer to drive paging from the last item they saw.
         *     The end of the feed is indicated by `page_info.has_more = false` and `page_info.next_cursor = null`.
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
         * @description Reverse-resolution semantics:
         *     - `200` with `domain_name = null` means no reverse mapping was found for the provided wallet address.
         *     - `404` is not used by this endpoint for reverse-resolution misses.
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
         * @description Resolution semantics:
         *     - `404` means the domain does not exist.
         *     - `200` with `resolved_wallet_address = null` means the domain exists, but no linked wallet or wallet DNS record is available.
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
         * @description Results are ordered by chain position descending: `lt DESC`, then `tx_hash DESC`.
         *     Cursor contract:
         *     - `cursor` is an opaque server-generated continuation token.
         *     - The token is offset-based over the current ordered result set, not snapshot-based.
         *     - Reuse `next_cursor` only with the same request parameters.
         *     - If matching rows are inserted, removed, or reordered between requests, duplicates or skips are possible.
         *     - The end of the feed is indicated by `page_info.has_more = false` and `page_info.next_cursor = null`.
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
         *     Cursor contract:
         *     - `cursor` is an opaque server-generated continuation token.
         *     - The token is offset-based over the current ordered result set, not snapshot-based.
         *     - Reuse `next_cursor` only with the same `sort` and the same filter set.
         *     - Reusing a cursor with a different `sort` returns `400`.
         *     - If matching rows are inserted, removed, or reordered between requests, duplicates or skips are possible.
         *     - The end of the feed is indicated by `page_info.has_more = false` and `page_info.next_cursor = null`.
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
         * @description A pre-filtered view over `GET /history/transactions`, hard-scoped to the
         *     `primary_purchase` and `secondary_purchase` action types. A caller-supplied `types`
         *     parameter is silently discarded, not rejected — use `GET /history/transactions` for
         *     arbitrary action-type filtering. Every other parameter of that endpoint is honoured here.
         *     Results default to chain position descending (`lt DESC`, then `tx_hash DESC`); an explicit
         *     `sort` overrides that ordering. `price_ton.*` excludes rows without a normalized TON price
         *     before sorting is applied; this is filtering, not `nulls_last`.
         *     Cursor contract:
         *     - `cursor` is an opaque server-generated continuation token.
         *     - The token is offset-based over the current ordered result set, not snapshot-based.
         *     - Reuse `next_cursor` only with the same `sort` and the same filter set.
         *     - Reusing a cursor with a different `sort` returns `400`.
         *     - If matching rows are inserted, removed, or reordered between requests, duplicates or skips are possible.
         *     - The end of the feed is indicated by `page_info.has_more = false` and `page_info.next_cursor = null`.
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
         * @description Cursor contract:
         *     - `cursor` is an opaque server-generated continuation token.
         *     - The token is offset-based over the current ordered result set, not snapshot-based.
         *     - Reuse `next_cursor` only with the same `sort` and the same filter set.
         *     - Reusing a cursor with a different `sort` returns `400`.
         *     - If matching rows are inserted, removed, or reordered between requests, duplicates or skips are possible.
         *     - The end of the feed is indicated by `page_info.has_more = false` and `page_info.next_cursor = null`.
         *     Ordering details:
         *     - `time.*` sorts are ordered by chain position using `lt` and `tx_hash`.
         *     - `domain.*` sorts use `domain_name` with `lt` and `tx_hash` as deterministic tie-breakers.
         *     - `price_ton.*` sorts use normalized TON value rather than a raw response field, with `lt` and `tx_hash` as deterministic tie-breakers.
         *     - `price_ton.asc|desc` excludes rows that do not have a normalized TON price before sorting is applied; this is filtering, not `nulls_last`.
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
         * @description Returns the current marketplace deploy configuration, including deploy fees,
         *     commission rates, and per-contract deployment constraints.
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
         * @description Returns a single TON DNS Club NFT identified either by its 0-based integer index (`0`..`332`)
         *     or by its item contract address in user-friendly TON address format.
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
         * @description Transaction history for a single TON DNS Club NFT identified either by its 0-based integer
         *     index (`0`..`332`) or by its item contract address.
         *     Cursor contract:
         *     - `cursor` is an opaque server-generated continuation token.
         *     - The token is offset-based over the current ordered result set, not snapshot-based.
         *     - Reuse `next_cursor` only with the same `sort` and the same filter set.
         *     - Reusing a cursor with a different `sort` returns `400`.
         *     - If matching rows are inserted, removed, or reordered between requests, duplicates or skips are possible.
         *     - The end of the feed is indicated by `page_info.has_more = false` and `page_info.next_cursor = null`.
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
         * @description Best-offer lookup semantics:
         *     - `404` means the domain does not exist.
         *     - `200` with `offer = null` means the domain exists, but there are no active offers.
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
         * @description `incoming` includes offers targeting domains currently controlled by the authenticated user,
         *     including domain-level quick-sale style multiple offers.
         *     Both `incoming` and `outgoing` contain only active, not-expired offers or offer rows.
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
         * @description Answers "how old is the data every other endpoint just served me?", so an agent can decide
         *     whether to act on a price or defer.
         *
         *     This is deliberately not a health probe. It always answers `200`, including when everything
         *     it inspects is broken: a source it cannot read contributes `state: unknown` and an `issues`
         *     entry rather than an error status, because a `5xx` would hand a generic HTTP client an
         *     exception instead of the payload it needs. Do not treat a non-`ok` `state` as a failed
         *     request.
         *
         *     Roll-up rules:
         *     - `unknown` never counts as healthy: at the top level it is folded into `degraded`, so the
         *       top-level `state` is only ever `ok`, `degraded` or `stale`, while a section or subsystem
         *       may report `unknown`.
         *     - the top-level `state` is the worst of the indexer, the update queues and every subsystem.
         *     - `update_queues.dead_letter_depth` is reported but deliberately excluded from `state`: a
         *       parked poison pill is an operator task, not a statement about the freshness of what is
         *       being served now.
         *
         *     The snapshot is cached for a couple of seconds and shared across workers;
         *     `cache_age_seconds` reports the age of the copy you received. Responses carry
         *     `Cache-Control: no-store` — an intermediary caching a freshness report would defeat it.
         *     No authentication is required, though a presented token is still honoured for rate-limit
         *     scoping. This route is charged at a fraction of a normal request, since it is what a client
         *     polls while it is already being throttled.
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
         * @description This endpoint accepts optional bearer authentication.
         *     When the caller is authenticated, viewer-dependent fields are resolved relative to that viewer.
         *     For unauthenticated requests:
         *     - `viewer_context.is_owner = false`
         *     - `viewer_context.is_watching = false`
         *     - `subscription = null`
         *     `subscription` is non-null only when the caller is authenticated as the requested address.
         *     This endpoint never returns `404`: an address with no stored profile returns `200` with a
         *     default public placeholder carrying zeroed summary statistics and an empty profile.
         *     A syntactically invalid address returns `400`.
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
         * @description Results are ordered by chain position descending: `lt DESC`, then `tx_hash DESC`.
         *     Cursor contract:
         *     - `cursor` is an opaque server-generated continuation token.
         *     - The token is offset-based over the current ordered result set, not snapshot-based.
         *     - Reuse `next_cursor` only with the same request parameters.
         *     - If matching rows are inserted, removed, or reordered between requests, duplicates or skips are possible.
         *     - The end of the feed is indicated by `page_info.has_more = false` and `page_info.next_cursor = null`.
         *     This endpoint never returns `404`: it performs no user lookup, so an address with no
         *     recorded activity returns `200` with an empty page. A syntactically invalid address returns `400`.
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
         * @description Searches users by a generic search string across supported identity fields.
         *     Results use the endpoint-defined deterministic search ranking for the current `search` value.
         *     Cursor contract:
         *     - `cursor` is an opaque server-generated continuation token.
         *     - The token is offset-based over the current ordered result set, not snapshot-based.
         *     - Reuse `next_cursor` only with the same `search` value.
         *     - If matching rows or ranking inputs change between requests, duplicates or skips are possible.
         *     - The end of the feed is indicated by `page_info.has_more = false` and `page_info.next_cursor = null`.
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
         * @description Canonical user-friendly TON address string used across the public API.
         *     Wallet addresses are rendered in non-bounceable form (`UQ...`), contract addresses in
         *     bounceable form (`EQ...`). Both are 48 characters of URL-safe base64.
         * @example EQBE486yq6DUJMt-cvqj-_kk4Ft0NkPW5t8tjWLZkIR_WEB3
         */
        AddressObject: string;
        AgentApiToken: {
            /** @description Returned only at token creation time. */
            access_token: string;
            /** Format: date-time */
            expires_at: string | null;
            /**
             * @description Capabilities granted to this token. `["read"]` unless requested otherwise; read
             *     endpoints require no scope.
             */
            scopes: ("read" | "account" | "trade" | "automation" | "signing" | "tokens")[];
            /**
             * Format: uuid
             * @description Stable public identifier of this credential. Safe to log and to quote in support
             *     requests — unlike `access_token`, it is not a secret.
             */
            token_id: string;
            /** @enum {string} */
            token_type: "Bearer";
            wallet_address: components["schemas"]["AddressObject"];
        };
        AgentApiTokenEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["AgentApiToken"];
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
            /** @description Category from `available_domains.csv` when present. */
            category: string | null;
            /** @description Available `.ton` label without the suffix. */
            label: string;
            tags: ("eth_minted" | "sol_minted" | "top_100_web2" | "top_200_web2" | "top_500_web2" | "top_1k_web2" | "top_2k_web2" | "top_5k_web2" | "top_10k_web2" | "top_50k_web2" | "top_100k_web2" | "top_200k_web2" | "top_500k_web2" | "top_1m_web2")[];
        };
        AvailableLabelListEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: {
                filter_options: components["schemas"]["AvailableLabelFilterOptions"];
                /** @description Available `.ton` labels with dataset metadata. */
                items: components["schemas"]["AvailableLabelItem"][];
            };
            page_info: components["schemas"]["PageInfo"];
        };
        BackResolveEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["BackResolveResult"];
        };
        BackResolveResult: {
            /** @description Domain name resolved from the wallet address. `null` when no reverse mapping is found. */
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
                /** @description Best active offer for the domain. `null` when the domain exists but has no active offers. */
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
        BidListEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: {
                items: components["schemas"]["Bid"][];
            };
            page_info: components["schemas"]["PageInfo"];
        };
        /**
         * @description Character-set filter for the domain label. Filters are AND-ed, so these pairs are mutually
         *     exclusive and always produce an empty result set rather than an error: `idn_domains` +
         *     `exclude_punycode`, `digits_only` + `exclude_digits`, `letters_only` + `digits_only`,
         *     `with_hyphens` + `exclude_hyphens`, and `hyphen_separated` + `exclude_hyphens`.
         * @enum {string}
         */
        CharacterFilter: "exclude_hyphens" | "exclude_digits" | "idn_domains" | "exclude_punycode" | "digits_only" | "letters_only" | "with_hyphens" | "hyphen_separated";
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
         * @description The live listing a domain is currently on. Covers all four shapes: a fix-price sale, a
         *     secondary auction, a swap contract, and a primary `.ton` / `.t.me` auction — the last of
         *     which has no deal row at all, so `address` is the domain's own item contract and this
         *     object is the entire surface an agent gets for it.
         *
         *     The four bid fields are always present. They are `null` for a fix-price sale and a swap,
         *     and on an auction that has not yet received a bid.
         */
        CurrentSaleSummary: {
            address: components["schemas"]["AddressObject"];
            /** Format: date-time */
            created_at: string;
            deal_type: components["schemas"]["DealType"];
            last_bid_value: components["schemas"]["Money"] | null;
            last_bidder_address: (string & components["schemas"]["AddressObject"]) | null;
            /**
             * @description Instant-buy price of the auction, and `null` when it has none. Unlike `DealPricing`,
             *     this object has no second field to tell a `0` apart from an absent buy-now, so the
             *     contract's `0` is reported as `null` rather than as a Money object of zero — an agent
             *     that prefers an instant buy whenever it undercuts `price` must not read "free".
             */
            max_bid_value: components["schemas"]["Money"] | null;
            /**
             * Format: double
             * @description Multiplicative bid step, for example `1.05` for +5%. Always a multiplier, for every
             *     contract family — the two oldest Getgems auction versions store it as a percentage
             *     internally and it is normalized on the way out.
             *
             *     It is the relative term only, and the absolute term that accompanies it differs by
             *     zone, so do not apply one rule to both:
             *       * `.t.me` primary auction — `max(last_bid + 1 TON, ceil(last_bid * increment))`.
             *         The 1 TON floor dominates below ~20 TON at a 5% step.
             *       * `.ton` primary auction — no absolute step at all; the floor is exactly
             *         `floor(last_bid * 105 / 100)`.
             *       * secondary auctions — see `DealPricing.min_bid_increment`.
             *     In every case `price` above already carries the resulting next minimum bid, so
             *     prefer it over re-deriving the ladder.
             */
            min_bid_increment: number | null;
            /** @description Asking price for a fix-price sale, or `next_min_bid` for an auction. `null` for a swap. */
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
             * @description Whether a bid would be accepted right now. `false` on non-auction deals.
             *
             *     This DOES account for `start_time`, but asymmetrically, because the contract does: a
             *     future `start_time` blocks a bid only when `timing.is_deferred` is `false`. A
             *     deferred lot that has not opened yet stays biddable — the first bid is what starts it
             *     (see `timing.is_deferred`).
             *
             *     It does NOT tell you how much to attach: see `pricing.bid_msg_value_overhead` and
             *     `pricing.bid_gas_value`.
             */
            bid_available: boolean;
            /**
             * @description Whether a cancel would succeed right now — restricted to the genuine cancel, never
             *     settlement (see `settlement_available`).
             *
             *     On an auction that means the lot is still ACTIVE and has NO bids; a zero-bid cancel is
             *     time-unrestricted and works before `start_time` and mid-window alike. Once a bid
             *     stands, the cancel op throws until the auction has ended, and after that it settles
             *     rather than cancels. On a fix-price sale it means the sale is ACTIVE. On a swap it
             *     means the swap is still awaiting a participant — note that for a swap, expiry is a
             *     REASON to cancel, not a bar, and that a swap declined before expiry keeps a future
             *     `valid_until` forever, so `state` and not `valid_until` is what governs.
             *
             *     The flag cannot express sender scope, and the contracts do: the zero-bid auction
             *     cancel is seller-or-admin only, and a buyer agent sending it gets an
             *     incorrect-sender rejection.
             */
            cancellation_available: boolean;
            /**
             * @description Whether a purchase would be accepted right now. On a fix-price sale this carries the
             *     contract's domain-freshness precondition as well as the deal's own validity: every
             *     sale family asserts, separately from `valid_until`, that the held domain was renewed
             *     within the last 365 days, and rejects with exit code 45 otherwise. Auto-renew lets
             *     `valid_until` run far past that point, so `valid_until > now` alone is not sufficient
             *     and this flag can be `false` on a sale whose `valid_until` is years away.
             *     Telegram-username sales are exempt from the freshness rule.
             */
            purchase_available: boolean;
            /**
             * @description Whether the auction's cancel/stop op would SETTLE it right now — the lot is ACTIVE,
             *     has a standing bid, and `valid_until` has passed. This is a different action from
             *     `cancellation_available` even though the contracts share one op code for both: it
             *     pays the seller and transfers the domains to the last bidder, and it additionally
             *     accepts the last bidder as sender, not only the seller or admin.
             *
             *     `false` on fix-price sales, swaps, and any auction that is not past its end with a
             *     bid standing.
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
        DealPricing: {
            /**
             * @description How a bid is denominated. `true` for TON-settled auctions, where the bid IS the
             *     message value and `bid_msg_value_overhead` must be added to it. `false` for
             *     jetton-settled auctions, where `next_min_bid` is a jetton amount transferred
             *     UNCHANGED and the TON requirement rides separately on the transfer
             *     (`bid_gas_value`). `null` on non-auction deals.
             */
            bid_amount_is_msg_value?: boolean | null;
            /**
             * @description Minimum TON that must ride on a JETTON bid — the `forward_ton_amount` of the TEP-74
             *     transfer, since the jetton wallet forwards the notification with PAY_GAS_SEPARATELY
             *     and the contract asserts on the notification's own value. Always in TON, and never
             *     added to the jetton amount: the transferred jettons are compared to `next_min_bid`
             *     verbatim.
             *
             *     Falling short is rejected with `EXC_OUT_OF_GAS` (13), NOT `EXC_BID_TOO_LOW`, and the
             *     jettons are returned as a transfer notification whose comment is literally
             *     `Error. Code 13` — that string is the machine-readable detection signal. Note also
             *     that a `forward_ton_amount` of 0 suppresses the notification entirely, so the jettons
             *     land in the auction's wallet with no bid ever registering.
             *
             *     Over-attaching here IS safe, unlike `bid_msg_value_overhead`: the surplus stays on
             *     the auction's TON balance and never joins the registered jetton bid. The published
             *     figure already carries a one-sided margin and includes every optional branch.
             *
             *     `null` on TON-settled auctions, on getgems/telemint auctions, and on non-auction
             *     deals.
             */
            bid_gas_value?: components["schemas"]["Money"] | null;
            /**
             * @description TON to attach ON TOP OF `pricing.next_min_bid` when bidding on this specific deal.
             *     Always in TON. Prefer this over `/marketplace/config`'s deprecated
             *     `webdom_auction_bid_overhead`, which is a single scalar and is wrong for most deals.
             *
             *     A webdom TON auction subtracts a reserve from the message value BEFORE checking it
             *     against the minimum, so a bid of exactly `next_min_bid` is rejected with
             *     `EXC_BID_TOO_LOW` (61). The rejection is non-bouncing: the funds come back, the bid
             *     never registers, and the window keeps ticking — there is no error to catch. The
             *     amount is neither flat nor universal: it changed twice across deployed code
             *     revisions of the single-domain family, and the multiple-domain family scales it with
             *     `domains_total`, which is why it is published per deal rather than as a constant.
             *
             *     Sizing is one-sided in BOTH directions: the surplus is registered as part of your own
             *     bid, so over-attaching outbids yourself by it. Attach exactly this value.
             *
             *     `0` for getgems/telemint auctions, which register the message value verbatim.
             *     `null` on jetton-settled auctions (use `bid_gas_value`), on non-auction deals, and
             *     on the one legacy multiple-TON revision whose reserve is a deploy-time storage field
             *     this API does not index.
             */
            bid_msg_value_overhead?: components["schemas"]["Money"] | null;
            /**
             * Format: double
             * @description THIS deal's own commission factor, frozen at deploy. Not the same as
             *     `/marketplace/config`'s value, which is the PRE-DISCOUNT deploy-time input: each deal
             *     scales it down by the seller's commission discount at deploy, and it is never updated
             *     when the marketplace default moves. In practice almost no live deal carries the
             *     marketplace default.
             *
             *     For auctions and fix-price sales the marketplace receives
             *     `min(price_or_winning_bid * commission_factor, max_commission)`, withheld from the
             *     SELLER's payout — a buyer sends only the price or bid and never adds it.
             *     (Purchase offers work the opposite way: the offer's balance is debited by
             *     `price + commission`, so an offer maker must fund both.)
             *
             *     On fix-price sales the contract stores an ABSOLUTE commission and this factor is
             *     re-derived as `commission / price`, so it is exact only to 1e-4 of price.
             */
            commission_factor?: number | null;
            execution_price_ton: components["schemas"]["Money"] | null;
            /** @description Standing highest bid. `null` before the first bid, and on non-auction deals. */
            last_bid_value: components["schemas"]["Money"] | null;
            /**
             * @description Instant-buy price of an auction. `null` on a fix-price sale and on a swap. An auction
             *     configured without a buy-now reports `0` here, which means "no instant buy", not
             *     "free" — `price` is `null` in that case, which is how the two are told apart on this
             *     surface. While the auction is still running `price` otherwise mirrors this value,
             *     since an auction has no price column.
             */
            max_bid_value: components["schemas"]["Money"] | null;
            /**
             * @description Per-deal cap on the commission — settlement takes `min(bid * commission_factor,
             *     max_commission)`, so `commission_factor` alone overstates the fee whenever the cap
             *     binds, which it commonly does. `null` on non-auction deals.
             */
            max_commission?: components["schemas"]["Money"] | null;
            /**
             * Format: double
             * @description Multiplicative bid step, for example `1.05` for +5%. Always a multiplier, for every
             *     contract family — the two oldest Getgems auction versions store it as a percentage
             *     internally and it is normalized on the way out. `next_min_bid` cannot be inverted
             *     into this value — it is `max(last_bid_value * min_bid_increment, last_bid_value +
             *     absolute_step)`, and on a cheap auction the absolute floor wins — so both terms are
             *     published.
             *
             *     The absolute step is family-dependent, and is NOT always 0.1 TON:
             *       * TON auctions (`simple_ton`, `multiple_ton`) — 0.1 TON.
             *       * `multiple_jetton` — 1000 base units of the settlement jetton.
             *       * `simple_jetton` — none; the relative term is the whole rule.
             *       * `.ton` primary auctions (the `current_sale` mirror, not this schema) have no
             *         absolute step at all: the floor is exactly `floor(last_bid_value * 105 / 100)`.
             *
             *     `null` on non-auction deals.
             */
            min_bid_increment: number | null;
            min_bid_value: components["schemas"]["Money"] | null;
            next_min_bid: components["schemas"]["Money"] | null;
            /**
             * @description Asking price of a fix-price sale. An auction has no price column, so for one this
             *     carries the instant-buy price (`max_bid_value`) while it is still running, and the
             *     winning bid (`last_bid_value`) once it has settled with a bidder — never the unused
             *     buy-now cap of a closed auction, which would read as a sale at a price nothing
             *     traded at. `null` on a swap, and on an auction with no instant buy and no winner.
             */
            price: components["schemas"]["Money"] | null;
        };
        /**
         * @description Lifecycle state of a deal. The set of reachable values depends on the deal type:
         *     - `fix_price_sale` and `auction` emit `uninitialized`, `active`, `completed` or `cancelled`;
         *     - `domains_swap` emits `waiting_for_left`, `waiting_for_right`, `completed` or `cancelled`, where the two
         *       waiting states name the side that has not yet delivered its domains or payment.
         *     As a `states` filter value on `GET /catalog/deals`, `active` additionally selects swaps in
         *     `waiting_for_left` or `waiting_for_right`, so a type-agnostic "live deals" query works without
         *     enumerating per-type states. `uninitialized` never matches a swap.
         * @enum {string}
         */
        DealState: "uninitialized" | "active" | "waiting_for_left" | "waiting_for_right" | "completed" | "cancelled";
        DealTiming: {
            /** Format: date-time */
            created_at: string;
            /**
             * @description `valid_until - start_time`, the auction's configured window length. Load-bearing only
             *     when `valid_until_is_provisional` is `true`, where it — not `valid_until` — is what
             *     the first bid carries forward. `null` on non-auction deals.
             */
            duration_seconds?: number | null;
            /**
             * @description Whether the auction is deferred rather than opening immediately. `false` on
             *     fix-price sales and swaps. The value is the contract getter's already-masked
             *     `isDeferred && now < start_time`, so `is_deferred == true` implies the auction had
             *     not opened as of `last_updated_at`.
             *
             *     A future `start_time` means two different things depending on this flag, and
             *     `capabilities.bid_available` reflects both:
             *       * `is_deferred == true` — the lot IS biddable; the first bid is what STARTS the
             *         auction, re-anchoring `start_time`/`valid_until` to that moment (see
             *         `valid_until_is_provisional`).
             *       * `is_deferred == false` — the lot is NOT biddable until `start_time`; the contract
             *         rejects the bid with exit code 44 (deal not active) and returns the funds in a
             *         plain non-bounce message, so do not read the absence of a bounce as success.
             *     These two cases are exhaustive.
             */
            is_deferred: boolean;
            /** Format: date-time */
            last_bid_time: string | null;
            /** Format: date-time */
            start_time: string | null;
            /**
             * @description Anti-snipe prolongation. A bid guarantees at least this many seconds remain: the
             *     contract sets the end to `max(current_end, bid_time + time_increment_seconds)` — it
             *     RESETS the deadline to `bid_time + time_increment_seconds` rather than shifting it by
             *     that amount. Projecting `valid_until + time_increment_seconds` therefore overstates
             *     the new deadline by however much time was left when the bid landed. Since a bid is
             *     only accepted while `bid_time < valid_until`, the realised extension is always
             *     strictly less than the full increment, and a bid arriving at the start of the window
             *     can extend the auction by as little as one second.
             *
             *     Multiple-domain auctions additionally cap the new end at the lot's domain-renewal
             *     horizon (~1 year from the auction's creation). That cap can only shorten the
             *     extension; the end time never moves earlier.
             *
             *     `timing.valid_until` is re-read from chain on every index pass and is always the
             *     authoritative deadline — prefer re-polling it over predicting it. Not the same number
             *     as `/marketplace/config`'s `min_time_increment`, which is the deploy-time floor a
             *     seller may configure. `null` on non-auction deals.
             */
            time_increment_seconds: number | null;
            /** Format: date-time */
            valid_until: string;
            /**
             * @description `true` when this auction is deferred and has not opened yet, in which case
             *     `valid_until` is an UPPER BOUND rather than the deadline.
             *
             *     The first bid re-anchors the window to the bid moment, keeping the DURATION and
             *     discarding the remaining lead time (`end_time := now + end_time - start_time`), so
             *     the effective end after a bid at time `T` is
             *     `T + max(duration_seconds, time_increment_seconds)` — always EARLIER than the
             *     published `valid_until`, by the full remaining lead, which can be months.
             *     `valid_until` holds only if nobody bids before `start_time`.
             *
             *     `false` on non-auction deals, on auctions that have already opened, and on
             *     getgems/telemint auctions, whose get-methods re-anchor internally.
             */
            valid_until_is_provisional?: boolean;
        };
        /** @enum {string} */
        DealType: "fix_price_sale" | "auction" | "domains_swap";
        DnsRecords: {
            /** @description Free-form text DNS record (dns_text). */
            description: string | null;
            /** @description Text DNS record (dns_text). Usually an image URL. */
            image: string | null;
            /** @description Text DNS record (dns_text). Newline-separated list of links. */
            links: string | null;
            /** @description Text DNS record (dns_text). Usually an image URL or a TON Storage bag id. */
            picture: string | null;
            raw: {
                [key: string]: unknown;
            };
            ton_site: string | null;
            ton_storage: string | null;
            wallet: string | null;
        };
        /** @enum {string} */
        DnsRecordType: "wallet" | "ton_storage" | "ton_site" | "picture" | "image" | "description" | "links";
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
            /** @description Packed relevance score serialized as a string because the value can exceed JavaScript's safe integer range. */
            relevance_score: string;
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
        /** @enum {string} */
        DomainZoneValue: "ton" | "t.me";
        ErrorEnvelope: {
            error: components["schemas"]["ErrorObject"];
            meta: components["schemas"]["Meta"];
            /** @enum {boolean} */
            success: false;
        };
        /**
         * @description Machine-readable failure description. `code` is the field to branch on; `message` is
         *     human-oriented and may be reworded without notice. The only other field ever emitted is
         *     `details`, and only when the raising site attaches one — no retry hint, remediation list or
         *     severity field exists outside `details`.
         */
        ErrorObject: {
            /**
             * @description Stable machine-readable reason. Several codes may share one HTTP status, so branch on
             *     `code` rather than on the status alone:
             *     - `400` — `INVALID_ARGUMENT`
             *     - `401` — `UNAUTHORIZED` (no credential presented where one is required), `TOKEN_INVALID`, `TOKEN_EXPIRED`, `TOKEN_REVOKED`
             *     - `403` — `FORBIDDEN`, `INSUFFICIENT_SCOPE` (token lacks the required scope), `PRECONDITION_FAILED` (caller is authorized but the resource is not in an actionable state)
             *     - `404` — `NOT_FOUND`
             *     - `405` — `METHOD_NOT_ALLOWED`
             *     - `409` — `CONFLICT`
             *     - `429` — `TOO_MANY_REQUESTS`
             *     - `500` — `INTERNAL_ERROR`
             *     - `503` — `SERVICE_UNAVAILABLE`
             * @enum {string}
             */
            code: "INVALID_ARGUMENT" | "UNAUTHORIZED" | "TOKEN_INVALID" | "TOKEN_EXPIRED" | "TOKEN_REVOKED" | "FORBIDDEN" | "INSUFFICIENT_SCOPE" | "PRECONDITION_FAILED" | "NOT_FOUND" | "METHOD_NOT_ALLOWED" | "CONFLICT" | "TOO_MANY_REQUESTS" | "INTERNAL_ERROR" | "SERVICE_UNAVAILABLE";
            /**
             * @description Optional structured context, present only for codes that define it. Known shapes:
             *     `TOO_MANY_REQUESTS` carries `scope` (`wallet`, `ip` or `auth`), `limit_rps`, `burst`,
             *     `retry_after_seconds` and a copy of `message`;
             *     `INSUFFICIENT_SCOPE` carries `required_scope` and `granted_scopes`;
             *     `TOKEN_EXPIRED` carries `expires_at` and `TOKEN_REVOKED` carries `revoked_at`;
             *     `METHOD_NOT_ALLOWED` carries `allowed_methods`;
             *     `INVALID_ARGUMENT` carries `max_bytes` on an oversized body and
             *     `max_expires_in_seconds` on a token TTL that exceeds the ceiling.
             */
            details?: {
                [key: string]: unknown;
            };
            message: string;
        };
        JettonPrices: {
            /**
             * Format: date-time
             * @description Timestamp when this response payload was generated.
             */
            generated_at: string;
            /**
             * Format: date-time
             * @description Modification time of the newer of the two daily `*_ton_history.json` series, which
             *     back the fallback path and are appended by the statistics loop. `null` when neither
             *     file is readable.
             */
            history_files_updated_at: string | null;
            /**
             * Format: date-time
             * @description When the worker that answered this request last completed a live upstream quote
             *     fetch. `null` when it never has — the prices above are then the history-file
             *     fallback, dated by `history_files_updated_at`. This is a per-process value, so two
             *     workers may legitimately report different timestamps for the same instant; each
             *     really is the age of the prices that worker served. A partial upstream outage
             *     deliberately backdates it.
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
            total_sales_count: components["schemas"]["CurrencyCountTotals"];
            total_sales_volume: components["schemas"]["CurrencyAmountTotals"];
        };
        MarketChartsEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["MarketCharts"];
        };
        MarketOverview: {
            domains_count: number;
            domains_on_sale_count: number;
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
             *     `pricing.bid_gas_value` instead.** This scalar is correct for exactly ONE family at
             *     ONE code revision: a webdom SINGLE-domain TON auction (`type: auction`,
             *     `pricing.next_min_bid.currency == "TON"`, one entry in `domain_names`) at the current
             *     code hash, whose contract subtracts its end-auction, notify-bidder and storage
             *     reserves from `msg_value` *before* checking the result against the next minimum bid.
             *     A bid attaching exactly `next_min_bid` is rejected with `EXC_BID_TOO_LOW`; the
             *     rejection does not bounce, so the funds come back but the bid never registers and the
             *     auction window keeps running.
             *
             *     It is WRONG everywhere else, and must NOT be read as covering every deal with
             *     `version_index` below `100`, as this field previously claimed:
             *       * single-domain TON auctions on older deployed revisions deduct a different fixed
             *         amount — up to 0.11 TON, more than double this value;
             *       * multiple-domain TON auctions deduct a per-domain reserve that scales with
             *         `domains_total` and already exceeds this value at a single domain;
             *       * jetton-settled webdom auctions deduct NOTHING from the bid — the transferred
             *         jetton amount is compared verbatim, so padding it is both dimensionally
             *         meaningless and harmful — and instead require TON on the transfer notification,
             *         rejected with `EXC_OUT_OF_GAS` (13) rather than `EXC_BID_TOO_LOW` (61). See
             *         `pricing.bid_gas_value`.
             *     Getgems-family auctions (`version_index` at or above `100`) credit `msg_value`
             *     verbatim and need no padding.
             */
            webdom_auction_bid_overhead: components["schemas"]["Money"];
        };
        MarketplaceConfigEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["MarketplaceConfig"];
        };
        /**
         * @description Deploy-time defaults for one contract family on the webdom marketplace.
         *
         *     `commission_factor*` and `max_commission*` here are the PRE-DISCOUNT inputs to the
         *     deploy function: each deal scales them down by the seller's commission discount and
         *     freezes the result in its own storage, and moving the marketplace default never updates
         *     an already-deployed deal. Read a deal's actual terms from `pricing.commission_factor`
         *     and `pricing.max_commission` — in practice almost no live deal carries these values.
         *
         *     `min_time_increment*` is the floor a seller may configure, not any deal's actual
         *     anti-snipe increment (see `timing.time_increment_seconds`).
         *
         *     This endpoint describes the WEBDOM marketplace only; it says nothing about
         *     getgems-family or Fragment deals, which make up a large share of the catalog.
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
             * @description The contract's own `domains_total`. Published because the multiple-domain auction and
             *     sale families scale their per-bid TON reserve by it, so without it
             *     `pricing.bid_msg_value_overhead` and `pricing.bid_gas_value` cannot be audited.
             *     May differ from `domain_names.length` while domains are still being transferred in.
             */
            domains_total?: number | null;
            /** Format: date-time */
            last_updated_at: string;
            participants: components["schemas"]["MarketParticipants"];
            /** @description Parsed contract version index inferred from the on-chain code hash. */
            version_index: number;
        };
        Meta: {
            api_version: string;
            /**
             * @description Freshness watermark for the data in this response: how far behind the chain the
             *     indexer was when it was served. A compact form of what `GET /status` reports in full,
             *     so a consumer of a catalog or history feed does not need a second round trip.
             *     Optional and not in `required`: it is absent on errors raised before the handler runs,
             *     on `GET /status` itself (which is the freshness answer), on `405` and `OPTIONS`
             *     responses, and when the deployment has the watermark disabled or could not compute it.
             */
            data_as_of?: {
                /**
                 * Format: date-time
                 * @description Chain generation time of the newest block the indexer had processed.
                 */
                chain_time: string | null;
                /** @description Wall clock minus `chain_time`, clamped at zero. */
                indexer_lag_seconds: number | null;
                state: components["schemas"]["StatusState"];
            };
            /** @description Correlation id for this request, also returned as the `X-Request-ID` header. */
            request_id: string;
        };
        /**
         * @description A currency amount, always carried as a base-unit integer string plus its scale, so no
         *     precision is lost. `amount_decimal` is a convenience rendering of the same value.
         * @example {
         *       "amount": "10100000000",
         *       "decimals": 9,
         *       "currency": "TON",
         *       "amount_decimal": 10.1
         *     }
         */
        Money: {
            /** @description Amount in the currency's smallest indivisible unit, as a decimal integer string. */
            amount: string;
            /**
             * Format: double
             * @description Human-readable decimal amount in the currency's major units, for example `10.1`.
             */
            amount_decimal: number;
            currency: components["schemas"]["CurrencyCode"];
            /** @description Number of decimal places between the base unit and the major unit. */
            decimals: number;
        };
        MultipleOfferContract: components["schemas"]["OfferContractBase"] & {
            /**
             * @description Every settlement currency present across this offer's rows. More than one entry
             *     means `pricing.price` is not attributable to an arbitrary name — mixing TON, USDT
             *     and WEB3 within one offer is the designed case, not an edge case.
             */
            distinct_currencies?: components["schemas"]["CurrencyCode"][];
            /** @enum {string} */
            offer_type: "multiple_offer";
            /**
             * @description The subset of `domain_names` the contract would actually accept right now —
             *     unsold, unexpired on that domain's OWN expiry, and funded in that domain's OWN
             *     currency. `domain_names` lists every unsold domain the offer covers, including
             *     ones whose sale would be rejected; only the names here are sellable. Present on
             *     the aggregated `/offers/{address}` record.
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
        Nft: {
            /** @description Item contract address in contract-friendly TON address format. */
            address: string;
            /** @description Collection contract address. */
            collection_address: string;
            current_sale: components["schemas"]["NftCurrentSaleSummary"] | null;
            /** @description 0-based NFT index within the TON DNS Club collection. */
            index: number;
            last_sale: components["schemas"]["NftLastSaleSummary"] | null;
            /** Format: date-time */
            last_updated_at: string | null;
            /** @description Display name, for example `TON DNS Club */
            name: string;
            /** @description 1-based human-readable NFT number, equal to `index + 1`. */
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
         * @description Action type of a TON DNS Club NFT transaction. `primary_purchase` is the mint itself:
         *     club NFTs were sold through dedicated minter contracts, so an item's deploy is a paid
         *     primary purchase. Those rows are backfilled from archive traces; the collection is fully
         *     minted, so no new ones are produced.
         * @enum {string}
         */
        NftActionType: "primary_purchase" | "secondary_purchase" | "put_on_sale" | "cancel_sale" | "put_on_auction" | "auction_bid" | "cancel_auction" | "transfer" | "change_sale_price";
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
             *     On a `multiple_offer` this means **at least one domain on this offer is sellable** —
             *     NOT that any given name in `domain_names` is. Each domain is funded and expires
             *     independently, so an offer can be `true` here while rejecting a specific domain with
             *     an out-of-gas or not-enough-jettons error (which returns the NFT, costing the seller
             *     only the attached gas). Use `sellable_domain_names`, or
             *     `GET /offers/best?domain=`, for a per-domain answer.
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
             *     currency. The offer family works the OPPOSITE way round from auctions and fix-price
             *     sales: the offer's balance is debited by `price + commission`, so the offer MAKER
             *     funds it on top of the price rather than it being withheld from the seller — an
             *     offer whose balance covers only `price` is rejected and the NFT is returned.
             *     Present only on per-domain rows (`GET /offers/mine`, `GET /offers/best`); `null` on
             *     the aggregated offer record and on `purchase_offer`s.
             */
            commission?: components["schemas"]["Money"] | null;
            /**
             * @description For a `purchase_offer`, the offered amount. For a `multiple_offer`, the price of the
             *     representative row — the highest-valued active listing, or the latest-expiring row
             *     when none is active. `null` only when the multiple offer has no rows at all.
             *
             *     On a `multiple_offer` this is NOT attributable to any particular name in
             *     `domain_names`: the contract stores an independent (price, currency, expiry, funding)
             *     tuple PER domain, and a single offer routinely mixes currencies — see
             *     `distinct_currencies`. The representative row may well be in a different currency
             *     from the domain you care about. `GET /offers/best?domain=` is the authoritative
             *     per-domain price/currency/expiry surface.
             */
            price: components["schemas"]["Money"] | null;
            /**
             * @description The seller's outstanding counterproposal on a `purchase_offer`, in the offer's own
             *     currency. Decisive, not informational: raising the offer's price to at least this
             *     value EXECUTES the purchase immediately at that price rather than merely bidding it
             *     up, and any price change made while a counterproposal stands costs an extra 0.05 TON
             *     to the marketplace. It also relaxes the buyer's cancel precondition.
             *
             *     `null` when no counterproposal stands, always `null` on a `multiple_offer` (that
             *     family has no counterproposal mechanism), and always `null` for getgems offers, whose
             *     get-method has no such field.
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
            /** @description Opaque continuation token for the next page. `null` when there is no next page. */
            next_cursor: string | null;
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
        ResolveEnvelope: components["schemas"]["BaseEnvelope"] & {
            data: components["schemas"]["ResolveResult"];
        };
        ResolveResult: {
            /** Format: date-time */
            last_updated_at: string;
            /** @description TON wallet address in user-friendly format. `null` when the domain exists but no linked wallet or wallet DNS record is available. */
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
            /** @description Age of the shared snapshot copy served to you. Zero on the request that built it. */
            cache_age_seconds: number;
            /**
             * Format: date-time
             * @description When this snapshot was built, which is `cache_age_seconds` before the current request was served.
             */
            checked_at: string;
            indexer: components["schemas"]["StatusIndexer"];
            issues: components["schemas"]["StatusIssue"][];
            /** @description Worst of the indexer, the update queues and every subsystem. Only ever `ok`, `degraded` or `stale` — `unknown` is folded into `degraded` here. */
            state: components["schemas"]["StatusState"];
            /**
             * @description Per-surface freshness, keyed by `domains`, `deals`, `nfts`, `analytics`, `top_sales`,
             *     `user_stats` and `jetton_prices`.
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
         * @description Advisory heartbeat published by the block scanner. It is the only source that can tell
         *     "alive but wedged" (present, with a large `stalled_for_seconds`) from "dead" (absent).
         *     A missing heartbeat alone is not an outage: the stored block tip remains authoritative.
         */
        StatusHeartbeat: {
            /** @description Seconds since the heartbeat was published. `null` when no heartbeat was readable. */
            age_seconds: number | null;
            last_progress_reason: string | null;
            present: boolean;
            processed_blocks: number | null;
            scanner_queue_size: number | null;
            /** @description How long the scanner has been making no progress, as reported by the scanner itself. */
            stalled_for_seconds: number | null;
        };
        /** @description Newest fully processed masterchain reference block, from the stored block table. */
        StatusIndexedBlock: {
            /**
             * Format: date-time
             * @description Block generation time on chain, not the time the row was written.
             */
            chain_time: string | null;
            /** @description Same instant as `chain_time`, as a Unix epoch in seconds. */
            chain_timestamp: number | null;
            ref_mc_seqno: number | null;
        };
        /**
         * @description How far behind the chain the indexer is. `lag_seconds` comes from the stored block tip and
         *     survives a Redis outage; `lag_blocks` comes from the heartbeat and is `null` without it.
         */
        StatusIndexer: {
            chain_head_seqno: number | null;
            heartbeat: components["schemas"]["StatusHeartbeat"];
            indexer_position_seqno: number | null;
            /** @description Masterchain blocks between the live chain head and the indexer's position. Clamped at zero. */
            lag_blocks: number | null;
            /** @description Wall clock minus the chain generation time of the newest processed block. Clamped at zero. */
            lag_seconds: number | null;
            last_indexed_block: components["schemas"]["StatusIndexedBlock"];
            /** @description Which source produced this section — `heartbeat`, `database`, or `null` when neither was readable. */
            source: string | null;
            state: components["schemas"]["StatusState"];
            /** @description Stored shard blocks not yet processed. */
            unprocessed_blocks: number | null;
        };
        /** @description One concrete reason the reported state is not `ok`. The list is empty when everything is healthy. */
        StatusIssue: {
            /**
             * @description Machine-readable reason. Currently one of `INDEXER_LAG_HIGH`, `INDEXER_LAG_BLOCKS_HIGH`,
             *     `INDEXER_HEARTBEAT_STALE`, `INDEXER_SCANNER_STALLED`,
             *     `INDEXER_STATUS_UNAVAILABLE`, `HEARTBEAT_UNAVAILABLE`,
             *     `DATABASE_UNAVAILABLE`, `QUEUE_BACKLOG_OLD`, `QUEUE_DEPTH_HIGH`, `QUEUES_UNAVAILABLE`,
             *     `SNAPSHOT_STALE`, `SNAPSHOT_UNAVAILABLE`, `STATISTICS_FILE_MALFORMED`,
             *     `STATISTICS_FILE_UNAVAILABLE`, `TOP_SALES_FILE_UNAVAILABLE`,
             *     `USER_STATS_SNAPSHOT_UNAVAILABLE` or `JETTON_PRICES_UNAVAILABLE`. The list is not
             *     closed; treat an unrecognized code as a generic degradation of `subsystem`.
             */
            code: string;
            /** @description Measured value that tripped the threshold. `null` for availability issues, which have nothing to measure. */
            observed: number | null;
            /** @description Dotted path of the thing at fault, for example `indexer` or `update_queues.domains`. */
            subsystem: string;
            /** @description Threshold the observed value crossed. `null` when the issue is not threshold-based. */
            threshold: number | null;
            /** @description Unit of `observed` and `threshold` — `seconds`, `blocks` or `items`. `null` when both are `null`. */
            unit: string | null;
        };
        /**
         * @description One update queue. Depth alone is a poor signal — a large queue draining in seconds is
         *     healthy, while three items whose oldest was enqueued minutes ago means the consumer is
         *     wedged — so age is reported alongside it.
         */
        StatusQueue: {
            depth: number;
            oldest_age_seconds: number | null;
            /**
             * Format: date-time
             * @description Enqueue time of the oldest pending item. `null` when the queue is empty.
             */
            oldest_enqueued_at: string | null;
        };
        /**
         * @description Freshness verdict for one part of the data plane.
         *     `unknown` means the source could not be read at all and is never evidence of health; where
         *     states are rolled up it is treated as `degraded`.
         * @enum {string}
         */
        StatusState: "ok" | "degraded" | "stale" | "unknown";
        /**
         * @description Freshness of one read surface. For chain-backed surfaces `as_of` is the worse of the chain
         *     tip the indexer has seen and the oldest event accepted but not yet applied, which is the
         *     honest answer to "how old is the row you just served me".
         */
        StatusSubsystem: {
            age_seconds: number | null;
            /** Format: date-time */
            as_of: string | null;
            /** @description What backs this surface — `indexer` for chain-backed data, otherwise the snapshot file or price feed it is read from. */
            source: string;
            state: components["schemas"]["StatusState"];
        };
        /**
         * @description The values this report compared against, echoed so a client can reason about the verdict
         *     instead of hardcoding its own limits. They are deployment-configurable.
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
             *     publishing a fresh heartbeat, so only `heartbeat.stalled_for_seconds` can tell
             *     "alive but stuck" from "healthy".
             */
            scanner_stalled_degraded_seconds: number;
            user_stats_max_age_seconds: number;
        };
        StatusUpdateQueues: {
            /** @description Items parked after repeated failures. Reported but deliberately excluded from `state`. */
            dead_letter_depth: number | null;
            /** @description Keyed by queue name — `domains`, `deals`, `marketplace` and `club`. Empty object when the queues could not be read. */
            queues: {
                [key: string]: components["schemas"]["StatusQueue"];
            };
            retrying_items: number | null;
            state: components["schemas"]["StatusState"];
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
            /** @description Optional token TTL. If omitted, the server default is used. */
            expires_in_seconds?: number | null;
            proof: components["schemas"]["TonProofProof"];
            wallet_address: components["schemas"]["AddressObject"];
            /** @description Hex-encoded wallet public key. */
            wallet_public_key: string;
        };
        TopSaleEntry: {
            buyer_address: (string & components["schemas"]["AddressObject"]) | null;
            buyer_nickname: string | null;
            currency: components["schemas"]["CurrencyCode"];
            domain_name: string;
            price_native: components["schemas"]["Money"];
            /** @description Exact normalized TON value in minor units. */
            price_ton_normalized: string;
            /** @description Exact normalized USDT value in minor units. */
            price_usdt_normalized: string | null;
            /** @description Exact normalized WEB3 value in minor units. */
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
        /**
         * @description Action-specific detail decoded from the transaction, projected through a fixed
         *     allow-list. Every property is optional: a key is present only when the action that
         *     produced the row carried it, so `other_info` is frequently `{}` (a plain transfer,
         *     for instance). No property is ever added outside this list — indexer internals such
         *     as `query_id`, `new_owner_code_hash` and the raw actor addresses already surfaced
         *     under `actors` are deliberately withheld.
         *
         *     Money-valued properties are `null` rather than absent when the deal's currency is
         *     one the API cannot scale (an `auction_v4` whose jetton wallet did not resolve);
         *     the same applies to timestamps decoded from an out-of-range contract value.
         */
        TransactionOtherInfo: {
            /** @description Single `{record_key: value}` entry added by a `change_records` action. */
            added_record?: {
                [key: string]: unknown;
            };
            /** @description Set on the `dns_auction_bid` row that opened the auction. */
            auction_started?: boolean;
            /** @description Whether a tracked Webdom auto-bidder placed the bid. */
            auto_bid?: boolean;
            /** @description Auto-bidder contract that placed the bid. Present only when `auto_bid` is true. */
            auto_bidder_address?: string & components["schemas"]["AddressObject"];
            /** @description Whether a tracked Webdom auto-buyer executed the purchase. */
            auto_buy?: boolean;
            /** @description Auto-buyer contract that executed the purchase. Present only when `auto_buy` is true. */
            auto_buyer_address?: string & components["schemas"]["AddressObject"];
            /**
             * @description The bid the item actually REGISTERED on a `dns_auction_bid` — i.e. the contract's
             *     `max_bid_amount` / `last_bid` after this transaction, which is the basis for the next
             *     bid's threshold. This is the only amount such a row carries; the top-level `price`
             *     mirrors it when no normalized sale price exists.
             *
             *     On the two auction-OPENING paths (`auction_started: true`) this is the value the item
             *     received, which is NOT the value the bidder sent to the collection: the collection
             *     checks the protocol minimum against its own inbound value and then forwards with fees
             *     deducted from the amount, so the registered opening bid sits slightly below the
             *     headline mint price. It is the registered value that governs the ladder, so that is
             *     what is published here.
             */
            bid_value?: components["schemas"]["Money"] | null;
            /**
             * @description Marketplace commission withheld from a completed sale, denominated in the sale's own
             *     currency. Absent when the decoded value was implausible for the sale (outside
             *     `0 .. price`) rather than published as a nonsense figure.
             */
            commission?: components["schemas"]["Money"] | null;
            /**
             * Format: date-time
             * @description Auction closing time as known at the time of this action.
             */
            end_time?: string | null;
            /**
             * Format: date-time
             * @description Listing expiry decoded from the deal's `valid_until`.
             */
            expiration_at?: string | null;
            /** @description Whether the deal covers more than one NFT. */
            is_collection?: boolean;
            marketplace_address?: (string & components["schemas"]["AddressObject"]) | null;
            /** @description Lower-cased marketplace name, for example `webdom`, `getgems` or `fragment`. */
            marketplace_name?: string | null;
            /**
             * @description Instant-buy price configured on `put_on_auction`. Zero means "no instant buy".
             *
             *     Webdom auctions encode "no instant buy" on-chain as a max-coins sentinel rather than
             *     as zero (their deploy function forbids zero outright, asserting
             *     `max_bid > min_bid > 0`), and their raw get-methods return that sentinel unchanged.
             *     It is normalized to `0` here so this field carries one convention across webdom,
             *     Fragment, Getgems and Marketapp rows alike.
             */
            max_bid?: components["schemas"]["Money"] | null;
            /** @description Opening bid configured on `put_on_auction`. */
            min_bid?: components["schemas"]["Money"] | null;
            /**
             * Format: double
             * @description Multiplicative bid step of a `.t.me` auction, for example `1.05` for +5%. This is the
             *     relative term ONLY — it is not the whole ladder. The contract's rule is
             *
             *         next_min_bid = max(last_bid + 1 TON,
             *                            ceil(last_bid * (100 + step_percent) / 100))
             *
             *     with an absolute 1 TON floor and a CEILING division on nanotons. A bid below that
             *     throws exit code 211, and the absolute floor dominates below ~20 TON at a 5% step,
             *     which is most of the live population — so `last_bid * min_bid_increment` alone
             *     systematically understates the next legal bid on cheap lots.
             *
             *     For a LIVE auction you do not need to model this at all: the authoritative next rung
             *     is already published as the domain's `current_sale.price`. These fields are for
             *     reconstructing a ladder forward from history.
             *
             *     `.t.me` only. `.ton` primary auctions have NO absolute step — their floor is exactly
             *     `floor(last_bid * 105 / 100)`.
             */
            min_bid_increment?: number;
            /**
             * @description Full DNS record set written by a `change_records` action, passed through verbatim.
             *     This is the only place a record change is ever persisted.
             */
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
             * @description Anti-snipe prolongation in seconds. A late bid RESETS the auction end to
             *     `bid_time + this value`; it is not added to the previous end, so the realised
             *     extension is always less than this number.
             */
            time_increment?: number;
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
         * @description Public user profile payload.
         *     Viewer-dependent fields are resolved relative to the authenticated caller when bearer auth is provided.
         *     For unauthenticated requests:
         *     - `viewer_context.is_owner = false`
         *     - `viewer_context.is_watching = false`
         *     - `subscription = null`
         */
        UserProfile: {
            address: components["schemas"]["AddressObject"];
            profile: components["schemas"]["UserProfileIdentity"];
            stats_by_zone: components["schemas"]["UserProfileStatsByZone"];
            /** @description Always present in the response. `null` when unavailable or not applicable. */
            subscription: components["schemas"]["UserSubscription"] | null;
            summary: components["schemas"]["UserProfileSummary"];
            viewer_context: components["schemas"]["UserProfileViewerContext"];
            watchlist_hidden: boolean;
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
        /**
         * @description Zone mapping is fixed and mirrors the persisted `UserStats` keys:
         *     - `all` <- `total`
         *     - `ton` <- `domains`
         *     - `tme` <- `usernames`
         */
        UserProfileStatsByZone: {
            all: components["schemas"]["UserZoneStats"];
            tme: components["schemas"]["UserZoneStats"];
            ton: components["schemas"]["UserZoneStats"];
        };
        UserProfileSummary: {
            domains_count_tme: number;
            domains_count_ton: number;
            domains_count_total: number;
            domains_on_auction_count: number;
            domains_on_sale_count: number;
            estimated_value_ton: number | null;
            most_expensive_purchase: components["schemas"]["UserTopDeal"];
            most_expensive_sale: components["schemas"]["UserTopDeal"];
            primary_purchases_count: number;
            primary_purchases_volume_ton: number;
            rankings: components["schemas"]["UserProfileRankings"];
            sales_count: number;
            sales_volume_ton: number;
            secondary_purchases_count: number;
            secondary_purchases_volume_ton: number;
            total_purchases_count: number;
            total_purchases_volume_ton: number;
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
                 *     `snapshot_updated_at` for that.
                 */
                generated_at: string;
                /**
                 * @description Whether `snapshot_age_seconds` has crossed the deployment's user-stats
                 *     freshness threshold (echoed as `thresholds.user_stats_max_age_seconds` by
                 *     `GET /status`). `null` when the age is unknown.
                 */
                is_stale: boolean | null;
                items: components["schemas"]["UserRankingEntry"][];
                /** @description Seconds since `snapshot_updated_at`. `null` whenever that field is `null`. */
                snapshot_age_seconds: number | null;
                /**
                 * Format: date-time
                 * @description When the statistics loop last *finished* rewriting the user-stats table these
                 *     rankings are read from. The honest "as of" for every `rating_value` below,
                 *     or — when the deployment writes no dedicated user-stats snapshot — the
                 *     enclosing statistics run's own stamp, which is a conservative lower bound
                 *     (the run writes it immediately *before* the user-stats phase, so the reading
                 *     can only over-report age). `null` when neither is readable.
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
            total_purchase_volume: components["schemas"]["Money"] | null;
            total_purchases_count: number;
            total_sale_volume: components["schemas"]["Money"] | null;
        };
        UserSubscription: {
            /** Format: date-time */
            end_at: string | null;
            is_active: boolean;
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
            total_purchases_count: number;
            total_purchases_volume_ton: number;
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
         * @description HTTP method not supported by this route. Returned inside the standard error envelope with
         *     `error.code = METHOD_NOT_ALLOWED` and `error.details.allowed_methods`, never as an HTML page.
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
         * @description A backend dependency or precomputed snapshot this endpoint reads is temporarily
         *     unavailable. `error.code = SERVICE_UNAVAILABLE`. The request itself was well-formed, so
         *     retrying it later is the correct response.
         */
        ServiceUnavailable: {
            headers: {
                "X-Request-ID": components["headers"]["RequestId"];
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ErrorEnvelope"];
            };
        };
        /**
         * @description Rate limit exceeded. `error.details.retry_after_seconds` repeats the `Retry-After` header,
         *     and `error.details.scope` names the bucket that rejected the request.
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
         * @description No credential was presented where one is required, or the presented bearer token is
         *     malformed, unknown, expired or revoked. `error.code` distinguishes the cases.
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
        /** @description Optional inclusive lower bound for event or transaction timestamp. */
        AfterTime: string;
        /** @description Optional inclusive upper bound for event or transaction timestamp. */
        BeforeTime: string;
        /**
         * @description Opaque server-generated continuation token for cursor pagination.
         *     For offset-based feeds in this API, the token binds to the endpoint ordering and, where applicable, to the explicit `sort` value.
         */
        Cursor: string;
        /** @description Deal contract address in user-friendly TON address format. */
        DealAddressPath: components["schemas"]["AddressObject"];
        /** @description Canonical domain name, including zone suffix, for example `alice.ton` or `alice.t.me`. */
        DomainNamePath: string;
        /** @description Optional domain zone filter. Use `ton` for `.ton` domains or `t.me` for Telegram usernames. */
        DomainZone: "ton" | "t.me";
        /** @description Optional page size. Default is `50`; maximum is `100`. */
        Limit: number;
        /** @description TON DNS Club NFT identifier, either the 0-based integer index (`0`..`332`) or the item contract address in user-friendly TON address format. */
        NftIdPath: string;
        /** @description Optional page size for the TON DNS Club NFT catalog. Default is `50`; maximum is `333`. */
        NftLimit: number;
        /** @description Offer contract address in user-friendly TON address format. */
        OfferAddressPath: components["schemas"]["AddressObject"];
        /** @description Optional inclusive upper bound for normalized TON price, in human-readable TON units such as `10.1`. */
        PriceTonMax: string;
        /** @description Optional inclusive lower bound for normalized TON price, in human-readable TON units such as `10.1`. */
        PriceTonMin: string;
        /** @description Optional case-insensitive regular expression matched against the full domain name. When combined with `search`, both filters are applied. */
        Regex: string;
        /** @description Required domain zone selector. Use `ton` for `.ton` domains or `t.me` for Telegram usernames. */
        RequiredDomainZone: "ton" | "t.me";
        /** @description Free-form search string interpreted by the target endpoint. */
        Search: string;
        /** @description Domain ordering mode. Reuse any returned cursor only with the same sort value. For `current_price_ton.*`, `last_price_ton.*`, `last_sale_time.*`, `sale_created_at.*`, and `deal_ending_time.*`, rows without the sort key are always placed at the end of the result set (`nulls_last`), regardless of sort direction. */
        SortCatalogDomains: "relevance.desc" | "name.asc" | "name.desc" | "name_length.asc" | "name_length.desc" | "last_renewal_time.desc" | "last_renewal_time.asc" | "registration_time.desc" | "registration_time.asc" | "current_price_ton.desc" | "current_price_ton.asc" | "last_price_ton.desc" | "last_price_ton.asc" | "last_sale_time.desc" | "last_sale_time.asc" | "last_price_difference_ton.desc" | "last_price_difference_ton.asc" | "sale_created_at.asc" | "sale_created_at.desc" | "deal_ending_time.asc" | "watchlists_count.desc";
        /** @description User wallet address in user-friendly TON address format. */
        UserAddressPath: components["schemas"]["AddressObject"];
    };
    requestBodies: never;
    headers: {
        /** @description Comma-separated list of methods the route accepts. Sent on `405`. */
        Allow: string;
        /** @description Burst size of the narrowest bucket applied to this request. */
        RateLimitLimit: number;
        /** @description Applied rate-limit policy string, for example `5rps; burst=20`. */
        RateLimitPolicy: string;
        /** @description Remaining whole requests currently available in that bucket. */
        RateLimitRemaining: number;
        /** @description Seconds until the next request is allowed for the exceeded scope. Sent on `429` only. */
        RateLimitReset: number;
        /**
         * @description Which bucket the reported figures describe. `wallet` and `ip` are the ordinary request
         *     buckets; `auth` is the separate, much tighter bucket charged for presenting a bad
         *     bearer credential, and appears only on a `429` that replaced a `401`.
         */
        RateLimitScope: "wallet" | "ip" | "auth";
        /**
         * @description Correlation id for this request, echoed from the caller's `X-Request-ID` request header or
         *     generated when absent. Present on every response, including errors, and mirrored in
         *     `meta.request_id`. Quote it in support requests.
         */
        RequestId: string;
        /** @description Seconds until the next request is allowed for the scope that exceeded the rate limit. Sent on `429` only. */
        RetryAfter: number;
    };
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    getMarketCharts: {
        parameters: {
            query: {
                /** @description Required domain zone selector. Use `ton` for `.ton` domains or `t.me` for Telegram usernames. */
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
                /** @description Required domain zone selector. Use `ton` for `.ton` domains or `t.me` for Telegram usernames. */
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
                /** @description Optional currency used to rank and normalize top-sale results. */
                currency?: components["schemas"]["CurrencyCode"];
                /** @description Required domain zone selector. Use `ton` for `.ton` domains or `t.me` for Telegram usernames. */
                domain_zone: components["parameters"]["RequiredDomainZone"];
                /** @description Optional page size. Default is `50`; maximum is `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description Zero-based page offset into the precomputed top-sales snapshot. */
                offset?: number;
                /** @description Required sale segment selector. Use `primary` for mints and `secondary` for resale transactions. */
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
                /** @description Optional domain zone filter. Use `ton` for `.ton` domains or `t.me` for Telegram usernames. */
                domain_zone?: components["parameters"]["DomainZone"];
                /** @description Optional page size. Default is `50`; maximum is `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description Required ranking metric used to order users. */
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
            query?: never;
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
    listDeals: {
        parameters: {
            query?: {
                /** @description Optional filter by buyer or latest bidder wallet address, depending on deal type. */
                buyer_address?: components["schemas"]["AddressObject"];
                /** @description Optional inclusive lower bound for deal creation time. */
                created_after?: string;
                /** @description Optional inclusive upper bound for deal creation time. */
                created_before?: string;
                /** @description Optional filter by the deal's native pricing currency. */
                currency?: components["schemas"]["CurrencyCode"];
                /**
                 * @description Opaque server-generated continuation token for cursor pagination.
                 *     For offset-based feeds in this API, the token binds to the endpoint ordering and, where applicable, to the explicit `sort` value.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Optional exact domain-name filter. Matches deals containing the specified domain. */
                domain_name?: string;
                /** @description Optional domain zone filter. Use `ton` for `.ton` domains or `t.me` for Telegram usernames. */
                domain_zone?: components["parameters"]["DomainZone"];
                /** @description Optional. Deal expiration lower bound. */
                expiration_after?: string;
                /** @description Optional. Deal expiration upper bound. */
                expiration_before?: string;
                /** @description Optional filter for multi-domain deals. `true` keeps collection-like deals; `false` keeps single-domain deals. */
                is_collection?: boolean;
                /** @description Optional page size. Default is `50`; maximum is `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description Optional filter by marketplace contract address. */
                marketplace_address?: components["schemas"]["AddressObject"];
                /** @description Optional inclusive upper bound for normalized TON price, in human-readable TON units such as `10.1`. */
                price_ton_max?: components["parameters"]["PriceTonMax"];
                /** @description Optional inclusive lower bound for normalized TON price, in human-readable TON units such as `10.1`. */
                price_ton_min?: components["parameters"]["PriceTonMin"];
                /** @description Optional filter by seller wallet address. */
                seller_address?: components["schemas"]["AddressObject"];
                /** @description Deal ordering mode. Reuse any returned cursor only with the same sort value. `execution_price.*` sorts by TON-normalized execution price. */
                sort?: "created_at.desc" | "created_at.asc" | "expiration.desc" | "expiration.asc" | "price_ton.desc" | "price_ton.asc" | "execution_price.desc" | "execution_price.asc";
                /** @description Optional deal state filters. Multiple values are combined with OR semantics. */
                states?: components["schemas"]["DealState"][];
                /** @description Optional deal type filters. Multiple values are combined with OR semantics. */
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
                /** @description Optional category filters. Multiple values are combined with OR semantics. */
                categories?: string[];
                /**
                 * @description Optional character-set filters for the label part of the domain. Multiple values are combined with AND semantics.
                 *     An unrecognized value returns `400`.
                 *     These combinations are mutually exclusive and always yield an empty result set (`200` with `items: []`), not an error: `idn_domains` + `exclude_punycode`, `digits_only` + `exclude_digits`, `letters_only` + `digits_only`, `with_hyphens` + `exclude_hyphens`, `hyphen_separated` + `exclude_hyphens`.
                 */
                characters?: components["schemas"]["CharacterFilter"][];
                /** @description Optional club-membership filters. Multiple values are combined with OR semantics. */
                clubs?: ("club_10k" | "club_100k")[];
                /**
                 * @description Opaque server-generated continuation token for cursor pagination.
                 *     For offset-based feeds in this API, the token binds to the endpoint ordering and, where applicable, to the explicit `sort` value.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Optional DNS record presence filters. Multiple values are combined with AND semantics. */
                dns_record_types?: components["schemas"]["DnsRecordType"][];
                /** @description Optional domain zone filter. Use `ton` for `.ton` domains or `t.me` for Telegram usernames. */
                domain_zone?: components["parameters"]["DomainZone"];
                /**
                 * @description Optional inclusive lower bound for domain expiration time.
                 *     Derived the same way as `expiration_before`, from `last_renewal_time + 366 days`.
                 */
                expiration_after?: string;
                /**
                 * @description Optional inclusive upper bound for domain expiration time.
                 *     There is no stored expiration column: expiry is derived as `last_renewal_time + 366 days`.
                 *     Domains with no recorded renewal are excluded whenever either expiration bound is supplied.
                 */
                expiration_before?: string;
                /** @description Optional filter by the domain moderation flag. */
                is_banned?: boolean;
                /** @description Optional page size. Default is `50`; maximum is `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description Optional filter by the linked wallet address resolved from the domain wallet record. */
                linked_wallet_address?: components["schemas"]["AddressObject"];
                /** @description Marketplace names. Supported values are `webdom`, `getgems`, `fragment`, `marketapp`. */
                marketplaces?: ("webdom" | "getgems" | "fragment" | "marketapp")[];
                /** @description Optional inclusive upper bound for the domain label length, excluding the zone suffix. */
                name_length_max?: number;
                /** @description Optional inclusive lower bound for the domain label length, excluding the zone suffix. */
                name_length_min?: number;
                /** @description Optional filter by the current owner wallet address. */
                owner_address?: components["schemas"]["AddressObject"];
                /** @description Optional inclusive upper bound for normalized TON price, in human-readable TON units such as `10.1`. */
                price_ton_max?: components["parameters"]["PriceTonMax"];
                /** @description Optional inclusive lower bound for normalized TON price, in human-readable TON units such as `10.1`. */
                price_ton_min?: components["parameters"]["PriceTonMin"];
                /** @description Optional case-insensitive regular expression matched against the full domain name. When combined with `search`, both filters are applied. */
                regex?: components["parameters"]["Regex"];
                /** @description Free-form search string interpreted by the target endpoint. */
                search?: components["parameters"]["Search"];
                /** @description Domain ordering mode. Reuse any returned cursor only with the same sort value. For `current_price_ton.*`, `last_price_ton.*`, `last_sale_time.*`, `sale_created_at.*`, and `deal_ending_time.*`, rows without the sort key are always placed at the end of the result set (`nulls_last`), regardless of sort direction. */
                sort?: components["parameters"]["SortCatalogDomains"];
                /** @description Optional domain state filters. Multiple values are combined with OR semantics. */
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
                /** @description Optional exact-match category filters from `available_domains.csv`. Multiple values are combined with OR semantics. */
                categories?: string[];
                /**
                 * @description Opaque server-generated continuation token for cursor pagination.
                 *     For offset-based feeds in this API, the token binds to the endpoint ordering and, where applicable, to the explicit `sort` value.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Optional first-character filter. Must be a single lowercase ASCII letter or digit. */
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
                /** @description Optional page size. Default is `50`; maximum is `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description Maximum label length. */
                max_len?: number;
                /** @description Minimum label length. */
                min_len?: number;
                /** @description Regex pattern for the label only, without the `.ton` suffix. Slash delimiters are accepted and normalized before execution. */
                regex: string;
                /** @description Lexicographic sort direction for the returned labels. */
                sort_order?: "asc" | "desc";
                /**
                 * @description Optional dataset-backed tag filters. Repeat the parameter or send a comma-separated list.
                 *     Minted tags are AND-ed together, WEB2 rank tags are OR-ed together, and different tag groups are combined with AND semantics.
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
                 * @description Opaque server-generated continuation token for cursor pagination.
                 *     For offset-based feeds in this API, the token binds to the endpoint ordering and, where applicable, to the explicit `sort` value.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Optional inclusive upper bound for the 0-based NFT index. */
                index_max?: number;
                /** @description Optional inclusive lower bound for the 0-based NFT index. */
                index_min?: number;
                /** @description Optional page size for the TON DNS Club NFT catalog. Default is `50`; maximum is `333`. */
                limit?: components["parameters"]["NftLimit"];
                /** @description Optional filter by the current owner wallet address. */
                owner_address?: components["schemas"]["AddressObject"];
                /** @description NFT ordering mode. Reuse any returned cursor only with the same sort value. For `current_price_ton.*`, `last_sale_time.*`, and `sale_created_at.*`, rows without the sort key are always placed at the end of the result set (`nulls_last`), regardless of sort direction. */
                sort?: "index.asc" | "index.desc" | "current_price_ton.asc" | "current_price_ton.desc" | "last_sale_time.desc" | "last_sale_time.asc" | "sale_created_at.desc" | "sale_created_at.asc";
                /** @description Optional NFT status filters. Multiple values are combined with OR semantics. */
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
                /** @description Deal contract address in user-friendly TON address format. */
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
                 * @description Opaque server-generated continuation token for cursor pagination.
                 *     For offset-based feeds in this API, the token binds to the endpoint ordering and, where applicable, to the explicit `sort` value.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Optional page size. Default is `50`; maximum is `100`. */
                limit?: components["parameters"]["Limit"];
            };
            header?: never;
            path: {
                /** @description Deal contract address in user-friendly TON address format. */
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
                /** @description Canonical domain name, including zone suffix, for example `alice.ton` or `alice.t.me`. */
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
                /** @description Optional transaction action-type filters. Multiple values are combined with OR semantics. */
                action_types?: components["schemas"]["DomainActionType"][];
                /** @description Optional exclusive seek cursor based on blockchain logical time (`lt`) for descending domain-history pagination. */
                after_lt?: string;
                /** @description Optional inclusive lower bound for event or transaction timestamp. */
                after_time?: components["parameters"]["AfterTime"];
                /** @description Optional inclusive upper bound for event or transaction timestamp. */
                before_time?: components["parameters"]["BeforeTime"];
                /**
                 * @description Opaque server-generated continuation token for cursor pagination.
                 *     For offset-based feeds in this API, the token binds to the endpoint ordering and, where applicable, to the explicit `sort` value.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Optional page size. Default is `50`; maximum is `100`. */
                limit?: components["parameters"]["Limit"];
            };
            header?: never;
            path: {
                /** @description Canonical domain name, including zone suffix, for example `alice.ton` or `alice.t.me`. */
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
                /** @description Required. Wallet address to back resolve. */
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
                /** @description Required. Domain name to resolve. */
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
                /** @description Optional inclusive lower bound for event or transaction timestamp. */
                after_time?: components["parameters"]["AfterTime"];
                /** @description Optional inclusive upper bound for event or transaction timestamp. */
                before_time?: components["parameters"]["BeforeTime"];
                /**
                 * @description Opaque server-generated continuation token for cursor pagination.
                 *     For offset-based feeds in this API, the token binds to the endpoint ordering and, where applicable, to the explicit `sort` value.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Optional page size. Default is `50`; maximum is `100`. */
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
                 * @description Optional transaction action-type filters. Multiple values are combined with OR semantics.
                 *     `types` is accepted as a deprecated alias for compatibility with `GET /history/transactions`; `action_types` takes precedence when both are sent.
                 */
                action_types?: components["schemas"]["NftActionType"][];
                /** @description Optional exclusive seek cursor based on blockchain logical time (`lt`) for descending NFT-history pagination. */
                after_lt?: string;
                /** @description Optional inclusive lower bound for event or transaction timestamp. */
                after_time?: components["parameters"]["AfterTime"];
                /** @description Optional inclusive upper bound for event or transaction timestamp. */
                before_time?: components["parameters"]["BeforeTime"];
                /**
                 * @description Opaque server-generated continuation token for cursor pagination.
                 *     For offset-based feeds in this API, the token binds to the endpoint ordering and, where applicable, to the explicit `sort` value.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Optional filter by deal contract address. */
                deal_address?: components["schemas"]["AddressObject"];
                /** @description Optional page size. Default is `50`; maximum is `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description Optional filter by the 0-based NFT index. */
                nft_index?: number;
                /** @description Feed ordering mode. Reuse any returned cursor only with the same sort value. */
                sort?: "time.desc" | "time.asc" | "price_ton.desc" | "price_ton.asc";
                /**
                 * @deprecated
                 * @description Deprecated alias for `action_types`. Ignored when `action_types` is also supplied.
                 */
                types?: components["schemas"]["NftActionType"][];
                /** @description Optional filter for transactions involving the specified wallet address. */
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
                /** @description Optional inclusive lower bound for event or transaction timestamp. */
                after_time?: components["parameters"]["AfterTime"];
                /** @description Optional inclusive upper bound for event or transaction timestamp. */
                before_time?: components["parameters"]["BeforeTime"];
                /**
                 * @description Opaque server-generated continuation token for cursor pagination.
                 *     For offset-based feeds in this API, the token binds to the endpoint ordering and, where applicable, to the explicit `sort` value.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Optional filter by deal contract address. */
                deal_address?: components["schemas"]["AddressObject"];
                /** @description Optional exact domain-name filter. */
                domain_name?: string;
                /** @description Optional domain zone filter. Use `ton` for `.ton` domains or `t.me` for Telegram usernames. */
                domain_zone?: components["parameters"]["DomainZone"];
                /** @description Optional page size. Default is `50`; maximum is `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description Optional flag restricting the feed to sales attributed to Webdom. */
                only_webdom?: boolean;
                /** @description Optional inclusive upper bound for normalized TON price, in human-readable TON units such as `10.1`. */
                price_ton_max?: components["parameters"]["PriceTonMax"];
                /** @description Optional inclusive lower bound for normalized TON price, in human-readable TON units such as `10.1`. */
                price_ton_min?: components["parameters"]["PriceTonMin"];
                /** @description Feed ordering mode. Reuse any returned cursor only with the same sort value. */
                sort?: "time.desc" | "time.asc" | "price_ton.desc" | "price_ton.asc" | "domain.asc" | "domain.desc";
                /** @description Optional filter for sales involving the specified wallet address. */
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
                /** @description Optional inclusive lower bound for event or transaction timestamp. */
                after_time?: components["parameters"]["AfterTime"];
                /** @description Optional inclusive upper bound for event or transaction timestamp. */
                before_time?: components["parameters"]["BeforeTime"];
                /**
                 * @description Opaque server-generated continuation token for cursor pagination.
                 *     For offset-based feeds in this API, the token binds to the endpoint ordering and, where applicable, to the explicit `sort` value.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Optional filter by deal contract address. */
                deal_address?: components["schemas"]["AddressObject"];
                /** @description Optional exact domain-name filter. */
                domain_name?: string;
                /** @description Optional domain zone filter. Use `ton` for `.ton` domains or `t.me` for Telegram usernames. */
                domain_zone?: components["parameters"]["DomainZone"];
                /** @description Optional page size. Default is `50`; maximum is `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description Optional flag restricting the feed to transactions attributed to Webdom. */
                only_webdom?: boolean;
                /** @description Optional inclusive upper bound for normalized TON price, in human-readable TON units such as `10.1`. */
                price_ton_max?: components["parameters"]["PriceTonMax"];
                /** @description Optional inclusive lower bound for normalized TON price, in human-readable TON units such as `10.1`. */
                price_ton_min?: components["parameters"]["PriceTonMin"];
                /** @description Feed ordering mode. Reuse any returned cursor only with the same sort value. */
                sort?: "time.desc" | "time.asc" | "price_ton.desc" | "price_ton.asc" | "domain.asc" | "domain.desc";
                /** @description Optional transaction action-type filters. Multiple values are combined with OR semantics. */
                types?: components["schemas"]["DomainActionType"][];
                /** @description Optional filter for transactions involving the specified wallet address. */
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
                /** @description TON DNS Club NFT identifier, either the 0-based integer index (`0`..`332`) or the item contract address in user-friendly TON address format. */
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
                 * @description Optional transaction action-type filters. Multiple values are combined with OR semantics.
                 *     `types` is accepted as a deprecated alias for compatibility with `GET /history/transactions`; `action_types` takes precedence when both are sent.
                 */
                action_types?: components["schemas"]["NftActionType"][];
                /** @description Optional exclusive seek cursor based on blockchain logical time (`lt`) for descending NFT-history pagination. */
                after_lt?: string;
                /** @description Optional inclusive lower bound for event or transaction timestamp. */
                after_time?: components["parameters"]["AfterTime"];
                /** @description Optional inclusive upper bound for event or transaction timestamp. */
                before_time?: components["parameters"]["BeforeTime"];
                /**
                 * @description Opaque server-generated continuation token for cursor pagination.
                 *     For offset-based feeds in this API, the token binds to the endpoint ordering and, where applicable, to the explicit `sort` value.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Optional filter by deal contract address. */
                deal_address?: components["schemas"]["AddressObject"];
                /** @description Optional page size. Default is `50`; maximum is `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description NFT history ordering mode. Reuse any returned cursor only with the same sort value. */
                sort?: "time.desc" | "time.asc" | "price_ton.desc" | "price_ton.asc";
                /**
                 * @deprecated
                 * @description Deprecated alias for `action_types`. Ignored when `action_types` is also supplied.
                 */
                types?: components["schemas"]["NftActionType"][];
                /** @description Optional filter for transactions involving the specified wallet address. */
                user_address?: components["schemas"]["AddressObject"];
            };
            header?: never;
            path: {
                /** @description TON DNS Club NFT identifier, either the 0-based integer index (`0`..`332`) or the item contract address in user-friendly TON address format. */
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
                /** @description Offer contract address in user-friendly TON address format. */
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
                /** @description Required. Domain name for which the best active offer should be returned. */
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
                /** @description User wallet address in user-friendly TON address format. */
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
                 * @description Opaque server-generated continuation token for cursor pagination.
                 *     For offset-based feeds in this API, the token binds to the endpoint ordering and, where applicable, to the explicit `sort` value.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Optional page size. Default is `50`; maximum is `100`. */
                limit?: components["parameters"]["Limit"];
            };
            header?: never;
            path: {
                /** @description User wallet address in user-friendly TON address format. */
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
                 * @description Opaque server-generated continuation token for cursor pagination.
                 *     For offset-based feeds in this API, the token binds to the endpoint ordering and, where applicable, to the explicit `sort` value.
                 */
                cursor?: components["parameters"]["Cursor"];
                /** @description Optional page size. Default is `50`; maximum is `100`. */
                limit?: components["parameters"]["Limit"];
                /** @description Required free-form search string matched against supported public user identity fields. */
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
export type AvailableLabelFilterOptions = components["schemas"]["AvailableLabelFilterOptions"];
export type AvailableLabelFilterTag = components["schemas"]["AvailableLabelFilterTag"];
export type AvailableLabelItem = components["schemas"]["AvailableLabelItem"];
export type AvailableLabelListEnvelope = components["schemas"]["AvailableLabelListEnvelope"];
export type BackResolveEnvelope = components["schemas"]["BackResolveEnvelope"];
export type BackResolveResult = components["schemas"]["BackResolveResult"];
export type BestOfferEnvelope = components["schemas"]["BestOfferEnvelope"];
export type BestOfferSummary = components["schemas"]["BestOfferSummary"];
export type Bid = components["schemas"]["Bid"];
export type BidListEnvelope = components["schemas"]["BidListEnvelope"];
export type CharacterFilter = components["schemas"]["CharacterFilter"];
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
export type DnsRecordType = components["schemas"]["DnsRecordType"];
export type Domain = components["schemas"]["Domain"];
export type DomainActionType = components["schemas"]["DomainActionType"];
export type DomainEnvelope = components["schemas"]["DomainEnvelope"];
export type DomainLengthAnalyticsEntry = components["schemas"]["DomainLengthAnalyticsEntry"];
export type DomainListEnvelope = components["schemas"]["DomainListEnvelope"];
export type DomainStateFilter = components["schemas"]["DomainStateFilter"];
export type DomainStatus = components["schemas"]["DomainStatus"];
export type DomainStatusAnalytics = components["schemas"]["DomainStatusAnalytics"];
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
export type Meta = components["schemas"]["Meta"];
export type Money = components["schemas"]["Money"];
export type MultipleOfferContract = components["schemas"]["MultipleOfferContract"];
export type MyOffers = components["schemas"]["MyOffers"];
export type MyOffersEnvelope = components["schemas"]["MyOffersEnvelope"];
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
export type PurchaseOfferContract = components["schemas"]["PurchaseOfferContract"];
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
export type TransactionOtherInfo = components["schemas"]["TransactionOtherInfo"];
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
export type GetBestOfferParams = MergeOperationParams<operations["getBestOffer"]["parameters"]["path"], operations["getBestOffer"]["parameters"]["query"]>;
export type GetDealParams = MergeOperationParams<operations["getDeal"]["parameters"]["path"], operations["getDeal"]["parameters"]["query"]>;
export type GetDomainParams = MergeOperationParams<operations["getDomain"]["parameters"]["path"], operations["getDomain"]["parameters"]["query"]>;
export type GetMarketChartsParams = MergeOperationParams<operations["getMarketCharts"]["parameters"]["path"], operations["getMarketCharts"]["parameters"]["query"]>;
export type GetMarketOverviewParams = MergeOperationParams<operations["getMarketOverview"]["parameters"]["path"], operations["getMarketOverview"]["parameters"]["query"]>;
export type GetNftParams = MergeOperationParams<operations["getNft"]["parameters"]["path"], operations["getNft"]["parameters"]["query"]>;
export type GetOfferParams = MergeOperationParams<operations["getOffer"]["parameters"]["path"], operations["getOffer"]["parameters"]["query"]>;
export type GetUserParams = MergeOperationParams<operations["getUser"]["parameters"]["path"], operations["getUser"]["parameters"]["query"]>;
export type ListAuctionBidsParams = MergeOperationParams<operations["listAuctionBids"]["parameters"]["path"], operations["listAuctionBids"]["parameters"]["query"]>;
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
export type ResolveDomainParams = MergeOperationParams<operations["resolveDomain"]["parameters"]["path"], operations["resolveDomain"]["parameters"]["query"]>;
export type SearchUsersParams = MergeOperationParams<operations["searchUsers"]["parameters"]["path"], operations["searchUsers"]["parameters"]["query"]>;
