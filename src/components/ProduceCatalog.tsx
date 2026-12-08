import React, { useState, useMemo, useCallback } from 'react';
import type { ProduceCategory, ProduceItem } from '../types';
import { ProduceCard } from './ProduceCard';
import { MorningHarvestHero } from './MorningHarvestHero';
import { CategoryFilterBar, type SortOption } from './CategoryFilterBar';
import { useApp } from '../context/AppContext';
import { useDebounce } from '../utils/useDebounce';
import { PackageOpen, X } from 'lucide-react';

interface ProduceCatalogProps {
  searchQuery: string;
  setSearchQuery?: (query: string) => void;
  onOpenOrders?: () => void;
}

function matchesFilters(
  item: ProduceItem,
  category: ProduceCategory,
  onlyOrganic: boolean,
  onlyPesticideFree: boolean,
  query: string
): boolean {
  if (category !== 'all' && item.category !== category) return false;
  if (onlyOrganic && !item.isOrganic) return false;
  if (onlyPesticideFree && !item.pesticideFree) return false;
  if (!query) return true;
  return (
    item.name.toLowerCase().includes(query) ||
    Boolean(item.hindiName?.toLowerCase().includes(query)) ||
    Boolean(item.marathiName?.toLowerCase().includes(query)) ||
    item.farmName.toLowerCase().includes(query) ||
    item.lotNumber.toLowerCase().includes(query)
  );
}

function compareProduce(a: ProduceItem, b: ProduceItem, sortBy: SortOption): number {
  if (sortBy === 'price_asc') return a.pricePerUnit - b.pricePerUnit;
  if (sortBy === 'price_desc') return b.pricePerUnit - a.pricePerUnit;
  if (sortBy === 'rating') return b.rating - a.rating;
  return a.originDistanceKm - b.originDistanceKm;
}

function computeCategoryCounts(items: readonly ProduceItem[]): Record<ProduceCategory, number> {
  const counts: Record<ProduceCategory, number> = {
    all: items.length,
    vegetables: 0,
    fruits: 0,
    leafy: 0,
    roots: 0,
    staples: 0,
    bundles: 0,
  };
  for (const item of items) {
    counts[item.category] = (counts[item.category] ?? 0) + 1;
  }
  return counts;
}

/**
 * Society produce catalog uniting the Morning Harvest hero, CategoryFilterBar,
 * 2-column mobile Flipkart grid, and 4-column desktop grid.
 */
export const ProduceCatalog: React.FC<ProduceCatalogProps> = ({
  searchQuery,
  setSearchQuery,
  onOpenOrders,
}) => {
  const { produceList, cart, addToCart, t, openComplaintModal, customerOrders } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<ProduceCategory>('all');
  const [onlyOrganic, setOnlyOrganic] = useState<boolean>(false);
  const [onlyPesticideFree, setOnlyPesticideFree] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>('freshest');

  const debouncedQuery = useDebounce(searchQuery, 200);

  const cartQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of cart) {
      map.set(item.produce.id, item.quantity);
    }
    return map;
  }, [cart]);

  const categoryCounts = useMemo(() => computeCategoryCounts(produceList), [produceList]);

  const handleAddItems = useCallback(
    (items: Array<{ produce: ProduceItem; quantity: number }>) => {
      for (const entry of items) {
        addToCart(entry.produce, entry.quantity);
      }
    },
    [addToCart]
  );

  const filteredProduce = useMemo(() => {
    const normalizedQuery = debouncedQuery.trim().toLowerCase();
    return produceList
      .filter((item) =>
        matchesFilters(item, selectedCategory, onlyOrganic, onlyPesticideFree, normalizedQuery)
      )
      .sort((a, b) => compareProduce(a, b, sortBy));
  }, [produceList, selectedCategory, onlyOrganic, onlyPesticideFree, debouncedQuery, sortBy]);

  const resetFilters = useCallback(() => {
    setSelectedCategory('all');
    setOnlyOrganic(false);
    setOnlyPesticideFree(false);
    setSearchQuery?.('');
  }, [setSearchQuery]);

  const hasActiveFilter =
    selectedCategory !== 'all' || onlyOrganic || onlyPesticideFree || Boolean(searchQuery.trim());

  return (
    <section aria-label="Morning harvest produce catalog" className="space-y-4 sm:space-y-5">
      <MorningHarvestHero
        produceList={produceList}
        customerOrdersCount={customerOrders.length}
        onAddItemsToCart={handleAddItems}
        onReportIssue={() => openComplaintModal()}
        onOpenOrders={onOpenOrders}
      />

      <CategoryFilterBar
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        onlyOrganic={onlyOrganic}
        onToggleOrganic={() => setOnlyOrganic((prev) => !prev)}
        onlyPesticideFree={onlyPesticideFree}
        onTogglePesticideFree={() => setOnlyPesticideFree((prev) => !prev)}
        sortBy={sortBy}
        onChangeSort={setSortBy}
        categoryCounts={categoryCounts}
        translateLabel={t}
        totalVisibleCount={filteredProduce.length}
      />

      {hasActiveFilter && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-2 px-3 sm:px-0 text-xs text-gray-600 dark:text-stone-400"
        >
          <span className="font-medium tabular-nums">
            Showing <strong className="text-gray-900 dark:text-stone-100">{filteredProduce.length}</strong>{' '}
            {filteredProduce.length === 1 ? 'fresh harvest' : 'fresh harvests'}
            {searchQuery.trim() ? ` matching "${searchQuery.trim()}"` : ''}
          </span>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset filters</span>
          </button>
        </div>
      )}

      {filteredProduce.length === 0 ? (
        <div className="px-2.5 sm:px-0">
          <div className="ff-raised rounded-2xl p-8 sm:p-14 text-center space-y-3.5">
            <PackageOpen className="w-12 h-12 text-stone-400 mx-auto" aria-hidden="true" />
            <h2 className="font-display text-lg sm:text-xl font-bold text-gray-900 dark:text-stone-100">
              No fresh produce found matching your filters.
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-stone-400 max-w-sm mx-auto">
              Try resetting your search or selecting another produce category to see today&apos;s morning harvests.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[42px] px-5 py-2 rounded-xl ff-btn-green font-semibold text-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              Reset Filters &amp; Search
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 px-2.5 sm:grid-cols-3 sm:gap-4 sm:px-6 lg:grid-cols-4 gap-5">
          {filteredProduce.map((produce) => (
            <ProduceCard
              key={produce.id}
              produce={produce}
              qtyInCart={cartQtyMap.get(produce.id) ?? 0}
            />
          ))}
        </div>
      )}
    </section>
  );
};
