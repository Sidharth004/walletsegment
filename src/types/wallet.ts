import { CohortTag } from './cohort';
import { WalletInsights } from './insights';

/**
 * Complete analysis data for a single wallet address
 */
export interface WalletAnalysis {
  /** Ethereum wallet address */
  address: string;

  /** ETH balance in USD */
  balance: number;

  /** Native ETH amount (not in USD) */
  nativeBalance: number;

  /** Total transaction count */
  txCount: number;

  /** Number of ERC-20 tokens held */
  tokenCount: number;

  /** Number of NFTs owned */
  nftCount: number;

  /** Date of first transaction (null if no transactions) */
  firstTxDate: Date | null;

  /** Date of last transaction (null if no transactions) */
  lastTxDate: Date | null;

  /** Wallet age in days since first transaction */
  walletAge: number;

  /** Days since last transaction */
  daysSinceLastTx: number;

  /** Array of cohort tags this wallet belongs to */
  cohorts: CohortTag[];

  /** Timestamp when this analysis was performed */
  analyzedAt: Date;

  /**
   * Extended wallet insights (optional)
   * Contains detailed analytics like token holdings, protocol interactions, etc.
   * This is loaded separately when user requests wallet details
   */
  insights?: WalletInsights;
}

/**
 * Error information for failed wallet analysis
 */
export interface WalletAnalysisError {
  address: string;
  reason: string;
}

/**
 * Response from batch wallet analysis API
 */
export interface BatchAnalysisResponse {
  /** Successfully analyzed wallets */
  results: WalletAnalysis[];

  /** Number of wallets loaded from cache */
  cached: number;

  /** Number of wallets freshly fetched from API */
  fetched: number;

  /** Errors encountered during analysis */
  errors: WalletAnalysisError[];
}

/**
 * Request payload for batch wallet analysis
 */
export interface BatchAnalysisRequest {
  /** Array of wallet addresses to analyze */
  addresses: string[];

  /** Force fresh fetch, bypassing cache */
  forceFresh?: boolean;
}
