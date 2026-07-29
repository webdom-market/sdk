import { describe, expect, it } from 'vitest';

import { WebdomApiError } from '../src/api';
import { createInMemoryTokenStorage, createWebdomSdk } from '../src';
import { toPreparedTransaction, toTonConnectMessages } from '../src/tx/shared';
import { TEST_ADDRESS, TEST_PRIVATE_KEY, TEST_PUBLIC_KEY, jsonResponse } from './helpers';

const TON_PROOF_PAYLOAD_URL = 'https://api.webdom.market/api/agent/v1/auth/ton-proof/payload';
const TON_PROOF_CHALLENGE_RESPONSE = {
    success: true,
    meta: { request_id: 'req-challenge', api_version: '2026-03-22' },
    data: {
        challenge_id: 'challenge-1',
        payload: 'payload-1',
        requested_scopes: ['read', 'automation'],
        issued_at: '2026-03-22T00:00:00Z',
        expires_at: '2026-03-22T00:05:00Z'
    }
};

const CATALOG_CASES = [
    {
        name: 'available domain labels',
        expectedUrl: 'https://api.webdom.market/api/agent/v1/catalog/domains/available-labels?regex=%5E%5Ba-z%5D%7B4%7D%24&limit=2&has_letter=true',
        highLevelCall: (sdk: ReturnType<typeof createWebdomSdk>) => sdk.api.catalog.listAvailableDomainLabels({
            regex: '^[a-z]{4}$',
            limit: 2,
            has_letter: true
        }),
        rawCall: (sdk: ReturnType<typeof createWebdomSdk>) => sdk.raw.catalog.listAvailableDomainLabels({
            regex: '^[a-z]{4}$',
            limit: 2,
            has_letter: true
        }),
        response: {
            success: true,
            meta: {
                request_id: 'req-available-labels',
                api_version: '2026-03-22'
            },
            page_info: {
                next_cursor: 'cursor-available-2',
                has_more: true
            },
            data: {
                items: [
                    {
                        label: 'ably',
                        category: 'Business',
                        tags: ['eth_minted', 'top_100_web2']
                    },
                    {
                        label: 'atom',
                        category: null,
                        tags: []
                    }
                ],
                filter_options: {
                    tags: [
                        { value: 'eth_minted', label: '.eth minted' },
                        { value: 'top_100_web2', label: 'TOP-100 WEB2' }
                    ],
                    categories: ['Business']
                }
            }
        },
        assertHighLevel(result: any) {
            expect(result.items).toEqual([
                { label: 'ably', category: 'Business', tags: ['eth_minted', 'top_100_web2'] },
                { label: 'atom', category: null, tags: [] }
            ]);
            expect(result.labels).toEqual(['ably', 'atom']);
            expect(result.filterOptions).toEqual({
                tags: [
                    { value: 'eth_minted', label: '.eth minted' },
                    { value: 'top_100_web2', label: 'TOP-100 WEB2' }
                ],
                categories: ['Business']
            });
            expect(result.pageInfo.nextCursor).toBe('cursor-available-2');
            expect(result.pageInfo.hasMore).toBe(true);
        }
    }
] as const;

