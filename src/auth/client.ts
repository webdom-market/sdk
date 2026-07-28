import type { WebdomSdkContext } from '../config';
import type { WebdomApi } from '../api/high-level';
import type {
    TonProofAuthenticateInput,
    TonProofRuntimeOptions,
    TonProofTokenExchangeBuildInput
} from './ton-proof';
import { buildTonProofTokenExchangeRequest } from './ton-proof';
import type { GetTonProofPayloadParams, TonProofTokenExchangeRequest } from '../generated/agent-api';

export type WebdomAuth = ReturnType<typeof createAuthClient>;

function runtimeOptionsFromContext(context: WebdomSdkContext): TonProofRuntimeOptions {
    return {
        apiBaseUrl: context.apiBaseUrl,
        tonClient: context.getTonClient(),
        toncenterEndpoint: context.toncenterEndpoint
    };
}

export function createAuthClient(context: WebdomSdkContext, api: WebdomApi) {
    const exchangeTonProofForToken = async (
        body: TonProofTokenExchangeRequest,
        options?: { persistToken?: boolean }
    ) => {
        const token = await api.auth.exchangeTonProofForToken(body);
        if (options?.persistToken !== false) {
            await context.tokenStorage.setToken(token.access_token);
        }
        return token;
    };

    return {
        /**
         * Fetch a TON Proof challenge, optionally widening the scope set the token minted
         * from it will carry: `getTonProofPayload({ scopes: ['read', 'automation'] })`.
         *
         * The list is frozen at challenge time -- there is no scope elevation on this API --
         * and `requested_scopes` on the result echoes what the proof will actually buy, so
         * check it before asking the wallet to sign. Omitting the argument sends no `scopes`
         * parameter and yields exactly today's `["read"]` challenge.
         */
        async getTonProofPayload(query?: GetTonProofPayloadParams) {
            return api.auth.getTonProofPayload(query);
        },
        async buildTokenExchangeRequest(input: TonProofTokenExchangeBuildInput) {
            return buildTonProofTokenExchangeRequest(input, runtimeOptionsFromContext(context));
        },
        async exchangeTonProofForToken(body: TonProofTokenExchangeRequest, options?: { persistToken?: boolean }) {
            return exchangeTonProofForToken(body, options);
        },
        /**
         * One call from wallet key material to a persisted bearer token.
         *
         * Pass `scopes: ['read', 'automation']` to mint a token the
         * `/automation/**\/prepare` routes will accept. The scope set is frozen on the
         * challenge this fetches, so a pre-fetched `challenge` and `scopes` cannot be
         * combined -- the challenge already decided, and silently dropping the wider set
         * would only surface as a `403` on the first prepare.
         */
        async authenticate(input: TonProofAuthenticateInput, options?: { persistToken?: boolean }) {
            if (input.challenge && input.scopes) {
                throw new Error(
                    'Pass either `challenge` or `scopes`, not both: the scope set is frozen when the challenge is '
                    + 'issued, so `scopes` can only apply to a challenge authenticate() fetches itself. Re-fetch with '
                    + 'auth.getTonProofPayload({ scopes }) if the pre-fetched challenge has the wrong scope set.'
                );
            }

            const challenge = input.challenge
                ?? await api.auth.getTonProofPayload(input.scopes ? { scopes: input.scopes } : undefined);
            const body = await buildTonProofTokenExchangeRequest({
                ...input,
                challenge
            }, runtimeOptionsFromContext(context));
            return exchangeTonProofForToken(body, options);
        },
        async revokeCurrentToken() {
            const data = await api.auth.revokeCurrentToken();
            await context.tokenStorage.setToken(null);
            return data;
        },
        async setToken(token: string | null) {
            await context.tokenStorage.setToken(token);
        },
        async getToken() {
            return context.tokenStorage.getToken();
        },
        async clearToken() {
            await context.tokenStorage.setToken(null);
        }
    };
}
