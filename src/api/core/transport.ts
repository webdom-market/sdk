import type { WebdomSdkContext } from '../../config';
import type { BaseEnvelope, ErrorEnvelope, PaginatedEnvelope } from '../../generated/agent-api';
import { WebdomApiError } from '../errors';
import { buildUrl } from './url';
import type { QueryInput } from './types';

export type Transport = ReturnType<typeof createTransport>;
export type TransportAuthMode = 'required' | 'optional';
type SuccessEnvelope = BaseEnvelope<unknown> | PaginatedEnvelope<unknown>;

/**
 * `Idempotency-Key` control for a POST.
 *
 * - omitted / `undefined` -- a fresh UUID is generated for this call;
 * - a string -- sent verbatim, so a caller retrying the *same* intent can reuse it;
 * - `false` -- no header at all.
 *
 * The header is optional server-side, so this is a retry safety net rather than a
 * requirement. It matters on the `/automation/**\/prepare` routes, where the server
 * remembers the response for 24 hours and replays it verbatim instead of producing a
 * second co-signed payload -- exactly the case an SDK-level retry creates.
 */
export type IdempotencyKeyOption = string | false;

export type TransportPostOptions = {
    idempotencyKey?: IdempotencyKeyOption;
};

/** The server rejects anything longer with a 400 carrying `details.max_length`. */
const MAX_IDEMPOTENCY_KEY_LENGTH = 128;

/**
 * `crypto.randomUUID()` where the runtime has it. `engines.node` is `>=18` and
 * `globalThis.crypto` is only unconditionally exposed from Node 19, so the two
 * fallbacks below keep this working on the oldest supported runtime instead of
 * throwing on a property that may not be there.
 */
function randomUuid(): string {
    const cryptoApi: {
        randomUUID?: () => string;
        getRandomValues?: <T extends ArrayBufferView>(array: T) => T;
    } | undefined = globalThis.crypto;

    if (typeof cryptoApi?.randomUUID === 'function') {
        return cryptoApi.randomUUID();
    }

    const bytes = new Uint8Array(16);
    if (typeof cryptoApi?.getRandomValues === 'function') {
        cryptoApi.getRandomValues(bytes);
    } else {
        for (let index = 0; index < bytes.length; index += 1) {
            bytes[index] = Math.floor(Math.random() * 256);
        }
    }

    const hex: string[] = [];
    for (let index = 0; index < bytes.length; index += 1) {
        let byte = bytes[index] ?? 0;
        if (index === 6) {
            byte = (byte & 0x0f) | 0x40;
        }
        if (index === 8) {
            byte = (byte & 0x3f) | 0x80;
        }
        hex.push(byte.toString(16).padStart(2, '0'));
    }

    const value = hex.join('');
    return `${value.slice(0, 8)}-${value.slice(8, 12)}-${value.slice(12, 16)}-${value.slice(16, 20)}-${value.slice(20)}`;
}

function resolveIdempotencyKey(option: IdempotencyKeyOption | undefined): string | null {
    if (option === false) {
        return null;
    }

    if (option === undefined) {
        return randomUuid();
    }

    const normalized = option.trim();
    if (normalized.length === 0) {
        throw new Error('Idempotency-Key override must be a non-empty string, or `false` to omit the header.');
    }
    if (normalized.length > MAX_IDEMPOTENCY_KEY_LENGTH) {
        throw new Error(`Idempotency-Key override must be at most ${MAX_IDEMPOTENCY_KEY_LENGTH} characters.`);
    }

    return normalized;
}

/**
 * JSON replacer that renders a `bigint` as the `^[0-9]+$` decimal string the agent API
 * specifies for every nanoton amount.
 *
 * Without it `JSON.stringify` throws `TypeError: Do not know how to serialize a BigInt`.
 * Every `bigint` the CLI coerces used to route to `sdk.tx.*`, which never serialises a
 * body, so this boundary had no BigInt reaching it until the automation prepares --
 * whose `max_bid_amount` / `max_price` / `initial_balance` fields are nanoton amounts.
 */
