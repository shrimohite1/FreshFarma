import type { CartItem, ProduceItem, StoreSettings } from '../types.ts';

/**
 * Integer-paise currency engine and O(1) catalog lookup utilities.
 * Eliminates IEEE-754 floating-point drift across all INR billing calculations.
 * @module utils/pricing
 */

export interface CartTotalsPaise {
  subtotalPaise: number;
  societyDiscountPaise: number;
  deliveryFeePaise: number;
  totalPaise: number;
  bulkSavingsPaise: number;
  marketSavingsPaise: number;
}

export interface FarmerPayoutSplitPaise {
  grossProducePaise: number;
  societyDiscountPaise: number;
  farmerNetPaise: number;
  middlemanCommissionPaise: number;
  deliveryPassThroughPaise: number;
  totalPayablePaise: number;
  farmerSharePercent: number;
}

export interface FreshnessDynamicPricing {
  recommendedPricePaise: number;
  discountPercent: number;
  tierLabel: 'Dawn Peak' | 'Evening Clear' | 'Urgent Zero-Waste';
}

/**
 * Converts an INR rupee value into integer paise.
 * @param inr Amount in Indian Rupees
 * @returns Exact integer paise rounded to nearest paisa
 */
export function toPaise(inr: number): number {
  if (!Number.isFinite(inr)) return 0;
  return Math.round(inr * 100);
}

/**
 * Converts integer paise back to INR rupees with 2 decimal precision.
 * @param paise Integer paise amount
 * @returns Numeric rupee amount
 */
export function fromPaise(paise: number): number {
  if (!Number.isFinite(paise)) return 0;
  return Math.round(paise) / 100;
}

/**
 * Formats an integer paise amount as a localized INR string (₹).
 * @param paise Integer paise amount
 * @returns Display string prefixed with ₹
 */
