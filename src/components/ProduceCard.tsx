import React, { useState } from 'react';
import { 
  Plus, 
  Minus, 
  Leaf, 
  ShieldCheck, 
  Clock, 
  Star, 
  QrCode, 
  Sparkles, 
  Info,
  Check
} from 'lucide-react';
import { ProduceItem } from '../types';
import { useApp } from '../context/AppContext';

interface ProduceCardProps {
  produce: ProduceItem;
}

export const ProduceCard: React.FC<ProduceCardProps> = ({ produce }) => {
  const { addToCart, cart, updateCartQuantity, setSelectedProduceDetail, language, t } = useApp();
  const [justAdded, setJustAdded] = useState(false);

  const cartItem = cart.find(item => item.produce.id === produce.id);
  const qtyInCart = cartItem?.quantity || 0;

  const displayName = language === 'hi' && produce.hindiName 
    ? produce.hindiName 
    : language === 'mr' && produce.marathiName 
    ? produce.marathiName 
    : produce.name;

  const discountPercent = Math.round(((produce.marketPrice - produce.pricePerUnit) / produce.marketPrice) * 100);

  const handleAdd = () => {
    addToCart(produce, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 800);
  };

  return (
    <div className="group bg-white dark:bg-[#242422] rounded-xl sm:rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] overflow-hidden shadow-2xs hover:shadow-md hover:border-[#5A5A40] dark:hover:border-[#5A5A40] transition-all duration-300 flex flex-col justify-between h-full">
      
      {/* Top Image Section */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAEAE0] dark:bg-[#2D2D2A] cursor-pointer shrink-0" onClick={() => setSelectedProduceDetail(produce)}>
        <img
          src={produce.image}
          alt={produce.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          referrerPolicy="no-referrer"
        />

        {/* Gradient Overlay for badges */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

        {/* Top Badges */}
        <div className="absolute top-1.5 sm:top-2.5 left-1.5 sm:left-2.5 flex flex-wrap gap-1 z-10">
          {produce.pesticideFree && (
            <span className="px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold bg-[#5A5A40]/90 text-white backdrop-blur-md shadow-2xs flex items-center gap-0.5 sm:gap-1">
              <ShieldCheck className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#EAEAE0]" />
              <span className="hidden sm:inline">0%</span> Chem-Free
            </span>
          )}
          {produce.isOrganic && (
            <span className="px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold bg-[#8C4E34]/90 text-white backdrop-blur-md shadow-2xs flex items-center gap-0.5 sm:gap-1">
              <Leaf className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
              Organic
            </span>
          )}
        </div>

        {/* Savings Badge */}
        {discountPercent > 0 && (
          <div className="absolute top-1.5 sm:top-2.5 right-1.5 sm:right-2.5 px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-extrabold bg-[#8C4E34] text-white shadow-2xs">
            -{discountPercent}%
          </div>
        )}

        {/* Bottom image overlay: Harvest Timestamp */}
        <div className="absolute bottom-1.5 sm:bottom-2 left-1.5 sm:left-2.5 right-1.5 sm:right-2.5 flex items-center justify-between text-[9px] sm:text-[11px] text-white font-medium z-10 gap-1">
          <span className="flex items-center gap-0.5 sm:gap-1 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded truncate">
            <Clock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#DCDCD2] shrink-0" />
            <span className="truncate">{produce.harvestDate}</span>
          </span>
        </div>
      </div>

      {/* Produce Content Info */}
      <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between space-y-2 sm:space-y-3">
        
        <div>
          {/* Farm Name & Lot Info */}
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-zinc-500 dark:text-zinc-400 mb-0.5">
            <span className="font-semibold text-[#5A5A40] dark:text-[#C5C5B5] truncate max-w-[120px] sm:max-w-[170px]" title={produce.farmName}>
              🚜 {produce.farmName}
            </span>
            <button
              onClick={() => setSelectedProduceDetail(produce)}
              className="flex items-center gap-0.5 sm:gap-1 text-[9px] sm:text-[10px] font-mono text-[#8C4E34] hover:underline whitespace-nowrap shrink-0"
              title="View Lab Lot"
            >
              <QrCode className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
              <span>#{produce.lotNumber.replace('LOT-', '')}</span>
            </button>
          </div>

          {/* Title & Native translation */}
          <h3 
            onClick={() => setSelectedProduceDetail(produce)}
            className="font-serif font-bold text-sm sm:text-base lg:text-lg text-[#2D2D2A] dark:text-[#F5F5F0] cursor-pointer hover:text-[#8C4E34] dark:hover:text-[#C5C5B5] transition leading-tight line-clamp-1 sm:line-clamp-2"
          >
            {displayName}
          </h3>

          {/* Secondary name if different */}
          {displayName !== produce.name && (
            <p className="text-[10px] sm:text-xs text-[#2D2D2A]/60 dark:text-zinc-400 font-medium truncate">{produce.name}</p>
          )}

          {/* Rating and Reviews */}
          <div className="flex items-center gap-1.5 mt-1 text-[10px] sm:text-xs">
            <div className="flex items-center gap-0.5 text-amber-600 font-bold">
              <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-500 text-amber-500" />
              <span>{produce.rating}</span>
            </div>
            <span className="text-[#2D2D2A]/50 dark:text-zinc-500 text-[10px]">({produce.reviewsCount})</span>
            <span className="text-zinc-300 dark:text-zinc-700 hidden sm:inline">•</span>
            <span className="text-[10px] sm:text-[11px] text-[#5A5A40] dark:text-[#C5C5B5] font-semibold hidden sm:inline">
              {produce.grade}
            </span>
          </div>

          {/* Bulk Discount Pill */}
          {produce.bulkDiscount && (
            <div className="mt-1.5 text-[9px] sm:text-[10px] font-bold text-[#5A5A40] dark:text-[#C5C5B5] bg-[#EAEAE0] dark:bg-[#33332E] border border-[#DCDCD2] dark:border-[#44443E] px-1.5 sm:px-2 py-0.5 rounded-md flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#8C4E34] shrink-0" />
              <span className="truncate">Deal: {produce.bulkDiscount.minQty}+ {produce.unit} (-{produce.bulkDiscount.discountPercent}%)</span>
            </div>
          )}
        </div>

        {/* Stock status progress bar */}
        <div className="space-y-0.5 pt-0.5">
          <div className="flex justify-between text-[9px] sm:text-[11px] font-semibold text-[#2D2D2A]/60 dark:text-zinc-400">
            <span>{t('stock_left')}</span>
            <span className={produce.currentStockKg < 30 ? 'text-[#8C4E34] font-bold' : 'text-[#2D2D2A] dark:text-zinc-300'}>
              {produce.currentStockKg} {produce.unit === 'box' || produce.unit === 'pack' || produce.unit === 'bunch' ? produce.unit : 'kg'}
            </span>
          </div>
          <div className="w-full h-1 bg-[#EAEAE0] dark:bg-[#33332E] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                produce.currentStockKg < 30 ? 'bg-[#8C4E34]' : 'bg-[#5A5A40]'
              }`}
              style={{ width: `${Math.min(100, (produce.currentStockKg / 200) * 100)}%` }}
            />
          </div>
        </div>

        {/* Pricing & Add to Cart */}
        <div className="pt-2 border-t border-[#DCDCD2] dark:border-[#3D3D38] flex items-center justify-between gap-1 min-w-0">
          <div className="min-w-0 flex-1 pr-1">
            <div className="flex items-baseline gap-1 min-w-0">
              <span className="text-sm sm:text-lg font-bold font-serif text-[#2D2D2A] dark:text-white truncate">
                ₹{produce.pricePerUnit}
              </span>
              {produce.marketPrice > produce.pricePerUnit && (
                <span className="text-[9px] sm:text-xs text-[#2D2D2A]/40 dark:text-zinc-500 line-through truncate">
                  ₹{produce.marketPrice}
                </span>
              )}
            </div>
            <span className="text-[9px] sm:text-[10px] text-[#2D2D2A]/60 dark:text-zinc-400 uppercase font-semibold block leading-tight truncate">
              /{produce.unit}
            </span>
          </div>

          {/* Stepper / Add button */}
          {qtyInCart > 0 ? (
            <div className="flex items-center bg-[#EAEAE0] dark:bg-[#33332E] border border-[#DCDCD2] dark:border-[#44443E] rounded-lg sm:rounded-xl p-0.5 text-xs shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  updateCartQuantity(produce.id, qtyInCart - 1);
                }}
                className="w-5 h-5 sm:w-6 sm:h-6 rounded bg-white dark:bg-[#242422] text-[#2D2D2A] dark:text-white flex items-center justify-center font-bold hover:bg-[#DCDCD2] shadow-2xs transition shrink-0"
                aria-label="Decrease quantity"
              >
                <Minus className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
              </button>
              <span className="font-bold text-[11px] sm:text-xs text-[#2D2D2A] dark:text-white px-1.5 min-w-[18px] text-center">
                {qtyInCart}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  updateCartQuantity(produce.id, qtyInCart + 1);
                }}
                className="w-5 h-5 sm:w-6 sm:h-6 rounded bg-[#5A5A40] text-white flex items-center justify-center font-bold hover:bg-[#484833] shadow-2xs transition shrink-0"
                aria-label="Increase quantity"
              >
                <Plus className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleAdd();
              }}
              className={`h-7 sm:h-8 px-2 sm:px-3 rounded-lg sm:rounded-xl font-bold transition-all duration-200 flex items-center justify-center gap-1 shadow-2xs whitespace-nowrap shrink-0 ${
                justAdded
                  ? 'bg-[#8C4E34] text-white scale-95'
                  : 'bg-[#5A5A40] hover:bg-[#484833] active:scale-95 text-white'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  <span className="text-[10px] sm:text-xs uppercase font-extrabold tracking-wide">
                    <span className="sm:hidden">ADDED</span>
                    <span className="hidden sm:inline">Added</span>
                  </span>
                </>
              ) : (
                <>
                  <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  <span className="text-[10px] sm:text-xs uppercase font-extrabold tracking-wide">
                    <span className="sm:hidden">ADD</span>
                    <span className="hidden sm:inline">{t('add_to_cart')}</span>
                  </span>
                </>
              )}
            </button>
          )}

        </div>

      </div>
    </div>
  );
};
