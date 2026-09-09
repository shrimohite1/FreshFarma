import React, { useEffect, useRef } from 'react';
import { 
  X, 
  ArrowLeft,
  Trash2, 
  Plus, 
  Minus, 
  Sparkles, 
  Clock, 
  ShieldCheck, 
  ArrowRight, 
  ShoppingBag, 
  Lock,
  Check,
  AlertCircle
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useBodyScrollLock } from '../lib/useBodyScrollLock';

interface CartDrawerProps {
  onProceedToCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onProceedToCheckout }) => {
  const {
    cart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    currentSociety,
    selectedSlot,
    setSelectedSlot,
    cartSubtotal,
    societyDiscountAmount,
    deliveryFee,
    cartTotal,
    storeSettings,
    t,
  } = useApp();

  // Robustly lock background document scrolling while drawer is active
  useBodyScrollLock(isCartDrawerOpen);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Handle ESC key to dismiss drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartDrawerOpen) {
        setIsCartDrawerOpen(false);
      }
    };
    if (isCartDrawerOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isCartDrawerOpen, setIsCartDrawerOpen]);

  if (!isCartDrawerOpen) return null;

  const handleCheckoutClick = () => {
    setIsCartDrawerOpen(false);
    onProceedToCheckout();
  };

  // Traps wheel scroll within cart item container so it NEVER bleeds/chains to background page
  const handleScrollContainerWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    const isAtTop = scrollTop <= 0;
    const isAtBottom = scrollTop + clientHeight >= scrollHeight - 1;

    if ((isAtTop && e.deltaY < 0) || (isAtBottom && e.deltaY > 0)) {
      e.preventDefault();
    }
  };

  const freeDeliveryThreshold = storeSettings?.freeDeliveryThreshold ?? 199;
  const amountNeededForFreeDelivery = Math.max(0, freeDeliveryThreshold - cartSubtotal);
  const freeDeliveryProgress = Math.min(100, Math.round((cartSubtotal / freeDeliveryThreshold) * 100));
  const totalItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div 
      id="cart-drawer-overlay"
      onClick={() => setIsCartDrawerOpen(false)}
      onTouchMove={(e) => {
        if (e.target === e.currentTarget) e.preventDefault();
      }}
      onWheel={(e) => {
        if (e.target === e.currentTarget) e.preventDefault();
      }}
      className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200 overscroll-contain touch-none"
    >
      <div 
        id="cart-drawer-content"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md h-full max-h-[100dvh] bg-white dark:bg-[#242422] shadow-2xl border-l border-[#DCDCD2] dark:border-[#3D3D38] flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-200 overscroll-contain"
      >
        
        {/* Top Header - Fixed & non-scrollable */}
        <div 
          onWheel={(e) => e.preventDefault()}
          className="p-3.5 sm:p-4 border-b border-[#DCDCD2] dark:border-[#3D3D38] flex items-center justify-between bg-[#FBFBFA] dark:bg-[#20201E] shrink-0 touch-none select-none"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              id="cart-back-btn"
              type="button"
              onClick={() => setIsCartDrawerOpen(false)}
              className="w-8 h-8 rounded-full bg-[#EAEAE0] dark:bg-[#2D2D2A] text-[#2D2D2A] dark:text-zinc-200 flex items-center justify-center hover:bg-[#DCDCD2] transition shrink-0 active:scale-95"
              title="Close Cart"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="w-8 h-8 rounded-lg bg-[#5A5A40] text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-serif font-bold text-base text-[#2D2D2A] dark:text-white leading-tight truncate">
                  {t('cart')}
                </h3>
                {totalItemCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-[#5A5A40] text-white text-[10px] font-bold">
                    {totalItemCount}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#2D2D2A]/60 dark:text-zinc-400 truncate">
                Delivering to {currentSociety?.name || 'Housing Society'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {cart.length > 0 && (
              <button
                id="cart-clear-btn"
                type="button"
                onClick={clearCart}
                className="text-xs text-[#8C4E34] hover:underline transition font-semibold px-2 py-1 rounded-lg hover:bg-[#8C4E34]/10"
              >
                Clear
              </button>
            )}
            <button
              id="cart-close-btn"
              type="button"
              onClick={() => setIsCartDrawerOpen(false)}
              className="w-8 h-8 rounded-full bg-[#EAEAE0] dark:bg-[#2D2D2A] text-[#2D2D2A] dark:text-zinc-300 flex items-center justify-center hover:bg-[#DCDCD2] transition active:scale-95"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Cart Body with Trapped Scroll & Overscroll Containment */}
        <div 
          ref={scrollContainerRef}
          onWheel={handleScrollContainerWheel}
          className="flex-1 min-h-0 overflow-y-auto p-3.5 sm:p-4 space-y-4 overscroll-contain touch-pan-y"
        >
          
          {/* Free Delivery Bar */}
          {cart.length > 0 && (
            <div className="p-3 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] space-y-1.5 select-none">
              <div className="flex items-center justify-between text-xs">
                {amountNeededForFreeDelivery === 0 ? (
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> FREE Society Delivery Unlocked!
                  </span>
                ) : (
                  <span className="text-[#2D2D2A]/80 dark:text-zinc-300 font-medium">
                    Add <strong className="text-[#8C4E34]">₹{amountNeededForFreeDelivery}</strong> more for FREE delivery
                  </span>
                )}
                <span className="text-[11px] text-zinc-400 font-mono">
                  ₹{cartSubtotal}/₹{freeDeliveryThreshold}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#EAEAE0] dark:bg-[#2D2D2A] overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 rounded-full ${
                    freeDeliveryProgress >= 100 ? 'bg-emerald-500' : 'bg-[#5A5A40]'
                  }`}
                  style={{ width: `${freeDeliveryProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Society Tier Discount Banner */}
          {cart.length > 0 && (currentSociety?.currentDiscountPercent ?? 0) > 0 && (
            <div className="p-2.5 rounded-xl bg-[#8C4E34]/10 border border-[#8C4E34]/20 flex items-center justify-between text-xs text-[#8C4E34] select-none">
              <div className="flex items-center gap-1.5 font-semibold">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{currentSociety.name} Resident Group Rate</span>
              </div>
              <span className="font-bold bg-[#8C4E34] text-white px-2 py-0.5 rounded-full text-[10px]">
                {currentSociety.currentDiscountPercent}% OFF
              </span>
            </div>
          )}

          {/* Cart Items List */}
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-3 select-none">
              <div className="w-16 h-16 rounded-2xl bg-[#EAEAE0] dark:bg-[#2D2D2A] text-[#707068] dark:text-zinc-400 flex items-center justify-center mx-auto">
                <ShoppingBag className="w-8 h-8 stroke-[1.5]" />
              </div>
              <h4 className="font-serif text-base font-bold text-[#2D2D2A] dark:text-white">
                {t('empty_cart')}
              </h4>
              <p className="text-xs text-[#2D2D2A]/60 dark:text-zinc-400 max-w-xs mx-auto">
                Discover morning-picked vegetables, seasonal fruits, and pesticide-free herbs fresh from local farms.
              </p>
              <button
                id="cart-empty-start-shopping"
                type="button"
                onClick={() => setIsCartDrawerOpen(false)}
                className="px-5 py-2.5 bg-[#5A5A40] text-white font-bold text-xs rounded-xl hover:bg-[#484833] transition shadow-xs"
              >
                {t('start_shopping')}
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {cart.map((item, cIdx) => {
                const lineTotal = item.produce.pricePerUnit * item.quantity;
                const maxStock = item.produce.currentStockKg || 999;
                const isAtMax = item.quantity >= maxStock;

                return (
                  <div 
                    key={`cart-item-${item.produce.id || cIdx}-${cIdx}`} 
                    className="p-3 rounded-2xl bg-[#FBFBFA] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] flex items-center gap-3 transition hover:border-[#5A5A40]/40"
                  >
                    {/* Thumbnail */}
                    <img
                      src={item.produce.image}
                      alt={item.produce.name}
                      className="w-14 h-14 rounded-xl object-cover bg-[#EAEAE0] dark:bg-[#2D2D2A] shrink-0 border border-[#DCDCD2] dark:border-[#3D3D38]"
                      referrerPolicy="no-referrer"
                    />

                    {/* Produce Metadata */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1">
                        <h4 className="font-serif font-bold text-xs sm:text-sm text-[#2D2D2A] dark:text-white truncate">
                          {item.produce.name}
                        </h4>
                      </div>
                      
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] text-[#8C4E34] font-mono">
                          Lot #{item.produce.lotNumber}
                        </span>
                        <span className="text-[10px] text-zinc-400 font-medium">
                          ₹{item.produce.pricePerUnit}/{item.produce.unit}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-serif font-bold text-xs sm:text-sm text-[#5A5A40] dark:text-[#C5C5B5]">
                          ₹{lineTotal}
                        </span>
                        {isAtMax && (
                          <span className="text-[9px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded">
                            Max {maxStock} {item.produce.unit}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Stepper & Trash Button */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="flex items-center bg-[#EAEAE0] dark:bg-[#2D2D2A] border border-[#DCDCD2] dark:border-[#3D3D38] rounded-xl p-0.5">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.produce.id, item.quantity - 1)}
                          className="w-6 h-6 rounded-lg bg-white dark:bg-[#242422] text-[#2D2D2A] dark:text-zinc-200 flex items-center justify-center font-bold hover:bg-[#DCDCD2] transition active:scale-95 shrink-0"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold px-2 min-w-[22px] text-center text-[#2D2D2A] dark:text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={isAtMax}
                          onClick={() => {
                            if (!isAtMax) {
                              updateCartQuantity(item.produce.id, item.quantity + 1);
                            }
                          }}
                          className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold transition active:scale-95 shrink-0 ${
                            isAtMax
                              ? 'bg-zinc-300 dark:bg-zinc-700 text-zinc-400 cursor-not-allowed'
                              : 'bg-[#5A5A40] text-white hover:bg-[#484833]'
                          }`}
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.produce.id)}
                        className="p-1.5 text-zinc-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition shrink-0"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          )}

          {/* Delivery Slot Selection in Cart */}
          {cart.length > 0 && (
            <div className="pt-2 space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#8C4E34] block">
                Select Society Delivery Slot
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(currentSociety?.deliverySlots || []).map((slot, sIdx) => {
                  const isSelected = selectedSlot?.id === slot?.id;
                  return (
                    <button
                      key={`slot-${slot?.id || sIdx}-${sIdx}`}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`p-2.5 rounded-xl text-left text-xs border transition relative ${
                        isSelected
                          ? 'border-[#5A5A40] bg-[#EAEAE0] dark:bg-[#3D3D38] text-[#2D2D2A] dark:text-white font-bold ring-1 ring-[#5A5A40]'
                          : 'border-[#DCDCD2] dark:border-[#3D3D38] bg-white dark:bg-[#1E1E1C] text-[#2D2D2A]/80 dark:text-zinc-300 hover:border-[#5A5A40]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="block text-[10px] opacity-75 font-semibold">
                          {slot?.label || 'Slot'}
                        </span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#5A5A40] dark:text-white shrink-0" />}
                      </div>
                      <span className="block text-xs font-bold mt-1 text-[#2D2D2A] dark:text-white">
                        {slot?.timeRange || ''}
                      </span>
                      {slot?.ecoScoreBonus && (
                        <span className="inline-block mt-1 text-[9px] text-emerald-700 dark:text-emerald-400 font-medium">
                          🌱 {slot.ecoScoreBonus}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        </div>

        {/* Fixed Bottom Checkout Footer - Non-scrollable */}
        {cart.length > 0 && (
          <div 
            onWheel={(e) => e.preventDefault()}
            className="p-4 bg-[#F5F5F0] dark:bg-[#1E1E1C] border-t border-[#DCDCD2] dark:border-[#3D3D38] space-y-3 shrink-0 touch-none"
          >
            
            {/* Calculation Breakdown */}
            <div className="space-y-1.5 text-xs text-[#2D2D2A]/70 dark:text-zinc-400">
              <div className="flex justify-between">
                <span>{t('subtotal')}</span>
                <span className="font-semibold text-[#2D2D2A] dark:text-white">₹{cartSubtotal}</span>
              </div>

              {societyDiscountAmount > 0 && (
                <div className="flex justify-between text-[#8C4E34] font-semibold">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-500 shrink-0" />
                    <span>{t('society_discount')} ({currentSociety.currentDiscountPercent}%)</span>
                  </span>
                  <span>-₹{societyDiscountAmount}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>{t('delivery_fee')}</span>
                <span className={deliveryFee === 0 ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'font-semibold'}>
                  {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                </span>
              </div>

              <div className="flex justify-between text-base font-black text-[#2D2D2A] dark:text-white pt-2 border-t border-[#DCDCD2] dark:border-[#3D3D38]">
                <span className="font-serif">{t('total_amount')}</span>
                <span className="text-xl font-bold text-[#5A5A40] dark:text-[#C5C5B5] font-serif">
                  ₹{cartTotal}
                </span>
              </div>
            </div>

            {/* Checkout Button */}
            <button
              id="proceed-to-checkout-btn"
              type="button"
              onClick={handleCheckoutClick}
              className="w-full py-3 sm:py-3.5 bg-[#5A5A40] hover:bg-[#484833] text-white font-bold text-sm rounded-xl shadow-xs transition active:scale-95 flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>{t('checkout')} (₹{cartTotal})</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[10px] text-zinc-400 font-medium">
              <Lock className="w-3 h-3 text-[#5A5A40]" />
              <span>Direct Farmer Settlement • No Middlemen Markup</span>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
