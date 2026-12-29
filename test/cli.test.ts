import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { TonClient4 } from '@ton/ton';
import { describe, expect, it } from 'vitest';

import { runCli } from '../src/cli';
import { resolveSdkOptions } from '../src/cli-lib/runtime/config';
import { prepareCommandInput } from '../src/cli-lib/runtime/input';
import { resolveCliCommand } from '../src/cli-lib/registry';
import { TEST_ADDRESS, TEST_PRIVATE_KEY, TEST_PUBLIC_KEY, jsonResponse, trackTempPath } from './helpers';

const CATALOG_COMMAND_CASES = [
    {
        name: 'find-available-labels',
        args: ['find-available-labels', '--regex', '^[a-z]{4}$', '--limit', '2', '--has-letter', 'true'],
        expectedUrl: 'https://api.webdom.market/api/agent/v1/catalog/domains/available-labels?regex=%5E%5Ba-z%5D%7B4%7D%24&limit=2&has_letter=true',
        response: {
            success: true,
            meta: { request_id: 'req-available-labels', api_version: '2026-03-22' },
            page_info: {
                next_cursor: 'cursor-available-2',
                has_more: true
            },
            data: {
                items: [
                    {
                        label: 'ably',
                        category: 'Business',
                        tags: ['eth_minted', 'top_100_web2']
                    },
                    {
                        label: 'atom',
                        category: null,
                        tags: []
                    }
                ],
                filter_options: {
                    tags: [
                        { value: 'eth_minted', label: '.eth minted' },
                        { value: 'top_100_web2', label: 'TOP-100 WEB2' }
                    ],
                    categories: ['Business']
                }
            }
        },
        assertOutput(output: any) {
            expect(output.items).toEqual([
                { label: 'ably', category: 'Business', tags: ['eth_minted', 'top_100_web2'] },
                { label: 'atom', category: null, tags: [] }
            ]);
            expect(output.labels).toEqual(['ably', 'atom']);
            expect(output.filterOptions).toEqual({
                tags: [
                    { value: 'eth_minted', label: '.eth minted' },
                    { value: 'top_100_web2', label: 'TOP-100 WEB2' }
                ],
                categories: ['Business']
            });
            expect(output.pageInfo.nextCursor).toBe('cursor-available-2');
            expect(output.pageInfo.hasMore).toBe(true);
        }
    }
] as const;

const ANALYTICS_AND_MARKETPLACE_COMMAND_CASES = [
    {
        name: 'analytics.market-overview',
        args: ['analytics.market-overview', '--domain-zone', 'ton'],
        expectedUrl: 'https://api.webdom.market/api/agent/v1/analytics/market/overview?domain_zone=ton',
        response: {
            success: true,
            meta: { request_id: 'req-market-overview', api_version: '2026-03-22' },
            data: {
                snapshot_updated_at: '2026-03-22T00:00:00Z',
                domains_count: 1200,
                domains_owners: 512,
                domains_statuses: {
                    expired: 5,
                    expiring_in_1_day: 7,
                    expiring_in_7_days: 20,
                    not_for_sale: 880,
                    on_auction: 40,
                    on_sale: 315
                }
            }
        },
        assertOutput(output: any) {
            expect(output.domains_count).toBe(1200);
            expect(output.domains_statuses.on_sale).toBe(315);
        }
    },
    {
        name: 'analytics.market-charts',
        args: ['analytics.market-charts', '--domain-zone', 'ton'],
        expectedUrl: 'https://api.webdom.market/api/agent/v1/analytics/market/charts?domain_zone=ton',
        response: {
            success: true,
            meta: { request_id: 'req-market-charts', api_version: '2026-03-22' },
            data: {
                snapshot_updated_at: '2026-03-22T00:00:00Z',
                domains_length: {
                    '3': {
                        total_count: 10,
                        on_sale_count: 2,
                        floor_price_ton: 150,
                        average_price_ton: 210
                    }
                },
                primary_sales_count: { TON: 10, USDT: 0, WEB3: 0 },
                primary_sales_volume: { TON: 1000, USDT: 0, WEB3: 0 },
                secondary_sales_count: { TON: 5, USDT: 1, WEB3: 0 },
                secondary_sales_volume: { TON: 250, USDT: 40, WEB3: 0 },
                sales_count_in_7_days: { TON: 2, USDT: 0, WEB3: 0 },
                sales_count_in_30_days: { TON: 4, USDT: 0, WEB3: 0 },
                sales_count_in_60_days: { TON: 6, USDT: 1, WEB3: 0 },
                sales_count_in_90_days: { TON: 8, USDT: 1, WEB3: 0 },
                sales_count_in_1_year: { TON: 15, USDT: 1, WEB3: 0 },
                sales_volume_in_7_days: { TON: 30, USDT: 0, WEB3: 0 },
                sales_volume_in_30_days: { TON: 65, USDT: 0, WEB3: 0 },
                sales_volume_in_60_days: { TON: 125, USDT: 40, WEB3: 0 },
                sales_volume_in_90_days: { TON: 200, USDT: 40, WEB3: 0 },
                sales_volume_in_1_year: { TON: 1250, USDT: 40, WEB3: 0 },
                sales_history: { TON: [], USDT: [], WEB3: [] },
                mints_count_in_7_days: { TON: 1, USDT: 0, WEB3: 0 },
                mints_count_in_30_days: { TON: 2, USDT: 0, WEB3: 0 },
                mints_count_in_60_days: { TON: 3, USDT: 0, WEB3: 0 },
                mints_count_in_90_days: { TON: 5, USDT: 0, WEB3: 0 },
                mints_count_in_1_year: { TON: 10, USDT: 0, WEB3: 0 },
                mints_volume_in_7_days: { TON: 15, USDT: 0, WEB3: 0 },
                mints_volume_in_30_days: { TON: 30, USDT: 0, WEB3: 0 },
                mints_volume_in_60_days: { TON: 50, USDT: 0, WEB3: 0 },
                mints_volume_in_90_days: { TON: 70, USDT: 0, WEB3: 0 },
                mints_volume_in_1_year: { TON: 1000, USDT: 0, WEB3: 0 },
                mints_history: { TON: [], USDT: [], WEB3: [] }
            }
        },
        assertOutput(output: any) {
            expect(output.domains_length['3'].floor_price_ton).toBe(150);
            expect(output.primary_sales_count.TON).toBe(10);
        }
    },
    {
        name: 'analytics.top-sales',
        args: ['analytics.top-sales', '--domain-zone', 'ton', '--sale-segment', 'secondary', '--limit', '2'],
        expectedUrl: 'https://api.webdom.market/api/agent/v1/analytics/market/top-sales?domain_zone=ton&sale_segment=secondary&limit=2',
        response: {
            success: true,
            meta: { request_id: 'req-top-sales', api_version: '2026-03-22' },
            data: {
                items: [
                    {
                        domain_name: 'gold.ton',
                        currency: 'TON',
                        price_native: {
                            amount: '250000000000',
                            amount_decimal: '250',
                            decimals: 9,
                            currency: 'TON'
                        },
                        price_ton_normalized: '250000000000',
                        price_usdt_normalized: '50000000000',
                        price_web3_normalized: null,
                        seller_address: TEST_ADDRESS,
                        seller_nickname: 'seller',
                        buyer_address: TEST_ADDRESS,
                        buyer_nickname: 'buyer',
                        tx_hash: 'hash-1',
                        tx_timestamp: '2026-03-22T00:00:00Z'
                    }
                ],
                limit: 2,
                offset: 0,
                snapshot_updated_at: '2026-03-22T00:00:00Z',
                total_results: 1
            }
        },
        assertOutput(output: any) {
            expect(output.items[0].domain_name).toBe('gold.ton');
            expect(output.total_results).toBe(1);
        }
    },
    {
        name: 'analytics.user-rankings',
        args: ['analytics.user-rankings', '--rating', 'total_purchases_volume', '--limit', '2'],
        expectedUrl: 'https://api.webdom.market/api/agent/v1/analytics/users/rankings?rating=total_purchases_volume&limit=2',
        response: {
            success: true,
            meta: { request_id: 'req-user-rankings', api_version: '2026-03-22' },
            data: {
                generated_at: '2026-03-22T00:00:00Z',
                items: [
                    {
                        rating_value: 420,
                        user: {
                            address: TEST_ADDRESS,
                            avatar_url: null,
                            last_linked_domain: 'gold.ton',
                            link: 'https://webdom.market/u/gold',
                            nickname: 'gold-holder',
                            stats: {
                                domains_count: 4,
                                primary_purchase_volume: null,
                                primary_purchases_count: 1,
                                sales_count: 2,
                                secondary_purchase_volume: null,
                                secondary_purchases_count: 1,
                                total_sale_volume: null
                            }
                        }
                    }
                ]
            }
        },
        assertOutput(output: any) {
            expect(output.items[0].rating_value).toBe(420);
            expect(output.items[0].user.nickname).toBe('gold-holder');
        }
    },
    {
        name: 'analytics.jetton-prices',
        args: ['analytics.jetton-prices'],
        expectedUrl: 'https://api.webdom.market/api/agent/v1/analytics/prices/jettons',
        response: {
            success: true,
            meta: { request_id: 'req-jetton-prices', api_version: '2026-03-22' },
            data: {
                generated_at: '2026-03-22T00:00:00Z',
                source_timestamp: '2026-03-21T23:59:00Z',
                usdt_price_ton: 0.32,
                web3_price_ton: 1.75
            }
        },
        assertOutput(output: any) {
            expect(output.usdt_price_ton).toBe(0.32);
            expect(output.web3_price_ton).toBe(1.75);
        }
    },
    {
        name: 'marketplace.config',
        args: ['marketplace.config'],
        expectedUrl: 'https://api.webdom.market/api/agent/v1/marketplace/config',
        response: {
            success: true,
            meta: { request_id: 'req-marketplace-config', api_version: '2026-03-22' },
            data: {
                address: TEST_ADDRESS,
                name: 'webdom',
                last_updated_at: '2026-03-22T00:00:00Z',
                deploy_configs: {
                    ton_simple_sale: {
                        alias: 'ton_simple_sale',
                        code_hash: 'code-hash',
                        deploy_function_code_hash: 'deploy-code-hash',
                        deploy_type: 'sale',
                        deploy_fee: {
                            amount: '1500000000',
                            amount_decimal: '1.5',
                            decimals: 9,
                            currency: 'TON'
                        }
                    }
                },
                promotion_prices: {
                    move_up_price: {
                        amount: '1000',
                        amount_decimal: '1',
                        decimals: 3,
                        currency: 'WEB3'
                    },
                    period_prices: {
                        '86400': {
                            hot_price: {
                                amount: '2500',
                                amount_decimal: '2.5',
                                decimals: 3,
                                currency: 'WEB3'
                            },
                            colored_price: {
                                amount: '4000',
                                amount_decimal: '4',
                                decimals: 3,
                                currency: 'WEB3'
                            }
                        }
                    }
                }
            }
        },
        assertOutput(output: any) {
            expect(output.name).toBe('webdom');
            expect(output.deploy_configs.ton_simple_sale.deploy_fee.amount).toBe('1500000000');
            expect(output.promotion_prices.move_up_price.currency).toBe('WEB3');
        }
    }
] as const;

