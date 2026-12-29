import { Address, Cell, Dictionary, TupleReader, beginCell } from '@ton/core';
import type { TupleItem } from '@ton/core';
import { TonClient4 } from '@ton/ton';
import { describe, expect, it } from 'vitest';

import { createWebdomSdk } from '../src';
import type { TonConnectMessage } from '../src';
import {
    DomainSwapDeployData,
    deployInfoValueParser,
    promotionPricesValueParser,
    subscriptionInfoValueParser
} from '../src/contracts/Marketplace';
import { TEST_ADDRESS, jsonResponse } from './helpers';

const WEB3_WALLET = 'EQA_Au61onx7O5q1C2Q92S2bMaEL5v96HAYH4fjms1NIERVE';

/** A client whose marketplace sells level 1 at the given prices (period in seconds -> WEB3 units). */
function marketplaceClient(prices: Record<number, bigint>): TonClient4 {
    const plans = Dictionary.empty(Dictionary.Keys.Uint(32), Dictionary.Values.BigUint(64));
    for (const [period, price] of Object.entries(prices)) {
        plans.set(Number(period), price);
    }
    const subscriptions = Dictionary.empty(Dictionary.Keys.Uint(8), subscriptionInfoValueParser()).set(1, plans);

    const address: TupleItem = { type: 'slice', cell: beginCell().storeAddress(Address.parse(TEST_ADDRESS)).endCell() };
    const zero: TupleItem = { type: 'int', value: 0n };
    const dict = (value: Dictionary<number, any>): TupleItem => ({
        type: 'cell',
        cell: beginCell().storeDictDirect(value).endCell()
    });
    const deployInfos = Dictionary.empty(Dictionary.Keys.Uint(32), deployInfoValueParser())
        .set(1, { code: Cell.EMPTY, deployFee: 0n, otherData: DomainSwapDeployData.fromConfig(0n, 600) });
    const promotionPrices = Dictionary.empty(Dictionary.Keys.Uint(32), promotionPricesValueParser())
        .set(259200, { hotPrice: 217000n, coloredPrice: 435000n });
    const storage: TupleItem[] = [
        address, zero, dict(deployInfos), { type: 'null' }, dict(subscriptions),
        zero, address, address, zero, { type: 'null' }, dict(promotionPrices)
    ];

    const client = new TonClient4({ endpoint: 'https://ton.invalid' });
    client.getLastBlock = async () => ({ last: { seqno: 1 } }) as any;
    client.runMethod = async (_seqno, _address, method) => {
        const result: TupleItem[] = method === 'get_wallet_address'
            ? [{ type: 'slice', cell: beginCell().storeAddress(Address.parse(WEB3_WALLET)).endCell() }]
            : storage;
        return { exitCode: 0, result, reader: new TupleReader(result) } as any;
    };
    return client;
}

function readJettonTransfer(message: TonConnectMessage) {
    const body = Cell.fromBase64(message.payload!).beginParse();
    expect(body.loadUint(32)).toBe(0x0f8a7ea5);
    const transfer = {
        queryId: body.loadUint(64),
        jettonAmount: body.loadCoins(),
        destination: body.loadAddress().toString(),
        responseAddress: body.loadAddress().toString(),
        customPayload: body.loadBit(),
        forwardTonAmount: body.loadCoins()
    };
    return { ...transfer, payload: body.loadBit() ? body.loadRef().beginParse() : body };
}

