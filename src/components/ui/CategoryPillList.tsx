/**
 * Full-width horizontal category pill strip.
 * Pure presentation sub-component for catalog category selection.
 * @module components/ui/CategoryPillList
 */
import React from 'react';
import type { ProduceCategory } from '../../types';
import { CATEGORY_TABS } from '../../constants/catalogMeta';

export interface CategoryPillListProps {
  selectedCategory: ProduceCategory;
  categoryCounts: Record<ProduceCategory, number>;
  translateLabel: (key: string) => string;
  onSelectCategory: (id: ProduceCategory) => void;
}

export const CategoryPillList: React.FC<CategoryPillListProps> = ({
  selectedCategory,
  categoryCounts,
  translateLabel,
  onSelectCategory,
}) => (
  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full pb-0.5">
    {CATEGORY_TABS.map((cat) => {
      const isSelected = selectedCategory === cat.id;
      const count = categoryCounts[cat.id] ?? 0;
      const Icon = cat.icon;
      const label = translateLabel(cat.labelKey) || cat.shortLabel;
      return (
        <button
          key={cat.id}
          type="button"
          onClick={() => onSelectCategory(cat.id)}
          aria-pressed={isSelected}
          aria-label={`Filter by ${label} (${count} available)`}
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
          <span
            className={`text-[11px] font-bold shrink-0 ${
              isSelected ? 'text-emerald-100' : 'text-gray-500 dark:text-stone-400'
            }`}
          >
            ({count})
          </span>
        </button>
      );
    })}
  </div>
);
