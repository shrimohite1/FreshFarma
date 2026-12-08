/**
 * Glassmorphic Hero Metrics component displaying key direct farm indicators.
 * @module components/ui/HeroMetrics
 */
import React from 'react';
import { Truck } from 'lucide-react';

export interface HeroMetricsProps {
  uniqueFarmsCount: number;
}

/**
 * Renders the 3 desktop glassmorphic metric cards (partner farms, direct share, zero cold storage).
 */
export const HeroMetrics: React.FC<HeroMetricsProps> = ({ uniqueFarmsCount }) => (
  <div className="grid grid-cols-3 gap-4">
    <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-4 space-y-1">
      <div className="text-2xl font-display font-bold text-white tabular-nums">
        {uniqueFarmsCount} Partner Farms
      </div>
      <p className="text-xs text-emerald-100/80">Lot-tracked Sahyadri &amp; Junnar growers</p>
    </div>

    <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-4 space-y-1">
      <div className="text-2xl font-display font-bold text-amber-300 tabular-nums">
        89% Direct Farmer Share
      </div>
      <p className="text-xs text-emerald-100/80">Zero mandi broker markups on every basket</p>
    </div>

    <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-4 space-y-1">
      <div className="text-2xl font-display font-bold text-white flex items-center gap-2">
        <Truck className="w-5 h-5 text-amber-300 shrink-0" aria-hidden="true" />
        <span>Zero Cold-Storage</span>
      </div>
      <p className="text-xs text-emerald-100/80">Field-to-gate in under 4 hours daily</p>
    </div>
  </div>
);

export default HeroMetrics;
