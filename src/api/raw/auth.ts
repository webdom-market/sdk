import type {
    AgentApiTokenEnvelope,
    GetTonProofPayloadParams,
    TonProofChallengeEnvelope,
    TonProofTokenExchangeRequest,
    TokenRevocationEnvelope
} from '../../generated/agent-api';
import type { Transport } from '../core/transport';

/**
 * One capability a minted token can carry. `read` is always included and never has to be
 * asked for; `automation` is the one the seven `/automation/**\/prepare` routes require.
 */
export type AgentApiScope = NonNullable<GetTonProofPayloadParams['scopes']>[number];

export function createRawAuthApi(transport: Transport) {
    return {
        /**
         * `GET /auth/ton-proof/payload`, optionally widening the scope set the resulting
         * token will carry.
         *
         * **The scope list is frozen here, at challenge time.** There is deliberately no
         * scope-elevation endpoint on this API: a token minted from a challenge that asked
         * for nothing carries `["read"]` and can never gain `automation`, so an agent that
         * intends to call the prepare routes must mint a *fresh* token for the wider set.
         *
         * `scopes` is serialised the way the OpenAPI declares it -- `style: form`,
         * `explode: true`, so `["read","automation"]` goes out as
         * `?scopes=read&scopes=automation`. The backend also accepts the comma-separated
         * form; this client emits one and only one of them. Omitting the argument (or
         * passing an empty array) sends no `scopes` parameter at all, which is the
         * byte-identical request every release before this one made and still yields
         * `["read"]`.
         *
         * The response echoes the *resolved* list as `requested_scopes`, so a scope the
         * deployment does not grant is visible before the wallet is asked to sign rather
         * than as a `403` on the first prepare. An unknown or non-grantable scope is a
         * `400` carrying `error.details.grantable_scopes`.
         */
        getTonProofPayload(query?: GetTonProofPayloadParams): Promise<TonProofChallengeEnvelope> {
            return transport.get('/auth/ton-proof/payload', query);
        },
        exchangeTonProofForToken(body: TonProofTokenExchangeRequest): Promise<AgentApiTokenEnvelope> {
            return transport.post('/auth/ton-proof/tokens', body);
        },
        revokeCurrentToken(): Promise<TokenRevocationEnvelope> {
            return transport.delete('/auth/tokens/current', 'required');
        }
    };
}
