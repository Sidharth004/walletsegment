import { NextRequest, NextResponse } from 'next/server';
import { validateAlchemyConfig } from '@/lib/alchemy/client';
import {
  fetchTokenHoldings,
  fetchProtocolInteractions,
  calculateTransactionVelocity,
  estimateProfitLoss,
  resolveWalletLabel,
  fetchWalletInsights,
} from '@/lib/alchemy/insights-fetchers';
import { isValidEthereumAddress } from '@/lib/utils';

// Force Node.js runtime for Alchemy SDK compatibility
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * GET /api/wallet/test-insights?address=0x...
 *
 * Test endpoint for wallet insights fetchers
 * Use this to verify Phase 2 implementation works correctly
 */
export async function GET(request: NextRequest) {
  try {
    // Validate Alchemy configuration
    try {
      validateAlchemyConfig();
    } catch (error) {
      return NextResponse.json(
        { error: 'Alchemy API key not configured' },
        { status: 500 }
      );
    }

    // Get wallet address from query parameter
    const searchParams = request.nextUrl.searchParams;
    const address = searchParams.get('address');

    if (!address) {
      return NextResponse.json(
        {
          error: 'Missing address parameter',
          usage: 'GET /api/wallet/test-insights?address=0x...'
        },
        { status: 400 }
      );
    }

    // Validate address format
    if (!isValidEthereumAddress(address)) {
      return NextResponse.json(
        { error: 'Invalid Ethereum address format' },
        { status: 400 }
      );
    }

    console.log('\n=== Testing Wallet Insights for:', address, '===\n');

    // Test 1: Token Holdings
    console.log('🪙 Testing Token Holdings Fetcher...');
    const startTokens = Date.now();
    const tokens = await fetchTokenHoldings(address, 5);
    const tokensTime = Date.now() - startTokens;
    console.log(`✅ Found ${tokens.length} tokens (${tokensTime}ms)`);
    console.log('Token holdings:', JSON.stringify(tokens, null, 2));

    // Test 2: Protocol Interactions
    console.log('\n🔗 Testing Protocol Interactions Fetcher...');
    const startProtocols = Date.now();
    const protocols = await fetchProtocolInteractions(address, 100);
    const protocolsTime = Date.now() - startProtocols;
    console.log(`✅ Found ${protocols.length} protocol interactions (${protocolsTime}ms)`);
    console.log('Protocols:', JSON.stringify(protocols, null, 2));

    // Test 3: Transaction Velocity (using mock data for test)
    console.log('\n⚡ Testing Transaction Velocity Calculator...');
    const velocity = calculateTransactionVelocity(150, 365);
    console.log('✅ Velocity calculated');
    console.log('Velocity:', JSON.stringify(velocity, null, 2));

    // Test 4: Profit/Loss Estimate (using mock data for test)
    console.log('\n📈 Testing Profit/Loss Estimator...');
    const profitLoss = await estimateProfitLoss(
      new Date('2020-01-01'),
      5.0, // 5 ETH
      3000 // Current price
    );
    console.log('✅ P/L calculated');
    console.log('Profit/Loss:', JSON.stringify(profitLoss, null, 2));

    // Test 5: Wallet Label Resolution
    console.log('\n🏷️  Testing Wallet Label Resolver...');
    const startLabel = Date.now();
    const label = await resolveWalletLabel(address);
    const labelTime = Date.now() - startLabel;
    console.log(`✅ Label resolved (${labelTime}ms)`);
    console.log('Label:', JSON.stringify(label, null, 2));

    // Test 6: Complete Insights (all together)
    console.log('\n🚀 Testing Complete Insights Fetcher...');
    const startComplete = Date.now();
    const completeInsights = await fetchWalletInsights(
      address,
      150, // mock tx count
      365, // mock wallet age
      5.0, // mock balance
      3000, // current ETH price
      new Date('2020-01-01') // mock first tx date
    );
    const completeTime = Date.now() - startComplete;
    console.log(`✅ Complete insights fetched (${completeTime}ms)`);

    console.log('\n=== Test Complete ===\n');

    // Return all test results
    return NextResponse.json({
      success: true,
      address,
      testResults: {
        individualTests: {
          tokens: {
            count: tokens.length,
            timeMs: tokensTime,
            data: tokens,
          },
          protocols: {
            count: protocols.length,
            timeMs: protocolsTime,
            data: protocols,
          },
          velocity: {
            data: velocity,
          },
          profitLoss: {
            data: profitLoss,
          },
          label: {
            timeMs: labelTime,
            data: label,
          },
        },
        completeInsights: {
          timeMs: completeTime,
          data: completeInsights,
        },
      },
      performanceMetrics: {
        totalTimeMs: tokensTime + protocolsTime + labelTime + completeTime,
        averageTimePerFunction: (tokensTime + protocolsTime + labelTime) / 3,
      },
    });

  } catch (error) {
    console.error('\n❌ Error in test-insights endpoint:', error);
    console.error('Error type:', error instanceof Error ? error.constructor.name : typeof error);
    console.error('Error message:', error instanceof Error ? error.message : String(error));
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');

    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : String(error),
        type: error instanceof Error ? error.constructor.name : typeof error,
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/wallet/test-insights
 *
 * Alternative endpoint accepting address in request body
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { address } = body;

    if (!address) {
      return NextResponse.json(
        { error: 'Missing address in request body' },
        { status: 400 }
      );
    }

    // Redirect to GET handler by constructing a new request
    const url = new URL(request.url);
    url.searchParams.set('address', address);

    const newRequest = new NextRequest(url, {
      method: 'GET',
    });

    return GET(newRequest);

  } catch (error) {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400 }
    );
  }
}
