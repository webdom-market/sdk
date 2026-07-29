import type {
    BidderAddDomainsPrepareRequest,
    BidderDeployPrepareRequest,
    BidderReplaceDomainsPrepareRequest,
    BidderUpdateDomainPrepareRequest,
    BuyerConfigPrepareRequest,
    BuyerDeployPrepareRequest,
    GetAutomationBuyerMatchPreviewParams,
    GetTonProofPayloadParams,
    ListAuctionBidsParams,
    ListAutomationBidderActionsParams,
    ListAutomationBidderDomainsParams,
    ListAutomationBuyerPurchasesParams,
    ListAvailableDomainLabelsParams,
    ListDealBidsParams,
    ListDealsParams,
    ListDomainTransactionsParams,
    ListDomainsParams,
    ListSalesParams,
    ListTopSalesParams,
    ListTransactionsParams,
    ListUserActivityParams,
    ListUserRankingsParams,
    SearchUsersParams,
    TonProofTokenExchangeRequest
} from '../generated/agent-api';
import type { BidderUpdateDomainPathParams, BuyerTreePrepareBody } from './raw/automation';
import type { RawAgentApi } from './raw';
import type { TransportPostOptions } from './core/transport';
import { unwrapData, unwrapPaginated } from './core/unwrap';

export function createAgentApi(raw: RawAgentApi) {
    return {
        auth: {
            /**
             * Pass `{ scopes: ['read', 'automation'] }` to mint an automation-capable token:
             * the scope set is frozen at challenge time and cannot be widened afterwards.
             * The resolved list comes back as `requested_scopes` -- check it before asking
             * the wallet to sign. Omitting the argument sends no `scopes` parameter and
             * yields exactly today's `["read"]` challenge.
             */
            async getTonProofPayload(query?: GetTonProofPayloadParams) {
                return unwrapData(await raw.auth.getTonProofPayload(query)).data;
            },
            async exchangeTonProofForToken(body: TonProofTokenExchangeRequest) {
                return unwrapData(await raw.auth.exchangeTonProofForToken(body)).data;
            },
            async revokeCurrentToken() {
                return unwrapData(await raw.auth.revokeCurrentToken()).data;
            }
        },
        catalog: {
            async listDomains(query: ListDomainsParams = {}) {
                return unwrapPaginated(await raw.catalog.listDomains(query));
            },
            async listAvailableDomainLabels(query: ListAvailableDomainLabelsParams) {
                const payload = await raw.catalog.listAvailableDomainLabels(query);
                return {
                    items: payload.data.items,
                    labels: payload.data.items.map((item) => item.label),
                    filterOptions: payload.data.filter_options,
                    pageInfo: {
                        nextCursor: payload.page_info.next_cursor,
                        hasMore: payload.page_info.has_more,
                    },
                    meta: {
                        requestId: payload.meta.request_id,
                        apiVersion: payload.meta.api_version,
                    },
                };
            },
            async listDeals(query: ListDealsParams = {}) {
                return unwrapPaginated(await raw.catalog.listDeals(query));
            }
        },
        domains: {
            async resolve(params: { domain_name: string }) {
                return unwrapData(await raw.domains.resolve(params)).data;
            },
            async backResolve(params: { address: string }) {
                return unwrapData(await raw.domains.backResolve(params)).data;
            },
            async get(params: { domain_name: string }) {
                return unwrapData(await raw.domains.get(params)).data;
            },
            async listTransactions(params: ListDomainTransactionsParams) {
                return unwrapPaginated(await raw.domains.listTransactions(params));
            }
        },
        deals: {
            async get(params: { deal_address: string }) {
                return unwrapData(await raw.deals.get(params)).data;
            },
            async listBids(params: ListDealBidsParams) {
                return unwrapPaginated(await raw.deals.listBids(params));
            }
        },
        offers: {
            async get(params: { offer_address: string }) {
                return unwrapData(await raw.offers.get(params)).data;
            },
            async getBest(params: { domain_name: string }) {
                return unwrapData(await raw.offers.getBest(params)).data;
            },
            async listMine() {
                return unwrapData(await raw.offers.listMine()).data;
            }
        },
        users: {
            async search(query: SearchUsersParams) {
                return unwrapPaginated(await raw.users.search(query));
            },
            async get(params: { address: string }) {
                return unwrapData(await raw.users.get(params)).data;
            },
            async listActivity(params: ListUserActivityParams) {
                return unwrapPaginated(await raw.users.listActivity(params));
            }
        },
        analytics: {
            async getMarketOverview(params: { domain_zone: 'ton' | 't.me' }) {
                return unwrapData(await raw.analytics.getMarketOverview(params)).data;
            },
            async getMarketCharts(params: { domain_zone: 'ton' | 't.me' }) {
                return unwrapData(await raw.analytics.getMarketCharts(params)).data;
            },
            async listTopSales(query: ListTopSalesParams) {
                return unwrapData(await raw.analytics.listTopSales(query)).data;
            },
            async listUserRankings(query: ListUserRankingsParams) {
                return unwrapData(await raw.analytics.listUserRankings(query)).data;
            },
            async getJettonPrices() {
                return unwrapData(await raw.analytics.getJettonPrices()).data;
            }
        },
        marketplace: {
            async getConfig() {
                return unwrapData(await raw.marketplace.getConfig()).data;
            }
        },
        history: {
            async listTransactions(query: ListTransactionsParams = {}) {
                return unwrapPaginated(await raw.history.listTransactions(query));
            },
            async listAuctionBids(query: ListAuctionBidsParams = {}) {
                return unwrapPaginated(await raw.history.listAuctionBids(query));
            },
            async listSales(query: ListSalesParams = {}) {
                return unwrapPaginated(await raw.history.listSales(query));
            }
        },
        automation: {
            bidder: {
                /**
                 * Marketplace-wide Autobidder constants. The one public automation route --
                 * no token, no scope -- so an agent can discover the feature and its cost
                 * before asking its user to sign.
                 *
                 * `fees.fee_per_domain` here is the LIST price -- this route is public
                 * precisely because there is no caller to price against. The caller's own
                 * price is `fee.fee_per_domain` on `status()`: a sliding scale, not a cliff.
                 * Each TON DNS Club NFT the wallet holds takes `1 / fees.free_club_nft_count`
                 * off the list price, so the price falls to `0` at `free_club_nft_count` NFTs
                 * and a partial holder pays a real amount strictly between the two. `status()`
                 * also returns `fee.full_fee_per_domain` and `fee.club_nft_count`, so an agent
                 * can explain the price it quotes ("6.25 of 10 TON, 3 of 8 club NFTs") without
                 * a second call here. Derive any percentage from the two amounts rather than
                 * from `club_nft_count` x the step: the amounts are what the co-signed payload
                 * will actually charge, so a derived percentage cannot contradict them.
                 *
                 * `wallet_messages.claim_nft_value` here under-covers a contract tracking
                 * more than roughly 58 domains -- prefer `bidder.claim_nft_value` from
                 * `status()` whenever a token is available.
                 */
                async config() {
                    return unwrapData(await raw.automation.bidder.config()).data;
                },
                /** Always `200`: a wallet with no contract gets `bidder: null`, never a `404`. */
                async status() {
                    return unwrapData(await raw.automation.bidder.status()).data;
                },
                /**
                 * `counts` is carried alongside `items` because it is a sibling of `items`
                 * inside `data`, not part of `page_info`, and `unwrapPaginated` alone would
                 * drop it. `counts.tracked` is the contract's own domain counter and is the
                 * number to reconcile a client-side mirror against.
                 *
                 * `status` filters the page, not the feed, so `items` may be shorter than
                 * `limit` -- or empty -- while `pageInfo.hasMore` is `true`. An empty page is
                 * not the end of the feed.
                 */
                async domains(query: ListAutomationBidderDomainsParams = {}) {
                    const payload = await raw.automation.bidder.domains(query);
                    return {
                        ...unwrapPaginated(payload),
                        counts: payload.data.counts
                    };
                },
                async actions(query: ListAutomationBidderActionsParams = {}) {
                    return unwrapPaginated(await raw.automation.bidder.actions(query));
                },
                async prepareDeploy(body?: BidderDeployPrepareRequest, options?: TransportPostOptions) {
                    return unwrapData(await raw.automation.bidder.prepareDeploy(body, options)).data;
                },
                async prepareAddDomains(body: BidderAddDomainsPrepareRequest, options?: TransportPostOptions) {
                    return unwrapData(await raw.automation.bidder.prepareAddDomains(body, options)).data;
                },
                async prepareReplaceDomains(body: BidderReplaceDomainsPrepareRequest, options?: TransportPostOptions) {
                    return unwrapData(await raw.automation.bidder.prepareReplaceDomains(body, options)).data;
                },
                async prepareUpdateDomain(
                    params: BidderUpdateDomainPathParams & BidderUpdateDomainPrepareRequest,
                    options?: TransportPostOptions
                ) {
                    return unwrapData(await raw.automation.bidder.prepareUpdateDomain(params, options)).data;
                }
            },
            buyer: {
                /** Answers `200` for a TON DNS Club NFT-ineligible caller too; read `eligibility.gated_endpoints`. */
                async config() {
                    return unwrapData(await raw.automation.buyer.config()).data;
                },
                /** Always `200`: `buyer: null` for a wallet with no contract, eligible or not. */
                async status() {
                    return unwrapData(await raw.automation.buyer.status()).data;
                },
                /** The confirmed on-chain desired set. Deliberately unpaginated -- capped at 512 generators. */
                async subscriptions() {
                    return unwrapData(await raw.automation.buyer.subscriptions()).data;
                },
                async purchases(query: ListAutomationBuyerPurchasesParams = {}) {
                    return unwrapPaginated(await raw.automation.buyer.purchases(query));
                },
                /**
                 * Gated by TON DNS Club NFT ownership, and the one `403` on the buyer read surface.
                 * Matches on the regex alone, exactly as a subscription does — write any
                 * length constraint into the pattern itself.
                 */
                async matchPreview(query: GetAutomationBuyerMatchPreviewParams) {
                    return unwrapData(await raw.automation.buyer.matchPreview(query)).data;
                },
                async prepareDeploy(body: BuyerDeployPrepareRequest, options?: TransportPostOptions) {
                    return unwrapData(await raw.automation.buyer.prepareDeploy(body, options)).data;
                },
                async prepareTree(body: BuyerTreePrepareBody, options?: TransportPostOptions) {
                    return unwrapData(await raw.automation.buyer.prepareTree(body, options)).data;
                },
                async prepareConfig(body?: BuyerConfigPrepareRequest, options?: TransportPostOptions) {
                    return unwrapData(await raw.automation.buyer.prepareConfig(body, options)).data;
                }
            }
        }
    };
}

export type WebdomApi = ReturnType<typeof createAgentApi>;
