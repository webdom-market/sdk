import type {
    BidderActionListEnvelope,
    BidderAddDomainsPrepareEnvelope,
    BidderAddDomainsPrepareRequest,
    BidderConfigEnvelope,
    BidderDeployPrepareEnvelope,
    BidderDeployPrepareRequest,
    BidderDomainListEnvelope,
    BidderReplaceDomainsPrepareEnvelope,
    BidderReplaceDomainsPrepareRequest,
    BidderStatusEnvelope,
    BidderUpdateDomainPrepareEnvelope,
    BidderUpdateDomainPrepareRequest,
    BuyerConfigEnvelope,
    BuyerConfigPrepareEnvelope,
    BuyerConfigPrepareRequest,
    BuyerDeployPrepareEnvelope,
    BuyerDeployPrepareRequest,
    BuyerPurchaseListEnvelope,
    BuyerStatusEnvelope,
    BuyerSubscriptionsEnvelope,
    BuyerTreePrepareEnvelope,
    BuyerTreePrepareRequest,
    GetAutomationBuyerMatchPreviewParams,
    ListAutomationBidderActionsParams,
    ListAutomationBidderDomainsParams,
    ListAutomationBuyerPurchasesParams,
    MatchPreviewEnvelope
} from '../../generated/agent-api';
import type { Transport, TransportPostOptions } from '../core/transport';

/**
 * The domain the update prepare addresses comes from the URL path -- a zone-qualified
 * name (`alice.ton`) or the item contract address. Repeating it in the body as
 * `domain`, `domain_address` or `domain_name` is a `400`, not a precedence rule, which
 * is why it is a separate argument here.
 */
export type BidderUpdateDomainPathParams = {
    domain: string;
};

/**
 * Body of `POST /automation/buyer/tree/prepare`: the complete replacement desired set.
 *
 * Kept as an exported name of its own for import stability, but no longer a hand-written
 * stand-in: it is the generated `BuyerTreePrepareRequest`. The schema used to be
 * `allOf: [BuyerDesiredSet, {type: object, <description, no properties>}]`, which
 * openapi-typescript rendered as `BuyerDesiredSet & Record<string, never>` -- an
 * intersection admitting NO properties, so neither `domains` nor `regexes` could be passed.
 * The backend has since dropped that prose-only `allOf` member, and the generated request
 * type is now a plain alias of `BuyerDesiredSet`.
 */
export type BuyerTreePrepareBody = BuyerTreePrepareRequest;

/**
 * Raw client for the 16 `/automation/**` routes.
 *
 * `GET /automation/bidder/config` is the only public route on this surface -- it exists
 * so an agent can discover the feature, its limits and its cost before asking its user
 * for the wallet signature that mints a token. Every other route takes `'required'`.
 *
 * The seven `*\/prepare` routes accept a `TransportPostOptions` as their last argument;
 * by default the transport mints a fresh `Idempotency-Key` per call.
 */
export function createRawAutomationApi(transport: Transport) {
    return {
        bidder: {
            config(): Promise<BidderConfigEnvelope> {
                return transport.get('/automation/bidder/config');
            },
            status(): Promise<BidderStatusEnvelope> {
                return transport.get('/automation/bidder', undefined, 'required');
            },
            domains(query: ListAutomationBidderDomainsParams = {}): Promise<BidderDomainListEnvelope> {
                return transport.get('/automation/bidder/domains', query, 'required');
            },
            actions(query: ListAutomationBidderActionsParams = {}): Promise<BidderActionListEnvelope> {
                return transport.get('/automation/bidder/actions', query, 'required');
            },
            prepareDeploy(
                body?: BidderDeployPrepareRequest,
                options?: TransportPostOptions
            ): Promise<BidderDeployPrepareEnvelope> {
                return transport.post('/automation/bidder/deploy/prepare', body ?? {}, 'required', options);
            },
            prepareAddDomains(
                body: BidderAddDomainsPrepareRequest,
                options?: TransportPostOptions
            ): Promise<BidderAddDomainsPrepareEnvelope> {
                return transport.post('/automation/bidder/domains/add/prepare', body, 'required', options);
            },
            prepareReplaceDomains(
                body: BidderReplaceDomainsPrepareRequest,
                options?: TransportPostOptions
            ): Promise<BidderReplaceDomainsPrepareEnvelope> {
                return transport.post('/automation/bidder/domains/replace/prepare', body, 'required', options);
            },
            prepareUpdateDomain(
                params: BidderUpdateDomainPathParams & BidderUpdateDomainPrepareRequest,
                options?: TransportPostOptions
            ): Promise<BidderUpdateDomainPrepareEnvelope> {
                const { domain, ...body } = params;
                return transport.post(
                    `/automation/bidder/domains/${encodeURIComponent(domain)}/update/prepare`,
                    body,
                    'required',
                    options
                );
            }
        },
        buyer: {
            config(): Promise<BuyerConfigEnvelope> {
                return transport.get('/automation/buyer/config', undefined, 'required');
            },
            status(): Promise<BuyerStatusEnvelope> {
                return transport.get('/automation/buyer', undefined, 'required');
            },
            subscriptions(): Promise<BuyerSubscriptionsEnvelope> {
                return transport.get('/automation/buyer/subscriptions', undefined, 'required');
            },
            purchases(query: ListAutomationBuyerPurchasesParams = {}): Promise<BuyerPurchaseListEnvelope> {
                return transport.get('/automation/buyer/purchases', query, 'required');
            },
            matchPreview(query: GetAutomationBuyerMatchPreviewParams): Promise<MatchPreviewEnvelope> {
                return transport.get('/automation/buyer/match-preview', query, 'required');
            },
            prepareDeploy(
                body: BuyerDeployPrepareRequest,
                options?: TransportPostOptions
            ): Promise<BuyerDeployPrepareEnvelope> {
                return transport.post('/automation/buyer/deploy/prepare', body, 'required', options);
            },
            prepareTree(
                body: BuyerTreePrepareBody,
                options?: TransportPostOptions
            ): Promise<BuyerTreePrepareEnvelope> {
                return transport.post('/automation/buyer/tree/prepare', body, 'required', options);
            },
            prepareConfig(
                body?: BuyerConfigPrepareRequest,
                options?: TransportPostOptions
            ): Promise<BuyerConfigPrepareEnvelope> {
                return transport.post('/automation/buyer/config/prepare', body ?? {}, 'required', options);
            }
        }
    };
}
