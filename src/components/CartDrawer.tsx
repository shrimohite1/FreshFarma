import React, { useEffect, useMemo, useRef } from 'react';
import {
  X,
  ArrowLeft,
  Trash2,
  Plus,
  Minus,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  ShoppingBag,
  Lock,
  Check,
  FileText,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useBodyScrollLock } from '../lib/useBodyScrollLock';
import {
  calculateCartTotalsPaise,
  calculateFarmerPayoutSplitPaise,
  formatInrFromPaise,
  toPaise,
  type CartTotalsPaise,
  type FarmerPayoutSplitPaise,
} from '../utils/pricing';
import { sanitizePII } from '../utils/piiSanitizer';
import { PrivacyShieldBadge } from './PrivacyShieldBadge';
import type { CartItem } from '../types';

interface CartDrawerProps {
  onProceedToCheckout: () => void;
  draftDeliveryNotes?: string;
  onChangeDraftDeliveryNotes?: (notes: string) => void;
}

interface FairTradeBreakdownCardProps {
  payoutSplit: FarmerPayoutSplitPaise;
  totals: CartTotalsPaise;
}

const FairTradeBreakdownCard: React.FC<FairTradeBreakdownCardProps> = ({
  payoutSplit,
  totals,
}) => {
  const farmerPct = Math.min(100, Math.max(0, Math.round(payoutSplit.farmerSharePercent)));

  return (
    <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-50/90 via-white to-amber-50/70 dark:from-emerald-950/50 dark:via-[#17221C] dark:to-amber-950/30 border border-stone-200/90 dark:border-emerald-900/50 space-y-2.5 select-none">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-bold text-gray-900 dark:text-stone-100 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
          <span>Fair-Trade Payout vs. Mandi Savings</span>
        </span>
        <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 text-[10px] font-bold tabular-nums">
          {farmerPct}% Farmer
        </span>
      </div>

      <div className="w-full h-2 rounded-full bg-amber-200 dark:bg-amber-950/70 overflow-hidden" aria-hidden="true">
        <div
          className="h-full rounded-full bg-emerald-700 transition-all duration-300"
          style={{ width: `${farmerPct}%` }}
        />
      </div>

      <div className="grid grid-cols-2 gap-2 text-[11px] tabular-nums">
        <div className="rounded-xl bg-white/80 dark:bg-[#111A15]/80 px-2.5 py-2 border border-stone-200/60 dark:border-emerald-950/60">
          <span className="text-gray-600 dark:text-stone-400 block">Farmer Net Payout</span>
          <strong className="text-emerald-800 dark:text-emerald-300 font-bold text-xs">
            {formatInrFromPaise(payoutSplit.farmerNetPaise)}
          </strong>
        </div>

        <div className="rounded-xl bg-white/80 dark:bg-[#111A15]/80 px-2.5 py-2 border border-stone-200/60 dark:border-emerald-950/60">
          <span className="text-gray-600 dark:text-stone-400 block">Mandi Savings</span>
          <strong className="text-amber-700 dark:text-amber-400 font-bold text-xs">
            {formatInrFromPaise(totals.marketSavingsPaise)} saved
          </strong>
        </div>
      </div>
    </div>
  );
};

interface CartItemRowProps {
  item: CartItem;
  onUpdateQty: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
}

const CartItemRow: React.FC<CartItemRowProps> = ({ item, onUpdateQty, onRemove }) => {
  const linePaise = toPaise(item.produce.pricePerUnit) * item.quantity;
  const maxStock = item.produce.currentStockKg || 999;
  const isAtMax = item.quantity >= maxStock;

  return (
    <div className="p-3 rounded-2xl ff-raised-sm flex items-center gap-3">
      <img
        src={item.produce.image}
        alt={`${item.produce.name} from ${item.produce.farmName}`}
        width={56}
        height={56}
        className="w-14 h-14 rounded-xl object-cover bg-stone-100 dark:bg-[#111A15] shrink-0"
        referrerPolicy="no-referrer"
      />

      <div className="flex-1 min-w-0">
        <h4 className="font-display font-bold text-sm text-gray-900 dark:text-stone-100 truncate">
          {item.produce.name}
        </h4>

        <div className="flex items-center gap-2 mt-0.5 tabular-nums">
          <span className="text-[10px] text-amber-700 dark:text-amber-400 font-mono font-semibold">
            Lot #{item.produce.lotNumber}
          </span>
          <span className="text-[11px] text-gray-600 dark:text-stone-400 font-medium">
            {formatInrFromPaise(toPaise(item.produce.pricePerUnit))}/{item.produce.unit}
          </span>
        </div>

        <div className="flex items-center gap-2 mt-1 tabular-nums">
          <span className="font-display font-bold text-sm text-emerald-700 dark:text-emerald-400">
            {formatInrFromPaise(linePaise)}
          </span>
          {isAtMax && (
            <span className="text-[10px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-full">
              Max {maxStock} {item.produce.unit}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
        <div className="flex items-center ff-inset rounded-full p-1">
          <button
            type="button"
            onClick={() => onUpdateQty(item.produce.id, item.quantity - 1)}
            className="w-7 h-7 rounded-full ff-btn-surface flex items-center justify-center font-bold shrink-0 cursor-pointer ff-focus"
            aria-label={`Decrease quantity for ${item.produce.name}`}
          >
            <Minus className="w-3 h-3" />
          </button>
          <span className="text-xs font-bold px-2 min-w-[24px] text-center text-gray-900 dark:text-stone-100">
            {item.quantity}
          </span>
          <button
            type="button"
            disabled={isAtMax}
            onClick={() => {
              if (!isAtMax) onUpdateQty(item.produce.id, item.quantity + 1);
            }}
            className={`w-7 h-7 rounded-full flex items-center justify-center font-bold shrink-0 cursor-pointer ff-focus ${
              isAtMax ? 'bg-stone-200 dark:bg-stone-800 text-stone-400 cursor-not-allowed' : 'ff-btn-green'
            }`}
            aria-label={`Increase quantity for ${item.produce.name}`}
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onRemove(item.produce.id)}
          className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition shrink-0 cursor-pointer ff-focus"
          aria-label={`Remove ${item.produce.name} from basket`}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

/**
 * Slide-over society shopping basket (`md:w-[420px]`) with Escape key closing,
 * integer-paise subtotals, 89% Farmer Payout vs. Mandi Savings breakdown,
 * and client-side PII-shielded delivery instructions.
 */
export const CartDrawer: React.FC<CartDrawerProps> = ({
  onProceedToCheckout,
  draftDeliveryNotes = '',
  onChangeDraftDeliveryNotes,
}) => {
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
    storeSettings,
    t,
  } = useApp();

  useBodyScrollLock(isCartDrawerOpen);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartDrawerOpen) {
        setIsCartDrawerOpen(false);
      }
    };
    if (isCartDrawerOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCartDrawerOpen, setIsCartDrawerOpen]);

  const totals = useMemo(
    () => calculateCartTotalsPaise(cart, currentSociety?.currentDiscountPercent ?? 0, storeSettings),
    [cart, currentSociety?.currentDiscountPercent, storeSettings]
  );

  const payoutSplit = useMemo(
    () =>
      calculateFarmerPayoutSplitPaise(
        totals.subtotalPaise,
        totals.societyDiscountPaise,
        totals.deliveryFeePaise
      ),
    [totals]
  );

  const notesPiiResult = useMemo(
    () => sanitizePII(draftDeliveryNotes),
    [draftDeliveryNotes]
  );

  if (!isCartDrawerOpen) return null;

  const handleCheckoutClick = () => {
    setIsCartDrawerOpen(false);
    onProceedToCheckout();
  };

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

  const thresholdPaise = toPaise(storeSettings?.freeDeliveryThreshold ?? 199);
  const neededPaise = Math.max(0, thresholdPaise - totals.subtotalPaise);
  const freeDeliveryProgress =
    thresholdPaise > 0 ? Math.min(100, Math.round((totals.subtotalPaise / thresholdPaise) * 100)) : 100;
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
      className="fixed inset-0 z-50 overflow-hidden bg-stone-900/45 backdrop-blur-sm flex justify-end animate-in fade-in duration-200 overscroll-contain touch-none"
    >
      <div
        id="cart-drawer-content"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full md:w-[420px] max-w-[420px] h-full max-h-[100dvh] ff-raised rounded-l-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-200 overscroll-contain"
      >
        <div
          onWheel={(e) => e.preventDefault()}
          className="p-4 border-b border-stone-200/80 dark:border-emerald-950/60 flex items-center justify-between shrink-0 touch-none select-none"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              id="cart-back-btn"
              type="button"
              onClick={() => setIsCartDrawerOpen(false)}
              aria-label="Close Cart"
              className="w-9 h-9 rounded-full ff-btn-surface flex items-center justify-center shrink-0 cursor-pointer ff-focus"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="w-9 h-9 rounded-xl ff-btn-green flex items-center justify-center font-bold text-sm shrink-0">
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3
                  id="cart-drawer-title"
                  className="font-display font-bold text-base sm:text-lg text-gray-900 dark:text-stone-100 leading-tight truncate"
                >
                  {t('cart')}
                </h3>
                {totalItemCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full ff-btn-amber text-[10px] font-bold tabular-nums">
                    {totalItemCount}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-gray-600 dark:text-stone-400 truncate">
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
                className="min-h-[36px] text-xs text-amber-700 dark:text-amber-400 hover:underline font-semibold px-2.5 py-1 rounded-full hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer ff-focus"
              >
                Clear
              </button>
            )}
            <button
              id="cart-close-btn"
              type="button"
              onClick={() => setIsCartDrawerOpen(false)}
              aria-label="Close basket drawer"
              className="w-9 h-9 rounded-full ff-btn-surface flex items-center justify-center cursor-pointer ff-focus"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={scrollContainerRef}
          onWheel={handleScrollContainerWheel}
          className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4 overscroll-contain touch-pan-y"
        >
          {cart.length > 0 && (
            <div className="p-3.5 rounded-2xl ff-raised-sm space-y-2 select-none">
              <div className="flex items-center justify-between text-xs tabular-nums">
                {neededPaise === 0 ? (
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> FREE Society Delivery Unlocked!
                  </span>
                ) : (
                  <span className="text-gray-800 dark:text-stone-200 font-medium">
                    Add <strong className="text-amber-700 dark:text-amber-400">{formatInrFromPaise(neededPaise)}</strong> more for FREE delivery
                  </span>
                )}
                <span className="text-[11px] text-gray-600 dark:text-stone-400 font-mono">
                  {formatInrFromPaise(totals.subtotalPaise)}/{formatInrFromPaise(thresholdPaise)}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-stone-100 dark:bg-[#111A15] overflow-hidden">
                <div
                  className="h-full transition-all duration-300 rounded-full bg-emerald-600"
                  style={{ width: `${freeDeliveryProgress}%` }}
                />
              </div>
            </div>
          )}

          {cart.length > 0 && (
            <FairTradeBreakdownCard payoutSplit={payoutSplit} totals={totals} />
          )}

          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-3.5 select-none">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <ShoppingBag className="w-8 h-8 stroke-[1.6]" aria-hidden="true" />
              </div>
              <h4 className="font-display text-lg font-bold text-gray-900 dark:text-stone-100">
                {t('empty_cart')}
              </h4>
              <p className="text-xs text-gray-600 dark:text-stone-400 max-w-xs mx-auto">
                Discover morning-picked vegetables, seasonal fruits, and pesticide-free herbs fresh from local farms.
              </p>
              <button
                id="cart-empty-start-shopping"
                type="button"
                onClick={() => setIsCartDrawerOpen(false)}
                className="min-h-[42px] px-6 py-2.5 ff-btn-green font-semibold text-xs rounded-xl cursor-pointer ff-focus"
              >
                {t('start_shopping')}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item, cIdx) => (
                <CartItemRow
                  key={`cart-item-${item.produce.id || cIdx}-${cIdx}`}
                  item={item}
                  onUpdateQty={updateCartQuantity}
                  onRemove={removeFromCart}
                />
              ))}
            </div>
          )}

          {cart.length > 0 && (
            <div className="pt-1 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 block">
                Select Society Delivery Slot
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {(currentSociety?.deliverySlots || []).map((slot, sIdx) => {
                  const isSelected = selectedSlot?.id === slot?.id;
                  return (
                    <button
                      key={`slot-${slot?.id || sIdx}-${sIdx}`}
                      type="button"
                      onClick={() => setSelectedSlot(slot)}
                      className={`p-3 rounded-2xl text-left text-xs transition relative cursor-pointer ff-focus ${
                        isSelected
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 ring-2 ring-emerald-700 font-semibold'
                          : 'ff-raised-sm text-gray-800 dark:text-stone-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="block text-[10px] opacity-80 font-semibold">{slot?.label || 'Slot'}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />}
                      </div>
                      <span className="block text-xs font-bold mt-1 tabular-nums">
                        {slot?.timeRange || ''}
                      </span>
                      {slot?.ecoScoreBonus && (
                        <span className="inline-block mt-1 text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
                          {slot.ecoScoreBonus}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {cart.length > 0 && onChangeDraftDeliveryNotes && (
            <div className="pt-1 space-y-1.5">
              <label
                htmlFor="drawer-delivery-notes"
                className="text-[11px] font-bold uppercase tracking-wider text-gray-700 dark:text-stone-300 flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span>PII-Shielded Delivery Instructions</span>
              </label>
              <textarea
                id="drawer-delivery-notes"
                rows={2}
                maxLength={500}
                value={draftDeliveryNotes}
                onChange={(e) => onChangeDraftDeliveryNotes(e.target.value)}
                placeholder="e.g. Leave basket at Gate 2 security desk (phone/UPI automatically masked)"
                className="w-full px-3 py-2 rounded-xl ff-inset-input text-xs font-medium text-gray-900 dark:text-stone-100"
              />
              {notesPiiResult.wasModified && (
                <div className="text-[11px] text-gray-600 dark:text-stone-400 bg-stone-50 dark:bg-[#111A15] px-3 py-1.5 rounded-lg border border-stone-200/80 dark:border-emerald-950/60">
                  Masked preview: <span className="font-mono font-semibold text-emerald-800 dark:text-emerald-300">{notesPiiResult.sanitizedText}</span>
                </div>
              )}
              <PrivacyShieldBadge result={notesPiiResult} contextLabel="Local Firewall" />
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div
            onWheel={(e) => e.preventDefault()}
            className="p-4 sm:p-5 bg-stone-50/90 dark:bg-[#111A15] border-t border-stone-200/80 dark:border-emerald-950/60 space-y-3 shrink-0 touch-none"
          >
            <div className="space-y-1.5 text-xs text-gray-600 dark:text-stone-400 tabular-nums">
              <div className="flex justify-between">
                <span>{t('subtotal')}</span>
                <span className="font-semibold text-gray-900 dark:text-stone-100">
                  {formatInrFromPaise(totals.subtotalPaise)}
                </span>
              </div>

              {totals.societyDiscountPaise > 0 && (
                <div className="flex justify-between text-amber-700 dark:text-amber-400 font-semibold">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>
                      {t('society_discount')} ({currentSociety.currentDiscountPercent}%)
                    </span>
                  </span>
                  <span>-{formatInrFromPaise(totals.societyDiscountPaise)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>{t('delivery_fee')}</span>
                <span className={totals.deliveryFeePaise === 0 ? 'text-emerald-700 dark:text-emerald-400 font-bold' : 'font-semibold'}>
                  {totals.deliveryFeePaise === 0 ? 'FREE' : formatInrFromPaise(totals.deliveryFeePaise)}
                </span>
              </div>

              <div className="flex justify-between items-baseline text-base font-bold text-gray-900 dark:text-stone-100 pt-2 border-t border-stone-200/80 dark:border-emerald-950/60">
                <span className="font-display">{t('total_amount')}</span>
                <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 font-display tabular-nums">
                  {formatInrFromPaise(totals.totalPaise)}
                </span>
              </div>
            </div>

            <button
              id="proceed-to-checkout-btn"
              type="button"
              onClick={handleCheckoutClick}
              className="w-full min-h-[46px] py-3 ff-btn-green font-semibold text-sm rounded-xl flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer ff-focus tabular-nums"
            >
              <span>
                {t('checkout')} ({formatInrFromPaise(totals.totalPaise)})
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-gray-600 dark:text-stone-400 font-medium tabular-nums">
              <Lock className="w-3 h-3 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>
                Direct Farmer Payout: {formatInrFromPaise(payoutSplit.farmerNetPaise)} ({payoutSplit.farmerSharePercent}% · 0% Commission)
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
