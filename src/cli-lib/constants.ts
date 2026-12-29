import type { CliGlobalOptionDefinition, CliParamDefinition } from './types';

export const DOMAIN_ZONES = ['ton', 't.me'] as const;
export const DOMAIN_STATES = [
    'for_primary_auction',
    'for_sale',
    'for_secondary_auction',
    'not_for_sale',
    'collection',
    'expired',
    'for_auction_with_bids'
] as const;
export const CHARACTER_FILTERS = [
    'exclude_hyphens',
    'exclude_digits',
    'idn_domains',
    'exclude_punycode',
    'digits_only',
    'letters_only',
    'with_hyphens',
    'hyphen_separated'
] as const;
export const DNS_RECORD_TYPES = [
    'wallet',
    'ton_storage',
    'ton_site',
    'picture',
    'image',
    'description',
    'links',
    'no_records',
    'broken_records'
] as const;
export const CLUBS = ['club_10k', 'club_100k', 'club_1m', 'club_10m', 'club_100m'] as const;
export const MARKETPLACES = ['webdom', 'getgems', 'fragment', 'marketapp'] as const;
export const DEAL_TYPES = ['fix_price_sale', 'auction', 'domains_swap'] as const;
export const DEAL_STATES = ['uninitialized', 'active', 'completed', 'cancelled'] as const;
export const CURRENCIES = ['TON', 'USDT', 'WEB3'] as const;
export const DOMAIN_ACTION_TYPES = [
    'primary_purchase',
    'mint_purchase',
    'expired_purchase',
    'secondary_purchase',
    'put_on_sale',
    'cancel_sale',
    'put_on_auction',
    'dns_auction_bid',
    'cancel_auction',
    'transfer',
    'renew',
    'change_records',
    'change_sale_price'
] as const;
export const LIST_DOMAIN_SORTS = [
    'relevance.desc',
    'name.asc',
    'name.desc',
    'name_length.asc',
    'name_length.desc',
    'last_renewal_time.desc',
    'last_renewal_time.asc',
    'registration_time.desc',
    'registration_time.asc',
    'current_price_ton.desc',
    'current_price_ton.asc',
    'last_price_ton.desc',
    'last_price_ton.asc',
    'last_sale_time.desc',
    'last_sale_time.asc',
    'last_price_difference_ton.desc',
    'last_price_difference_ton.asc',
    'sale_created_at.asc',
    'sale_created_at.desc',
    'deal_ending_time.asc',
    'watchlists_count.desc'
] as const;
export const LIST_DEAL_SORTS = [
    'created_at.desc',
    'created_at.asc',
    'expiration.desc',
    'expiration.asc',
    'price_ton.desc',
    'price_ton.asc',
    'execution_price.desc',
    'execution_price.asc'
] as const;
export const SALE_SEGMENTS = ['primary', 'secondary'] as const;
export const USER_RATINGS = [
    'domains_count',
    'sales_count',
    'sales_volume',
    'primary_purchases_count',
    'primary_purchases_volume',
    'secondary_purchases_count',
    'secondary_purchases_volume',
    'total_purchases_volume'
] as const;
export const TRANSACTION_SORTS = ['time.desc', 'time.asc', 'price_ton.desc', 'price_ton.asc', 'domain.asc', 'domain.desc'] as const;
export const COMMAND_LAYERS = ['introspection', 'workflow', 'api'] as const;

/**
 * Automation enums, copied verbatim from `openapi/agent-api-openapi.yaml`.
 *
 * `validateEnum` rejects anything not in these lists before a request leaves the process,
 * so a value that drifts from the OpenAPI turns a server-side `400` into a client-side
 * "must be one of", which is the wrong error in the wrong place. Re-check them against the
 * document rather than against memory whenever the automation surface changes.
 */

/** `components.parameters.AutomationDomainStatusFilter`. Filters the PAGE, not the feed. */
export const AUTOMATION_DOMAIN_STATUSES = ['active', 'inactive', 'all'] as const;
/** `components.parameters.ActionKindFilter`. The ledger is not only bids. */
export const AUTOMATION_ACTION_KINDS = ['bid', 'claim', 'withdraw'] as const;
/** `components.parameters.ActionStatusFilter`. */
export const AUTOMATION_ACTION_STATUSES = ['sent', 'accepted', 'confirmed', 'expired', 'bounced'] as const;
/** `components.parameters.PurchaseStatusFilter`. Defaults to `settled` server-side. */
export const AUTOMATION_PURCHASE_STATUSES = ['sent', 'settled', 'failed', 'superseded', 'all'] as const;
/**
 * `components.schemas.BidderInactiveReason`. A response enum, not a query filter -- there is
 * no way to filter the domains feed by it. Published here so `webdom help` can name the
 * values a caller has to branch on.
 */
export const AUTOMATION_INACTIVE_REASONS = [
    'domain_not_indexed',
    'no_live_auction',
    'auction_address_mismatch'
] as const;
/**
 * `components.schemas.BidderBlockedReason`, in the document's own "most actionable first"
 * order. Also a response enum. `auction_not_biddable` is permanent for that auction and
 * means stop tracking the entry; `cap_reached` means raising the cap would help.
 */
export const AUTOMATION_BLOCKED_REASONS = [
    'auction_not_biddable',
    'cap_reached',
    'we_are_top',
    'insufficient_balance',
    'not_in_window'
] as const;
/** `engine` on `/automation/buyer/match-preview` and on a desired-set regex generator. */
export const AUTOMATION_REGEX_ENGINES = ['re2', 'pcre2'] as const;

