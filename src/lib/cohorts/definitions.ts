import { CohortDefinition } from '@/types/cohort';

/**
 * Predefined cohort definitions with classification rules
 * These cohorts automatically categorize wallets based on on-chain behavior
 */
export const COHORT_DEFINITIONS: CohortDefinition[] = [
  {
    id: 'whale',
    name: '🐋 Whale',
    description: 'High-value wallets with over $50,000 in ETH',
    icon: '🐋',
    color: '#3B82F6', // blue
    rules: [
      {
        field: 'balance',
        operator: 'gt',
        value: 50000,
      },
    ],
  },
  {
    id: 'diamond_hands',
    name: '💎 Diamond Hands',
    description: 'Long-term holders active for over a year with recent activity',
    icon: '💎',
    color: '#8B5CF6', // purple
    rules: [
      {
        field: 'walletAge',
        operator: 'gt',
        value: 365,
      },
      {
        field: 'daysSinceLastTx',
        operator: 'lt',
        value: 30,
      },
    ],
  },
  {
    id: 'dormant',
    name: '😴 Dormant',
    description: 'Inactive wallets with no transactions in over 6 months',
    icon: '😴',
    color: '#6B7280', // gray
    rules: [
      {
        field: 'daysSinceLastTx',
        operator: 'gt',
        value: 180,
      },
    ],
  },
  {
    id: 'defi_power_user',
    name: '⚡ DeFi Power User',
    description: 'Highly active wallets with many tokens and transactions',
    icon: '⚡',
    color: '#10B981', // green
    rules: [
      {
        field: 'tokenCount',
        operator: 'gt',
        value: 10,
      },
      {
        field: 'txCount',
        operator: 'gt',
        value: 100,
      },
    ],
  },
  {
    id: 'new_wallet',
    name: '🆕 New Wallet',
    description: 'Recently created wallets less than 30 days old',
    icon: '🆕',
    color: '#F59E0B', // amber
    rules: [
      {
        field: 'walletAge',
        operator: 'lt',
        value: 30,
      },
    ],
  },
  {
    id: 'nft_collector',
    name: '🎨 NFT Collector',
    description: 'Wallets holding 5 or more NFTs',
    icon: '🎨',
    color: '#EC4899', // pink
    rules: [
      {
        field: 'nftCount',
        operator: 'gt',
        value: 5,
      },
    ],
  },
];

/**
 * Get cohort definition by ID
 * @param id Cohort identifier
 * @returns CohortDefinition or undefined if not found
 */
export function getCohortById(id: string): CohortDefinition | undefined {
  return COHORT_DEFINITIONS.find((cohort) => cohort.id === id);
}

/**
 * Get all cohort IDs
 * @returns Array of cohort IDs
 */
export function getAllCohortIds(): string[] {
  return COHORT_DEFINITIONS.map((cohort) => cohort.id);
}

/**
 * Get cohort tag (minimal info for display)
 * @param id Cohort identifier
 * @returns Object with id, name, and color
 */
export function getCohortTag(id: string): { id: string; name: string; color: string } | null {
  const cohort = getCohortById(id);
  if (!cohort) return null;

  return {
    id: cohort.id,
    name: cohort.name,
    color: cohort.color,
  };
}
