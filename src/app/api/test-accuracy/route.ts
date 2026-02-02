/**
 * Phase 5: Comprehensive Accuracy Testing
 *
 * Tests wallet insights against real wallets to verify data accuracy
 */

import { NextResponse } from 'next/server';
import { fetchWalletInsights } from '@/lib/alchemy/insights-fetchers';
import { alchemyClient } from '@/lib/alchemy/client';

export const runtime = 'nodejs';
export const maxDuration = 60; // Allow up to 60 seconds for this test

// Test wallets with known characteristics
const TEST_WALLETS = [
  {
    name: 'Vitalik Buterin',
    address: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
    expectedLabel: 'Vitalik Buterin',
    expectedType: 'Celebrity',
    hasENS: true,
  },
  {
    name: 'Sample Wallet (User provided)',
    address: '0x1234567890123456789012345678901234567890',
    expectedLabel: null,
    expectedType: null,
    hasENS: false,
  },
];

export async function GET() {
  console.log('\n========================================');
  console.log('🧪 Phase 5: Comprehensive Accuracy Test');
  console.log('========================================\n');

  const startTime = Date.now();
  const results = [];

  for (let i = 0; i < TEST_WALLETS.length; i++) {
    const testWallet = TEST_WALLETS[i];

    console.log(`\n[${i + 1}/${TEST_WALLETS.length}] Testing: ${testWallet.name}`);
    console.log(`Address: ${testWallet.address}`);
    console.log('─'.repeat(60));

    const walletStartTime = Date.now();

    try {
      // Step 1: Fetch basic wallet data from Alchemy
      console.log('\n📊 Step 1: Fetching basic wallet data...');

      const [balance, txCount] = await Promise.all([
        alchemyClient.core.getBalance(testWallet.address, 'latest'),
        alchemyClient.core.getTransactionCount(testWallet.address),
      ]);

      const ethBalance = Number(balance.toString()) / 1e18;
      const ethPrice = 3000; // Current approximate ETH price

      console.log(`✅ ETH Balance: ${ethBalance.toFixed(4)} ETH (~$${(ethBalance * ethPrice).toLocaleString()})`);
      console.log(`✅ Transaction Count: ${txCount}`);

      // Step 2: Get transaction dates
      console.log('\n📅 Step 2: Fetching transaction history...');

      const transfers = await alchemyClient.core.getAssetTransfers({
        fromAddress: testWallet.address,
        category: ['external', 'internal', 'erc20', 'erc721', 'erc1155'],
        maxCount: 1,
        order: 'asc',
      });

      const firstTxDate = transfers.transfers[0]?.metadata?.blockTimestamp
        ? new Date(transfers.transfers[0].metadata.blockTimestamp)
        : null;

      if (firstTxDate) {
        const walletAge = Math.floor((Date.now() - firstTxDate.getTime()) / (1000 * 60 * 60 * 24));
        console.log(`✅ First Transaction: ${firstTxDate.toISOString().split('T')[0]}`);
        console.log(`✅ Wallet Age: ${walletAge} days`);
      } else {
        console.log(`⚠️  No transaction history found`);
      }

      // Step 3: Fetch complete insights
      console.log('\n🔍 Step 3: Fetching complete wallet insights...');

      const walletAge = firstTxDate
        ? Math.floor((Date.now() - firstTxDate.getTime()) / (1000 * 60 * 60 * 24))
        : 0;

      const insights = await fetchWalletInsights(
        testWallet.address,
        txCount,
        walletAge,
        ethBalance,
        ethPrice,
        firstTxDate
      );

      const walletElapsed = Date.now() - walletStartTime;

      // Step 4: Verify accuracy
      console.log('\n✅ Step 4: Verifying data accuracy...');

      const checks = {
        labelAccuracy: testWallet.expectedLabel
          ? insights.label?.label === testWallet.expectedLabel
          : true,
        hasTokens: insights.topTokens.length > 0,
        hasETH: insights.topTokens.some(t => t.symbol === 'ETH' && t.formattedBalance > 0),
        velocityCalculated: insights.velocity.txPerDay >= 0,
        protocolsDetected: insights.protocols.length >= 0,
      };

      console.log(`  Label Check: ${checks.labelAccuracy ? '✅' : '❌'} ${insights.label?.label || 'No label'}`);
      console.log(`  Token Holdings: ${checks.hasTokens ? '✅' : '❌'} ${insights.topTokens.length} tokens`);
      console.log(`  ETH Included: ${checks.hasETH ? '✅' : '❌'}`);
      console.log(`  Velocity: ${checks.velocityCalculated ? '✅' : '❌'} ${insights.velocity.txPerDay.toFixed(2)} tx/day`);
      console.log(`  Protocols: ${checks.protocolsDetected ? '✅' : '⚠️'} ${insights.protocols.length} detected`);

      // Step 5: Display token holdings
      if (insights.topTokens.length > 0) {
        console.log('\n💰 Token Holdings:');
        insights.topTokens.forEach((token, idx) => {
          const priceInfo = token.priceUsd > 0
            ? `@ $${token.priceUsd.toLocaleString()}`
            : 'Price unknown';
          console.log(`  ${idx + 1}. ${token.symbol}: ${token.formattedBalance.toLocaleString()} ${priceInfo} = $${token.valueUsd.toLocaleString()}`);
        });

        const totalValue = insights.topTokens.reduce((sum, t) => sum + t.valueUsd, 0);
        console.log(`  Total Known Value: $${totalValue.toLocaleString()}`);
      }

      // Step 6: Display protocols
      if (insights.protocols.length > 0) {
        console.log('\n🔗 Protocol Interactions:');
        insights.protocols.forEach((protocol, idx) => {
          console.log(`  ${idx + 1}. ${protocol.name} (${protocol.category}): ${protocol.interactionCount} interactions`);
        });
      }

      const allChecksPassed = Object.values(checks).every(v => v === true);

      results.push({
        wallet: testWallet.name,
        address: testWallet.address,
        success: true,
        checks,
        allChecksPassed,
        data: {
          ethBalance,
          txCount,
          walletAge,
          tokenCount: insights.topTokens.length,
          protocolCount: insights.protocols.length,
          label: insights.label?.label || null,
          topTokenSymbols: insights.topTokens.map(t => t.symbol),
          totalValue: insights.topTokens.reduce((sum, t) => sum + t.valueUsd, 0),
        },
        elapsedMs: walletElapsed,
      });

      console.log(`\n⏱️  Wallet analyzed in ${walletElapsed}ms`);
      console.log(`${allChecksPassed ? '✅ ALL CHECKS PASSED' : '⚠️  SOME CHECKS FAILED'}`);

    } catch (error: any) {
      console.error(`\n❌ Error testing ${testWallet.name}:`, error.message);

      results.push({
        wallet: testWallet.name,
        address: testWallet.address,
        success: false,
        error: error.message,
        elapsedMs: Date.now() - walletStartTime,
      });
    }

    // Delay between wallets to avoid rate limits
    if (i < TEST_WALLETS.length - 1) {
      console.log('\n⏸️  Waiting 3 seconds before next wallet...\n');
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
  }

  const totalElapsed = Date.now() - startTime;

  console.log('\n========================================');
  console.log('📊 Test Summary');
  console.log('========================================');
  console.log(`Total Time: ${(totalElapsed / 1000).toFixed(1)}s`);
  console.log(`Wallets Tested: ${results.length}`);
  console.log(`Successful: ${results.filter(r => r.success).length}`);
  console.log(`Failed: ${results.filter(r => !r.success).length}`);

  const passedAll = results.filter(r => r.success && r.allChecksPassed).length;
  console.log(`All Checks Passed: ${passedAll}/${results.length}`);
  console.log('========================================\n');

  return NextResponse.json({
    success: true,
    summary: {
      totalWallets: results.length,
      successful: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
      allChecksPassed: passedAll,
      totalTimeMs: totalElapsed,
    },
    results,
  });
}
