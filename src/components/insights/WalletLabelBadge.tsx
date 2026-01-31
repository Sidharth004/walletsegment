'use client';

import { WalletLabel } from '@/types/insights';
import { Badge } from '@/components/ui/badge';
import { Building2, Users, Star, Code, HelpCircle } from 'lucide-react';

interface WalletLabelBadgeProps {
  // Wallet label data
  label: WalletLabel;

  // Optional size variant
  size?: 'sm' | 'md' | 'lg';
}

/**
 * WalletLabelBadge Component
 *
 * Displays a wallet label as a badge with an icon
 * Shows label type (Exchange, DAO, Celebrity, Protocol, Other)
 * with appropriate styling and icon
 */
export function WalletLabelBadge({ label, size = 'md' }: WalletLabelBadgeProps) {
  // Get icon based on label type
  const getIcon = () => {
    switch (label.type) {
      case 'Exchange':
        return <Building2 className="w-3 h-3" />;
      case 'DAO':
        return <Users className="w-3 h-3" />;
      case 'Celebrity':
        return <Star className="w-3 h-3" />;
      case 'Protocol':
        return <Code className="w-3 h-3" />;
      default:
        return <HelpCircle className="w-3 h-3" />;
    }
  };

  // Get color based on label type
  const getVariant = (): 'default' | 'secondary' | 'outline' => {
    switch (label.type) {
      case 'Exchange':
        return 'default'; // Blue
      case 'DAO':
        return 'secondary'; // Purple
      case 'Celebrity':
        return 'secondary'; // Purple (destructive not available)
      case 'Protocol':
        return 'outline'; // Gray
      default:
        return 'outline';
    }
  };

  // Size classes
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-1.5',
  };

  return (
    <div className="flex items-center gap-2">
      <Badge variant={getVariant()} className={sizeClasses[size]}>
        <span className="flex items-center gap-1.5">
          {getIcon()}
          <span>{label.label}</span>
          {label.verified && (
            <span className="text-xs" title="Verified">
              ✓
            </span>
          )}
        </span>
      </Badge>

      {/* Show ENS name if available and different from label */}
      {label.ensName && label.ensName !== label.label && (
        <span className="text-xs text-muted-foreground">
          ({label.ensName})
        </span>
      )}
    </div>
  );
}