const ANALYTICS_AND_MARKETPLACE_CASES = [
    {
        name: 'marketplace config',
        expectedUrl: 'https://api.webdom.market/api/agent/v1/marketplace/config',
        highLevelCall: (sdk: ReturnType<typeof createWebdomSdk>) => sdk.api.marketplace.getConfig(),
        rawCall: (sdk: ReturnType<typeof createWebdomSdk>) => sdk.raw.marketplace.getConfig(),
        response: {
            success: true,
            meta: {
                request_id: 'req-marketplace-config',
                api_version: '2026-03-22'
            },
            data: {
                address: TEST_ADDRESS,
                name: 'webdom',
                last_updated_at: '2026-03-22T00:00:00Z',
                deploy_configs: {
                    ton_simple_sale: {
                        alias: 'ton_simple_sale',
                        code_hash: 'code-hash',
                        deploy_function_code_hash: 'deploy-code-hash',
                        deploy_type: 'sale',
                        deploy_fee: {
                            amount: '1500000000',
                            amount_decimal: '1.5',
                            decimals: 9,
                            currency: 'TON'
                        }
                    }
                },
                promotion_prices: {
                    move_up_price: {
                        amount: '1000',
                        amount_decimal: '1',
                        decimals: 3,
                        currency: 'WEB3'
                    },
                    period_prices: {
                        '86400': {
                            hot_price: {
                                amount: '2500',
                                amount_decimal: '2.5',
                                decimals: 3,
                                currency: 'WEB3'
                            },
                            colored_price: {
                                amount: '4000',
                                amount_decimal: '4',
                                decimals: 3,
                                currency: 'WEB3'
                            }
                        }
                    }
                }
            }
        },
        assertHighLevel(result: any) {
            expect(result.name).toBe('webdom');
            expect(result.deploy_configs.ton_simple_sale.deploy_fee.amount).toBe('1500000000');
            expect(result.promotion_prices.move_up_price.amount).toBe('1000');
            expect(result.promotion_prices.period_prices['86400'].hot_price.currency).toBe('WEB3');
        }
    },
    {
        name: 'market overview',
        expectedUrl: 'https://api.webdom.market/api/agent/v1/analytics/market/overview?domain_zone=ton',
        highLevelCall: (sdk: ReturnType<typeof createWebdomSdk>) => sdk.api.analytics.getMarketOverview({ domain_zone: 'ton' }),
        rawCall: (sdk: ReturnType<typeof createWebdomSdk>) => sdk.raw.analytics.getMarketOverview({ domain_zone: 'ton' }),
        response: {
            success: true,
            meta: {
                request_id: 'req-market-overview',
                api_version: '2026-03-22'
            },
            data: {
                snapshot_updated_at: '2026-03-22T00:00:00Z',
                domains_count: 1200,
                domains_owners: 512,
                domains_statuses: {
                    expired: 5,
                    expiring_in_1_day: 7,
                    expiring_in_7_days: 20,
                    not_for_sale: 880,
                    on_auction: 40,
                    on_sale: 315
                }
            }
        },
        assertHighLevel(result: any) {
            expect(result.domains_count).toBe(1200);
            expect(result.domains_statuses.on_sale).toBe(315);
        }
    },
    {
        name: 'market charts',
        expectedUrl: 'https://api.webdom.market/api/agent/v1/analytics/market/charts?domain_zone=ton',
        highLevelCall: (sdk: ReturnType<typeof createWebdomSdk>) => sdk.api.analytics.getMarketCharts({ domain_zone: 'ton' }),
        rawCall: (sdk: ReturnType<typeof createWebdomSdk>) => sdk.raw.analytics.getMarketCharts({ domain_zone: 'ton' }),
        response: {
            success: true,
            meta: {
                request_id: 'req-market-charts',
                api_version: '2026-03-22'
            },
            data: {
                snapshot_updated_at: '2026-03-22T00:00:00Z',
                domains_length: {
                    '3': {
                        total_count: 10,
                        on_sale_count: 2,
                        floor_price_ton: 150,
                        average_price_ton: 210
                    }
                },
                primary_sales_count: { TON: 10, USDT: 0, WEB3: 0 },
                primary_sales_volume: { TON: 1000, USDT: 0, WEB3: 0 },
                secondary_sales_count: { TON: 5, USDT: 1, WEB3: 0 },
                secondary_sales_volume: { TON: 250, USDT: 40, WEB3: 0 },
                sales_count_in_7_days: { TON: 2, USDT: 0, WEB3: 0 },
                sales_count_in_30_days: { TON: 4, USDT: 0, WEB3: 0 },
                sales_count_in_60_days: { TON: 6, USDT: 1, WEB3: 0 },
                sales_count_in_90_days: { TON: 8, USDT: 1, WEB3: 0 },
                sales_count_in_1_year: { TON: 15, USDT: 1, WEB3: 0 },
                sales_volume_in_7_days: { TON: 30, USDT: 0, WEB3: 0 },
                sales_volume_in_30_days: { TON: 65, USDT: 0, WEB3: 0 },
                sales_volume_in_60_days: { TON: 125, USDT: 40, WEB3: 0 },
                sales_volume_in_90_days: { TON: 200, USDT: 40, WEB3: 0 },
                sales_volume_in_1_year: { TON: 1250, USDT: 40, WEB3: 0 },
                sales_history: { TON: [], USDT: [], WEB3: [] },
                mints_count_in_7_days: { TON: 1, USDT: 0, WEB3: 0 },
                mints_count_in_30_days: { TON: 2, USDT: 0, WEB3: 0 },
                mints_count_in_60_days: { TON: 3, USDT: 0, WEB3: 0 },
                mints_count_in_90_days: { TON: 5, USDT: 0, WEB3: 0 },
                mints_count_in_1_year: { TON: 10, USDT: 0, WEB3: 0 },
                mints_volume_in_7_days: { TON: 15, USDT: 0, WEB3: 0 },
                mints_volume_in_30_days: { TON: 30, USDT: 0, WEB3: 0 },
                mints_volume_in_60_days: { TON: 50, USDT: 0, WEB3: 0 },
                mints_volume_in_90_days: { TON: 70, USDT: 0, WEB3: 0 },
                mints_volume_in_1_year: { TON: 1000, USDT: 0, WEB3: 0 },
                mints_history: { TON: [], USDT: [], WEB3: [] }
            }
        },
        assertHighLevel(result: any) {
            expect(result.snapshot_updated_at).toBe('2026-03-22T00:00:00Z');
            expect(result.domains_length['3'].floor_price_ton).toBe(150);
            expect(result.primary_sales_count.TON).toBe(10);
        }
    },
    {
        name: 'top sales',
        expectedUrl: 'https://api.webdom.market/api/agent/v1/analytics/market/top-sales?domain_zone=ton&sale_segment=secondary&limit=2',
        highLevelCall: (sdk: ReturnType<typeof createWebdomSdk>) => sdk.api.analytics.listTopSales({
            domain_zone: 'ton',
            sale_segment: 'secondary',
            limit: 2
        }),
        rawCall: (sdk: ReturnType<typeof createWebdomSdk>) => sdk.raw.analytics.listTopSales({
            domain_zone: 'ton',
            sale_segment: 'secondary',
            limit: 2
        }),
        response: {
            success: true,
            meta: {
                request_id: 'req-top-sales',
                api_version: '2026-03-22'
            },
            data: {
                items: [
                    {
                        domain_name: 'gold.ton',
                        currency: 'TON',
                        price_native: {
                            amount: '250000000000',
                            amount_decimal: '250',
                            decimals: 9,
                            currency: 'TON'
                        },
                        price_ton_normalized: '250000000000',
                        price_usdt_normalized: '50000000000',
                        price_web3_normalized: null,
                        seller_address: TEST_ADDRESS,
                        seller_nickname: 'seller',
                        buyer_address: TEST_ADDRESS,
                        buyer_nickname: 'buyer',
                        tx_hash: 'hash-1',
                        tx_timestamp: '2026-03-22T00:00:00Z'
                    }
                ],
                limit: 2,
                offset: 0,
                snapshot_updated_at: '2026-03-22T00:00:00Z',
                total_results: 1
            }
        },
        assertHighLevel(result: any) {
            expect(result.items[0].domain_name).toBe('gold.ton');
            expect(result.total_results).toBe(1);
        }
    },
    {
        name: 'user rankings',
        expectedUrl: 'https://api.webdom.market/api/agent/v1/analytics/users/rankings?rating=total_purchases_volume&limit=2',
        highLevelCall: (sdk: ReturnType<typeof createWebdomSdk>) => sdk.api.analytics.listUserRankings({
            rating: 'total_purchases_volume',
            limit: 2
        }),
        rawCall: (sdk: ReturnType<typeof createWebdomSdk>) => sdk.raw.analytics.listUserRankings({
            rating: 'total_purchases_volume',
            limit: 2
        }),
        response: {
            success: true,
            meta: {
                request_id: 'req-user-rankings',
                api_version: '2026-03-22'
            },
            data: {
                generated_at: '2026-03-22T00:00:00Z',
                items: [
                    {
                        rating_value: 420,
                        user: {
                            address: TEST_ADDRESS,
                            avatar_url: null,
                            last_linked_domain: 'gold.ton',
                            link: 'https://webdom.market/u/gold',
                            nickname: 'gold-holder',
                            stats: {
                                domains_count: 4,
                                primary_purchase_volume: null,
                                primary_purchases_count: 1,
                                sales_count: 2,
                                secondary_purchase_volume: null,
                                secondary_purchases_count: 1,
                                total_sale_volume: null
                            }
                        }
                    }
                ]
            }
        },
        assertHighLevel(result: any) {
            expect(result.items[0].rating_value).toBe(420);
            expect(result.items[0].user.nickname).toBe('gold-holder');
        }
    },
    {
        name: 'jetton prices',
        expectedUrl: 'https://api.webdom.market/api/agent/v1/analytics/prices/jettons',
        highLevelCall: (sdk: ReturnType<typeof createWebdomSdk>) => sdk.api.analytics.getJettonPrices(),
        rawCall: (sdk: ReturnType<typeof createWebdomSdk>) => sdk.raw.analytics.getJettonPrices(),
        response: {
            success: true,
            meta: {
                request_id: 'req-jetton-prices',
                api_version: '2026-03-22'
            },
            data: {
                generated_at: '2026-03-22T00:00:00Z',
                source_timestamp: '2026-03-21T23:59:00Z',
                usdt_price_ton: 0.32,
                web3_price_ton: 1.75
            }
        },
        assertHighLevel(result: any) {
            expect(result.usdt_price_ton).toBe(0.32);
            expect(result.web3_price_ton).toBe(1.75);
        }
    }
] as const;

const API_BASE = 'https://api.webdom.market/api/agent/v1';

const META = {
    request_id: 'req-automation',
    api_version: '2026-03-22'
} as const;

