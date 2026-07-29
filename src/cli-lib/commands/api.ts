import {
    ADDRESS_PARAM,
    AGENT_API_SCOPES_PARAM,
    AUTOMATION_ACTION_KINDS,
    AUTOMATION_ACTION_STATUSES,
    AUTOMATION_BLOCKED_REASONS,
    AUTOMATION_DOMAINS_OUTPUT_SCHEMA,
    AUTOMATION_DOMAIN_STATUSES,
    AUTOMATION_INACTIVE_REASONS,
    AUTOMATION_PURCHASE_STATUSES,
    AUTOMATION_REGEX_ENGINES,
    CHARACTER_FILTERS,
    CLUBS,
    COMMAND_LAYERS,
    CURRENCIES,
    CURSOR_PARAM,
    DEAL_STATES,
    DEAL_TYPES,
    DNS_RECORD_TYPES,
    DOMAIN_ACTION_TYPES,
    DOMAIN_NAME_PARAM,
    DOMAIN_STATES,
    DOMAIN_ZONES,
    DOMAIN_ZONE_PARAM,
    LIMIT_PARAM,
    LIST_DEAL_SORTS,
    LIST_DOMAIN_SORTS,
    MARKETPLACES,
    OBJECT_OUTPUT_SCHEMA,
    OFFSET_PARAM,
    PAGINATED_OUTPUT_SCHEMA,
    SALE_SEGMENTS,
    TRANSACTION_SORTS,
    USER_RATINGS
} from '../constants';
import { buildCommandSchema, cloneParam, findCliCommand, renderCommandHelp, sdkCommand } from '../command-builder';
import type { CliCommandDefinition } from '../types';