function jsonReplacer(_key: string, value: unknown): unknown {
    return typeof value === 'bigint' ? value.toString() : value;
}

async function parseJson(response: Response): Promise<unknown> {
    const text = await response.text();
    if (!text) {
        return null;
    }

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}

/**
 * Whether a failed response is worth retrying unchanged.
 *
 * This used to read `error.retryable` off the response body, but the agent API
 * never emitted that field -- the property was advertised in the OpenAPI document
 * and written by nothing, so the value was always `undefined` and every HTTP
 * failure looked non-retryable. It has since been removed from the published
 * schema, so retryability is derived here from the two things the server does
 * send: the HTTP status and the machine-readable error code.
 *
 * Deliberately NOT retryable: every 4xx that describes the request itself, and
 * the typed token failures -- retrying an expired or revoked credential just
 * burns the caller's auth-failure budget and earns a 429.
 *
 * The automation surface puts three codes on HTTP 503 and they do not agree about
 * retryability, so the status alone is not enough:
 *
 * - `CHAIN_UNAVAILABLE` and `EXPANSION_PENDING` are transient and MUST stay
 *   retryable -- `EXPANSION_PENDING` is the ordinary "a regex is still expanding"
 *   answer and carries `Retry-After`;
 * - `NOT_CONFIGURED` needs an operator, so retrying never succeeds.
 *
 * Both signals are honoured, and neither alone is sufficient. `details.terminal` is
 * the backend's machine-readable "never retry" flag and is the more robust of the
 * two -- it covers terminal codes this SDK release has never heard of -- but the
 * OpenAPI only documents it on `NOT_CONFIGURED`, `CHAIN_UNAVAILABLE` and
 * `EXPANSION_PENDING`. The small code allow-list pins the one terminal 503 the spec
 * names (`NOT_CONFIGURED`); `details.terminal === true` generalises past it to
 * terminal codes this SDK release has never heard of. `EXPANSION_PENDING` is in neither -- it carries an explicit
 * `terminal: false` -- so it keeps falling through to the 503 branch and stays
 * retryable.
 *
 * No `ACTION_IN_FLIGHT` clause: it is a `409`, and no 409 is retryable -- the fix is
 * to re-read the corresponding `GET`, not to re-send. (`RATE_LIMITED` is the code no
 * prepare route raises today; only the backend-fired withdraw does.)
 */
const NON_RETRYABLE_CODES: ReadonlySet<string> = new Set([
    'TOKEN_EXPIRED',
    'TOKEN_REVOKED',
    'TOKEN_INVALID',
    'NOT_CONFIGURED'
]);

function isRetryableFailure(status: number, code?: string, details?: Record<string, unknown>): boolean {
    if (code !== undefined && NON_RETRYABLE_CODES.has(code)) {
        return false;
    }
    if (details?.terminal === true) {
        return false;
    }
    if (status === 429) {
        return true;
    }
    return status === 502 || status === 503 || status === 504;
}

function extractErrorPayload(payload: unknown): ErrorEnvelope | null {
    if (!payload || typeof payload !== 'object' || !('error' in payload)) {
        return null;
    }

    return payload as ErrorEnvelope;
}

