'use client';

import { useEffect } from 'react';
import { X, Loader2, ExternalLink } from 'lucide-react';
import { Button } from './ui/button';
import { WalletInsights } from '@/types/insights';
import { WalletLabelBadge } from './insights/WalletLabelBadge';
import { TokenHoldingsCard } from './insights/TokenHoldingsCard';
import { ProtocolMapCard } from './insights/ProtocolMapCard';
import { VelocityCard } from './insights/VelocityCard';
import { ProfitLossCard } from './insights/ProfitLossCard';

interface WalletDetailsModalProps {
  // Whether modal is open
  isOpen: boolean;

  // Function to close modal
  onClose: () => void;

  // Wallet address being viewed
  address: string;

  // Wallet insights data (null while loading)
  insights: WalletInsights | null;

  // Whether data is still loading
  isLoading: boolean;

  // Error message if fetch failed
  error?: string;
}

/**
 * WalletDetailsModal Component
 *
 * Side drawer modal that displays comprehensive wallet insights
 * Slides in from the right side of the screen
 * Shows all 5 insight cards in an organized layout
 */
export function WalletDetailsModal({
  isOpen,
  onClose,
  address,
  insights,
  isLoading,
  error,
}: WalletDetailsModalProps) {
  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // Don't render if not open
  if (!isOpen) {
    return null;
  }

  return (
    <>
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Modal drawer */}
      <div className="fixed inset-y-0 right-0 w-full max-w-2xl bg-white dark:bg-gray-950 shadow-xl z-50 flex flex-col animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex-1">
            <h2 className="text-2xl font-bold">Wallet Insights</h2>
            <div className="flex items-center gap-2 mt-2">
              <code className="text-sm bg-muted px-2 py-1 rounded font-mono">
                {address.slice(0, 6)}...{address.slice(-4)}
              </code>
              <a
                href={`https://etherscan.io/address/${address}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
            {/* Show wallet label if available */}
            {insights?.label && (
              <div className="mt-2">
                <WalletLabelBadge label={insights.label} size="sm" />
              </div>
            )}
          </div>

          {/* Close button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="ml-4"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Loading state */}
          {isLoading && (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
                <p className="text-sm text-muted-foreground">
                  Fetching wallet insights...
                </p>
              </div>
            </div>
          )}

          {/* Error state */}
          {error && !isLoading && (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="text-red-500 mb-2">Error</div>
                <p className="text-sm text-muted-foreground">{error}</p>
                <Button onClick={onClose} variant="outline" className="mt-4">
                  Close
                </Button>
              </div>
            </div>
          )}

          {/* Insights content */}
          {insights && !isLoading && !error && (
            <div className="space-y-6">
              {/* Profit/Loss - Show first as it's important */}
              <ProfitLossCard profitLoss={insights.profitLoss} />

              {/* Token Holdings */}
              <TokenHoldingsCard tokens={insights.topTokens} />

              {/* Transaction Velocity */}
              <VelocityCard velocity={insights.velocity} />

              {/* Protocol Interactions */}
              <ProtocolMapCard protocols={insights.protocols} />

              {/* Fetched timestamp */}
              <div className="text-xs text-muted-foreground text-center pt-4 border-t">
                Data fetched: {new Date(insights.fetchedAt).toLocaleString()}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
