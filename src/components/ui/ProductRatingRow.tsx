/**
 * Product Rating and Farmer Share Badge row.
 * @module components/ui/ProductRatingRow
 */
import React from 'react';

export interface ProductRatingRowProps {
  rating: number;
  reviewsCount: number;
  farmerSharePct: number;
}

/**
 * Compact rating pill and farmer payout share badge row.
 */
export const ProductRatingRow: React.FC<ProductRatingRowProps> = ({
  rating,
  reviewsCount,
  farmerSharePct,
}) => (
  <div className="flex items-center gap-1.5 min-w-0 tabular-nums pt-0.5">
    <span className="bg-emerald-700 text-white text-[11px] font-semibold px-1.5 py-0.5 rounded inline-flex items-center gap-0.5 shrink-0">
      <span>{rating}</span>
      <span aria-hidden="true">★</span>
    </span>
    <span className="text-[11px] text-gray-600 dark:text-stone-400 shrink-0">
      ({reviewsCount})
    </span>
    <span className="md:hidden text-[10px] font-medium text-emerald-800 dark:text-emerald-400 truncate ml-auto">
      {farmerSharePct}% Farmer
    </span>
    <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/50 text-[11px] font-semibold ml-auto truncate">
      {farmerSharePct}% Farmer
    </span>
  </div>
);

export default ProductRatingRow;
