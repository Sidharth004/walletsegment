/**
 * CoinGecko API Integration Test
 *
 * Tests batch price fetching for common tokens
 */

import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

// Test with common token addresses
const TEST_TOKENS = [
  {
    address: '0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2',
    symbol: 'WETH',
    name: 'Wrapped Ether',
  },
  {
    address: '0xdac17f958d2ee523a2206206994597c13d831ec7',
    symbol: 'USDT',
    name: 'Tether',
  },
  {
    address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
    symbol: 'USDC',
    name: 'USD Coin',
  },
  {
    address: '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599',
    symbol: 'WBTC',
    name: 'Wrapped Bitcoin',
  },
  {
    address: '0x1f9840a85d5af5bf1d1762f925bdaddc4201f984',
    symbol: 'UNI',
    name: 'Uniswap',
  },
  {
    address: '0x514910771af9ca656af840dff83e8264ecf986ca',
    symbol: 'LINK',
    name: 'Chainlink',
  },
];

export async function GET() {
  console.log('\n========================================');
  console.log('🧪 Testing CoinGecko API Integration');
  console.log('========================================\n');

  const startTime = Date.now();

  try {
    console.log(`📡 Fetching prices for ${TEST_TOKENS.length} tokens one by one...`);
    console.log('Tokens:', TEST_TOKENS.map(t => t.symbol).join(', '));
    console.log('(CoinGecko free tier allows only 1 address per request)\n');

    // Parse and display results
    const results = [];
    let successCount = 0;
    let failCount = 0;

    // Fetch prices one by one (free tier limitation)
    for (let i = 0; i < TEST_TOKENS.length; i++) {
      const token = TEST_TOKENS[i];
      const address = token.address.toLowerCase();

      try {
        const url = `https://api.coingecko.com/api/v3/simple/token_price/ethereum?contract_addresses=${address}&vs_currencies=usd`;

        console.log(`\n[${i + 1}/${TEST_TOKENS.length}] Fetching ${token.symbol}...`);

        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(`API returned ${response.status}`);
        }

        const data = await response.json();
        const priceData = data[address];

        if (priceData && typeof priceData.usd === 'number') {
          const price = priceData.usd;
          console.log(`✅ ${token.symbol.padEnd(6)} $${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}`);

          results.push({
            symbol: token.symbol,
            name: token.name,
            address: token.address,
            priceUsd: price,
            status: 'success',
          });
          successCount++;
        } else {
          console.log(`❌ ${token.symbol.padEnd(6)} Price not found in response`);

          results.push({
            symbol: token.symbol,
            name: token.name,
            address: token.address,
            priceUsd: null,
            status: 'not_found',
          });
          failCount++;
        }

        // Add delay between requests (respect rate limits: 10-30 calls/minute)
        if (i < TEST_TOKENS.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 2500)); // 2.5 second delay
        }
      } catch (error: any) {
        console.log(`❌ ${token.symbol.padEnd(6)} Error: ${error.message}`);

        results.push({
          symbol: token.symbol,
          name: token.name,
          address: token.address,
          priceUsd: null,
          status: 'error',
          error: error.message,
        });
        failCount++;
      }
    }

    const elapsed = Date.now() - startTime;

    console.log('\n========================================');
    console.log(`📊 Results: ${successCount}/${TEST_TOKENS.length} prices found`);
    console.log(`⏱️  Total time: ${elapsed}ms`);
    console.log('========================================\n');

    // Validate expected results
    const validations = [];

    // WETH should be > $1000 (approximately ETH price)
    const weth = results.find(r => r.symbol === 'WETH');
    if (weth && weth.priceUsd) {
      const valid = weth.priceUsd > 1000;
      validations.push({
        check: 'WETH price > $1000',
        result: valid ? '✅ PASS' : '❌ FAIL',
        value: `$${weth.priceUsd}`,
      });
    }

    // USDT should be close to $1
    const usdt = results.find(r => r.symbol === 'USDT');
    if (usdt && usdt.priceUsd) {
      const valid = usdt.priceUsd > 0.95 && usdt.priceUsd < 1.05;
      validations.push({
        check: 'USDT price ≈ $1.00',
        result: valid ? '✅ PASS' : '❌ FAIL',
        value: `$${usdt.priceUsd}`,
      });
    }

    // WBTC should be > $30000 (approximately BTC price)
    const wbtc = results.find(r => r.symbol === 'WBTC');
    if (wbtc && wbtc.priceUsd) {
      const valid = wbtc.priceUsd > 30000;
      validations.push({
        check: 'WBTC price > $30,000',
        result: valid ? '✅ PASS' : '❌ FAIL',
        value: `$${wbtc.priceUsd.toLocaleString()}`,
      });
    }

    console.log('🔍 Validation Checks:');
    validations.forEach(v => {
      console.log(`  ${v.result} ${v.check} (${v.value})`);
    });
    console.log('');

    return NextResponse.json({
      success: true,
      message: 'CoinGecko API integration test completed',
      stats: {
        totalTokens: TEST_TOKENS.length,
        successCount,
        failCount,
        elapsedMs: elapsed,
      },
      results,
      validations,
    });

  } catch (error: any) {
    const elapsed = Date.now() - startTime;

    console.error('\n❌ TEST FAILED');
    console.error('Error:', error.message);
    console.error('');

    return NextResponse.json({
      success: false,
      error: error.message,
      elapsedMs: elapsed,
    }, { status: 500 });
  }
}
