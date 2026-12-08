/**
 * Responsive Morning Harvest Hero showcase:
 * Compact trust banner for viewports < lg, and an asymmetric 12-column botanical
 * emerald hero with glassmorphic metrics and Autonomous Smart Basket launcher for lg+.
 * @module components/MorningHarvestHero
 */
import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  ShieldCheck,
  Package,
  ArrowRight,
  Check,
} from 'lucide-react';
import type { ProduceItem } from '../types';
import { buildAutonomousSmartBasket } from '../utils/localFallback';
import { formatInrFromPaise, toPaise } from '../utils/pricing';
import {
  SMART_PRESETS,
  DEFAULT_SMART_BASKET_BUDGET_INR,
  type SmartBasketPresetId,
} from '../constants/catalogMeta';
import { HeroBannerCard } from './ui/HeroBannerCard';

export type { SmartBasketPresetId };

function filterPresetCandidates(
  produceList: readonly ProduceItem[],
  presetId: SmartBasketPresetId
): ProduceItem[] {
  const inStock = produceList.filter((item) => item.currentStockKg > 0);
  if (presetId === 'zero_waste') {
    const urgent = inStock.filter((item) => item.shelfLifeDays <= 4);
    return urgent.length > 0 ? urgent : inStock;
  }
  if (presetId === 'high_protein') {
    const greensAndRoots = inStock.filter(
      (item) => item.category === 'leafy' || item.category === 'roots' || item.category === 'bundles'
    );
    return greensAndRoots.length > 0 ? greensAndRoots : inStock;
  }
  return inStock;
}

interface SmartBasketPresetPillsProps {
  selectedPreset: SmartBasketPresetId;
  onSelect: (id: SmartBasketPresetId) => void;
}

