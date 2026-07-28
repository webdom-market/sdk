import type { Address } from '@ton/core';

import type { AddressLike } from '../config';
import { Autobidder, Autobuyer, AutomationLimits, ProxyVerifier } from '../contracts';
import type { PreparedTransaction, TxContext } from './shared';
import { parseAddress, prepareSingle } from './shared';

/**
 * `buyer.proxy_verifiers` as `GET /automation/buyer` publishes it: sale-code hash
 * (64 hex chars) to ProxyVerifier address. A plain list of addresses is accepted too,
 * for callers that carry the set some other way -- only the values are ever read, the
 * keys are not a routing input here (a buyer can hold several proxies and nothing in
 * `/purchases` says which one holds a given NFT).
 */
export type BuyerProxyVerifiers = Record<string, AddressLike> | readonly AddressLike[];

function proxyVerifierAddresses(proxyVerifiers: BuyerProxyVerifiers): Address[] {
    const values = Array.isArray(proxyVerifiers)
        ? (proxyVerifiers as readonly AddressLike[])
        : Object.values(proxyVerifiers as Record<string, AddressLike>);
    return values.map((value) => parseAddress(value));
}

/**
 * Guards the "I forgot to fetch the attach value" mistake, which is silent on chain:
 * an under-attached automation internal is accepted, runs out of gas mid-handler and
 * strands whatever it was rescuing.
 */
function requireAttachValue(value: bigint, source: string): bigint {
    if (typeof value !== 'bigint' || value <= 0n) {
        throw new Error(`Automation messages need an explicit attach value in nanotons; take it from ${source}`);
    }
    return value;
}

function uniqueAddresses(addresses: AddressLike[]): Address[] {
    const seen = new Map<string, Address>();
    for (const address of addresses) {
        const parsed = parseAddress(address);
        seen.set(parsed.toRawString(), parsed);
    }
    return [...seen.values()];
}

/**
 * Reads the NFT's CURRENT on-chain owner via `get_nft_data`. This is the only
 * trustworthy way to route a `WithdrawNft`: the sale-code-hash keys of
 * `proxy_verifiers` do not identify which proxy holds a given NFT, and the proxy that
 * does hold it may no longer track it at all.
 */
async function resolveNftOwner(context: TxContext, nftAddress: Address): Promise<Address> {
    const tonClient = context.getTonClient();
    const { last } = await tonClient.getLastBlock();
    const response = await tonClient.runMethod(last.seqno, nftAddress, 'get_nft_data');

    if (response.exitCode !== 0 && response.exitCode !== 1) {
        throw new Error(`get_nft_data on ${nftAddress.toString()} exited with code ${response.exitCode}`);
    }

    response.reader.readNumber();
    response.reader.readBigNumber();
    response.reader.readAddressOpt();
    const owner = response.reader.readAddressOpt();

    if (!owner) {
        throw new Error(`NFT ${nftAddress.toString()} has no owner on chain`);
    }

    return owner;
}

/**
 * Builders for the five unsigned, sender-authenticated automation internals.
 *
 * Everything here is built locally with `@ton/core` and needs no API call, because the
 * backend contributes nothing to these messages -- no signature, no nonce, no
 * liteserver read, no expiry. The one exception is `buyer.withdrawNft`, which reads the
 * NFT's owner from the chain (not from the API) to pick its destination.
 *
 * The co-signed writes and both deploys are the opposite case and are NOT here: they
 * carry a backend signature over a server-assembled payload, so a client must forward
 * the `transaction_request` a `POST /automation/**\/prepare` route returned, verbatim.
 *
 * Every `value` is an explicit argument rather than an SDK constant. Four are flat
 * marketplace constants from the config routes; `claimNft`'s is a per-user number only
 * the API can compute. See the per-method docs for which field of which endpoint each
 * one comes from.
 */
