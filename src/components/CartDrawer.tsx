import React, { useState } from 'react';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  Sparkles, 
  Clock, 
  ShieldCheck, 
  ArrowRight, 
  ShoppingBag, 
  Calendar,
  Lock
} from 'lucide-react';
import { useApp } from '../context/AppContext';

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
    addSubscription,
    t,
  } = useApp();

  const [isRecurringChecked, setIsRecurringChecked] = useState(false);
  const [selectedRecurringDays, setSelectedRecurringDays] = useState<string[]>(['Mon', 'Thu']);

  if (!isCartDrawerOpen) return null;

  const handleDayToggle = (day: string) => {
    if (selectedRecurringDays.includes(day)) {
      if (selectedRecurringDays.length > 1) {
        setSelectedRecurringDays(selectedRecurringDays.filter(d => d !== day));
      }
    } else {
      setSelectedRecurringDays([...selectedRecurringDays, day]);
    }
  };

  const handleCheckoutClick = () => {
    if (isRecurringChecked && cart.length > 0) {
      addSubscription({
        basketTitle: `Custom Society Basket (${selectedRecurringDays.join(', ')})`,
        selectedDays: selectedRecurringDays,
        items: cart.map(i => ({
          produceId: i.produce.id,
          produceName: i.produce.name,
          quantity: i.quantity,
          unit: i.produce.unit,
          price: i.produce.pricePerUnit,
        })),
        totalPerDrop: cartTotal,
      });
    }
    setIsCartDrawerOpen(false);
    onProceedToCheckout();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white dark:bg-[#242422] shadow-2xl border-l border-[#DCDCD2] dark:border-[#3D3D38] flex flex-col justify-between">
          
          {/* Top Header */}
          <div className="p-5 border-b border-[#DCDCD2] dark:border-[#3D3D38] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#5A5A40] text-white flex items-center justify-center font-bold text-sm">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg text-[#2D2D2A] dark:text-white">
                  {t('cart')} ({cart.reduce((sum, item) => sum + item.quantity, 0)} items)
                </h3>
                <p className="text-[11px] text-[#2D2D2A]/60 dark:text-zinc-400 truncate max-w-[200px]">
                  Drop to: {currentSociety.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-xs text-[#8C4E34] hover:underline transition font-semibold"
                >
                  Clear
                </button>
              )}
              <button
                onClick={() => setIsCartDrawerOpen(false)}
                className="w-8 h-8 rounded-full bg-[#EAEAE0] dark:bg-[#2D2D2A] text-[#2D2D2A] dark:text-zinc-300 flex items-center justify-center hover:bg-[#DCDCD2] transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Cart Items List */}
          <div className="p-5 overflow-y-auto flex-1 divide-y divide-[#DCDCD2]/60 dark:divide-[#3D3D38] space-y-3">
            {cart.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <ShoppingBag className="w-12 h-12 text-zinc-300 dark:text-zinc-600 mx-auto" />
                <p className="font-serif text-sm font-semibold text-[#2D2D2A] dark:text-zinc-400">
                  {t('empty_cart')}
                </p>
                <button
                  onClick={() => setIsCartDrawerOpen(false)}
                  className="px-4 py-2 bg-[#5A5A40] text-white font-bold text-xs rounded-xl hover:bg-[#484833] transition"
                >
                  {t('start_shopping')}
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div key={item.produce.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3">
                  <img
                    src={item.produce.image}
                    alt={item.produce.name}
                    className="w-14 h-14 rounded-xl object-cover bg-[#EAEAE0] dark:bg-[#2D2D2A] shrink-0 border border-[#DCDCD2] dark:border-[#3D3D38]"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif font-bold text-sm text-[#2D2D2A] dark:text-white truncate">
                      {item.produce.name}
                    </h4>
                    <p className="text-[11px] text-[#8C4E34] font-mono">
                      Lot #{item.produce.lotNumber}
                    </p>
                    <div className="text-xs font-bold text-[#5A5A40] dark:text-[#C5C5B5] mt-0.5">
                      ₹{item.produce.pricePerUnit} <span className="text-[10px] font-normal text-zinc-400">/ {item.produce.unit}</span>
                    </div>
                  </div>

                  {/* Stepper & Delete */}
                  <div className="flex items-center gap-1.5">
                    <div className="flex items-center gap-1 bg-[#EAEAE0] dark:bg-[#2D2D2A] border border-[#DCDCD2] dark:border-[#3D3D38] rounded-lg p-1">
                      <button
                        onClick={() => updateCartQuantity(item.produce.id, item.quantity - 1)}
                        className="w-5 h-5 rounded bg-white dark:bg-[#242422] text-[#2D2D2A] dark:text-zinc-200 flex items-center justify-center font-bold"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold px-1.5 text-[#2D2D2A] dark:text-white">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateCartQuantity(item.produce.id, item.quantity + 1)}
                        className="w-5 h-5 rounded bg-[#5A5A40] text-white flex items-center justify-center font-bold"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.produce.id)}
                      className="p-1.5 text-zinc-400 hover:text-red-500 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}

            {/* Recurring Basket Schedule Option */}
            {cart.length > 0 && (
              <div className="pt-4 space-y-2">
                <div className="bg-[#EAEAE0] dark:bg-[#2D2D2A] border border-[#DCDCD2] dark:border-[#3D3D38] p-3.5 rounded-2xl">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isRecurringChecked}
                      onChange={(e) => setIsRecurringChecked(e.target.checked)}
                      className="mt-0.5 rounded text-[#5A5A40] focus:ring-[#5A5A40] w-4 h-4"
                    />
                    <div>
                      <span className="font-bold text-xs text-[#2D2D2A] dark:text-white block">
                        Make this a Recurring Scheduled Basket
                      </span>
                      <span className="text-[11px] text-[#2D2D2A]/70 dark:text-zinc-400 block">
                        Auto-drop fresh harvest to your society every week.
                      </span>
                    </div>
                  </label>

                  {isRecurringChecked && (
                    <div className="mt-2.5 pt-2 border-t border-[#DCDCD2] dark:border-[#3D3D38] flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-[#8C4E34]">
                        Delivery Days:
                      </span>
                      <div className="flex gap-1">
                        {['Mon', 'Wed', 'Thu', 'Sat'].map((day) => (
                          <button
                            key={day}
                            type="button"
                            onClick={() => handleDayToggle(day)}
                            className={`px-2 py-1 rounded text-[10px] font-bold transition ${
                              selectedRecurringDays.includes(day)
                                ? 'bg-[#5A5A40] text-white shadow-2xs'
                                : 'bg-white dark:bg-[#242422] text-[#2D2D2A] dark:text-zinc-300 border border-[#DCDCD2] dark:border-[#3D3D38]'
                            }`}
                          >
                            {day}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Delivery Slot Selection in Cart */}
                <div className="pt-2">
                  <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8C4E34] block mb-1.5">
                    Select Scheduled Delivery Slot
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(currentSociety?.deliverySlots || []).map((slot) => (
                      <button
                        key={slot?.id || Math.random()}
                        onClick={() => setSelectedSlot(slot)}
                        className={`p-2 rounded-xl text-left text-xs border transition ${
                          selectedSlot?.id === slot?.id
                            ? 'border-[#5A5A40] bg-[#EAEAE0] dark:bg-[#3D3D38] text-[#2D2D2A] dark:text-white font-bold'
                            : 'border-[#DCDCD2] dark:border-[#3D3D38] text-[#2D2D2A] dark:text-zinc-300'
                        }`}
                      >
                        <span className="block text-[10px] opacity-75">{slot?.label || 'Slot'}</span>
                        <span className="block text-[11px] font-bold mt-0.5">{slot?.timeRange?.split(' - ')[0] || ''}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Summary & Checkout */}
          {cart.length > 0 && (
            <div className="p-5 bg-[#F5F5F0] dark:bg-[#1E1E1C] border-t border-[#DCDCD2] dark:border-[#3D3D38] space-y-3">
              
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
                  <span className={deliveryFee === 0 ? 'text-[#5A5A40] dark:text-[#C5C5B5] font-bold' : 'font-semibold'}>
                    {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                  </span>
                </div>

                <div className="flex justify-between text-sm font-black text-[#2D2D2A] dark:text-white pt-2 border-t border-[#DCDCD2] dark:border-[#3D3D38]">
                  <span className="font-serif">{t('total_amount')}</span>
                  <span className="text-lg font-bold text-[#5A5A40] dark:text-[#C5C5B5] font-serif">
                    ₹{cartTotal}
                  </span>
                </div>
              </div>

              {/* Checkout Trigger */}
              <button
                id="proceed-to-checkout-btn"
                onClick={handleCheckoutClick}
                className="w-full py-3.5 bg-[#5A5A40] hover:bg-[#484833] text-white font-bold text-sm rounded-xl shadow-xs transition active:scale-95 flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>{t('checkout')}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-zinc-400 font-medium">
                <Lock className="w-3 h-3 text-[#5A5A40]" />
                <span>AES-256 E2E Encrypted Checkout • Biometric Protected</span>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
