import { WalletAnalysis } from './wallet';

/**
 * Cohort tag assigned to a wallet
 */
export interface CohortTag {
  /** Unique identifier (e.g., 'whale', 'dormant') */
  id: string;

  /** Display name with emoji (e.g., '🐋 Whale') */
  name: string;

  /** Hex color for UI display */
  color: string;
}

/**
 * Rule operators for cohort classification
 */
export type CohortOperator = 'gt' | 'lt' | 'eq' | 'between';

/**
 * Single rule for cohort classification
 */
export interface CohortRule {
  /** Field from WalletAnalysis to evaluate (numeric fields only) */
  field: 'balance' | 'nativeBalance' | 'txCount' | 'tokenCount' | 'nftCount' | 'walletAge' | 'daysSinceLastTx';

  /** Comparison operator */
  operator: CohortOperator;

  /** Value to compare against (single number or range) */
  value: number | [number, number];
}

/**
 * Complete definition of a cohort with classification rules
 */
export interface CohortDefinition {
  /** Unique identifier */
  id: string;

  /** Display name with emoji */
  name: string;

  /** User-friendly description of the cohort */
  description: string;

  /** Emoji icon */
  icon: string;

  /** Hex color for UI display */
  color: string;

  /** Rules to determine if a wallet belongs to this cohort */
  rules: CohortRule[];
}

/**
 * Cache entry for analyzed wallet data
 */
export interface CacheEntry {
  /** Analyzed wallet data */
  data: WalletAnalysis;

  /** Unix timestamp when cached */
  cachedAt: number;

  /** Unix timestamp when cache expires (7 days) */
  expiresAt: number;
}

/**
 * Cache storage structure (keyed by wallet address)
 */
export interface AnalysisCache {
  [address: string]: CacheEntry;
}

/**
 * Statistics for cohort distribution
 */
export interface CohortStats {
  /** Cohort information */
  cohort: CohortTag;

  /** Number of wallets in this cohort */
  count: number;

  /** Percentage of total wallets */
  percentage: number;
}
