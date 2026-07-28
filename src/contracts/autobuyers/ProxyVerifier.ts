import type { Address, Cell } from '@ton/core';
import { beginCell } from '@ton/core';

import { MessageInfo } from '../imports/DefaultContract';
import { OpCodes } from '../imports/constants';

/**
 * The user's NFT-rescue message on a **ProxyVerifier** -- the contract that holds an NFT
 * between purchase and settlement. The Autobuyer never owns one.
 *
 * Rescues **untracked** NFTs too: tracking is not checked, so it is the wrong
 * precondition to test. Authenticated by sender = proxy owner.
 *
 * The whole TEP-62 transfer plus `forwardAmount` is funded from the value attached to
 * THIS message; neither the Autobidder's user-message gas nor the Autobuyer's withdraw
 * value sizes it.
 */
export class ProxyVerifier {
    /**
     * `WithdrawNftMessage { queryId: uint64, nftAddress: address, forwardAmount: coins = 1 }`
     * (`0x91000002`).
     *
     * Byte-identical in shape to the Autobidder's `ClaimNft` apart from the opcode.
     */
    static withdrawNftMessage(nftAddress: Address, forwardAmount: bigint = 1n, queryId: number | bigint = 0): Cell {
        return beginCell()
            .storeUint(OpCodes.PROXY_WITHDRAW_NFT, 32)
            .storeUint(queryId, 64)
            .storeAddress(nftAddress)
            .storeCoins(forwardAmount)
            .endCell();
    }

    /**
     * @param proxyAddress **The ProxyVerifier that currently owns the NFT** -- a value
     *   of `buyer.proxy_verifiers` on `GET /automation/buyer`. Never the Autobuyer
     *   address: the Autobuyer's message union does not contain this opcode, so such a
     *   message is dropped and the attached value is lost to storage.
     *   `sdk.tx.automation.buyer.withdrawNft` resolves and verifies this for you.
     * @param value Sized for a full TEP-62 transfer plus `forwardAmount`, because the
     *   proxy forwards this message's remaining value rather than spending its own
     *   balance.
     */
    static getWithdrawNftMessageInfo(
        proxyAddress: Address,
        nftAddress: Address,
        value: bigint,
        forwardAmount: bigint = 1n,
        queryId: number | bigint = 0
    ): MessageInfo {
        return new MessageInfo(proxyAddress, value, ProxyVerifier.withdrawNftMessage(nftAddress, forwardAmount, queryId));
    }
}
