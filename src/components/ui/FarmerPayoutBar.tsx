/**
 * Slim 2-Tone Fair-Trade Payout Progress Bar.
 * @module components/ui/FarmerPayoutBar
 */
import React from 'react';

export interface FarmerPayoutBarProps {
  farmerSharePct: number;
}

/**
 * Visual progress bar illustrating the percentage of retail price going straight to the farmer.
 */
export const FarmerPayoutBar: React.FC<FarmerPayoutBarProps> = ({ farmerSharePct }) => (
  <div className="hidden md:block pt-1" aria-hidden="true">
    <div className="w-full h-1.5 rounded-full bg-amber-100 dark:bg-amber-950/50 overflow-hidden">
      <div
        className="h-full rounded-full bg-emerald-700 transition-all duration-300"
        style={{ width: `${Math.min(100, Math.max(0, farmerSharePct))}%` }}
      />
    </div>
  </div>
);

export default FarmerPayoutBar;
