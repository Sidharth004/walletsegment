'use client';

import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { WalletAnalysis, CohortStats } from '@/types';

interface CohortChartProps {
  results: WalletAnalysis[];
}

/**
 * Cohort Chart Component
 * Displays cohort distribution as a pie chart
 */
export function CohortChart({ results }: CohortChartProps) {
  const cohortStats: CohortStats[] = useMemo(() => {
    // Count wallets per cohort
    const cohortCounts = new Map<string, { count: number; name: string; color: string }>();

    for (const wallet of results) {
      for (const cohort of wallet.cohorts) {
        const existing = cohortCounts.get(cohort.id);
        if (existing) {
          existing.count++;
        } else {
          cohortCounts.set(cohort.id, {
            count: 1,
            name: cohort.name,
            color: cohort.color,
          });
        }
      }
    }

    // Convert to stats array
    const stats: CohortStats[] = Array.from(cohortCounts.entries()).map(
      ([id, data]) => ({
        cohort: {
          id,
          name: data.name,
          color: data.color,
        },
        count: data.count,
        percentage: (data.count / results.length) * 100,
      })
    );

    // Sort by count (descending)
    stats.sort((a, b) => b.count - a.count);

    return stats;
  }, [results]);

  const chartData = useMemo(() => {
    return cohortStats.map((stat) => ({
      name: stat.cohort.name,
      value: stat.count,
      color: stat.cohort.color,
    }));
  }, [cohortStats]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cohort Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64 mb-6">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name.split(' ')[0]} ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-2">
          {cohortStats.map((stat) => (
            <div
              key={stat.cohort.id}
              className="flex items-center justify-between p-2 rounded hover:bg-gray-50"
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: stat.cohort.color }}
                />
                <span className="text-sm font-medium">{stat.cohort.name}</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold">{stat.count}</span>
                <span className="text-xs text-muted-foreground ml-1">
                  ({stat.percentage.toFixed(1)}%)
                </span>
              </div>
            </div>
          ))}
        </div>

        {cohortStats.length === 0 && (
          <p className="text-center text-muted-foreground py-8">
            No cohort data available
          </p>
        )}
      </CardContent>
    </Card>
  );
}
