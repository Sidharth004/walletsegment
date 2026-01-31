import { alchemyClient } from './client';
import { WalletAnalysis } from '@/types/wallet';
import { Utils, AssetTransfersCategory, SortingOrder } from 'alchemy-sdk';

/**
 * Raw wallet data fetched from Alchemy API
 */
interface RawWalletData {
  address: string;
  balance: string;
  txCount: number;
  tokenCount: number;
  nftCount: number;
  firstTxDate: Date | null;
  lastTxDate: Date | null;
}

/**
 * Fetches ETH balance for a wallet address
 * @param address Ethereum wallet address
 * @returns Balance in ETH
 */
async function getBalance(address: string): Promise<string> {
  const balance = await alchemyClient.core.getBalance(address, 'latest');
  return Utils.formatEther(balance);
}

/**
 * Fetches transaction count for a wallet address
 * @param address Ethereum wallet address
 * @returns Total number of transactions
 */
async function getTransactionCount(address: string): Promise<number> {
  return await alchemyClient.core.getTransactionCount(address);
}

/**
 * Fetches ERC-20 token count for a wallet address
 * @param address Ethereum wallet address
 * @returns Number of different tokens held
 */
async function getTokenCount(address: string): Promise<number> {
  const balances = await alchemyClient.core.getTokenBalances(address);
  // Filter out tokens with zero balance
  const nonZeroBalances = balances.tokenBalances.filter(
    (token) => token.tokenBalance !== '0x0000000000000000000000000000000000000000000000000000000000000000'
  );
  return nonZeroBalances.length;
}

/**
 * Fetches NFT count for a wallet address
 * @param address Ethereum wallet address
 * @returns Number of NFTs owned
 */
// Commented out for now - can cause API issues with certain addresses
// async function getNftCount(address: string): Promise<number> {
//   const nfts = await alchemyClient.nft.getNftsForOwner(address);
//   return nfts.totalCount;
// }

/**
 * Fetches first and last transaction dates for a wallet
 * @param address Ethereum wallet address
 * @returns Object with first and last transaction dates (null if no transactions)
 */
async function getTransactionDates(
  address: string
): Promise<{ firstTxDate: Date | null; lastTxDate: Date | null }> {
  try {
    // Get latest transactions to find last tx date
    const recentTransfers = await alchemyClient.core.getAssetTransfers({
      fromAddress: address,
      category: [
        AssetTransfersCategory.EXTERNAL,
        AssetTransfersCategory.INTERNAL,
        AssetTransfersCategory.ERC20,
        AssetTransfersCategory.ERC721,
        AssetTransfersCategory.ERC1155,
      ],
      maxCount: 1,
      order: SortingOrder.DESCENDING,
    });

    const lastTxDate = recentTransfers.transfers[0]?.blockNum
      ? new Date(parseInt(recentTransfers.transfers[0].blockNum) * 13000) // Approximate block time to timestamp
      : null;

    // Get earliest transactions to find first tx date
    const earliestTransfers = await alchemyClient.core.getAssetTransfers({
      fromAddress: address,
      category: [
        AssetTransfersCategory.EXTERNAL,
        AssetTransfersCategory.INTERNAL,
        AssetTransfersCategory.ERC20,
        AssetTransfersCategory.ERC721,
        AssetTransfersCategory.ERC1155,
      ],
      maxCount: 1,
      order: SortingOrder.ASCENDING,
    });

    const firstTxDate = earliestTransfers.transfers[0]?.blockNum
      ? new Date(parseInt(earliestTransfers.transfers[0].blockNum) * 13000) // Approximate block time to timestamp
      : null;

    return { firstTxDate, lastTxDate };
  } catch (error) {
    console.error(`Error fetching transaction dates for ${address}:`, error);
    return { firstTxDate: null, lastTxDate: null };
  }
}

/**
 * Fetches all raw data for a single wallet address
 * @param address Ethereum wallet address
 * @returns Raw wallet data from Alchemy
 */
export async function fetchWalletData(address: string): Promise<RawWalletData> {
  try {
    // Fetch all data in parallel for performance
    // Note: NFT fetching is commented out for now
    const [balance, txCount, tokenCount, { firstTxDate, lastTxDate }] =
      await Promise.all([
        getBalance(address),
        getTransactionCount(address),
        getTokenCount(address),
        // getNftCount(address), // Commented out - can cause API issues
        getTransactionDates(address),
      ]);

    return {
      address,
      balance,
      txCount,
      tokenCount,
      nftCount: 0, // Temporarily set to 0
      firstTxDate,
      lastTxDate,
    };
  } catch (error) {
    console.error(`Error fetching wallet data for ${address}:`, error);
    throw new Error(`Failed to fetch data for wallet ${address}`);
  }
}

/**
 * Converts raw wallet data to WalletAnalysis format
 * Note: ETH price should be fetched separately and passed in
 * @param rawData Raw wallet data from Alchemy
 * @param ethPriceUSD Current ETH price in USD
 * @returns Partial WalletAnalysis (cohorts not yet assigned)
 */
export function processWalletData(
  rawData: RawWalletData,
  ethPriceUSD: number
): Omit<WalletAnalysis, 'cohorts'> {
  const nativeBalance = parseFloat(rawData.balance);
  const balance = nativeBalance * ethPriceUSD;

  // Calculate wallet age and days since last transaction
  const now = new Date();
  const walletAge = rawData.firstTxDate
    ? Math.floor((now.getTime() - rawData.firstTxDate.getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  const daysSinceLastTx = rawData.lastTxDate
    ? Math.floor((now.getTime() - rawData.lastTxDate.getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  return {
    address: rawData.address,
    balance,
    nativeBalance,
    txCount: rawData.txCount,
    tokenCount: rawData.tokenCount,
    nftCount: rawData.nftCount,
    firstTxDate: rawData.firstTxDate,
    lastTxDate: rawData.lastTxDate,
    walletAge,
    daysSinceLastTx,
    analyzedAt: now,
  };
}

/**
 * Fetches current ETH price in USD
 * Uses a simple price feed (can be replaced with more robust solution)
 * @returns ETH price in USD
 */
export async function getEthPrice(): Promise<number> {
  // For MVP, we'll use a placeholder value
  // In production, integrate with a price API (CoinGecko, etc.)
  // This is a simplified implementation
  return 3000; // Placeholder: $3000/ETH
}
