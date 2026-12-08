/**
 * Filter switches (Organic, 0% Chemical) and sort dropdown with count.
 * @module components/ui/FilterSwitchGroup
 */
import React from 'react';
import { Leaf, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import type { SortOption } from '../../constants/catalogMeta';

export interface FilterSwitchGroupProps {
  onlyOrganic: boolean;
  onToggleOrganic: () => void;
  onlyPesticideFree: boolean;
  onTogglePesticideFree: () => void;
  sortBy: SortOption;
  onChangeSort: (sort: SortOption) => void;
  displayCount: number;
}

const FilterToggle: React.FC<{
  checked: boolean;
  label: string;
  icon: React.ReactNode;
  onToggle: () => void;
}> = ({ checked, label, icon, onToggle }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={`Filter ${label} produce`}
    onClick={onToggle}
    className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
      checked
        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-600'
        : 'bg-stone-50 dark:bg-[#111A15] text-gray-700 dark:text-stone-300 border-stone-200 dark:border-emerald-950/70 hover:border-emerald-400'
    }`}
  >
    {icon}
    <span>{label}</span>
    <span
      aria-hidden="true"
      className={`w-7 h-4 rounded-full p-0.5 transition-colors flex items-center ${
        checked ? 'bg-emerald-700 justify-end' : 'bg-stone-300 dark:bg-stone-700 justify-start'
      }`}
    >
      <span className="w-3 h-3 rounded-full bg-white shadow-xs" />
    </span>
  </button>
);

export const FilterSwitchGroup: React.FC<FilterSwitchGroupProps> = ({
  onlyOrganic,
  onToggleOrganic,
  onlyPesticideFree,
  onTogglePesticideFree,
  sortBy,
  onChangeSort,
  displayCount,
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-stone-100 dark:border-emerald-950/50">
    <div className="flex items-center gap-2 shrink-0">
      <FilterToggle
        checked={onlyOrganic}
        label="Organic Only"
        onToggle={onToggleOrganic}
        icon={
          <Leaf
            className={`w-3.5 h-3.5 shrink-0 ${
              onlyOrganic ? 'text-emerald-700 dark:text-emerald-400' : 'text-gray-500'
            }`}
            aria-hidden="true"
          />
        }
      />
      <FilterToggle
        checked={onlyPesticideFree}
        label="0% Chemical"
        onToggle={onTogglePesticideFree}
        icon={
          <ShieldCheck
            className={`w-3.5 h-3.5 shrink-0 ${
              onlyPesticideFree ? 'text-emerald-700 dark:text-emerald-400' : 'text-gray-500'
            }`}
            aria-hidden="true"
          />
        }
      />
    </div>

    <div className="flex items-center gap-2.5 shrink-0 ml-auto">
      <span className="text-[11px] sm:text-xs font-medium text-gray-600 dark:text-stone-400 tabular-nums">
        Showing <strong className="text-gray-900 dark:text-stone-100">{displayCount}</strong>{' '}
        {displayCount === 1 ? 'fresh harvest' : 'fresh harvests'}
      </span>
      <div className="min-h-[38px] flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-50 dark:bg-[#111A15] border border-stone-200 dark:border-emerald-950/70 text-xs shrink-0">
        <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
        <label htmlFor="catalog-sort-select" className="sr-only">
          Sort produce items
        </label>
        <select
          id="catalog-sort-select"
          aria-label="Sort produce items"
          value={sortBy}
          onChange={(e) => onChangeSort(e.target.value as SortOption)}
          className="bg-transparent font-semibold cursor-pointer text-xs text-gray-800 dark:text-stone-100 focus:outline-none"
        >
          <option value="freshest">Freshest Picked</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Highest Rated</option>
        </select>
      </div>
    </div>
  </div>
);
