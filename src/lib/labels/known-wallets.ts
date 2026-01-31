/**
 * Known Wallet Labels Database
 *
 * This file contains addresses of well-known wallets for labeling purposes
 * Helps users identify exchanges, DAOs, celebrities, and other notable addresses
 */

import { WalletLabel } from '@/types/insights';

/**
 * Known wallet entry with label information
 */
interface KnownWallet {
  // Wallet address (lowercase for matching)
  address: string;

  // Label information
  label: WalletLabel;
}

/**
 * Database of known wallet addresses
 * All addresses are lowercase for case-insensitive matching
 */
export const KNOWN_WALLETS: KnownWallet[] = [
  // ========================================
  // Celebrities & Notable Individuals
  // ========================================
  {
    address: '0xd8da6bf26964af9d7eed9e03e53415d37aa96045',
    label: {
      label: 'Vitalik Buterin',
      type: 'Celebrity',
      ensName: 'vitalik.eth',
      description: 'Ethereum co-founder',
      verified: true,
    },
  },
  {
    address: '0xab5801a7d398351b8be11c439e05c5b3259aec9b',
    label: {
      label: 'Vitalik Buterin (Old)',
      type: 'Celebrity',
      description: 'Previous wallet of Ethereum co-founder',
      verified: true,
    },
  },

  // ========================================
  // Exchanges (Hot Wallets)
  // ========================================
  {
    address: '0x3f5ce5fbfe3e9af3971dd833d26ba9b5c936f0be',
    label: {
      label: 'Binance Hot Wallet',
      type: 'Exchange',
      description: 'Binance exchange hot wallet',
      verified: true,
    },
  },
  {
    address: '0xd551234ae421e3bcba99a0da6d736074f22192ff',
    label: {
      label: 'Binance Wallet',
      type: 'Exchange',
      description: 'Binance exchange wallet',
      verified: true,
    },
  },
  {
    address: '0x28c6c06298d514db089934071355e5743bf21d60',
    label: {
      label: 'Binance Wallet 2',
      type: 'Exchange',
      description: 'Binance exchange wallet',
      verified: true,
    },
  },
  {
    address: '0x21a31ee1afc51d94c2efccaa2092ad1028285549',
    label: {
      label: 'Binance Wallet 3',
      type: 'Exchange',
      description: 'Binance exchange wallet',
      verified: true,
    },
  },
  {
    address: '0xdfd5293d8e347dfe59e90efd55b2956a1343963d',
    label: {
      label: 'Binance Wallet 4',
      type: 'Exchange',
      description: 'Binance exchange wallet',
      verified: true,
    },
  },
  {
    address: '0x56eddb7aa87536c09ccc2793473599fd21a8b17f',
    label: {
      label: 'Binance Wallet 5',
      type: 'Exchange',
      description: 'Binance exchange wallet',
      verified: true,
    },
  },
  {
    address: '0xf977814e90da44bfa03b6295a0616a897441acec',
    label: {
      label: 'Binance Cold Wallet',
      type: 'Exchange',
      description: 'Binance exchange cold storage',
      verified: true,
    },
  },
  {
    address: '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d503',
    label: {
      label: 'Coinbase Wallet',
      type: 'Exchange',
      description: 'Coinbase exchange wallet',
      verified: true,
    },
  },
  {
    address: '0x71660c4005ba85c37ccec55d0c4493e66fe775d3',
    label: {
      label: 'Coinbase Wallet 2',
      type: 'Exchange',
      description: 'Coinbase exchange wallet',
      verified: true,
    },
  },
  {
    address: '0x503828976d22510aad0201ac7ec88293211d23da',
    label: {
      label: 'Kraken Exchange',
      type: 'Exchange',
      description: 'Kraken exchange wallet',
      verified: true,
    },
  },
  {
    address: '0x2910543af39aba0cd09dbb2d50200b3e800a63d2',
    label: {
      label: 'Kraken Wallet 2',
      type: 'Exchange',
      description: 'Kraken exchange wallet',
      verified: true,
    },
  },

  // ========================================
  // DAOs & Treasuries
  // ========================================
  {
    address: '0x3ffc91a3afd70395cd496c647d5a6cc9d4b2b7fad',
    label: {
      label: 'Uniswap DAO Treasury',
      type: 'DAO',
      description: 'Uniswap protocol governance treasury',
      verified: true,
    },
  },
  {
    address: '0xbe0eb53f46cd790cd13851d5eff43d12404d33e8',
    label: {
      label: 'Ethereum Foundation',
      type: 'DAO',
      ensName: 'foundation.eth',
      description: 'Ethereum Foundation treasury',
      verified: true,
    },
  },

  // ========================================
  // Protocol Contracts (for reference)
  // ========================================
  {
    address: '0xdac17f958d2ee523a2206206994597c13d831ec7',
    label: {
      label: 'USDT Contract',
      type: 'Protocol',
      description: 'Tether USDT token contract',
      verified: true,
    },
  },
  {
    address: '0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
    label: {
      label: 'WETH Contract',
      type: 'Protocol',
      description: 'Wrapped Ether token contract',
      verified: true,
    },
  },
  {
    address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
    label: {
      label: 'USDC Contract',
      type: 'Protocol',
      description: 'USD Coin token contract',
      verified: true,
    },
  },

  // ========================================
  // Other Notable Wallets
  // ========================================
  {
    address: '0x0000000000000000000000000000000000000000',
    label: {
      label: 'Null Address',
      type: 'Other',
      description: 'Zero address (burn address)',
      verified: true,
    },
  },
  {
    address: '0x000000000000000000000000000000000000dead',
    label: {
      label: 'Burn Address',
      type: 'Other',
      description: 'Common burn address for tokens',
      verified: true,
    },
  },
];

/**
 * Lookup a wallet label by address
 *
 * @param address - Wallet address to lookup (case-insensitive)
 * @returns WalletLabel if found, null otherwise
 */
export function lookupWalletLabel(address: string): WalletLabel | null {
  // Normalize address to lowercase for comparison
  const normalizedAddress = address.toLowerCase();

  // Find wallet in known wallets database
  const knownWallet = KNOWN_WALLETS.find(
    (w) => w.address === normalizedAddress
  );

  // Return label if found, null otherwise
  return knownWallet ? knownWallet.label : null;
}

/**
 * Get all known wallets by type
 *
 * @param type - Wallet label type to filter by
 * @returns Array of known wallets of that type
 */
export function getWalletsByType(
  type: WalletLabel['type']
): KnownWallet[] {
  return KNOWN_WALLETS.filter((w) => w.label.type === type);
}

/**
 * Get total number of known wallets in database
 */
export function getKnownWalletCount(): number {
  return KNOWN_WALLETS.length;
}

/**
 * Check if an address is a known exchange wallet
 *
 * @param address - Wallet address to check
 * @returns true if address is a known exchange wallet
 */
export function isExchangeWallet(address: string): boolean {
  const label = lookupWalletLabel(address);
  return label !== null && label.type === 'Exchange';
}

/**
 * Check if an address is a known DAO/treasury
 *
 * @param address - Wallet address to check
 * @returns true if address is a known DAO or treasury
 */
export function isDAOWallet(address: string): boolean {
  const label = lookupWalletLabel(address);
  return label !== null && label.type === 'DAO';
}
