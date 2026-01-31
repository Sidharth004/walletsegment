'use client';

import { ProfitLossEstimate } from '@/types/insights';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { formatNumber } from '@/lib/utils';

interface ProfitLossCardProps {
  // Profit/loss estimate (can be null if cannot calculate)
  profitLoss: ProfitLossEstimate | null;
}

/**
 * ProfitLossCard Component
 *
 * Displays estimated profit/loss for the wallet
 * Shows initial value, current value, and profit/loss percentage
 * Includes disclaimer about estimation accuracy
 */
export function ProfitLossCard({ profitLoss }: ProfitLossCardProps) {
  // If no P/L data, show unavailable state
  if (!profitLoss) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Profit/Loss Estimate
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            Unable to estimate P/L (insufficient data)
          </p>
        </CardContent>
      </Card>
    );
  }

  // Determine if profit or loss
  const isProfit = profitLoss.isProfit;
  const Icon = isProfit ? TrendingUp : TrendingDown;
  const colorClass = isProfit
    ? 'text-green-600 dark:text-green-400'
    : 'text-red-600 dark:text-red-400';
  const bgClass = isProfit
    ? 'bg-green-100 dark:bg-green-900/30'
    : 'bg-red-100 dark:bg-red-900/30';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className="w-5 h-5" />
          Profit/Loss Estimate
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Main P/L display */}
        <div className={`${bgClass} ${colorClass} px-4 py-4 rounded-lg mb-4`}>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium mb-1">
                {isProfit ? 'Estimated Profit' : 'Estimated Loss'}
              </div>
              <div className="text-3xl font-bold">
                {isProfit ? '+' : ''}${formatNumber(Math.abs(profitLoss.profitLossUsd))}
              </div>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold">
                {isProfit ? '+' : ''}{profitLoss.profitLossPercent}%
              </div>
            </div>
          </div>
        </div>

        {/* Value breakdown */}
        <div className="space-y-3">
          {/* Initial Value */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
            <span className="text-sm text-muted-foreground">Initial Value</span>
            <span className="font-semibold">
              ${formatNumber(profitLoss.initialValueUsd)}
            </span>
          </div>

          {/* Current Value */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
            <span className="text-sm text-muted-foreground">Current Value</span>
            <span className="font-semibold">
              ${formatNumber(profitLoss.currentValueUsd)}
            </span>
          </div>

          {/* Net Change */}
          <div className={`flex items-center justify-between p-3 rounded-lg ${bgClass}`}>
            <span className={`text-sm font-medium ${colorClass}`}>
              Net Change
            </span>
            <span className={`font-bold ${colorClass}`}>
              {isProfit ? '+' : ''}${formatNumber(Math.abs(profitLoss.profitLossUsd))}
            </span>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-4 pt-4 border-t">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground">
              {profitLoss.disclaimer}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