/** `PrepareBase` -- the four fields every one of the seven prepares carries. */
const PREPARE_DATA = {
    transaction_request: {
        valid_until: 1774137600,
        messages: [
            {
                address: TEST_ADDRESS,
                amount: {
                    amount: '1500000000',
                    amount_decimal: '1.5',
                    decimals: 9,
                    currency: 'TON'
                },
                payload: 'te6ccgEBAQEAAgAAAA==',
                state_init: null
            }
        ]
    },
    binding: {
        wallet_address: TEST_ADDRESS,
        nonce: null,
        expires_at: '2026-03-22T00:05:00Z'
    },
    completion: {
        poll: 'GET /automation/bidder',
        satisfied_when: 'status == "active"',
        expires_at: '2026-03-22T00:05:00Z'
    },
    expiry: '2026-03-22T00:05:00Z'
} as const;

function envelope(data: unknown) {
    return { success: true, meta: META, data };
}

function paginatedEnvelope(data: unknown, pageInfo: { next_cursor: string | null; has_more: boolean }) {
    return { success: true, meta: META, page_info: pageInfo, data };
}

function errorResponse(status: number, code: string, details?: Record<string, unknown>): Response {
    return new Response(
        JSON.stringify({
            success: false,
            meta: META,
            error: { code, message: `${code} raised by a test`, ...(details ? { details } : {}) }
        }),
        { status, headers: { 'Content-Type': 'application/json' } }
    );
}

function automationSdk(onRequest: (url: string, init: RequestInit | undefined) => Response) {
    return createWebdomSdk({
        tokenStorage: createInMemoryTokenStorage('automation-token'),
        fetch: async (input, init) => onRequest(String(input), init)
    });
}

type Sdk = ReturnType<typeof createWebdomSdk>;

