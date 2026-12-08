/**
 * Dual-viewport produce card: dense 2-column Flipkart layout on mobile (< md) and
 * spacious 4-column fair-trade card with payout progress bar on desktop (md+).
 * @module components/ProduceCard
 */
import React, { useState, useRef, useEffect } from 'react';
import type { ProduceItem } from '../types';
import { useApp } from '../context/AppContext';
import { calculateFarmerPayoutSplitPaise, formatInr, toPaise } from '../utils/pricing';
import { ProductRatingRow } from './ui/ProductRatingRow';
import { FarmerPayoutBar } from './ui/FarmerPayoutBar';
import { QuantityStepper } from './ui/QuantityStepper';
import { ProductImageFrame } from './ui/ProductImageFrame';

export interface ProduceCardProps {
  produce: ProduceItem;
  qtyInCart?: number;
}

function formatCompactHarvestTime(harvestDate: string): string {
  const cleaned = harvestDate.replace(/^Today,\s*/i, '').trim();
  if (!cleaned) return 'Dawn';
  return cleaned.startsWith('0') ? cleaned.slice(1) : cleaned;
}

function formatOriginPair(farmName: string, farmLocation: string, compact: boolean): string {
  const parts = farmLocation.split(',');
  const locality = (parts[parts.length - 1] || '').trim();
  const baseFarm = compact ? farmName.split(' ')[0] || farmName : farmName;
  return locality ? `${baseFarm} · ${locality}` : farmName;
}

function getDisplayProduceName(produce: ProduceItem, language: string): string {
  if (language === 'hi' && produce.hindiName) return produce.hindiName;
  if (language === 'mr' && produce.marathiName) return produce.marathiName;
  return produce.name;
}

function getFarmerSharePercent(pricePerUnit: number): number {
  const unitPaise = Math.max(100, toPaise(pricePerUnit));
  const logisticsPaise = Math.max(100, Math.round(unitPaise * 0.12));
  const split = calculateFarmerPayoutSplitPaise(unitPaise, 0, logisticsPaise);
  return Math.round(split.farmerSharePercent);
}

/**
 * ProduceCard component presenting produce information, ratings, fair-trade breakdown, and cart stepper.
 */
export const ProduceCard: React.FC<ProduceCardProps> = ({ produce, qtyInCart: propQty }) => {
  const { addToCart, cart, updateCartQuantity, setSelectedProduceDetail, language } = useApp();
  const [justAdded, setJustAdded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setImgError(false);
  }, [produce.image]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const qtyInCart =
    propQty !== undefined
      ? propQty
      : cart.find((item) => item.produce.id === produce.id)?.quantity ?? 0;

  const displayName = getDisplayProduceName(produce, language);
  const compactTime = formatCompactHarvestTime(produce.harvestDate);
  const mobileOrigin = formatOriginPair(produce.farmName, produce.farmLocation, true);
  const desktopOrigin = formatOriginPair(produce.farmName, produce.farmLocation, false);
  const farmerSharePct = getFarmerSharePercent(produce.pricePerUnit);
  const isLowStock = produce.currentStockKg < 30;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(produce, 1);
    setJustAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setJustAdded(false), 800);
  };

  const handleUpdateQty = (e: React.MouseEvent, nextQty: number) => {
    e.stopPropagation();
    updateCartQuantity(produce.id, nextQty);
  };

  return (
    <article className="bg-white dark:bg-[#17221C] rounded-2xl border border-stone-200/90 dark:border-emerald-950/70 shadow-[0_4px_14px_-4px_rgba(6,78,59,0.08)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_32px_-10px_rgba(6,78,59,0.16)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 flex flex-col justify-between overflow-hidden group h-full">
      <ProductImageFrame
        produce={produce}
        compactTime={compactTime}
        imgError={imgError}
        onImageError={() => setImgError(true)}
        onInspect={() => setSelectedProduceDetail(produce)}
      />

      <div className="p-2.5 sm:p-3.5 md:p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div className="space-y-1">
          <p className="text-[11px] md:text-xs text-gray-600 dark:text-stone-400 truncate" title={desktopOrigin}>
            <span className="md:hidden">{mobileOrigin}</span>
            <span className="hidden md:inline">{desktopOrigin}</span>
          </p>

          <h2 className="min-h-[2.35rem] md:min-h-[2.75rem]">
            <button
              type="button"
              onClick={() => setSelectedProduceDetail(produce)}
              className="font-display text-[13px] md:text-[15px] font-semibold text-gray-900 dark:text-stone-100 leading-snug line-clamp-2 text-left w-full hover:text-emerald-700 dark:hover:text-emerald-300 transition cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              {displayName}
            </button>
          </h2>

          <ProductRatingRow
            rating={produce.rating}
            reviewsCount={produce.reviewsCount}
            farmerSharePct={farmerSharePct}
          />

          <FarmerPayoutBar farmerSharePct={farmerSharePct} />
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex items-baseline justify-between gap-1 min-w-0 tabular-nums">
            <div className="flex items-baseline gap-1 min-w-0">
              <span className="text-base md:text-lg font-bold text-gray-900 dark:text-stone-100">
                {formatInr(produce.pricePerUnit)}
              </span>
              <span className="text-xs text-gray-600 dark:text-stone-400 truncate">
                / {produce.unit}
              </span>
            </div>
            <span
              className={`text-[11px] font-medium shrink-0 ${
                isLowStock
                  ? 'text-amber-700 dark:text-amber-400 font-semibold'
                  : 'text-gray-600 dark:text-stone-400'
              }`}
            >
              {produce.currentStockKg} left
            </span>
          </div>

          <QuantityStepper
            produceName={produce.name}
            qtyInCart={qtyInCart}
            justAdded={justAdded}
            onAdd={handleAdd}
            onUpdateQty={handleUpdateQty}
          />
        </div>
      </div>
    </article>
  );
};

export default ProduceCard;
