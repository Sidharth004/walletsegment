/**
 * Wallet Insights Data Fetchers
 *
 * This file contains all data fetching functions for wallet insights:
 * 1. Token holdings breakdown
 * 2. Protocol interaction mapping
 * 3. Transaction velocity calculations
 * 4. Profit/loss estimates
 * 5. Wallet label resolution
 */

import { alchemyClient } from './client';
import {
  TokenHolding,
  ProtocolInteraction,
  TransactionVelocity,
  ProfitLossEstimate,
  WalletLabel,
  WalletInsights,
} from '@/types/insights';
import { lookupProtocol } from '../protocols/known-addresses';
import { lookupWalletLabel } from '../labels/known-wallets';
import { AssetTransfersCategory, SortingOrder } from 'alchemy-sdk';

// =============================================================================
// Feature 1: Token Holdings Breakdown
// =============================================================================

/**
 * Fetches token price in USD (placeholder implementation)
 * In production, integrate with CoinGecko or similar price API
 *
 * @param contractAddress - Token contract address
 * @param symbol - Token symbol (for logging)
 * @returns Price in USD
 */
async function getTokenPrice(
  contractAddress: string,
  symbol: string
): Promise<number> {
  // TODO: Integrate with real price API (CoinGecko, CoinMarketCap, etc.)
  // For now, return estimated prices for common tokens

  const normalizedAddress = contractAddress.toLowerCase();

  // Common token prices (hardcoded for MVP)
  const priceMap: Record<string, number> = {
    // WETH - Wrapped Ether
    '0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2': 3000,
    // USDT - Tether
    '0xdac17f958d2ee523a2206206994597c13d831ec7': 1,
    // USDC - USD Coin
    '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48': 1,
    // DAI - Dai Stablecoin
    '0x6b175474e89094c44da98b954eedeac495271d0f': 1,
    // WBTC - Wrapped Bitcoin
    '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599': 60000,
    // UNI - Uniswap
    '0x1f9840a85d5af5bf1d1762f925bdaddc4201f984': 10,
    // LINK - Chainlink
    '0x514910771af9ca656af840dff83e8264ecf986ca': 15,
    // AAVE - Aave Token
    '0x7fc66500c84a76ad7e9c93437bfc5ac33e2ddae9': 100,
  };

  return priceMap[normalizedAddress] || 0;
}

/**
 * Fetches top token holdings for a wallet with USD values
 *
 * @param address - Wallet address
 * @param limit - Maximum number of tokens to return (default: 5)
 * @returns Array of token holdings sorted by USD value
 */
export async function fetchTokenHoldings(
  address: string,
  limit: number = 5
): Promise<TokenHolding[]> {
  console.log(`[fetchTokenHoldings] Starting for address: ${address}`);
  const startTime = Date.now();

  try {
    // Step 1: Get all token balances from Alchemy
    console.log(`[fetchTokenHoldings] Fetching token balances from Alchemy...`);
    const balances = await alchemyClient.core.getTokenBalances(address);
    console.log(`[fetchTokenHoldings] Found ${balances.tokenBalances.length} total tokens`);

    // Step 2: Filter out zero balances
    const nonZeroBalances = balances.tokenBalances.filter(
      (token) =>
        token.tokenBalance !==
        '0x0000000000000000000000000000000000000000000000000000000000000000'
    );
    console.log(`[fetchTokenHoldings] ${nonZeroBalances.length} tokens with non-zero balances`);

    // Step 3: Fetch metadata and calculate values for each token
    const tokenHoldings: TokenHolding[] = [];

    for (const tokenBalance of nonZeroBalances) {
      try {
        // Get token metadata (name, symbol, decimals)
        const metadata = await alchemyClient.core.getTokenMetadata(
          tokenBalance.contractAddress
        );

        if (!metadata.decimals || !metadata.symbol) {
          // Skip tokens without proper metadata
          continue;
        }

        // Parse balance (it's in hex format)
        const balanceBigInt = BigInt(tokenBalance.tokenBalance || '0');
        const decimals = metadata.decimals;

        // Convert to human-readable format
        const formattedBalance =
          Number(balanceBigInt) / Math.pow(10, decimals);

        // Get token price in USD
        const priceUsd = await getTokenPrice(
          tokenBalance.contractAddress,
          metadata.symbol
        );

        // Calculate total value
        const valueUsd = formattedBalance * priceUsd;

        // Create token holding object
        const holding: TokenHolding = {
          contractAddress: tokenBalance.contractAddress,
          name: metadata.name || 'Unknown Token',
          symbol: metadata.symbol,
          balance: tokenBalance.tokenBalance || '0',
          formattedBalance,
          decimals,
          priceUsd,
          valueUsd,
        };

        tokenHoldings.push(holding);
      } catch (error) {
        console.error(
          `Error fetching metadata for token ${tokenBalance.contractAddress}:`,
          error
        );
        // Continue with next token
        continue;
      }
    }

    // Step 4: Sort by USD value (highest first) and limit to top N
    const topHoldings = tokenHoldings
      .sort((a, b) => b.valueUsd - a.valueUsd)
      .slice(0, limit);

    const elapsed = Date.now() - startTime;
    console.log(`[fetchTokenHoldings] Completed in ${elapsed}ms. Returning ${topHoldings.length} tokens`);

    return topHoldings;
  } catch (error) {
    const elapsed = Date.now() - startTime;
    console.error(`[fetchTokenHoldings] Error after ${elapsed}ms for ${address}:`, error);
    return [];
  }
}

