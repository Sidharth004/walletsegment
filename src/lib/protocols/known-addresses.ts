/**
 * Known DeFi Protocol Addresses Database
 *
 * This file contains contract addresses for major DeFi protocols
 * Used to detect which protocols a wallet has interacted with
 */

import { ProtocolInteraction } from '@/types/insights';

/**
 * Protocol category type (matches ProtocolInteraction type)
 */
type ProtocolCategory = 'DEX' | 'Lending' | 'Staking' | 'Bridge' | 'Other';

/**
 * Known protocol contract address mapping
 */
interface KnownProtocol {
  // Protocol display name
  name: string;

  // Protocol category
  category: ProtocolCategory;

  // Main contract addresses (lowercase for comparison)
  addresses: string[];

  // Optional logo URL
  logoUrl?: string;
}

/**
 * Database of known DeFi protocols
 * All addresses are lowercase for case-insensitive matching
 */
export const KNOWN_PROTOCOLS: KnownProtocol[] = [
  // ========================================
  // DEX (Decentralized Exchanges)
  // ========================================
  {
    name: 'Uniswap V2',
    category: 'DEX',
    addresses: [
      '0x7a250d5630b4cf539739df2c5dacb4c659f2488d', // Uniswap V2 Router
      '0x5c69bee701ef814a2b6a3edd4b1652cb9cc5aa6f', // Uniswap V2 Factory
    ],
  },
  {
    name: 'Uniswap V3',
    category: 'DEX',
    addresses: [
      '0xe592427a0aece92de3edee1f18e0157c05861564', // Uniswap V3 Router
      '0x1f98431c8ad98523631ae4a59f267346ea31f984', // Uniswap V3 Factory
    ],
  },
  {
    name: 'SushiSwap',
    category: 'DEX',
    addresses: [
      '0xd9e1ce17f2641f24ae83637ab66a2cca9c378b9f', // SushiSwap Router
      '0xc0aee478e3658e2610c5f7a4a2e1777ce9e4f2ac', // SushiSwap Factory
    ],
  },
  {
    name: '1inch',
    category: 'DEX',
    addresses: [
      '0x1111111254eeb25477b68fb85ed929f73a960582', // 1inch V5 Router
      '0x111111125421ca6dc452d289314280a0f8842a65', // 1inch V4 Router
    ],
  },
  {
    name: 'Curve',
    category: 'DEX',
    addresses: [
      '0xd51a44d3fae010294c616388b506acda1bfaae46', // Curve Registry
      '0x90e00ace148ca3b23ac1bc8c240c2a7dd9c2d7f5', // Curve Router
    ],
  },

  // ========================================
  // Lending Protocols
  // ========================================
  {
    name: 'Aave V2',
    category: 'Lending',
    addresses: [
      '0x7d2768de32b0b80b7a3454c06bdac94a69ddc7a9', // Aave V2 Lending Pool
      '0x7fc66500c84a76ad7e9c93437bfc5ac33e2ddae9', // AAVE Token
    ],
  },
  {
    name: 'Aave V3',
    category: 'Lending',
    addresses: [
      '0x87870bca3f3fd6335c3f4ce8392d69350b4fa4e2', // Aave V3 Pool
    ],
  },
  {
    name: 'Compound',
    category: 'Lending',
    addresses: [
      '0x3d9819210a31b4961b30ef54be2aed79b9c9cd3b', // Compound Comptroller
      '0xc00e94cb662c3520282e6f5717214004a7f26888', // COMP Token
    ],
  },
  {
    name: 'MakerDAO',
    category: 'Lending',
    addresses: [
      '0x9f8f72aa9304c8b593d555f12ef6589cc3a579a2', // MKR Token
      '0x6b175474e89094c44da98b954eedeac495271d0f', // DAI Token
    ],
  },

  // ========================================
  // Staking Protocols
  // ========================================
  {
    name: 'Lido',
    category: 'Staking',
    addresses: [
      '0xae7ab96520de3a18e5e111b5eaab095312d7fe84', // Lido stETH
      '0x5a98fcbea516cf06857215779fd812ca3bef1b32', // Lido DAO
    ],
  },
  {
    name: 'Rocket Pool',
    category: 'Staking',
    addresses: [
      '0xae78736cd615f374d3085123a210448e74fc6393', // Rocket Pool rETH
      '0x1470773bbc5d2ab106fa6976466c6a1cc0ecef18', // Rocket Pool Storage
    ],
  },

  // ========================================
  // Bridge Protocols
  // ========================================
  {
    name: 'Polygon Bridge',
    category: 'Bridge',
    addresses: [
      '0xa0c68c638235ee32657e8f720a23cec1bfc77c77', // Polygon Bridge
    ],
  },
  {
    name: 'Arbitrum Bridge',
    category: 'Bridge',
    addresses: [
      '0x8315177ab297ba92a06054ce80a67ed4dbd7ed3a', // Arbitrum Bridge
    ],
  },
  {
    name: 'Optimism Bridge',
    category: 'Bridge',
    addresses: [
      '0x99c9fc46f92e8a1c0dec1b1747d010903e884be1', // Optimism Bridge
    ],
  },

  // ========================================
  // Other Notable Protocols
  // ========================================
  {
    name: 'OpenSea',
    category: 'Other',
    addresses: [
      '0x00000000006c3852cbef3e08e8df289169ede581', // OpenSea Seaport
      '0x7be8076f4ea4a4ad08075c2508e481d6c946d12b', // OpenSea Registry
    ],
  },
  {
    name: 'ENS',
    category: 'Other',
    addresses: [
      '0x57f1887a8bf19b14fc0df6fd9b2acc9af147ea85', // ENS NFT
      '0x283af0b28c62c092c9727f1ee09c02ca627eb7f5', // ENS Controller
    ],
  },
];

/**
 * Lookup a protocol by contract address
 *
 * @param address - Contract address to lookup (case-insensitive)
 * @returns Protocol information if found, null otherwise
 */
export function lookupProtocol(address: string): KnownProtocol | null {
  // Normalize address to lowercase for comparison
  const normalizedAddress = address.toLowerCase();

  // Find protocol that includes this address
  const protocol = KNOWN_PROTOCOLS.find((p) =>
    p.addresses.includes(normalizedAddress)
  );

  return protocol || null;
}

/**
 * Get all protocols by category
 *
 * @param category - Protocol category to filter by
 * @returns Array of protocols in that category
 */
export function getProtocolsByCategory(
  category: ProtocolCategory
): KnownProtocol[] {
  return KNOWN_PROTOCOLS.filter((p) => p.category === category);
}

/**
 * Get total number of known protocols
 */
export function getProtocolCount(): number {
  return KNOWN_PROTOCOLS.length;
}
