import type { Cell } from '@ton/core';
import { Address } from '@ton/core';
import { describe, expect, it } from 'vitest';

import { createWebdomSdk } from '../src';
import { Autobidder, Autobuyer, ProxyVerifier } from '../src/contracts';

/**
 * Golden vectors for the five unsigned automation internals.
 *
 * PROVENANCE. Every number below is a cell REPRESENTATION HASH printed by
 * the contracts' own golden-vector script,
 * i.e. built by the CONTRACT'S OWN Tolk structs over fixed field values and hashed by
 * the Tolk toolchain. All eleven are externally pinned; none is a number this SDK
 * produced and then wrote down. The mapping to the script's output lines is:
 *
 *   bidderRemoveOne         autobidder_batchremove
 *   bidderRemoveThree       autobidder_batchremove_three
 *   bidderRemoveEmpty       autobidder_batchremove_empty
 *   bidderWithdrawAll       autobidder_withdraw_all
 *   bidderWithdrawAmount    autobidder_withdraw
 *   bidderClaimDefault      autobidder_claimnft
 *   bidderClaimForward      autobidder_claimnft_forward
 *   buyerWithdrawAll        autobuyer_withdraw_all
 *   buyerWithdrawAmount     autobuyer_withdraw_amount
 *   buyerWithdrawNftDefault proxy_withdrawnft_default
 *   buyerWithdrawNftForward proxy_withdrawnft_forward
 *
 * Three of them are pinned a second time, by an independent implementation: the same
 * contract-generated vectors the server's own builders are checked against. On
 * `bidderRemoveOne`, `bidderWithdrawAmount` and `bidderClaimDefault`, this SDK, the
 * server and the contract all agree byte for byte. The other eight have no server-side
 * counterpart -- there is no buyer builder there, and its bidder set covers only one
 * shape of each op -- so for them the contract is the single authority, which is the
 * authority that matters.
 *
 * What `bidderRemoveThree` buys, specifically: `map<address, Empty>` is the one field
 * in these messages whose encoding is not a flat store of primitives, and a >1-key trie
 * is the only case that exercises HashmapE LABEL encoding rather than just the maybe-bit.
 * `@ton/core`'s `serializeDict` and Tolk's `map` are separate implementations of that
 * format; if they disagreed, `BatchRemoveDomains` would put a dictionary on chain that
 * the contract reads as a DIFFERENT domain set, silently. This vector is what rules
 * that out, so it must stay contract-generated.
 *
 * A failure here means the SDK's cell format and the deployed contracts have diverged.
 * Regenerate with the script above rather than editing the expectations.
 *
 * ---
 *
 * Separately established by hand, and worth not re-deriving:
 *
 *  - `Dictionary.Keys.Address()` is a 267-bit key -- it serializes as
 *    `beginCell().storeAddress(a)` read back as a 267-bit uint, which is the same key
 *    encoding the server uses.
 *  - `emptyDictionaryValue().serialize` writes nothing, matching the server's own
 *    empty-value serializer and the contract's zero-bit `Empty {}`.
 *  - `storeDict` on an EMPTY `Dictionary` writes a single `0` bit and no root ref,
 *    equal to `_store_maybe_dict(b, None)`. `bidderRemoveEmpty` pins that end of the
 *    range and `bidderRemoveThree` the other.
 */
const GOLDEN_VECTORS = {
    bidderRemoveOne: 93693379089365593911486468202974798462402422925051318026021815800701148681848n,
    bidderRemoveThree: 111079483530562784442553728311661325801654119117707984207251028679370999426527n,
    bidderRemoveEmpty: 94723470542408572952341957635152292866605258695148490792890886222503780562006n,
    bidderWithdrawAll: 9905230637213438470058043419523443221153961886374800527511653914006354400409n,
    bidderWithdrawAmount: 18593103296165573408516920295802970814071148367288110253850991520353101296528n,
    bidderClaimDefault: 98212227882045501113126844957808132396516674243095431966501136519402387592366n,
    bidderClaimForward: 1204870851313451425274851056911444168834884632451440977762566138819216884900n,
    buyerWithdrawAll: 107421972022440171764497085021899873415039582908027415343034235578738510793087n,
    buyerWithdrawAmount: 66705319316339638014627689545533695067882373670198381055775717280397740842883n,
    buyerWithdrawNftDefault: 15671397387763790765568964924108083517222165588399411570029694616287842389347n,
    buyerWithdrawNftForward: 10222602148587975718018488521440936456149425866580835619562901560251034735976n
} as const;