const AUTOMATION_READ_CASES = [
    {
        name: 'bidder config',
        expectedUrl: `${API_BASE}/automation/bidder/config`,
        highLevelCall: (sdk: Sdk) => sdk.api.automation.bidder.config(),
        rawCall: (sdk: Sdk) => sdk.raw.automation.bidder.config(),
        response: envelope({
            enabled: true,
            limits: { max_domains: 300, max_domains_per_replace: 100 },
            // The `fees` block carries BOTH of the schema's required fields
            // (agent-api-openapi.yaml `required: [fee_per_domain, free_club_nft_count]`, mirrored
            // as non-optional in src/generated/agent-api.ts `BidderConfig.fees`). A fixture missing
            // `free_club_nft_count` is not a shape the server can emit, and it hides the field a
            // client needs to derive the per-NFT step (100 / 8 = 12.5%) from this public route.
            //
            // The 10 TON here is the same figure the two status fixtures below quote as
            // `fee.full_fee_per_domain` (:455 and :488), and that equality is the invariant, not a
            // coincidence: this route is unauthenticated and can only publish the list price, while
            // the status card repeats that list price beside the caller's discounted one so an
            // agent can say "6.25 of 10 TON, 3 of 8 club NFTs" without a second hop here. Quoting a
            // different number in the two fixtures would teach a reader that the list price
            // disagrees with itself across routes.
            fees: {
                fee_per_domain: { amount: '10000000000', amount_decimal: '10', decimals: 9, currency: 'TON' },
                free_club_nft_count: 8
            },
            wallet_messages: { claim_nft_value: { amount: '100000000', amount_decimal: '0.1', decimals: 9, currency: 'TON' } }
        }),
        assertHighLevel(result: any) {
            expect(result.enabled).toBe(true);
            expect(result.limits.max_domains_per_replace).toBe(100);
            // Pin the cross-route equality in code, not only in the comment above: a later edit to
            // either literal has to break a test rather than quietly split the list price in two.
            expect(result.fees.fee_per_domain.amount).toBe('10000000000');
            expect(result.fees.free_club_nft_count).toBe(8);
        }
    },
    {
        // A wallet at the free threshold: 8 of 8 club NFTs, so the scale has run all the way down
        // to 0. This is the one point the old binary cliff could also produce -- the partial case
        // below covers the rest of the scale.
        name: 'bidder status for a wallet that pays nothing',
        expectedUrl: `${API_BASE}/automation/bidder`,
        highLevelCall: (sdk: Sdk) => sdk.api.automation.bidder.status(),
        rawCall: (sdk: Sdk) => sdk.raw.automation.bidder.status(),
        response: envelope({
            enabled: true,
            bidder: null,
            funding: null,
            fee: {
                fee_per_domain: { amount: '0', amount_decimal: '0', decimals: 9, currency: 'TON' },
                full_fee_per_domain: { amount: '10000000000', amount_decimal: '10', decimals: 9, currency: 'TON' },
                free_club_nft_count: 8,
                club_nft_count: 8,
                allowlisted: false
            }
        }),
        assertHighLevel(result: any) {
            expect(result.bidder).toBeNull();
            expect(result.funding).toBeNull();
            // Free is a price, not a flag -- the agent card publishes no `fee_exempt` boolean, so
            // "does this wallet pay?" is read off the amount and nowhere else.
            expect(result.fee.fee_per_domain.amount).toBe('0');
            expect(result.fee.full_fee_per_domain.amount).toBe('10000000000');
        }
    },
    {
        // 3 of 8 club NFTs -> 3/8 off a 10 TON list price = 6.25 TON, strictly between free and
        // list. The old cliff had no way to emit such a row, so nothing on the SDK surface had ever
        // been exercised on a price that is neither 0 nor `full_fee_per_domain`.
        name: 'bidder status for a partial club holder',
        expectedUrl: `${API_BASE}/automation/bidder`,
        highLevelCall: (sdk: Sdk) => sdk.api.automation.bidder.status(),
        rawCall: (sdk: Sdk) => sdk.raw.automation.bidder.status(),
        response: envelope({
            enabled: true,
            bidder: {
                address: TEST_ADDRESS,
                domains_count: 4,
                claim_nft_value: { amount: '140000000', amount_decimal: '0.14', decimals: 9, currency: 'TON' }
            },
            funding: null,
            fee: {
                fee_per_domain: { amount: '6250000000', amount_decimal: '6.25', decimals: 9, currency: 'TON' },
                full_fee_per_domain: { amount: '10000000000', amount_decimal: '10', decimals: 9, currency: 'TON' },
                free_club_nft_count: 8,
                club_nft_count: 3,
                allowlisted: false
            }
        }),
        assertHighLevel(result: any) {
            const fee = result.fee;
            const paid = Number(fee.fee_per_domain.amount);
            const list = Number(fee.full_fee_per_domain.amount);
            expect(paid).toBeGreaterThan(0);
            expect(paid).toBeLessThan(list);
            // A consumer derives the percentage from the two AMOUNTS -- never from
            // `club_nft_count x (100 / free_club_nft_count)`, and never from a `discount_bp` on the
            // wire, because the amounts are what the co-signed payload actually charges. The step
            // reproduces them exactly at these values, which is the invariant worth pinning: if the
            // backend ever stopped deriving the step from the threshold, these two disagree.
            expect((1 - paid / list) * 100).toBeCloseTo(fee.club_nft_count * (100 / fee.free_club_nft_count));
            // `commission == fee_per_domain x new_domains_count`: the backend prices per domain and
            // then multiplies, so a 3-domain batch off this card is exactly three of these and a
            // client can quote a batch without a round trip.
            expect(paid * 3).toBe(18750000000);
        }
    },
    {
        name: 'bidder domains',
        expectedUrl: `${API_BASE}/automation/bidder/domains?status=active&limit=2`,
        highLevelCall: (sdk: Sdk) => sdk.api.automation.bidder.domains({ status: 'active', limit: 2 }),
        rawCall: (sdk: Sdk) => sdk.raw.automation.bidder.domains({ status: 'active', limit: 2 }),
        response: paginatedEnvelope(
            {
                counts: { tracked: 41 },
                items: [
                    {
                        domain_name: 'gold.ton',
                        domain_address: TEST_ADDRESS,
                        active: true,
                        current_bid: '3000000000',
                        max_bid_amount: '9000000000',
                        blocked_reason: null,
                        inactive_reason: null,
                        live_auction: null
                    }
                ]
            },
            { next_cursor: 'cursor-domains-2', has_more: true }
        ),
        assertHighLevel(result: any) {
            expect(result.items[0].domain_name).toBe('gold.ton');
            // `counts` is a sibling of `items` inside `data`; unwrapPaginated alone drops it.
            expect(result.counts).toEqual({ tracked: 41 });
            expect(result.pageInfo).toEqual({ nextCursor: 'cursor-domains-2', hasMore: true });
            expect(result.meta.requestId).toBe('req-automation');
        }
    },
    {
        name: 'bidder actions',
        expectedUrl: `${API_BASE}/automation/bidder/actions?kind=bid&status=confirmed&limit=2`,
        highLevelCall: (sdk: Sdk) => sdk.api.automation.bidder.actions({ kind: 'bid', status: 'confirmed', limit: 2 }),
        rawCall: (sdk: Sdk) => sdk.raw.automation.bidder.actions({ kind: 'bid', status: 'confirmed', limit: 2 }),
        response: paginatedEnvelope(
            {
                items: [
                    {
                        id: '9223372036854775807',
                        kind: 'bid',
                        status: 'confirmed',
                        seqno: 12,
                        rejected: false,
                        bounced: false,
                        amount: '3000000000',
                        domain_address: TEST_ADDRESS,
                        auction_address: TEST_ADDRESS,
                        created_at: '2026-03-22T00:00:00Z'
                    }
                ]
            },
            { next_cursor: null, has_more: false }
        ),
        assertHighLevel(result: any) {
            // 63-bit identifiers stay strings all the way through -- a double would corrupt them.
            expect(result.items[0].id).toBe('9223372036854775807');
            expect(result.pageInfo.hasMore).toBe(false);
        }
    },
    {
        name: 'buyer config',
        expectedUrl: `${API_BASE}/automation/buyer/config`,
        highLevelCall: (sdk: Sdk) => sdk.api.automation.buyer.config(),
        rawCall: (sdk: Sdk) => sdk.raw.automation.buyer.config(),
        response: envelope({
            limits: { leaf_cap: 5000, max_commission_factor_bp: 10000 },
            eligibility: { eligible: false, club_nft_count: 0, required_club_nfts: 1, gated_endpoints: ['GET /automation/buyer/match-preview'] }
        }),
        assertHighLevel(result: any) {
            expect(result.eligibility.eligible).toBe(false);
            expect(result.eligibility.gated_endpoints).toContain('GET /automation/buyer/match-preview');
        }
    },
    {
        name: 'buyer status',
        expectedUrl: `${API_BASE}/automation/buyer`,
        highLevelCall: (sdk: Sdk) => sdk.api.automation.buyer.status(),
        rawCall: (sdk: Sdk) => sdk.raw.automation.buyer.status(),
        response: envelope({
            buyer: { address: TEST_ADDRESS, status: 'active', confirmed_root: 'root-1', proxy_verifiers: {} },
            health: 'desynced',
            next_action: 'POST /automation/buyer/tree/prepare',
            pending: [{ root: 'root-2', created_at: '2026-03-22T00:00:00Z' }],
            eligibility: { eligible: true, club_nft_count: 3, required_club_nfts: 1, gated_endpoints: [] }
        }),
        assertHighLevel(result: any) {
            expect(result.health).toBe('desynced');
            expect(result.pending).toHaveLength(1);
        }
    },
    {
        name: 'buyer subscriptions',
        expectedUrl: `${API_BASE}/automation/buyer/subscriptions`,
        highLevelCall: (sdk: Sdk) => sdk.api.automation.buyer.subscriptions(),
        rawCall: (sdk: Sdk) => sdk.raw.automation.buyer.subscriptions(),
        response: envelope({
            confirmed_root: null,
            regexes: [],
            domains: []
        }),
        assertHighLevel(result: any) {
            expect(result.confirmed_root).toBeNull();
            expect(result.regexes).toEqual([]);
        }
    },
    {
        name: 'buyer purchases',
        expectedUrl: `${API_BASE}/automation/buyer/purchases?status=all&query_id=9223372036854775807`,
        highLevelCall: (sdk: Sdk) => sdk.api.automation.buyer.purchases({ status: 'all', query_id: '9223372036854775807' }),
        rawCall: (sdk: Sdk) => sdk.raw.automation.buyer.purchases({ status: 'all', query_id: '9223372036854775807' }),
        response: paginatedEnvelope(
            {
                items: [
                    {
                        id: '17',
                        query_id: '9223372036854775807',
                        kind: 'fix_price',
                        status: 'sent',
                        domain_name: 'gold.ton',
                        domain_address: TEST_ADDRESS,
                        price: { amount: '5000000000', amount_decimal: '5', decimals: 9, currency: 'TON' },
                        commission: null,
                        sale_address: TEST_ADDRESS,
                        tx_hash: null,
                        created_at: '2026-03-22T00:00:00Z'
                    }
                ]
            },
            { next_cursor: null, has_more: false }
        ),
        assertHighLevel(result: any) {
            expect(result.items[0].query_id).toBe('9223372036854775807');
            expect(result.items[0].tx_hash).toBeNull();
        }
    },
    {
        name: 'buyer match preview',
        expectedUrl: `${API_BASE}/automation/buyer/match-preview?pattern=%5E%5Ba-z%5D%7B4%7D%24&zone=ton&sample_limit=2`,
        highLevelCall: (sdk: Sdk) => sdk.api.automation.buyer.matchPreview({
            pattern: '^[a-z]{4}$',
            zone: 'ton',
            sample_limit: 2
        }),
        rawCall: (sdk: Sdk) => sdk.raw.automation.buyer.matchPreview({
            pattern: '^[a-z]{4}$',
            zone: 'ton',
            sample_limit: 2
        }),
        response: envelope({
            pattern: '^[a-z]{4}$',
            zone: 'ton',
            engine: 're2',
            match_count: 420,
            sample_labels: ['gold', 'mint']
        }),
        assertHighLevel(result: any) {
            expect(result.match_count).toBe(420);
            // Always false: a subscription matches on the regex alone.
        }
    }
] as const;