// =============================================================================
// Feature 2: Protocol Interaction Mapping
// =============================================================================

/**
 * Analyzes wallet transactions to find DeFi protocol interactions
 *
 * @param address - Wallet address
 * @param maxTransactions - Maximum transactions to analyze (default: 100)
 * @returns Array of protocol interactions sorted by interaction count
 */
export async function fetchProtocolInteractions(
  address: string,
  maxTransactions: number = 100
): Promise<ProtocolInteraction[]> {
  console.log(`[fetchProtocolInteractions] Starting for address: ${address}`);
  const startTime = Date.now();

  try {
    // Step 1: Fetch recent transactions (sent from wallet)
    console.log(`[fetchProtocolInteractions] Fetching last ${maxTransactions} transactions...`);
    const transfers = await alchemyClient.core.getAssetTransfers({
      fromAddress: address,
      category: [
        AssetTransfersCategory.EXTERNAL,
        AssetTransfersCategory.INTERNAL,
        AssetTransfersCategory.ERC20,
        AssetTransfersCategory.ERC721,
        AssetTransfersCategory.ERC1155,
      ],
      maxCount: maxTransactions,
      order: SortingOrder.DESCENDING,
    });
    console.log(`[fetchProtocolInteractions] Found ${transfers.transfers.length} transfers`);

    // Step 2: Track protocol interactions
    const protocolMap = new Map<string, ProtocolInteraction>();

    for (const transfer of transfers.transfers) {
      // Check if destination address is a known protocol
      const toAddress = transfer.to || '';
      const protocol = lookupProtocol(toAddress);

      if (protocol) {
        // Protocol found - update or create interaction record
        const existing = protocolMap.get(protocol.name);

        if (existing) {
          // Increment interaction count
          existing.interactionCount += 1;

          // Note: blockTimestamp not available in AssetTransfersResult
          // Last interaction tracking would require additional block fetching
          // For now, we'll keep the first occurrence timestamp
        } else {
          // Create new protocol interaction record
          const interaction: ProtocolInteraction = {
            name: protocol.name,
            category: protocol.category,
            interactionCount: 1,
            lastInteraction: null, // Would need block data for timestamp
            logoUrl: protocol.logoUrl,
          };

          protocolMap.set(protocol.name, interaction);
        }
      }
    }

    // Step 3: Convert map to array and sort by interaction count
    const protocols = Array.from(protocolMap.values()).sort(
      (a, b) => b.interactionCount - a.interactionCount
    );

    const elapsed = Date.now() - startTime;
    console.log(`[fetchProtocolInteractions] Completed in ${elapsed}ms. Found ${protocols.length} protocols`);
    if (protocols.length > 0) {
      console.log(`[fetchProtocolInteractions] Top protocol: ${protocols[0].name} (${protocols[0].interactionCount} interactions)`);
    }

    return protocols;
  } catch (error) {
    const elapsed = Date.now() - startTime;
    console.error(`[fetchProtocolInteractions] Error after ${elapsed}ms for ${address}:`, error);
    return [];
  }
}