/** The fixed fixture addresses the golden-vector suite uses. */
const ADDR_A = Address.parseRaw(`0:${'01'.repeat(32)}`);
const ADDR_B = Address.parseRaw(`0:${'02'.repeat(32)}`);
const ADDR_C = Address.parseRaw(`0:${'03'.repeat(32)}`);

const CONTRACT_ADDRESS = 'EQBAjaOyi2wGWlk-EDkSabqqnF-MrrwMadnwqrurKpkla9nE';
const PROXY_ADDRESS = 'EQCxE6mUtQJKFnGfaROTKOt1lZbDiiX1kCixRv7Nw2Id_sDs';
const NFT_ADDRESS = 'EQBtcL4JA-PdPiUkB8utHcqdaftmUSTqdL8Z1EeXePLti_nK';
const SALE_CODE_HASH = '24221fa571e542e055c77bedfdbf527c7af460cfdc7f344c450787b4cfa1eb4d';

function cellHash(cell: Cell): bigint {
    return BigInt(`0x${cell.hash().toString('hex')}`);
}

function opcodeOf(cell: Cell): number {
    return cell.beginParse().loadUint(32);
}

function nftClientStub(owner: string) {
    let calls = 0;
    return {
        calls: () => calls,
        client: {
            async getLastBlock() {
                return { last: { seqno: 42 } };
            },
            async runMethod(_seqno: number, _address: Address, method: string) {
                calls += 1;
                if (method !== 'get_nft_data') {
                    throw new Error(`Unexpected runMethod ${method}`);
                }
                const stack = [
                    () => -1,
                    () => 7n,
                    () => Address.parse(CONTRACT_ADDRESS),
                    () => Address.parse(owner)
                ];
                let index = 0;
                return {
                    exitCode: 0,
                    reader: {
                        readNumber: () => stack[index++]!() as number,
                        readBigNumber: () => stack[index++]!() as bigint,
                        readAddressOpt: () => stack[index++]!() as Address
                    }
                };
            }
        }
    };
}