describe('transaction namespaces', () => {
    it('uses instance contract addresses for marketplace transactions', async () => {
        const customMarketplace = Address.parse(TEST_ADDRESS);
        const sdk = createWebdomSdk({
            contracts: {
                marketplace: customMarketplace
            }
        });

        const transaction = await sdk.tx.marketplace.moveUpSale({
            userAddress: TEST_ADDRESS,
            web3WalletAddress: TEST_ADDRESS,
            saleAddress: TEST_ADDRESS,
            price: 10n
        });

        expect(transaction.messages).toHaveLength(1);
        expect(readJettonTransfer(transaction.messages[0]!).destination).toBe(customMarketplace.toString());
        expect(transaction.meta?.kind).toBe('MoveUpSale');
    });

    it('buys a subscription with WEB3 at the price the contract holds', async () => {
        const sdk = createWebdomSdk({ tonClient: marketplaceClient({ 2592000: 2174000n, 31622400: 21738000n }) });

        const transaction = await sdk.tx.marketplace.buySubscription({
            userAddress: TEST_ADDRESS,
            subscriptionLevel: 1,
            subscriptionPeriod: 31622400,
            queryId: 7
        });

        expect(transaction).toMatchObject({ queryId: 7, meta: { kind: 'BuySubscription' } });
        expect(transaction.messages).toHaveLength(1);
        expect(transaction.messages[0]).toMatchObject({ address: WEB3_WALLET, amount: '150000000' });

        const transfer = readJettonTransfer(transaction.messages[0]!);
        expect(transfer).toMatchObject({
            queryId: 7,
            jettonAmount: 21738000n,
            destination: sdk.context.contracts.marketplace.toString(),
            responseAddress: TEST_ADDRESS,
            forwardTonAmount: 100000000n // the marketplace refuses less
        });
        expect(transfer.payload.loadUint(32)).toBe(0xd5518b6b);
        expect(transfer.payload.loadUint(8)).toBe(1);
        expect(transfer.payload.loadUint(32)).toBe(31622400);
        expect(transfer.payload.remainingBits).toBe(0);
    });

    it('uses the given subscription price and WEB3 wallet without touching the network', async () => {
        const sdk = createWebdomSdk();

        const transaction = await sdk.tx.marketplace.buySubscription({
            userAddress: TEST_ADDRESS,
            web3WalletAddress: WEB3_WALLET,
            subscriptionLevel: 1,
            subscriptionPeriod: 2592000,
            subscriptionPrice: 2174000n
        });

        expect(transaction.messages[0]?.address).toBe(WEB3_WALLET);
        expect(readJettonTransfer(transaction.messages[0]!).jettonAmount).toBe(2174000n);
    });

    it('names the plans on sale when the asked one does not exist', async () => {
        const sdk = createWebdomSdk({ tonClient: marketplaceClient({ 2592000: 2174000n }) });

        await expect(
            sdk.tx.marketplace.buySubscription({ userAddress: TEST_ADDRESS, subscriptionLevel: 1, subscriptionPeriod: 30 })
        ).rejects.toThrow('no subscription of level 1 for 30 seconds. It sells: level 1 for 2592000 seconds');
    });

    it('loads deal pricing through the instance api for purchase builders', async () => {
        const sdk = createWebdomSdk({
            fetch: async () =>
                jsonResponse({
                    success: true,
                    meta: {
                        request_id: 'req-deal'
                    },
                    data: {
                        address: TEST_ADDRESS,
                        domain_names: ['gold.ton'],
                        pricing: {
                            price: {
                                amount: '1500000000',
                                currency: 'TON'
                            }
                        }
                    }
                })
        });

        const transaction = await sdk.tx.sales.purchaseTonSimple({
            saleAddress: TEST_ADDRESS
        });

        expect(transaction.messages[0]?.address).toBe(TEST_ADDRESS);
        expect(transaction.messages[0]?.amount).toBe('1676000000');
        expect(transaction.meta?.kind).toBe('PurchaseTonSimpleSale');
    });

    it('fetches marketplace config once for deployDomainSwap when both values are omitted', async () => {
        let configRequests = 0;
        const sdk = createWebdomSdk({
            fetch: async (input) => {
                const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

                if (url.endsWith('/marketplace/config')) {
                    configRequests += 1;
                    return jsonResponse({
                        success: true,
                        meta: {
                            request_id: 'req-marketplace-config'
                        },
                        data: {
                            deploy_configs: {
                                multiple_domain_swap: {
                                    deploy_fee: {
                                        amount: '1500000000',
                                        currency: 'TON'
                                    },
                                    completion_commission: {
                                        amount: '200000000',
                                        currency: 'TON'
                                    }
                                }
                            }
                        }
                    });
                }

                throw new Error(`Unexpected fetch URL: ${url}`);
            }
        });

        const transaction = await sdk.tx.swaps.deployDomainSwap({
            leftDomainAddresses: [TEST_ADDRESS],
            leftPaymentTotal: 1n,
            rightOwnerAddress: TEST_ADDRESS,
            rightDomainAddresses: [TEST_ADDRESS],
            rightPaymentTotal: 2n,
            validUntil: 1_700_000_000
        });

        expect(configRequests).toBe(1);
        expect(transaction.messages).toHaveLength(1);
        expect(transaction.meta?.kind).toBe('DeployDomainSwap');
    });

    it('loads marketplace completion commission for TON offers when omitted', async () => {
        let configRequests = 0;
        const sdk = createWebdomSdk({
            fetch: async (input) => {
                const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

                if (url.endsWith('/marketplace/config')) {
                    configRequests += 1;
                    return jsonResponse({
                        success: true,
                        meta: {
                            request_id: 'req-marketplace-config'
                        },
                        data: {
                            deploy_configs: {
                                ton_simple_offer: {
                                    deploy_fee: {
                                        amount: '1500000000',
                                        currency: 'TON'
                                    },
                                    completion_commission: {
                                        amount: '200000000',
                                        currency: 'TON'
                                    }
                                }
                            }
                        }
                    });
                }

                throw new Error(`Unexpected fetch URL: ${url}`);
            }
        });

        const transaction = await sdk.tx.offers.deployTonSimple({
            sellerAddress: TEST_ADDRESS,
            domainName: 'gold.ton',
            price: 1_000_000_000n,
            validUntil: 1_700_000_000
        });

        expect(configRequests).toBe(1);
        expect(transaction.messages).toHaveLength(1);
        expect(transaction.meta?.kind).toBe('DeployTonSimpleOffer');
    });
});
