'use client';

import { ProtocolInteraction } from '@/types/insights';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Network } from 'lucide-react';

interface ProtocolMapCardProps {
  // Array of protocol interactions
  protocols: ProtocolInteraction[];
}

/**
 * ProtocolMapCard Component
 *
 * Displays which DeFi protocols the wallet has interacted with
 * Shows protocol name, category, and interaction count
 */
export function ProtocolMapCard({ protocols }: ProtocolMapCardProps) {
  // If no protocols, show empty state
  if (protocols.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Network className="w-5 h-5" />
            Protocol Interactions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            No DeFi protocol interactions detected
          </p>
        </CardContent>
      </Card>
    );
  }

  // Get category color
  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'DEX':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'Lending':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'Staking':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'Bridge':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  // Calculate total interactions
  const totalInteractions = protocols.reduce(
    (sum, protocol) => sum + protocol.interactionCount,
    0
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Network className="w-5 h-5" />
          Protocol Interactions
        </CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          {totalInteractions} total interactions across {protocols.length} protocols
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {protocols.map((protocol) => (
            <div
              key={protocol.name}
              className="flex items-center justify-between p-3 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors"
            >
              {/* Left: Protocol info */}
              <div className="flex items-center gap-3 flex-1">
                {/* Protocol name and category */}
                <div className="flex-1">
                  <div className="font-medium">{protocol.name}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${getCategoryColor(
                        protocol.category
                      )}`}
                    >
                      {protocol.category}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Interaction count */}
              <div className="text-right">
                <div className="font-semibold text-lg">
                  {protocol.interactionCount}
                </div>
                <div className="text-xs text-muted-foreground">
                  {protocol.interactionCount === 1 ? 'interaction' : 'interactions'}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Category legend */}
        <div className="mt-4 pt-4 border-t">
          <p className="text-xs font-medium text-muted-foreground mb-2">
            Categories:
          </p>
          <div className="flex flex-wrap gap-2">
            <span className={`text-xs px-2 py-1 rounded-full ${getCategoryColor('DEX')}`}>
              DEX
            </span>
            <span className={`text-xs px-2 py-1 rounded-full ${getCategoryColor('Lending')}`}>
              Lending
            </span>
            <span className={`text-xs px-2 py-1 rounded-full ${getCategoryColor('Staking')}`}>
              Staking
            </span>
            <span className={`text-xs px-2 py-1 rounded-full ${getCategoryColor('Bridge')}`}>
              Bridge
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
