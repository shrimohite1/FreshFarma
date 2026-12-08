import React, { useMemo } from 'react';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateCartTotalsPaise, formatInrFromPaise } from '../utils/pricing';

interface MobileCartBarProps {
  isVisible: boolean;
}

/**
 * Floating mobile bottom cart bar with live integer-paise totals and thumb-friendly drawer trigger.
 */
export const MobileCartBar: React.FC<MobileCartBarProps> = ({ isVisible }) => {
  const { cart, currentSociety, storeSettings, setIsCartDrawerOpen } = useApp();

  const cartItemsCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const totalPaise = useMemo(
    () =>
      calculateCartTotalsPaise(
        cart,
        currentSociety?.currentDiscountPercent ?? 0,
        storeSettings
      ).totalPaise,
    [cart, currentSociety?.currentDiscountPercent, storeSettings]
  );

  if (!isVisible || cartItemsCount === 0) {
    return null;
  }

  const formattedTotal = formatInrFromPaise(totalPaise);
  const itemLabel = cartItemsCount === 1 ? 'Item' : 'Items';

  return (
    <div className="md:hidden fixed bottom-3 inset-x-3 z-40">
      <button
        type="button"
        onClick={() => setIsCartDrawerOpen(true)}
        aria-label={`View basket, ${cartItemsCount} ${itemLabel}, total ${formattedTotal}`}
        className="w-full min-h-[48px] rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white shadow-lg px-4 py-3 flex items-center justify-between gap-3 cursor-pointer transition-transform active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
      >
        <span aria-live="polite" className="flex items-center gap-2 text-sm font-bold tabular-nums">
          <ShoppingBag className="w-4 h-4 text-emerald-200 shrink-0" aria-hidden="true" />
          <span>
            {cartItemsCount} {itemLabel} · {formattedTotal}
          </span>
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-50 shrink-0">
          <span>View Basket</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </span>
      </button>
    </div>
  );
};
