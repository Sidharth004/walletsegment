/**
 * Analytics Aggregation Service
 *
 * Computes aggregate insights across multiple wallet analyses
 */

import { WalletAnalysis } from '@/types';
import { WalletInsights } from '@/types/insights';

export interface WalletAnalytics {
  // Overview Stats
  overview: {
    totalWallets: number;
    totalPortfolioValue: number;
    averageBalance: number;
    totalTransactions: number;
    averageWalletAge: number;
  };

  // Activity Distribution
  activityDistribution: {
    veryActive: number; // >10 tx/day
    active: number; // 1-10 tx/day
    moderate: number; // 1-7 tx/week
    low: number; // <1 tx/week
  };

  // Protocol Usage
  protocolUsage: {
    name: string;
    category: string;
    walletCount: number; // Number of wallets using this protocol
    totalInteractions: number;
  }[];

  // Top Tokens Held
  topTokens: {
    symbol: string;
    name: string;
    walletCount: number; // Number of wallets holding this token
    totalValue: number; // Total USD value across all wallets
  }[];

  // Wallet Labels Distribution
  labelDistribution: {
    exchange: number;
    dao: number;
    celebrity: number;
    protocol: number;
    other: number;
    unlabeled: number;
  };

  // Cohort Distribution (already exists in CohortChart, but aggregate version)
  cohortStats: {
    id: string;
    name: string;
    count: number;
    percentage: number;
    avgBalance: number;
  }[];

  // Portfolio Health
  portfolioHealth: {
    profitableWallets: number;
    unprofitableWallets: number;
    unknownPnL: number;
  };
}

/**
 * Aggregates analytics from wallet analyses
 */
export function aggregateWalletAnalytics(
  wallets: WalletAnalysis[]
): WalletAnalytics {
  if (wallets.length === 0) {
    return getEmptyAnalytics();
  }

  // Overview Stats
  const totalPortfolioValue = wallets.reduce((sum, w) => sum + w.balance, 0);
  const totalTransactions = wallets.reduce((sum, w) => sum + w.txCount, 0);
  const totalWalletAge = wallets.reduce((sum, w) => sum + w.walletAge, 0);

  const overview = {
    totalWallets: wallets.length,
    totalPortfolioValue,
    averageBalance: totalPortfolioValue / wallets.length,
    totalTransactions,
    averageWalletAge: totalWalletAge / wallets.length,
  };

  // Activity Distribution
  const activityDistribution = {
    veryActive: 0,
    active: 0,
    moderate: 0,
    low: 0,
  };

  wallets.forEach((wallet) => {
    const txPerDay = wallet.walletAge > 0 ? wallet.txCount / wallet.walletAge : 0;

    if (txPerDay > 10) {
      activityDistribution.veryActive++;
    } else if (txPerDay > 1) {
      activityDistribution.active++;
    } else if ((txPerDay * 7) > 1) {
      activityDistribution.moderate++;
    } else {
      activityDistribution.low++;
    }
  });

  // Cohort Stats
  const cohortMap = new Map<string, { count: number; totalBalance: number }>();

  wallets.forEach((wallet) => {
    wallet.cohorts.forEach((cohort) => {
      const existing = cohortMap.get(cohort.id) || { count: 0, totalBalance: 0 };
      cohortMap.set(cohort.id, {
        count: existing.count + 1,
        totalBalance: existing.totalBalance + wallet.balance,
      });
    });
  });

  const cohortStats = Array.from(cohortMap.entries()).map(([id, data]) => {
    const cohort = wallets[0].cohorts.find((c) => c.id === id);
    return {
      id,
      name: cohort?.name || id,
      count: data.count,
      percentage: (data.count / wallets.length) * 100,
      avgBalance: data.totalBalance / data.count,
    };
  }).sort((a, b) => b.count - a.count);

  // Label Distribution (will be populated from insights)
  const labelDistribution = {
    exchange: 0,
    dao: 0,
    celebrity: 0,
    protocol: 0,
    other: 0,
    unlabeled: wallets.length, // Default to unlabeled
  };

  // Portfolio Health (placeholder - will be populated from insights)
  const portfolioHealth = {
    profitableWallets: 0,
    unprofitableWallets: 0,
    unknownPnL: wallets.length,
  };

  return {
    overview,
    activityDistribution,
    protocolUsage: [], // Will be populated from insights
    topTokens: [], // Will be populated from insights
    labelDistribution,
    cohortStats,
    portfolioHealth,
  };
}

