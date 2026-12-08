/**
 * Direct farmer payout progress meter showing fair-trade transparency percentage.
 * @module components/ui/FarmerShareMeter
 */
import React from 'react';

export interface FarmerShareMeterProps {
  farmerSharePct: number;
}

export const FarmerShareMeter: React.FC<FarmerShareMeterProps> = ({ farmerSharePct }) => (
  <div
    role="meter"
    aria-label="Direct farmer revenue share"
    aria-valuenow={farmerSharePct}
    aria-valuemin={0}
    aria-valuemax={100}
    className="w-full bg-stone-100 dark:bg-[#111A15] rounded-full h-1 overflow-hidden"
  >
    <div
      className="bg-emerald-600 h-full rounded-full transition-all duration-300"
      style={{ width: `${Math.min(100, Math.max(0, farmerSharePct))}%` }}
    />
  </div>
);
