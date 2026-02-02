'use client';

import { useMemo, useState } from 'react';
import Papa from 'papaparse';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Select } from './ui/select';
import { Badge } from './ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { Download, Eye } from 'lucide-react';
import { WalletAnalysis } from '@/types';
import { truncateAddress, formatUSD, formatRelativeTime } from '@/lib/utils';
import { COHORT_DEFINITIONS } from '@/lib/cohorts/definitions';

interface WalletTableProps {
  // Array of analyzed wallets to display
  results: WalletAnalysis[];

  // Callback when user clicks "View Details" on a wallet
  onViewDetails?: (address: string) => void;
}

/**
 * Wallet Table Component
 * Displays wallet analysis results with filtering and export
 */
export function WalletTable({ results, onViewDetails }: WalletTableProps) {
  const [selectedCohortId, setSelectedCohortId] = useState<string>('all');

  // Filter wallets by selected cohort
  const filteredResults = useMemo(() => {
    if (selectedCohortId === 'all') {
      return results;
    }

    return results.filter((wallet) =>
      wallet.cohorts.some((cohort) => cohort.id === selectedCohortId)
    );
  }, [results, selectedCohortId]);

  // Export to CSV
  const handleExport = () => {
    const exportData = filteredResults.map((wallet) => ({
      address: wallet.address,
      balance_usd: wallet.balance.toFixed(2),
      eth_balance: wallet.nativeBalance.toFixed(4),
      tx_count: wallet.txCount,
      token_count: wallet.tokenCount,
      nft_count: wallet.nftCount,
      wallet_age_days: wallet.walletAge,
      days_since_last_tx: wallet.daysSinceLastTx,
      cohorts: wallet.cohorts.map((c) => c.name).join('; '),
    }));

    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `wallet-analysis-${Date.now()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Wallet Analysis Results</CardTitle>
          <div className="flex items-center gap-3">
            <Select
              value={selectedCohortId}
              onChange={(e) => setSelectedCohortId(e.target.value)}
            >
              <option value="all">All Cohorts</option>
              {COHORT_DEFINITIONS.map((cohort) => (
                <option key={cohort.id} value={cohort.id}>
                  {cohort.name}
                </option>
              ))}
            </Select>

            <Button onClick={handleExport} size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-2">
          Showing {filteredResults.length} of {results.length} wallets
        </p>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Address</TableHead>
                <TableHead>Balance</TableHead>
                <TableHead>Cohorts</TableHead>
                <TableHead>Tx Count</TableHead>
                <TableHead>Last Activity</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredResults.length > 0 ? (
                filteredResults.map((wallet) => (
                  <TableRow key={wallet.address}>
                    <TableCell className="font-mono text-sm">
                      {truncateAddress(wallet.address)}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{formatUSD(wallet.balance)}</p>
                        <p className="text-xs text-muted-foreground">
                          {wallet.nativeBalance.toFixed(4)} ETH
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {wallet.cohorts.map((cohort) => (
                          <Badge
                            key={cohort.id}
                            style={{
                              backgroundColor: cohort.color,
                              color: 'white',
                            }}
                          >
                            {cohort.name.split(' ')[0]}
                          </Badge>
                        ))}
                        {wallet.cohorts.length === 0 && (
                          <span className="text-xs text-muted-foreground">
                            No cohorts
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{wallet.txCount}</p>
                        <p className="text-xs text-muted-foreground">
                          {wallet.tokenCount} tokens
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      {wallet.lastTxDate ? (
                        <div>
                          <p className="text-sm">
                            {formatRelativeTime(wallet.lastTxDate)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {wallet.walletAge}d old
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          No transactions
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onViewDetails?.(wallet.address)}
                        className="hover:bg-muted"
                        title="View wallet insights"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    <p className="text-muted-foreground">
                      No wallets match the selected filter
                    </p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
