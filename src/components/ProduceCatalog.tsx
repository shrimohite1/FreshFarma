import React, { useState, useMemo } from 'react';
import { 
  ProduceCategory, 
  ProduceItem 
} from '../types';
import { ProduceCard } from './ProduceCard';
import { useApp } from '../context/AppContext';
import { 
  Sparkles, 
  ShieldCheck, 
  SlidersHorizontal, 
  Leaf, 
  Apple, 
  Carrot, 
  PackageOpen, 
  Flame,
  Check,
  Search,
  X
} from 'lucide-react';

interface ProduceCatalogProps {
  searchQuery: string;
  setSearchQuery?: (query: string) => void;
}

export const ProduceCatalog: React.FC<ProduceCatalogProps> = ({ searchQuery, setSearchQuery }) => {
  const { produceList, t, language, openComplaintModal } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<ProduceCategory>('all');
  const [onlyOrganic, setOnlyOrganic] = useState<boolean>(false);
  const [onlyPesticideFree, setOnlyPesticideFree] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'freshest' | 'price_asc' | 'price_desc' | 'rating'>('freshest');

  const categories: { id: ProduceCategory; labelKey: string; icon: any }[] = [
    { id: 'all', labelKey: 'all', icon: Sparkles },
    { id: 'vegetables', labelKey: 'vegetables', icon: Carrot },
    { id: 'fruits', labelKey: 'fruits', icon: Apple },
    { id: 'leafy', labelKey: 'leafy', icon: Leaf },
    { id: 'roots', labelKey: 'roots', icon: Carrot },
    { id: 'bundles', labelKey: 'bundles', icon: PackageOpen },
  ];

  const filteredProduce = useMemo(() => {
    return produceList.filter((item) => {
      // Category filter
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }
      // Organic filter
      if (onlyOrganic && !item.isOrganic) {
        return false;
      }
      // Pesticide free filter
      if (onlyPesticideFree && !item.pesticideFree) {
        return false;
      }
      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = item.name.toLowerCase().includes(q);
        const matchHindi = item.hindiName?.toLowerCase().includes(q);
        const matchMarathi = item.marathiName?.toLowerCase().includes(q);
        const matchFarm = item.farmName.toLowerCase().includes(q);
        const matchLot = item.lotNumber.toLowerCase().includes(q);
        if (!matchName && !matchHindi && !matchMarathi && !matchFarm && !matchLot) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price_asc') return a.pricePerUnit - b.pricePerUnit;
      if (sortBy === 'price_desc') return b.pricePerUnit - a.pricePerUnit;
      if (sortBy === 'rating') return b.rating - a.rating;
      // Default: 'freshest' by closest distance / harvest freshness
      return a.originDistanceKm - b.originDistanceKm;
    });
  }, [produceList, selectedCategory, onlyOrganic, onlyPesticideFree, searchQuery, sortBy]);

  return (
    <section className="space-y-4 sm:space-y-6">
      
      {/* Prominent Produce Search Bar */}
      <div className="bg-white dark:bg-[#242422] p-2.5 sm:p-3 rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] shadow-2xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 shrink-0" />
            <input
              id="catalog-produce-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery?.(e.target.value)}
              placeholder="Search vegetables, fruits, leafy herbs (e.g. Tomato, Palak, Bhindi, Mango)..."
              className="w-full pl-10 pr-9 py-2 sm:py-2.5 text-xs sm:text-sm rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-transparent focus:border-[#5A5A40] text-[#2D2D2A] dark:text-[#F5F5F0] placeholder-zinc-400 focus:outline-none transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery?.('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-1 rounded-full"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {searchQuery && (
            <div className="flex items-center justify-between sm:justify-end gap-2 px-2 sm:px-0 text-xs text-[#5A5A40] dark:text-[#C5C5B5] shrink-0">
              <span className="font-semibold">
                {filteredProduce.length} {filteredProduce.length === 1 ? 'item' : 'items'} found
              </span>
              <button
                type="button"
                onClick={() => setSearchQuery?.('')}
                className="text-xs font-bold text-[#8C4E34] hover:underline"
              >
                Clear
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Category Pills and Control Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 max-w-full overflow-hidden">
        
        {/* Category horizontal scroll bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none w-full max-w-full">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-1.5 sm:gap-2 border shrink-0 ${
                  isSelected
                    ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-2xs'
                    : 'bg-white dark:bg-[#242422] text-[#2D2D2A] dark:text-[#F5F5F0] border-[#DCDCD2] dark:border-[#3D3D38] hover:border-[#5A5A40]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isSelected ? 'text-white' : 'text-[#5A5A40] dark:text-[#C5C5B5]'}`} />
                <span>{t(cat.labelKey)}</span>
              </button>
            );
          })}
        </div>

        {/* Filters & Sorting Bar */}
        <div className="flex items-center gap-2 flex-wrap max-w-full">
          {/* Organic toggle */}
          <button
            onClick={() => setOnlyOrganic(!onlyOrganic)}
            className={`px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold border transition flex items-center gap-1.5 ${
              onlyOrganic
                ? 'bg-[#8C4E34] text-white border-[#8C4E34] font-bold'
                : 'bg-white dark:bg-[#242422] text-[#2D2D2A]/70 dark:text-zinc-400 border-[#DCDCD2] dark:border-[#3D3D38]'
            }`}
          >
            <Leaf className="w-3.5 h-3.5" />
            <span className="whitespace-nowrap">Organic</span>
            {onlyOrganic && <Check className="w-3 h-3 text-white" />}
          </button>

          {/* Pesticide-Free toggle */}
          <button
            onClick={() => setOnlyPesticideFree(!onlyPesticideFree)}
            className={`px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-semibold border transition flex items-center gap-1.5 ${
              onlyPesticideFree
                ? 'bg-[#5A5A40] text-white border-[#5A5A40] font-bold'
                : 'bg-white dark:bg-[#242422] text-[#2D2D2A]/70 dark:text-zinc-400 border-[#DCDCD2] dark:border-[#3D3D38]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="whitespace-nowrap">0% Chemical</span>
            {onlyPesticideFree && <Check className="w-3 h-3 text-white" />}
          </button>

          {/* Sorting Dropdown */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-[#242422] px-2.5 sm:px-3 py-1.5 rounded-full border border-[#DCDCD2] dark:border-[#3D3D38] text-xs text-[#2D2D2A] dark:text-zinc-300">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#5A5A40] dark:text-[#C5C5B5] shrink-0" />
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="bg-transparent font-semibold focus:outline-none cursor-pointer text-xs"
            >
              <option value="freshest">Freshest Picked</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

      </div>

      {/* 100% Quality & Rotten-Free Replacement Guarantee Notice */}
      <div className="bg-[#5A5A40]/10 dark:bg-[#5A5A40]/20 border border-[#5A5A40]/25 dark:border-[#5A5A40]/40 rounded-xl p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#5A5A40] text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-xs text-[#2D2D2A] dark:text-zinc-100 flex items-center gap-1.5 flex-wrap">
              <span>100% Farm Fresh Guarantee</span>
              <span className="text-[10px] bg-[#8C4E34]/15 text-[#8C4E34] dark:text-[#E8A58D] px-2 py-0.5 rounded-full font-bold">
                Direct Harvest
              </span>
            </div>
            <p className="text-[11px] text-[#2D2D2A]/70 dark:text-zinc-300 truncate sm:whitespace-normal">
              Received any rotten or spoiled item? Instant free replacement dispatched in tomorrow's morning drop.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => openComplaintModal()}
          className="self-start sm:self-center px-3 py-1.5 rounded-lg bg-white dark:bg-[#2D2D2A] hover:bg-[#8C4E34] hover:text-white text-[#8C4E34] dark:text-[#E8A58D] text-xs font-bold border border-[#8C4E34]/30 shadow-2xs transition shrink-0 active:scale-95 flex items-center gap-1.5"
        >
          <span>Report Rotten Item</span>
        </button>
      </div>

      {/* Grid of Produce Items: 2 items per row on mobile (Flipkart / Amazon style), 3 on tablet, 4 on desktop */}
      {filteredProduce.length === 0 ? (
        <div className="bg-white dark:bg-[#242422] rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] p-8 sm:p-12 text-center space-y-3">
          <PackageOpen className="w-12 h-12 text-zinc-300 dark:text-zinc-600 mx-auto" />
          <h3 className="font-serif text-lg font-bold text-[#2D2D2A] dark:text-zinc-200">
            No fresh produce found matching your filters.
          </h3>
          <p className="text-xs text-[#2D2D2A]/60 dark:text-zinc-400 max-w-sm mx-auto">
            Try resetting your search or selecting another produce category to see today's morning harvests.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setOnlyOrganic(false);
              setOnlyPesticideFree(false);
              setSearchQuery?.('');
            }}
            className="px-4 py-2 rounded-xl bg-[#5A5A40] text-white font-bold text-xs hover:bg-[#484833] transition"
          >
            Reset Filters & Search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
          {filteredProduce.map((produce) => (
            <ProduceCard key={produce.id} produce={produce} />
          ))}
        </div>
      )}

    </section>
  );
};