export const API_COMMANDS: CliCommandDefinition[] = [
    sdkCommand({
        name: 'catalog.list-domains',
        layer: 'api',
        summary: 'List domains catalog.',
        description: 'Fetch the domains catalog with all supported filters.',
        params: [
            { name: 'search', type: 'string', description: 'Free-text search query.' },
            { name: 'regex', type: 'string', description: 'Case-insensitive regex matched against the full domain name.' },
            cloneParam(DOMAIN_ZONE_PARAM),
            { name: 'name_length_min', type: 'number', description: 'Minimum domain name length.' },
            { name: 'name_length_max', type: 'number', description: 'Maximum domain name length.' },
            { name: 'states', type: 'string', array: true, enum: DOMAIN_STATES, description: 'Deal and status filters.' },
            { name: 'categories', type: 'string', array: true, description: 'Domain categories.' },
            { name: 'characters', type: 'string', array: true, enum: CHARACTER_FILTERS, description: 'Character filters.' },
            { name: 'dns_record_types', type: 'string', array: true, enum: DNS_RECORD_TYPES, description: 'Required DNS record types.' },
            { name: 'clubs', type: 'string', array: true, enum: CLUBS, description: 'TON DNS Club NFT membership filters.' },
            { name: 'marketplaces', type: 'string', array: true, enum: MARKETPLACES, description: 'Marketplace filters.' },
            { name: 'price_ton_min', type: 'string', description: 'Minimum current price in nanotons, encoded as a string.' },
            { name: 'price_ton_max', type: 'string', description: 'Maximum current price in nanotons, encoded as a string.' },
            { name: 'expiration_before', type: 'string', description: 'ISO timestamp upper bound for expiration.' },
            { name: 'expiration_after', type: 'string', description: 'ISO timestamp lower bound for expiration.' },
            { name: 'linked_wallet_address', type: 'string', description: 'Filter by linked wallet address.' },
            { name: 'owner_address', type: 'string', description: 'Filter by owner address.' },
            { name: 'is_banned', type: 'boolean', description: 'Whether to include only banned/non-banned domains.' },
            { name: 'sort', type: 'string', enum: LIST_DOMAIN_SORTS, description: 'Sort order.' },
            cloneParam(CURSOR_PARAM),
            cloneParam(LIMIT_PARAM)
        ],
        examples: [
            'webdom catalog.list-domains --search gold --limit 5',
            'webdom catalog.list-domains --regex \'^gold.*\\\\.ton$\' --limit 5',
            'webdom catalog.list-domains --states for_sale --states for_secondary_auction --limit 10'
        ],
        outputDescription: 'Paginated domains catalog response.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'catalog', 'listDomains']
    }),
    sdkCommand({
        name: 'catalog.list-available-domain-labels',
        layer: 'api',
        summary: 'List available .ton labels.',
        description: 'Search the mint availability snapshot for currently unminted `.ton` labels.',
        params: [
            { name: 'regex', type: 'string', required: true, description: 'Regex pattern for the label only, without the `.ton` suffix.' },
            { name: 'sort_order', type: 'string', enum: ['asc', 'desc'], description: 'Lexicographic sort direction.' },
            cloneParam(CURSOR_PARAM),
            cloneParam(LIMIT_PARAM),
            { name: 'min_len', type: 'number', description: 'Minimum label length.' },
            { name: 'max_len', type: 'number', description: 'Maximum label length.' },
            { name: 'has_digit', type: 'boolean', description: 'Filter by whether the label contains at least one digit.' },
            { name: 'has_letter', type: 'boolean', description: 'Filter by whether the label contains at least one ASCII letter.' },
            { name: 'has_hyphen', type: 'boolean', description: 'Filter by whether the label contains a hyphen.' },
            { name: 'is_idn', type: 'boolean', description: 'Filter by whether the label is punycode-encoded.' },
            { name: 'is_palindrome', type: 'boolean', description: 'Filter by whether the label reads the same forward and backward.' },
            { name: 'first_char', type: 'string', description: 'Optional first-character filter.' }
        ],
        examples: [
            'webdom catalog.list-available-domain-labels --regex \'^[a-z]{4}$\' --limit 10',
            'webdom catalog.list-available-domain-labels --regex \'^gold\' --has-letter true --sort-order asc'
        ],
        outputDescription: 'Paginated available label search results.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'catalog', 'listAvailableDomainLabels']
    }),
    sdkCommand({
        name: 'catalog.list-deals',
        layer: 'api',
        summary: 'List deals catalog.',
        description: 'Fetch deals with filters across sales, auctions, and swaps.',
        params: [
            { name: 'types', type: 'string', array: true, enum: DEAL_TYPES, description: 'Deal types to include.' },
            { name: 'states', type: 'string', array: true, enum: DEAL_STATES, description: 'Deal states to include.' },
            cloneParam(DOMAIN_NAME_PARAM),
            cloneParam(DOMAIN_ZONE_PARAM),
            { name: 'seller_address', type: 'string', description: 'Filter by seller address.' },
            { name: 'buyer_address', type: 'string', description: 'Filter by buyer address.' },
            { name: 'marketplace_address', type: 'string', description: 'Filter by marketplace contract address.' },
            { name: 'currency', type: 'string', enum: CURRENCIES, description: 'Pricing currency filter.' },
            { name: 'price_ton_min', type: 'string', description: 'Minimum execution price in nanotons.' },
            { name: 'price_ton_max', type: 'string', description: 'Maximum execution price in nanotons.' },
            { name: 'created_after', type: 'string', description: 'ISO timestamp lower bound for creation time.' },
            { name: 'created_before', type: 'string', description: 'ISO timestamp upper bound for creation time.' },
            { name: 'expiration_after', type: 'string', description: 'ISO timestamp lower bound for expiration.' },
            { name: 'expiration_before', type: 'string', description: 'ISO timestamp upper bound for expiration.' },
            { name: 'is_collection', type: 'boolean', description: 'Whether the deal is a collection sale.' },
            { name: 'sort', type: 'string', enum: LIST_DEAL_SORTS, description: 'Sort order.' },
            cloneParam(CURSOR_PARAM),
            cloneParam(LIMIT_PARAM)
        ],
        examples: [
            'webdom catalog.list-deals --types auction --states active --limit 10',
            'webdom catalog.list-deals --domain_zone ton --sort price_ton.desc --limit 5'
        ],
        outputDescription: 'Paginated deals catalog response.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'catalog', 'listDeals']
    }),
    sdkCommand({
        name: 'domains.resolve',
        layer: 'api',
        summary: 'Resolve domain to address.',
        description: 'Resolve a domain name to the linked wallet or owner address.',
        params: [cloneParam(DOMAIN_NAME_PARAM, { required: true })],
        examples: ['webdom domains.resolve --domain-name example.ton'],
        outputDescription: 'Resolved domain record.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'domains', 'resolve']
    }),
    sdkCommand({
        name: 'domains.back-resolve',
        layer: 'api',
        summary: 'Resolve address to domain.',
        description: 'Resolve a TON address back to its matching domain name.',
        params: [cloneParam(ADDRESS_PARAM, { required: true })],
        examples: ['webdom domains.back-resolve --address UQ...'],
        outputDescription: 'Resolved reverse lookup record.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'domains', 'backResolve']
    }),
    sdkCommand({
        name: 'domains.get',
        layer: 'api',
        summary: 'Get domain details.',
        description: 'Fetch a single domain with status, sale, DNS, and ownership info.',
        params: [cloneParam(DOMAIN_NAME_PARAM, { required: true })],
        examples: ['webdom domains.get --domain-name example.ton'],
        outputDescription: 'Single domain details.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'domains', 'get']
    }),
    sdkCommand({
        name: 'domains.list-transactions',
        layer: 'api',
        summary: 'List transactions for one domain.',
        description: 'Fetch paginated history for one domain.',
        params: [
            cloneParam(DOMAIN_NAME_PARAM, { required: true }),
            { name: 'action_types', type: 'string', array: true, enum: DOMAIN_ACTION_TYPES, description: 'Transaction action filters.' },
            { name: 'after_time', type: 'string', description: 'ISO timestamp lower bound.' },
            { name: 'before_time', type: 'string', description: 'ISO timestamp upper bound.' },
            { name: 'after_lt', type: 'string', description: 'Logical-time cursor lower bound.' },
            cloneParam(LIMIT_PARAM)
        ],
        examples: ['webdom domains.list-transactions --domain-name example.ton --limit 20'],
        outputDescription: 'Paginated domain transaction history.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'domains', 'listTransactions']
    }),
    sdkCommand({
        name: 'deals.get',
        layer: 'api',
        summary: 'Get deal details.',
        description: 'Fetch a single deal by contract address.',
        params: [{ name: 'deal_address', type: 'string', required: true, description: 'Deal contract address.' }],
        examples: ['webdom deals.get --deal-address EQ...'],
        outputDescription: 'Single deal details.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'deals', 'get']
    }),
    sdkCommand({
        name: 'deals.list-bids',
        layer: 'api',
        summary: 'List bids for one deal.',
        description: 'Fetch paginated bid history for a deal.',
        params: [
            { name: 'deal_address', type: 'string', required: true, description: 'Deal contract address.' },
            cloneParam(CURSOR_PARAM),
            cloneParam(LIMIT_PARAM)
        ],
        examples: ['webdom deals.list-bids --deal-address EQ... --limit 20'],
        outputDescription: 'Paginated deal bids.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'deals', 'listBids']
    }),
    sdkCommand({
        name: 'offers.get',
        layer: 'api',
        summary: 'Get offer details.',
        description: 'Fetch a single offer by contract address.',
        params: [{ name: 'offer_address', type: 'string', required: true, description: 'Offer contract address.' }],
        examples: ['webdom offers.get --offer-address EQ...'],
        outputDescription: 'Single offer details.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'offers', 'get']
    }),
    sdkCommand({
        name: 'offers.get-best',
        layer: 'api',
        summary: 'Get best offer for a domain.',
        description: 'Fetch the current best offer for a domain name.',
        params: [cloneParam(DOMAIN_NAME_PARAM, { required: true })],
        examples: ['webdom offers.get-best --domain-name example.ton'],
        outputDescription: 'Best offer summary.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'offers', 'getBest']
    }),
    sdkCommand({
        name: 'offers.list-mine',
        layer: 'api',
        summary: 'List the current user offers.',
        description: 'Fetch incoming and outgoing offers for the authenticated user.',
        auth: true,
        acceptsInput: 'none',
        params: [],
        examples: ['webdom offers.list-mine'],
        outputDescription: 'Authenticated user offer lists.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'offers', 'listMine']
    }),
    sdkCommand({
        name: 'users.search',
        layer: 'api',
        summary: 'Search users.',
        description: 'Search users by text query.',
        params: [
            { name: 'search', type: 'string', required: true, description: 'Free-text user search query.' },
            cloneParam(CURSOR_PARAM),
            cloneParam(LIMIT_PARAM)
        ],
        examples: ['webdom users.search --search webdom --limit 10'],
        outputDescription: 'Paginated user search results.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'users', 'search']
    }),
    sdkCommand({
        name: 'users.get',
        layer: 'api',
        summary: 'Get user profile.',
        description: 'Fetch a user profile by TON address.',
        params: [cloneParam(ADDRESS_PARAM, { required: true })],
        examples: ['webdom users.get --address UQ...'],
        outputDescription: 'Single user profile.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'users', 'get']
    }),
    sdkCommand({
        name: 'users.list-activity',
        layer: 'api',
        summary: 'List user activity.',
        description: 'Fetch paginated marketplace activity for one user.',
        params: [
            cloneParam(ADDRESS_PARAM, { required: true }),
            cloneParam(CURSOR_PARAM),
            cloneParam(LIMIT_PARAM)
        ],
        examples: ['webdom users.list-activity --address UQ... --limit 20'],
        outputDescription: 'Paginated user activity.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'users', 'listActivity']
    }),
    sdkCommand({
        name: 'analytics.market-overview',
        layer: 'api',
        summary: 'Get market overview.',
        description: 'Fetch market-wide summary metrics for one domain zone.',
        params: [cloneParam(DOMAIN_ZONE_PARAM, { required: true })],
        examples: ['webdom analytics.market-overview --domain-zone ton'],
        outputDescription: 'Market overview metrics.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'analytics', 'getMarketOverview']
    }),
    sdkCommand({
        name: 'analytics.market-charts',
        layer: 'api',
        summary: 'Get market charts.',
        description: 'Fetch market-wide chart series for one domain zone.',
        params: [cloneParam(DOMAIN_ZONE_PARAM, { required: true })],
        examples: ['webdom analytics.market-charts --domain-zone ton'],
        outputDescription: 'Market chart series.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'analytics', 'getMarketCharts']
    }),
    sdkCommand({
        name: 'analytics.top-sales',
        layer: 'api',
        summary: 'List top sales.',
        description: 'Fetch top sales ranked by volume.',
        params: [
            cloneParam(DOMAIN_ZONE_PARAM, { required: true }),
            { name: 'sale_segment', type: 'string', enum: SALE_SEGMENTS, required: true, description: 'Primary or secondary sales.' },
            { name: 'currency', type: 'string', enum: CURRENCIES, description: 'Optional currency filter.' },
            cloneParam(OFFSET_PARAM),
            cloneParam(LIMIT_PARAM)
        ],
        examples: ['webdom analytics.top-sales --domain-zone ton --sale-segment secondary --limit 10'],
        outputDescription: 'Top sales list.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'analytics', 'listTopSales']
    }),
    sdkCommand({
        name: 'analytics.user-rankings',
        layer: 'api',
        summary: 'List user rankings.',
        description: 'Fetch leaderboard rankings for one user metric.',
        params: [
            { name: 'rating', type: 'string', enum: USER_RATINGS, required: true, description: 'Ranking metric.' },
            cloneParam(DOMAIN_ZONE_PARAM),
            cloneParam(LIMIT_PARAM)
        ],
        examples: ['webdom analytics.user-rankings --rating total_purchases_volume --limit 10'],
        outputDescription: 'User ranking leaderboard.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'analytics', 'listUserRankings']
    }),
    sdkCommand({
        name: 'analytics.jetton-prices',
        layer: 'api',
        summary: 'Get jetton prices.',
        description: 'Fetch marketplace-configured jetton prices.',
        acceptsInput: 'none',
        params: [],
        examples: ['webdom analytics.jetton-prices'],
        outputDescription: 'Jetton price configuration.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'analytics', 'getJettonPrices']
    }),
    sdkCommand({
        name: 'marketplace.config',
        layer: 'api',
        summary: 'Get marketplace config.',
        description: 'Fetch marketplace deploy and fee configuration.',
        acceptsInput: 'none',
        params: [],
        examples: ['webdom marketplace.config'],
        outputDescription: 'Marketplace configuration object.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'marketplace', 'getConfig']
    }),
    sdkCommand({
        name: 'automation.bidder-config',
        layer: 'api',
        summary: 'Get Autobidder limits, fees and attach values.',
        description: [
            'Marketplace-wide Autobidder constants: every limit the prepare routes validate against, the list price per',
            'tracked domain, and the suggested attach values for the self-built messages.',
            '',
            'This is the ONE public route in the automation family -- no token, no scope -- so an agent can discover the',
            'feature, its limits and its cost before asking its user for the wallet signature that mints a token. Call it',
            'before building a batch: `limits.max_domains_per_batch`, `limits.max_domains_per_replace` (a different and',
            'LOWER ceiling than `limits.max_domains`), `limits.min_bid_value` and the bid-timing bounds are otherwise',
            'discoverable only as a 400.',
            '',
            'Two figures here are list prices and must not be reused when a token is available. `fees.fee_per_domain` is',
            'the list price -- the caller\'s own price is `fee.fee_per_domain` on `automation.bidder-status`, and it is a',
            'sliding scale, not a cliff: every TON DNS Club NFT the wallet holds takes `1 / fees.free_club_nft_count` off',
            'the list price, reaching 0 at `fees.free_club_nft_count` of them, so a partial holder pays a real amount',
            'strictly between the two. `automation.bidder-status` returns `fee.full_fee_per_domain` and `fee.club_nft_count`',
            'beside it, which is enough to explain the quoted price without calling this route -- derive the percentage from',
            'the two amounts, never from the NFT count times the step, because the amounts are what gets signed and charged.',
            '`wallet_messages.claim_nft_value` is a flat value sized for a contract tracking zero',
            'domains and under-covers past roughly 58 tracked domains; prefer `bidder.claim_nft_value` on',
            '`automation.bidder-status`, which is exact for that contract.'
        ].join('\n'),
        acceptsInput: 'none',
        params: [],
        examples: [
            'webdom automation.bidder-config --pretty',
            'webdom automation.bidder-config --select limits.max_domains_per_batch'
        ],
        outputDescription: 'Autobidder marketplace configuration: `enabled`, `limits`, `fees`, `deploy_floor`, `signature_validity_seconds`, `wallet_messages`.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'automation', 'bidder', 'config']
    }),
    sdkCommand({
        name: 'automation.bidder-status',
        layer: 'api',
        summary: 'Get the caller Autobidder contract, fee card and funding.',
        description: [
            'The caller\'s Autobidder: contract card, the price THIS wallet pays per domain, and the portfolio funding',
            'requirement as of the engine\'s last sweep.',
            '',
            'Always 200. A wallet with no contract gets `bidder: null` and `funding: null`, never a 404, so "have I',
            'deployed yet?" is answerable without a try/except. This is also the poll target every bidder prepare names',
            'in `completion.poll`.',
            '',
            '`fee.fee_per_domain` is the EFFECTIVE price after club-NFT discounts, which is what the add and replace',
            'prepares will charge per newly tracked domain; `fee.full_fee_per_domain` is the list price it was discounted',
            'from and `fee.club_nft_count` the holdings that did it, so the quote explains itself. There is no "exempt"',
            'boolean to read: free is just `fee.fee_per_domain.amount === "0"`. A wallet holding none pays the list',
            'price; every count strictly between zero and `fee.free_club_nft_count` prices somewhere in between.',
            '',
            '`bidder.claim_nft_value` is the exact attach value for a self-built ClaimNft on this contract and is what',
            '`build-autobid-claim-nft-tx` reads. `funding: null` is a real state -- the engine sweeps active bidders only',
            '-- and must not be flattened to zeros; read `funding.computed_at` before concluding a shortfall cleared.'
        ].join('\n'),
        auth: true,
        acceptsInput: 'none',
        params: [],
        examples: [
            'webdom automation.bidder-status --pretty',
            'webdom automation.bidder-status --select bidder.claim_nft_value.amount'
        ],
        outputDescription: 'Autobidder status: `enabled`, `bidder`, `fee`, `funding`.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'automation', 'bidder', 'status']
    }),
    sdkCommand({
        name: 'automation.bidder-domains',
        layer: 'api',
        summary: 'List Autobidder tracked domains with actionability.',
        description: [
            'The Autobidder\'s tracked set, one page at a time, each entry carrying the engine\'s own actionability',
            'numbers: `next_bid`, `required_balance`, `inactive_reason` and `blocked_reason`.',
            '',
            '`status` filters the PAGE, not the feed: activity is evaluated at request time against live auction end',
            'times, the page is sliced first and classified second, and `page_info` comes from the unfiltered slice.',
            'So `items` may be shorter than `limit` -- or empty -- while `pageInfo.hasMore` is true. An empty page is NOT',
            'the end of the feed; keep following `cursor` until `hasMore` is false. Only `--status all` yields a set that',
            'is complete under paging.',
            '',
            '`counts.tracked` is',
            'the contract\'s own domain counter and the number to reconcile a client-side mirror against.',
            '',
            '`current_bid` is the contract\'s high-water mark of OUR OWN attempted bids and can sit above the auction\'s',
            `standing bid (\`live_auction.last_bid_value\`); a bounced or rejected bid still raises it.`,
            '',
            `inactive_reason values: ${AUTOMATION_INACTIVE_REASONS.join(', ')}.`,
            `blocked_reason values, most actionable first: ${AUTOMATION_BLOCKED_REASONS.join(', ')}.`,
            '`auction_not_biddable` is permanent for that auction -- stop tracking the entry rather than raising the cap.'
        ].join('\n'),
        auth: true,
        params: [
            { name: 'status', type: 'string', enum: AUTOMATION_DOMAIN_STATUSES, description: 'Activity filter applied to the page after slicing. Defaults to `all`.' },
            cloneParam(CURSOR_PARAM, { description: 'Keyset cursor over `(created_at, id)` returned by the previous page.' }),
            cloneParam(LIMIT_PARAM)
        ],
        examples: [
            'webdom automation.bidder-domains --limit 50 --pretty',
            'webdom automation.bidder-domains --status active --limit 50',
            'webdom automation.bidder-domains --select counts.tracked'
        ],
        outputDescription: 'Paginated tracked domains with `counts`.',
        outputSchema: AUTOMATION_DOMAINS_OUTPUT_SCHEMA,
        sdkPath: ['api', 'automation', 'bidder', 'domains']
    }),
    sdkCommand({
        name: 'automation.bidder-actions',
        layer: 'api',
        summary: 'List the Autobidder action ledger.',
        description: [
            'Newest-first ledger of everything the engine signed on this contract\'s behalf: bids, `claim` NFT claims',
            'and `withdraw` fund withdrawals.',
            '',
            '`rejected` is a non-bouncing error reply from the auction: the bid never registered and the funds came back,',
            'but it still raised the contract\'s per-entry high-water mark. `bounced` is the ordinary bounce. Either one',
            'explains a cap being consumed without wins.',
            '',
            '`id` is a STRING and so is every other identifier here -- these are 63-bit values that a JSON parser backed',
            'by doubles silently corrupts. Use `id` to identify a row: `seqno` is not unique, because a seqno slot is',
            'reusable after an expiry. `--id` is an exact fetch that ignores every other filter and the cursor; an',
            'unknown id is 404. `--domain` accepts a name or an address; an unresolvable name is 404, not an empty page.',
        ].join('\n'),
        auth: true,
        params: [
            { name: 'id', type: 'string', description: 'Exact action id from `items[].id`. Ignores every other filter and returns a one-item page.' },
            { name: 'kind', type: 'string', enum: AUTOMATION_ACTION_KINDS, description: 'Action kind filter.' },
            { name: 'status', type: 'string', enum: AUTOMATION_ACTION_STATUSES, description: 'Action status filter. `sent` and `accepted` are in flight; `confirmed` landed.' },
            { name: 'domain', type: 'string', description: 'Restrict to one domain, as a zone-qualified name or as the item contract address.' },
            cloneParam(CURSOR_PARAM, { description: 'Keyset cursor over `(created_at, id)` returned by the previous page.' }),
            cloneParam(LIMIT_PARAM)
        ],
        examples: [
            'webdom automation.bidder-actions --limit 20 --pretty',
            'webdom automation.bidder-actions --kind bid --status bounced --limit 20',
            'webdom automation.bidder-actions --domain example.ton --limit 20'
        ],
        outputDescription: 'Paginated Autobidder action ledger.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'automation', 'bidder', 'actions']
    }),
    sdkCommand({
        name: 'automation.buyer-config',
        layer: 'api',
        summary: 'Get Autobuyer limits and TON DNS Club NFT eligibility.',
        description: [
            'Static Autobuyer limits plus the `eligibility` block that explains why the other buyer reads may be empty',
            'and what would change that. Call it before building a desired set: `limits.leaf_cap`,',
            '`limits.max_desired_generators` (512) and `limits.max_ext_msg_bytes` are what the tree prepare validates',
            'against, and a large set usually hits the byte ceiling before the leaf cap.',
            '',
            'This route answers 200 for a TON DNS Club NFT-ineligible caller on purpose, as do `automation.buyer-status`,',
            '`automation.buyer-subscriptions` and `automation.buyer-purchases`. The routes that DO refuse are listed',
            'verbatim in `eligibility.gated_endpoints`, so the one 403 on the buyer read surface is never a surprise.',
            '`wallet_messages.user_message_value` is what `build-autobuy-withdraw-tx` reads. `WithdrawNft` has no',
            'published value, so `build-autobuy-withdraw-nft-tx` requires an explicit `--value`.'
        ].join('\n'),
        auth: true,
        acceptsInput: 'none',
        params: [],
        examples: [
            'webdom automation.buyer-config --pretty',
            'webdom automation.buyer-config --select eligibility'
        ],
        outputDescription:
            'Autobuyer configuration: `enabled`, `eligibility`, `limits`, `signature_validity_seconds`, `wallet_messages`. '
            + '`wallet_messages.user_message_value` is the attach value for the unsigned `WithdrawInternalMessage`, so '
            + '`build-autobuy-withdraw-tx` reads it and needs no `--value`; `WithdrawNft` has no published value and '
            + '`build-autobuy-withdraw-nft-tx` still requires one.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'automation', 'buyer', 'config']
    }),
    sdkCommand({
        name: 'automation.buyer-status',
        layer: 'api',
        summary: 'Get the caller Autobuyer contract, health and pending trees.',
        description: [
            'The caller\'s Autobuyer: contract card, a derived `health`, the single call that moves the caller forward,',
            'the eligibility block, and every outstanding pending tree. Always 200 -- `buyer: null` for a wallet',
            'with no contract, eligible or not. This is the poll target all three buyer prepares name.',
            '',
            '`health` is `ok`, `provisioning` or `desynced`. `desynced` is the state that matters: the on-chain root',
            'reconciles to no tree the backend knows, purchases are suspended until the user re-signs, and nothing else',
            'in the response says so as plainly.',
            '',
            '`pending` is a LIST, not a row -- adoption retains other recent entries -- so after a tree update the honest',
            'predicate is `confirmed_root in {p.root for p in pending}`, weaker than the strict equality the tree prepare',
            'returns. `pending[].created_at` is not a recency ordering, which is why the list is ordered by `root`.',
            '',
            '`buyer.proxy_verifiers` maps sale-code hash to ProxyVerifier address and is what',
            '`build-autobuy-withdraw-nft-tx` checks a resolved NFT owner against.'
        ].join('\n'),
        auth: true,
        acceptsInput: 'none',
        params: [],
        examples: [
            'webdom automation.buyer-status --pretty',
            'webdom automation.buyer-status --select health',
            'webdom automation.buyer-status --select buyer.proxy_verifiers'
        ],
        outputDescription: 'Autobuyer status: `enabled`, `health`, `next_action`, `eligibility`, `buyer`, `pending`.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'automation', 'buyer', 'status']
    }),
    sdkCommand({
        name: 'automation.buyer-subscriptions',
        layer: 'api',
        summary: 'Get the confirmed on-chain Autobuyer desired set.',
        description: [
            'The CONFIRMED desired set -- the regexes and plain domains the on-chain Merkle tree actually commits to.',
            'Never pending edits: a set prepared but not yet adopted appears under `pending` on',
            '`automation.buyer-status`, not here.',
            '',
            'Unpaginated: a desired set is capped at 512 generators.',
            '',
            '`regexes[].expansion_status` is the field worth branching on -- a confirmed subscription backed by a',
            '`failed` pattern is a real and otherwise invisible state, and `failure_reason` travels with it.',
            '`leaf_count` is null until the pattern has been expanded at least once. `domains[].domain_name` is nullable',
            'nullable: subscribing to a not-yet-minted name is ordinary.'
        ].join('\n'),
        auth: true,
        acceptsInput: 'none',
        params: [],
        examples: [
            'webdom automation.buyer-subscriptions --pretty',
            'webdom automation.buyer-subscriptions --select regexes --jsonl'
        ],
        outputDescription: 'Confirmed desired set: `confirmed_root`, `regexes`, `domains`.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'automation', 'buyer', 'subscriptions']
    }),
    sdkCommand({
        name: 'automation.buyer-purchases',
        layer: 'api',
        summary: 'List the Autobuyer purchase ledger.',
        description: [
            'Newest-first ledger of purchases this Autobuyer signed. `status` defaults to `settled` server-side; pass',
            '`--status all` to see in-flight (`sent`), `failed` and `superseded` rows too -- exactly the rows needed to',
            'reconcile what the buyer fired against what landed.',
            '',
            '`--query-id` alone is NOT filtered by status. The `settled` default applies to the feed, not to an',
            'exact-identifier lookup, so a `query_id` supplied without an explicit `--status` searches every state.',
            '',
            '`price`, `commission` and `sale_address` are an audit snapshot recorded at send time and never re-derived:',
            'they stay correct for a row whose sale has since been cancelled or re-priced, and they do not track what the',
            'domain is worth now. Both `id` and `query_id` are strings -- `query_id` is a 63-bit random value that any',
            'parser backed by doubles corrupts -- and `query_id` is unique per buyer, not globally. `tx_hash` is null for',
            'anything not settled.'
        ].join('\n'),
        auth: true,
        params: [
            { name: 'status', type: 'string', enum: AUTOMATION_PURCHASE_STATUSES, description: 'Purchase state filter. Defaults to `settled`, except alongside `query_id`.' },
            { name: 'query_id', type: 'string', description: 'Exact on-chain query id as returned in `items[].query_id`. A decimal digit string, unique within this contract only.' },
            cloneParam(CURSOR_PARAM, { description: 'Keyset cursor over `(created_at, id)` returned by the previous page.' }),
            cloneParam(LIMIT_PARAM)
        ],
        examples: [
            'webdom automation.buyer-purchases --limit 20 --pretty',
            'webdom automation.buyer-purchases --status all --limit 50',
            'webdom automation.buyer-purchases --query-id 9223372036854775807'
        ],
        outputDescription: 'Paginated Autobuyer purchase ledger.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'automation', 'buyer', 'purchases']
    }),
    sdkCommand({
        name: 'automation.buyer-match-preview',
        layer: 'api',
        summary: 'Preview what a pattern would auto-buy.',
        description: [
            'Scans the whole namespace and reports how many labels a pattern would match, with a sample. Use it to size a',
            'subscription BEFORE paying for a tree build.',
            '',
            'The preview matches on the REGEX ALONE, exactly as a subscription does -- there is no length field',
            'anywhere in a stored subscription. Write any length constraint into the pattern itself',
            '(`^[a-z]{4,8}$`); that binds the subscription too.',
            '',
            '`match_count` is null once the count passes the caller\'s leaf cap, and that null is the whole over-cap',
            'signal. `engine` is auto-detected from the pattern when omitted, exactly as the subscription path',
            'detects it.',
            '',
            'Gated by TON DNS Club NFT ownership: an ineligible caller gets 403 PRECONDITION_FAILED. It costs ten times a normal read.'
        ].join('\n'),
        auth: true,
        params: [
            { name: 'pattern', type: 'string', required: true, description: 'Regex to preview, matched against the label without its zone suffix.' },
            { name: 'zone', type: 'string', enum: DOMAIN_ZONES, description: 'Namespace to scan. Defaults to `ton`.' },
            { name: 'engine', type: 'string', enum: AUTOMATION_REGEX_ENGINES, description: 'Regex engine. Omit to let the server detect the dialect from the pattern.' },
            { name: 'sample_limit', type: 'number', description: 'How many matched labels to return in `sample_labels`. 0 to 50, defaults to 50.' }
        ],
        examples: [
            'webdom automation.buyer-match-preview --pattern \'^[a-z]{4}$\' --pretty',
            'webdom automation.buyer-match-preview --pattern \'^gold\' --zone ton --sample-limit 10'
        ],
        outputDescription: 'Pattern match preview: `pattern`, `engine`, `zone`, `match_count` (null when over the leaf cap), `sample_labels`.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'automation', 'buyer', 'matchPreview']
    }),
    sdkCommand({
        name: 'history.transactions',
        layer: 'api',
        summary: 'List global transaction history.',
        description: 'Fetch paginated marketplace transaction history.',
        params: [
            { name: 'types', type: 'string', array: true, enum: DOMAIN_ACTION_TYPES, description: 'Transaction action filters.' },
            cloneParam(DOMAIN_NAME_PARAM),
            cloneParam(DOMAIN_ZONE_PARAM),
            { name: 'deal_address', type: 'string', description: 'Filter by deal address.' },
            { name: 'user_address', type: 'string', description: 'Filter by user address.' },
            { name: 'only_webdom', type: 'boolean', description: 'Restrict to Webdom marketplace actions.' },
            { name: 'price_ton_min', type: 'string', description: 'Minimum TON price filter.' },
            { name: 'price_ton_max', type: 'string', description: 'Maximum TON price filter.' },
            { name: 'after_time', type: 'string', description: 'ISO timestamp lower bound.' },
            { name: 'before_time', type: 'string', description: 'ISO timestamp upper bound.' },
            { name: 'sort', type: 'string', enum: TRANSACTION_SORTS, description: 'Sort order.' },
            cloneParam(CURSOR_PARAM),
            cloneParam(LIMIT_PARAM)
        ],
        examples: ['webdom history.transactions --limit 20'],
        outputDescription: 'Paginated global transaction history.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'history', 'listTransactions']
    }),
    sdkCommand({
        name: 'history.auction-bids',
        layer: 'api',
        summary: 'List auction bid history.',
        description: 'Fetch paginated bid history across auctions.',
        params: [
            { name: 'after_time', type: 'string', description: 'ISO timestamp lower bound.' },
            { name: 'before_time', type: 'string', description: 'ISO timestamp upper bound.' },
            cloneParam(CURSOR_PARAM),
            cloneParam(LIMIT_PARAM)
        ],
        examples: ['webdom history.auction-bids --limit 20'],
        outputDescription: 'Paginated auction bid history.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'history', 'listAuctionBids']
    }),
    sdkCommand({
        name: 'history.sales',
        layer: 'api',
        summary: 'List sales history.',
        description: 'Fetch paginated marketplace sales history.',
        params: [
            { name: 'after_time', type: 'string', description: 'ISO timestamp lower bound.' },
            { name: 'before_time', type: 'string', description: 'ISO timestamp upper bound.' },
            cloneParam(DOMAIN_ZONE_PARAM),
            cloneParam(CURSOR_PARAM),
            cloneParam(LIMIT_PARAM)
        ],
        examples: ['webdom history.sales --domain-zone ton --limit 20'],
        outputDescription: 'Paginated sales history.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'history', 'listSales']
    }),
    sdkCommand({
        name: 'auth.get-ton-proof-payload',
        layer: 'api',
        summary: 'Get TON Proof payload.',
        description: [
            'Fetch the current auth challenge payload for TON Proof signing.',
            '',
            'THE SCOPE SET IS FIXED HERE and can never be widened later: there is no scope-elevation endpoint, so a',
            'token minted from a `read`-only challenge can never call the seven `/automation/**/prepare` routes. Pass',
            '`--scopes read,automation` to mint one that can. `requested_scopes` on the response echoes the RESOLVED',
            'list, so a scope this deployment does not grant is visible before the wallet signs rather than as a 403 on',
            'the first prepare.',
            '',
            'Omit --scopes to send no `scopes` parameter at all, which is exactly the `read`-only challenge every',
            'earlier release fetched.'
        ].join('\n'),
        params: [cloneParam(AGENT_API_SCOPES_PARAM)],
        examples: [
            'webdom auth.get-ton-proof-payload',
            'webdom auth.get-ton-proof-payload --scopes read,automation',
            'webdom auth.get-ton-proof-payload --scopes read --scopes automation'
        ],
        outputDescription: 'TON Proof challenge payload, including the resolved `requested_scopes`.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['auth', 'getTonProofPayload']
    }),
    sdkCommand({
        name: 'auth.authenticate',
        layer: 'api',
        summary: 'Authenticate with wallet credentials.',
        description: [
            'Build and sign TON Proof using mnemonic/private key from flags, JSON input, or ENV, then persist the',
            'bearer token.',
            '',
            'Pass `--scopes read,automation` to mint a token the seven `/automation/**/prepare` routes will accept. The',
            'scope set is decided by the challenge this command fetches and can never be widened afterwards, so a',
            'wallet that needs automation must re-run this command rather than upgrade the token it already holds.'
        ].join('\n'),
        params: [
            cloneParam(AGENT_API_SCOPES_PARAM),
            { name: 'mnemonic', type: 'string', description: 'Wallet mnemonic phrase.' },
            { name: 'private_key', type: 'string', aliases: ['privateKey'], description: 'Wallet private key or seed as hex/base64.' },
            { name: 'public_key', type: 'string', aliases: ['publicKey'], description: 'Optional wallet public key as hex/base64.' },
            { name: 'wallet_address', type: 'string', aliases: ['walletAddress'], description: 'Wallet address for explicit address-based signing.' },
            { name: 'wallet_version', type: 'string', aliases: ['walletVersion'], description: 'Wallet version or `auto`.' },
            { name: 'wallet_id', type: 'number', aliases: ['walletId'], description: 'Optional wallet/subwallet id.' },
            { name: 'network_global_id', type: 'number', aliases: ['networkGlobalId'], description: 'Optional global network id.' },
            { name: 'workchain', type: 'number', description: 'Workchain to use for wallet resolution.' },
            { name: 'timestamp', type: 'number', description: 'Override proof timestamp.' },
            { name: 'expires_in_seconds', type: 'number', description: 'Requested auth token lifetime.' }
        ],
        examples: [
            'WEBDOM_WALLET_MNEMONIC="word1 word2 ..." webdom auth.authenticate',
            'WEBDOM_WALLET_MNEMONIC="word1 word2 ..." webdom auth.authenticate --scopes read,automation',
            'webdom auth.authenticate --private-key deadbeef --wallet-address UQ...'
        ],
        outputDescription: 'Persisted bearer token envelope.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['auth', 'authenticate'],
        mapInput(input) {
            return {
                scopes: input.scopes,
                mnemonic: input.mnemonic,
                privateKey: input.private_key ?? input.privateKey,
                publicKey: input.public_key ?? input.publicKey,
                walletAddress: input.wallet_address ?? input.walletAddress,
                walletVersion: input.wallet_version ?? input.walletVersion,
                walletId: input.wallet_id ?? input.walletId,
                networkGlobalId: input.network_global_id ?? input.networkGlobalId,
                workchain: input.workchain,
                timestamp: input.timestamp,
                expires_in_seconds: input.expires_in_seconds
            };
        }
    }),
    sdkCommand({
        name: 'auth.exchange-ton-proof-for-token',
        layer: 'api',
        summary: 'Exchange TON Proof for a token.',
        description: 'Exchange an externally produced TON Proof payload for a bearer token.',
        params: [
            { name: 'challenge_id', type: 'string', required: true, description: 'Challenge id returned by auth.get-ton-proof-payload.' },
            { name: 'wallet_address', type: 'string', required: true, description: 'Wallet address used for signing.' },
            { name: 'wallet_public_key', type: 'string', required: true, description: 'Wallet public key used for signing.' },
            { name: 'proof', type: 'json', required: true, description: 'TON Proof object.' }
        ],
        examples: ['webdom auth.exchange-ton-proof-for-token --json \'{"challenge_id":"...","wallet_address":"...","wallet_public_key":"...","proof":{...}}\'' ],
        outputDescription: 'Persisted bearer token envelope.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['auth', 'exchangeTonProofForToken']
    }),
    sdkCommand({
        name: 'auth.revoke-current-token',
        layer: 'api',
        summary: 'Revoke the current token.',
        description: 'Revoke the currently persisted bearer token.',
        auth: true,
        acceptsInput: 'none',
        params: [],
        examples: ['webdom auth.revoke-current-token'],
        outputDescription: 'Token revocation result.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['auth', 'revokeCurrentToken']
    }),
    sdkCommand({
        name: 'auth.token.get',
        layer: 'api',
        summary: 'Read the persisted token.',
        description: 'Read the current bearer token from the configured token storage.',
        acceptsInput: 'none',
        params: [],
        examples: ['webdom auth.token.get'],
        outputDescription: 'Persisted bearer token or null.',
        outputSchema: {
            oneOf: [
                { type: 'string' },
                { type: 'null' }
            ]
        },
        sdkPath: ['auth', 'getToken']
    }),
    sdkCommand({
        name: 'auth.token.set',
        layer: 'api',
        summary: 'Persist a bearer token.',
        description: 'Write a bearer token into the configured token storage.',
        acceptsInput: 'scalar',
        params: [{ name: 'value', type: 'string', aliases: ['token'], required: true, description: 'Bearer token value.' }],
        examples: [
            'webdom auth.token.set --value demo-token',
            'echo \'"demo-token"\' | webdom auth.token.set --input -'
        ],
        outputDescription: 'Null on success.',
        outputSchema: {
            type: 'null'
        },
        sdkPath: ['auth', 'setToken'],
        mapInput(input) {
            return input.value ?? input.token;
        }
    }),
    sdkCommand({
        name: 'auth.token.clear',
        layer: 'api',
        summary: 'Clear the persisted token.',
        description: 'Remove the current bearer token from token storage.',
        acceptsInput: 'none',
        params: [],
        examples: ['webdom auth.token.clear'],
        outputDescription: 'Null on success.',
        outputSchema: {
            type: 'null'
        },
        sdkPath: ['auth', 'clearToken']
    })
];