/**
 * Aggregates insights-specific analytics from wallet insights
 */
export function aggregateInsightsAnalytics(
  insights: WalletInsights[]
): Pick<WalletAnalytics, 'protocolUsage' | 'topTokens' | 'labelDistribution' | 'portfolioHealth'> {
  if (insights.length === 0) {
    return {
      protocolUsage: [],
      topTokens: [],
      labelDistribution: {
        exchange: 0,
        dao: 0,
        celebrity: 0,
        protocol: 0,
        other: 0,
        unlabeled: 0,
      },
      portfolioHealth: {
        profitableWallets: 0,
        unprofitableWallets: 0,
        unknownPnL: 0,
      },
    };
  }

  // Protocol Usage
  const protocolMap = new Map<string, {
    category: string;
    walletCount: Set<string>;
    totalInteractions: number;
  }>();

  insights.forEach((insight) => {
    insight.protocols.forEach((protocol) => {
      const existing = protocolMap.get(protocol.name) || {
        category: protocol.category,
        walletCount: new Set<string>(),
        totalInteractions: 0,
      };

      existing.walletCount.add(insight.address);
      existing.totalInteractions += protocol.interactionCount;

      protocolMap.set(protocol.name, existing);
    });
  });

  const protocolUsage = Array.from(protocolMap.entries())
    .map(([name, data]) => ({
      name,
      category: data.category,
      walletCount: data.walletCount.size,
      totalInteractions: data.totalInteractions,
    }))
    .sort((a, b) => b.walletCount - a.walletCount)
    .slice(0, 10); // Top 10 protocols

  // Top Tokens
  const tokenMap = new Map<string, {
    name: string;
    walletCount: Set<string>;
    totalValue: number;
  }>();

  insights.forEach((insight) => {
    insight.topTokens.forEach((token) => {
      const existing = tokenMap.get(token.symbol) || {
        name: token.name,
        walletCount: new Set<string>(),
        totalValue: 0,
      };

      existing.walletCount.add(insight.address);
      existing.totalValue += token.valueUsd;

      tokenMap.set(token.symbol, existing);
    });
  });

  const topTokens = Array.from(tokenMap.entries())
    .map(([symbol, data]) => ({
      symbol,
      name: data.name,
      walletCount: data.walletCount.size,
      totalValue: data.totalValue,
    }))
    .sort((a, b) => b.totalValue - a.totalValue)
    .slice(0, 10); // Top 10 tokens by value

  // Label Distribution
  const labelDistribution = {
    exchange: 0,
    dao: 0,
    celebrity: 0,
    protocol: 0,
    other: 0,
    unlabeled: 0,
  };

  insights.forEach((insight) => {
    if (!insight.label) {
      labelDistribution.unlabeled++;
    } else {
      switch (insight.label.type) {
        case 'Exchange':
          labelDistribution.exchange++;
          break;
        case 'DAO':
          labelDistribution.dao++;
          break;
        case 'Celebrity':
          labelDistribution.celebrity++;
          break;
        case 'Protocol':
          labelDistribution.protocol++;
          break;
        case 'Other':
          labelDistribution.other++;
          break;
      }
    }
  });

  // Portfolio Health
  const portfolioHealth = {
    profitableWallets: 0,
    unprofitableWallets: 0,
    unknownPnL: 0,
  };

  insights.forEach((insight) => {
    if (!insight.profitLoss) {
      portfolioHealth.unknownPnL++;
    } else if (insight.profitLoss.isProfit) {
      portfolioHealth.profitableWallets++;
    } else {
      portfolioHealth.unprofitableWallets++;
    }
  });

  return {
    protocolUsage,
    topTokens,
    labelDistribution,
    portfolioHealth,
  };
}

/**
 * Returns empty analytics object
 */
function getEmptyAnalytics(): WalletAnalytics {
  return {
    overview: {
      totalWallets: 0,
      totalPortfolioValue: 0,
      averageBalance: 0,
      totalTransactions: 0,
      averageWalletAge: 0,
    },
    activityDistribution: {
      veryActive: 0,
      active: 0,
      moderate: 0,
      low: 0,
    },
    protocolUsage: [],
    topTokens: [],
    labelDistribution: {
      exchange: 0,
      dao: 0,
      celebrity: 0,
      protocol: 0,
      other: 0,
      unlabeled: 0,
    },
    cohortStats: [],
    portfolioHealth: {
      profitableWallets: 0,
      unprofitableWallets: 0,
      unknownPnL: 0,
    },
  };
}