const AUTOMATION_PREPARE_CASES = [
    {
        name: 'bidder deploy',
        expectedUrl: `${API_BASE}/automation/bidder/deploy/prepare`,
        highLevelCall: (sdk: Sdk) => sdk.api.automation.bidder.prepareDeploy({ initial_balance: '2000000000' }),
        rawCall: (sdk: Sdk) => sdk.raw.automation.bidder.prepareDeploy({ initial_balance: '2000000000' })
    },
    {
        name: 'bidder add domains',
        expectedUrl: `${API_BASE}/automation/bidder/domains/add/prepare`,
        highLevelCall: (sdk: Sdk) => sdk.api.automation.bidder.prepareAddDomains({
            domains: [{ domain: 'gold.ton', max_bid_amount: '9000000000' }]
        }),
        rawCall: (sdk: Sdk) => sdk.raw.automation.bidder.prepareAddDomains({
            domains: [{ domain: 'gold.ton', max_bid_amount: '9000000000' }]
        })
    },
    {
        name: 'bidder replace domains',
        expectedUrl: `${API_BASE}/automation/bidder/domains/replace/prepare`,
        highLevelCall: (sdk: Sdk) => sdk.api.automation.bidder.prepareReplaceDomains({ domains: [], keep_inactive: false }),
        rawCall: (sdk: Sdk) => sdk.raw.automation.bidder.prepareReplaceDomains({ domains: [], keep_inactive: false })
    },
    {
        name: 'bidder update domain',
        expectedUrl: `${API_BASE}/automation/bidder/domains/gold.ton/update/prepare`,
        highLevelCall: (sdk: Sdk) => sdk.api.automation.bidder.prepareUpdateDomain({
            domain: 'gold.ton',
            current_bid: '0'
        }),
        rawCall: (sdk: Sdk) => sdk.raw.automation.bidder.prepareUpdateDomain({
            domain: 'gold.ton',
            current_bid: '0'
        })
    },
    {
        name: 'buyer deploy',
        expectedUrl: `${API_BASE}/automation/buyer/deploy/prepare`,
        highLevelCall: (sdk: Sdk) => sdk.api.automation.buyer.prepareDeploy({
            regexes: [{ pattern: '^[a-z]{4}$', zone: 'ton', max_price: '5000000000' }]
        }),
        rawCall: (sdk: Sdk) => sdk.raw.automation.buyer.prepareDeploy({
            regexes: [{ pattern: '^[a-z]{4}$', zone: 'ton', max_price: '5000000000' }]
        })
    },
    {
        name: 'buyer tree',
        expectedUrl: `${API_BASE}/automation/buyer/tree/prepare`,
        highLevelCall: (sdk: Sdk) => sdk.api.automation.buyer.prepareTree({
            domains: [{ name: 'gold.ton', max_price: '5000000000' }]
        }),
        rawCall: (sdk: Sdk) => sdk.raw.automation.buyer.prepareTree({
            domains: [{ name: 'gold.ton', max_price: '5000000000' }]
        })
    },
    {
        name: 'buyer config',
        expectedUrl: `${API_BASE}/automation/buyer/config/prepare`,
        highLevelCall: (sdk: Sdk) => sdk.api.automation.buyer.prepareConfig({ commission_factor: 500 }),
        rawCall: (sdk: Sdk) => sdk.raw.automation.buyer.prepareConfig({ commission_factor: 500 })
    }
] as const;

const RETRYABILITY_CASES = [
    { name: 'NOT_CONFIGURED at 503 is not retryable', status: 503, code: 'NOT_CONFIGURED', details: { terminal: true }, retryable: false },
    { name: 'NOT_CONFIGURED without details is still not retryable', status: 503, code: 'NOT_CONFIGURED', details: undefined, retryable: false },
    { name: 'a plain 503 is retryable', status: 503, code: 'SERVICE_UNAVAILABLE', details: undefined, retryable: true },
    { name: 'CHAIN_UNAVAILABLE at 503 is retryable', status: 503, code: 'CHAIN_UNAVAILABLE', details: { terminal: false }, retryable: true },
    {
        name: 'EXPANSION_PENDING at 503 stays retryable',
        status: 503,
        code: 'EXPANSION_PENDING',
        details: { terminal: false, queue_depth: 12, pending: ['^[a-z]{4}$'] },
        retryable: true
    },
    {
        name: 'an unknown code carrying terminal:true is not retryable',
        status: 503,
        code: 'SOME_FUTURE_TERMINAL_CODE',
        details: { terminal: true },
        retryable: false
    },
    { name: 'TOKEN_EXPIRED at 401 is not retryable', status: 401, code: 'TOKEN_EXPIRED', details: undefined, retryable: false },
    { name: '429 is retryable', status: 429, code: 'TOO_MANY_REQUESTS', details: { retry_after_seconds: 3 }, retryable: true }
] as const;

describe('automation namespace', () => {
    it.each(AUTOMATION_READ_CASES)('covers $name via high-level and raw namespaces', async (testCase) => {
        const seenUrls: string[] = [];
        const sdk = automationSdk((url) => {
            seenUrls.push(url);
            return jsonResponse(testCase.response);
        });

        const result = await testCase.highLevelCall(sdk);
        const rawResult = await testCase.rawCall(sdk);

        expect(seenUrls).toEqual([testCase.expectedUrl, testCase.expectedUrl]);
        testCase.assertHighLevel(result);
        expect(rawResult.meta.request_id).toBe('req-automation');
        expect(rawResult.data).toEqual(testCase.response.data);
    });

    it.each(AUTOMATION_PREPARE_CASES)('POSTs $name to its prepare route', async (testCase) => {
        const seen: { url: string; method?: string }[] = [];
        const sdk = automationSdk((url, init) => {
            seen.push({ url, method: init?.method });
            return jsonResponse(envelope(PREPARE_DATA));
        });

        const result: any = await testCase.highLevelCall(sdk);
        const rawResult = await testCase.rawCall(sdk);

        expect(seen).toEqual([
            { url: testCase.expectedUrl, method: 'POST' },
            { url: testCase.expectedUrl, method: 'POST' }
        ]);
        expect(result.transaction_request.valid_until).toBe(PREPARE_DATA.transaction_request.valid_until);
        expect(rawResult.data).toEqual(PREPARE_DATA);
    });

    it('sends the bidder config route without a bearer token and every other route with one', async () => {
        const seen: { url: string; authorization: string | null }[] = [];
        const sdk = automationSdk((url, init) => {
            seen.push({
                url,
                authorization: init?.headers instanceof Headers ? init.headers.get('Authorization') : null
            });
            return jsonResponse(envelope({ enabled: true, bidder: null }));
        });

        await sdk.api.automation.bidder.config();
        await sdk.api.automation.bidder.status();
        await sdk.api.automation.buyer.config();

        expect(seen[0]?.authorization).toBeNull();
        expect(seen[1]?.authorization).toBe('Bearer automation-token');
        expect(seen[2]?.authorization).toBe('Bearer automation-token');
    });

    it('rejects an automation read locally when no token is configured', async () => {
        let fetchCalls = 0;
        const sdk = createWebdomSdk({
            tokenStorage: createInMemoryTokenStorage(),
            fetch: async () => {
                fetchCalls += 1;
                return jsonResponse(envelope({}));
            }
        });

        await expect(sdk.api.automation.bidder.status()).rejects.toMatchObject({
            name: 'WebdomApiError',
            code: 'AUTH_TOKEN_MISSING',
            status: 401
        });
        expect(fetchCalls).toBe(0);
    });
});