export const INTROSPECTION_COMMANDS: CliCommandDefinition[] = [
    {
        name: 'commands',
        layer: 'introspection',
        summary: 'List supported commands.',
        description: 'Return machine-readable command metadata for discovery and agent planning.',
        aliases: [],
        acceptsInput: 'none',
        params: [
            { name: 'layer', type: 'string', enum: COMMAND_LAYERS, description: 'Optional layer filter.' },
            { name: 'search', type: 'string', description: 'Optional substring filter over names and summaries.' }
        ],
        examples: [
            'webdom commands',
            'webdom commands --layer workflow'
        ],
        outputDescription: 'Command catalog entries.',
        outputSchema: {
            type: 'array',
            items: {
                type: 'object'
            }
        },
        handler(_sdk, input, context) {
            const params = (input ?? {}) as { layer?: string; search?: string };
            const query = params.search?.toLowerCase();

            return context.registry
                .filter((command) => (params.layer ? command.layer === params.layer : true))
                .filter((command) => {
                    if (!query) {
                        return true;
                    }

                    return (
                        command.name.toLowerCase().includes(query) ||
                        command.summary.toLowerCase().includes(query) ||
                        command.aliases.some((alias) => alias.toLowerCase().includes(query))
                    );
                })
                .map((command) => ({
                    name: command.name,
                    layer: command.layer,
                    summary: command.summary,
                    aliases: command.aliases,
                    auth_required: command.auth ?? false,
                    accepts_input: command.acceptsInput ?? 'object'
                }));
        }
    },
    {
        name: 'schema',
        layer: 'introspection',
        summary: 'Return machine-readable schema for one command.',
        description: 'Return command metadata, JSON-shaped input schema, output schema, and examples.',
        aliases: [],
        acceptsInput: 'none',
        params: [
            { name: 'command', type: 'string', required: true, positionalIndex: 0, description: 'Command name or alias.' }
        ],
        examples: ['webdom schema find-domain', 'webdom schema domains.get'],
        outputDescription: 'Command schema object.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        handler(_sdk, input, context) {
            const params = input as { command: string };
            const command = findCliCommand(context.registry, params.command);
            if (!command) {
                throw new Error(`Unknown command: ${params.command}`);
            }

            return buildCommandSchema(command);
        }
    },
    {
        name: 'help',
        layer: 'introspection',
        summary: 'Render human help for one command.',
        description: 'Render detailed human-readable help for one command.',
        aliases: [],
        acceptsInput: 'none',
        textOutput: true,
        params: [
            { name: 'command', type: 'string', required: true, positionalIndex: 0, description: 'Command name or alias.' }
        ],
        examples: ['webdom help find-domain', 'webdom help domains.get'],
        outputDescription: 'Human-readable help text.',
        outputSchema: {
            type: 'string'
        },
        handler(_sdk, input, context) {
            const params = input as { command: string };
            const command = findCliCommand(context.registry, params.command);
            if (!command) {
                throw new Error(`Unknown command: ${params.command}`);
            }

            return renderCommandHelp(command);
        }
    }
];
