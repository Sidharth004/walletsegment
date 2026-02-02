'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CsvUpload } from '@/components/CsvUpload';
import { AnalysisProgress } from '@/components/AnalysisProgress';
import { CohortChart } from '@/components/CohortChart';
import { WalletTable } from '@/components/WalletTable';
import { WalletDetailsModal } from '@/components/WalletDetailsModal';
import { AnalyticsDashboard } from '@/components/analytics/AnalyticsDashboard';
import { ArrowLeft, RefreshCw, BarChart3 } from 'lucide-react';
import { BatchAnalysisResponse, WalletAnalysis } from '@/types';
import { WalletInsights, FetchInsightsResponse } from '@/types/insights';
import { aggregateWalletAnalytics, WalletAnalytics } from '@/lib/analytics/aggregator';

/**
 * Deserializes date strings from API response back to Date objects
 */
function deserializeDates(data: BatchAnalysisResponse): BatchAnalysisResponse {
  return {
    ...data,
    results: data.results.map((wallet: any): WalletAnalysis => ({
      ...wallet,
      firstTxDate: wallet.firstTxDate ? new Date(wallet.firstTxDate) : null,
      lastTxDate: wallet.lastTxDate ? new Date(wallet.lastTxDate) : null,
      analyzedAt: new Date(wallet.analyzedAt),
    })),
  };
}

/**
 * Wallet analysis page
 * Complete workflow: Upload → Analyze → Results
 */