describe('cli', () => {
    it('runs namespaced commands against token storage', async () => {
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'webdom-sdk-'));
        const tokenFile = path.join(tempDir, 'token.txt');
        trackTempPath(tempDir);
        await fs.writeFile(tokenFile, 'cli-token', 'utf8');

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(
            ['auth.token.get', '--token-file', tokenFile],
            {
                stdout: (value) => stdout.push(value),
                stderr: (value) => stderr.push(value)
            }
        );

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        expect(stdout.join('')).toContain('"cli-token"');
    });

    it.each(ANALYTICS_AND_MARKETPLACE_COMMAND_CASES)('covers %s command routing and output', async (testCase) => {
        const seenUrls: string[] = [];
        globalThis.fetch = async (input) => {
            seenUrls.push(String(input));
            return jsonResponse(testCase.response);
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(testCase.args as string[], {
            stdout: (value) => stdout.push(value),
            stderr: (value) => stderr.push(value)
        });

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        expect(seenUrls).toEqual([testCase.expectedUrl]);
        testCase.assertOutput(JSON.parse(stdout.join('')));
    });

    it.each(CATALOG_COMMAND_CASES)('covers %s command routing and output', async (testCase) => {
        const seenUrls: string[] = [];
        globalThis.fetch = async (input) => {
            seenUrls.push(String(input));
            return jsonResponse(testCase.response);
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(testCase.args as string[], {
            stdout: (value) => stdout.push(value),
            stderr: (value) => stderr.push(value)
        });

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        expect(seenUrls).toEqual([testCase.expectedUrl]);
        testCase.assertOutput(JSON.parse(stdout.join('')));
    });

    it('supports scalar json payloads for token helpers', async () => {
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'webdom-sdk-'));
        const tokenFile = path.join(tempDir, 'token.txt');
        trackTempPath(tempDir);

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(
            ['auth.token.set', '--token-file', tokenFile, '--json', '"cli-token"'],
            {
                stdout: (value) => stdout.push(value),
                stderr: (value) => stderr.push(value)
            }
        );

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        expect(stdout.join('')).toContain('null');
        expect(await fs.readFile(tokenFile, 'utf8')).toBe('cli-token');
    });

    it('reads wallet balances through workflow commands', async () => {
        const originalGetLastBlock = TonClient4.prototype.getLastBlock;
        const originalGetAccount = TonClient4.prototype.getAccount;
        const originalRunMethod = TonClient4.prototype.runMethod;

        TonClient4.prototype.getLastBlock = async function () {
            return { last: { seqno: 777 } } as any;
        };
        TonClient4.prototype.getAccount = async function (_seqno, address) {
            const normalized = address.toString();

            if (normalized === TEST_ADDRESS) {
                return {
                    account: {
                        balance: { coins: '2500000000' },
                        state: { type: 'active' }
                    }
                } as any;
            }

            return {
                account: {
                    balance: { coins: '0' },
                    state: { type: 'active' }
                }
            } as any;
        };
        TonClient4.prototype.runMethod = async function (_seqno, address, method) {
            const normalized = address.toString();

            if (method === 'get_wallet_address') {
                if (normalized === 'EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs') {
                    return {
                        reader: {
                            readAddress() {
                                return { toString: () => 'EQAYqo4u7VF0fa4DPAebk4g9lBytj2VFny7pzXR0trjtXQaO' };
                            }
                        }
                    } as any;
                }

                if (normalized === 'EQBtcL4JA-PdPiUkB8utHcqdaftmUSTqdL8Z1EeXePLti_nK') {
                    return {
                        reader: {
                            readAddress() {
                                return { toString: () => 'EQA_Au61onx7O5q1C2Q92S2bMaEL5v96HAYH4fjms1NIERVE' };
                            }
                        }
                    } as any;
                }
            }

            if (method === 'get_wallet_data') {
                if (normalized === 'EQAYqo4u7VF0fa4DPAebk4g9lBytj2VFny7pzXR0trjtXQaO') {
                    return {
                        reader: {
                            readBigNumber() {
                                return 1230000n;
                            }
                        }
                    } as any;
                }

                if (normalized === 'EQA_Au61onx7O5q1C2Q92S2bMaEL5v96HAYH4fjms1NIERVE') {
                    return {
                        reader: {
                            readBigNumber() {
                                return 9876n;
                            }
                        }
                    } as any;
                }
            }

            throw new Error(`Unexpected runMethod ${method} for ${normalized}`);
        };

        try {
            const stdout: string[] = [];
            const stderr: string[] = [];
            const exitCode = await runCli(['get-wallet-balances', '--address', TEST_ADDRESS], {
                stdout: (value) => stdout.push(value),
                stderr: (value) => stderr.push(value)
            });

            expect(exitCode).toBe(0);
            expect(stderr).toEqual([]);

            const output = JSON.parse(stdout.join(''));
            expect(output.owner_address).toBe(TEST_ADDRESS);
            expect(output.ton.amount).toBe('2500000000');
            expect(output.ton.amount_decimal).toBe('2.5');
            expect(output.ton.owner_address).toBeUndefined();
            expect(output.usdt.amount_decimal).toBe('1.23');
            expect(output.web3.amount_decimal).toBe('9.876');
        } finally {
            TonClient4.prototype.getLastBlock = originalGetLastBlock;
            TonClient4.prototype.getAccount = originalGetAccount;
            TonClient4.prototype.runMethod = originalRunMethod;
        }
    });

    it('routes build-sale-tx to the TON sale deploy builder', async () => {
        const command = resolveCliCommand('build-sale-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                user_address: TEST_ADDRESS,
                domain_address: TEST_ADDRESS,
                domain_name: 'gold.ton',
                currency: 'TON',
                price: '1000000000',
                valid_until: '1700000000'
            },
            undefined,
            {}
        );

        const deployTonSimple = async (args: unknown) => ({ route: 'ton-sale', args });
        const deployJettonSimple = async (_args: unknown) => ({ route: 'jetton-sale' });
        const result = await command!.handler({
            tx: {
                sales: {
                    deployTonSimple,
                    deployJettonSimple
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'ton-sale',
            args: {
                userAddress: TEST_ADDRESS,
                domainAddress: TEST_ADDRESS,
                domainName: 'gold.ton',
                price: 1000000000n,
                validUntil: 1700000000,
                autoRenewCooldown: undefined,
                autoRenewIterations: undefined,
                queryId: undefined
            }
        });
    });

    it('routes build-sale-tx to the jetton sale deploy builder for USDT', async () => {
        const command = resolveCliCommand('build-sale-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                user_address: TEST_ADDRESS,
                domain_address: TEST_ADDRESS,
                domain_name: 'gold.ton',
                currency: 'USDT',
                price: '1000000',
                valid_until: '1700000000'
            },
            undefined,
            {}
        );

        const deployJettonSimple = async (args: unknown) => ({ route: 'jetton-sale', args });
        const result = await command!.handler({
            tx: {
                sales: {
                    deployTonSimple: async (_args: unknown) => ({ route: 'ton-sale' }),
                    deployJettonSimple
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'jetton-sale',
            args: {
                userAddress: TEST_ADDRESS,
                domainAddress: TEST_ADDRESS,
                domainName: 'gold.ton',
                price: 1000000n,
                validUntil: 1700000000,
                autoRenewCooldown: undefined,
                autoRenewIterations: undefined,
                queryId: undefined,
                isWeb3: false
            }
        });
    });

    it('routes build-offer-tx to the TON offer deploy builder', async () => {
        const command = resolveCliCommand('build-offer-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                domain_name: 'gold.ton',
                seller_address: TEST_ADDRESS,
                currency: 'TON',
                price: '1000000000',
                valid_until: '1700000000'
            },
            undefined,
            {}
        );

        const deployTonSimple = async (args: unknown) => ({ route: 'ton-offer', args });
        const result = await command!.handler({
            tx: {
                offers: {
                    deployTonSimple,
                    deployJettonSimple: async (_args: unknown) => ({ route: 'jetton-offer' })
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'ton-offer',
            args: {
                domainName: 'gold.ton',
                sellerAddress: TEST_ADDRESS,
                price: 1000000000n,
                validUntil: 1700000000,
                commission: undefined,
                queryId: undefined,
                notifySeller: undefined
            }
        });
    });

    it('requires user_address for jetton offer deployment', async () => {
        const command = resolveCliCommand('build-offer-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                domain_name: 'gold.ton',
                seller_address: TEST_ADDRESS,
                currency: 'USDT',
                price: '1000000',
                valid_until: '1700000000'
            },
            undefined,
            {}
        );

        await expect(command!.handler({
            tx: {
                offers: {
                    deployTonSimple: async (_args: unknown) => ({ route: 'ton-offer' }),
                    deployJettonSimple: async (_args: unknown) => ({ route: 'jetton-offer' })
                }
            }
        } as any, input, { registry: [] })).rejects.toThrow('Missing required parameter "user_address" for command build-offer-tx');
    });

    it('routes build-auction-tx to the jetton auction deploy builder for WEB3', async () => {
        const command = resolveCliCommand('build-auction-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                user_address: TEST_ADDRESS,
                domain_address: TEST_ADDRESS,
                domain_name: 'gold.ton',
                currency: 'WEB3',
                start_time: '1700000000',
                end_time: '1700600000',
                min_bid_value: '1000',
                max_bid_value: '100000',
                min_bid_increment: '5',
                time_increment: '300'
            },
            undefined,
            {}
        );

        const deployJettonSimple = async (args: unknown) => ({ route: 'jetton-auction', args });
        const result = await command!.handler({
            tx: {
                auctions: {
                    deployTonSimple: async (_args: unknown) => ({ route: 'ton-auction' }),
                    deployJettonSimple
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'jetton-auction',
            args: {
                userAddress: TEST_ADDRESS,
                domainAddress: TEST_ADDRESS,
                domainName: 'gold.ton',
                startTime: 1700000000,
                endTime: 1700600000,
                minBidValue: 1000n,
                maxBidValue: 100000n,
                minBidIncrement: 5,
                timeIncrement: 300,
                isDeferred: undefined,
                queryId: undefined,
                isWeb3: true
            }
        });
    });

    it('routes build-renew-domain-tx to direct domain renewal when the domain is not on a deal', async () => {
        const command = resolveCliCommand('build-renew-domain-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                domain_name: 'gold.ton'
            },
            undefined,
            {}
        );

        const renew = async (args: unknown) => ({ route: 'renew-domain', args });
        const result = await command!.handler({
            api: {
                domains: {
                    get: async () => ({
                        address: TEST_ADDRESS,
                        current_sale: null,
                        status: {
                            is_for_sale: false,
                            is_on_primary_auction: false,
                            is_on_secondary_auction: false,
                            is_on_swap_contract: false
                        }
                    })
                }
            },
            tx: {
                domains: {
                    renew
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'renew-domain',
            args: {
                domainAddress: TEST_ADDRESS,
                queryId: undefined
            }
        });
    });

    it('routes build-renew-domain-tx to sale renewal for webdom sales', async () => {
        const command = resolveCliCommand('build-renew-domain-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                domain_name: 'gold.ton',
                query_id: '7'
            },
            undefined,
            {}
        );

        const renewDomains = async (args: unknown) => ({ route: 'renew-sale-domains', args });
        const result = await command!.handler({
            api: {
                domains: {
                    get: async () => ({
                        address: TEST_ADDRESS,
                        current_sale: {
                            address: TEST_ADDRESS,
                            deal_type: 'fix_price_sale'
                        },
                        status: {
                            is_for_sale: true,
                            is_on_primary_auction: false,
                            is_on_secondary_auction: false,
                            is_on_swap_contract: false
                        }
                    })
                },
                deals: {
                    get: async () => ({
                        domain_names: ['gold.ton'],
                        marketplace: {
                            name: 'webdom'
                        },
                        version_index: 4
                    })
                }
            },
            tx: {
                sales: {
                    renewDomains
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'renew-sale-domains',
            args: {
                saleAddress: TEST_ADDRESS,
                domainsNumber: 1,
                queryId: 7,
                isOldContract: true
            }
        });
    });

    it('routes build-renew-domain-tx to auction renewal for webdom auctions', async () => {
        const command = resolveCliCommand('build-renew-domain-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                domain_name: 'gold.ton'
            },
            undefined,
            {}
        );

        const renewDomains = async (args: unknown) => ({ route: 'renew-auction-domains', args });
        const result = await command!.handler({
            api: {
                domains: {
                    get: async () => ({
                        address: TEST_ADDRESS,
                        current_sale: {
                            address: TEST_ADDRESS,
                            deal_type: 'auction'
                        },
                        status: {
                            is_for_sale: false,
                            is_on_primary_auction: false,
                            is_on_secondary_auction: true,
                            is_on_swap_contract: false
                        }
                    })
                },
                deals: {
                    get: async () => ({
                        domain_names: ['gold.ton', 'rare.ton'],
                        marketplace: {
                            name: 'webdom'
                        },
                        version_index: 6
                    })
                }
            },
            tx: {
                auctions: {
                    renewDomains
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'renew-auction-domains',
            args: {
                auctionAddress: TEST_ADDRESS,
                domainsNumber: 2,
                queryId: undefined,
                isOldContract: false
            }
        });
    });

    it('rejects build-renew-domain-tx for external marketplaces', async () => {
        const command = resolveCliCommand('build-renew-domain-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                domain_name: 'gold.ton'
            },
            undefined,
            {}
        );

        await expect(command!.handler({
            api: {
                domains: {
                    get: async () => ({
                        address: TEST_ADDRESS,
                        current_sale: {
                            address: TEST_ADDRESS,
                            deal_type: 'fix_price_sale'
                        },
                        status: {
                            is_for_sale: true,
                            is_on_primary_auction: false,
                            is_on_secondary_auction: false,
                            is_on_swap_contract: false
                        }
                    })
                },
                deals: {
                    get: async () => ({
                        domain_names: ['gold.ton'],
                        marketplace: {
                            name: 'fragment'
                        },
                        version_index: 110
                    })
                }
            },
            tx: {
                sales: {
                    renewDomains: async (_args: unknown) => ({ route: 'renew-sale-domains' })
                }
            }
        } as any, input, { registry: [] })).rejects.toThrow('Unable to renew gold.ton while it is listed on fragment');
    });

    it('routes build-cancel-deal-tx to simple sale cancellation by default', async () => {
        const command = resolveCliCommand('build-cancel-deal-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                deal_type: 'sale',
                deal_address: TEST_ADDRESS
            },
            undefined,
            {}
        );

        const cancel = async (args: unknown) => ({ route: 'cancel-sale', args });
        const result = await command!.handler({
            api: {
                deals: {
                    get: async () => ({
                        domain_names: ['gold.ton'],
                        marketplace: {
                            name: 'webdom'
                        }
                    })
                }
            },
            tx: {
                sales: {
                    cancel,
                    cancelTonMultiple: async (_args: unknown) => ({ route: 'cancel-multiple-sale' })
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'cancel-sale',
            args: {
                saleAddress: TEST_ADDRESS,
                isGetgems: false
            }
        });
    });

    it('routes build-cancel-deal-tx to external sale cancellation for non-webdom marketplaces', async () => {
        const command = resolveCliCommand('build-cancel-deal-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                deal_type: 'sale',
                deal_address: TEST_ADDRESS
            },
            undefined,
            {}
        );

        const cancel = async (args: unknown) => ({ route: 'cancel-sale', args });
        const result = await command!.handler({
            api: {
                deals: {
                    get: async () => ({
                        domain_names: ['gold.ton'],
                        marketplace: {
                            name: 'fragment'
                        }
                    })
                }
            },
            tx: {
                sales: {
                    cancel,
                    cancelTonMultiple: async (_args: unknown) => ({ route: 'cancel-multiple-sale' })
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'cancel-sale',
            args: {
                saleAddress: TEST_ADDRESS,
                isGetgems: true
            }
        });
    });

    it('routes build-cancel-deal-tx to multiple sale cancellation when deal contains multiple domains', async () => {
        const command = resolveCliCommand('build-cancel-deal-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                deal_type: 'sale',
                deal_address: TEST_ADDRESS
            },
            undefined,
            {}
        );

        const cancelTonMultiple = async (args: unknown) => ({ route: 'cancel-multiple-sale', args });
        const result = await command!.handler({
            api: {
                deals: {
                    get: async () => ({
                        domain_names: ['gold.ton', 'web3.ton', 'rare.ton'],
                        marketplace: {
                            name: 'webdom'
                        }
                    })
                }
            },
            tx: {
                sales: {
                    cancel: async (_args: unknown) => ({ route: 'cancel-sale' }),
                    cancelTonMultiple
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'cancel-multiple-sale',
            args: {
                saleAddress: TEST_ADDRESS,
                domainsNumber: 3
            }
        });
    });

    it('routes build-cancel-deal-tx to TON offer cancellation', async () => {
        const command = resolveCliCommand('build-cancel-deal-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                deal_type: 'offer',
                deal_address: TEST_ADDRESS
            },
            undefined,
            {}
        );

        const cancelTonSimple = async (args: unknown) => ({ route: 'cancel-ton-offer', args });
        const result = await command!.handler({
            api: {
                offers: {
                    get: async () => ({
                        pricing: {
                            price: {
                                currency: 'TON'
                            }
                        }
                    })
                }
            },
            tx: {
                offers: {
                    cancelTonSimple,
                    cancelJettonSimple: async (_args: unknown) => ({ route: 'cancel-jetton-offer' })
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'cancel-ton-offer',
            args: {
                offerAddress: TEST_ADDRESS,
                cancellationComment: undefined,
                queryId: undefined
            }
        });
    });

    it('routes build-cancel-deal-tx to jetton offer cancellation for USDT', async () => {
        const command = resolveCliCommand('build-cancel-deal-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                deal_type: 'offer',
                deal_address: TEST_ADDRESS,
                cancellation_comment: 'cancel'
            },
            undefined,
            {}
        );

        const cancelJettonSimple = async (args: unknown) => ({ route: 'cancel-jetton-offer', args });
        const result = await command!.handler({
            api: {
                offers: {
                    get: async () => ({
                        pricing: {
                            price: {
                                currency: 'USDT'
                            }
                        }
                    })
                }
            },
            tx: {
                offers: {
                    cancelTonSimple: async (_args: unknown) => ({ route: 'cancel-ton-offer' }),
                    cancelJettonSimple
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'cancel-jetton-offer',
            args: {
                offerAddress: TEST_ADDRESS,
                cancellationComment: 'cancel',
                queryId: undefined
            }
        });
    });

    it('routes build-cancel-deal-tx to webdom auction stop without getgems flags', async () => {
        const command = resolveCliCommand('build-cancel-deal-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                deal_type: 'auction',
                deal_address: TEST_ADDRESS
            },
            undefined,
            {}
        );

        const stop = async (args: unknown) => ({ route: 'cancel-auction', args });
        const result = await command!.handler({
            api: {
                deals: {
                    get: async () => ({
                        marketplace: {
                            name: 'webdom'
                        }
                    })
                }
            },
            tx: {
                auctions: {
                    stop
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'cancel-auction',
            args: {
                auctionAddress: TEST_ADDRESS,
                isGetgems: false,
                isV4: false
            }
        });
    });

    it('routes build-cancel-deal-tx to external v4 auction stop after on-chain detection', async () => {
        const command = resolveCliCommand('build-cancel-deal-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                deal_type: 'auction',
                deal_address: TEST_ADDRESS
            },
            undefined,
            {}
        );

        const stop = async (args: unknown) => ({ route: 'cancel-auction', args });
        const result = await command!.handler({
            api: {
                deals: {
                    get: async () => ({
                        marketplace: {
                            name: 'fragment'
                        }
                    })
                }
            },
            context: {
                getTonClient: () => ({
                    getLastBlock: async () => ({
                        last: {
                            seqno: 1
                        }
                    }),
                    runMethod: async (_seqno: number, _address: unknown, method: string) => {
                        if (method === 'get_auction_data_v4') {
                            return { exitCode: 0 };
                        }
                        throw new Error(`unexpected method ${method}`);
                    }
                })
            },
            tx: {
                auctions: {
                    stop
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'cancel-auction',
            args: {
                auctionAddress: TEST_ADDRESS,
                isGetgems: true,
                isV4: true
            }
        });
    });

    it('falls back to legacy external auction stop when v4 method returns a non-zero exit code', async () => {
        const command = resolveCliCommand('build-cancel-deal-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                deal_type: 'auction',
                deal_address: TEST_ADDRESS
            },
            undefined,
            {}
        );

        const stop = async (args: unknown) => ({ route: 'cancel-auction', args });
        const result = await command!.handler({
            api: {
                deals: {
                    get: async () => ({
                        marketplace: {
                            name: 'fragment'
                        }
                    })
                }
            },
            context: {
                getTonClient: () => ({
                    getLastBlock: async () => ({
                        last: {
                            seqno: 1
                        }
                    }),
                    runMethod: async (_seqno: number, _address: unknown, method: string) => {
                        if (method === 'get_auction_data_v4') {
                            return { exitCode: 2 };
                        }
                        if (method === 'get_auction_data') {
                            return { exitCode: 0 };
                        }
                        throw new Error(`unexpected method ${method}`);
                    }
                })
            },
            tx: {
                auctions: {
                    stop
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'cancel-auction',
            args: {
                auctionAddress: TEST_ADDRESS,
                isGetgems: true,
                isV4: false
            }
        });
    });

    it('routes build-accept-offer-tx without Telegram username flag', async () => {
        const command = resolveCliCommand('build-accept-offer-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                domain_address: TEST_ADDRESS,
                offer_address: TEST_ADDRESS,
                user_address: TEST_ADDRESS
            },
            undefined,
            {}
        );

        const acceptPurchase = async (args: unknown) => ({ route: 'accept-offer', args });
        const result = await command!.handler({
            tx: {
                offers: {
                    acceptPurchase
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'accept-offer',
            args: {
                domainAddress: TEST_ADDRESS,
                offerAddress: TEST_ADDRESS,
                userAddress: TEST_ADDRESS,
                queryId: undefined
            }
        });
    });

    it('routes build-change-offer-price-tx to TON offer price change', async () => {
        const command = resolveCliCommand('build-change-offer-price-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                offer_address: TEST_ADDRESS,
                commission_rate: '0.05',
                new_price: '2000000000',
                new_valid_until: '1700600000'
            },
            undefined,
            {}
        );

        const changeTonSimplePrice = async (args: unknown) => ({ route: 'change-ton-offer-price', args });
        const result = await command!.handler({
            api: {
                offers: {
                    get: async () => ({
                        pricing: {
                            price: {
                                amount: '1000000000',
                                currency: 'TON'
                            }
                        }
                    })
                }
            },
            tx: {
                offers: {
                    changeTonSimplePrice,
                    changeJettonSimplePrice: async (_args: unknown) => ({ route: 'change-jetton-offer-price' })
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'change-ton-offer-price',
            args: {
                offerAddress: TEST_ADDRESS,
                oldPrice: 1000000000n,
                commissionRate: 0.05,
                newPrice: 2000000000n,
                newValidUntil: 1700600000,
                notifySeller: true,
                queryId: undefined,
                afterCounterproposal: undefined
            }
        });
    });

    it('routes build-change-offer-price-tx to jetton offer price change for USDT', async () => {
        const command = resolveCliCommand('build-change-offer-price-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                offer_address: TEST_ADDRESS,
                user_address: TEST_ADDRESS,
                commission_rate: '0.05',
                new_price: '2000000',
                new_valid_until: '1700600000',
                notify_seller: 'false'
            },
            undefined,
            {}
        );

        const changeJettonSimplePrice = async (args: unknown) => ({ route: 'change-jetton-offer-price', args });
        const result = await command!.handler({
            api: {
                offers: {
                    get: async () => ({
                        pricing: {
                            price: {
                                amount: '1000000',
                                currency: 'USDT'
                            }
                        }
                    })
                }
            },
            tx: {
                offers: {
                    changeTonSimplePrice: async (_args: unknown) => ({ route: 'change-ton-offer-price' }),
                    changeJettonSimplePrice
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'change-jetton-offer-price',
            args: {
                offerAddress: TEST_ADDRESS,
                oldPrice: 1000000n,
                commissionRate: 0.05,
                newPrice: 2000000n,
                newValidUntil: 1700600000,
                notifySeller: false,
                queryId: undefined,
                afterCounterproposal: undefined,
                userAddress: TEST_ADDRESS,
                jettonWalletAddress: undefined
            }
        });
    });

    it('rejects out-of-range commission_rate values for build-change-offer-price-tx', async () => {
        const command = resolveCliCommand('build-change-offer-price-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                offer_address: TEST_ADDRESS,
                commission_rate: '500',
                new_price: '2000000000',
                new_valid_until: '1700600000'
            },
            undefined,
            {}
        );

        await expect(command!.handler({
            api: {
                offers: {
                    get: async () => ({
                        pricing: {
                            price: {
                                amount: '1000000000',
                                currency: 'TON'
                            }
                        }
                    })
                }
            },
            tx: {
                offers: {
                    changeTonSimplePrice: async (_args: unknown) => ({ route: 'change-ton-offer-price' }),
                    changeJettonSimplePrice: async (_args: unknown) => ({ route: 'change-jetton-offer-price' })
                }
            }
        } as any, input, { registry: [] })).rejects.toThrow(
            'commission_rate must be a fraction between 0 and 1 for command build-change-offer-price-tx (for example 0.05 for 5%)'
        );
    });

    it('runs build-change-offer-price-tx end-to-end through runCli', async () => {
        const seenUrls: string[] = [];
        globalThis.fetch = async (input) => {
            const url = String(input);
            seenUrls.push(url);

            if (url.endsWith(`/offers/${TEST_ADDRESS}`)) {
                return jsonResponse({
                    success: true,
                    meta: {
                        request_id: 'req-offer'
                    },
                    data: {
                        pricing: {
                            price: {
                                amount: '1000000000',
                                currency: 'TON'
                            }
                        }
                    }
                });
            }

            throw new Error(`Unexpected fetch url: ${url}`);
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(
            [
                'build-change-offer-price-tx',
                '--offer-address', TEST_ADDRESS,
                '--commission-rate', '0.05',
                '--new-price', '2000000000',
                '--new-valid-until', '1700600000'
            ],
            {
                stdout: (value) => stdout.push(value),
                stderr: (value) => stderr.push(value)
            }
        );

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        expect(seenUrls).toEqual([`https://api.webdom.market/api/agent/v1/offers/${encodeURIComponent(TEST_ADDRESS)}`]);

        const output = JSON.parse(stdout.join(''));
        expect(output.meta.kind).toBe('ChangeTonSimpleOfferPrice');
        expect(output.messages[0].address).toBe(TEST_ADDRESS);
    });

    it('routes build-promote-sale-tx to marketplace move-up', async () => {
        const command = resolveCliCommand('build-promote-sale-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                promotion_type: 'move_up',
                user_address: TEST_ADDRESS,
                sale_address: TEST_ADDRESS
            },
            undefined,
            {}
        );

        const moveUpSale = async (args: unknown) => ({ route: 'move-up-sale', args });
        const result = await command!.handler({
            api: {
                marketplace: {
                    getConfig: async () => ({
                        promotion_prices: {
                            move_up_price: {
                                amount: '1000'
                            },
                            period_prices: {}
                        }
                    })
                }
            },
            tx: {
                marketplace: {
                    moveUpSale
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'move-up-sale',
            args: {
                userAddress: TEST_ADDRESS,
                saleAddress: TEST_ADDRESS,
                price: 1000n,
                web3WalletAddress: undefined,
                queryId: undefined
            }
        });
    });

    it('routes build-promote-sale-tx to marketplace hot promotion', async () => {
        const command = resolveCliCommand('build-promote-sale-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                promotion_type: 'hot',
                user_address: TEST_ADDRESS,
                sale_address: TEST_ADDRESS,
                period: '86400'
            },
            undefined,
            {}
        );

        const makeHotSale = async (args: unknown) => ({ route: 'make-hot-sale', args });
        const result = await command!.handler({
            api: {
                marketplace: {
                    getConfig: async () => ({
                        promotion_prices: {
                            move_up_price: {
                                amount: '1000'
                            },
                            period_prices: {
                                '86400': {
                                    hot_price: {
                                        amount: '2500'
                                    },
                                    colored_price: {
                                        amount: '4000'
                                    }
                                }
                            }
                        }
                    })
                }
            },
            tx: {
                marketplace: {
                    makeHotSale
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'make-hot-sale',
            args: {
                userAddress: TEST_ADDRESS,
                saleAddress: TEST_ADDRESS,
                price: 2500n,
                period: 86400,
                web3WalletAddress: undefined,
                queryId: undefined
            }
        });
    });

    it('routes build-promote-sale-tx to marketplace colored promotion', async () => {
        const command = resolveCliCommand('build-promote-sale-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                promotion_type: 'colored',
                user_address: TEST_ADDRESS,
                sale_address: TEST_ADDRESS,
                period: '86400'
            },
            undefined,
            {}
        );

        const makeColoredSale = async (args: unknown) => ({ route: 'make-colored-sale', args });
        const result = await command!.handler({
            api: {
                marketplace: {
                    getConfig: async () => ({
                        promotion_prices: {
                            move_up_price: {
                                amount: '1000'
                            },
                            period_prices: {
                                '86400': {
                                    hot_price: {
                                        amount: '2500'
                                    },
                                    colored_price: {
                                        amount: '4000'
                                    }
                                }
                            }
                        }
                    })
                }
            },
            tx: {
                marketplace: {
                    makeColoredSale
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'make-colored-sale',
            args: {
                userAddress: TEST_ADDRESS,
                saleAddress: TEST_ADDRESS,
                price: 4000n,
                period: 86400,
                web3WalletAddress: undefined,
                queryId: undefined
            }
        });
    });

    it('requires period for hot and colored sale promotions', async () => {
        const command = resolveCliCommand('build-promote-sale-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                promotion_type: 'hot',
                user_address: TEST_ADDRESS,
                sale_address: TEST_ADDRESS
            },
            undefined,
            {}
        );

        await expect(command!.handler({
            api: {
                marketplace: {
                    getConfig: async () => ({
                        promotion_prices: {
                            move_up_price: {
                                amount: '1000'
                            },
                            period_prices: {}
                        }
                    })
                }
            },
            tx: {
                marketplace: {
                    moveUpSale: async (_args: unknown) => ({}),
                    makeHotSale: async (_args: unknown) => ({}),
                    makeColoredSale: async (_args: unknown) => ({})
                }
            }
        } as any, input, { registry: [] })).rejects.toThrow('Missing required parameter "period" for command build-promote-sale-tx');
    });

    it('rejects build-promote-sale-tx when marketplace config lacks the requested promotion price', async () => {
        const command = resolveCliCommand('build-promote-sale-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                promotion_type: 'colored',
                user_address: TEST_ADDRESS,
                sale_address: TEST_ADDRESS,
                period: '86400'
            },
            undefined,
            {}
        );

        await expect(command!.handler({
            api: {
                marketplace: {
                    getConfig: async () => ({
                        promotion_prices: {
                            move_up_price: {
                                amount: '1000'
                            },
                            period_prices: {
                                '86400': {
                                    hot_price: {
                                        amount: '2500'
                                    }
                                }
                            }
                        }
                    })
                }
            },
            tx: {
                marketplace: {
                    moveUpSale: async (_args: unknown) => ({}),
                    makeHotSale: async (_args: unknown) => ({}),
                    makeColoredSale: async (_args: unknown) => ({})
                }
            }
        } as any, input, { registry: [] })).rejects.toThrow('Unable to determine promotion price for colored:86400');
    });

    it('routes build-buy-subscription-tx to marketplace subscription purchase', async () => {
        const command = resolveCliCommand('build-buy-subscription-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                user_address: TEST_ADDRESS,
                subscription_level: '1',
                subscription_period: '2592000'
            },
            undefined,
            {}
        );

        const buySubscription = async (args: unknown) => ({ route: 'buy-subscription', args });
        const result = await command!.handler({
            tx: {
                marketplace: {
                    buySubscription
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'buy-subscription',
            args: {
                userAddress: TEST_ADDRESS,
                web3WalletAddress: undefined,
                subscriptionLevel: 1,
                subscriptionPeriod: 2592000,
                subscriptionPrice: undefined,
                queryId: undefined
            }
        });
    });

    it('routes automation.bidder-domains and carries counts alongside items', async () => {
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'webdom-sdk-'));
        const tokenFile = path.join(tempDir, 'token.txt');
        trackTempPath(tempDir);
        await fs.writeFile(tokenFile, 'automation-token', 'utf8');

        const seenUrls: string[] = [];
        globalThis.fetch = async (input) => {
            seenUrls.push(String(input));
            return jsonResponse({
                success: true,
                meta: { request_id: 'req-bidder-domains', api_version: '2026-03-22' },
                page_info: { next_cursor: 'cursor-2', has_more: true },
                data: {
                    items: [
                        {
                            domain_address: TEST_ADDRESS,
                            domain_name: 'gold.ton',
                            active: false,
                            inactive_reason: 'auction_address_mismatch',
                            blocked_reason: null
                        }
                    ],
                    counts: { tracked: 61 }
                }
            });
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(
            ['automation.bidder-domains', '--token-file', tokenFile, '--status', 'active', '--limit', '2'],
            {
                stdout: (value) => stdout.push(value),
                stderr: (value) => stderr.push(value)
            }
        );

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        expect(seenUrls).toEqual([
            'https://api.webdom.market/api/agent/v1/automation/bidder/domains?status=active&limit=2'
        ]);

        const output = JSON.parse(stdout.join(''));
        expect(output.counts.tracked).toBe(61);
        expect(output.items[0].inactive_reason).toBe('auction_address_mismatch');
        expect(output.pageInfo.hasMore).toBe(true);
    });

    it('forwards the server-prepared BOC verbatim for build-autobid-add-domains-tx', async () => {
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'webdom-sdk-'));
        const tokenFile = path.join(tempDir, 'token.txt');
        trackTempPath(tempDir);
        await fs.writeFile(tokenFile, 'automation-token', 'utf8');

        const seenUrls: string[] = [];
        const seenBodies: string[] = [];
        let idempotencyKey: string | null = null;
        globalThis.fetch = async (input, init) => {
            seenUrls.push(String(input));
            seenBodies.push(String(init?.body));
            idempotencyKey = init?.headers instanceof Headers ? init.headers.get('Idempotency-Key') : null;

            return jsonResponse({
                success: true,
                meta: { request_id: 'req-add-domains', api_version: '2026-03-22' },
                data: {
                    autobidder_address: TEST_ADDRESS,
                    int_seqno: 7,
                    commission: { amount: '1000000000', decimals: 9, currency: 'TON', amount_decimal: '1' },
                    domains: [{ domain_name: 'gold.ton', max_bid_amount: { amount: '25000000000' } }],
                    expiry: '2026-07-27T10:10:00Z',
                    binding: {
                        wallet_address: TEST_ADDRESS,
                        nonce: { kind: 'int_seqno', value: 7 },
                        expires_at: '2026-07-27T10:10:00Z'
                    },
                    completion: {
                        poll: 'GET /automation/bidder',
                        satisfied_when: 'int_seqno > 7',
                        expires_at: '2026-07-27T10:10:00Z'
                    },
                    transaction_request: {
                        valid_until: 1785000000,
                        messages: [
                            {
                                address: TEST_ADDRESS,
                                amount: { amount: '1050000000', decimals: 9, currency: 'TON', amount_decimal: '1.05' },
                                payload: 'te6ccgEBAQEAAgAAAA==',
                                state_init: null
                            }
                        ]
                    }
                }
            });
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(
            [
                'build-autobid-add-domains-tx',
                '--token-file', tokenFile,
                '--domain', 'gold.ton',
                '--max-bid-amount', '25000000000'
            ],
            {
                stdout: (value) => stdout.push(value),
                stderr: (value) => stderr.push(value)
            }
        );

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        expect(seenUrls).toEqual([
            'https://api.webdom.market/api/agent/v1/automation/bidder/domains/add/prepare'
        ]);
        // The wire body always uses the list form, and the bigint reaches the server as a digit string.
        expect(JSON.parse(seenBodies[0]!)).toEqual({
            domains: [{ domain: 'gold.ton', max_bid_amount: '25000000000' }]
        });
        expect(idempotencyKey).toMatch(/^[0-9a-f-]{36}$/);

        const output = JSON.parse(stdout.join(''));
        expect(output.messages).toEqual([
            {
                address: TEST_ADDRESS,
                amount: '1050000000',
                payload: 'te6ccgEBAQEAAgAAAA=='
            }
        ]);
        expect(output.validUntil).toBe(1785000000);
        expect(output.meta.kind).toBe('AutobidderBatchAddDomains');
        expect(output.prepare.binding.nonce.value).toBe(7);
        expect(output.prepare.completion.poll).toBe('GET /automation/bidder');
    });

    it('puts the domain in the path and omits untouched fields for build-autobid-update-domain-tx', async () => {
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'webdom-sdk-'));
        const tokenFile = path.join(tempDir, 'token.txt');
        trackTempPath(tempDir);
        await fs.writeFile(tokenFile, 'automation-token', 'utf8');

        const seenUrls: string[] = [];
        const seenBodies: string[] = [];
        globalThis.fetch = async (input, init) => {
            seenUrls.push(String(input));
            seenBodies.push(String(init?.body));

            return jsonResponse({
                success: true,
                meta: { request_id: 'req-update-domain' },
                data: {
                    autobidder_address: TEST_ADDRESS,
                    int_seqno: 12,
                    domain_address: TEST_ADDRESS,
                    auction_address: TEST_ADDRESS,
                    expiry: '2026-07-27T10:10:00Z',
                    binding: { wallet_address: TEST_ADDRESS, nonce: { kind: 'int_seqno', value: 12 } },
                    completion: { poll: 'GET /automation/bidder', satisfied_when: 'int_seqno > 12' },
                    transaction_request: {
                        valid_until: 1785000000,
                        messages: [
                            {
                                address: TEST_ADDRESS,
                                amount: { amount: '50000000', decimals: 9, currency: 'TON', amount_decimal: '0.05' },
                                payload: 'te6ccgEBAQEAAgAAAA==',
                                state_init: null
                            }
                        ]
                    }
                }
            });
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(
            [
                'build-autobid-update-domain-tx',
                '--token-file', tokenFile,
                '--domain', 'gold.ton',
                '--max-bid-amount', '40000000000'
            ],
            { stdout: (value) => stdout.push(value), stderr: (value) => stderr.push(value) }
        );

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        // The domain is a PATH segment on this route, not a body field.
        expect(seenUrls).toEqual([
            'https://api.webdom.market/api/agent/v1/automation/bidder/domains/gold.ton/update/prepare'
        ]);
        // The signed payload replaces the whole entry, so anything the caller did not name must be
        // ABSENT from the body -- that is what makes the backend default it to the confirmed value.
        // A `domain` key here would be a 400.
        expect(JSON.parse(seenBodies[0]!)).toEqual({ max_bid_amount: '40000000000' });

        const output = JSON.parse(stdout.join(''));
        expect(output.meta.kind).toBe('AutobidderUpdateDomain');
        expect(output.prepare.binding.nonce.value).toBe(12);
    });

    it('lets build-autobid-replace-domains-tx send an empty set but refuses a missing one', async () => {
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'webdom-sdk-'));
        const tokenFile = path.join(tempDir, 'token.txt');
        trackTempPath(tempDir);
        await fs.writeFile(tokenFile, 'automation-token', 'utf8');

        const seenBodies: string[] = [];
        globalThis.fetch = async (_input, init) => {
            seenBodies.push(String(init?.body));

            return jsonResponse({
                success: true,
                meta: { request_id: 'req-replace' },
                data: {
                    autobidder_address: TEST_ADDRESS,
                    int_seqno: 3,
                    commission: { amount: '0', decimals: 9, currency: 'TON', amount_decimal: '0' },
                    domains: [],
                    new_domains: [],
                    removed_domains: [],
                    stripped_inactive: [],
                    expiry: '2026-07-27T10:10:00Z',
                    binding: { wallet_address: TEST_ADDRESS, nonce: { kind: 'int_seqno', value: 3 } },
                    completion: { poll: 'GET /automation/bidder', satisfied_when: 'int_seqno > 3' },
                    transaction_request: {
                        valid_until: 1785000000,
                        messages: [
                            {
                                address: TEST_ADDRESS,
                                amount: { amount: '50000000', decimals: 9, currency: 'TON', amount_decimal: '0.05' },
                                payload: 'te6ccgEBAQEAAgAAAA==',
                                state_init: null
                            }
                        ]
                    }
                }
            });
        };

        // `--domains '[]'` is the documented way to clear the contract: the empty array has to
        // reach the wire, not be rejected as "no entries" the way the add command rejects it.
        const stdout: string[] = [];
        const clearExit = await runCli(
            ['build-autobid-replace-domains-tx', '--token-file', tokenFile, '--domains', '[]'],
            { stdout: (value) => stdout.push(value), stderr: () => {} }
        );

        expect(clearExit).toBe(0);
        expect(JSON.parse(seenBodies[0]!)).toEqual({ domains: [] });
        expect(JSON.parse(stdout.join('')).meta.kind).toBe('AutobidderReplaceDomains');

        // Omitting --domains entirely is a different thing and must NOT be read as "no change":
        // the API treats a missing key as a 400, and the two are one keystroke apart.
        const stderr: string[] = [];
        const missingExit = await runCli(
            ['build-autobid-replace-domains-tx', '--token-file', tokenFile],
            { stdout: () => {}, stderr: (value) => stderr.push(value) }
        );

        expect(missingExit).not.toBe(0);
        expect(stderr.join('')).toContain('--domains');
        expect(seenBodies).toHaveLength(1);
    });

    it('composes the nested add_proxy pair for build-autobuy-config-tx and rejects half of it', async () => {
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'webdom-sdk-'));
        const tokenFile = path.join(tempDir, 'token.txt');
        trackTempPath(tempDir);
        await fs.writeFile(tokenFile, 'automation-token', 'utf8');

        const seenBodies: string[] = [];
        globalThis.fetch = async (_input, init) => {
            seenBodies.push(String(init?.body));

            return jsonResponse({
                success: true,
                meta: { request_id: 'req-buyer-config' },
                data: {
                    autobuyer_address: TEST_ADDRESS,
                    commission_factor_bp: 500,
                    limit_time_window: 3600,
                    actions_limit: 60,
                    add_proxy: null,
                    expiry: '2026-07-27T10:10:00Z',
                    binding: { wallet_address: TEST_ADDRESS, nonce: null },
                    completion: { poll: 'GET /automation/buyer', satisfied_when: 'commission_factor_bp == 500' },
                    transaction_request: {
                        valid_until: 1785000000,
                        messages: [
                            {
                                address: TEST_ADDRESS,
                                amount: { amount: '20000000', decimals: 9, currency: 'TON', amount_decimal: '0.02' },
                                payload: 'te6ccgEBAQEAAgAAAA==',
                                state_init: null
                            }
                        ]
                    }
                }
            });
        };

        const stdout: string[] = [];
        const exitCode = await runCli(
            [
                'build-autobuy-config-tx',
                '--token-file', tokenFile,
                '--commission-factor', '500',
                '--proxy-sale-code-hash', 'abc123',
                '--proxy-address', TEST_ADDRESS
            ],
            { stdout: (value) => stdout.push(value), stderr: () => {} }
        );

        expect(exitCode).toBe(0);
        // The API refuses the flat spellings, so the two flags must arrive nested.
        expect(JSON.parse(seenBodies[0]!)).toEqual({
            commission_factor: 500,
            add_proxy: { sale_code_hash: 'abc123', address: TEST_ADDRESS }
        });
        expect(JSON.parse(stdout.join('')).meta.kind).toBe('AutobuyerUpdateConfig');

        const stderr: string[] = [];
        const halfExit = await runCli(
            ['build-autobuy-config-tx', '--token-file', tokenFile, '--proxy-address', TEST_ADDRESS],
            { stdout: () => {}, stderr: (value) => stderr.push(value) }
        );

        expect(halfExit).not.toBe(0);
        expect(stderr.join('')).toContain('--proxy-sale-code-hash');
        expect(seenBodies).toHaveLength(1);
    });

    it('honours --idempotency-key overrides and the `false` opt-out on prepares', async () => {
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'webdom-sdk-'));
        const tokenFile = path.join(tempDir, 'token.txt');
        trackTempPath(tempDir);
        await fs.writeFile(tokenFile, 'automation-token', 'utf8');

        const seenKeys: Array<string | null> = [];
        globalThis.fetch = async (_input, init) => {
            seenKeys.push(init?.headers instanceof Headers ? init.headers.get('Idempotency-Key') : null);

            return jsonResponse({
                success: true,
                meta: { request_id: 'req-deploy' },
                data: {
                    autobidder_address: TEST_ADDRESS,
                    transaction_request: {
                        valid_until: 1785000000,
                        messages: [
                            {
                                address: TEST_ADDRESS,
                                amount: { amount: '5300000000', decimals: 9, currency: 'TON', amount_decimal: '5.3' },
                                payload: 'te6ccgEBAQEAAgAAAA==',
                                state_init: null
                            }
                        ]
                    }
                }
            });
        };

        const io = { stdout: () => undefined, stderr: () => undefined };
        expect(await runCli(['build-autobid-deploy-tx', '--token-file', tokenFile, '--idempotency-key', 'deploy-1'], io)).toBe(0);
        expect(await runCli(['build-autobid-deploy-tx', '--token-file', tokenFile, '--idempotency-key', 'false'], io)).toBe(0);

        expect(seenKeys).toEqual(['deploy-1', null]);
    });

    it('reads the claim-nft attach value from GET /automation/bidder rather than /config', async () => {
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'webdom-sdk-'));
        const tokenFile = path.join(tempDir, 'token.txt');
        trackTempPath(tempDir);
        await fs.writeFile(tokenFile, 'automation-token', 'utf8');

        const seenUrls: string[] = [];
        globalThis.fetch = async (input) => {
            const url = String(input);
            seenUrls.push(url);

            if (url.endsWith('/automation/bidder')) {
                return jsonResponse({
                    success: true,
                    meta: { request_id: 'req-bidder-status' },
                    data: {
                        enabled: true,
                        bidder: {
                            address: TEST_ADDRESS,
                            domains_count: 61,
                            // Exact for this contract, and well above the flat config constant below.
                            claim_nft_value: { amount: '640000000', decimals: 9, currency: 'TON', amount_decimal: '0.64' }
                        },
                        // A partial club holder -- 3 of 8 NFTs takes 3/8 off the 10 TON list price,
                        // so this wallet pays 6.25 TON per newly tracked domain. Deliberately not
                        // 0: the old fixture's free card could not distinguish "the claim path
                        // ignores the fee block" from "the fee happened to be zero anyway".
                        fee: {
                            fee_per_domain: { amount: '6250000000', decimals: 9, currency: 'TON', amount_decimal: '6.25' },
                            full_fee_per_domain: { amount: '10000000000', decimals: 9, currency: 'TON', amount_decimal: '10' },
                            free_club_nft_count: 8,
                            club_nft_count: 3,
                            allowlisted: false
                        },
                        funding: null
                    }
                });
            }

            throw new Error(`Unexpected fetch url: ${url}`);
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(
            ['build-autobid-claim-nft-tx', '--token-file', tokenFile, '--nft-address', TEST_ADDRESS],
            {
                stdout: (value) => stdout.push(value),
                stderr: (value) => stderr.push(value)
            }
        );

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        // Exactly one authenticated GET, and never the public /config route whose flat
        // claim_nft_value under-covers a contract tracking this many domains.
        expect(seenUrls).toEqual(['https://api.webdom.market/api/agent/v1/automation/bidder']);

        const output = JSON.parse(stdout.join(''));
        expect(output.meta.kind).toBe('AutobidderClaimNft');
        expect(output.messages[0].address).toBe(TEST_ADDRESS);
        expect(output.messages[0].amount).toBe('640000000');
    });

    it('reads the bidder remove-domains attach value from the public config route', async () => {
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'webdom-sdk-'));
        const tokenFile = path.join(tempDir, 'token.txt');
        trackTempPath(tempDir);
        await fs.writeFile(tokenFile, 'automation-token', 'utf8');

        const seenUrls: string[] = [];
        globalThis.fetch = async (input) => {
            const url = String(input);
            seenUrls.push(url);

            if (url.endsWith('/automation/bidder')) {
                return jsonResponse({
                    success: true,
                    meta: { request_id: 'req-bidder-status' },
                    data: {
                        enabled: true,
                        bidder: {
                            address: TEST_ADDRESS,
                            claim_nft_value: { amount: '640000000', decimals: 9, currency: 'TON', amount_decimal: '0.64' }
                        },
                        fee: {},
                        funding: null
                    }
                });
            }

            if (url.endsWith('/automation/bidder/config')) {
                return jsonResponse({
                    success: true,
                    meta: { request_id: 'req-bidder-config' },
                    data: {
                        enabled: true,
                        limits: { max_domains: 250 },
                        fees: {},
                        signature_validity_seconds: 300,
                        wallet_messages: {
                            user_message_value: { amount: '50000000', decimals: 9, currency: 'TON', amount_decimal: '0.05' },
                            claim_nft_value: { amount: '100000000', decimals: 9, currency: 'TON', amount_decimal: '0.1' }
                        }
                    }
                });
            }

            throw new Error(`Unexpected fetch url: ${url}`);
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(
            ['build-autobid-remove-domains-tx', '--token-file', tokenFile, '--domain-addresses', TEST_ADDRESS],
            {
                stdout: (value) => stdout.push(value),
                stderr: (value) => stderr.push(value)
            }
        );

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        expect(seenUrls).toEqual([
            'https://api.webdom.market/api/agent/v1/automation/bidder',
            'https://api.webdom.market/api/agent/v1/automation/bidder/config'
        ]);

        const output = JSON.parse(stdout.join(''));
        expect(output.meta.kind).toBe('AutobidderBatchRemoveDomains');
        expect(output.messages[0].amount).toBe('50000000');
    });

    it('builds an automation message fully offline when both escape hatches are supplied', async () => {
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'webdom-sdk-'));
        const tokenFile = path.join(tempDir, 'token.txt');
        trackTempPath(tempDir);
        await fs.writeFile(tokenFile, 'automation-token', 'utf8');

        let fetchCalls = 0;
        globalThis.fetch = async () => {
            fetchCalls += 1;
            throw new Error('build-autobid-withdraw-tx must not call the API when overridden');
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(
            [
                'build-autobid-withdraw-tx',
                '--token-file', tokenFile,
                '--autobidder-address', TEST_ADDRESS,
                '--value', '50000000',
                '--amount', '5000000000'
            ],
            {
                stdout: (value) => stdout.push(value),
                stderr: (value) => stderr.push(value)
            }
        );

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        expect(fetchCalls).toBe(0);
        expect(JSON.parse(stdout.join('')).meta.kind).toBe('AutobidderWithdraw');
    });

    it('passes proxy verifiers from automation.buyer-status into the withdraw-nft builder', async () => {
        const command = resolveCliCommand('build-autobuy-withdraw-nft-tx');
        expect(command).not.toBeNull();

        const input = prepareCommandInput(
            command!,
            [],
            {
                nft_address: TEST_ADDRESS,
                value: '100000000'
            },
            undefined,
            {}
        );

        const withdrawNft = async (args: unknown) => ({ route: 'withdraw-nft', args });
        const result = await command!.handler({
            api: {
                automation: {
                    buyer: {
                        status: async () => ({
                            buyer: {
                                address: TEST_ADDRESS,
                                proxy_verifiers: { ['a'.repeat(64)]: TEST_ADDRESS }
                            }
                        })
                    }
                }
            },
            tx: {
                automation: {
                    buyer: {
                        withdrawNft
                    }
                }
            }
        } as any, input, { registry: [] });

        expect(result).toEqual({
            route: 'withdraw-nft',
            args: {
                nftAddress: TEST_ADDRESS,
                proxyVerifiers: { ['a'.repeat(64)]: TEST_ADDRESS },
                value: 100000000n,
                nftOwnerAddress: undefined,
                forwardAmount: undefined,
                queryId: undefined
            }
        });
    });

    it('rejects a valueless string flag instead of coercing the missing value to "true"', async () => {
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'webdom-sdk-'));
        const tokenFile = path.join(tempDir, 'token.txt');
        trackTempPath(tempDir);
        await fs.writeFile(tokenFile, 'automation-token', 'utf8');

        let fetchCalls = 0;
        globalThis.fetch = async () => {
            fetchCalls += 1;
            return jsonResponse({ success: true, meta: { request_id: 'unexpected' }, data: {} });
        };

        // `--idempotency-key` swallowed by the next flag. Coerced with `String(true)` this
        // reserves the literal key "true" against (wallet, route) for 24 h server-side, so
        // a later identical command replays a stored, by then expired, co-signed payload.
        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(
            [
                'build-autobid-add-domains-tx',
                '--token-file', tokenFile,
                '--domain', 'a.ton',
                '--max-bid-amount', '25000000000',
                '--idempotency-key',
                '--pretty'
            ],
            {
                stdout: (value) => stdout.push(value),
                stderr: (value) => stderr.push(value)
            }
        );

        expect(exitCode).toBe(1);
        expect(stdout).toEqual([]);
        expect(fetchCalls).toBe(0);
        expect(JSON.parse(stderr.join('')).message)
            .toMatch(/^idempotency_key must be a string with a value, got a boolean: --idempotency-key with no value after it/);

        // The whole `type: 'string'` class, not just this one flag: a trailing flag with
        // no token after it at all is the same missing value.
        const searchStderr: string[] = [];
        expect(await runCli(['find-domain', '--regex'], {
            stdout: (value) => stdout.push(value),
            stderr: (value) => searchStderr.push(value)
        })).toBe(1);
        expect(fetchCalls).toBe(0);
        expect(JSON.parse(searchStderr.join('')).message)
            .toMatch(/^regex must be a string with a value, got a boolean/);
    });

    it('keeps `--idempotency-key false`, the documented opt-out, a string', () => {
        // The token `false` never becomes a boolean in `parseArgv` -- only a MISSING value
        // does -- so tightening the string coercion cannot break the suppression form.
        const command = resolveCliCommand('build-autobid-deploy-tx')!;
        const input = prepareCommandInput(command, [], { 'idempotency-key': 'false' }, undefined, {});

        expect(input.idempotency_key).toBe('false');
    });

    it('rejects negative money params before anything reaches the network', async () => {
        let fetchCalls = 0;
        globalThis.fetch = async () => {
            fetchCalls += 1;
            return jsonResponse({ success: true, meta: { request_id: 'unexpected' }, data: {} });
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(
            ['build-purchase-tx', '--sale-address', TEST_ADDRESS, '--price', '-1'],
            {
                stdout: (value) => stdout.push(value),
                stderr: (value) => stderr.push(value)
            }
        );

        expect(exitCode).toBe(1);
        expect(stdout).toEqual([]);
        expect(fetchCalls).toBe(0);
        expect(JSON.parse(stderr.join(''))).toMatchObject({
            code: 'CLI_ERROR',
            message: 'price must not be negative: amounts are unsigned base units (nanotons or jetton minor units)'
        });
    });

    it('fails locally for automation commands when no token is configured', async () => {
        let fetchCalls = 0;
        globalThis.fetch = async () => {
            fetchCalls += 1;
            return jsonResponse({ success: true, meta: { request_id: 'unexpected' }, data: {} });
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(['automation.bidder-status'], {
            stdout: (value) => stdout.push(value),
            stderr: (value) => stderr.push(value)
        });

        expect(exitCode).toBe(1);
        expect(stdout).toEqual([]);
        expect(fetchCalls).toBe(0);
        expect(JSON.parse(stderr.join(''))).toMatchObject({
            code: 'AUTH_TOKEN_MISSING',
            status: 401,
            retryable: false
        });
    });

    it('surfaces a partial club holder fee card from automation.bidder-status without a second config call', async () => {
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'webdom-sdk-'));
        const tokenFile = path.join(tempDir, 'token.txt');
        trackTempPath(tempDir);
        await fs.writeFile(tokenFile, 'automation-token', 'utf8');

        const seenUrls: string[] = [];
        globalThis.fetch = async (input) => {
            seenUrls.push(String(input));
            return jsonResponse({
                success: true,
                meta: { request_id: 'req-bidder-status' },
                data: {
                    enabled: true,
                    bidder: {
                        address: TEST_ADDRESS,
                        domains_count: 4,
                        claim_nft_value: { amount: '140000000', decimals: 9, currency: 'TON', amount_decimal: '0.14' }
                    },
                    // 3 of 8 club NFTs: 6.25 TON against a 10 TON list price. A price the pre-scale
                    // cliff could never emit, and the case an agent quoting "you pay X of Y" has to
                    // handle -- both amounts ride on this one authenticated response.
                    fee: {
                        fee_per_domain: { amount: '6250000000', decimals: 9, currency: 'TON', amount_decimal: '6.25' },
                        full_fee_per_domain: { amount: '10000000000', decimals: 9, currency: 'TON', amount_decimal: '10' },
                        free_club_nft_count: 8,
                        club_nft_count: 3,
                        allowlisted: false
                    },
                    funding: null
                }
            });
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(['automation.bidder-status', '--token-file', tokenFile], {
            stdout: (value) => stdout.push(value),
            stderr: (value) => stderr.push(value)
        });

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        // One request. `full_fee_per_domain` exists on this card precisely so explaining the
        // discount never costs a second, unauthenticated hop to /automation/bidder/config.
        expect(seenUrls).toEqual(['https://api.webdom.market/api/agent/v1/automation/bidder']);

        const output = JSON.parse(stdout.join(''));
        expect(output.fee.fee_per_domain.amount).toBe('6250000000');
        expect(output.fee.full_fee_per_domain.amount).toBe('10000000000');
        expect(output.fee.club_nft_count).toBe(3);
        expect(output.fee.allowlisted).toBe(false);
        // The percentage is derived from the amounts, never carried on the wire -- there is no
        // `discount_bp` to disagree with the price sitting next to it.
        const paid = Number(output.fee.fee_per_domain.amount);
        const list = Number(output.fee.full_fee_per_domain.amount);
        expect((1 - paid / list) * 100).toBeCloseTo(output.fee.club_nft_count * (100 / output.fee.free_club_nft_count));
    });

    it('keeps automation.bidder-config public so an agent can discover the feature before minting a token', async () => {
        const seenUrls: string[] = [];
        globalThis.fetch = async (input, init) => {
            seenUrls.push(String(input));
            expect(init?.headers instanceof Headers ? init.headers.get('Authorization') : null).toBeNull();

            return jsonResponse({
                success: true,
                meta: { request_id: 'req-bidder-config' },
                data: {
                    enabled: true,
                    limits: { max_domains: 250, max_domains_per_batch: 50, max_domains_per_replace: 20 },
                    fees: {},
                    signature_validity_seconds: 300,
                    wallet_messages: {
                        user_message_value: { amount: '50000000', decimals: 9, currency: 'TON', amount_decimal: '0.05' },
                        claim_nft_value: { amount: '100000000', decimals: 9, currency: 'TON', amount_decimal: '0.1' }
                    }
                }
            });
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(['automation.bidder-config'], {
            stdout: (value) => stdout.push(value),
            stderr: (value) => stderr.push(value)
        });

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        expect(seenUrls).toEqual(['https://api.webdom.market/api/agent/v1/automation/bidder/config']);
        expect(JSON.parse(stdout.join('')).limits.max_domains_per_replace).toBe(20);
    });

    it('resolves sdk option precedence as CLI > config > env > defaults', async () => {
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'webdom-sdk-'));
        const configFile = path.join(tempDir, 'sdk-config.json');
        trackTempPath(tempDir);
        await fs.writeFile(
            configFile,
            JSON.stringify({
                apiBaseUrl: 'https://config.example/api',
                toncenterEndpoint: 'https://config-toncenter.example'
            }),
            'utf8'
        );

        process.env.WEBDOM_API_BASE_URL = 'https://env.example/api';
        process.env.WEBDOM_TONCENTER_ENDPOINT = 'https://env-toncenter.example';

        const options = await resolveSdkOptions({
            config: configFile,
            'api-base-url': 'https://cli.example/api'
        });

        expect(options.apiBaseUrl).toBe('https://cli.example/api');
        expect(options.toncenterEndpoint).toBe('https://config-toncenter.example');
    });

    it('authenticates from ENV and reuses the persisted token file for protected commands', async () => {
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'webdom-sdk-'));
        const tokenFile = path.join(tempDir, 'token.txt');
        trackTempPath(tempDir);

        process.env.WEBDOM_AGENT_TOKEN_FILE = tokenFile;
        process.env.WEBDOM_WALLET_PRIVATE_KEY = TEST_PRIVATE_KEY;
        process.env.WEBDOM_WALLET_PUBLIC_KEY = TEST_PUBLIC_KEY;
        process.env.WEBDOM_WALLET_ADDRESS = TEST_ADDRESS;

        let authorizationHeader: string | null = null;
        globalThis.fetch = async (input, init) => {
            const url = String(input);
            authorizationHeader = init?.headers instanceof Headers ? init.headers.get('Authorization') : null;

            if (url.includes('/auth/ton-proof/payload')) {
                return jsonResponse({
                    success: true,
                    meta: {
                        request_id: 'req-challenge'
                    },
                    data: {
                        challenge_id: 'challenge-1',
                        payload: 'payload-1',
                        issued_at: '2026-03-22T00:00:00Z',
                        expires_at: '2026-03-22T00:05:00Z'
                    }
                });
            }

            if (url.includes('/auth/ton-proof/tokens')) {
                return jsonResponse({
                    success: true,
                    meta: {
                        request_id: 'req-token'
                    },
                    data: {
                        access_token: 'cli-auth-token',
                        expires_at: '2026-03-22T01:00:00Z'
                    }
                });
            }

            if (url.includes('/offers/my')) {
                return jsonResponse({
                    success: true,
                    meta: {
                        request_id: 'req-offers'
                    },
                    data: {
                        incoming: [],
                        outgoing: [],
                        generated_at: '2026-03-22T01:00:00Z'
                    }
                });
            }

            throw new Error(`Unexpected fetch url: ${url}`);
        };

        const authStdout: string[] = [];
        const authStderr: string[] = [];
        const authExitCode = await runCli(['auth.authenticate'], {
            stdout: (value) => authStdout.push(value),
            stderr: (value) => authStderr.push(value)
        });

        expect(authExitCode).toBe(0);
        expect(authStderr).toEqual([]);
        expect(authStdout.join('')).toContain('"access_token":"cli-auth-token"');
        expect(await fs.readFile(tokenFile, 'utf8')).toBe('cli-auth-token');

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(['offers.list-mine'], {
            stdout: (value) => stdout.push(value),
            stderr: (value) => stderr.push(value)
        });

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        expect(stdout.join('')).toContain('"incoming":[]');
        expect(authorizationHeader).toBe('Bearer cli-auth-token');
    });


    it('mints an automation-scoped token from the cli, and asks for nothing when scopes are omitted', async () => {
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'webdom-sdk-'));
        const tokenFile = path.join(tempDir, 'token.txt');
        trackTempPath(tempDir);

        process.env.WEBDOM_AGENT_TOKEN_FILE = tokenFile;
        process.env.WEBDOM_WALLET_PRIVATE_KEY = TEST_PRIVATE_KEY;
        process.env.WEBDOM_WALLET_PUBLIC_KEY = TEST_PUBLIC_KEY;
        process.env.WEBDOM_WALLET_ADDRESS = TEST_ADDRESS;

        const seenUrls: string[] = [];
        globalThis.fetch = async (input) => {
            const url = String(input);

            if (url.includes('/auth/ton-proof/payload')) {
                seenUrls.push(url);
                return jsonResponse({
                    success: true,
                    meta: { request_id: 'req-challenge' },
                    data: {
                        challenge_id: 'challenge-1',
                        payload: 'payload-1',
                        requested_scopes: ['read', 'automation'],
                        issued_at: '2026-03-22T00:00:00Z',
                        expires_at: '2026-03-22T00:05:00Z'
                    }
                });
            }

            if (url.includes('/auth/ton-proof/tokens')) {
                return jsonResponse({
                    success: true,
                    meta: { request_id: 'req-token' },
                    data: { access_token: 'cli-automation-token', expires_at: '2026-03-22T01:00:00Z' }
                });
            }

            throw new Error(`Unexpected fetch url: ${url}`);
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const noop = () => {};

        // One comma-separated value and the repeated flag are the same input.
        expect(await runCli(['auth.get-ton-proof-payload', '--scopes', 'read,automation'], { stdout: noop, stderr })).toBe(0);
        expect(await runCli(['auth.get-ton-proof-payload', '--scopes', 'read', '--scopes', 'automation'], { stdout: noop, stderr })).toBe(0);
        // Omitted: the exact request every release before scopes made, `?` and all.
        expect(await runCli(['auth.get-ton-proof-payload'], { stdout: noop, stderr })).toBe(0);
        expect(await runCli(['auth.authenticate', '--scopes', 'read,automation'], {
            stdout: (value) => stdout.push(value),
            stderr: (value) => stderr.push(value)
        })).toBe(0);

        expect(stderr).toEqual([]);
        expect(seenUrls).toEqual([
            'https://api.webdom.market/api/agent/v1/auth/ton-proof/payload?scopes=read&scopes=automation',
            'https://api.webdom.market/api/agent/v1/auth/ton-proof/payload?scopes=read&scopes=automation',
            'https://api.webdom.market/api/agent/v1/auth/ton-proof/payload',
            'https://api.webdom.market/api/agent/v1/auth/ton-proof/payload?scopes=read&scopes=automation'
        ]);
        expect(stdout.join('')).toContain('"access_token":"cli-automation-token"');
        expect(await fs.readFile(tokenFile, 'utf8')).toBe('cli-automation-token');
    });

    it('rejects an unknown scope before the challenge request leaves', async () => {
        let fetchCalls = 0;
        globalThis.fetch = async () => {
            fetchCalls += 1;
            return jsonResponse({ success: true, meta: { request_id: 'unexpected' }, data: {} });
        };

        const stderr: string[] = [];
        const exitCode = await runCli(['auth.get-ton-proof-payload', '--scopes', 'read,automatic'], {
            stdout: () => {},
            stderr: (value) => stderr.push(value)
        });

        expect(exitCode).toBe(1);
        expect(fetchCalls).toBe(0);
        expect(JSON.parse(stderr.join(''))).toMatchObject({
            code: 'CLI_ERROR',
            message: 'scopes item must be one of: read, automation'
        });
    });

    it('resolves the autobuy withdraw attach value from the buyer config route', async () => {
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'webdom-sdk-'));
        const tokenFile = path.join(tempDir, 'token.txt');
        trackTempPath(tempDir);
        await fs.writeFile(tokenFile, 'automation-token', 'utf8');

        const seenUrls: string[] = [];
        globalThis.fetch = async (input) => {
            const url = String(input);
            seenUrls.push(url);

            if (url.endsWith('/automation/buyer')) {
                return jsonResponse({
                    success: true,
                    meta: { request_id: 'req-buyer-status' },
                    data: {
                        buyer: { address: TEST_ADDRESS, proxy_verifiers: {} }
                    }
                });
            }

            if (url.endsWith('/automation/buyer/config')) {
                return jsonResponse({
                    success: true,
                    meta: { request_id: 'req-buyer-config' },
                    data: {
                        enabled: true,
                        eligibility: {},
                        limits: {},
                        signature_validity_seconds: 300,
                        wallet_messages: {
                            user_message_value: { amount: '10000000', decimals: 9, currency: 'TON', amount_decimal: '0.01' }
                        }
                    }
                });
            }

            throw new Error(`Unexpected fetch url: ${url}`);
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(['build-autobuy-withdraw-tx', '--token-file', tokenFile], {
            stdout: (value) => stdout.push(value),
            stderr: (value) => stderr.push(value)
        });

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        expect(seenUrls).toEqual([
            'https://api.webdom.market/api/agent/v1/automation/buyer',
            'https://api.webdom.market/api/agent/v1/automation/buyer/config'
        ]);

        const output = JSON.parse(stdout.join(''));
        expect(output.meta.kind).toBe('AutobuyerWithdraw');
        expect(output.messages[0].amount).toBe('10000000');
    });

    it('says why WithdrawNft can never resolve its own value, without spending a request', async () => {
        const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'webdom-sdk-'));
        const tokenFile = path.join(tempDir, 'token.txt');
        trackTempPath(tempDir);
        await fs.writeFile(tokenFile, 'automation-token', 'utf8');

        let fetchCalls = 0;
        globalThis.fetch = async () => {
            fetchCalls += 1;
            return jsonResponse({ success: true, meta: { request_id: 'unexpected' }, data: {} });
        };

        const stderr: string[] = [];
        const exitCode = await runCli(
            ['build-autobuy-withdraw-nft-tx', '--token-file', tokenFile, '--nft-address', TEST_ADDRESS],
            { stdout: () => {}, stderr: (value) => stderr.push(value) }
        );

        expect(exitCode).toBe(1);
        expect(fetchCalls).toBe(0);
        expect(JSON.parse(stderr.join('')).message).toContain(
            'WithdrawNft has no published attach value and never will'
        );
    });

    it('fails locally for auth-required commands when no token is configured', async () => {
        let fetchCalls = 0;
        globalThis.fetch = async () => {
            fetchCalls += 1;
            return jsonResponse({
                success: true,
                meta: {
                    request_id: 'unexpected'
                },
                data: {
                    incoming: [],
                    outgoing: [],
                    generated_at: '2026-03-22T01:00:00Z'
                }
            });
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(['offers.list-mine'], {
            stdout: (value) => stdout.push(value),
            stderr: (value) => stderr.push(value)
        });

        expect(exitCode).toBe(1);
        expect(stdout).toEqual([]);
        expect(fetchCalls).toBe(0);
        expect(JSON.parse(stderr.join(''))).toMatchObject({
            code: 'AUTH_TOKEN_MISSING',
            status: 401,
            retryable: false
        });
    });

    it('lists workflow and api commands for discovery', async () => {
        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(['commands'], {
            stdout: (value) => stdout.push(value),
            stderr: (value) => stderr.push(value)
        });

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);

        const commands = JSON.parse(stdout.join('')) as Array<{ name: string; layer: string }>;
        expect(commands.some((command) => command.name === 'find-domain' && command.layer === 'workflow')).toBe(true);
        expect(commands.some((command) => command.name === 'domains.get' && command.layer === 'api')).toBe(true);
    });

    it('returns machine-readable schema metadata', async () => {
        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(['schema', 'find-domain'], {
            stdout: (value) => stdout.push(value),
            stderr: (value) => stderr.push(value)
        });

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);

        const schema = JSON.parse(stdout.join('')) as {
            name: string;
            input_schema: { properties: Record<string, unknown> };
        };
        expect(schema.name).toBe('find-domain');
        expect(schema.input_schema.properties.query).toBeDefined();
    });

    it('carries the output description into the schema even when a command declares an output schema', async () => {
        // `webdom schema` must not say less than `webdom help` does. `automation.buyer-config`
        // declares the bare `{type: 'object'}` output schema, which used to drop the
        // description that names `wallet_messages` -- the field that tells a caller
        // `build-autobuy-withdraw-tx` needs no `--value`.
        const stdout: string[] = [];
        expect(await runCli(['schema', 'automation.buyer-config'], {
            stdout: (value) => stdout.push(value),
            stderr: () => undefined
        })).toBe(0);

        const schema = JSON.parse(stdout.join('')) as { output_schema: { type: string; description: string } };
        expect(schema.output_schema.type).toBe('object');
        expect(schema.output_schema.description).toContain('wallet_messages');
        expect(schema.output_schema.description).toContain('build-autobuy-withdraw-nft-tx');
    });

    it('renders human help for one command', async () => {
        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(['help', 'find-domain'], {
            stdout: (value) => stdout.push(value),
            stderr: (value) => stderr.push(value)
        });

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        expect(stdout.join('')).toContain('find-domain');
        expect(stdout.join('')).toContain('--query <string>');
    });

    it('supports stdin JSON plus --select for workflow commands', async () => {
        globalThis.fetch = async (input) => {
            if (String(input).includes('/domains/gold.ton')) {
                return jsonResponse({
                    success: true,
                    meta: {
                        request_id: 'req-domain'
                    },
                    data: {
                        name: 'gold.ton',
                        owner: TEST_ADDRESS
                    }
                });
            }

            throw new Error(`Unexpected fetch url: ${String(input)}`);
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(['get-domain', '--input', '-', '--select', 'owner'], {
            stdout: (value) => stdout.push(value),
            stderr: (value) => stderr.push(value),
            stdin: async () => '{"domain":"gold.ton"}'
        });

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        expect(stdout.join('')).toBe(`"${TEST_ADDRESS}"\n`);
    });

    it('supports jsonl output for selected arrays', async () => {
        const seenUrls: string[] = [];
        globalThis.fetch = async (input) => {
            seenUrls.push(String(input));
            if (String(input).includes('/catalog/domains')) {
                return jsonResponse({
                    success: true,
                    meta: {
                        request_id: 'req-domains'
                    },
                    page_info: {
                        next_cursor: null,
                        has_more: false
                    },
                    data: {
                        items: [
                            { name: 'gold.ton' },
                            { name: 'silver.ton' }
                        ]
                    }
                });
            }

            throw new Error(`Unexpected fetch url: ${String(input)}`);
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(['find-domain', '--query', 'ton', '--select', 'items', '--jsonl'], {
            stdout: (value) => stdout.push(value),
            stderr: (value) => stderr.push(value)
        });

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        expect(stdout).toEqual(['{"name":"gold.ton"}\n', '{"name":"silver.ton"}\n']);
        expect(seenUrls[0]).toContain('/catalog/domains?search=ton');
    });

    it('passes regex through find-domain workflow commands', async () => {
        const seenUrls: string[] = [];
        globalThis.fetch = async (input) => {
            seenUrls.push(String(input));
            return jsonResponse({
                success: true,
                meta: {
                    request_id: 'req-domains'
                },
                page_info: {
                    next_cursor: null,
                    has_more: false
                },
                data: {
                    items: []
                }
            });
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(['find-domain', '--regex', '^gold.*\\.ton$', '--limit', '2'], {
            stdout: (value) => stdout.push(value),
            stderr: (value) => stderr.push(value)
        });

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        expect(stdout.join('')).toContain('"items":[]');
        expect(seenUrls[0]).toContain('/catalog/domains?regex=%5Egold.*%5C.ton%24&limit=2');
    });

    it('preserves string numeric query params without lossy coercion', async () => {
        const seenUrls: string[] = [];
        globalThis.fetch = async (input) => {
            seenUrls.push(String(input));

            return jsonResponse({
                success: true,
                meta: {
                    request_id: 'req-domains'
                },
                page_info: {
                    next_cursor: null,
                    has_more: false
                },
                data: {
                    items: []
                }
            });
        };

        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(
            ['catalog.list-domains', '--price-ton-min', '9007199254740993', '--limit', '5'],
            {
                stdout: (value) => stdout.push(value),
                stderr: (value) => stderr.push(value)
            }
        );

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);
        expect(stdout.join('')).toContain('"items":[]');
        expect(seenUrls[0]).toContain('price_ton_min=9007199254740993');
        expect(seenUrls[0]).toContain('limit=5');
    });

    it('builds workflow tx messages without sending them', async () => {
        const stdout: string[] = [];
        const stderr: string[] = [];
        const exitCode = await runCli(
            ['build-purchase-tx', '--sale-address', TEST_ADDRESS, '--price', '1500000000'],
            {
                stdout: (value) => stdout.push(value),
                stderr: (value) => stderr.push(value)
            }
        );

        expect(exitCode).toBe(0);
        expect(stderr).toEqual([]);

        const tx = JSON.parse(stdout.join('')) as {
            messages: Array<{ address: string }>;
            meta?: { kind?: string };
        };
        expect(tx.messages[0]?.address).toBe(TEST_ADDRESS);
        expect(tx.meta?.kind).toBe('PurchaseTonSimpleSale');
    });
});
