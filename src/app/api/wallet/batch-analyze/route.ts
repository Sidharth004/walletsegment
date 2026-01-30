import { NextRequest, NextResponse } from 'next/server';
import { BatchAnalysisRequest, BatchAnalysisResponse, WalletAnalysis } from '@/types';
import { validateAlchemyConfig } from '@/lib/alchemy/client';
import { fetchWalletData, processWalletData, getEthPrice } from '@/lib/alchemy/fetchers';
import { analyzeAndClassify } from '@/lib/cohorts/classifier';
import { isValidEthereumAddress, normalizeAddress, delay, chunkArray, retryWithBackoff } from '@/lib/utils';

// Force Node.js runtime for Alchemy SDK compatibility
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/wallet/batch-analyze
 * Analyzes multiple wallet addresses and returns cohort classifications
 */
export async function POST(request: NextRequest) {
  try {
    // Validate Alchemy configuration
    try {
      validateAlchemyConfig();
    } catch (error) {
      return NextResponse.json(
        { error: 'Alchemy API key not configured. Please set NEXT_PUBLIC_ALCHEMY_API_KEY in .env.local' },
        { status: 500 }
      );
    }

    const body: BatchAnalysisRequest = await request.json();
    const { addresses, forceFresh = false } = body;

    // Validate input
    if (!addresses || !Array.isArray(addresses) || addresses.length === 0) {
      return NextResponse.json(
        { error: 'Invalid request: addresses array is required' },
        { status: 400 }
      );
    }

    // Normalize and validate addresses
    const validAddresses: string[] = [];
    const errors: Array<{ address: string; reason: string }> = [];

    for (const address of addresses) {
      if (!isValidEthereumAddress(address)) {
        errors.push({
          address,
          reason: 'Invalid Ethereum address format',
        });
      } else {
        validAddresses.push(normalizeAddress(address));
      }
    }

    // Get ETH price for balance calculations
    const ethPrice = await getEthPrice();

    // Process all valid addresses (caching happens client-side)
    const results: WalletAnalysis[] = [];
    const toFetch = validAddresses;

    // Fetch addresses in batches to avoid rate limits
    const BATCH_SIZE = 5; // Process 5 wallets at a time
    const batches = chunkArray(toFetch, BATCH_SIZE);

    for (const batch of batches) {
      const batchPromises = batch.map(async (address) => {
        try {
          // Retry with exponential backoff for resilience
          const rawData = await retryWithBackoff(
            () => fetchWalletData(address),
            3,
            1000
          );

          // Process and classify wallet
          const processedData = processWalletData(rawData, ethPrice);
          const walletAnalysis = analyzeAndClassify(processedData);

          return walletAnalysis;
        } catch (error) {
          console.error(`Error fetching wallet ${address}:`, error);
          errors.push({
            address,
            reason: error instanceof Error ? error.message : 'Unknown error',
          });
          return null;
        }
      });

      // Wait for batch to complete
      const batchResults = await Promise.all(batchPromises);

      // Add successful results
      for (const result of batchResults) {
        if (result) {
          results.push(result);
        }
      }

      // Add delay between batches to avoid rate limiting
      if (batches.indexOf(batch) < batches.length - 1) {
        await delay(500); // 500ms delay between batches
      }
    }

    const response: BatchAnalysisResponse = {
      results,
      cached: 0, // Caching happens client-side
      fetched: results.length,
      errors,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('=== Error in batch-analyze ===');
    console.error('Error type:', error instanceof Error ? error.constructor.name : typeof error);
    console.error('Error message:', error instanceof Error ? error.message : String(error));
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    console.error('==============================');

    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
