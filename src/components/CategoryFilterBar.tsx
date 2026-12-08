import React from 'react';
import {
  Sparkles,
  Carrot,
  Apple,
  Leaf,
  PackageOpen,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import type { ProduceCategory } from '../types';

export type SortOption = 'freshest' | 'price_asc' | 'price_desc' | 'rating';

export const CATEGORY_TABS: ReadonlyArray<{
  id: ProduceCategory;
  shortLabel: string;
  labelKey: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'all', shortLabel: 'All Produce', labelKey: 'all', icon: Sparkles },
  { id: 'vegetables', shortLabel: 'Fresh Vegetables', labelKey: 'vegetables', icon: Carrot },
  { id: 'fruits', shortLabel: 'Crisp Fruits', labelKey: 'fruits', icon: Apple },
  { id: 'leafy', shortLabel: 'Leafy Greens', labelKey: 'leafy', icon: Leaf },
  { id: 'roots', shortLabel: 'Roots & Tubers', labelKey: 'roots', icon: Carrot },
  { id: 'bundles', shortLabel: 'Farm Bundles', labelKey: 'bundles', icon: PackageOpen },
];

export interface CategoryFilterBarProps {
  selectedCategory: ProduceCategory;
  onSelectCategory: (category: ProduceCategory) => void;
  onlyOrganic: boolean;
  onToggleOrganic: () => void;
  onlyPesticideFree: boolean;
  onTogglePesticideFree: () => void;
  sortBy: SortOption;
  onChangeSort: (sort: SortOption) => void;
  categoryCounts: Record<ProduceCategory, number>;
  translateLabel: (key: string) => string;
  totalVisibleCount?: number;
}

interface FilterSwitchProps {
  checked: boolean;
  label: string;
  ariaLabel: string;
  icon: React.ReactNode;
  onToggle: () => void;
}

const FilterSwitch: React.FC<FilterSwitchProps> = ({
  checked,
  label,
  ariaLabel,
  icon,
  onToggle,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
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

interface CategoryPillProps {
  id: ProduceCategory;
  label: string;
  count?: number;
  isSelected: boolean;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: (id: ProduceCategory) => void;
}

const CategoryPill: React.FC<CategoryPillProps> = ({
  id,
  label,
  count,
  isSelected,
  icon: Icon,
  onSelect,
}) => {
  const ariaLabel =
    count !== undefined ? `Filter by ${label} (${count} available)` : `Filter by ${label}`;

  return (
    <button
      key={id}
      type="button"
      onClick={() => onSelect(id)}
      aria-pressed={isSelected}
      aria-label={ariaLabel}
      className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
        isSelected
          ? 'bg-emerald-700 text-white shadow-xs font-semibold'
          : 'bg-stone-100/90 dark:bg-[#111A15] text-gray-700 dark:text-stone-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-800 dark:hover:text-emerald-200'
      }`}
    >
      <Icon
        className={`w-4 h-4 shrink-0 ${
          isSelected ? 'text-white' : 'text-emerald-700 dark:text-emerald-400'
        }`}
        aria-hidden="true"
      />
      <span>{label}</span>
      {count !== undefined && (
        <span
          className={`text-[11px] font-bold shrink-0 ${
            isSelected ? 'text-emerald-100' : 'text-gray-500 dark:text-stone-400'
          }`}
        >
          ({count})
        </span>
      )}
    </button>
  );
};

interface SortSelectorProps {
  sortBy: SortOption;
  onChangeSort: (sort: SortOption) => void;
}

const SortSelector: React.FC<SortSelectorProps> = ({ sortBy, onChangeSort }) => (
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
);

/**
 * Clean stacked two-row category filter bar:
 * - Row 1: Full-width category pill strip (overflow-x-auto, no-scrollbar, zero clipping).
 * - Row 2: Separated toggle switches (Organic Only, 0% Chemical) and sort dropdown with count.
 */
export const CategoryFilterBar: React.FC<CategoryFilterBarProps> = ({
  selectedCategory,
  onSelectCategory,
  onlyOrganic,
  onToggleOrganic,
  onlyPesticideFree,
  onTogglePesticideFree,
  sortBy,
  onChangeSort,
  categoryCounts,
  translateLabel,
  totalVisibleCount,
}) => {
  const displayCount =
    totalVisibleCount ?? categoryCounts[selectedCategory] ?? categoryCounts.all ?? 0;

  return (
    <nav aria-label="Produce categories and filters" className="px-2.5 sm:px-0">
      <div className="flex flex-col gap-3 bg-white dark:bg-[#17221C] p-3.5 rounded-2xl border border-stone-200/90 dark:border-emerald-950/70 shadow-xs">
        {/* Row 1 — Full-Width Category Pill Strip */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full pb-0.5">
          {CATEGORY_TABS.map((cat) => (
            <CategoryPill
              key={cat.id}
              id={cat.id}
              label={translateLabel(cat.labelKey) || cat.shortLabel}
              count={categoryCounts[cat.id] ?? 0}
              isSelected={selectedCategory === cat.id}
              icon={cat.icon}
              onSelect={onSelectCategory}
            />
          ))}
        </div>

        {/* Row 2 — Separated Filter Switches & Sort Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-stone-100 dark:border-emerald-950/50">
          <div className="flex items-center gap-2 shrink-0">
            <FilterSwitch
              checked={onlyOrganic}
              label="Organic Only"
              ariaLabel="Filter Organic Only produce"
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

            <FilterSwitch
              checked={onlyPesticideFree}
              label="0% Chemical"
              ariaLabel="Filter 0% Chemical produce"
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
            <SortSelector sortBy={sortBy} onChangeSort={onChangeSort} />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default CategoryFilterBar;
