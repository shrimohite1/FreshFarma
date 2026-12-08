/**
 * Clean stacked two-row category filter bar:
 * - Row 1: Full-width category pill strip (overflow-x-auto, no-scrollbar, zero clipping).
 * - Row 2: Separated toggle switches (Organic Only, 0% Chemical) and sort dropdown with count.
 * @module components/CategoryFilterBar
 */
import React from 'react';
import type { ProduceCategory } from '../types';
import { CATEGORY_TABS, type SortOption } from '../constants/catalogMeta';
import { CategoryPillList } from './ui/CategoryPillList';
import { FilterSwitchGroup } from './ui/FilterSwitchGroup';

export { CATEGORY_TABS };
export type { SortOption };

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
        <CategoryPillList
          selectedCategory={selectedCategory}
          categoryCounts={categoryCounts}
          translateLabel={translateLabel}
          onSelectCategory={onSelectCategory}
        />
        <FilterSwitchGroup
          onlyOrganic={onlyOrganic}
          onToggleOrganic={onToggleOrganic}
          onlyPesticideFree={onlyPesticideFree}
          onTogglePesticideFree={onTogglePesticideFree}
          sortBy={sortBy}
          onChangeSort={onChangeSort}
          displayCount={displayCount}
        />
      </div>
    </nav>
  );
};

export default CategoryFilterBar;
