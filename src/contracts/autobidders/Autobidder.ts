import type { Address, Cell, DictionaryValue } from '@ton/core';
import { Dictionary, beginCell } from '@ton/core';

import { MessageInfo } from '../imports/DefaultContract';
import { OpCodes } from '../imports/constants';

/**
 * The three UNSIGNED, sender-authenticated internals of the Autobidder contract, and the
 * only Autobidder messages the SDK serializes.
 *
 * The deploy and the co-signed writes (`ReplaceDomains`, `BatchAddDomains`,
 * `UpdateDomain`) are the opposite case: forward those verbatim from
 * `POST /automation/bidder/**\/prepare`.
 */
export class Autobidder {
    /**
     * `BatchRemoveDomainsMessage { queryId: uint64, domains: map<address, Empty> }`
     * (`0xabd00004`).
     *
     * Keys the contract does not track are skipped rather than rejected, so a stale
     * list is safe. The contract's loop is bounded by
     * `AutomationLimits.MAX_DOMAIN_BATCH`; this builder does not enforce that bound
     * (`sdk.tx.automation.bidder.removeDomains` does) so it can reproduce any cell,
     * including the empty-dictionary case.
     */
    static batchRemoveDomainsMessage(domainAddresses: Address[], queryId: number | bigint = 0): Cell {
        return beginCell()
            .storeUint(OpCodes.AUTOBIDDER_BATCH_REMOVE_DOMAINS, 32)
            .storeUint(queryId, 64)
            .storeDict(buildAddressSetDictionary(domainAddresses), Dictionary.Keys.Address(), emptyDictionaryValue())
            .endCell();
    }

    /**
     * `WithdrawMessage { queryId: uint64, amount: coins }` (`0xabd00005`).
     *
     * `amount === 0n` withdraws the ENTIRE balance with no storage cushion retained,
     * which is the documented way to drain a contract you are done with. Any other
     * value is checked against the cushion on chain and bounces if it is too large.
     */
    static withdrawMessage(amount: bigint, queryId: number | bigint = 0): Cell {
        return beginCell()
            .storeUint(OpCodes.AUTOBIDDER_WITHDRAW, 32)
            .storeUint(queryId, 64)
            .storeCoins(amount)
            .endCell();
    }

    /**
     * `ClaimNftMessage { queryId: uint64, nftAddress: address, forwardAmount: coins = 1 }`
     * (`0xabd00006`).
     *
     * Rescues a won domain the contract still holds. `forwardAmount` is the TEP-62
     * forward value of the resulting transfer and defaults to the contract's own
     * default of 1 nanoton.
     */
    static claimNftMessage(nftAddress: Address, forwardAmount: bigint = 1n, queryId: number | bigint = 0): Cell {
        return beginCell()
            .storeUint(OpCodes.AUTOBIDDER_CLAIM_NFT, 32)
            .storeUint(queryId, 64)
            .storeAddress(nftAddress)
            .storeCoins(forwardAmount)
            .endCell();
    }

    /**
     * @param autobidderAddress `bidder.address` on `GET /automation/bidder`.
     * @param value `wallet_messages.user_message_value` on
     *   `GET /automation/bidder/config` (`AUTO_BID_USER_MESSAGE_GAS`).
     */
    static getBatchRemoveDomainsMessageInfo(
        autobidderAddress: Address,
        domainAddresses: Address[],
        value: bigint,
        queryId: number | bigint = 0
    ): MessageInfo {
        return new MessageInfo(autobidderAddress, value, Autobidder.batchRemoveDomainsMessage(domainAddresses, queryId));
    }

    /**
     * @param autobidderAddress `bidder.address` on `GET /automation/bidder`.
     * @param value `wallet_messages.user_message_value` on
     *   `GET /automation/bidder/config` (`AUTO_BID_USER_MESSAGE_GAS`).
     */
    static getWithdrawMessageInfo(
        autobidderAddress: Address,
        amount: bigint,
        value: bigint,
        queryId: number | bigint = 0
    ): MessageInfo {
        return new MessageInfo(autobidderAddress, value, Autobidder.withdrawMessage(amount, queryId));
    }

    /**
     * @param autobidderAddress `bidder.address` on `GET /automation/bidder`.
     * @param value **`bidder.claim_nft_value` on `GET /automation/bidder`** -- computed
     *   for THIS contract from its domain count and balance. NOT
     *   `wallet_messages.claim_nft_value` on `GET /automation/bidder/config`,
     *   which is a flat number sized for a drained contract tracking zero domains and
     *   under-covers past roughly 58 tracked domains; an under-attached `ClaimNft`
     *   strands the very NFT it was meant to rescue.
     */
    static getClaimNftMessageInfo(
        autobidderAddress: Address,
        nftAddress: Address,
        value: bigint,
        forwardAmount: bigint = 1n,
        queryId: number | bigint = 0
    ): MessageInfo {
        return new MessageInfo(autobidderAddress, value, Autobidder.claimNftMessage(nftAddress, forwardAmount, queryId));
    }
}

/**
 * Tolk's `Empty {}` -- a zero-bit dictionary value, which is how both automation
 * contracts model a set. Mirrors the server's own set encoding, which stores the value slice verbatim.
 */
export function emptyDictionaryValue(): DictionaryValue<null> {
    return {
        serialize: () => undefined,
        parse: () => null
    };
}

/**
 * `map<address, Empty>` -- 267-bit `addr_std` keys, zero-bit values.
 *
 * `Dictionary.Keys.Address()` serializes a key as `beginCell().storeAddress(a)` read
 * back as a 267-bit uint, which is the same key encoding the server uses.
 */
export function buildAddressSetDictionary(addresses: Address[]): Dictionary<Address, null> {
    const dictionary = Dictionary.empty<Address, null>(Dictionary.Keys.Address(), emptyDictionaryValue());
    for (const address of addresses) {
        dictionary.set(address, null);
    }
    return dictionary;
}
