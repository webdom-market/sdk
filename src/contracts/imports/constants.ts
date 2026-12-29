import { Address, toNano } from '@ton/core';

import { DEFAULT_WEBDOM_CONTRACT_ADDRESSES } from '../../config';

export const OpCodes = {
    GET_STATIC_DATA: 0x2fcb26a2,
    REPORT_STATIC_DATA: 0x8b771735,
    GET_STORAGE_DATA: 0x5b88e5cc,
    REPORT_STORAGE_DATA: 0xaab4a8ef,
    FILL_UP_BALANCE: 0x0609e47b,
    EXCESSES: 0xd53276db,

    TRANSFER_JETTON: 0x0f8a7ea5,
    TRANSFER_NOTIFICATION: 0x7362d09c,
    PROVIDE_WALLET_ADDRESS: 0x2c76b973,
    TAKE_WALLET_ADDRESS: 0xd1735400,
    BURN_JETTON: 0x595f07bc,

    TRANSFER_NFT: 0x5fcc3d14,
    OWNERSHIP_ASSIGNED: 0x05138d91,

    OUTBID_NOTIFICATION: 0x557cea20,
    CHANGE_DNS_RECORD: 0x4eb1f0f9,
    DNS_BALANCE_RELEASE: 0x4ed14b65,
    EDIT_CONTENT: 0x1a0b9d51,

    COUNTERPROPOSE: 0xfa5a9543,

    CANCEL_DEAL: 0x8ea53895,
    CHANGE_PRICE: 0x96189f94,
    CHANGE_VALID_UNTIL: 0xfd265ff8,
    RENEW_DOMAIN: 0x2e9ead29,
    RENEWAL_FEE: 0x975f5690,
    MAKE_HOT: 0x504b6dd7,
    MAKE_COLORED: 0x96dc2804,
    SET_AUTORENEW_PARAMS: 0x95ff2735,
    TRIGGER_AUTORENEW: 0x65f9a0b1,
    AUTORENEW_PREPAY: 0x299a3bd5,

    SEND_ANY_MESSAGE: 0xa47d989c,
    SET_CODE: 0xe2d2d211,
    WITHDRAW_TON: 0x37726bdb,
    WITHDRAW_JETTON: 0x11c09682,

    STOP_AUCTION: 0x793be3b5,
    BUY_SUBSCRIPTION: 0xd5518b6b,
    MOVE_UP_SALE: 0xa49fac67,

    STOP_TELEITEM_AUCTION: 0x371638ae,

    /**
     * Autobidder / Autobuyer contracts -- the five UNSIGNED,
     * sender-authenticated user internals this SDK builds locally. Everything else on
     * those contracts is backend co-signed and arrives as an opaque BOC from a
     * `POST /automation/**\/prepare` route; see `src/contracts/autobidders` and
     * `src/contracts/autobuyers`.
     *
     * Mirrors the backend's auto-bid and auto-buy gas constants.
     */
    AUTOBIDDER_BATCH_REMOVE_DOMAINS: 0xabd00004,
    AUTOBIDDER_WITHDRAW: 0xabd00005,
    AUTOBIDDER_CLAIM_NFT: 0xabd00006,
    AUTOBUYER_WITHDRAW_INTERNAL: 0xab000004,
    /**
     * ProxyVerifier opcode, not the Autobuyer's -- sending it to the Autobuyer is a
     * no-op that burns the attached value.
     */
    PROXY_WITHDRAW_NFT: 0x91000002
} as const;

export const Tons = {
    MIN_RESERVE: toNano('0.015'),
    MIN_EXCESS: toNano('0.01'),
    NFT_TRANSFER: toNano('0.03'),
    JETTON_TRANSFER: toNano('0.05'),
    RENEW_DOMAIN: toNano('0.02'),
    RENEW_REQUEST: toNano('0.1'),
    AUTORENEW_TX_PER_ITER: toNano('0.04'),
    AUTORENEW_MARKETPLACE_FEE: toNano('0.1'),
    AUTORENEW_TOPUP_GAS_BUFFER: toNano('0.01'),
    PURCHASE_NOTIFICATION: toNano('0.03'),
    NOTIFY_MARKETPLACE: toNano('0.01'),
    SERVICE_PAYMENT: toNano('0.1') // forwarded with a WEB3 service payment; the marketplace refuses less and returns the rest
} as const;