export function createTransport(context: WebdomSdkContext) {
    async function request<T>(args: {
        method: 'GET' | 'POST' | 'DELETE';
        path: string;
        query?: QueryInput;
        body?: unknown;
        auth?: TransportAuthMode;
        idempotencyKey?: IdempotencyKeyOption;
    }): Promise<T> {
        const url = buildUrl(context.apiBaseUrl, args.path, args.query);
        const headers = new Headers({
            Accept: 'application/json'
        });
        const timeoutMs = context.requestTimeoutMs;
        const parentSignal = context.requestSignal;
        let timeoutId: ReturnType<typeof setTimeout> | undefined;
        let removeAbortListener: (() => void) | undefined;
        let signal: AbortSignal | undefined;
        let timedOut = false;

        if (args.body !== undefined) {
            headers.set('Content-Type', 'application/json');
        }

        if (args.method === 'POST') {
            const idempotencyKey = resolveIdempotencyKey(args.idempotencyKey);
            if (idempotencyKey !== null) {
                headers.set('Idempotency-Key', idempotencyKey);
            }
        }

        if (args.auth) {
            const token = await context.tokenStorage.getToken();
            const normalizedToken = typeof token === 'string' ? token.trim() : '';

            if (normalizedToken.length === 0 && args.auth === 'required') {
                throw new WebdomApiError({
                    message: 'This endpoint requires an auth token, but no token is configured.',
                    status: 401,
                    code: 'AUTH_TOKEN_MISSING',
                    retryable: false
                });
            }

            if (normalizedToken.length > 0) {
                headers.set('Authorization', `Bearer ${normalizedToken}`);
            }
        }

        if (parentSignal || timeoutMs !== undefined) {
            const controller = new AbortController();
            signal = controller.signal;

            if (parentSignal) {
                if (parentSignal.aborted) {
                    controller.abort(parentSignal.reason);
                } else {
                    const onAbort = () => controller.abort(parentSignal.reason);
                    parentSignal.addEventListener('abort', onAbort, { once: true });
                    removeAbortListener = () => parentSignal.removeEventListener('abort', onAbort);
                }
            }

            if (timeoutMs !== undefined) {
                if (!Number.isFinite(timeoutMs) || timeoutMs < 0) {
                    throw new Error('requestTimeoutMs must be a non-negative finite number');
                }

                timeoutId = setTimeout(() => {
                    timedOut = true;
                    controller.abort(new Error(`Request timed out after ${timeoutMs}ms`));
                }, timeoutMs);
            }
        }

        let response: Response;
        try {
            response = await context.fetch(url, {
                method: args.method,
                headers,
                body: args.body === undefined ? undefined : JSON.stringify(args.body, jsonReplacer),
                signal
            });
        } catch (error: unknown) {
            if (timeoutId !== undefined) {
                clearTimeout(timeoutId);
            }
            removeAbortListener?.();

            if (timedOut) {
                throw new WebdomApiError({
                    message: `Request timed out after ${timeoutMs}ms`,
                    status: 408,
                    code: 'REQUEST_TIMEOUT',
                    retryable: true,
                    cause: error
                });
            }

            if (signal?.aborted) {
                throw new WebdomApiError({
                    message: 'Request was aborted before completion.',
                    status: 0,
                    code: 'REQUEST_ABORTED',
                    retryable: true,
                    cause: error
                });
            }

            throw new WebdomApiError({
                message: error instanceof Error ? error.message : 'Network request failed',
                status: 0,
                code: 'NETWORK_ERROR',
                retryable: true,
                cause: error
            });
        }

        if (timeoutId !== undefined) {
            clearTimeout(timeoutId);
        }
        removeAbortListener?.();

        const payload = await parseJson(response);
        if (!response.ok) {
            const errorPayload = extractErrorPayload(payload);
            throw new WebdomApiError({
                message: errorPayload?.error.message || response.statusText || 'Request failed',
                status: response.status,
                code: errorPayload?.error.code || 'HTTP_ERROR',
                details: errorPayload?.error.details,
                retryable: isRetryableFailure(response.status, errorPayload?.error.code, errorPayload?.error.details),
                meta: errorPayload?.meta,
                response: payload,
                cause: errorPayload ? undefined : payload
            });
        }

        return payload as T;
    }

    return {
        get<T extends SuccessEnvelope>(path: string, query?: QueryInput, auth?: TransportAuthMode) {
            return request<T>({ method: 'GET', path, query, auth });
        },
        post<T extends SuccessEnvelope>(
            path: string,
            body?: unknown,
            auth?: TransportAuthMode,
            options?: TransportPostOptions
        ) {
            return request<T>({ method: 'POST', path, body, auth, idempotencyKey: options?.idempotencyKey });
        },
        delete<T extends SuccessEnvelope>(path: string, auth?: TransportAuthMode) {
            return request<T>({ method: 'DELETE', path, auth });
        }
    };
}
