'use client';

import { TokenHolding } from '@/types/insights';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Coins } from 'lucide-react';
import { formatNumber } from '@/lib/utils';

interface TokenHoldingsCardProps {
  // Array of top token holdings
  tokens: TokenHolding[];
}

/**
 * TokenHoldingsCard Component
 *
 * Displays top token holdings with USD values
 * Shows token name, symbol, balance, and value in a table format
 */
export function TokenHoldingsCard({ tokens }: TokenHoldingsCardProps) {
  // If no tokens, show empty state
  if (tokens.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Coins className="w-5 h-5" />
            Token Holdings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            No token holdings found
          </p>
        </CardContent>
      </Card>
    );
  }

  // Calculate total value (only for tokens with known prices)
  const totalValue = tokens.reduce((sum, token) => sum + token.valueUsd, 0);
  const tokensWithPrices = tokens.filter(t => t.priceUsd > 0).length;
  const tokensWithoutPrices = tokens.length - tokensWithPrices;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Coins className="w-5 h-5" />
          Top Token Holdings
        </CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          Known Value: ${formatNumber(totalValue)}
          {tokensWithoutPrices > 0 && (
            <span className="ml-2 text-xs">
              ({tokensWithoutPrices} token{tokensWithoutPrices !== 1 ? 's' : ''} without price data)
            </span>
          )}
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {tokens.map((token, index) => (
            <div
              key={token.contractAddress}
              className="flex items-center justify-between p-3 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors"
            >
              {/* Left: Token info */}
              <div className="flex items-center gap-3">
                {/* Rank badge */}
                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                  {index + 1}
                </div>

                {/* Token details */}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{token.symbol}</span>
                    <span className="text-xs text-muted-foreground">
                      {token.name}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {formatNumber(token.formattedBalance)} tokens
                  </div>
                </div>
              </div>

              {/* Right: Value */}
              <div className="text-right">
                <div className="font-semibold">
                  ${formatNumber(token.valueUsd)}
                </div>
                {token.priceUsd > 0 && (
                  <div className="text-xs text-muted-foreground">
                    @ ${formatNumber(token.priceUsd)}/token
                  </div>
                )}
                {token.priceUsd === 0 && (
                  <div className="text-xs text-muted-foreground">
                    Price unknown
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Note about prices */}
        <p className="text-xs text-muted-foreground mt-4 text-center">
          Showing top {tokens.length} holdings.
          {tokensWithoutPrices > 0 && (
            <> Price data unavailable for {tokensWithoutPrices} token{tokensWithoutPrices !== 1 ? 's' : ''}.</>
          )}
        </p>
      </CardContent>
    </Card>
  );
}