/**
 * `scopes` on `GET /auth/ton-proof/payload`. The list a token can carry, fixed when the
 * challenge is issued and never widened afterwards -- `automation` is the one the seven
 * `/automation/**\/prepare` routes need, and `read` is always included.
 */
export const AGENT_API_SCOPES = ['read', 'automation'] as const;

export const AGENT_API_SCOPES_PARAM: CliParamDefinition = {
    name: 'scopes',
    type: 'string',
    array: true,
    commaSeparated: true,
    enum: AGENT_API_SCOPES,
    description: 'Capabilities the minted token will carry. Repeat the flag or pass one comma-separated value. Omit for today\'s `read`-only token; pass `read,automation` for the `/automation/**/prepare` routes.'
};

export const LIMIT_PARAM: CliParamDefinition = {
    name: 'limit',
    type: 'number',
    description: 'Maximum number of items to return.'
};

export const CURSOR_PARAM: CliParamDefinition = {
    name: 'cursor',
    type: 'string',
    description: 'Opaque cursor returned by the previous page.'
};

export const OFFSET_PARAM: CliParamDefinition = {
    name: 'offset',
    type: 'number',
    description: 'Numeric offset for endpoints that use offset pagination.'
};

export const DOMAIN_ZONE_PARAM: CliParamDefinition = {
    name: 'domain_zone',
    type: 'string',
    enum: DOMAIN_ZONES,
    description: 'Domain zone.'
};

export const ADDRESS_PARAM: CliParamDefinition = {
    name: 'address',
    type: 'string',
    description: 'TON address.'
};

export const DOMAIN_NAME_PARAM: CliParamDefinition = {
    name: 'domain_name',
    type: 'string',
    description: 'Domain name.'
};

export const PAGINATED_OUTPUT_SCHEMA = {
    type: 'object',
    properties: {
        items: {
            type: 'array',
            items: {}
        },
        pageInfo: {
            type: 'object'
        },
        meta: {
            type: 'object'
        }
    }
} satisfies Record<string, unknown>;

export const OBJECT_OUTPUT_SCHEMA = {
    type: 'object'
} satisfies Record<string, unknown>;

/**
 * `sdk.api.automation.bidder.domains()` is the only paginated result in the SDK that carries
 * a sibling of `items` -- `counts` -- so it cannot reuse `PAGINATED_OUTPUT_SCHEMA`.
 * `counts.tracked` is the contract's own domain counter, and the number to reconcile a
 * client-side mirror against.
 */
export const AUTOMATION_DOMAINS_OUTPUT_SCHEMA = {
    type: 'object',
    properties: {
        items: {
            type: 'array',
            items: {}
        },
        counts: {
            type: 'object',
            properties: {
                tracked: { type: 'integer' }
            }
        },
        pageInfo: {
            type: 'object'
        },
        meta: {
            type: 'object'
        }
    }
} satisfies Record<string, unknown>;

/** What every locally built `build-*-tx` command prints. */
export const PREPARED_TRANSACTION_OUTPUT_SCHEMA = {
    type: 'object',
    properties: {
        messages: {
            type: 'array',
            description: 'TonConnect-shaped messages: `address`, `amount`, `payload`, optional `stateInit`.',
            items: { type: 'object' }
        },
        queryId: { type: 'number' },
        validUntil: {
            type: 'number',
            description: 'Only present on server-prepared transactions, where it is the co-signature deadline.'
        },
        meta: { type: 'object' }
    }
} satisfies Record<string, unknown>;

/**
 * What the seven `/automation/**\/prepare`-backed commands print: the same broadcastable
 * shape, plus the untouched prepare response under `prepare`.
 *
 * `messages` is forwarded verbatim from `transaction_request` and is never reconstructed.
 * `prepare` carries the fields a broadcast alone would lose -- `binding` (replay
 * protection), `completion` (what to poll and the predicate to poll for) and `expiry` (when to give up).
 */
export const SERVER_PREPARED_TRANSACTION_OUTPUT_SCHEMA = {
    type: 'object',
    properties: {
        ...PREPARED_TRANSACTION_OUTPUT_SCHEMA.properties,
        prepare: {
            type: 'object',
            description: 'The prepare response verbatim, including `binding`, `completion` and `expiry`.'
        }
    }
} satisfies Record<string, unknown>;

export const CLI_GLOBAL_OPTIONS: CliGlobalOptionDefinition[] = [
    { name: 'api-base-url', type: 'string', description: 'Override the Agent API base URL.' },
    { name: 'token', type: 'string', description: 'Use the provided bearer token for this invocation only.' },
    { name: 'token-file', type: 'string', description: 'Read and persist tokens in a shared file across invocations.' },
    { name: 'toncenter-endpoint', type: 'string', description: 'Override the TON client endpoint for tx helpers.' },
    { name: 'config', type: 'string', description: 'Load JSON createWebdomSdk(...) options from a file.' },
    { name: 'json', type: 'string', description: 'Inline JSON payload merged like --input.' },
    { name: 'input', type: 'string', description: 'Load JSON params from stdin (`-`) or a file path.' },
    { name: 'select', type: 'string', description: 'Select a nested field from the command result before printing.' },
    { name: 'jsonl', type: 'boolean', description: 'Print arrays as one JSON object per line.' },
    { name: 'pretty', type: 'boolean', description: 'Pretty-print JSON output instead of compact JSON.' }
];
