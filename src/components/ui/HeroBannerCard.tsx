/**
 * Hero narrative banner card presenting harvest dispatch information.
 * @module components/ui/HeroBannerCard
 */
import React from 'react';
import { Sprout, Package } from 'lucide-react';
import { HeroMetrics } from './HeroMetrics';

export interface HeroBannerCardProps {
  uniqueFarmsCount: number;
  customerOrdersCount: number;
  onReportIssue: () => void;
  onOpenOrders?: () => void;
}

export const HeroBannerCard: React.FC<HeroBannerCardProps> = ({
  uniqueFarmsCount,
  customerOrdersCount,
  onReportIssue,
  onOpenOrders,
}) => (
  <div className="lg:col-span-8 flex flex-col justify-between gap-6 relative z-10">
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-amber-300">
          <Sprout className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Direct Farm-to-Society Dawn Dispatch · 0% Middlemen</span>
        </span>

        <div className="flex items-center gap-4 text-xs">
          <button
            type="button"
            onClick={onReportIssue}
            className="text-emerald-100/85 hover:text-amber-300 underline underline-offset-4 transition cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            Report Quality Issue
          </button>
          {onOpenOrders ? (
            <button
              type="button"
              onClick={onOpenOrders}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold transition cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <Package className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
              <span>My Orders</span>
              {customerOrdersCount > 0 ? (
                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-gray-950 text-[10px] font-bold">
                  {customerOrdersCount}
                </span>
              ) : null}
            </button>
          ) : null}
        </div>
      </div>

      <h1 className="font-display text-3xl xl:text-4xl font-bold tracking-tight text-white leading-tight max-w-2xl">
        Morning Harvest, Delivered by 7:00 AM
      </h1>
      <p className="text-sm text-emerald-100/90 max-w-2xl leading-relaxed">
        Picked before sunrise from verified Pune &amp; Sahyadri family farms, quality-graded at the field, and consolidated straight to your housing society gate.
      </p>
    </div>

    <HeroMetrics uniqueFarmsCount={uniqueFarmsCount} />
  </div>
);
