/**
 * Wallet Insights Type Definitions
 * Extended analytics data for individual wallet addresses
 */

/**
 * Represents a single token holding in a wallet
 */
export interface TokenHolding {
  // Token contract address
  contractAddress: string;

  // Token name (e.g., "Wrapped Ether")
  name: string;

  // Token symbol (e.g., "WETH")
  symbol: string;

  // Raw token balance (string to handle large numbers)
  balance: string;

  // Formatted balance (human-readable, e.g., "1.5")
  formattedBalance: number;

  // Number of decimals for this token
  decimals: number;

  // Current price per token in USD
  priceUsd: number;

  // Total value of holdings in USD
  valueUsd: number;
}

/**
 * Represents interaction with a DeFi protocol
 */
export interface ProtocolInteraction {
  // Protocol name (e.g., "Uniswap", "Aave")
  name: string;

  // Protocol category (DEX, Lending, etc.)
  category: 'DEX' | 'Lending' | 'Staking' | 'Bridge' | 'Other';

  // Number of interactions with this protocol
  interactionCount: number;

  // Last interaction date
  lastInteraction: Date | null;

  // Protocol logo URL (optional)
  logoUrl?: string;
}

/**
 * Transaction velocity metrics
 */
export interface TransactionVelocity {
  // Average transactions per day
  txPerDay: number;

  // Average transactions per week
  txPerWeek: number;

  // Average transactions per month
  txPerMonth: number;

  // Most active period (e.g., "Last 7 days")
  peakPeriod?: string;
}

/**
 * Profit/Loss estimation for wallet
 */
export interface ProfitLossEstimate {
  // Initial portfolio value (at first transaction)
  initialValueUsd: number;

  // Current portfolio value
  currentValueUsd: number;

  // Absolute profit/loss in USD
  profitLossUsd: number;

  // Percentage gain/loss
  profitLossPercent: number;

  // Whether this is a gain (true) or loss (false)
  isProfit: boolean;

  // Note about estimation accuracy
  disclaimer: string;
}

/**
 * Known wallet label information
 */
export interface WalletLabel {
  // Human-readable label
  label: string;

  // Type of entity (Exchange, DAO, Celebrity, etc.)
  type: 'Exchange' | 'DAO' | 'Celebrity' | 'Protocol' | 'Other';

  // ENS name if available
  ensName?: string;

  // Additional context or description
  description?: string;

  // Verification status
  verified: boolean;
}

/**
 * Complete wallet insights data
 * Contains all enhanced analytics for a single wallet
 */
export interface WalletInsights {
  // Wallet address this data belongs to
  address: string;

  // Top 5 token holdings with USD values
  topTokens: TokenHolding[];

  // DeFi protocols this wallet has interacted with
  protocols: ProtocolInteraction[];

  // Transaction velocity metrics
  velocity: TransactionVelocity;

  // Estimated profit/loss
  profitLoss: ProfitLossEstimate | null;

  // Known wallet label (if applicable)
  label: WalletLabel | null;

  // When this insights data was fetched
  fetchedAt: Date;
}

/**
 * Request parameters for fetching wallet insights
 */
export interface FetchInsightsRequest {
  // Wallet address to analyze
  address: string;

  // Whether to force fresh data (bypass cache)
  forceFresh?: boolean;

  // Which insights to fetch (optional - fetch all if not specified)
  include?: Array<'tokens' | 'protocols' | 'velocity' | 'profitLoss' | 'label'>;

  // Optional: Pre-fetched wallet data to avoid redundant API calls
  txCount?: number;
  walletAge?: number;
  currentBalance?: number;
  currentEthPrice?: number;
  firstTxDate?: string | null;
}

/**
 * Response from insights fetching
 */
export interface FetchInsightsResponse {
  // Success status
  success: boolean;

  // The insights data
  insights: WalletInsights | null;

  // Whether data was served from cache
  cached?: boolean;

  // Any errors that occurred
  error?: string;
}