describe('transport body serialization', () => {
    it('serializes bigint amounts in a prepare body as decimal strings', async () => {
        let body: string | undefined;
        const sdk = automationSdk((_url, init) => {
            body = typeof init?.body === 'string' ? init.body : undefined;
            return jsonResponse(envelope(PREPARE_DATA));
        });

        // Exactly what the CLI forwards: `type: 'bigint'` params reach the transport as
        // JS BigInts, and `JSON.stringify` throws on those without the replacer.
        await sdk.api.automation.bidder.prepareAddDomains({
            domains: [
                {
                    domain: 'gold.ton',
                    max_bid_amount: 9000000000n as any,
                    current_bid: 0n as any
                }
            ]
        } as any);

        expect(body).toBe('{"domains":[{"domain":"gold.ton","max_bid_amount":"9000000000","current_bid":"0"}]}');
    });

    it('serializes a top-level bigint body field as a decimal string', async () => {
        let body: string | undefined;
        const sdk = automationSdk((_url, init) => {
            body = typeof init?.body === 'string' ? init.body : undefined;
            return jsonResponse(envelope(PREPARE_DATA));
        });

        await sdk.api.automation.bidder.prepareDeploy({ initial_balance: 2000000000n as any });

        expect(body).toBe('{"initial_balance":"2000000000"}');
    });

    it('does not mask a negative bigint -- money params must be rejected upstream', async () => {
        let body: string | undefined;
        const sdk = automationSdk((_url, init) => {
            body = typeof init?.body === 'string' ? init.body : undefined;
            return jsonResponse(envelope(PREPARE_DATA));
        });

        await sdk.api.automation.bidder.prepareDeploy({ initial_balance: -1n as any });

        // The replacer is a serialization boundary, not a validator: a nanoton amount is
        // unsigned, `-1` fails the server's `^[0-9]+$` and comes back as a 400. The CLI's
        // `coerceBigInt` accepts a leading `-`, so money params are where the sign check
        // belongs -- this asserts the transport does not quietly launder one into a
        // valid-looking digit string.
        expect(body).toBe('{"initial_balance":"-1"}');
    });
});

describe('transport idempotency keys', () => {
    const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

    function captureKeys() {
        const keys: (string | null)[] = [];
        const sdk = automationSdk((_url, init) => {
            keys.push(init?.headers instanceof Headers ? init.headers.get('Idempotency-Key') : null);
            return jsonResponse(envelope(PREPARE_DATA));
        });
        return { keys, sdk };
    }

    it('sends a fresh uuid on every prepare by default', async () => {
        const { keys, sdk } = captureKeys();

        await sdk.api.automation.buyer.prepareConfig({ commission_factor: 500 });
        await sdk.api.automation.buyer.prepareConfig({ commission_factor: 500 });

        expect(keys[0]).toMatch(UUID_PATTERN);
        expect(keys[1]).toMatch(UUID_PATTERN);
        expect(keys[0]).not.toBe(keys[1]);
    });

    it('honours an explicit override so a retry replays the stored response', async () => {
        const { keys, sdk } = captureKeys();

        await sdk.api.automation.buyer.prepareConfig({ commission_factor: 500 }, { idempotencyKey: 'retry-me-01' });
        await sdk.raw.automation.buyer.prepareConfig({ commission_factor: 500 }, { idempotencyKey: 'retry-me-01' });

        expect(keys).toEqual(['retry-me-01', 'retry-me-01']);
    });

    it('omits the header entirely when opted out', async () => {
        const { keys, sdk } = captureKeys();

        await sdk.api.automation.buyer.prepareConfig({ commission_factor: 500 }, { idempotencyKey: false });
        await sdk.raw.automation.buyer.prepareConfig({ commission_factor: 500 }, { idempotencyKey: false });

        expect(keys).toEqual([null, null]);
    });

    it('never sends the header on a GET', async () => {
        const { keys, sdk } = captureKeys();

        await sdk.raw.automation.bidder.config();

        expect(keys).toEqual([null]);
    });

    it('rejects an unusable override before the request leaves', async () => {
        let fetchCalls = 0;
        const sdk = automationSdk(() => {
            fetchCalls += 1;
            return jsonResponse(envelope(PREPARE_DATA));
        });

        await expect(sdk.api.automation.buyer.prepareConfig({}, { idempotencyKey: '   ' })).rejects.toThrow(/non-empty string/);
        await expect(sdk.api.automation.buyer.prepareConfig({}, { idempotencyKey: 'x'.repeat(129) })).rejects.toThrow(/at most 128/);
        expect(fetchCalls).toBe(0);
    });
});

describe('transport retryability', () => {
    it.each(RETRYABILITY_CASES)('$name', async (testCase) => {
        const sdk = automationSdk(() => errorResponse(testCase.status, testCase.code, testCase.details));

        try {
            await sdk.api.automation.bidder.status();
            throw new Error('Expected the request to fail');
        } catch (error: unknown) {
            expect(error).toBeInstanceOf(WebdomApiError);
            expect(error).toMatchObject({
                status: testCase.status,
                code: testCase.code,
                retryable: testCase.retryable
            });
        }
    });
});

describe('server-prepared transaction adapter', () => {
    it('maps a transaction_request envelope onto TonConnect messages', () => {
        const messages = toTonConnectMessages(PREPARE_DATA.transaction_request as any);

        expect(messages).toEqual([
            {
                // Forwarded verbatim: the backend emits a plain friendly address string,
                // not an object, and re-parsing would re-encode its flags.
                address: TEST_ADDRESS,
                // Money -> the bare base-unit integer string.
                amount: '1500000000',
                payload: 'te6ccgEBAQEAAgAAAA==',
                // state_init -> stateInit, and null -> undefined.
                stateInit: undefined
            }
        ]);
    });

    it('carries valid_until onto the prepared transaction', () => {
        const prepared = toPreparedTransaction('automation_bidder_deploy', PREPARE_DATA.transaction_request as any, {
            contractAddress: TEST_ADDRESS
        });

        expect(prepared.validUntil).toBe(1774137600);
        expect(prepared.messages).toHaveLength(1);
        expect(prepared.meta?.kind).toBe('automation_bidder_deploy');
    });

    it('refuses a message whose value is not a TON base-unit integer', () => {
        expect(() => toTonConnectMessages({
            valid_until: 1,
            messages: [{ address: TEST_ADDRESS, amount: { amount: '1.5', amount_decimal: '1.5', decimals: 9, currency: 'TON' }, payload: 'x', state_init: null }]
        } as any)).toThrow(/base-unit amount/);

        expect(() => toTonConnectMessages({
            valid_until: 1,
            messages: [{ address: TEST_ADDRESS, amount: { amount: '1500000000', amount_decimal: '1.5', decimals: 9, currency: 'USDT' }, payload: 'x', state_init: null }]
        } as any)).toThrow(/can only be TON/);
    });
});

