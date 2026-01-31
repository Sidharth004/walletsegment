'use client';

import { TransactionVelocity } from '@/types/insights';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, TrendingUp } from 'lucide-react';

interface VelocityCardProps {
  // Transaction velocity metrics
  velocity: TransactionVelocity;
}

/**
 * VelocityCard Component
 *
 * Displays transaction velocity metrics
 * Shows transactions per day, week, and month with visual indicators
 */
export function VelocityCard({ velocity }: VelocityCardProps) {
  // Get activity level color
  const getActivityColor = () => {
    if (velocity.txPerDay > 10) {
      return 'text-green-600 dark:text-green-400';
    } else if (velocity.txPerDay > 1) {
      return 'text-blue-600 dark:text-blue-400';
    } else if (velocity.txPerWeek > 1) {
      return 'text-yellow-600 dark:text-yellow-400';
    } else {
      return 'text-gray-600 dark:text-gray-400';
    }
  };

  // Get activity level background
  const getActivityBg = () => {
    if (velocity.txPerDay > 10) {
      return 'bg-green-100 dark:bg-green-900/30';
    } else if (velocity.txPerDay > 1) {
      return 'bg-blue-100 dark:bg-blue-900/30';
    } else if (velocity.txPerWeek > 1) {
      return 'bg-yellow-100 dark:bg-yellow-900/30';
    } else {
      return 'bg-gray-100 dark:bg-gray-800';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="w-5 h-5" />
          Transaction Velocity
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Activity level badge */}
        <div className={`${getActivityBg()} ${getActivityColor()} px-4 py-3 rounded-lg mb-4`}>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            <span className="font-semibold">
              {velocity.peakPeriod || 'Activity Level'}
            </span>
          </div>
        </div>

        {/* Metrics grid */}
        <div className="grid grid-cols-3 gap-4">
          {/* Per Day */}
          <div className="text-center p-3 rounded-lg bg-muted/30">
            <div className="text-2xl font-bold">{velocity.txPerDay}</div>
            <div className="text-xs text-muted-foreground mt-1">
              tx/day
            </div>
          </div>

          {/* Per Week */}
          <div className="text-center p-3 rounded-lg bg-muted/30">
            <div className="text-2xl font-bold">{velocity.txPerWeek}</div>
            <div className="text-xs text-muted-foreground mt-1">
              tx/week
            </div>
          </div>

          {/* Per Month */}
          <div className="text-center p-3 rounded-lg bg-muted/30">
            <div className="text-2xl font-bold">{velocity.txPerMonth}</div>
            <div className="text-xs text-muted-foreground mt-1">
              tx/month
            </div>
          </div>
        </div>

        {/* Activity interpretation */}
        <div className="mt-4 pt-4 border-t">
          <p className="text-xs text-muted-foreground">
            This wallet averages <strong>{velocity.txPerDay}</strong> transactions per day.
            {velocity.txPerDay > 10 && ' Very active wallet!'}
            {velocity.txPerDay > 1 && velocity.txPerDay <= 10 && ' Active wallet.'}
            {velocity.txPerDay <= 1 && velocity.txPerWeek > 1 && ' Moderate activity.'}
            {velocity.txPerWeek <= 1 && ' Low activity wallet.'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
