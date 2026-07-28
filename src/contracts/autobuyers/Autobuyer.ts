import type { Address, Cell } from '@ton/core';
import { beginCell } from '@ton/core';

import { MessageInfo } from '../imports/DefaultContract';
import { OpCodes } from '../imports/constants';

/**
 * The one UNSIGNED, sender-authenticated internal of the Autobuyer contract.
 *
 * `WithdrawNft` (`0x91000002`) lives on {@link ProxyVerifier}, not here. Deploy,
 * `UpdateTree` and `UpdateConfig` are backend-signed: forward those verbatim from
 * `POST /automation/buyer/**\/prepare`.
 */
export class Autobuyer {
    /**
     * `WithdrawInternalMessage { queryId: uint64, amount: coins }` (`0xab000004`,
     * the contract's message schema).
     *
     * `amount === 0n` withdraws everything minus the storage reserve. A non-zero
     * amount is asserted on chain against the balance minus the storage reserve the contract must retain
     *  and bounces if it does not fit, so prefer `0n` unless
     * you are deliberately leaving the contract funded.
     */
    static withdrawMessage(amount: bigint, queryId: number | bigint = 0): Cell {
        return beginCell()
            .storeUint(OpCodes.AUTOBUYER_WITHDRAW_INTERNAL, 32)
            .storeUint(queryId, 64)
            .storeCoins(amount)
            .endCell();
    }

    /**
     * @param autobuyerAddress `buyer.address` on `GET /automation/buyer`.
     * @param value `AUTO_BUY_USER_MESSAGE_GAS`, published as
     *   `wallet_messages.user_message_value` on `GET /automation/buyer/config`. It covers
     *   this handler's compute only -- the outbound is sent carry-all-balance /
     *   pay-fees-separately, so the withdrawn value and its forward fee come off the
     *   Autobuyer's own balance.
     */
    static getWithdrawMessageInfo(
        autobuyerAddress: Address,
        amount: bigint,
        value: bigint,
        queryId: number | bigint = 0
    ): MessageInfo {
        return new MessageInfo(autobuyerAddress, value, Autobuyer.withdrawMessage(amount, queryId));
    }
}
