/**
 * Wallet Insights API Endpoint
 *
 * Fetches comprehensive wallet insights including:
 * - Top token holdings
 * - Protocol interactions
 * - Transaction velocity
 * - Profit/loss estimates
 * - Wallet labels
 */

import { NextRequest, NextResponse } from 'next/server';
import { fetchWalletInsights } from '@/lib/alchemy/insights-fetchers';
import { FetchInsightsRequest, FetchInsightsResponse } from '@/types/insights';

// Force Node.js runtime for Alchemy SDK compatibility
export const runtime = 'nodejs';

/**
 * POST /api/wallet/insights
 *
 * Accepts wallet data and returns comprehensive insights
 */
export async function POST(request: NextRequest) {
  console.log('[API /wallet/insights] POST request received');
  const startTime = Date.now();

  try {
    // Parse request body
    const body: FetchInsightsRequest = await request.json();
    console.log(`[API /wallet/insights] Request for address: ${body.address}`);

    // Validate required fields
    if (!body.address) {
      console.error('[API /wallet/insights] Missing required field: address');
      return NextResponse.json(
        { error: 'Missing required field: address' },
        { status: 400 }
      );
    }

    // Validate Ethereum address format (basic check)
    if (!/^0x[a-fA-F0-9]{40}$/.test(body.address)) {
      console.error('[API /wallet/insights] Invalid Ethereum address format');
      return NextResponse.json(
        { error: 'Invalid Ethereum address format' },
        { status: 400 }
      );
    }

    // Extract parameters with defaults
    const {
      address,
      txCount = 0,
      walletAge = 0,
      currentBalance = 0,
      currentEthPrice = 3000, // Default ETH price
      firstTxDate = null,
    } = body;

    console.log('[API /wallet/insights] Parameters:', {
      address,
      txCount,
      walletAge,
      currentBalance,
      currentEthPrice,
      firstTxDate,
    });

    // Fetch wallet insights
    const insights = await fetchWalletInsights(
      address,
      txCount,
      walletAge,
      currentBalance,
      currentEthPrice,
      firstTxDate ? new Date(firstTxDate) : null
    );

    const duration = Date.now() - startTime;
    console.log(
      `[API /wallet/insights] Successfully fetched insights in ${duration}ms`
    );

    // Return insights
    const response: FetchInsightsResponse = {
      success: true,
      insights,
    };

    return NextResponse.json(response);
  } catch (error: any) {
    const duration = Date.now() - startTime;
    console.error('[API /wallet/insights] Error after ${duration}ms:', error);

    // Return error response
    const errorResponse: FetchInsightsResponse = {
      success: false,
      insights: null,
      error: error.message || 'Failed to fetch wallet insights',
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}

/**
 * GET /api/wallet/insights?address=0x...
 *
 * Alternative endpoint accepting address as query parameter
 * Uses minimal default values for other parameters
 */
export async function GET(request: NextRequest) {
  console.log('[API /wallet/insights] GET request received');
  const startTime = Date.now();

  try {
    // Get address from query parameters
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');

    if (!address) {
      console.error('[API /wallet/insights] Missing address query parameter');
      return NextResponse.json(
        { error: 'Missing address query parameter' },
        { status: 400 }
      );
    }

    // Validate address format
    if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
      console.error('[API /wallet/insights] Invalid Ethereum address format');
      return NextResponse.json(
        { error: 'Invalid Ethereum address format' },
        { status: 400 }
      );
    }

    console.log(`[API /wallet/insights] Fetching insights for: ${address}`);

    // Fetch with minimal parameters
    // Note: This may result in less accurate insights
    // Prefer POST endpoint with full wallet data
    const insights = await fetchWalletInsights(
      address,
      0, // txCount
      0, // walletAge
      0, // currentBalance
      3000, // currentEthPrice
      null // firstTxDate
    );

    const duration = Date.now() - startTime;
    console.log(
      `[API /wallet/insights] Successfully fetched insights in ${duration}ms`
    );

    const response: FetchInsightsResponse = {
      success: true,
      insights,
    };

    return NextResponse.json(response);
  } catch (error: any) {
    const duration = Date.now() - startTime;
    console.error(`[API /wallet/insights] Error after ${duration}ms:`, error);

    const errorResponse: FetchInsightsResponse = {
      success: false,
      insights: null,
      error: error.message || 'Failed to fetch wallet insights',
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}