const SmartBasketPresetPills: React.FC<SmartBasketPresetPillsProps> = ({
  selectedPreset,
  onSelect,
}) => (
  <div className="flex flex-wrap gap-2" role="group" aria-label="Smart basket preset packs">
    {SMART_PRESETS.map((preset) => {
      const isActive = selectedPreset === preset.id;
      return (
        <button
          key={preset.id}
          type="button"
          onClick={() => onSelect(preset.id)}
          aria-pressed={isActive}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
            isActive
              ? 'bg-amber-400 text-gray-950 shadow-xs'
              : 'bg-white/10 text-emerald-50 hover:bg-white/20 border border-white/15'
          }`}
        >
          {preset.label}
        </button>
      );
    })}
  </div>
);

interface MobileTrustBannerProps {
  mobileBasketCount: number;
  mobileBasketTotalPaise: number;
  customerOrdersCount: number;
  onReportIssue: () => void;
  onOpenOrders?: () => void;
  onAddSmartBasket: () => void;
}

const MobileTrustBanner: React.FC<MobileTrustBannerProps> = ({
  mobileBasketCount,
  mobileBasketTotalPaise,
  customerOrdersCount,
  onReportIssue,
  onOpenOrders,
  onAddSmartBasket,
}) => (
  <div className="px-2.5 sm:px-0 lg:hidden">
    <div className="bg-gradient-to-r from-emerald-50/80 via-white to-amber-50/50 dark:from-emerald-950/40 dark:via-[#17221C] dark:to-amber-950/25 rounded-2xl border border-stone-200/90 dark:border-emerald-950/70 shadow-xs p-3.5 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow-xs shrink-0">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h1 className="font-display font-bold text-sm sm:text-base text-gray-900 dark:text-stone-100 leading-snug">
            100% Farm Fresh Guarantee · Dispatched Daily
          </h1>
          <p className="text-xs text-gray-600 dark:text-stone-400 mt-0.5 tabular-nums line-clamp-2 sm:line-clamp-none">
            {mobileBasketCount > 0
              ? `Smart Pick: ${mobileBasketCount} fresh harvests for ${formatInrFromPaise(mobileBasketTotalPaise)} · Instant replacement.`
              : 'Harvested at dawn and delivered direct to your housing society gate.'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 flex-wrap shrink-0">
        <button
          type="button"
          onClick={onReportIssue}
          className="text-xs font-medium text-gray-600 dark:text-stone-400 hover:text-amber-700 dark:hover:text-amber-400 underline underline-offset-4 transition rounded px-1 py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          Report Quality Issue
        </button>

        {onOpenOrders ? (
          <button
            type="button"
            onClick={onOpenOrders}
            className="min-h-[38px] px-3 py-1.5 rounded-full ff-btn-surface text-xs font-semibold text-gray-800 dark:text-stone-200 flex items-center gap-1.5 cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <Package className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <span>Orders</span>
            {customerOrdersCount > 0 ? (
              <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold">
                {customerOrdersCount}
              </span>
            ) : null}
          </button>
        ) : null}

        {mobileBasketCount > 0 ? (
          <button
            type="button"
            onClick={onAddSmartBasket}
            className="min-h-[38px] px-3.5 py-1.5 rounded-full ff-btn-green text-xs font-semibold flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Smart Basket</span>
          </button>
        ) : null}
      </div>
    </div>
  </div>
);

export interface MorningHarvestHeroProps {
  produceList: readonly ProduceItem[];
  customerOrdersCount: number;
  onAddItemsToCart: (items: Array<{ produce: ProduceItem; quantity: number }>) => void;
  onReportIssue: () => void;
  onOpenOrders?: () => void;
}

/**
 * MorningHarvestHero renders the top trust strip on mobile and the 12-col showcase on desktop.
 */
export const MorningHarvestHero: React.FC<MorningHarvestHeroProps> = ({
  produceList,
  customerOrdersCount,
  onAddItemsToCart,
  onReportIssue,
  onOpenOrders,
}) => {
  const [selectedPreset, setSelectedPreset] = useState<SmartBasketPresetId>('weekly_veg');
  const [launchedMessage, setLaunchedMessage] = useState<string | null>(null);

  const activePresetMeta =
    SMART_PRESETS.find((preset) => preset.id === selectedPreset) ?? SMART_PRESETS[0];

  const smartBasket = useMemo(() => {
    const pool = filterPresetCandidates(produceList, selectedPreset);
    return buildAutonomousSmartBasket(pool, activePresetMeta.budgetInr);
  }, [produceList, selectedPreset, activePresetMeta.budgetInr]);

  const mobileBasket = useMemo(
    () => buildAutonomousSmartBasket(produceList, DEFAULT_SMART_BASKET_BUDGET_INR),
    [produceList]
  );

  const uniqueFarmsCount = useMemo(() => {
    const farmSet = new Set<string>();
    for (const item of produceList) farmSet.add(item.farmName);
    return Math.max(14, farmSet.size);
  }, [produceList]);

  const handleLaunchDesktopBasket = () => {
    if (smartBasket.items.length === 0) return;
    onAddItemsToCart(smartBasket.items);
    setLaunchedMessage(
      `Added ${smartBasket.items.length} items (${formatInrFromPaise(smartBasket.totalPaise)}) to basket.`
    );
    window.setTimeout(() => setLaunchedMessage(null), 3000);
  };

  return (
    <>
      <MobileTrustBanner
        mobileBasketCount={mobileBasket.items.length}
        mobileBasketTotalPaise={mobileBasket.totalPaise}
        customerOrdersCount={customerOrdersCount}
        onReportIssue={onReportIssue}
        onOpenOrders={onOpenOrders}
        onAddSmartBasket={() => onAddItemsToCart(mobileBasket.items)}
      />

      <section
        aria-label="Morning Harvest direct farm showcase"
        className="hidden lg:grid lg:grid-cols-12 lg:gap-6 items-stretch bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white rounded-2xl p-7 shadow-[0_16px_32px_-12px_rgba(6,78,59,0.35)] relative overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-amber-400/15 blur-3xl"
        />

        <HeroBannerCard
          uniqueFarmsCount={uniqueFarmsCount}
          customerOrdersCount={customerOrdersCount}
          onReportIssue={onReportIssue}
          onOpenOrders={onOpenOrders}
        />

        <div className="lg:col-span-4 bg-white/10 backdrop-blur-md border border-white/15 rounded-xl p-5 flex flex-col justify-between gap-4 relative z-10">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-bold text-base text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                <span>Autonomous Smart Basket</span>
              </h2>
              <span className="text-[11px] font-semibold text-amber-300 tabular-nums">
                {smartBasket.items.length} picks · {formatInrFromPaise(smartBasket.totalPaise || toPaise(activePresetMeta.budgetInr))}
              </span>
            </div>

            <SmartBasketPresetPills selectedPreset={selectedPreset} onSelect={setSelectedPreset} />

            <div className="text-xs text-emerald-100/90 space-y-1 pt-1">
              <div className="font-medium text-white truncate">
                {activePresetMeta.subtitle}:{' '}
                <span className="text-amber-300 font-semibold tabular-nums">
                  Save {formatInrFromPaise(smartBasket.savingsPaise)} vs. mandi
                </span>
              </div>
              {smartBasket.items.length > 0 ? (
                <p className="text-[11px] text-emerald-100/80 line-clamp-2">
                  Includes {smartBasket.items.map((entry) => entry.produce.name).join(', ')}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-2">
            {launchedMessage ? (
              <div
                role="status"
                aria-live="polite"
                className="text-[11px] font-semibold text-emerald-950 bg-emerald-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5 tabular-nums"
              >
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{launchedMessage}</span>
              </div>
            ) : null}

            <button
              type="button"
              onClick={handleLaunchDesktopBasket}
              disabled={smartBasket.items.length === 0}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-b from-amber-300 to-amber-400 hover:from-amber-200 hover:to-amber-300 text-gray-950 font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Launch Smart Basket</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </>
  );
};

export default MorningHarvestHero;
