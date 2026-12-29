import type { AddressLike } from '../config';
import { Marketplace } from '../contracts';
import type { TxContext } from './shared';
import { parseAddress, prepareSingle, resolveJettonWalletAddress } from './shared';

/**
 * The plan's price as the contract holds it now. It follows the WEB3 rate, and a payment of any
 * other amount comes back.
 */
async function resolveSubscriptionPrice(context: TxContext, level: number, period: number): Promise<bigint> {
    const tonClient = context.getTonClient();
    const { last } = await tonClient.getLastBlock();
    const { subscriptionsInfo } = await tonClient
        .openAt(last.seqno, Marketplace.createFromAddress(context.contracts.marketplace))
        .getStorageData();

    const price = subscriptionsInfo?.get(level)?.get(period);
    if (price === undefined) {
        const plans = [...(subscriptionsInfo ?? [])].flatMap(([planLevel, prices]) =>
            prices.keys().map((planPeriod) => `level ${planLevel} for ${planPeriod} seconds`)
        );
        throw new Error(
            `The marketplace has no subscription of level ${level} for ${period} seconds. It sells: ${plans.join(', ') || 'none'}`
        );
    }
    return price;
}

export function createMarketplaceTransactions(context: TxContext) {
    return {
        async moveUpSale(args: {
            userAddress: AddressLike;
            web3WalletAddress?: AddressLike;
            price: bigint;
            saleAddress: AddressLike;
            queryId?: number;
        }) {
            const web3WalletAddress = await resolveJettonWalletAddress({
                context,
                userAddress: args.userAddress,
                jettonWalletAddress: args.web3WalletAddress,
                currency: 'WEB3'
            });
            return prepareSingle(
                'MoveUpSale',
                Marketplace.getMoveUpSaleMessageInfo(
                    parseAddress(args.userAddress),
                    web3WalletAddress,
                    args.price,
                    parseAddress(args.saleAddress),
                    args.queryId ?? 0,
                    context.contracts.marketplace
                ),
                {
                    queryId: args.queryId,
                    contractAddress: args.saleAddress
                }
            );
        },

        async makeHotSale(args: {
            userAddress: AddressLike;
            web3WalletAddress?: AddressLike;
            price: bigint;
            saleAddress: AddressLike;
            period: number;
            queryId?: number;
        }) {
            const web3WalletAddress = await resolveJettonWalletAddress({
                context,
                userAddress: args.userAddress,
                jettonWalletAddress: args.web3WalletAddress,
                currency: 'WEB3'
            });
            return prepareSingle(
                'MakeHotSale',
                Marketplace.getMakeHotMessageInfo(
                    parseAddress(args.userAddress),
                    web3WalletAddress,
                    args.price,
                    parseAddress(args.saleAddress),
                    args.period,
                    args.queryId ?? 0,
                    context.contracts.marketplace
                ),
                {
                    queryId: args.queryId,
                    contractAddress: args.saleAddress
                }
            );
        },

        async makeColoredSale(args: {
            userAddress: AddressLike;
            web3WalletAddress?: AddressLike;
            price: bigint;
            saleAddress: AddressLike;
            period: number;
            queryId?: number;
        }) {
            const web3WalletAddress = await resolveJettonWalletAddress({
                context,
                userAddress: args.userAddress,
                jettonWalletAddress: args.web3WalletAddress,
                currency: 'WEB3'
            });
            return prepareSingle(
                'MakeColoredSale',
                Marketplace.getMakeColoredMessageInfo(
                    parseAddress(args.userAddress),
                    web3WalletAddress,
                    args.price,
                    parseAddress(args.saleAddress),
                    args.period,
                    args.queryId ?? 0,
                    context.contracts.marketplace
                ),
                {
                    queryId: args.queryId,
                    contractAddress: args.saleAddress
                }
            );
        },

        /** A subscription is paid in WEB3. Without `subscriptionPrice` the price is read from the contract. */
        async buySubscription(args: {
            userAddress: AddressLike;
            web3WalletAddress?: AddressLike;
            subscriptionLevel: number;
            /** Seconds, as the contract keys its plans: 2592000 for a month, 31622400 for a year. */
            subscriptionPeriod: number;
            /** WEB3 base units (3 decimals). */
            subscriptionPrice?: bigint;
            queryId?: number;
        }) {
            const [web3WalletAddress, price] = await Promise.all([
                resolveJettonWalletAddress({
                    context,
                    userAddress: args.userAddress,
                    jettonWalletAddress: args.web3WalletAddress,
                    currency: 'WEB3'
                }),
                args.subscriptionPrice ?? resolveSubscriptionPrice(context, args.subscriptionLevel, args.subscriptionPeriod)
            ]);
            const queryId = args.queryId ?? 0;
            return prepareSingle(
                'BuySubscription',
                Marketplace.getBuySubscriptionMessageInfo(
                    parseAddress(args.userAddress),
                    web3WalletAddress,
                    price,
                    args.subscriptionLevel,
                    args.subscriptionPeriod,
                    queryId,
                    context.contracts.marketplace
                ),
                { queryId }
            );
        }
    };
}