describe('api namespaces', () => {
    it('unwraps high-level responses and preserves raw envelopes', async () => {
        const seenUrls: string[] = [];
        const sdk = createWebdomSdk({
            fetch: async (input) => {
                seenUrls.push(String(input));

                if (String(input).includes('/catalog/domains')) {
                    return jsonResponse({
                        success: true,
                        meta: {
                            request_id: 'req-domains',
                            api_version: '2026-03-22'
                        },
                        page_info: {
                            next_cursor: 'cursor-2',
                            has_more: true
                        },
                        data: {
                            items: [
                                {
                                    name: 'gold.ton',
                                    relevance_score: '287385951250884900'
                                }
                            ]
                        }
                    });
                }

                return jsonResponse({
                    success: true,
                    meta: {
                        request_id: 'req-domain'
                    },
                    data: {
                        name: 'gold.ton',
                        owner: TEST_ADDRESS,
                        relevance_score: '287385951250884900'
                    }
                });
            }
        });

        const domains = await sdk.api.catalog.listDomains({
            search: 'gold',
            regex: '^gold.*\\.ton$',
            limit: 1
        });
        const rawDomain = await sdk.raw.domains.get({
            domain_name: 'gold.ton'
        });

        expect(seenUrls[0]).toContain('/catalog/domains?search=gold&regex=%5Egold.*%5C.ton%24&limit=1');
        expect(domains.items[0]?.name).toBe('gold.ton');
        expect(domains.items[0]?.relevance_score).toBe('287385951250884900');
        expect(domains.pageInfo.nextCursor).toBe('cursor-2');
        expect(domains.meta.requestId).toBe('req-domains');
        expect(rawDomain.meta.request_id).toBe('req-domain');
        expect(rawDomain.data.owner).toBe(TEST_ADDRESS);
        expect(rawDomain.data.relevance_score).toBe('287385951250884900');
    });

    it.each(ANALYTICS_AND_MARKETPLACE_CASES)('covers %s via high-level and raw namespaces', async (testCase) => {
        const seenUrls: string[] = [];
        const sdk = createWebdomSdk({
            fetch: async (input) => {
                seenUrls.push(String(input));
                return jsonResponse(testCase.response);
            }
        });

        const result = await testCase.highLevelCall(sdk);
        const rawResult = await testCase.rawCall(sdk);

        expect(seenUrls).toEqual([
            testCase.expectedUrl,
            testCase.expectedUrl
        ]);
        testCase.assertHighLevel(result);
        expect(rawResult.meta.request_id).toBe(testCase.response.meta.request_id);
        expect(rawResult.data).toEqual(testCase.response.data);
    });

    it.each(CATALOG_CASES)('covers catalog %s via high-level and raw namespaces', async (testCase) => {
        const seenUrls: string[] = [];
        const sdk = createWebdomSdk({
            fetch: async (input) => {
                seenUrls.push(String(input));
                return jsonResponse(testCase.response);
            }
        });

        const result = await testCase.highLevelCall(sdk);
        const rawResult = await testCase.rawCall(sdk);

        expect(seenUrls).toEqual([
            testCase.expectedUrl,
            testCase.expectedUrl
        ]);
        testCase.assertHighLevel(result);
        expect(rawResult.meta.request_id).toBe(testCase.response.meta.request_id);
        expect(rawResult.data.items).toEqual(testCase.response.data.items);
        expect(rawResult.page_info).toEqual(testCase.response.page_info);
    });

    it('persists tokens through the auth client and sends auth headers on protected calls', async () => {
        let authorizationHeader: string | null = null;
        const sdk = createWebdomSdk({
            tokenStorage: createInMemoryTokenStorage(),
            fetch: async (_input, init) => {
                authorizationHeader = init?.headers instanceof Headers ? init.headers.get('Authorization') : null;

                if (init?.method === 'POST') {
                    return jsonResponse({
                        success: true,
                        meta: {
                            request_id: 'req-token'
                        },
                        data: {
                            access_token: 'persisted-token',
                            expires_at: '2026-03-22T00:00:00Z'
                        }
                    });
                }

                return jsonResponse({
                    success: true,
                    meta: {
                        request_id: 'req-offers'
                    },
                    data: {
                        incoming: [],
                        outgoing: [],
                        generated_at: '2026-03-22T00:00:00Z'
                    }
                });
            }
        });

        await sdk.auth.exchangeTonProofForToken({
            challenge_id: 'challenge',
            wallet_address: TEST_ADDRESS,
            wallet_public_key: TEST_PUBLIC_KEY,
            proof: {
                timestamp: 1,
                domain: {
                    lengthBytes: 12,
                    value: 'example.com'
                },
                payload: 'payload',
                signature: 'signature'
            }
        });
        await sdk.api.offers.listMine();

        expect(await sdk.auth.getToken()).toBe('persisted-token');
        expect(authorizationHeader).toBe('Bearer persisted-token');
    });

    it('asks for no scopes at all when none are requested, byte for byte', async () => {
        const seenUrls: string[] = [];
        const sdk = createWebdomSdk({
            fetch: async (input) => {
                seenUrls.push(String(input));
                return jsonResponse(TON_PROOF_CHALLENGE_RESPONSE);
            }
        });

        await sdk.auth.getTonProofPayload();
        await sdk.api.auth.getTonProofPayload();
        await sdk.raw.auth.getTonProofPayload();
        await sdk.auth.getTonProofPayload({});
        await sdk.auth.getTonProofPayload({ scopes: [] });

        // No `?`, no empty `scopes=`: identical to the request every release before scopes made.
        expect(seenUrls).toEqual(Array.from({ length: 5 }, () => TON_PROOF_PAYLOAD_URL));
    });

    it('serialises requested scopes as repeated query parameters', async () => {
        const seenUrls: string[] = [];
        const sdk = createWebdomSdk({
            fetch: async (input) => {
                seenUrls.push(String(input));
                return jsonResponse(TON_PROOF_CHALLENGE_RESPONSE);
            }
        });

        const challenge = await sdk.auth.getTonProofPayload({ scopes: ['read', 'automation'] });
        await sdk.api.auth.getTonProofPayload({ scopes: ['read', 'automation'] });
        await sdk.raw.auth.getTonProofPayload({ scopes: ['automation'] });

        expect(seenUrls).toEqual([
            `${TON_PROOF_PAYLOAD_URL}?scopes=read&scopes=automation`,
            `${TON_PROOF_PAYLOAD_URL}?scopes=read&scopes=automation`,
            `${TON_PROOF_PAYLOAD_URL}?scopes=automation`
        ]);
        // The resolved list the proof will actually buy, readable before the wallet signs.
        expect(challenge.requested_scopes).toEqual(['read', 'automation']);
    });

    it('carries authenticate scopes onto the challenge it fetches', async () => {
        const seenUrls: string[] = [];
        const sdk = createWebdomSdk({
            tokenStorage: createInMemoryTokenStorage(),
            fetch: async (input, init) => {
                if (init?.method === 'POST') {
                    return jsonResponse({
                        success: true,
                        meta: { request_id: 'req-token' },
                        data: { access_token: 'automation-token', expires_at: '2026-03-22T00:00:00Z' }
                    });
                }

                seenUrls.push(String(input));
                return jsonResponse(TON_PROOF_CHALLENGE_RESPONSE);
            }
        });

        const token = await sdk.auth.authenticate({
            privateKey: TEST_PRIVATE_KEY,
            walletAddress: TEST_ADDRESS,
            scopes: ['read', 'automation']
        });

        expect(seenUrls).toEqual([`${TON_PROOF_PAYLOAD_URL}?scopes=read&scopes=automation`]);
        expect(token.access_token).toBe('automation-token');
        expect(await sdk.auth.getToken()).toBe('automation-token');
    });

    it('refuses to silently drop scopes onto a pre-fetched challenge', async () => {
        let fetchCalls = 0;
        const sdk = createWebdomSdk({
            fetch: async () => {
                fetchCalls += 1;
                return jsonResponse(TON_PROOF_CHALLENGE_RESPONSE);
            }
        });

        await expect(sdk.auth.authenticate({
            privateKey: TEST_PRIVATE_KEY,
            walletAddress: TEST_ADDRESS,
            challenge: { challenge_id: 'challenge-1', payload: 'payload-1' },
            scopes: ['read', 'automation']
        })).rejects.toThrow('Pass either `challenge` or `scopes`, not both');
        expect(fetchCalls).toBe(0);
    });

    it('uses bearer auth on optional-auth user lookups only when a token exists', async () => {
        let authenticatedAuthorizationHeader: string | null = 'unset';
        let anonymousAuthorizationHeader: string | null = 'unset';

        const authenticatedSdk = createWebdomSdk({
            tokenStorage: createInMemoryTokenStorage('viewer-token'),
            fetch: async (_input, init) => {
                authenticatedAuthorizationHeader = init?.headers instanceof Headers ? init.headers.get('Authorization') : null;
                return jsonResponse({
                    success: true,
                    meta: {
                        request_id: 'req-user-auth',
                        api_version: '2026-03-22'
                    },
                    data: {
                        address: TEST_ADDRESS,
                        nickname: 'viewer-aware'
                    }
                });
            }
        });

        const anonymousSdk = createWebdomSdk({
            tokenStorage: createInMemoryTokenStorage(),
            fetch: async (_input, init) => {
                anonymousAuthorizationHeader = init?.headers instanceof Headers ? init.headers.get('Authorization') : null;
                return jsonResponse({
                    success: true,
                    meta: {
                        request_id: 'req-user-anon',
                        api_version: '2026-03-22'
                    },
                    data: {
                        address: TEST_ADDRESS,
                        nickname: 'anonymous'
                    }
                });
            }
        });

        const authenticatedUser = await authenticatedSdk.api.users.get({ address: TEST_ADDRESS });
        const anonymousUser = await anonymousSdk.api.users.get({ address: TEST_ADDRESS });

        expect(authenticatedAuthorizationHeader).toBe('Bearer viewer-token');
        expect(anonymousAuthorizationHeader).toBeNull();
        expect(authenticatedUser.nickname).toBe('viewer-aware');
        expect(anonymousUser.nickname).toBe('anonymous');
    });

    it('fails locally when an auth-required endpoint is called without a token', async () => {
        let fetchCalls = 0;
        const sdk = createWebdomSdk({
            tokenStorage: createInMemoryTokenStorage(),
            fetch: async () => {
                fetchCalls += 1;
                return jsonResponse({
                    success: true,
                    meta: {
                        request_id: 'unexpected',
                        api_version: '2026-03-22'
                    },
                    data: {
                        incoming: [],
                        outgoing: [],
                        generated_at: '2026-03-22T00:00:00Z'
                    }
                });
            }
        });

        await expect(sdk.api.offers.listMine()).rejects.toMatchObject<WebdomApiError>({
            name: 'WebdomApiError',
            code: 'AUTH_TOKEN_MISSING',
            status: 401,
            retryable: false
        });
        expect(fetchCalls).toBe(0);
    });

    it('wraps fetch transport failures in WebdomApiError with cause', async () => {
        const rootCause = new TypeError('fetch failed');
        const sdk = createWebdomSdk({
            fetch: async () => {
                throw rootCause;
            }
        });

        try {
            await sdk.api.catalog.listDomains({ limit: 1 });
            throw new Error('Expected request to fail');
        } catch (error: unknown) {
            expect(error).toBeInstanceOf(WebdomApiError);
            expect(error).toMatchObject({
                code: 'NETWORK_ERROR',
                status: 0,
                retryable: true
            });
            expect((error as WebdomApiError).cause).toBe(rootCause);
        }
    });

    it('supports request timeouts and surfaces them as sdk errors', async () => {
        const sdk = createWebdomSdk({
            requestTimeoutMs: 10,
            fetch: async (_input, init) =>
                await new Promise<Response>((_resolve, reject) => {
                    init?.signal?.addEventListener(
                        'abort',
                        () => reject(new DOMException('The operation was aborted.', 'AbortError')),
                        { once: true }
                    );
                })
        });

        await expect(sdk.api.catalog.listDomains({ limit: 1 })).rejects.toMatchObject({
            name: 'WebdomApiError',
            code: 'REQUEST_TIMEOUT',
            status: 408,
            retryable: true
        });
    });

    it('supports external abort signals and preserves the underlying cause', async () => {
        const controller = new AbortController();
        let seenSignal: AbortSignal | undefined;
        const rootCause = new DOMException('The operation was aborted.', 'AbortError');
        const sdk = createWebdomSdk({
            requestSignal: controller.signal,
            fetch: async (_input, init) =>
                await new Promise<Response>((_resolve, reject) => {
                    seenSignal = init?.signal;
                    init?.signal?.addEventListener('abort', () => reject(rootCause), { once: true });
                })
        });

        const request = sdk.api.catalog.listDomains({ limit: 1 });
        controller.abort(new Error('caller aborted'));

        try {
            await request;
            throw new Error('Expected request to abort');
        } catch (error: unknown) {
            expect(seenSignal).toBeDefined();
            expect(error).toBeInstanceOf(WebdomApiError);
            expect(error).toMatchObject({
                code: 'REQUEST_ABORTED',
                status: 0,
                retryable: true
            });
            expect((error as WebdomApiError).cause).toBe(rootCause);
        }
    });
});
