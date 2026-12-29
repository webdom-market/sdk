import type { TonClient4 } from '@ton/ton';

import {
    ADDRESS_PARAM,
    AUTOMATION_REGEX_ENGINES,
    CURRENCIES,
    CURSOR_PARAM,
    DEAL_STATES,
    DEAL_TYPES,
    DOMAIN_ZONES,
    LIMIT_PARAM,
    LIST_DEAL_SORTS,
    LIST_DOMAIN_SORTS,
    OBJECT_OUTPUT_SCHEMA,
    OFFSET_PARAM,
    PAGINATED_OUTPUT_SCHEMA,
    PREPARED_TRANSACTION_OUTPUT_SCHEMA,
    SALE_SEGMENTS,
    SERVER_PREPARED_TRANSACTION_OUTPUT_SCHEMA,
    USER_RATINGS
} from '../constants';
import { cloneParam, sdkCommand } from '../command-builder';
import type { CliCommandDefinition, CliParamDefinition } from '../types';
import type { TransactionRequest } from '../../generated/agent-api';
import { parseAddress, toPreparedTransaction } from '../../tx/shared';

type WorkflowInput = Record<string, unknown>;
type WorkflowSdk = {
    api: {
        domains: {
            get(args: { domain_name: string }): Promise<{
                address?: string | null;
                current_sale?: {
                    address?: string | null;
                    deal_type?: 'fix_price_sale' | 'auction' | 'domains_swap' | null;
                } | null;
                status?: {
                    is_for_sale?: boolean;
                    is_on_primary_auction?: boolean;
                    is_on_secondary_auction?: boolean;
                    is_on_swap_contract?: boolean;
                } | null;
            }>;
        };
        deals: {
            get(args: { deal_address: string }): Promise<{
                domain_names?: string[] | null;
                marketplace?: {
                    name?: string | null;
                } | null;
                version_index?: number | null;
            }>;
        };
        offers: {
            get(args: { offer_address: string }): Promise<{
                pricing?: {
                    price?: {
                        amount?: string | null;
                        currency?: string | null;
                    } | null;
                } | null;
            }>;
        };
        marketplace: {
            getConfig(): Promise<{
                promotion_prices?: {
                    move_up_price?: {
                        amount?: string | null;
                    } | null;
                    period_prices?: Record<string, {
                        hot_price?: {
                            amount?: string | null;
                        } | null;
                        colored_price?: {
                            amount?: string | null;
                        } | null;
                    }> | null;
                } | null;
            }>;
        };
    };
    context: {
        getTonClient(): TonClient4;
    };
};

/**
 * The slice of `sdk.api.automation` the automation workflow commands read.
 *
 * Declared structurally, like `WorkflowSdk` above, so the handlers stay testable with a
 * plain object stub and do not drag the generated envelope types into the CLI layer. Every
 * field is optional and nullable here on purpose: `deployed: false` and `bidder: null` are
 * ordinary answers on these routes, never errors.
 */
type MoneyLike = { amount?: string | null } | null;

type PrepareResponse = {
    transaction_request: TransactionRequest;
    autobidder_address?: string;
    autobuyer_address?: string;
};

type PostOptions = { idempotencyKey?: string | false };

type AutomationApi = {
    bidder: {
        config(): Promise<{
            wallet_messages?: {
                user_message_value?: MoneyLike;
                claim_nft_value?: MoneyLike;
            } | null;
        }>;
        status(): Promise<{
            bidder?: {
                address?: string | null;
                claim_nft_value?: MoneyLike;
            } | null;
        }>;
        prepareDeploy(body?: Record<string, unknown>, options?: PostOptions): Promise<PrepareResponse>;
        prepareAddDomains(body: Record<string, unknown>, options?: PostOptions): Promise<PrepareResponse>;
        prepareReplaceDomains(body: Record<string, unknown>, options?: PostOptions): Promise<PrepareResponse>;
        prepareUpdateDomain(
            params: Record<string, unknown>,
            options?: PostOptions
        ): Promise<PrepareResponse>;
    };
    buyer: {
        config(): Promise<{
            wallet_messages?: Record<string, MoneyLike> | null;
        }>;
        status(): Promise<{
            buyer?: {
                address?: string | null;
                proxy_verifiers?: Record<string, string> | null;
            } | null;
        }>;
        prepareTree(body: Record<string, unknown>, options?: PostOptions): Promise<PrepareResponse>;
        prepareDeploy(body: Record<string, unknown>, options?: PostOptions): Promise<PrepareResponse>;
        prepareConfig(body?: Record<string, unknown>, options?: PostOptions): Promise<PrepareResponse>;
    };
};

function automationApi(sdk: unknown): AutomationApi {
    return (sdk as { api: { automation: AutomationApi } }).api.automation;
}

function requireString(input: WorkflowInput, key: string, commandName: string) {
    const value = input[key];
    if (typeof value !== 'string' || value.length === 0) {
        throw new Error(`Missing required parameter "${key}" for command ${commandName}`);
    }
    return value;
}

function requireNumber(input: WorkflowInput, key: string, commandName: string) {
    const value = input[key];
    if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new Error(`Missing required parameter "${key}" for command ${commandName}`);
    }
    return value;
}

function requireFraction(input: WorkflowInput, key: string, commandName: string) {
    const value = requireNumber(input, key, commandName);
    if (value < 0 || value > 1) {
        throw new Error(`${key} must be a fraction between 0 and 1 for command ${commandName} (for example 0.05 for 5%)`);
    }
    return value;
}

function requireBigInt(input: WorkflowInput, key: string, commandName: string) {
    const value = input[key];
    if (typeof value !== 'bigint') {
        throw new Error(`Missing required parameter "${key}" for command ${commandName}`);
    }
    return value;
}

