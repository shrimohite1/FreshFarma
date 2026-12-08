import { describe, it, expect } from 'vitest';
import {
  toPaise,
  fromPaise,
  formatInrFromPaise,
  calculateItemUnitPricePaise,
  calculateCartTotalsPaise,
  calculateFarmerPayoutSplitPaise,
  calculateDynamicFreshnessPricePaise,
  buildProduceMap,
} from '../src/utils/pricing.ts';
import { INITIAL_PRODUCE } from '../src/data/initialData.ts';
import type { CartItem } from '../src/types.ts';

describe('Integer-Paise Currency Engine & Cart Ledger', () => {
  it('avoids IEEE-754 floating-point drift on decimal rupee arithmetic', () => {
    // 19.99 * 3 in binary floating point is 59.97, while 0.1 + 0.2 is 0.30000000000000004
    const driftFreeSum = fromPaise(toPaise(0.1) + toPaise(0.2));
    expect(driftFreeSum).toBe(0.3);
    expect(toPaise(19.99) * 3).toBe(5997);
    expect(formatInrFromPaise(5997)).toBe('₹59.97');
    expect(formatInrFromPaise(12500)).toBe('₹125');
  });

  it('applies produce-level bulk discount in paise only when minQty is met', () => {
    const item = INITIAL_PRODUCE[0]; // ₹42/kg, bulkDiscount: { minQty: 3, discountPercent: 12 }
    const regularUnitPaise = calculateItemUnitPricePaise(item, 2);
    const bulkUnitPaise = calculateItemUnitPricePaise(item, 3);
    const expectedBulkPct = item.bulkDiscount?.discountPercent ?? 0;

    expect(regularUnitPaise).toBe(toPaise(item.pricePerUnit));
    expect(bulkUnitPaise).toBe(
      Math.round((toPaise(item.pricePerUnit) * (100 - expectedBulkPct)) / 100)
    );
  });

  it('calculates cart totals accurately with society discount and free delivery threshold', () => {
    const lowValueCart: CartItem[] = [{ produce: INITIAL_PRODUCE[0], quantity: 1 }];
    const settings = { deliveryFee: 25, freeDeliveryThreshold: 199 };

    const lowTotals = calculateCartTotalsPaise(lowValueCart, 10, settings);
    expect(lowTotals.deliveryFeePaise).toBe(2500);
    expect(lowTotals.totalPaise).toBe(
      lowTotals.subtotalPaise - lowTotals.societyDiscountPaise + 2500
    );

    // 6 units * ₹36.96 = ₹221.76 >= ₹199 free delivery threshold
    const highValueCart: CartItem[] = [{ produce: INITIAL_PRODUCE[0], quantity: 6 }];
    const highTotals = calculateCartTotalsPaise(highValueCart, 10, settings);
    expect(highTotals.deliveryFeePaise).toBe(0);
    expect(highTotals.bulkSavingsPaise).toBeGreaterThan(0);
  });

  it('computes 0% middleman direct farmer payout split in integer paise', () => {
    const split = calculateFarmerPayoutSplitPaise(40000, 4000, 0);
    expect(split.middlemanCommissionPaise).toBe(0);
    expect(split.farmerNetPaise).toBe(36000);
    expect(split.totalPayablePaise).toBe(36000);
    expect(split.farmerSharePercent).toBe(100);
  });

  it('evaluates autonomous dynamic freshness markdown tiers based on remaining shelf life', () => {
    const urgent = calculateDynamicFreshnessPricePaise(50, 2);
    expect(urgent.tierLabel).toBe('Urgent Zero-Waste');
    expect(urgent.discountPercent).toBe(20);
    expect(urgent.recommendedPricePaise).toBe(4000);

    const evening = calculateDynamicFreshnessPricePaise(50, 4);
    expect(evening.tierLabel).toBe('Evening Clear');
    expect(evening.discountPercent).toBe(10);
    expect(evening.recommendedPricePaise).toBe(4500);

    const peak = calculateDynamicFreshnessPricePaise(50, 7);
    expect(peak.tierLabel).toBe('Dawn Peak');
    expect(peak.discountPercent).toBe(0);
    expect(peak.recommendedPricePaise).toBe(5000);
  });

  it('builds O(1) produce lookup Map keyed by ID', () => {
    const map = buildProduceMap(INITIAL_PRODUCE);
    expect(map.size).toBe(INITIAL_PRODUCE.length);
    expect(map.get(INITIAL_PRODUCE[0].id)?.name).toBe(INITIAL_PRODUCE[0].name);
    expect(map.get('non_existent_id')).toBeUndefined();
  });
});