export function createAutomationTransactions(context: TxContext) {
    return {
        bidder: {
            /**
             * `BatchRemoveDomains` (`0xabd00004`) -- stop bidding on these domains.
             *
             * Duplicates are collapsed (the payload is a key set) and untracked
             * addresses are skipped on chain rather than rejected, so a stale list is
             * safe; only the count of distinct keys is bounded.
             *
             * @param args.autobidderAddress `bidder.address` on `GET /automation/bidder`.
             * @param args.value `wallet_messages.user_message_value` on
             *   `GET /automation/bidder/config`.
             */
            removeDomains(args: {
                autobidderAddress: AddressLike;
                domainAddresses: AddressLike[];
                value: bigint;
                queryId?: number;
            }): PreparedTransaction {
                const domains = uniqueAddresses(args.domainAddresses);

                if (domains.length === 0) {
                    throw new Error('removeDomains needs at least one domain address');
                }
                if (domains.length > AutomationLimits.MAX_DOMAIN_BATCH) {
                    throw new Error(
                        `removeDomains accepts at most ${AutomationLimits.MAX_DOMAIN_BATCH} domains per message, got ${domains.length}`
                    );
                }

                return prepareSingle(
                    'AutobidderBatchRemoveDomains',
                    Autobidder.getBatchRemoveDomainsMessageInfo(
                        parseAddress(args.autobidderAddress),
                        domains,
                        requireAttachValue(args.value, 'wallet_messages.user_message_value on GET /automation/bidder/config'),
                        args.queryId ?? 0
                    ),
                    {
                        queryId: args.queryId ?? 0,
                        contractAddress: args.autobidderAddress
                    }
                );
            },

            /**
             * `Withdraw` (`0xabd00005`) -- pull TON back out of the Autobidder.
             *
             * @param args.amount Omit or pass `0n` to withdraw the entire balance with
             *   no storage cushion retained. A non-zero amount must leave the cushion
             *   intact or the contract rejects it.
             * @param args.autobidderAddress `bidder.address` on `GET /automation/bidder`.
             * @param args.value `wallet_messages.user_message_value` on
             *   `GET /automation/bidder/config`.
             */
            withdraw(args: {
                autobidderAddress: AddressLike;
                value: bigint;
                amount?: bigint;
                queryId?: number;
            }): PreparedTransaction {
                return prepareSingle(
                    'AutobidderWithdraw',
                    Autobidder.getWithdrawMessageInfo(
                        parseAddress(args.autobidderAddress),
                        args.amount ?? 0n,
                        requireAttachValue(args.value, 'wallet_messages.user_message_value on GET /automation/bidder/config'),
                        args.queryId ?? 0
                    ),
                    {
                        queryId: args.queryId ?? 0,
                        contractAddress: args.autobidderAddress
                    }
                );
            },

            /**
             * `ClaimNft` (`0xabd00006`) -- pull a won domain out of the Autobidder.
             *
             * @param args.autobidderAddress `bidder.address` on `GET /automation/bidder`.
             * @param args.value **`bidder.claim_nft_value` on `GET /automation/bidder`.**
             *   That field exists precisely for this call: it is
             *   the per-contract attach computation evaluated for THIS
             *   contract. Do not substitute
             *   `wallet_messages.claim_nft_value` from
             *   `GET /automation/bidder/config` -- that one is a flat number sized for
             *   a drained contract tracking zero domains, it under-covers past roughly
             *   58 tracked domains, and an under-attached `ClaimNft` strands the NFT it
             *   was meant to rescue.
             * @param args.forwardAmount TEP-62 forward value on the resulting transfer;
             *   the contract's own default is 1 nanoton.
             */
            claimNft(args: {
                autobidderAddress: AddressLike;
                nftAddress: AddressLike;
                value: bigint;
                forwardAmount?: bigint;
                queryId?: number;
            }): PreparedTransaction {
                return prepareSingle(
                    'AutobidderClaimNft',
                    Autobidder.getClaimNftMessageInfo(
                        parseAddress(args.autobidderAddress),
                        parseAddress(args.nftAddress),
                        requireAttachValue(args.value, 'bidder.claim_nft_value on GET /automation/bidder'),
                        args.forwardAmount ?? 1n,
                        args.queryId ?? 0
                    ),
                    {
                        queryId: args.queryId ?? 0,
                        contractAddress: args.autobidderAddress
                    }
                );
            }
        },

        buyer: {
            /**
             * `WithdrawInternalMessage` (`0xab000004`) -- pull TON back out of the
             * Autobuyer.
             *
             * @param args.amount Omit or pass `0n` to withdraw everything minus the
             *   storage reserve.
             * @param args.autobuyerAddress `buyer.address` on `GET /automation/buyer`.
             * @param args.value `AUTO_BUY_USER_MESSAGE_GAS`, published as
             *   `wallet_messages.user_message_value` on
             *   `GET /automation/buyer/config`. It covers the withdraw handler's compute
             *   only: the handler sends its outbound with carry-all-balance /
             *   pay-fees-separately, so the withdrawn value and its forward fee come off
             *   the Autobuyer's own balance.
             */
            withdraw(args: {
                autobuyerAddress: AddressLike;
                value: bigint;
                amount?: bigint;
                queryId?: number;
            }): PreparedTransaction {
                return prepareSingle(
                    'AutobuyerWithdraw',
                    Autobuyer.getWithdrawMessageInfo(
                        parseAddress(args.autobuyerAddress),
                        args.amount ?? 0n,
                        requireAttachValue(args.value, 'wallet_messages.user_message_value on GET /automation/buyer/config'),
                        args.queryId ?? 0
                    ),
                    {
                        queryId: args.queryId ?? 0,
                        contractAddress: args.autobuyerAddress
                    }
                );
            },

            /**
             * `WithdrawNft` (`0x91000002`) -- rescue an NFT a ProxyVerifier is holding.
             *
             * **The destination is not the Autobuyer.** `0x91……` is the ProxyVerifier
             * namespace and the Autobuyer's allowed-message union does not include this opcode, so
             * a message sent to the Autobuyer is silently dropped and its value is lost.
             * This builder therefore resolves the NFT's current on-chain owner with
             * `get_nft_data` and refuses unless that owner is one of the caller's
             * `proxy_verifiers`. Untracked NFTs are rescuable; tracking is not checked.
             *
             * @param args.proxyVerifiers `buyer.proxy_verifiers` on
             *   `GET /automation/buyer`. Required: the set of addresses the caller is
             *   the `userAddress` of, and the only thing that makes the resolved owner
             *   safe to send to.
             * @param args.nftOwnerAddress Skips the `get_nft_data` call when the owner
             *   is already known. Still checked against `proxyVerifiers`.
             * @param args.value Caller-supplied, permanently: no backend constant sizes
             *   this op and `GET /automation/buyer/config` documents that omission
             *   rather than leaving a gap. the proxy's withdraw handler forwards with
             *   `CARRY_ALL_REMAINING_MESSAGE_VALUE`, so this message's value -- not the
             *   proxy's balance -- funds a whole TEP-62 transfer plus `forwardAmount`.
             *   Neither the bidder's flat user-message gas nor
             *   `wallet_messages.user_message_value` sizes it.
             */
            async withdrawNft(args: {
                nftAddress: AddressLike;
                proxyVerifiers: BuyerProxyVerifiers;
                value: bigint;
                nftOwnerAddress?: AddressLike;
                forwardAmount?: bigint;
                queryId?: number;
            }): Promise<PreparedTransaction> {
                const nftAddress = parseAddress(args.nftAddress);
                const known = proxyVerifierAddresses(args.proxyVerifiers);

                if (known.length === 0) {
                    throw new Error(
                        'withdrawNft needs the caller\'s proxy_verifiers from GET /automation/buyer to know where the NFT can be rescued from'
                    );
                }

                const owner = args.nftOwnerAddress
                    ? parseAddress(args.nftOwnerAddress)
                    : await resolveNftOwner(context, nftAddress);

                if (!known.some((proxy) => proxy.equals(owner))) {
                    throw new Error(
                        `NFT ${nftAddress.toString()} is owned by ${owner.toString()}, which is not one of this buyer's proxy verifiers; `
                        + 'WithdrawNft only works from the ProxyVerifier that holds the NFT'
                    );
                }

                return prepareSingle(
                    'ProxyVerifierWithdrawNft',
                    ProxyVerifier.getWithdrawNftMessageInfo(
                        owner,
                        nftAddress,
                        requireAttachValue(
                            args.value,
                            'a caller-supplied WithdrawNft gas value -- nothing publishes one, and GET /automation/buyer/config '
                            + 'documents the omission: it must cover a whole TEP-62 transfer plus forwardAmount, so neither the '
                            + 'bidder user-message gas nor wallet_messages.user_message_value sizes it'
                        ),
                        args.forwardAmount ?? 1n,
                        args.queryId ?? 0
                    ),
                    {
                        queryId: args.queryId ?? 0,
                        contractAddress: owner
                    }
                );
            }
        }
    };
}