function optionalNumber(input: WorkflowInput, key: string) {
    const value = input[key];
    return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function optionalBigInt(input: WorkflowInput, key: string) {
    const value = input[key];
    return typeof value === 'bigint' ? value : undefined;
}

function optionalBoolean(input: WorkflowInput, key: string) {
    const value = input[key];
    return typeof value === 'boolean' ? value : undefined;
}

function requireCurrency(input: WorkflowInput, key: string, commandName: string) {
    const value = requireString(input, key, commandName);
    if (!CURRENCIES.includes(value as typeof CURRENCIES[number])) {
        throw new Error(`${key} must be one of: ${CURRENCIES.join(', ')}`);
    }
    return value as typeof CURRENCIES[number];
}

async function getDealMarketplaceName(sdk: WorkflowSdk, dealAddress: string) {
    const deal = await sdk.api.deals.get({ deal_address: dealAddress });
    const marketplaceName = deal.marketplace?.name?.trim().toLowerCase();

    if (!marketplaceName) {
        throw new Error(`Unable to determine marketplace for deal ${dealAddress}`);
    }

    return marketplaceName;
}

function isExternalMarketplace(marketplaceName: string) {
    return marketplaceName !== 'webdom';
}

async function inferOfferCurrency(sdk: WorkflowSdk, offerAddress: string) {
    const offer = await sdk.api.offers.get({ offer_address: offerAddress });
    const currency = offer.pricing?.price?.currency;

    if (!currency || !CURRENCIES.includes(currency as typeof CURRENCIES[number])) {
        throw new Error(`Unable to determine offer currency for ${offerAddress}`);
    }

    return currency as typeof CURRENCIES[number];
}

async function getOfferPricing(sdk: WorkflowSdk, offerAddress: string) {
    const offer = await sdk.api.offers.get({ offer_address: offerAddress });
    const price = offer.pricing?.price;

    if (!price || !price.currency || !CURRENCIES.includes(price.currency as typeof CURRENCIES[number]) || typeof price.amount !== 'string' || price.amount.length === 0) {
        throw new Error(`Unable to determine offer pricing for ${offerAddress}`);
    }

    return {
        currency: price.currency as typeof CURRENCIES[number],
        amount: BigInt(price.amount)
    };
}

async function inferGetgemsAuctionVersion(sdk: WorkflowSdk, auctionAddress: string) {
    const tonClient = sdk.context.getTonClient();
    const { last } = await tonClient.getLastBlock();
    const address = parseAddress(auctionAddress);

    try {
        const result = await tonClient.runMethod(last.seqno, address, 'get_auction_data_v4', []);
        if (result.exitCode !== 0) {
            throw new Error(`get_auction_data_v4 exited with code ${result.exitCode}`);
        }
        return true;
    } catch (v4Error) {
        try {
            const result = await tonClient.runMethod(last.seqno, address, 'get_auction_data', []);
            if (result.exitCode !== 0) {
                throw new Error(`get_auction_data exited with code ${result.exitCode}`);
            }
            return false;
        } catch (legacyError) {
            const v4Message = v4Error instanceof Error ? v4Error.message : String(v4Error);
            const legacyMessage = legacyError instanceof Error ? legacyError.message : String(legacyError);
            throw new Error(`Unable to determine getgems auction version for ${auctionAddress}: ${v4Message}; ${legacyMessage}`);
        }
    }
}

function optionalString(input: WorkflowInput, key: string) {
    const value = input[key];
    return typeof value === 'string' && value.length > 0 ? value : undefined;
}

function requireStringArray(input: WorkflowInput, key: string, commandName: string) {
    const value = input[key];
    const list = Array.isArray(value) ? value : value === undefined ? [] : [value];
    const items = list.filter((item): item is string => typeof item === 'string' && item.length > 0);

    if (items.length === 0) {
        throw new Error(`Missing required parameter "${key}" for command ${commandName}`);
    }

    return items;
}

function readMoneyAmount(money: MoneyLike | undefined, source: string) {
    const amount = money?.amount;

    if (typeof amount !== 'string' || !/^\d+$/.test(amount)) {
        throw new Error(`Unable to read an attach value from ${source}`);
    }

    return BigInt(amount);
}

/**
 * `--idempotency-key <key>` reuses an exact key so a retry of the same intent replays the
 * stored response instead of minting a second co-signed payload; the literal `false` mirrors
 * `{idempotencyKey: false}` and omits the header. Omitting the flag keeps the transport
 * default, which is a fresh UUID per call.
 *
 * The valueless `--idempotency-key` is rejected one layer up, in `coerceString`
 * (`runtime/input.ts`), because a bare flag is a boolean and `String(true)` would reserve
 * the key `"true"` against this wallet for 24 h. What is left for the throw below is an
 * empty or all-whitespace key -- `--idempotency-key "   "`, or a `--json` body that carries
 * one -- which the transport would reject anyway, but with the command name attached here.
 */
function resolvePostOptions(input: WorkflowInput, commandName: string): PostOptions | undefined {
    const value = input.idempotency_key;

    if (value === undefined) {
        return undefined;
    }
    if (value === 'false') {
        return { idempotencyKey: false };
    }
    if (typeof value === 'string' && value.trim().length > 0) {
        return { idempotencyKey: value };
    }

    throw new Error(
        `idempotency_key must be a non-empty string, or the literal \`false\` to omit the Idempotency-Key header, for command ${commandName}`
    );
}

/**
 * Wrap a prepare response so it broadcasts exactly like a locally built transaction.
 *
 * `messages` comes straight out of `transaction_request` and is never reconstructed,
 * re-encoded or corrected -- the payload carries a backend signature over a cell the server
 * assembled. `prepare` keeps the whole response beside it, because `binding` (the only
 * replay protection when `binding.nonce` is null), `completion` and `expiry` are lost if a
 * caller keeps only the messages.
 */
function toServerPreparedTransaction(kind: string, prepare: PrepareResponse, contractAddress?: string) {
    return {
        ...toPreparedTransaction(kind, prepare.transaction_request, { contractAddress }),
        prepare
    };
}

/**
 * One authenticated GET that answers both "where do I send this?" and, for `ClaimNft`,
 * "how much do I attach?".
 *
 * `--autobidder-address` skips it for an offline caller, which is why the address is
 * returned alongside the raw status rather than instead of it.
 */
async function resolveAutobidderStatus(sdk: unknown, commandName: string) {
    const status = await automationApi(sdk).bidder.status();
    const address = status.bidder?.address;

    if (typeof address !== 'string' || address.length === 0) {
        throw new Error(
            `No Autobidder is deployed for this wallet, so ${commandName} has no destination; `
            + 'deploy one with build-autobid-deploy-tx, or pass --autobidder-address to build the message offline'
        );
    }

    return { address, status };
}

/** `wallet_messages.user_message_value` -- a flat marketplace constant, public route. */
async function resolveBidderUserMessageValue(sdk: unknown) {
    const config = await automationApi(sdk).bidder.config();
    return readMoneyAmount(
        config.wallet_messages?.user_message_value,
        'wallet_messages.user_message_value on GET /automation/bidder/config'
    );
}

async function resolveAutobuyerStatus(sdk: unknown, commandName: string) {
    const status = await automationApi(sdk).buyer.status();
    const address = status.buyer?.address;

    if (typeof address !== 'string' || address.length === 0) {
        throw new Error(
            `No Autobuyer is deployed for this wallet, so ${commandName} has nothing to act on; `
            + 'pass the relevant override to build the message offline'
        );
    }

    return { address, status };
}

/**
 * `WithdrawNft` never targets the Autobuyer, so this command wants `proxy_verifiers` rather
 * than the contract address: the builder resolves the NFT's current on-chain owner and
 * refuses unless that owner is one of these.
 */
async function resolveBuyerProxyVerifiers(sdk: unknown, commandName: string) {
    const status = await automationApi(sdk).buyer.status();
    const proxyVerifiers = status.buyer?.proxy_verifiers;

    if (!proxyVerifiers || Object.keys(proxyVerifiers).length === 0) {
        throw new Error(
            `GET /automation/buyer publishes no proxy_verifiers for this wallet, so ${commandName} has nowhere to `
            + 'rescue the NFT from; pass --proxy-verifiers if you carry the set some other way'
        );
    }

    return proxyVerifiers;
}

/**
 * `wallet_messages.<field>` on the authenticated buyer config route.
 *
 * The block now exists and publishes exactly one value, `user_message_value`, sized for the
 * unsigned `WithdrawInternalMessage`. It is deliberately the only one: the two co-signed
 * buyer writes carry their own value as `transaction_request.messages[0].amount`, and
 * `WithdrawNft` has no published value at all (see `build-autobuy-withdraw-nft-tx`). The
 * field is still probed rather than assumed so a deployment that has not shipped the block
 * says exactly what is missing instead of guessing a number.
 */
async function resolveBuyerWalletMessageValue(sdk: unknown, field: string, commandName: string, sizing: string) {
    const config = await automationApi(sdk).buyer.config();
    const amount = config.wallet_messages?.[field]?.amount;

    if (typeof amount !== 'string' || !/^\d+$/.test(amount)) {
        throw new Error(
            `GET /automation/buyer/config does not publish wallet_messages.${field}, so ${commandName} cannot `
            + `resolve its attach value; pass --value in nanotons. ${sizing}`
        );
    }

    return BigInt(amount);
}

/**
 * `WithdrawNft` is the one automation op whose attach value nothing publishes, and this is
 * not an oversight the caller can wait out: no constant for it exists anywhere in the
 * backend, and `GET /automation/buyer/config` documents the omission rather than leaving a
 * gap. the proxy's withdraw handler forwards with `CARRY_ALL_REMAINING_MESSAGE_VALUE`, so THIS
 * message's value -- not the ProxyVerifier's balance -- funds a whole TEP-62 transfer plus
 * `forwardAmount`. `user_message_value` sizes the buyer's own withdraw handler compute and
 * must not be reused here.
 *
 * So the flag is genuinely required, permanently, and the failure says that rather than
 * implying a missing token, a stale config or a caller mistake.
 */
function requireWithdrawNftValue(input: WorkflowInput, commandName: string) {
    const value = optionalBigInt(input, 'value');

    if (value === undefined) {
        throw new Error(
            `${commandName} requires --value in nanotons: WithdrawNft has no published attach value and never will. `
            + 'GET /automation/buyer/config publishes only wallet_messages.user_message_value, which sizes the '
            + 'Autobuyer withdraw handler and does NOT size this op -- the handler forwards with '
            + 'CARRY_ALL_REMAINING_MESSAGE_VALUE, so this message must fund a whole TEP-62 transfer plus '
            + '--forward-amount out of its own value.'
        );
    }

    return value;
}

/**
 * `POST /automation/bidder/domains/add/prepare` takes `{"domains": [...]}` and refuses entry
 * fields at the top level of the body, so the single-entry flags here are a CLI convenience
 * that is always wrapped into the list form before it reaches the wire.
 */
function buildBidderDomainEntries(input: WorkflowInput, commandName: string) {
    const list = input.domains;
    const shorthandKeys = ['domain', 'domain_address', 'auction_address', 'max_bid_amount', 'current_bid', 'min_bid_increment_bp', 'bid_timing_seconds'];
    const usesShorthand = shorthandKeys.some((key) => input[key] !== undefined);

    if (list !== undefined) {
        if (usesShorthand) {
            throw new Error(`${commandName} accepts either --domains (a JSON array of entries) or the single-entry flags, not both`);
        }
        if (!Array.isArray(list) || list.length === 0) {
            throw new Error(`--domains must be a non-empty JSON array of entry objects for command ${commandName}`);
        }
        return list as Record<string, unknown>[];
    }

    if (!usesShorthand) {
        throw new Error(
            `${commandName} needs either --domains '[{"domain":"example.ton","max_bid_amount":"1000000000"}]' `
            + 'or the single-entry flags --domain/--domain-address plus --max-bid-amount'
        );
    }

    const domain = optionalString(input, 'domain');
    const domainAddress = optionalString(input, 'domain_address');

    if (domain === undefined && domainAddress === undefined) {
        throw new Error(`${commandName} needs --domain or --domain-address to identify the entry`);
    }

    const entry: Record<string, unknown> = {
        domain,
        domain_address: domainAddress,
        auction_address: optionalString(input, 'auction_address'),
        max_bid_amount: requireBigInt(input, 'max_bid_amount', commandName),
        current_bid: optionalBigInt(input, 'current_bid'),
        min_bid_increment_bp: optionalNumber(input, 'min_bid_increment_bp'),
        bid_timing_seconds: optionalNumber(input, 'bid_timing_seconds')
    };

    return [Object.fromEntries(Object.entries(entry).filter(([, value]) => value !== undefined))];
}

/**
 * Entries for `domains/replace`. Differs from `buildBidderDomainEntries` in exactly one
 * way, and it is the dangerous one: `--domains '[]'` is LEGAL here and clears the whole
 * tracked set, so an empty array must survive to the wire instead of being rejected as
 * "no entries". Omitting the flag entirely is still an error -- the API treats a missing
 * `domains` key as a 400 rather than as "no change", and the two are one keystroke apart.
 */
function buildBidderReplaceEntries(input: WorkflowInput, commandName: string) {
    const list = input.domains;

    if (list !== undefined) {
        if (!Array.isArray(list)) {
            throw new Error(`--domains must be a JSON array of entry objects for command ${commandName}`);
        }
        return list as Record<string, unknown>[];
    }

    const shorthandKeys = ['domain', 'domain_address', 'auction_address', 'max_bid_amount', 'current_bid', 'min_bid_increment_bp', 'bid_timing_seconds'];
    if (!shorthandKeys.some((key) => input[key] !== undefined)) {
        throw new Error(
            `${commandName} replaces the COMPLETE tracked set, so it needs --domains explicitly. `
            + `Pass --domains '[]' to clear the contract, or the single-entry flags to replace it with one entry.`
        );
    }

    return buildBidderDomainEntries(input, commandName);
}

/**
 * The desired set a tree update commits to. A COMPLETE replacement, never a delta: whatever
 * is absent here stops being subscribed once the update is adopted.
 */
function buildBuyerDesiredSet(input: WorkflowInput, commandName: string) {
    const regexes = input.regexes === undefined ? [] : input.regexes;
    const domains = input.domains === undefined ? [] : input.domains;

    if (!Array.isArray(regexes) || !Array.isArray(domains)) {
        throw new Error(`--regexes and --domains must be JSON arrays for command ${commandName}`);
    }

    const desiredRegexes = [...regexes] as Record<string, unknown>[];
    const desiredDomains = [...domains] as Record<string, unknown>[];
    const pattern = optionalString(input, 'pattern');
    const domain = optionalString(input, 'domain');
    const maxPrice = optionalBigInt(input, 'max_price');

    if (pattern !== undefined || domain !== undefined) {
        if (maxPrice === undefined) {
            throw new Error(`--max-price is required alongside --pattern or --domain for command ${commandName}`);
        }
        if (pattern !== undefined) {
            const entry: Record<string, unknown> = {
                pattern,
                max_price: maxPrice,
                engine: optionalString(input, 'engine'),
                zone: optionalString(input, 'zone')
            };
            desiredRegexes.push(Object.fromEntries(Object.entries(entry).filter(([, value]) => value !== undefined)));
        }
        if (domain !== undefined) {
            desiredDomains.push({ name: domain, max_price: maxPrice });
        }
    }

    if (desiredRegexes.length === 0 && desiredDomains.length === 0) {
        throw new Error(
            `${commandName} needs at least one generator: --pattern with --max-price, --domain with --max-price, `
            + 'or --regexes / --domains as JSON arrays'
        );
    }

    const body: Record<string, unknown> = {};
    if (desiredRegexes.length > 0) {
        body.regexes = desiredRegexes;
    }
    if (desiredDomains.length > 0) {
        body.domains = desiredDomains;
    }

    return body;
}

const AUTOBIDDER_ADDRESS_PARAM: CliParamDefinition = {
    name: 'autobidder_address',
    type: 'string',
    description: 'Escape hatch: skip the authenticated read and target this Autobidder directly. Only for an offline caller who accepts the risk of a stale address.'
};

const AUTOBUYER_ADDRESS_PARAM: CliParamDefinition = {
    name: 'autobuyer_address',
    type: 'string',
    description: 'Escape hatch: skip the authenticated read and target this Autobuyer directly. Only for an offline caller who accepts the risk of a stale address.'
};

const QUERY_ID_PARAM: CliParamDefinition = {
    name: 'query_id',
    type: 'number',
    description: 'Optional query id.'
};

const IDEMPOTENCY_KEY_PARAM: CliParamDefinition = {
    name: 'idempotency_key',
    type: 'string',
    description: 'Reuse an exact Idempotency-Key so a retry of the same intent replays the stored response. Pass `false` to omit the header. Omit the flag for a fresh key per call.'
};

export const WORKFLOW_COMMANDS: CliCommandDefinition[] = [
    sdkCommand({
        name: 'find-domain',
        layer: 'workflow',
        summary: 'Search domains with common filters.',
        description: 'Wrapper around catalog.list-domains.',
        aliases: ['find-domains'],
        params: [
            { name: 'query', type: 'string', aliases: ['search'], description: 'Free-text search query.' },
            { name: 'regex', type: 'string', description: 'Case-insensitive regex matched against the full domain name.' },
            { name: 'zone', type: 'string', aliases: ['domain_zone'], enum: DOMAIN_ZONES, description: 'Domain zone.' },
            cloneParam(LIMIT_PARAM),
            cloneParam(CURSOR_PARAM),
            { name: 'sort', type: 'string', enum: LIST_DOMAIN_SORTS, description: 'Sort order.' },
            { name: 'owner_address', type: 'string', description: 'Filter by owner address.' },
            { name: 'linked_wallet_address', type: 'string', description: 'Filter by linked wallet address.' }
        ],
        examples: [
            'webdom find-domain --query gold --zone ton --limit 5',
            'webdom find-domain --regex \'^gold.*\\\\.ton$\' --limit 5',
            'webdom find-domain --owner-address UQ... --limit 20'
        ],
        outputDescription: 'Paginated domain search results.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'catalog', 'listDomains'],
        mapInput(input) {
            return {
                search: input.query ?? input.search,
                regex: input.regex,
                domain_zone: input.zone ?? input.domain_zone,
                limit: input.limit,
                cursor: input.cursor,
                sort: input.sort,
                owner_address: input.owner_address,
                linked_wallet_address: input.linked_wallet_address
            };
        }
    }),
    sdkCommand({
        name: 'find-available-labels',
        layer: 'workflow',
        summary: 'Search available .ton labels.',
        description: 'Workflow wrapper around the mint availability search endpoint.',
        aliases: ['find-available-domain-labels', 'find-mint-labels'],
        params: [
            { name: 'regex', type: 'string', required: true, description: 'Regex pattern for the label only, without the `.ton` suffix.' },
            cloneParam(LIMIT_PARAM),
            cloneParam(CURSOR_PARAM),
            { name: 'sort_order', type: 'string', enum: ['asc', 'desc'], description: 'Lexicographic sort direction.' },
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
            'webdom find-available-labels --regex \'^[a-z]{4}$\' --limit 10',
            'webdom find-available-labels --regex \'^ton\' --has-letter true --first-char t'
        ],
        outputDescription: 'Paginated available label search results.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'catalog', 'listAvailableDomainLabels'],
        mapInput(input) {
            return {
                regex: input.regex,
                limit: input.limit,
                cursor: input.cursor,
                sort_order: input.sort_order,
                min_len: input.min_len,
                max_len: input.max_len,
                has_digit: input.has_digit,
                has_letter: input.has_letter,
                has_hyphen: input.has_hyphen,
                is_idn: input.is_idn,
                is_palindrome: input.is_palindrome,
                first_char: input.first_char
            };
        }
    }),
    sdkCommand({
        name: 'find-deal',
        layer: 'workflow',
        summary: 'Search deals with common filters.',
        description: 'Agent-first wrapper around catalog.list-deals.',
        aliases: ['find-deals'],
        params: [
            { name: 'domain', type: 'string', aliases: ['domain_name'], description: 'Filter by domain name.' },
            { name: 'zone', type: 'string', aliases: ['domain_zone'], enum: DOMAIN_ZONES, description: 'Domain zone.' },
            { name: 'type', type: 'string', aliases: ['types'], enum: DEAL_TYPES, array: true, description: 'Deal types.' },
            { name: 'state', type: 'string', aliases: ['states'], enum: DEAL_STATES, array: true, description: 'Deal states.' },
            cloneParam(LIMIT_PARAM),
            cloneParam(CURSOR_PARAM),
            { name: 'sort', type: 'string', enum: LIST_DEAL_SORTS, description: 'Sort order.' }
        ],
        examples: ['webdom find-deal --type auction --state active --limit 10'],
        outputDescription: 'Paginated deal search results.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'catalog', 'listDeals'],
        mapInput(input) {
            return {
                domain_name: input.domain ?? input.domain_name,
                domain_zone: input.zone ?? input.domain_zone,
                types: input.type ?? input.types,
                states: input.state ?? input.states,
                limit: input.limit,
                cursor: input.cursor,
                sort: input.sort
            };
        }
    }),
    sdkCommand({
        name: 'get-domain',
        layer: 'workflow',
        summary: 'Get one domain.',
        description: 'Fetch full details for one domain.',
        params: [{ name: 'domain', type: 'string', aliases: ['domain_name'], required: true, description: 'Domain name.' }],
        examples: ['webdom get-domain --domain example.ton'],
        outputDescription: 'Single domain details.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'domains', 'get'],
        mapInput(input) {
            return {
                domain_name: input.domain ?? input.domain_name
            };
        }
    }),
    sdkCommand({
        name: 'resolve-domain',
        layer: 'workflow',
        summary: 'Resolve a domain name.',
        description: 'Resolve a domain name into wallet data.',
        params: [{ name: 'domain', type: 'string', aliases: ['domain_name'], required: true, description: 'Domain name.' }],
        examples: ['webdom resolve-domain --domain example.ton'],
        outputDescription: 'Resolved domain record.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'domains', 'resolve'],
        mapInput(input) {
            return {
                domain_name: input.domain ?? input.domain_name
            };
        }
    }),
    sdkCommand({
        name: 'reverse-resolve-domain',
        layer: 'workflow',
        summary: 'Resolve an address back to a domain.',
        description: 'Reverse resolve an address into the matching domain.',
        aliases: ['back-resolve-domain'],
        params: [cloneParam(ADDRESS_PARAM, { required: true })],
        examples: ['webdom reverse-resolve-domain --address UQ...'],
        outputDescription: 'Reverse lookup result.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'domains', 'backResolve']
    }),
    sdkCommand({
        name: 'list-domain-transactions',
        layer: 'workflow',
        summary: 'List one domain transaction history.',
        description: 'Fetch domain history with a compact workflow-oriented command.',
        params: [
            { name: 'domain', type: 'string', aliases: ['domain_name'], required: true, description: 'Domain name.' },
            cloneParam(LIMIT_PARAM),
            cloneParam(CURSOR_PARAM, { aliases: ['after_lt'], description: 'Cursor or logical-time boundary.' })
        ],
        examples: ['webdom list-domain-transactions --domain example.ton --limit 20'],
        outputDescription: 'Paginated domain transaction history.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'domains', 'listTransactions'],
        mapInput(input) {
            return {
                domain_name: input.domain ?? input.domain_name,
                limit: input.limit,
                after_lt: input.cursor ?? input.after_lt
            };
        }
    }),
    sdkCommand({
        name: 'get-deal',
        layer: 'workflow',
        summary: 'Get one deal.',
        description: 'Fetch one deal by address.',
        params: [{ name: 'deal', type: 'string', aliases: ['deal_address'], required: true, description: 'Deal address.' }],
        examples: ['webdom get-deal --deal EQ...'],
        outputDescription: 'Single deal details.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'deals', 'get'],
        mapInput(input) {
            return {
                deal_address: input.deal ?? input.deal_address
            };
        }
    }),
    sdkCommand({
        name: 'list-deal-bids',
        layer: 'workflow',
        summary: 'List bids for one deal.',
        description: 'Fetch paginated bids for a deal.',
        params: [
            { name: 'deal', type: 'string', aliases: ['deal_address'], required: true, description: 'Deal address.' },
            cloneParam(LIMIT_PARAM),
            cloneParam(CURSOR_PARAM)
        ],
        examples: ['webdom list-deal-bids --deal EQ... --limit 20'],
        outputDescription: 'Paginated deal bids.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'deals', 'listBids'],
        mapInput(input) {
            return {
                deal_address: input.deal ?? input.deal_address,
                limit: input.limit,
                cursor: input.cursor
            };
        }
    }),
    sdkCommand({
        name: 'get-offer',
        layer: 'workflow',
        summary: 'Get one offer.',
        description: 'Fetch one offer by address.',
        params: [{ name: 'offer', type: 'string', aliases: ['offer_address'], required: true, description: 'Offer address.' }],
        examples: ['webdom get-offer --offer EQ...'],
        outputDescription: 'Single offer details.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'offers', 'get'],
        mapInput(input) {
            return {
                offer_address: input.offer ?? input.offer_address
            };
        }
    }),
    sdkCommand({
        name: 'get-best-offer',
        layer: 'workflow',
        summary: 'Get the best offer for a domain.',
        description: 'Fetch the best current offer for a domain.',
        params: [{ name: 'domain', type: 'string', aliases: ['domain_name'], required: true, description: 'Domain name.' }],
        examples: ['webdom get-best-offer --domain example.ton'],
        outputDescription: 'Best offer summary.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'offers', 'getBest'],
        mapInput(input) {
            return {
                domain_name: input.domain ?? input.domain_name
            };
        }
    }),
    sdkCommand({
        name: 'list-my-offers',
        layer: 'workflow',
        summary: 'List authenticated offers.',
        description: 'Fetch incoming and outgoing offers for the current token.',
        auth: true,
        acceptsInput: 'none',
        params: [],
        examples: ['webdom list-my-offers'],
        outputDescription: 'Authenticated user offers.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'offers', 'listMine']
    }),
    sdkCommand({
        name: 'find-user',
        layer: 'workflow',
        summary: 'Search users.',
        description: 'Workflow wrapper around users.search.',
        aliases: ['find-users'],
        params: [
            { name: 'query', type: 'string', aliases: ['search'], required: true, description: 'Search query.' },
            cloneParam(LIMIT_PARAM),
            cloneParam(CURSOR_PARAM)
        ],
        examples: ['webdom find-user --query webdom --limit 10'],
        outputDescription: 'Paginated user search results.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'users', 'search'],
        mapInput(input) {
            return {
                search: input.query ?? input.search,
                limit: input.limit,
                cursor: input.cursor
            };
        }
    }),
    sdkCommand({
        name: 'get-user',
        layer: 'workflow',
        summary: 'Get one user.',
        description: 'Fetch one user profile by address.',
        params: [cloneParam(ADDRESS_PARAM, { required: true })],
        examples: ['webdom get-user --address UQ...'],
        outputDescription: 'Single user profile.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'users', 'get']
    }),
    sdkCommand({
        name: 'list-user-activity',
        layer: 'workflow',
        summary: 'List activity for one user.',
        description: 'Fetch paginated marketplace activity for a user.',
        params: [
            cloneParam(ADDRESS_PARAM, { required: true }),
            cloneParam(LIMIT_PARAM),
            cloneParam(CURSOR_PARAM)
        ],
        examples: ['webdom list-user-activity --address UQ... --limit 20'],
        outputDescription: 'Paginated user activity.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'users', 'listActivity']
    }),
    sdkCommand({
        name: 'get-market-overview',
        layer: 'workflow',
        summary: 'Get market overview.',
        description: 'Fetch high-level market metrics for a zone.',
        params: [{ name: 'zone', type: 'string', aliases: ['domain_zone'], enum: DOMAIN_ZONES, required: true, description: 'Domain zone.' }],
        examples: ['webdom get-market-overview --zone ton'],
        outputDescription: 'Market overview metrics.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'analytics', 'getMarketOverview'],
        mapInput(input) {
            return {
                domain_zone: input.zone ?? input.domain_zone
            };
        }
    }),
    sdkCommand({
        name: 'get-market-charts',
        layer: 'workflow',
        summary: 'Get market charts.',
        description: 'Fetch time-series chart data for a zone.',
        params: [{ name: 'zone', type: 'string', aliases: ['domain_zone'], enum: DOMAIN_ZONES, required: true, description: 'Domain zone.' }],
        examples: ['webdom get-market-charts --zone ton'],
        outputDescription: 'Market chart series.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'analytics', 'getMarketCharts'],
        mapInput(input) {
            return {
                domain_zone: input.zone ?? input.domain_zone
            };
        }
    }),
    sdkCommand({
        name: 'list-top-sales',
        layer: 'workflow',
        summary: 'List top sales.',
        description: 'Fetch top sales with a workflow-oriented interface.',
        params: [
            { name: 'zone', type: 'string', aliases: ['domain_zone'], enum: DOMAIN_ZONES, required: true, description: 'Domain zone.' },
            { name: 'segment', type: 'string', aliases: ['sale_segment'], enum: SALE_SEGMENTS, required: true, description: 'Primary or secondary sale segment.' },
            { name: 'currency', type: 'string', enum: CURRENCIES, description: 'Optional currency filter.' },
            cloneParam(LIMIT_PARAM),
            cloneParam(OFFSET_PARAM)
        ],
        examples: ['webdom list-top-sales --zone ton --segment secondary --limit 10'],
        outputDescription: 'Top sales list.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'analytics', 'listTopSales'],
        mapInput(input) {
            return {
                domain_zone: input.zone ?? input.domain_zone,
                sale_segment: input.segment ?? input.sale_segment,
                currency: input.currency,
                limit: input.limit,
                offset: input.offset
            };
        }
    }),
    sdkCommand({
        name: 'list-user-rankings',
        layer: 'workflow',
        summary: 'List user rankings.',
        description: 'Fetch user leaderboard rankings.',
        params: [
            { name: 'rating', type: 'string', enum: USER_RATINGS, required: true, description: 'Leaderboard metric.' },
            { name: 'zone', type: 'string', aliases: ['domain_zone'], enum: DOMAIN_ZONES, description: 'Optional domain zone.' },
            cloneParam(LIMIT_PARAM)
        ],
        examples: ['webdom list-user-rankings --rating total_purchases_volume --limit 10'],
        outputDescription: 'User leaderboard rankings.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['api', 'analytics', 'listUserRankings'],
        mapInput(input) {
            return {
                rating: input.rating,
                domain_zone: input.zone ?? input.domain_zone,
                limit: input.limit
            };
        }
    }),
    sdkCommand({
        name: 'list-transactions-history',
        layer: 'workflow',
        summary: 'List global transaction history.',
        description: 'Workflow wrapper around history.transactions.',
        params: [
            cloneParam(LIMIT_PARAM),
            cloneParam(CURSOR_PARAM),
            { name: 'zone', type: 'string', aliases: ['domain_zone'], enum: DOMAIN_ZONES, description: 'Optional domain zone.' },
            { name: 'domain', type: 'string', aliases: ['domain_name'], description: 'Optional domain name filter.' }
        ],
        examples: ['webdom list-transactions-history --limit 20'],
        outputDescription: 'Paginated transaction history.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'history', 'listTransactions'],
        mapInput(input) {
            return {
                limit: input.limit,
                cursor: input.cursor,
                domain_zone: input.zone ?? input.domain_zone,
                domain_name: input.domain ?? input.domain_name
            };
        }
    }),
    sdkCommand({
        name: 'list-auction-bids-history',
        layer: 'workflow',
        summary: 'List auction bid history.',
        description: 'Workflow wrapper around history.auction-bids.',
        params: [cloneParam(LIMIT_PARAM), cloneParam(CURSOR_PARAM)],
        examples: ['webdom list-auction-bids-history --limit 20'],
        outputDescription: 'Paginated auction bid history.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'history', 'listAuctionBids'],
        mapInput(input) {
            return {
                limit: input.limit,
                cursor: input.cursor
            };
        }
    }),
    sdkCommand({
        name: 'list-sales-history',
        layer: 'workflow',
        summary: 'List sales history.',
        description: 'Workflow wrapper around history.sales.',
        params: [
            cloneParam(LIMIT_PARAM),
            cloneParam(CURSOR_PARAM),
            { name: 'zone', type: 'string', aliases: ['domain_zone'], enum: DOMAIN_ZONES, description: 'Optional domain zone.' }
        ],
        examples: ['webdom list-sales-history --zone ton --limit 20'],
        outputDescription: 'Paginated sales history.',
        outputSchema: PAGINATED_OUTPUT_SCHEMA,
        sdkPath: ['api', 'history', 'listSales'],
        mapInput(input) {
            return {
                limit: input.limit,
                cursor: input.cursor,
                domain_zone: input.zone ?? input.domain_zone
            };
        }
    }),
    sdkCommand({
        name: 'get-wallet-balances',
        layer: 'workflow',
        summary: 'Get TON, USDT, and WEB3 balances.',
        description: 'Read TON balance and the owner jetton balances for USDT and WEB3.',
        aliases: ['wallet-balances', 'get-balances'],
        params: [cloneParam(ADDRESS_PARAM, { required: true })],
        examples: ['webdom get-wallet-balances --address UQ...'],
        outputDescription: 'Wallet balances grouped by asset.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['balances', 'getAll']
    }),
    sdkCommand({
        name: 'get-ton-balance',
        layer: 'workflow',
        summary: 'Get TON balance.',
        description: 'Read the TON balance for one wallet address.',
        params: [cloneParam(ADDRESS_PARAM, { required: true })],
        examples: ['webdom get-ton-balance --address UQ...'],
        outputDescription: 'TON balance.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['balances', 'getTon']
    }),
    sdkCommand({
        name: 'get-usdt-balance',
        layer: 'workflow',
        summary: 'Get USDT jetton balance.',
        description: 'Resolve the owner USDT jetton wallet and read its balance.',
        params: [cloneParam(ADDRESS_PARAM, { required: true })],
        examples: ['webdom get-usdt-balance --address UQ...'],
        outputDescription: 'USDT balance.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['balances', 'getUsdt']
    }),
    sdkCommand({
        name: 'get-web3-balance',
        layer: 'workflow',
        summary: 'Get WEB3 jetton balance.',
        description: 'Resolve the owner WEB3 jetton wallet and read its balance.',
        params: [cloneParam(ADDRESS_PARAM, { required: true })],
        examples: ['webdom get-web3-balance --address UQ...'],
        outputDescription: 'WEB3 balance.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['balances', 'getWeb3']
    }),
    sdkCommand({
        name: 'build-purchase-tx',
        layer: 'workflow',
        summary: 'Build a TON simple-sale purchase transaction.',
        description: 'Prepare a TonConnect-ready message for purchasing a TON-priced simple sale.',
        params: [
            { name: 'sale_address', type: 'string', required: true, description: 'Sale contract address.' },
            { name: 'price', type: 'bigint', description: 'Optional explicit TON price in nanotons.' }
        ],
        examples: ['webdom build-purchase-tx --sale-address EQ...'],
        outputDescription: 'Prepared TonConnect transaction.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['tx', 'sales', 'purchaseTonSimple'],
        mapInput(input) {
            return {
                saleAddress: input.sale_address,
                price: input.price
            };
        }
    }),
    sdkCommand({
        name: 'build-auction-bid-tx',
        layer: 'workflow',
        summary: 'Build a TON simple-auction bid transaction.',
        description: 'Prepare a TonConnect-ready message for bidding on a TON simple auction.',
        params: [
            { name: 'auction_address', type: 'string', required: true, description: 'Auction contract address.' },
            { name: 'bid_value', type: 'bigint', required: true, description: 'Bid value in nanotons.' }
        ],
        examples: ['webdom build-auction-bid-tx --auction-address EQ... --bid-value 1000000000'],
        outputDescription: 'Prepared TonConnect transaction.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['tx', 'auctions', 'placeTonSimpleBid'],
        mapInput(input) {
            return {
                auctionAddress: input.auction_address,
                bidValue: input.bid_value
            };
        }
    }),
    sdkCommand({
        name: 'build-primary-auction-bid-tx',
        layer: 'workflow',
        summary: 'Build a primary DNS auction bid transaction.',
        description: 'Prepare a TonConnect-ready message for a primary DNS auction bid.',
        params: [
            { name: 'domain_address', type: 'string', required: true, description: 'Domain contract address.' },
            { name: 'bid_value', type: 'bigint', required: true, description: 'Bid value in nanotons.' }
        ],
        examples: ['webdom build-primary-auction-bid-tx --domain-address EQ... --bid-value 1000000000'],
        outputDescription: 'Prepared TonConnect transaction.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['tx', 'domains', 'placePrimaryAuctionBid'],
        mapInput(input) {
            return {
                domainAddress: input.domain_address,
                bidValue: input.bid_value
            };
        }
    }),
    sdkCommand({
        name: 'build-link-wallet-tx',
        layer: 'workflow',
        summary: 'Build a link-wallet transaction.',
        description: 'Prepare a TonConnect-ready message that links or clears a domain wallet record.',
        params: [
            { name: 'domain_address', type: 'string', required: true, description: 'Domain contract address.' },
            { name: 'wallet_address', type: 'string', description: 'Wallet address to link. Omit to clear the wallet record.' },
            { name: 'query_id', type: 'number', description: 'Optional query id.' }
        ],
        examples: ['webdom build-link-wallet-tx --domain-address EQ... --wallet-address UQ...'],
        outputDescription: 'Prepared TonConnect transaction.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['tx', 'domains', 'linkWallet'],
        mapInput(input) {
            return {
                domainAddress: input.domain_address,
                walletAddress: input.wallet_address,
                queryId: input.query_id
            };
        }
    }),
    {
        name: 'build-renew-domain-tx',
        layer: 'workflow',
        summary: 'Build a domain renewal transaction.',
        description: 'Prepare a TonConnect-ready renewal transaction and automatically choose the direct, sale, or auction renewal path.',
        aliases: ['build-renew-tx'],
        acceptsInput: 'object',
        params: [
            { name: 'domain_name', type: 'string', required: true, description: 'Domain name.' },
            { name: 'query_id', type: 'number', description: 'Optional query id.' }
        ],
        examples: [
            'webdom build-renew-domain-tx --domain-name example.ton',
            'webdom build-renew-domain-tx --domain-name listed.ton --query-id 7'
        ],
        outputDescription: 'Prepared TonConnect transaction.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-renew-domain-tx';
            const domainName = requireString(input, 'domain_name', commandName);
            const queryId = optionalNumber(input, 'query_id');
            const domain = await (sdk as WorkflowSdk).api.domains.get({ domain_name: domainName });

            if (typeof domain.address !== 'string' || domain.address.length === 0) {
                throw new Error(`Unable to determine domain address for ${domainName}`);
            }

            const currentSale = domain.current_sale;
            const isOnDeal = Boolean(currentSale?.address && currentSale.deal_type);

            if (!isOnDeal) {
                return await sdk.tx.domains.renew({
                    domainAddress: domain.address,
                    queryId
                });
            }

            if (domain.status?.is_on_primary_auction) {
                throw new Error(`Unable to renew ${domainName} while it is on a primary auction`);
            }

            if (!currentSale) {
                throw new Error(`Unable to determine active deal details for ${domainName}`);
            }

            if (currentSale.deal_type === 'domains_swap' || domain.status?.is_on_swap_contract) {
                throw new Error(`Unable to renew ${domainName} while it is on a domain swap contract`);
            }

            const dealAddress = currentSale.address;
            if (typeof dealAddress !== 'string' || dealAddress.length === 0) {
                throw new Error(`Unable to determine active deal address for ${domainName}`);
            }

            const deal = await (sdk as WorkflowSdk).api.deals.get({ deal_address: dealAddress });
            const marketplaceName = deal.marketplace?.name?.trim().toLowerCase();
            if (!marketplaceName) {
                throw new Error(`Unable to determine marketplace for deal ${dealAddress}`);
            }
            if (marketplaceName !== 'webdom') {
                throw new Error(`Unable to renew ${domainName} while it is listed on ${marketplaceName}`);
            }

            const domainsNumber = deal.domain_names?.length ?? 1;
            const versionIndex = deal.version_index ?? 0;

            if (currentSale.deal_type === 'fix_price_sale') {
                return await sdk.tx.sales.renewDomains({
                    saleAddress: dealAddress,
                    domainsNumber,
                    queryId,
                    isOldContract: versionIndex < 5
                });
            }

            if (currentSale.deal_type === 'auction') {
                return await sdk.tx.auctions.renewDomains({
                    auctionAddress: dealAddress,
                    domainsNumber,
                    queryId,
                    isOldContract: versionIndex < 5
                });
            }

            throw new Error(`Unable to determine renewal path for ${domainName}`);
        }
    },
    sdkCommand({
        name: 'build-accept-offer-tx',
        layer: 'workflow',
        summary: 'Build a purchase-offer acceptance transaction.',
        description: 'Prepare a TonConnect-ready message for accepting a purchase offer.',
        params: [
            { name: 'domain_address', type: 'string', required: true, description: 'Domain contract address.' },
            { name: 'offer_address', type: 'string', required: true, description: 'Offer contract address.' },
            { name: 'user_address', type: 'string', required: true, description: 'Seller wallet address.' },
            { name: 'query_id', type: 'number', description: 'Optional query id.' }
        ],
        examples: ['webdom build-accept-offer-tx --domain-address EQ... --offer-address EQ... --user-address UQ...'],
        outputDescription: 'Prepared TonConnect transaction.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['tx', 'offers', 'acceptPurchase'],
        mapInput(input) {
            return {
                domainAddress: input.domain_address,
                offerAddress: input.offer_address,
                userAddress: input.user_address,
                queryId: input.query_id
            };
        }
    }),
    {
        name: 'build-sale-tx',
        layer: 'workflow',
        summary: 'Build a fixed-price sale deployment transaction.',
        description: 'Prepare a TonConnect-ready message for listing one domain for sale in TON, USDT, or WEB3.',
        aliases: ['build-listing-tx'],
        acceptsInput: 'object',
        params: [
            { name: 'user_address', type: 'string', required: true, description: 'Seller wallet address.' },
            { name: 'domain_address', type: 'string', required: true, description: 'Domain contract address.' },
            { name: 'domain_name', type: 'string', required: true, description: 'Domain name.' },
            { name: 'currency', type: 'string', required: true, enum: CURRENCIES, description: 'Listing currency.' },
            { name: 'price', type: 'bigint', required: true, description: 'Listing price in minor units for the selected currency.' },
            { name: 'valid_until', type: 'number', required: true, description: 'Unix timestamp when the sale expires.' },
            { name: 'auto_renew_cooldown', type: 'number', description: 'Optional auto-renew cooldown in seconds.' },
            { name: 'auto_renew_iterations', type: 'number', description: 'Optional auto-renew iteration count.' },
            { name: 'query_id', type: 'number', description: 'Optional query id.' }
        ],
        examples: [
            'webdom build-sale-tx --user-address UQ... --domain-address EQ... --domain-name example.ton --currency TON --price 1000000000 --valid-until 1767225600',
            'webdom build-sale-tx --user-address UQ... --domain-address EQ... --domain-name example.ton --currency USDT --price 1000000000 --valid-until 1767225600'
        ],
        outputDescription: 'Prepared TonConnect transaction.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-sale-tx';
            const currency = requireCurrency(input, 'currency', commandName);
            const commonArgs = {
                userAddress: requireString(input, 'user_address', commandName),
                domainAddress: requireString(input, 'domain_address', commandName),
                domainName: requireString(input, 'domain_name', commandName),
                price: requireBigInt(input, 'price', commandName),
                validUntil: requireNumber(input, 'valid_until', commandName),
                autoRenewCooldown: optionalNumber(input, 'auto_renew_cooldown'),
                autoRenewIterations: optionalNumber(input, 'auto_renew_iterations'),
                queryId: optionalNumber(input, 'query_id')
            };

            if (currency === 'TON') {
                return await sdk.tx.sales.deployTonSimple(commonArgs);
            }

            return await sdk.tx.sales.deployJettonSimple({
                ...commonArgs,
                isWeb3: currency === 'WEB3'
            });
        }
    },
    {
        name: 'build-offer-tx',
        layer: 'workflow',
        summary: 'Build a purchase-offer deployment transaction.',
        description: 'Prepare a TonConnect-ready message for placing a purchase offer in TON, USDT, or WEB3.',
        aliases: ['build-purchase-offer-tx'],
        acceptsInput: 'object',
        params: [
            { name: 'domain_name', type: 'string', required: true, description: 'Domain name.' },
            { name: 'seller_address', type: 'string', required: true, description: 'Current owner wallet address.' },
            { name: 'currency', type: 'string', required: true, enum: CURRENCIES, description: 'Offer currency.' },
            { name: 'price', type: 'bigint', required: true, description: 'Offer price in minor units for the selected currency.' },
            { name: 'valid_until', type: 'number', required: true, description: 'Unix timestamp when the offer expires.' },
            { name: 'user_address', type: 'string', description: 'Buyer wallet address. Required for USDT and WEB3 offers.' },
            { name: 'jetton_wallet_address', type: 'string', description: 'Optional buyer jetton wallet address override.' },
            { name: 'commission', type: 'bigint', description: 'Optional completion commission in nanotons/minor units. When omitted, marketplace config is used.' },
            { name: 'notify_seller', type: 'boolean', description: 'Whether to notify the seller.' },
            { name: 'query_id', type: 'number', description: 'Optional query id.' }
        ],
        examples: [
            'webdom build-offer-tx --domain-name example.ton --seller-address UQ... --currency TON --price 1000000000 --valid-until 1767225600',
            'webdom build-offer-tx --domain-name example.ton --seller-address UQ... --currency USDT --price 1000000000 --valid-until 1767225600 --user-address UQ...'
        ],
        outputDescription: 'Prepared TonConnect transaction.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-offer-tx';
            const currency = requireCurrency(input, 'currency', commandName);
            const commonArgs = {
                domainName: requireString(input, 'domain_name', commandName),
                sellerAddress: requireString(input, 'seller_address', commandName),
                price: requireBigInt(input, 'price', commandName),
                validUntil: requireNumber(input, 'valid_until', commandName),
                commission: optionalBigInt(input, 'commission'),
                queryId: optionalNumber(input, 'query_id')
            };

            if (currency === 'TON') {
                return await sdk.tx.offers.deployTonSimple({
                    ...commonArgs,
                    notifySeller: optionalBoolean(input, 'notify_seller')
                });
            }

            const userAddress = requireString(input, 'user_address', commandName);
            return await sdk.tx.offers.deployJettonSimple({
                ...commonArgs,
                userAddress,
                jettonWalletAddress: input.jetton_wallet_address as string | undefined,
                jettonSymbol: currency,
                notifySeller: optionalBoolean(input, 'notify_seller') ?? true
            });
        }
    },
    {
        name: 'build-auction-tx',
        layer: 'workflow',
        summary: 'Build an auction deployment transaction.',
        description: 'Prepare a TonConnect-ready message for listing one domain on auction in TON, USDT, or WEB3.',
        aliases: ['build-start-auction-tx'],
        acceptsInput: 'object',
        params: [
            { name: 'user_address', type: 'string', required: true, description: 'Seller wallet address.' },
            { name: 'domain_address', type: 'string', required: true, description: 'Domain contract address.' },
            { name: 'domain_name', type: 'string', required: true, description: 'Domain name.' },
            { name: 'currency', type: 'string', required: true, enum: CURRENCIES, description: 'Auction currency.' },
            { name: 'start_time', type: 'number', required: true, description: 'Auction start time as a Unix timestamp.' },
            { name: 'end_time', type: 'number', required: true, description: 'Auction end time as a Unix timestamp.' },
            { name: 'min_bid_value', type: 'bigint', required: true, description: 'Minimum bid in minor units for the selected currency.' },
            { name: 'max_bid_value', type: 'bigint', required: true, description: 'Maximum bid in minor units for the selected currency.' },
            { name: 'min_bid_increment', type: 'number', required: true, description: 'Minimum bid increment percentage.' },
            { name: 'time_increment', type: 'number', required: true, description: 'Time extension in seconds for late bids.' },
            { name: 'is_deferred', type: 'boolean', description: 'Whether the auction is deferred.' },
            { name: 'query_id', type: 'number', description: 'Optional query id.' }
        ],
        examples: [
            'webdom build-auction-tx --user-address UQ... --domain-address EQ... --domain-name example.ton --currency TON --start-time 1766620800 --end-time 1767225600 --min-bid-value 1000000000 --max-bid-value 100000000000 --min-bid-increment 5 --time-increment 300',
            'webdom build-auction-tx --user-address UQ... --domain-address EQ... --domain-name example.ton --currency USDT --start-time 1766620800 --end-time 1767225600 --min-bid-value 1000000 --max-bid-value 1000000000 --min-bid-increment 5 --time-increment 300'
        ],
        outputDescription: 'Prepared TonConnect transaction.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-auction-tx';
            const currency = requireCurrency(input, 'currency', commandName);
            const commonArgs = {
                userAddress: requireString(input, 'user_address', commandName),
                domainAddress: requireString(input, 'domain_address', commandName),
                domainName: requireString(input, 'domain_name', commandName),
                startTime: requireNumber(input, 'start_time', commandName),
                endTime: requireNumber(input, 'end_time', commandName),
                minBidValue: requireBigInt(input, 'min_bid_value', commandName),
                maxBidValue: requireBigInt(input, 'max_bid_value', commandName),
                minBidIncrement: requireNumber(input, 'min_bid_increment', commandName),
                timeIncrement: requireNumber(input, 'time_increment', commandName),
                isDeferred: optionalBoolean(input, 'is_deferred'),
                queryId: optionalNumber(input, 'query_id')
            };

            if (currency === 'TON') {
                return await sdk.tx.auctions.deployTonSimple(commonArgs);
            }

            return await sdk.tx.auctions.deployJettonSimple({
                ...commonArgs,
                isWeb3: currency === 'WEB3'
            });
        }
    },
    {
        name: 'build-cancel-deal-tx',
        layer: 'workflow',
        summary: 'Build a deal cancellation transaction.',
        description: 'Prepare a TonConnect-ready message for cancelling a sale, offer, or auction. Marketplace-specific mode is inferred automatically.',
        aliases: [
            'build-cancel-sale-tx',
            'build-sale-cancel-tx',
            'build-cancel-offer-tx',
            'build-offer-cancel-tx',
            'build-cancel-auction-tx',
            'build-stop-auction-tx'
        ],
        acceptsInput: 'object',
        params: [
            { name: 'deal_type', type: 'string', required: true, enum: ['sale', 'offer', 'auction'], description: 'Deal type to cancel.' },
            { name: 'deal_address', type: 'string', required: true, description: 'Sale, offer, or auction contract address.' },
            { name: 'cancellation_comment', type: 'string', description: 'Optional offer cancellation comment.' },
            { name: 'query_id', type: 'number', description: 'Optional query id for offer cancellation.' }
        ],
        examples: [
            'webdom build-cancel-deal-tx --deal-type sale --deal-address EQ...',
            'webdom build-cancel-deal-tx --deal-type offer --deal-address EQ...',
            'webdom build-cancel-deal-tx --deal-type auction --deal-address EQ...'
        ],
        outputDescription: 'Prepared TonConnect transaction.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-cancel-deal-tx';
            const dealType = requireString(input, 'deal_type', commandName);
            const dealAddress = requireString(input, 'deal_address', commandName);

            if (dealType === 'sale') {
                const deal = await (sdk as WorkflowSdk).api.deals.get({ deal_address: dealAddress });
                const domainsNumber = deal.domain_names?.length;
                const marketplaceName = deal.marketplace?.name?.trim().toLowerCase();

                if (!marketplaceName) {
                    throw new Error(`Unable to determine marketplace for deal ${dealAddress}`);
                }

                if (typeof domainsNumber === 'number' && domainsNumber > 1) {
                    return await sdk.tx.sales.cancelTonMultiple({
                        saleAddress: dealAddress,
                        domainsNumber
                    });
                }

                return await sdk.tx.sales.cancel({
                    saleAddress: dealAddress,
                    isGetgems: isExternalMarketplace(marketplaceName)
                });
            }

            if (dealType === 'offer') {
                const currency = await inferOfferCurrency(sdk as WorkflowSdk, dealAddress);
                const commonArgs = {
                    offerAddress: dealAddress,
                    cancellationComment: input.cancellation_comment as string | undefined,
                    queryId: optionalNumber(input, 'query_id')
                };

                if (currency === 'TON') {
                    return await sdk.tx.offers.cancelTonSimple(commonArgs);
                }

                return await sdk.tx.offers.cancelJettonSimple(commonArgs);
            }

            if (dealType === 'auction') {
                const isGetgems = isExternalMarketplace(await getDealMarketplaceName(sdk as WorkflowSdk, dealAddress));
                return await sdk.tx.auctions.stop({
                    auctionAddress: dealAddress,
                    isGetgems,
                    isV4: isGetgems ? await inferGetgemsAuctionVersion(sdk as WorkflowSdk, dealAddress) : false
                });
            }

            throw new Error('deal_type must be one of: sale, offer, auction');
        }
    },
    {
        name: 'build-change-offer-price-tx',
        layer: 'workflow',
        summary: 'Build an offer price change transaction.',
        description: 'Prepare a TonConnect-ready message for changing the price and validity of a purchase offer.',
        aliases: ['build-offer-price-change-tx'],
        acceptsInput: 'object',
        params: [
            { name: 'offer_address', type: 'string', required: true, description: 'Offer contract address.' },
            { name: 'commission_rate', type: 'number', required: true, description: 'Commission rate as a fraction, for example `0.05` for 5%.' },
            { name: 'new_price', type: 'bigint', required: true, description: 'New offer price in minor units.' },
            { name: 'new_valid_until', type: 'number', required: true, description: 'New Unix expiry timestamp.' },
            { name: 'notify_seller', type: 'boolean', description: 'Whether to notify the seller.' },
            { name: 'after_counterproposal', type: 'boolean', description: 'Whether this update happens after a counterproposal.' },
            { name: 'query_id', type: 'number', description: 'Optional query id.' },
            { name: 'user_address', type: 'string', description: 'Buyer wallet address. Required for USDT and WEB3 offers.' },
            { name: 'jetton_wallet_address', type: 'string', description: 'Optional buyer jetton wallet address override.' }
        ],
        examples: [
            'webdom build-change-offer-price-tx --offer-address EQ... --commission-rate 0.05 --new-price 2000000000 --new-valid-until 1767225600',
            'webdom build-change-offer-price-tx --offer-address EQ... --user-address UQ... --commission-rate 0.05 --new-price 2000000 --new-valid-until 1767225600'
        ],
        outputDescription: 'Prepared TonConnect transaction.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-change-offer-price-tx';
            const offerAddress = requireString(input, 'offer_address', commandName);
            const offerPricing = await getOfferPricing(sdk as WorkflowSdk, offerAddress);
            const commonArgs = {
                offerAddress,
                oldPrice: offerPricing.amount,
                commissionRate: requireFraction(input, 'commission_rate', commandName),
                newPrice: requireBigInt(input, 'new_price', commandName),
                newValidUntil: requireNumber(input, 'new_valid_until', commandName),
                notifySeller: optionalBoolean(input, 'notify_seller') ?? true,
                queryId: optionalNumber(input, 'query_id'),
                afterCounterproposal: optionalBoolean(input, 'after_counterproposal')
            };

            if (offerPricing.currency === 'TON') {
                return await sdk.tx.offers.changeTonSimplePrice(commonArgs);
            }

            return await sdk.tx.offers.changeJettonSimplePrice({
                ...commonArgs,
                userAddress: requireString(input, 'user_address', commandName),
                jettonWalletAddress: input.jetton_wallet_address as string | undefined
            });
        }
    },
    {
        name: 'build-promote-sale-tx',
        layer: 'workflow',
        summary: 'Build a sale promotion transaction.',
        description: 'Prepare a TonConnect-ready message for promoting a sale with move-up, hot, or colored placement using WEB3.',
        aliases: ['build-sale-promotion-tx'],
        acceptsInput: 'object',
        params: [
            { name: 'promotion_type', type: 'string', required: true, enum: ['move_up', 'hot', 'colored'], description: 'Promotion type.' },
            { name: 'user_address', type: 'string', required: true, description: 'Seller wallet address.' },
            { name: 'sale_address', type: 'string', required: true, description: 'Sale contract address.' },
            { name: 'period', type: 'number', description: 'Promotion period in seconds. Required for hot and colored promotions. Price is resolved from marketplace config.' },
            { name: 'web3_wallet_address', type: 'string', description: 'Optional WEB3 jetton wallet override.' },
            { name: 'query_id', type: 'number', description: 'Optional query id.' }
        ],
        examples: [
            'webdom build-promote-sale-tx --promotion-type move_up --user-address UQ... --sale-address EQ...',
            'webdom build-promote-sale-tx --promotion-type hot --user-address UQ... --sale-address EQ... --period 86400',
            'webdom build-promote-sale-tx --promotion-type colored --user-address UQ... --sale-address EQ... --period 86400'
        ],
        outputDescription: 'Prepared TonConnect transaction.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-promote-sale-tx';
            const promotionType = requireString(input, 'promotion_type', commandName);
            const config = await (sdk as WorkflowSdk).api.marketplace.getConfig();
            const promotionPrices = config.promotion_prices;

            let priceAmount: string | null | undefined;
            let period: number | undefined;

            if (promotionType === 'move_up') {
                priceAmount = promotionPrices?.move_up_price?.amount;
            } else {
                period = optionalNumber(input, 'period');
                if (period === undefined) {
                    throw new Error(`Missing required parameter "period" for command ${commandName}`);
                }

                const periodPrices = promotionPrices?.period_prices?.[String(period)];
                priceAmount = promotionType === 'hot'
                    ? periodPrices?.hot_price?.amount
                    : periodPrices?.colored_price?.amount;
            }

            if (typeof priceAmount !== 'string' || priceAmount.length === 0) {
                const promotionTarget = promotionType === 'move_up' ? promotionType : `${promotionType}:${period}`;
                throw new Error(`Unable to determine promotion price for ${promotionTarget}`);
            }

            const commonArgs = {
                userAddress: requireString(input, 'user_address', commandName),
                saleAddress: requireString(input, 'sale_address', commandName),
                price: BigInt(priceAmount),
                web3WalletAddress: input.web3_wallet_address as string | undefined,
                queryId: optionalNumber(input, 'query_id')
            };

            if (promotionType === 'move_up') {
                return await sdk.tx.marketplace.moveUpSale(commonArgs);
            }

            if (promotionType === 'hot') {
                return await sdk.tx.marketplace.makeHotSale({
                    ...commonArgs,
                    period: period as number
                });
            }

            if (promotionType === 'colored') {
                return await sdk.tx.marketplace.makeColoredSale({
                    ...commonArgs,
                    period: period as number
                });
            }

            throw new Error(`promotion_type must be one of: move_up, hot, colored`);
        }
    },
    sdkCommand({
        name: 'build-buy-subscription-tx',
        layer: 'workflow',
        summary: 'Build a marketplace subscription purchase transaction.',
        description: 'Prepare a TonConnect-ready message for buying a marketplace subscription. It is paid in WEB3.',
        params: [
            { name: 'user_address', type: 'string', required: true, description: 'Buyer wallet address.' },
            { name: 'subscription_level', type: 'number', required: true, description: 'Subscription level. The marketplace sells level 1.' },
            { name: 'subscription_period', type: 'number', required: true, description: 'Subscription period in seconds: 2592000 (month) or 31622400 (year).' },
            { name: 'subscription_price', type: 'bigint', description: 'Price in WEB3 base units (3 decimals). Read from the contract when omitted; a payment of any other amount is returned.' },
            { name: 'web3_wallet_address', type: 'string', description: 'Optional WEB3 jetton wallet override.' },
            { name: 'query_id', type: 'number', description: 'Optional query id.' }
        ],
        examples: ['webdom build-buy-subscription-tx --user-address UQ... --subscription-level 1 --subscription-period 2592000'],
        outputDescription: 'Prepared TonConnect transaction.',
        outputSchema: OBJECT_OUTPUT_SCHEMA,
        sdkPath: ['tx', 'marketplace', 'buySubscription'],
        mapInput(input) {
            return {
                userAddress: input.user_address,
                web3WalletAddress: input.web3_wallet_address,
                subscriptionLevel: input.subscription_level,
                subscriptionPeriod: input.subscription_period,
                subscriptionPrice: input.subscription_price,
                queryId: input.query_id
            };
        }
    }),
    {
        name: 'build-autobid-deploy-tx',
        layer: 'workflow',
        summary: 'Build an Autobidder deployment transaction.',
        description: [
            'Asks the backend to sign an Autobidder deploy and forwards the resulting payload. This is a SERVER-PREPARED',
            'transaction: `messages` comes verbatim out of the prepare response and is never reconstructed, re-encoded or',
            'corrected here. The destination is the Deployer, not the future Autobidder -- the derived contract address',
            'is echoed as `prepare.autobidder_address`.',
            '',
            'Nothing is broadcast, here or anywhere in this API: there is no broadcast endpoint and no confirm endpoint.',
            'Sign the messages with external wallet tooling, broadcast EXACTLY ONCE, then poll `prepare.completion.poll`',
            '(`automation.bidder-status`) until `prepare.completion.satisfied_when` holds.',
            '',
            '`prepare.binding.nonce` is NULL on this route -- the contract does not exist yet, so there is no seqno to',
            'bind to and `binding.expires_at` is the WHOLE of this payload\'s replay protection. Broadcasting the same',
            'signed cell twice before that deadline deploys twice.',
            '',
            'Re-preparing is idempotent and safe: every prepare from a given wallet derives the same address, so a',
            'prepared-but-never-broadcast deploy is refreshed rather than duplicated. Treat a client-side timeout as',
            'AMBIGUOUS, never as a failure -- re-read `automation.bidder-status` before deciding what to do next.',
            '',
            'Requires a token minted with the `automation` scope, which cannot be added to an existing token. There is no',
            'TON DNS Club NFT gate: the Autobidder prices, it does not refuse.'
        ].join('\n'),
        aliases: ['build-autobidder-deploy-tx'],
        auth: true,
        acceptsInput: 'object',
        params: [
            { name: 'initial_balance', type: 'bigint', description: 'Extra nanoton to leave on the fresh contract as bidding balance, on top of the deploy floor. Defaults to 0.' },
            cloneParam(IDEMPOTENCY_KEY_PARAM)
        ],
        examples: [
            'webdom build-autobid-deploy-tx --pretty',
            'webdom build-autobid-deploy-tx --initial-balance 5000000000 --pretty'
        ],
        outputDescription: 'Server-prepared deploy transaction plus the untouched prepare response under `prepare`.',
        outputSchema: SERVER_PREPARED_TRANSACTION_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-autobid-deploy-tx';
            const initialBalance = optionalBigInt(input, 'initial_balance');
            const body = initialBalance === undefined ? {} : { initial_balance: initialBalance };
            const prepare = await automationApi(sdk).bidder.prepareDeploy(body, resolvePostOptions(input, commandName));

            return toServerPreparedTransaction('AutobidderDeploy', prepare);
        }
    },
    {
        name: 'build-autobid-add-domains-tx',
        layer: 'workflow',
        summary: 'Build a co-signed Autobidder batch add of tracked domains.',
        description: [
            'Asks the backend to co-sign a BatchAddDomains payload for entries that are all NEW to the contract, and',
            'forwards it verbatim. Server-prepared: `messages` is never reconstructed here.',
            '',
            'Read `prepare.domains` back before signing. Omitted fields are filled in server-side --',
            '`auction_address`, `min_bid_increment_bp`, `bid_timing_seconds`, `current_bid` -- and THE RESOLVED VALUES',
            'ARE WHAT THE SIGNATURE COMMITS TO. `prepare.commission` is priced from a TON DNS Club NFT snapshot taken at prepare',
            'time and is signature-locked in flight.',
            '',
            '`prepare.binding.nonce` is non-null here: the signed cell pins `int_seqno` with strict equality, so a',
            're-broadcast is rejected by the contract rather than applied twice. Broadcast once, then poll',
            '`automation.bidder-status` until `int_seqno` advances past `prepare.int_seqno`.',
            '',
            'Give either --domains as a JSON array of entries, or the single-entry flags for one domain. The wire body is',
            'always `{"domains": [...]}` -- the API refuses entry fields at the top level, so there is no single-domain',
            'shorthand on the HTTP surface. `max_bid_amount` is required per entry and must be at or above',
            '`limits.min_bid_value` from `automation.bidder-config`; `limits.max_domains_per_batch` bounds the list.',
            '',
            'A 409 ALREADY_TRACKED can be a one-cycle-stale mirror. Do not retry blind --',
            '`build-autobid-update-domain-tx` is the answer for an entry that is already there, and',
            '`build-autobid-replace-domains-tx` for a bulk rewrite. Requires the `automation` scope.'
        ].join('\n'),
        aliases: ['build-autobidder-add-domains-tx'],
        auth: true,
        acceptsInput: 'object',
        params: [
            { name: 'domains', type: 'json', description: 'JSON array of entry objects, each with `max_bid_amount` and exactly one of `domain` / `domain_name` / `domain_address`.' },
            { name: 'domain', type: 'string', description: 'Single-entry shorthand: zone-qualified domain name. An unminted name resolves to its deterministic item address, which is how a future primary auction is pre-armed.' },
            { name: 'domain_address', type: 'string', description: 'Single-entry shorthand: item contract address. Takes precedence over the name form.' },
            { name: 'auction_address', type: 'string', description: 'Single-entry shorthand: the only address this contract will ever pay for this domain. Defaults to the live auction, otherwise to the domain item itself.' },
            { name: 'max_bid_amount', type: 'bigint', description: 'Single-entry shorthand: per-entry cap in nanotons. Required for the shorthand form.' },
            { name: 'current_bid', type: 'bigint', description: 'Single-entry shorthand: high-water mark to record. Defaults to 0 on add.' },
            { name: 'min_bid_increment_bp', type: 'number', description: 'Single-entry shorthand: minimum increment over the standing bid, in basis points.' },
            { name: 'bid_timing_seconds', type: 'number', description: 'Single-entry shorthand: how long before an auction ends to start bidding.' },
            cloneParam(IDEMPOTENCY_KEY_PARAM)
        ],
        examples: [
            'webdom build-autobid-add-domains-tx --domain example.ton --max-bid-amount 25000000000 --pretty',
            'webdom build-autobid-add-domains-tx --domains \'[{"domain":"gold.ton","max_bid_amount":"25000000000"},{"domain":"rare.ton","max_bid_amount":"9000000000"}]\' --pretty'
        ],
        outputDescription: 'Server-prepared batch-add transaction plus the untouched prepare response under `prepare`.',
        outputSchema: SERVER_PREPARED_TRANSACTION_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-autobid-add-domains-tx';
            const domains = buildBidderDomainEntries(input, commandName);
            const prepare = await automationApi(sdk).bidder.prepareAddDomains(
                { domains },
                resolvePostOptions(input, commandName)
            );

            return toServerPreparedTransaction('AutobidderBatchAddDomains', prepare, prepare.autobidder_address);
        }
    },
    {
        name: 'build-autobid-update-domain-tx',
        layer: 'workflow',
        summary: 'Build a co-signed Autobidder update of one tracked domain.',
        description: [
            'Asks the backend to co-sign an UpdateDomain payload for ONE already-tracked entry and forwards it',
            'verbatim. Server-prepared: `messages` is never reconstructed here.',
            '',
            'THE SIGNED PAYLOAD REPLACES THE WHOLE ENTRY, `current_bid` included. Every field you omit defaults to',
            'the confirmed on-chain value, so a partial update is safe -- but read `prepare` back before signing.',
            '',
            'This is the only route that can do two things nothing else can:',
            '  * repair the contract\'s per-entry HIGH-WATER MARK after a bid that never registered. Those show up as',
            '    `rejected` on `automation.bidder-actions`, and the damage shows up on `automation.bidder-domains` as a',
            '    `current_bid` sitting above the auction\'s `live_auction.last_bid_value`, quietly eating your cap.',
            '  * chase a re-listing. When `automation.bidder-domains` reports',
            '    `inactive_reason: "auction_address_mismatch"`, the domain moved to an auction this contract is not',
            '    co-approved to pay -- point --auction-address at that entry\'s `live_auction.auction_address`.',
            '',
            '`prepare.binding.nonce` is non-null: the signed cell pins `int_seqno` with strict equality, so the',
            'contract rejects a re-broadcast rather than applying the rewrite twice. Broadcast once, then poll',
            '`automation.bidder-status` until `int_seqno` advances past `prepare.int_seqno`.',
            '',
            'There is no commission and no `prepare.domains` on the response: an update rewrites an entry that is',
            'already tracked, so nothing is new and nothing is charged. `current_bid == max_bid_amount` is legal;',
            'only `current_bid > max_bid_amount` is refused. An untracked domain is 404 NOT_TRACKED -- use',
            '`build-autobid-add-domains-tx` instead. Requires the `automation` scope.'
        ].join('\n'),
        aliases: ['build-autobidder-update-domain-tx'],
        auth: true,
        acceptsInput: 'object',
        params: [
            { name: 'domain', type: 'string', description: 'The tracked domain to update: a zone-qualified name (`alice.ton`) or the item contract address. Taken from the URL path -- do not also send it in the body.' },
            { name: 'auction_address', type: 'string', description: 'Re-point the co-approved auction, the only address this entry will ever pay. Defaults to the confirmed value.' },
            { name: 'max_bid_amount', type: 'bigint', description: 'Per-entry cap in nanotons, at or above `limits.min_bid_value`. Defaults to the confirmed value.' },
            { name: 'current_bid', type: 'bigint', description: 'Rewrite the high-water mark of bids this contract has ATTEMPTED. The repair path after a rejected bid. Must be <= max_bid_amount.' },
            { name: 'min_bid_increment_bp', type: 'number', description: 'Growth guard over `current_bid`, in basis points. A floor only -- the engine bids the larger of this and what the auction requires.' },
            { name: 'bid_timing_seconds', type: 'number', description: 'How long before an auction ends to start bidding. The engine\'s own minimum lead still applies.' },
            cloneParam(IDEMPOTENCY_KEY_PARAM)
        ],
        examples: [
            'webdom build-autobid-update-domain-tx --domain gold.ton --max-bid-amount 40000000000 --pretty',
            'webdom build-autobid-update-domain-tx --domain gold.ton --auction-address EQ... --pretty',
            'webdom build-autobid-update-domain-tx --domain gold.ton --current-bid 0 --pretty'
        ],
        outputDescription: 'Server-prepared single-entry update transaction plus the untouched prepare response under `prepare`.',
        outputSchema: SERVER_PREPARED_TRANSACTION_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-autobid-update-domain-tx';
            const domain = requireString(input, 'domain', commandName);
            // Only the keys the caller actually sent: an omitted field must stay omitted so the
            // backend defaults it to the confirmed mirror value. Sending `undefined` explicitly
            // would serialise away, but sending `null` would not -- so build the body by presence.
            const params: Record<string, unknown> = { domain };
            for (const key of ['auction_address', 'max_bid_amount', 'current_bid',
                'min_bid_increment_bp', 'bid_timing_seconds'] as const) {
                if (input[key] !== undefined) {
                    params[key] = input[key];
                }
            }
            const prepare = await automationApi(sdk).bidder.prepareUpdateDomain(
                params,
                resolvePostOptions(input, commandName)
            );

            return toServerPreparedTransaction('AutobidderUpdateDomain', prepare, prepare.autobidder_address);
        }
    },
    {
        name: 'build-autobuy-tree-tx',
        layer: 'workflow',
        summary: 'Build a co-signed Autobuyer desired-set replacement.',
        description: [
            'Asks the backend to co-sign an UpdateTree for a new desired set and forwards it verbatim. This is the dry',
            'run and the prepare in one call: one namespace snapshot, so the',
            '`prepare.preview` you approve IS the tree you sign.',
            '',
            'The desired set is a COMPLETE REPLACEMENT, not a delta -- whatever is not in this body stops being',
            'subscribed once the update is adopted. At least one generator, at most 512 combined, and `max_price` in',
            'nanotons is never 0 (0 is a cap nothing can satisfy, and is rejected rather than meaning "unlimited").',
            '',
            'Size the pattern with `automation.buyer-match-preview` first, and note that a length band there does NOT',
            'carry into the subscription: a subscription matches on the regex alone, so encode any length constraint in',
            'the pattern itself (`^[a-z]{4,8}$`).',
            '',
            '`prepare.binding.nonce` is NULL here -- the Autobuyer exposes no sequence number at all, so the',
            'top-level `prepare.expiry` is the WHOLE of this payload\'s replay protection and this cell would apply the tree',
            'update a second time. Broadcast exactly once, then poll `automation.buyer-status`. The predicate to',
            'implement is `confirmed_root in {p.root for p in pending}`, weaker than the strict equality',
            '`prepare.completion.satisfied_when` states, because adoption retains other recent pending rows.',
            '`health: desynced` means re-sign rather than keep waiting.',
            '',
            '`prepare.remove_list` names processed-NFT entries this update prunes on its way through. Not an error and',
            'not a choice -- surfaced so an agent can report it.',
            '',
            'Gated by TON DNS Club NFT ownership, and requires the `automation` scope. A wallet with no deployed',
            'Autobuyer is 404 NOT_DEPLOYED -- deploy one with `build-autobuy-deploy-tx` first.'
        ].join('\n'),
        aliases: ['build-autobuyer-tree-tx', 'build-autobuy-subscriptions-tx'],
        auth: true,
        acceptsInput: 'object',
        params: [
            { name: 'regexes', type: 'json', description: 'JSON array of regex generators, each `{pattern, max_price, engine?, zone?}`.' },
            { name: 'domains', type: 'json', description: 'JSON array of plain-domain generators, each `{name, max_price}`.' },
            { name: 'pattern', type: 'string', description: 'Single-generator shorthand: one regex, matched against the label without its zone suffix.' },
            { name: 'domain', type: 'string', description: 'Single-generator shorthand: one zone-qualified domain name.' },
            { name: 'max_price', type: 'bigint', description: 'Price cap in nanotons for the shorthand generators. Required alongside --pattern or --domain. Never 0.' },
            { name: 'engine', type: 'string', enum: AUTOMATION_REGEX_ENGINES, description: 'Regex engine for the shorthand pattern. Omit to let the server detect the dialect.' },
            { name: 'zone', type: 'string', enum: DOMAIN_ZONES, description: 'Namespace the shorthand pattern applies to. Defaults to `ton`.' },
            cloneParam(IDEMPOTENCY_KEY_PARAM)
        ],
        examples: [
            'webdom build-autobuy-tree-tx --pattern \'^[a-z]{4}$\' --max-price 50000000000 --pretty',
            'webdom build-autobuy-tree-tx --domain gold.ton --max-price 120000000000 --pretty',
            'webdom build-autobuy-tree-tx --regexes \'[{"pattern":"^[a-z]{4}$","max_price":"50000000000"}]\' --domains \'[{"name":"gold.ton","max_price":"120000000000"}]\' --pretty'
        ],
        outputDescription: 'Server-prepared tree-update transaction plus the untouched prepare response under `prepare`.',
        outputSchema: SERVER_PREPARED_TRANSACTION_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-autobuy-tree-tx';
            const body = buildBuyerDesiredSet(input, commandName);
            const prepare = await automationApi(sdk).buyer.prepareTree(body, resolvePostOptions(input, commandName));

            return toServerPreparedTransaction('AutobuyerUpdateTree', prepare, prepare.autobuyer_address);
        }
    },
    {
        name: 'build-autobid-replace-domains-tx',
        layer: 'workflow',
        summary: 'Build a co-signed Autobidder replacement of the whole tracked set.',
        description: [
            'Asks the backend to co-sign a ReplaceDomains payload carrying the COMPLETE desired tracked set, and',
            'forwards it verbatim. Idempotent and self-repairing.',
            '',
            'DESTRUCTIVE BY OMISSION. This is not a delta: every domain absent from --domains stops being tracked once',
            'the message lands. Read the current set with `automation.bidder-domains --status all` first and echo it',
            'back in full, or you will silently untrack everything you left out. `--domains \'[]\'` clears the contract',
            'outright; leaving --domains off entirely is refused here rather than being read as "no change".',
            '',
            'The fee applies only to `prepare.new_domains` -- entries tracked by neither the confirmed mirror nor the',
            'live on-chain dict. `prepare.commission` is priced from a TON DNS Club NFT snapshot at prepare time and is',
            'signature-locked in flight.',
            '',
            'Entries you echoed back unchanged whose auctions have finished are STRIPPED IN PLACE and reported as',
            '`prepare.stripped_inactive`, a subset of `prepare.removed_domains`. Report those as clean-up, not as',
            'something the user chose. --keep-inactive turns that off. Changing any setting on an entry counts as a',
            'deliberate re-arm and is never stripped.',
            '',
            '`current_bid == max_bid_amount` is LEGAL; only `current_bid > max_bid_amount` is refused. The engine',
            'legitimately signs a bid exactly at the cap, so a read-modify-write over `automation.bidder-domains` will',
            'echo that case back and must not "fix" it.',
            '',
            '`prepare.binding.nonce` is non-null: `int_seqno` is pinned with strict equality, so a re-broadcast is',
            'rejected by the contract. This prepare makes TWO chain round trips (the nonce and the live set it diffs',
            'against), so allow ~120 s and treat a client timeout as AMBIGUOUS -- re-read `automation.bidder-domains`',
            'before retrying. `limits.max_domains_per_replace` is a separate, LOWER ceiling than `limits.max_domains`.',
            'Requires the `automation` scope.'
        ].join('\n'),
        aliases: ['build-autobidder-replace-domains-tx'],
        auth: true,
        acceptsInput: 'object',
        params: [
            { name: 'domains', type: 'json', description: 'JSON array holding the COMPLETE desired tracked set. An empty array clears the contract. Required unless the single-entry flags are used.' },
            { name: 'keep_inactive', type: 'boolean', description: 'Keep echoed-back entries whose auctions have finished instead of stripping them. Defaults to false.' },
            { name: 'domain', type: 'string', description: 'Single-entry shorthand: replace the whole set with this one domain.' },
            { name: 'domain_address', type: 'string', description: 'Single-entry shorthand: item contract address. Takes precedence over the name form.' },
            { name: 'auction_address', type: 'string', description: 'Single-entry shorthand: the only address this contract will ever pay for this domain.' },
            { name: 'max_bid_amount', type: 'bigint', description: 'Single-entry shorthand: per-entry cap in nanotons. Required for the shorthand form.' },
            { name: 'current_bid', type: 'bigint', description: 'Single-entry shorthand: high-water mark to record.' },
            { name: 'min_bid_increment_bp', type: 'number', description: 'Single-entry shorthand: growth guard over `current_bid`, in basis points.' },
            { name: 'bid_timing_seconds', type: 'number', description: 'Single-entry shorthand: how long before an auction ends to start bidding.' },
            cloneParam(IDEMPOTENCY_KEY_PARAM)
        ],
        examples: [
            'webdom build-autobid-replace-domains-tx --domains \'[{"domain":"gold.ton","max_bid_amount":"25000000000"}]\' --pretty',
            'webdom build-autobid-replace-domains-tx --domains \'[]\' --pretty',
            'webdom build-autobid-replace-domains-tx --domain gold.ton --max-bid-amount 25000000000 --keep-inactive --pretty'
        ],
        outputDescription: 'Server-prepared replacement transaction plus the untouched prepare response under `prepare`.',
        outputSchema: SERVER_PREPARED_TRANSACTION_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-autobid-replace-domains-tx';
            const domains = buildBidderReplaceEntries(input, commandName);
            const body: Record<string, unknown> = { domains };
            if (input.keep_inactive !== undefined) {
                body.keep_inactive = Boolean(input.keep_inactive);
            }
            const prepare = await automationApi(sdk).bidder.prepareReplaceDomains(
                body,
                resolvePostOptions(input, commandName)
            );

            return toServerPreparedTransaction('AutobidderReplaceDomains', prepare, prepare.autobidder_address);
        }
    },
    {
        name: 'build-autobuy-deploy-tx',
        layer: 'workflow',
        summary: 'Build a co-signed Autobuyer deploy with its initial desired set.',
        description: [
            'Asks the backend to co-sign a DeployRequest for the auto-buy Deployer together with the initial Merkle',
            'tree over the desired set, and forwards it verbatim.',
            '',
            'The wallet sends to the DEPLOYER, not to the Autobuyer -- the Autobuyer does not exist yet, which is also',
            'why `state_init` is null. `prepare.funding_amount` is a floor (per-proxy deploys, storage cushion, deploy',
            'gas) plus whatever --initial-balance you asked for; the Deployer bounces and refunds if it under-shoots.',
            '',
            '`prepare.binding.nonce` is NULL here -- there is no counter to pin yet, so the top-level `prepare.expiry`',
            'is the WHOLE of this payload\'s replay protection and a second broadcast funds a SECOND deploy. Broadcast',
            'exactly once, then poll `automation.buyer-status` until `status` is `active`.',
            '',
            'The desired set follows the same rules as `build-autobuy-tree-tx`: at least one generator, at most 512',
            'combined, `max_price` in nanotons and never 0. Size patterns with `automation.buyer-match-preview` first,',
            'and encode any length constraint in the regex itself -- a subscription matches on the regex alone.',
            '',
            '--commission-factor is BASIS POINTS, 0..10000, not a fraction. EXPANSION_PENDING comes back as 503 with',
            'Retry-After (never 202) when a regex is still expanding; honour the header. Re-preparing is idempotent:',
            'every prepare from a wallet derives the same address and lands on the same provisioning row.',
            '',
            'Gated by TON DNS Club NFT ownership, and requires the `automation` scope.'
        ].join('\n'),
        aliases: ['build-autobuyer-deploy-tx'],
        auth: true,
        acceptsInput: 'object',
        params: [
            { name: 'regexes', type: 'json', description: 'JSON array of regex generators, each `{pattern, max_price, engine?, zone?}`.' },
            { name: 'domains', type: 'json', description: 'JSON array of plain-domain generators, each `{name, max_price}`.' },
            { name: 'pattern', type: 'string', description: 'Single-generator shorthand: one regex, matched against the label without its zone suffix.' },
            { name: 'domain', type: 'string', description: 'Single-generator shorthand: one zone-qualified domain name.' },
            { name: 'max_price', type: 'bigint', description: 'Price cap in nanotons for the shorthand generators. Required alongside --pattern or --domain. Never 0.' },
            { name: 'engine', type: 'string', enum: AUTOMATION_REGEX_ENGINES, description: 'Regex engine for the shorthand pattern. Omit to let the server detect the dialect.' },
            { name: 'zone', type: 'string', enum: DOMAIN_ZONES, description: 'Namespace the shorthand pattern applies to. Defaults to `ton`.' },
            { name: 'commission_factor', type: 'number', description: 'Commission in BASIS POINTS, 0..10000. Defaults to 0. Not the float fraction deals use.' },
            { name: 'limit_time_window', type: 'number', description: 'Rate-limit window the contract enforces on itself, in seconds. Defaults to 3600.' },
            { name: 'actions_limit', type: 'number', description: 'Actions per window. Defaults to 60, and must not exceed `limits.max_actions_per_second` times the window.' },
            { name: 'initial_balance', type: 'bigint', description: 'Extra nanotons to leave on the fresh contract, on top of the funding floor. Defaults to 0.' },
            cloneParam(IDEMPOTENCY_KEY_PARAM)
        ],
        examples: [
            'webdom build-autobuy-deploy-tx --pattern \'^[a-z]{4}$\' --max-price 50000000000 --pretty',
            'webdom build-autobuy-deploy-tx --domain gold.ton --max-price 120000000000 --initial-balance 5000000000 --pretty'
        ],
        outputDescription: 'Server-prepared Autobuyer deploy transaction plus the untouched prepare response under `prepare`.',
        outputSchema: SERVER_PREPARED_TRANSACTION_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-autobuy-deploy-tx';
            const body = buildBuyerDesiredSet(input, commandName) as Record<string, unknown>;
            for (const key of ['commission_factor', 'limit_time_window', 'actions_limit'] as const) {
                const value = optionalNumber(input, key);
                if (value !== undefined) {
                    body[key] = value;
                }
            }
            const initialBalance = optionalBigInt(input, 'initial_balance');
            if (initialBalance !== undefined) {
                body.initial_balance = initialBalance;
            }
            const prepare = await automationApi(sdk).buyer.prepareDeploy(
                body,
                resolvePostOptions(input, commandName)
            );

            return toServerPreparedTransaction('AutobuyerDeploy', prepare, prepare.autobuyer_address);
        }
    },
    {
        name: 'build-autobuy-config-tx',
        layer: 'workflow',
        summary: 'Build a co-signed Autobuyer config update.',
        description: [
            'Asks the backend to co-sign an UpdateConfig carrying the commission factor, the rate-limit window and',
            'action budget, and optionally one additional proxy verifier. The destination is the Autobuyer itself.',
            '',
            'Every field you omit keeps the buyer\'s CURRENT value, and the response echoes all four resolved values --',
            'the underlying signer returns none of them, so that echo is the only statement of what the signed message',
            'actually carries. Read it back before signing.',
            '',
            'THE COMPLETION PREDICATE ON THIS ROUTE IS THE WEAK ONE. The Autobuyer exposes no sequence number, so',
            'value-equality on the config fields is the only observable and nothing server-side records that a message',
            'is outstanding -- a no-op update satisfies the predicate BEFORE the message is even broadcast. Treat',
            '"already equal at the first poll" as inconclusive and bound the wait by `prepare.expiry`.',
            '',
            '--commission-factor is BASIS POINTS, 0..10000. --actions-limit is bounded twice: 1..256 AND',
            '`limits.max_actions_per_second` times the window, so a 10-second window caps it at 20, not 256. Send',
            '--limit-time-window and --actions-limit together whenever you change either, because the cross-field rule',
            'is evaluated against the STORED value of the one you omit.',
            '',
            'A proxy verifier is added with --proxy-sale-code-hash and --proxy-address together; the SDK composes them',
            'into the nested object the API requires, because the flat spellings are refused. The hash is the',
            '64-character hex key exactly as `automation.buyer-status` publishes it under `buyer.proxy_verifiers`.',
            '',
            'Gated by TON DNS Club NFT ownership, and requires the `automation` scope. A wallet with no deployed',
            'Autobuyer is 404 NOT_DEPLOYED.'
        ].join('\n'),
        aliases: ['build-autobuyer-config-tx'],
        auth: true,
        acceptsInput: 'object',
        params: [
            { name: 'commission_factor', type: 'number', description: 'Commission in BASIS POINTS, 0..10000. Defaults to the buyer\'s current value.' },
            { name: 'limit_time_window', type: 'number', description: 'Rate-limit window in seconds. Defaults to the buyer\'s current value.' },
            { name: 'actions_limit', type: 'number', description: 'Actions per window, 1..256 and at most `limits.max_actions_per_second` times the window.' },
            { name: 'proxy_sale_code_hash', type: 'string', description: 'Sale-code hash of a proxy verifier to add, 64 hex chars as published by `automation.buyer-status`. Requires --proxy-address.' },
            { name: 'proxy_address', type: 'string', description: 'Contract address of the proxy verifier to add. Requires --proxy-sale-code-hash.' },
            cloneParam(IDEMPOTENCY_KEY_PARAM)
        ],
        examples: [
            'webdom build-autobuy-config-tx --commission-factor 500 --pretty',
            'webdom build-autobuy-config-tx --limit-time-window 3600 --actions-limit 60 --pretty',
            'webdom build-autobuy-config-tx --proxy-sale-code-hash abc123... --proxy-address EQ... --pretty'
        ],
        outputDescription: 'Server-prepared config-update transaction plus the untouched prepare response under `prepare`.',
        outputSchema: SERVER_PREPARED_TRANSACTION_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-autobuy-config-tx';
            const body: Record<string, unknown> = {};
            for (const key of ['commission_factor', 'limit_time_window', 'actions_limit'] as const) {
                const value = optionalNumber(input, key);
                if (value !== undefined) {
                    body[key] = value;
                }
            }

            // The API refuses the flat `add_proxy_sale_code_hash` / `add_proxy_address` spellings,
            // so the pair is composed here. Half a pair is always a mistake: a hash with no address
            // names no verifier, and an address with no hash names no sale family.
            const saleCodeHash = optionalString(input, 'proxy_sale_code_hash');
            const proxyAddress = optionalString(input, 'proxy_address');
            if ((saleCodeHash === undefined) !== (proxyAddress === undefined)) {
                throw new Error(
                    `${commandName} needs --proxy-sale-code-hash and --proxy-address together, or neither`
                );
            }
            if (saleCodeHash !== undefined && proxyAddress !== undefined) {
                body.add_proxy = { sale_code_hash: saleCodeHash, address: proxyAddress };
            }

            const prepare = await automationApi(sdk).buyer.prepareConfig(
                body,
                resolvePostOptions(input, commandName)
            );

            return toServerPreparedTransaction('AutobuyerUpdateConfig', prepare, prepare.autobuyer_address);
        }
    },
    {
        name: 'build-autobid-remove-domains-tx',
        layer: 'workflow',
        summary: 'Build an Autobidder BatchRemoveDomains transaction.',
        description: [
            'Stops the Autobidder bidding on these domains. The message is built locally with `@ton/core` -- it is',
            'unsigned and sender-authenticated, so the backend contributes no signature, no nonce and no expiry.',
            '',
            'It still needs a token, because both inputs come from the API: the destination is `bidder.address` on',
            '`automation.bidder-status`, and the attach value is `wallet_messages.user_message_value` on',
            '`automation.bidder-config`. Pass --autobidder-address and --value together to build it fully offline; either',
            'flag on its own only skips the read it replaces.',
            '',
            'Duplicates are collapsed (the payload is a key set) and untracked addresses are skipped on chain rather than',
            'rejected, so a stale list is safe. Only the count of distinct keys is bounded.',
            '',
            'There is no prepare and no completion signal for this op -- confirm it by re-reading',
            '`automation.bidder-domains`.'
        ].join('\n'),
        aliases: ['build-autobidder-remove-domains-tx'],
        auth: true,
        acceptsInput: 'object',
        params: [
            { name: 'domain_addresses', type: 'string', array: true, required: true, description: 'Item contract addresses to stop tracking. Repeat the flag for several.' },
            cloneParam(AUTOBIDDER_ADDRESS_PARAM),
            { name: 'value', type: 'bigint', description: 'Escape hatch: attach value in nanotons. Prefer the fetched `wallet_messages.user_message_value`.' },
            cloneParam(QUERY_ID_PARAM)
        ],
        examples: [
            'webdom build-autobid-remove-domains-tx --domain-addresses EQ... --pretty',
            'webdom build-autobid-remove-domains-tx --domain-addresses EQ... --domain-addresses EQ... --pretty'
        ],
        outputDescription: 'Locally built prepared transaction.',
        outputSchema: PREPARED_TRANSACTION_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-autobid-remove-domains-tx';
            const domainAddresses = requireStringArray(input, 'domain_addresses', commandName);
            const autobidderAddress = optionalString(input, 'autobidder_address')
                ?? (await resolveAutobidderStatus(sdk, commandName)).address;
            const value = optionalBigInt(input, 'value') ?? await resolveBidderUserMessageValue(sdk);

            return await sdk.tx.automation.bidder.removeDomains({
                autobidderAddress,
                domainAddresses,
                value,
                queryId: optionalNumber(input, 'query_id')
            });
        }
    },
    {
        name: 'build-autobid-withdraw-tx',
        layer: 'workflow',
        summary: 'Build an Autobidder Withdraw transaction.',
        description: [
            'Pulls TON back out of the Autobidder. Built locally with `@ton/core`; unsigned and sender-authenticated.',
            '',
            'Omit --amount to withdraw the ENTIRE balance with no storage cushion retained. A non-zero --amount must',
            'leave the cushion intact or the contract rejects it -- `bidder.withdrawable` on `automation.bidder-status`',
            'is what remains after the cushion, and is the number to size a partial withdrawal from.',
            '',
            'Needs a token for the same reason as remove-domains: destination from `bidder.address` on',
            '`automation.bidder-status`, attach value from `wallet_messages.user_message_value` on',
            '`automation.bidder-config`. Pass --autobidder-address and --value together to build it fully offline.'
        ].join('\n'),
        aliases: ['build-autobidder-withdraw-tx'],
        auth: true,
        acceptsInput: 'object',
        params: [
            { name: 'amount', type: 'bigint', description: 'Nanotons to withdraw. Omit to drain the whole balance.' },
            cloneParam(AUTOBIDDER_ADDRESS_PARAM),
            { name: 'value', type: 'bigint', description: 'Escape hatch: attach value in nanotons. Prefer the fetched `wallet_messages.user_message_value`.' },
            cloneParam(QUERY_ID_PARAM)
        ],
        examples: [
            'webdom build-autobid-withdraw-tx --pretty',
            'webdom build-autobid-withdraw-tx --amount 5000000000 --pretty'
        ],
        outputDescription: 'Locally built prepared transaction.',
        outputSchema: PREPARED_TRANSACTION_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-autobid-withdraw-tx';
            const autobidderAddress = optionalString(input, 'autobidder_address')
                ?? (await resolveAutobidderStatus(sdk, commandName)).address;
            const value = optionalBigInt(input, 'value') ?? await resolveBidderUserMessageValue(sdk);

            return await sdk.tx.automation.bidder.withdraw({
                autobidderAddress,
                value,
                amount: optionalBigInt(input, 'amount'),
                queryId: optionalNumber(input, 'query_id')
            });
        }
    },
    {
        name: 'build-autobid-claim-nft-tx',
        layer: 'workflow',
        summary: 'Build an Autobidder ClaimNft transaction.',
        description: [
            'Pulls a won domain out of the Autobidder. Built locally with `@ton/core`; unsigned and',
            'sender-authenticated.',
            '',
            'THE ATTACH VALUE IS THE CORRECTNESS TRAP OF THIS WHOLE COMMAND GROUP. This command reads',
            '`bidder.claim_nft_value` from `automation.bidder-status`, which is computed for THIS contract from its',
            'domain count and balance. It does NOT use',
            '`wallet_messages.claim_nft_value` from `automation.bidder-config`: that one is a flat number sized for a',
            'drained contract tracking zero domains, it under-covers past roughly 58 tracked domains, and an',
            'under-attached ClaimNft is accepted on chain, runs out of gas mid-handler and STRANDS the NFT it was meant',
            'to rescue. Nothing about the failure is visible from the outside.',
            '',
            'One authenticated GET supplies both the destination and the value. --value exists for an offline caller who',
            'accepts that risk; if you use it, compute it for the contract\'s CURRENT domain count, not from the flat',
            'config constant.',
            '',
            'Confirmation shows up on `automation.bidder-actions` as a `claim` row.'
        ].join('\n'),
        aliases: ['build-autobidder-claim-nft-tx'],
        auth: true,
        acceptsInput: 'object',
        params: [
            { name: 'nft_address', type: 'string', required: true, description: 'Item contract address of the domain NFT to claim.' },
            cloneParam(AUTOBIDDER_ADDRESS_PARAM),
            { name: 'value', type: 'bigint', description: 'Escape hatch: attach value in nanotons. Prefer the fetched per-contract `bidder.claim_nft_value`; the flat config constant under-attaches on a loaded contract.' },
            { name: 'forward_amount', type: 'bigint', description: 'TEP-62 forward value on the resulting transfer. Defaults to 1 nanoton.' },
            cloneParam(QUERY_ID_PARAM)
        ],
        examples: [
            'webdom build-autobid-claim-nft-tx --nft-address EQ... --pretty',
            'webdom build-autobid-claim-nft-tx --nft-address EQ... --forward-amount 1 --query-id 7 --pretty'
        ],
        outputDescription: 'Locally built prepared transaction.',
        outputSchema: PREPARED_TRANSACTION_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-autobid-claim-nft-tx';
            const nftAddress = requireString(input, 'nft_address', commandName);
            let autobidderAddress = optionalString(input, 'autobidder_address');
            let value = optionalBigInt(input, 'value');

            if (autobidderAddress === undefined || value === undefined) {
                const resolved = await resolveAutobidderStatus(sdk, commandName);
                autobidderAddress ??= resolved.address;
                value ??= readMoneyAmount(
                    resolved.status.bidder?.claim_nft_value,
                    'bidder.claim_nft_value on GET /automation/bidder'
                );
            }

            return await sdk.tx.automation.bidder.claimNft({
                autobidderAddress,
                nftAddress,
                value,
                forwardAmount: optionalBigInt(input, 'forward_amount'),
                queryId: optionalNumber(input, 'query_id')
            });
        }
    },
    {
        name: 'build-autobuy-withdraw-tx',
        layer: 'workflow',
        summary: 'Build an Autobuyer Withdraw transaction.',
        description: [
            'Pulls TON back out of the Autobuyer. Built locally with `@ton/core`; unsigned and sender-authenticated.',
            '',
            'Omit --amount to withdraw everything minus the storage reserve.',
            '',
            '--value is optional: `automation.buyer-config` publishes `wallet_messages.user_message_value` and this',
            'command reads it, so the flag is only an escape hatch for a caller who wants a different attach value. Two',
            'authenticated GETs back this command -- `automation.buyer-status` for the destination and',
            '`automation.buyer-config` for the value -- and each is skipped when its override is passed.'
        ].join('\n'),
        aliases: ['build-autobuyer-withdraw-tx'],
        auth: true,
        acceptsInput: 'object',
        params: [
            { name: 'amount', type: 'bigint', description: 'Nanotons to withdraw. Omit to drain everything minus the storage reserve.' },
            cloneParam(AUTOBUYER_ADDRESS_PARAM),
            { name: 'value', type: 'bigint', description: 'Escape hatch: attach value in nanotons. Defaults to `wallet_messages.user_message_value` from `automation.buyer-config`.' },
            cloneParam(QUERY_ID_PARAM)
        ],
        examples: [
            'webdom build-autobuy-withdraw-tx --pretty',
            'webdom build-autobuy-withdraw-tx --amount 5000000000 --pretty',
            'webdom build-autobuy-withdraw-tx --value 10000000 --autobuyer-address EQ... --pretty'
        ],
        outputDescription: 'Locally built prepared transaction.',
        outputSchema: PREPARED_TRANSACTION_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-autobuy-withdraw-tx';
            const autobuyerAddress = optionalString(input, 'autobuyer_address')
                ?? (await resolveAutobuyerStatus(sdk, commandName)).address;
            const value = optionalBigInt(input, 'value') ?? await resolveBuyerWalletMessageValue(
                sdk,
                'user_message_value',
                commandName,
                'It covers the withdraw handler\'s compute only: the withdrawn value and its forward fee come off the '
                + 'Autobuyer\'s own balance.'
            );

            return await sdk.tx.automation.buyer.withdraw({
                autobuyerAddress,
                value,
                amount: optionalBigInt(input, 'amount'),
                queryId: optionalNumber(input, 'query_id')
            });
        }
    },
    {
        name: 'build-autobuy-withdraw-nft-tx',
        layer: 'workflow',
        summary: 'Build a ProxyVerifier WithdrawNft rescue transaction.',
        description: [
            'Rescues an NFT a ProxyVerifier is holding. Built locally; unsigned and sender-authenticated.',
            '',
            '--value is REQUIRED. It must cover a WHOLE TEP-62 transfer plus the forward amount, because the handler',
            'forwards with CARRY_ALL_REMAINING_MESSAGE_VALUE -- this message\'s value, not the proxy\'s balance, pays',
            'for the transfer. Do NOT reuse `wallet_messages.user_message_value` from `automation.buyer-config`: it',
            'sizes the Autobuyer\'s own withdraw handler and under-funds this one.',
            '',
            'THE DESTINATION IS NOT THE AUTOBUYER -- a message sent there is silently dropped and its value lost. This',
            'command reads the NFT\'s CURRENT on-chain owner and refuses unless that owner is one of the caller\'s',
            '`buyer.proxy_verifiers` from `automation.buyer-status`. Untracked NFTs are rescuable; tracking is not the',
            'test. Pass --nft-owner-address to skip the chain read; it is still checked against the proxy set.',
            '',
            'No indexer signal: confirm by re-reading the NFT\'s owner.'
        ].join('\n'),
        aliases: ['build-autobuyer-withdraw-nft-tx', 'build-rescue-nft-tx'],
        auth: true,
        acceptsInput: 'object',
        params: [
            { name: 'nft_address', type: 'string', required: true, description: 'Item contract address of the NFT to rescue.' },
            { name: 'value', type: 'bigint', description: 'Attach value in nanotons, sized for a whole TEP-62 transfer plus `forward_amount`. No backend constant sizes this op, so it must always be supplied; it is declared optional only so omitting it fails with that explanation rather than a bare "missing parameter".' },
            { name: 'nft_owner_address', type: 'string', description: 'Skip the `get_nft_data` read when the owner is already known. Still checked against the proxy verifier set.' },
            { name: 'proxy_verifiers', type: 'json', description: 'Escape hatch: the proxy verifier set as the `{sale_code_hash: address}` map `automation.buyer-status` publishes, or a plain array of addresses.' },
            { name: 'forward_amount', type: 'bigint', description: 'TEP-62 forward value on the resulting transfer. Defaults to 1 nanoton.' },
            cloneParam(QUERY_ID_PARAM)
        ],
        examples: [
            'webdom build-autobuy-withdraw-nft-tx --nft-address EQ... --value 100000000 --pretty',
            'webdom build-autobuy-withdraw-nft-tx --nft-address EQ... --value 100000000 --nft-owner-address EQ... --pretty'
        ],
        outputDescription: 'Locally built prepared transaction, addressed to the ProxyVerifier that owns the NFT.',
        outputSchema: PREPARED_TRANSACTION_OUTPUT_SCHEMA,
        async handler(sdk, rawInput) {
            const input = rawInput as WorkflowInput;
            const commandName = 'build-autobuy-withdraw-nft-tx';
            const nftAddress = requireString(input, 'nft_address', commandName);
            // Checked before the authenticated status read: nothing can supply this value, so a
            // missing --value is a local failure and must not spend a request to discover it.
            const value = requireWithdrawNftValue(input, commandName);
            const proxyOverride = input.proxy_verifiers as Record<string, string> | string[] | undefined;
            const proxyVerifiers = proxyOverride ?? await resolveBuyerProxyVerifiers(sdk, commandName);

            return await sdk.tx.automation.buyer.withdrawNft({
                nftAddress,
                proxyVerifiers,
                value,
                nftOwnerAddress: optionalString(input, 'nft_owner_address'),
                forwardAmount: optionalBigInt(input, 'forward_amount'),
                queryId: optionalNumber(input, 'query_id')
            });
        }
    }
];
