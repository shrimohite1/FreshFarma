/**
 * Image container for produce card with lazy loading and harvest timestamp badge.
 * @module components/ui/ProductImageFrame
 */
import React from 'react';
import type { ProduceItem } from '../../types';

export interface ProductImageFrameProps {
  produce: ProduceItem;
  compactTime: string;
  imgError: boolean;
  onImageError: () => void;
  onInspect: () => void;
}

export const ProductImageFrame: React.FC<ProductImageFrameProps> = ({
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
        alt={`${produce.name} fresh harvested from ${produce.farmName}`}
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