// =============================================================================
// Feature 3: Transaction Velocity Calculation
// =============================================================================

/**
 * Calculates transaction velocity metrics for a wallet
 * Uses existing transaction data (no additional API calls needed)
 *
 * @param txCount - Total transaction count
 * @param walletAge - Wallet age in days
 * @returns Transaction velocity metrics
 */
export function calculateTransactionVelocity(
  txCount: number,
  walletAge: number
): TransactionVelocity {
  console.log(`[calculateTransactionVelocity] Calculating for ${txCount} transactions over ${walletAge} days`);

  // Handle edge case: wallet with no age
  const age = walletAge || 1; // Minimum 1 day to avoid division by zero

  // Calculate transactions per day
  const txPerDay = txCount / age;

  // Calculate transactions per week
  const txPerWeek = txPerDay * 7;

  // Calculate transactions per month (30 days)
  const txPerMonth = txPerDay * 30;

  // Determine peak period based on velocity
  let peakPeriod: string | undefined;
  if (txPerDay > 10) {
    peakPeriod = 'Very Active (10+ tx/day)';
  } else if (txPerDay > 1) {
    peakPeriod = 'Active (1+ tx/day)';
  } else if (txPerWeek > 1) {
    peakPeriod = 'Moderate (1+ tx/week)';
  } else {
    peakPeriod = 'Low Activity';
  }

  const result = {
    txPerDay: Number(txPerDay.toFixed(2)),
    txPerWeek: Number(txPerWeek.toFixed(2)),
    txPerMonth: Number(txPerMonth.toFixed(2)),
    peakPeriod,
  };

  console.log(`[calculateTransactionVelocity] Result: ${result.txPerDay} tx/day, ${result.txPerWeek} tx/week - ${peakPeriod}`);

  return result;
}

// =============================================================================
// Feature 4: Profit/Loss Estimation
// =============================================================================

/**
 * Estimates profit/loss for a wallet based on ETH holdings
 * Note: This is a rough estimate and doesn't account for sold tokens
 *
 * @param firstTxDate - Date of first transaction
 * @param currentBalance - Current ETH balance
 * @param currentEthPrice - Current ETH price in USD
 * @returns Profit/loss estimate or null if cannot calculate
 */
export async function estimateProfitLoss(
  firstTxDate: Date | null,
  currentBalance: number,
  currentEthPrice: number
): Promise<ProfitLossEstimate | null> {
  console.log(`[estimateProfitLoss] Starting estimation. Balance: ${currentBalance} ETH, Current price: $${currentEthPrice}`);

  try {
    // Can't estimate without first transaction date
    if (!firstTxDate) {
      console.log(`[estimateProfitLoss] No first transaction date available, cannot estimate`);
      return null;
    }

    console.log(`[estimateProfitLoss] First transaction: ${firstTxDate.toISOString()}`);

    // TODO: Integrate with historical price API
    // For now, use estimated historical prices

    // Simple estimation: assume average ETH price based on date
    const firstTxYear = firstTxDate.getFullYear();
    let historicalEthPrice = 2000; // Default assumption

    // Rough historical ETH prices
    if (firstTxYear <= 2020) {
      historicalEthPrice = 200;
    } else if (firstTxYear === 2021) {
      historicalEthPrice = 1000;
    } else if (firstTxYear === 2022) {
      historicalEthPrice = 2000;
    } else if (firstTxYear === 2023) {
      historicalEthPrice = 1800;
    } else {
      historicalEthPrice = 2500;
    }

    // Calculate initial value (assuming similar balance at start)
    // This is a rough approximation
    const initialValueUsd = currentBalance * historicalEthPrice;

    // Calculate current value
    const currentValueUsd = currentBalance * currentEthPrice;

    // Calculate profit/loss
    const profitLossUsd = currentValueUsd - initialValueUsd;
    const profitLossPercent =
      initialValueUsd > 0 ? (profitLossUsd / initialValueUsd) * 100 : 0;

    const result = {
      initialValueUsd: Number(initialValueUsd.toFixed(2)),
      currentValueUsd: Number(currentValueUsd.toFixed(2)),
      profitLossUsd: Number(profitLossUsd.toFixed(2)),
      profitLossPercent: Number(profitLossPercent.toFixed(2)),
      isProfit: profitLossUsd >= 0,
      disclaimer:
        'Estimated based on ETH holdings only. Does not account for sold tokens or historical transactions.',
    };

    console.log(`[estimateProfitLoss] Result: ${result.isProfit ? 'Profit' : 'Loss'} of $${result.profitLossUsd} (${result.profitLossPercent}%)`);

    return result;
  } catch (error) {
    console.error('[estimateProfitLoss] Error:', error);
    return null;
  }
}

