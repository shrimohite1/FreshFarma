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
  Check
} from 'lucide-react';

interface ProduceCatalogProps {
  searchQuery: string;
}

export const ProduceCatalog: React.FC<ProduceCatalogProps> = ({ searchQuery }) => {
  const { produceList, t, language } = useApp();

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
    <section className="space-y-6">
      
      {/* Category Pills and Control Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        {/* Category horizontal scroll bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all flex items-center gap-2 border ${
                  isSelected
                    ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-2xs'
                    : 'bg-white dark:bg-[#242422] text-[#2D2D2A] dark:text-[#F5F5F0] border-[#DCDCD2] dark:border-[#3D3D38] hover:border-[#5A5A40]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-[#5A5A40] dark:text-[#C5C5B5]'}`} />
                <span>{t(cat.labelKey)}</span>
              </button>
            );
          })}
        </div>

        {/* Filters & Sorting Bar */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          {/* Organic toggle */}
          <button
            onClick={() => setOnlyOrganic(!onlyOrganic)}
            className={`px-3 py-2 rounded-full text-xs font-semibold border transition flex items-center gap-1.5 ${
              onlyOrganic
                ? 'bg-[#8C4E34] text-white border-[#8C4E34] font-bold'
                : 'bg-white dark:bg-[#242422] text-[#2D2D2A]/70 dark:text-zinc-400 border-[#DCDCD2] dark:border-[#3D3D38]'
            }`}
          >
            <Leaf className="w-3.5 h-3.5" />
            <span>Organic Only</span>
            {onlyOrganic && <Check className="w-3 h-3 text-white" />}
          </button>

          {/* Pesticide-Free toggle */}
          <button
            onClick={() => setOnlyPesticideFree(!onlyPesticideFree)}
            className={`px-3 py-2 rounded-full text-xs font-semibold border transition flex items-center gap-1.5 ${
              onlyPesticideFree
                ? 'bg-[#5A5A40] text-white border-[#5A5A40] font-bold'
                : 'bg-white dark:bg-[#242422] text-[#2D2D2A]/70 dark:text-zinc-400 border-[#DCDCD2] dark:border-[#3D3D38]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>0% Chemical</span>
            {onlyPesticideFree && <Check className="w-3 h-3 text-white" />}
          </button>

          {/* Sorting Dropdown */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-[#242422] px-3 py-1.5 rounded-full border border-[#DCDCD2] dark:border-[#3D3D38] text-xs text-[#2D2D2A] dark:text-zinc-300">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#5A5A40] dark:text-[#C5C5B5]" />
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="bg-transparent font-semibold focus:outline-none cursor-pointer text-xs"
            >
              <option value="freshest">Freshest Farm Picked</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

      </div>

      {/* Grid of Produce Items */}
      {filteredProduce.length === 0 ? (
        <div className="bg-white dark:bg-[#242422] rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] p-12 text-center space-y-3">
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
            }}
            className="px-4 py-2 rounded-xl bg-[#5A5A40] text-white font-bold text-xs hover:bg-[#484833] transition"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProduce.map((produce) => (
            <ProduceCard key={produce.id} produce={produce} />
          ))}
        </div>
      )}

    </section>
  );
};
