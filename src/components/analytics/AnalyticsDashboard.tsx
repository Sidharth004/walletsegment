'use client';

import { WalletAnalytics } from '@/lib/analytics/aggregator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  TrendingUp,
  Users,
  DollarSign,
  Activity,
  Layers,
  Tag,
} from 'lucide-react';
import { formatNumber } from '@/lib/utils';

interface AnalyticsDashboardProps {
  analytics: WalletAnalytics;
}

// Color palette for charts
const COLORS = {
  primary: '#3B82F6',
  secondary: '#8B5CF6',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#06B6D4',
  purple: '#A855F7',
  pink: '#EC4899',
};

const ACTIVITY_COLORS = [COLORS.success, COLORS.primary, COLORS.warning, COLORS.danger];
const PROTOCOL_COLORS = [
  COLORS.primary,
  COLORS.secondary,
  COLORS.success,
  COLORS.warning,
  COLORS.info,
  COLORS.purple,
  COLORS.pink,
  COLORS.danger,
];

/**
 * AnalyticsDashboard Component
 *
 * Displays aggregate analytics across all analyzed wallets
 */
export function AnalyticsDashboard({ analytics }: AnalyticsDashboardProps) {
  // Prepare data for activity distribution pie chart
  const activityData = [
    { name: 'Very Active (>10 tx/day)', value: analytics.activityDistribution.veryActive },
    { name: 'Active (1-10 tx/day)', value: analytics.activityDistribution.active },
    { name: 'Moderate (1+ tx/week)', value: analytics.activityDistribution.moderate },
    { name: 'Low (<1 tx/week)', value: analytics.activityDistribution.low },
  ].filter(item => item.value > 0);

  // Prepare data for protocol usage bar chart
  const protocolData = analytics.protocolUsage.slice(0, 8); // Top 8 protocols

  // Prepare data for top tokens bar chart
  const tokenData = analytics.topTokens.slice(0, 8); // Top 8 tokens

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold">Portfolio Analytics</h2>
        <p className="text-muted-foreground mt-1">
          Aggregate insights across {analytics.overview.totalWallets} analyzed wallets
        </p>
      </div>

      {/* Overview Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Wallets */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Wallets
            </CardTitle>
            <Users className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatNumber(analytics.overview.totalWallets, 0)}
            </div>
          </CardContent>
        </Card>

        {/* Total Portfolio Value */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Portfolio Value
            </CardTitle>
            <DollarSign className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ${formatNumber(analytics.overview.totalPortfolioValue)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Avg: ${formatNumber(analytics.overview.averageBalance)}
            </p>
          </CardContent>
        </Card>

        {/* Total Transactions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Transactions
            </CardTitle>
            <Activity className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatNumber(analytics.overview.totalTransactions, 0)}
            </div>
          </CardContent>
        </Card>

        {/* Average Wallet Age */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Avg Wallet Age
            </CardTitle>
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatNumber(analytics.overview.averageWalletAge, 0)} days
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activity Distribution Pie Chart */}
        {activityData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Wallet Activity Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={activityData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name.split('(')[0].trim()}: ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {activityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={ACTIVITY_COLORS[index % ACTIVITY_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Protocol Usage Bar Chart */}
        {protocolData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="w-5 h-5" />
                Top DeFi Protocols
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={protocolData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} />
                  <Tooltip />
                  <Bar dataKey="walletCount" fill={COLORS.primary} name="Wallets Using" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Top Tokens Bar Chart - Full Width */}
      {tokenData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Tag className="w-5 h-5" />
              Top Token Holdings
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Most held tokens across all wallets by total USD value
            </p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={tokenData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="symbol" />
                <YAxis />
                <Tooltip
                  formatter={(value: number) => `$${formatNumber(value)}`}
                  labelFormatter={(label) => `Token: ${label}`}
                />
                <Legend />
                <Bar dataKey="totalValue" fill={COLORS.success} name="Total Value (USD)" />
                <Bar dataKey="walletCount" fill={COLORS.secondary} name="Wallet Count" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Additional Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Label Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Wallet Labels</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Exchange:</span>
              <span className="font-semibold">{analytics.labelDistribution.exchange}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">DAO:</span>
              <span className="font-semibold">{analytics.labelDistribution.dao}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Celebrity:</span>
              <span className="font-semibold">{analytics.labelDistribution.celebrity}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Unlabeled:</span>
              <span className="font-semibold">{analytics.labelDistribution.unlabeled}</span>
            </div>
          </CardContent>
        </Card>

        {/* Portfolio Health */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Portfolio Health</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-green-600">Profitable:</span>
              <span className="font-semibold text-green-600">
                {analytics.portfolioHealth.profitableWallets}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-red-600">Unprofitable:</span>
              <span className="font-semibold text-red-600">
                {analytics.portfolioHealth.unprofitableWallets}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Unknown:</span>
              <span className="font-semibold">{analytics.portfolioHealth.unknownPnL}</span>
            </div>
          </CardContent>
        </Card>

        {/* Top Cohorts */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Top Cohorts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {analytics.cohortStats.slice(0, 4).map((cohort) => (
              <div key={cohort.id} className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground truncate">{cohort.name}:</span>
                <span className="font-semibold">
                  {cohort.count} ({cohort.percentage.toFixed(0)}%)
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