// =============================================================================
// Feature 5: Wallet Label Resolution
// =============================================================================

/**
 * Resolves wallet label from ENS or known wallets database
 *
 * @param address - Wallet address
 * @returns Wallet label if found, null otherwise
 */
export async function resolveWalletLabel(
  address: string
): Promise<WalletLabel | null> {
  console.log(`[resolveWalletLabel] Starting for address: ${address}`);

  try {
    // Step 1: Check known wallets database first (faster)
    console.log(`[resolveWalletLabel] Checking known wallets database...`);
    const knownLabel = lookupWalletLabel(address);
    if (knownLabel) {
      console.log(`[resolveWalletLabel] Found in database: "${knownLabel.label}" (${knownLabel.type})`);
      return knownLabel;
    }

    // Step 2: Try ENS reverse resolution
    console.log(`[resolveWalletLabel] Not in database, trying ENS resolution...`);
    try {
      const ensName = await alchemyClient.core.lookupAddress(address);

      if (ensName) {
        // Found ENS name - create label
        console.log(`[resolveWalletLabel] Found ENS name: ${ensName}`);
        return {
          label: ensName,
          type: 'Other',
          ensName: ensName,
          description: 'Wallet with ENS name',
          verified: false, // ENS is verified by nature, but not in our database
        };
      }
    } catch (ensError) {
      // ENS lookup failed - not an error, just no ENS name
      console.log(`[resolveWalletLabel] No ENS name found`);
    }

    // Step 3: No label found
    console.log(`[resolveWalletLabel] No label found for address`);
    return null;
  } catch (error) {
    console.error(`[resolveWalletLabel] Error:`, error);
    return null;
  }
}

// =============================================================================
// Main Function: Fetch All Insights
// =============================================================================

/**
 * Fetches all wallet insights in one call
 *
 * @param address - Wallet address
 * @param txCount - Total transaction count
 * @param walletAge - Wallet age in days
 * @param currentBalance - Current ETH balance
 * @param currentEthPrice - Current ETH price in USD
 * @param firstTxDate - Date of first transaction
 * @returns Complete wallet insights
 */
export async function fetchWalletInsights(
  address: string,
  txCount: number,
  walletAge: number,
  currentBalance: number,
  currentEthPrice: number,
  firstTxDate: Date | null
): Promise<WalletInsights> {
  console.log(`\n[fetchWalletInsights] ========================================`);
  console.log(`[fetchWalletInsights] Starting complete insights fetch for: ${address}`);
  console.log(`[fetchWalletInsights] Parameters: ${txCount} txs, ${walletAge} days old, ${currentBalance} ETH`);
  const startTime = Date.now();

  // Fetch all insights in parallel for better performance
  console.log(`[fetchWalletInsights] Fetching all 5 insights in parallel...`);
  const [
    topTokens,
    protocols,
    velocity,
    profitLoss,
    label,
  ] = await Promise.all([
    fetchTokenHoldings(address, 5),
    fetchProtocolInteractions(address, 100),
    Promise.resolve(calculateTransactionVelocity(txCount, walletAge)),
    estimateProfitLoss(firstTxDate, currentBalance, currentEthPrice),
    resolveWalletLabel(address),
  ]);

  const elapsed = Date.now() - startTime;
  console.log(`[fetchWalletInsights] All insights fetched in ${elapsed}ms`);
  console.log(`[fetchWalletInsights] Summary: ${topTokens.length} tokens, ${protocols.length} protocols, ${label ? 'labeled' : 'no label'}`);
  console.log(`[fetchWalletInsights] ========================================\n`);

  return {
    address,
    topTokens,
    protocols,
    velocity,
    profitLoss,
    label,
    fetchedAt: new Date(),
  };
}
