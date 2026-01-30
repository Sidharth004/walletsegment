'use client';

import { Progress } from './ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Loader2 } from 'lucide-react';

interface AnalysisProgressProps {
  total: number;
  analyzed: number;
  cached: number;
  errors: number;
}

/**
 * Analysis Progress Component
 * Shows real-time progress of wallet analysis
 */
export function AnalysisProgress({
  total,
  analyzed,
  cached,
  errors,
}: AnalysisProgressProps) {
  const percentage = total > 0 ? Math.round((analyzed / total) * 100) : 0;
  const remaining = total - analyzed;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
          Analyzing Wallets
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              Analyzing {analyzed}/{total} wallets...
            </span>
            <span className="font-medium">{percentage}%</span>
          </div>
          <Progress value={analyzed} max={total} />
        </div>

        <div className="grid grid-cols-3 gap-4 pt-2">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{cached}</p>
            <p className="text-xs text-muted-foreground">From Cache</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">{analyzed - cached}</p>
            <p className="text-xs text-muted-foreground">Newly Fetched</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">{errors}</p>
            <p className="text-xs text-muted-foreground">Errors</p>
          </div>
        </div>

        {remaining > 0 && (
          <p className="text-sm text-center text-muted-foreground">
            {remaining} wallets remaining...
          </p>
        )}
      </CardContent>
    </Card>
  );
}