export default function AnalyzePage() {
  // Analysis state
  const [addresses, setAddresses] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState({ analyzed: 0, cached: 0, errors: 0 });
  const [results, setResults] = useState<BatchAnalysisResponse | null>(null);

  // Analytics state
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [analytics, setAnalytics] = useState<WalletAnalytics | null>(null);

  // Modal state for wallet insights
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedWallet, setSelectedWallet] = useState<WalletAnalysis | null>(null);
  const [walletInsights, setWalletInsights] = useState<WalletInsights | null>(null);
  const [isLoadingInsights, setIsLoadingInsights] = useState(false);
  const [insightsError, setInsightsError] = useState<string | undefined>(undefined);

  const handleAddressesExtracted = (extractedAddresses: string[]) => {
    setAddresses(extractedAddresses);
    setResults(null);
  };

  const handleAnalyze = async () => {
    if (addresses.length === 0) return;

    setIsAnalyzing(true);
    setProgress({ analyzed: 0, cached: 0, errors: 0 });
    setResults(null);

    try {
      const response = await fetch('/api/wallet/batch-analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          addresses,
          forceFresh: false,
        }),
      });

      if (!response.ok) {
        throw new Error('Analysis failed');
      }

      const rawData: BatchAnalysisResponse = await response.json();

      // Deserialize date strings back to Date objects
      const data = deserializeDates(rawData);

      // Update progress
      setProgress({
        analyzed: data.results.length,
        cached: data.cached,
        errors: data.errors.length,
      });

      setResults(data);

      // Compute analytics from results
      const walletAnalytics = aggregateWalletAnalytics(data.results);
      setAnalytics(walletAnalytics);
    } catch (error) {
      console.error('Analysis error:', error);
      alert('Analysis failed. Please try again or check your API key configuration.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setAddresses([]);
    setResults(null);
    setProgress({ analyzed: 0, cached: 0, errors: 0 });
  };

  /**
   * Handle "View Details" button click
   * Opens modal and fetches wallet insights
   */
  const handleViewDetails = async (address: string) => {
    console.log(`[AnalyzePage] View Details clicked for: ${address}`);

    // Find the wallet in results
    const wallet = results?.results.find((w) => w.address === address);
    if (!wallet) {
      console.error('[AnalyzePage] Wallet not found in results');
      return;
    }

    // Open modal and set selected wallet
    setSelectedWallet(wallet);
    setIsModalOpen(true);
    setWalletInsights(null);
    setInsightsError(undefined);
    setIsLoadingInsights(true);

    try {
      console.log('[AnalyzePage] Fetching insights from API...');

      // Fetch insights from API
      const response = await fetch('/api/wallet/insights', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          address: wallet.address,
          txCount: wallet.txCount,
          walletAge: wallet.walletAge,
          currentBalance: wallet.nativeBalance,
          currentEthPrice: 3000, // TODO: Get real ETH price
          firstTxDate: wallet.firstTxDate?.toISOString() || null,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data: FetchInsightsResponse = await response.json();

      if (!data.success || !data.insights) {
        throw new Error(data.error || 'Failed to fetch insights');
      }

      console.log('[AnalyzePage] Insights fetched successfully');
      setWalletInsights(data.insights);
    } catch (error: any) {
      console.error('[AnalyzePage] Error fetching insights:', error);
      setInsightsError(error.message || 'Failed to load wallet insights');
    } finally {
      setIsLoadingInsights(false);
    }
  };

  /**
   * Handle modal close
   */
  const handleCloseModal = () => {
    setIsModalOpen(false);
    // Clear data after animation
    setTimeout(() => {
      setSelectedWallet(null);
      setWalletInsights(null);
      setInsightsError(undefined);
    }, 300);
  };

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <h1 className="text-2xl font-bold">Analyze Wallets</h1>
          </div>
          {results && (
            <div className="flex gap-2">
              <Button
                variant={showAnalytics ? 'outline' : 'default'}
                onClick={() => setShowAnalytics(false)}
                size="sm"
              >
                Table View
              </Button>
              <Button
                variant={showAnalytics ? 'default' : 'outline'}
                onClick={() => setShowAnalytics(true)}
                size="sm"
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                Analytics
              </Button>
              <Button variant="outline" onClick={handleReset} size="sm">
                <RefreshCw className="w-4 h-4 mr-2" />
                New Analysis
              </Button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!results ? (
          <div className="space-y-6">
            {/* Step 1: Upload CSV */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Step 1: Upload CSV</h2>
              <CsvUpload onAddressesExtracted={handleAddressesExtracted} />
            </div>

            {/* Step 2: Analyze */}
            {addresses.length > 0 && !isAnalyzing && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Step 2: Start Analysis</h2>
                <div className="bg-white rounded-lg border p-6 text-center">
                  <p className="text-muted-foreground mb-4">
                    Ready to analyze {addresses.length} wallet addresses
                  </p>
                  <Button size="lg" onClick={handleAnalyze}>
                    Analyze Wallets
                  </Button>
                </div>
              </div>
            )}

            {/* Analyzing */}
            {isAnalyzing && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Analyzing...</h2>
                <AnalysisProgress
                  total={addresses.length}
                  analyzed={progress.analyzed}
                  cached={progress.cached}
                  errors={progress.errors}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Results Header */}
            <div className="bg-white rounded-lg border p-6">
              <h2 className="text-2xl font-bold mb-2">Analysis Complete</h2>
              <p className="text-muted-foreground">
                Successfully analyzed {results.results.length} wallet addresses
                {results.cached > 0 && ` (${results.cached} from cache)`}
                {results.errors.length > 0 && ` · ${results.errors.length} errors`}
              </p>
            </div>

            {/* Error Summary */}
            {results.errors.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h3 className="font-semibold text-red-800 mb-2">Errors</h3>
                <div className="text-sm text-red-700 space-y-1">
                  {results.errors.slice(0, 5).map((error, idx) => (
                    <p key={idx}>
                      {error.address}: {error.reason}
                    </p>
                  ))}
                  {results.errors.length > 5 && (
                    <p className="text-red-600">
                      ... and {results.errors.length - 5} more errors
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Conditional rendering: Analytics Dashboard or Table View */}
            {showAnalytics && analytics ? (
              <AnalyticsDashboard analytics={analytics} />
            ) : (
              <>
                {/* Results Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <CohortChart results={results.results} />
                  <div className="bg-white rounded-lg border p-6">
                    <h3 className="text-xl font-semibold mb-4">Quick Stats</h3>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Wallets</p>
                        <p className="text-3xl font-bold">{results.results.length}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Average Balance</p>
                        <p className="text-3xl font-bold">
                          $
                          {(
                            results.results.reduce((sum, w) => sum + w.balance, 0) /
                            results.results.length
                          ).toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Cache Hit Rate</p>
                        <p className="text-3xl font-bold">
                          {results.fetched > 0
                            ? Math.round((results.cached / (results.cached + results.fetched)) * 100)
                            : 0}
                          %
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Wallet Table */}
                <WalletTable results={results.results} onViewDetails={handleViewDetails} />
              </>
            )}
          </div>
        )}
      </div>

      {/* Wallet Details Modal */}
      <WalletDetailsModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        address={selectedWallet?.address || ''}
        insights={walletInsights}
        isLoading={isLoadingInsights}
        error={insightsError}
      />
    </main>
  );
}