describe('automation golden vectors', () => {
    it('matches the contract for BatchRemoveDomains (0xabd00004)', () => {
        expect(opcodeOf(Autobidder.batchRemoveDomainsMessage([ADDR_B], 2))).toBe(0xabd00004);

        expect(cellHash(Autobidder.batchRemoveDomainsMessage([ADDR_B], 2)))
            .toBe(GOLDEN_VECTORS.bidderRemoveOne);
        // Multi-key: the trie has internal nodes, so this pins @ton/core's HashmapE
        // LABEL encoding against Tolk's, not just the maybe-bit. See the header.
        expect(cellHash(Autobidder.batchRemoveDomainsMessage([ADDR_B, ADDR_A, ADDR_C], 11)))
            .toBe(GOLDEN_VECTORS.bidderRemoveThree);
        // Insertion order must not matter -- a dictionary is canonical by key.
        expect(cellHash(Autobidder.batchRemoveDomainsMessage([ADDR_C, ADDR_B, ADDR_A], 11)))
            .toBe(GOLDEN_VECTORS.bidderRemoveThree);
        // Empty set: one 0 bit, no dictionary root ref.
        expect(cellHash(Autobidder.batchRemoveDomainsMessage([], 12)))
            .toBe(GOLDEN_VECTORS.bidderRemoveEmpty);
    });

    it('matches the contract for the bidder Withdraw (0xabd00005)', () => {
        expect(opcodeOf(Autobidder.withdrawMessage(0n, 13))).toBe(0xabd00005);
        expect(cellHash(Autobidder.withdrawMessage(0n, 13))).toBe(GOLDEN_VECTORS.bidderWithdrawAll);
        expect(cellHash(Autobidder.withdrawMessage(2_500_000_000n, 3))).toBe(GOLDEN_VECTORS.bidderWithdrawAmount);
    });

    it('matches the contract for ClaimNft (0xabd00006)', () => {
        expect(opcodeOf(Autobidder.claimNftMessage(ADDR_B, 1n, 4))).toBe(0xabd00006);
        expect(cellHash(Autobidder.claimNftMessage(ADDR_B, 1n, 4))).toBe(GOLDEN_VECTORS.bidderClaimDefault);
        // The contract's declared default forwardAmount is 1 nanoton.
        expect(cellHash(Autobidder.claimNftMessage(ADDR_B, undefined, 4))).toBe(GOLDEN_VECTORS.bidderClaimDefault);
        expect(cellHash(Autobidder.claimNftMessage(ADDR_C, 50_000_000n, 14))).toBe(GOLDEN_VECTORS.bidderClaimForward);
    });

    it('matches the contract for the buyer WithdrawInternalMessage (0xab000004)', () => {
        expect(opcodeOf(Autobuyer.withdrawMessage(0n, 15))).toBe(0xab000004);
        expect(cellHash(Autobuyer.withdrawMessage(0n, 15))).toBe(GOLDEN_VECTORS.buyerWithdrawAll);
        expect(cellHash(Autobuyer.withdrawMessage(2_500_000_000n, 3))).toBe(GOLDEN_VECTORS.buyerWithdrawAmount);
    });

    it('matches the contract for WithdrawNftMessage (0x91000002)', () => {
        expect(opcodeOf(ProxyVerifier.withdrawNftMessage(ADDR_B, 1n, 4))).toBe(0x91000002);
        expect(cellHash(ProxyVerifier.withdrawNftMessage(ADDR_B, 1n, 4))).toBe(GOLDEN_VECTORS.buyerWithdrawNftDefault);
        expect(cellHash(ProxyVerifier.withdrawNftMessage(ADDR_B, undefined, 4))).toBe(GOLDEN_VECTORS.buyerWithdrawNftDefault);
        expect(cellHash(ProxyVerifier.withdrawNftMessage(ADDR_B, 50_000_000n, 9))).toBe(GOLDEN_VECTORS.buyerWithdrawNftForward);
    });

    it('keeps the two NFT-rescue ops identical apart from their opcode', () => {
        // Both buyer ops are pinned directly against the contract above, so this is not
        // load-bearing for correctness. What it adds is a diagnosis: the two op pairs are
        // structurally identical apart from their opcode, so if a buyer vector ever fails
        // alone, the divergence is in that op's own field list, and if all four fail
        // together it is in the shared primitive (coins, address) underneath them.
        const claim = Autobidder.claimNftMessage(ADDR_B, 1n, 4).beginParse();
        const rescue = ProxyVerifier.withdrawNftMessage(ADDR_B, 1n, 4).beginParse();
        claim.loadUint(32);
        rescue.loadUint(32);
        expect(rescue.loadBits(rescue.remainingBits).toString())
            .toBe(claim.loadBits(claim.remainingBits).toString());

        const bidderWithdraw = Autobidder.withdrawMessage(2_500_000_000n, 3).beginParse();
        const buyerWithdraw = Autobuyer.withdrawMessage(2_500_000_000n, 3).beginParse();
        bidderWithdraw.loadUint(32);
        buyerWithdraw.loadUint(32);
        expect(buyerWithdraw.loadBits(buyerWithdraw.remainingBits).toString())
            .toBe(bidderWithdraw.loadBits(bidderWithdraw.remainingBits).toString());
    });
});

