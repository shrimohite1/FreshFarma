import React, { useState, useRef, useEffect } from 'react';
import { Plus, Minus, Check } from 'lucide-react';
import type { ProduceItem } from '../types';
import { useApp } from '../context/AppContext';
import {
  calculateFarmerPayoutSplitPaise,
  formatInr,
  toPaise,
} from '../utils/pricing';

interface ProduceCardProps {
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

interface CardImageBoxProps {
  produce: ProduceItem;
  compactTime: string;
  imgError: boolean;
  onImageError: () => void;
  onInspect: () => void;
}

const CardImageBox: React.FC<CardImageBoxProps> = ({
  produce,
  compactTime,
  imgError,
  onImageError,
  onInspect,
}) => (
  <button
    type="button"
    onClick={onInspect}
    aria-label={`Inspect ${produce.name} harvest details and lab lot`}
    className="relative aspect-square sm:aspect-[4/3] w-full overflow-hidden bg-stone-50 dark:bg-[#111A15] cursor-pointer shrink-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
  >
    {!imgError && produce.image ? (
      <img
        src={produce.image}
        alt={`${produce.name} harvested at ${produce.farmName}`}
        width={400}
        height={300}
        onError={onImageError}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        loading="lazy"
        referrerPolicy="no-referrer"
      />
    ) : (
      <div className="w-full h-full bg-gradient-to-br from-emerald-50 via-stone-50 to-amber-50 dark:from-emerald-950/60 dark:via-[#17221C] dark:to-amber-950/40 flex flex-col items-center justify-center gap-1.5 text-emerald-800 dark:text-emerald-300 p-2">
        <div className="w-10 h-10 rounded-xl bg-emerald-100/80 dark:bg-emerald-900/50 flex items-center justify-center font-display font-bold text-base">
          {produce.name.charAt(0)}
        </div>
        <span className="text-[11px] font-medium text-gray-600 dark:text-stone-400 truncate max-w-full">
          {produce.farmName}
        </span>
      </div>
    )}

    <span className="absolute bottom-2 left-2 z-10 px-2 py-0.5 rounded-md bg-stone-900/70 backdrop-blur-sm text-white text-[10px] sm:text-[11px] font-medium tabular-nums">
      <span className="md:hidden">{compactTime}</span>
      <span className="hidden md:inline">{produce.harvestDate}</span>
    </span>
  </button>
);

interface CardActionControlProps {
  produceName: string;
  qtyInCart: number;
  justAdded: boolean;
  onAdd: (e: React.MouseEvent) => void;
  onUpdateQty: (e: React.MouseEvent, nextQty: number) => void;
}

const CardActionControl: React.FC<CardActionControlProps> = ({
  produceName,
  qtyInCart,
  justAdded,
  onAdd,
  onUpdateQty,
}) => {
  if (qtyInCart > 0) {
    return (
      <div className="w-full min-h-[40px] md:min-h-[42px] bg-emerald-700 text-white rounded-xl shadow-xs flex items-center justify-between px-1 tabular-nums">
        <button
          type="button"
          onClick={(e) => onUpdateQty(e, qtyInCart - 1)}
          aria-label={`Decrease ${produceName} quantity`}
          className="min-w-[36px] min-h-[36px] rounded-lg hover:bg-emerald-800 flex items-center justify-center cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
        <span aria-live="polite" className="text-xs sm:text-sm font-bold px-1">
          {qtyInCart}
        </span>
        <button
          type="button"
          onClick={(e) => onUpdateQty(e, qtyInCart + 1)}
          aria-label={`Increase ${produceName} quantity`}
          className="min-w-[36px] min-h-[36px] rounded-lg hover:bg-emerald-800 flex items-center justify-center cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onAdd}
      aria-label={`Add ${produceName} to basket`}
      className={`w-full min-h-[40px] md:min-h-[42px] border font-semibold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-1 transition cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
        justAdded
          ? 'border-emerald-700 bg-emerald-700 text-white'
          : 'border-emerald-700 text-emerald-800 dark:text-emerald-200 bg-emerald-50/60 dark:bg-emerald-950/50 hover:bg-emerald-700 hover:text-white'
      }`}
    >
      {justAdded ? (
        <>
          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Added</span>
        </>
      ) : (
        <span>+ Add</span>
      )}
    </button>
  );
};

/**
 * Dual-viewport produce card: dense 2-column Flipkart layout on mobile (< md) and
 * spacious 4-column fair-trade card with payout progress bar on desktop (md+).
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
      <CardImageBox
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

          <div className="flex items-center gap-1.5 min-w-0 tabular-nums pt-0.5">
            <span className="bg-emerald-700 text-white text-[11px] font-semibold px-1.5 py-0.5 rounded inline-flex items-center gap-0.5 shrink-0">
              <span>{produce.rating}</span>
              <span aria-hidden="true">★</span>
            </span>
            <span className="text-[11px] text-gray-600 dark:text-stone-400 shrink-0">
              ({produce.reviewsCount})
            </span>
            <span className="md:hidden text-[10px] font-medium text-emerald-800 dark:text-emerald-400 truncate ml-auto">
              {farmerSharePct}% Farmer
            </span>
            <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/50 text-[11px] font-semibold ml-auto truncate">
              {farmerSharePct}% Farmer
            </span>
          </div>

          {/* Slim 2-Tone Fair-Trade Payout Progress Bar on Desktop */}
          <div className="hidden md:block pt-1" aria-hidden="true">
            <div className="w-full h-1.5 rounded-full bg-amber-100 dark:bg-amber-950/50 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-700 transition-all"
                style={{ width: `${farmerSharePct}%` }}
              />
            </div>
          </div>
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

          <CardActionControl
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