export const Exceptions = {
    OUT_OF_GAS: 13,
    DEAL_NOT_ACTIVE: 44,
    DOMAIN_EXPIRED: 45,
    ALREADY_DEPLOYED: 46,
    INCORRECT_DOMAIN: 47,
    CANT_CANCEL_DEAL: 48,
    INCORRECT_VALID_UNTIL: 49,
    INCORRECT_SENDER: 50,
    NOT_ENOUGH_JETTONS: 52,

    BID_TOO_LOW: 61,
    AUCTION_STARTED: 62,
    AUCTION_NOT_ENDED: 63,

    PRICE_TOO_LOW: 70,
    EMPTY_DICT: 71,
    INCORRECT_TIME_RANGE: 72,
    INCORRECT_BID_INCREMENT: 73,
    INCORRECT_TIME_INCREMENT: 74,

    WRONG_CHAIN: 333,
    UNSUPPORTED_OP: 0xffff
} as const;

export const Addresses = {
    MARKETPLACE: DEFAULT_WEBDOM_CONTRACT_ADDRESSES.marketplace,
    ADMIN: DEFAULT_WEBDOM_CONTRACT_ADDRESSES.admin,
    WEB3: DEFAULT_WEBDOM_CONTRACT_ADDRESSES.web3,
    USDT: DEFAULT_WEBDOM_CONTRACT_ADDRESSES.usdt,
    BURN: DEFAULT_WEBDOM_CONTRACT_ADDRESSES.burn,
    NATIVE_VAULT: DEFAULT_WEBDOM_CONTRACT_ADDRESSES.nativeVault,
    WEB3_VAULT: DEFAULT_WEBDOM_CONTRACT_ADDRESSES.web3Vault,
    USDT_VAULT: DEFAULT_WEBDOM_CONTRACT_ADDRESSES.usdtVault,
    USDT_POOL: DEFAULT_WEBDOM_CONTRACT_ADDRESSES.usdtPool,
    WEB3_POOL: DEFAULT_WEBDOM_CONTRACT_ADDRESSES.web3Pool,
    TON_DNS_COLLECTION: DEFAULT_WEBDOM_CONTRACT_ADDRESSES.tonDnsCollection,
    TG_USERNAMES_COLLECTION: DEFAULT_WEBDOM_CONTRACT_ADDRESSES.tgUsernamesCollection,
    FRAGMENT: Address.parse('EQBAjaOyi2wGWlk-EDkSabqqnF-MrrwMadnwqrurKpkla9nE'),
    BIDASK_USDT_TON_POOL: Address.parse('EQAAS3mks4oGKCfJ7VaTLITfqaWC5InGCw00g-b-k70IzLO2'),
    BIDASK_WEB3_TON_POOL: Address.parse('EQCzg1_XHyxDsd-0GHtSBct9cDSet058Bs61qf8MyC8ejRWr')
} as const;

export function getCurrencyToPool() {
    return {
        USDT: Addresses.USDT_POOL,
        WEB3: Addresses.WEB3_POOL
    };
}

export function getCurrencyToVault() {
    return {
        TON: Addresses.NATIVE_VAULT,
        USDT: Addresses.USDT_VAULT,
        WEB3: Addresses.WEB3_VAULT
    };
}

/**
 * Bounds the automation contracts enforce on the messages this SDK builds.
 * Mirrors the backend's auto-bid constant of the same name.
 */
export const AutomationLimits = {
    /** Per-message ceiling on `BatchRemoveDomains` keys (the contract's loop bound). */
    MAX_DOMAIN_BATCH: 64
} as const;

export const WORKCHAIN = 0;
export const ONE_TON = 1000000000n;
export const ONE_DAY = 24 * 60 * 60;
export const ONE_YEAR = 366 * ONE_DAY;
export const COMMISSION_DIVIDER = 10000;
export const AUCTION_START_TIME = 1659171600;
export const MIN_PRICE_START_TIME = AUCTION_START_TIME + 2592000 * 22 + 1;
export const PUBLIC_KEY = 0xe98d001ef7371d99c374f9986ce74dcebaa7ee455ee00f1db8d0631405af8bdfn;