describe('automation transaction builders', () => {
    const sdk = createWebdomSdk();

    it('sends the bidder ops to the autobidder with the caller-supplied value', () => {
        const remove = sdk.tx.automation.bidder.removeDomains({
            autobidderAddress: CONTRACT_ADDRESS,
            domainAddresses: [ADDR_B, ADDR_C],
            value: 50_000_000n,
            queryId: 5
        });

        expect(remove.messages).toHaveLength(1);
        expect(remove.messages[0]?.address).toBe(CONTRACT_ADDRESS);
        expect(remove.messages[0]?.amount).toBe('50000000');
        expect(remove.meta?.kind).toBe('AutobidderBatchRemoveDomains');

        const withdraw = sdk.tx.automation.bidder.withdraw({
            autobidderAddress: CONTRACT_ADDRESS,
            value: 50_000_000n
        });
        expect(withdraw.messages[0]?.address).toBe(CONTRACT_ADDRESS);
        expect(withdraw.meta?.kind).toBe('AutobidderWithdraw');

        const claim = sdk.tx.automation.bidder.claimNft({
            autobidderAddress: CONTRACT_ADDRESS,
            nftAddress: NFT_ADDRESS,
            value: 1_260_000_000n
        });
        expect(claim.messages[0]?.address).toBe(CONTRACT_ADDRESS);
        expect(claim.messages[0]?.amount).toBe('1260000000');
        expect(claim.meta?.kind).toBe('AutobidderClaimNft');
    });

    it('reports the query id the cell actually encodes, including the implicit 0', () => {
        // The builders default the CELL's query id to 0 when the caller omits one, so the
        // reported id must be 0 too. Left as `undefined`, `webdom build-autobid-claim-nft-tx`
        // prints a transaction with no query id while broadcasting one that carries 0, and a
        // caller reconciling the resulting row on `automation.bidder-actions` has nothing to
        // match on.
        const claim = sdk.tx.automation.bidder.claimNft({
            autobidderAddress: CONTRACT_ADDRESS,
            nftAddress: NFT_ADDRESS,
            value: 1_260_000_000n
        });
        expect(claim.queryId).toBe(0);
        expect(claim.messages[0]?.payload).toBe(
            Autobidder.claimNftMessage(Address.parse(NFT_ADDRESS), 1n, 0).toBoc().toString('base64')
        );

        expect(sdk.tx.automation.bidder.withdraw({
            autobidderAddress: CONTRACT_ADDRESS,
            value: 50_000_000n
        }).queryId).toBe(0);
        expect(sdk.tx.automation.bidder.removeDomains({
            autobidderAddress: CONTRACT_ADDRESS,
            domainAddresses: [ADDR_B],
            value: 50_000_000n
        }).queryId).toBe(0);
        expect(sdk.tx.automation.buyer.withdraw({
            autobuyerAddress: CONTRACT_ADDRESS,
            value: 50_000_000n
        }).queryId).toBe(0);

        // An explicit id is still passed through unchanged.
        expect(sdk.tx.automation.bidder.claimNft({
            autobidderAddress: CONTRACT_ADDRESS,
            nftAddress: NFT_ADDRESS,
            value: 1_260_000_000n,
            queryId: 77
        }).queryId).toBe(77);
    });

    it('reports the implicit query id 0 on the proxy WithdrawNft too', async () => {
        const stub = nftClientStub(PROXY_ADDRESS);
        const client = createWebdomSdk({ tonClient: stub.client as any });

        const transaction = await client.tx.automation.buyer.withdrawNft({
            nftAddress: NFT_ADDRESS,
            proxyVerifiers: [PROXY_ADDRESS],
            nftOwnerAddress: PROXY_ADDRESS,
            value: 100_000_000n
        });

        expect(transaction.queryId).toBe(0);
        expect(transaction.messages[0]?.payload).toBe(
            ProxyVerifier.withdrawNftMessage(Address.parse(NFT_ADDRESS), 1n, 0).toBoc().toString('base64')
        );
    });

    it('collapses duplicate domains and enforces the contract batch bound', () => {
        const many = Array.from({ length: 65 }, (_, index) => {
            const suffix = index.toString(16).padStart(2, '0');
            return Address.parseRaw(`0:${suffix.repeat(32)}`);
        });

        expect(() => sdk.tx.automation.bidder.removeDomains({
            autobidderAddress: CONTRACT_ADDRESS,
            domainAddresses: many,
            value: 50_000_000n
        })).toThrow(/at most 64/);

        // 65 entries, but only one distinct key: a set, so it fits.
        const deduplicated = sdk.tx.automation.bidder.removeDomains({
            autobidderAddress: CONTRACT_ADDRESS,
            domainAddresses: Array.from({ length: 65 }, () => ADDR_B),
            value: 50_000_000n,
            queryId: 2
        });
        expect(deduplicated.messages[0]?.payload).toBe(
            Autobidder.batchRemoveDomainsMessage([ADDR_B], 2).toBoc().toString('base64')
        );

        expect(() => sdk.tx.automation.bidder.removeDomains({
            autobidderAddress: CONTRACT_ADDRESS,
            domainAddresses: [],
            value: 50_000_000n
        })).toThrow(/at least one domain/);
    });

    it('refuses to build an automation message without an attach value', () => {
        expect(() => sdk.tx.automation.bidder.claimNft({
            autobidderAddress: CONTRACT_ADDRESS,
            nftAddress: NFT_ADDRESS,
            value: 0n
        })).toThrow(/bidder\.claim_nft_value on GET \/automation\/bidder/);

        expect(() => sdk.tx.automation.buyer.withdraw({
            autobuyerAddress: CONTRACT_ADDRESS,
            value: 0n
        })).toThrow(/wallet_messages\.user_message_value on GET \/automation\/buyer\/config/);
    });

    it('routes WithdrawNft to the proxy that owns the NFT, not to the autobuyer', async () => {
        const stub = nftClientStub(PROXY_ADDRESS);
        const client = createWebdomSdk({ tonClient: stub.client as any });

        const transaction = await client.tx.automation.buyer.withdrawNft({
            nftAddress: NFT_ADDRESS,
            proxyVerifiers: { [SALE_CODE_HASH]: PROXY_ADDRESS },
            value: 100_000_000n,
            queryId: 9
        });

        expect(stub.calls()).toBe(1);
        expect(transaction.messages[0]?.address).toBe(PROXY_ADDRESS);
        expect(transaction.messages[0]?.address).not.toBe(CONTRACT_ADDRESS);
        expect(transaction.meta?.kind).toBe('ProxyVerifierWithdrawNft');
        expect(opcodeOf(
            Autobuyer.withdrawMessage(0n)
        )).not.toBe(0x91000002);
    });

    it('refuses WithdrawNft when the NFT is not held by one of the caller\'s proxies', async () => {
        const stub = nftClientStub(CONTRACT_ADDRESS);
        const client = createWebdomSdk({ tonClient: stub.client as any });

        await expect(client.tx.automation.buyer.withdrawNft({
            nftAddress: NFT_ADDRESS,
            proxyVerifiers: { [SALE_CODE_HASH]: PROXY_ADDRESS },
            value: 100_000_000n
        })).rejects.toThrow(/not one of this buyer's proxy verifiers/);
    });

    it('skips the owner lookup when the owner is supplied, but still verifies it', async () => {
        const stub = nftClientStub(PROXY_ADDRESS);
        const client = createWebdomSdk({ tonClient: stub.client as any });

        const transaction = await client.tx.automation.buyer.withdrawNft({
            nftAddress: NFT_ADDRESS,
            proxyVerifiers: [PROXY_ADDRESS],
            nftOwnerAddress: PROXY_ADDRESS,
            value: 100_000_000n
        });

        expect(stub.calls()).toBe(0);
        expect(transaction.messages[0]?.address).toBe(PROXY_ADDRESS);

        await expect(client.tx.automation.buyer.withdrawNft({
            nftAddress: NFT_ADDRESS,
            proxyVerifiers: [PROXY_ADDRESS],
            nftOwnerAddress: CONTRACT_ADDRESS,
            value: 100_000_000n
        })).rejects.toThrow(/not one of this buyer's proxy verifiers/);
    });
});