export function formatInrFromPaise(paise: number): string {
  const safePaise = Math.round(Number.isFinite(paise) ? paise : 0);
  const wholeRupees = safePaise % 100 === 0;
  return `₹${fromPaise(safePaise).toLocaleString('en-IN', {
    minimumFractionDigits: wholeRupees ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Formats an INR value safely via integer paise rounding.
 * @param inr Rupee amount
 * @returns Display string prefixed with ₹
 */
export function formatInr(inr: number): string {
  return formatInrFromPaise(toPaise(inr));
}

/**
 * Builds an O(1) lookup Map keyed by produce ID.
 * @param produce List of produce catalog items
 * @returns Map from produce ID to ProduceItem
 */
export function buildProduceMap(produce: readonly ProduceItem[]): Map<string, ProduceItem> {
  const map = new Map<string, ProduceItem>();
  for (const item of produce) {
    map.set(item.id, item);
  }
  return map;
}

/**
 * Computes the effective unit price in integer paise after any item-level bulk discount.
 * @param produce Produce item pricing metadata
 * @param quantity Ordered quantity
 * @returns Discounted unit price in integer paise
 */
export function calculateItemUnitPricePaise(
  produce: Pick<ProduceItem, 'pricePerUnit' | 'bulkDiscount'>,
  quantity: number
): number {
  const basePaise = Math.max(0, toPaise(produce.pricePerUnit));
  const discount = produce.bulkDiscount;
  if (!discount || quantity < discount.minQty || discount.discountPercent <= 0) {
    return basePaise;
  }
  const boundedPct = Math.min(80, Math.max(0, discount.discountPercent));
  return Math.round((basePaise * (100 - boundedPct)) / 100);
}

/**
 * Calculates full cart totals in integer paise including bulk, society, and delivery rules.
 * @param items Active cart items
 * @param societyDiscountPercent Active society tier discount percentage
 * @param settings Store delivery fee and free-delivery threshold
 * @returns Structured cart totals in integer paise
 */
export function calculateCartTotalsPaise(
  items: readonly CartItem[],
  societyDiscountPercent: number,
  settings: Pick<StoreSettings, 'deliveryFee' | 'freeDeliveryThreshold'>
): CartTotalsPaise {
  let subtotalPaise = 0;
  let baseSumPaise = 0;
  let marketSumPaise = 0;

  for (const item of items) {
    const qty = Math.max(0, item.quantity);
    const baseUnitPaise = toPaise(item.produce.pricePerUnit);
    const marketUnitPaise = toPaise(item.produce.marketPrice);
    const effectiveUnitPaise = calculateItemUnitPricePaise(item.produce, qty);

    baseSumPaise += Math.round(baseUnitPaise * qty);
    marketSumPaise += Math.round(marketUnitPaise * qty);
    subtotalPaise += Math.round(effectiveUnitPaise * qty);
  }

  const safePct = Math.min(50, Math.max(0, societyDiscountPercent));
  const societyDiscountPaise = Math.round((subtotalPaise * safePct) / 100);
  const thresholdPaise = toPaise(settings.freeDeliveryThreshold ?? 199);
  const baseDeliveryPaise = toPaise(settings.deliveryFee ?? 0);
  const deliveryFeePaise = items.length === 0 || subtotalPaise >= thresholdPaise ? 0 : baseDeliveryPaise;
  const totalPaise = Math.max(0, subtotalPaise - societyDiscountPaise + deliveryFeePaise);

  return {
    subtotalPaise,
    societyDiscountPaise,
    deliveryFeePaise,
    totalPaise,
    bulkSavingsPaise: Math.max(0, baseSumPaise - subtotalPaise),
    marketSavingsPaise: Math.max(0, marketSumPaise - subtotalPaise + societyDiscountPaise),
  };
}

/**
 * Computes the direct farm-to-society financial split in integer paise (0% middleman commission).
 * @param subtotalPaise Cart subtotal in paise
 * @param discountPaise Applied society discount in paise
 * @param deliveryFeePaise Delivery charge in paise
 * @returns Direct farmer payout ledger breakdown
 */
export function calculateFarmerPayoutSplitPaise(
  subtotalPaise: number,
  discountPaise: number,
  deliveryFeePaise: number
): FarmerPayoutSplitPaise {
  const safeSub = Math.max(0, Math.round(subtotalPaise));
  const safeDisc = Math.min(safeSub, Math.max(0, Math.round(discountPaise)));
  const safeDeliv = Math.max(0, Math.round(deliveryFeePaise));
  const farmerNetPaise = safeSub - safeDisc;
  const totalPayablePaise = farmerNetPaise + safeDeliv;
  const farmerSharePercent = totalPayablePaise > 0
    ? Math.round((farmerNetPaise / totalPayablePaise) * 1000) / 10
    : 100;

  return {
    grossProducePaise: safeSub,
    societyDiscountPaise: safeDisc,
    farmerNetPaise,
    middlemanCommissionPaise: 0,
    deliveryPassThroughPaise: safeDeliv,
    totalPayablePaise,
    farmerSharePercent,
  };
}

/**
 * Computes autonomous freshness-based markdown pricing in paise to eliminate harvest waste.
 * @param basePriceInr Standard catalog unit price in INR
 * @param shelfLifeDaysRemaining Remaining days of peak freshness
 * @returns Recommended unit price in paise and discount tier label
 */
export function calculateDynamicFreshnessPricePaise(
  basePriceInr: number,
  shelfLifeDaysRemaining: number
): FreshnessDynamicPricing {
  const basePaise = Math.max(100, toPaise(basePriceInr));
  if (shelfLifeDaysRemaining <= 2) {
    return {
      recommendedPricePaise: Math.round((basePaise * 80) / 100),
      discountPercent: 20,
      tierLabel: 'Urgent Zero-Waste',
    };
  }
  if (shelfLifeDaysRemaining <= 4) {
    return {
      recommendedPricePaise: Math.round((basePaise * 90) / 100),
      discountPercent: 10,
      tierLabel: 'Evening Clear',
    };
  }
  return {
    recommendedPricePaise: basePaise,
    discountPercent: 0,
    tierLabel: 'Dawn Peak',
  };
}
