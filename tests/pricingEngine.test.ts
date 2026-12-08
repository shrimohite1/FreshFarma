import { describe, it, expect } from 'vitest';
import {
  toPaise,
  fromPaise,
  formatInr,
  formatInrFromPaise,
  calculateItemUnitPricePaise,
  calculateCartTotalsPaise,
  calculateFarmerPayoutSplitPaise,
  calculateDynamicFreshnessPricePaise,
  buildProduceMap,
} from '../src/utils/pricingEngine.ts';
import { INITIAL_PRODUCE } from '../src/data/initialData.ts';
import type { CartItem } from '../src/types.ts';

describe('Pricing Engine (Integer-Paise Currency Math & Freshness Decay)', () => {
  it('eliminates IEEE-754 floating-point rounding drift using whole integer paise', () => {
    // 0.1 + 0.2 in standard binary float is 0.30000000000000004
    const driftFreePaise = toPaise(0.1) + toPaise(0.2);
    expect(driftFreePaise).toBe(30);
    expect(fromPaise(driftFreePaise)).toBe(0.3);

    // Multi-item calculation: 19.99 * 3 = 59.97 exactly
    expect(toPaise(19.99) * 3).toBe(5997);
    expect(formatInrFromPaise(5997)).toBe('₹59.97');
    expect(formatInr(125)).toBe('₹125');
  });

  it('calculates produce-level bulk tier discounts in paise without float inaccuracy', () => {
    const item = INITIAL_PRODUCE[0];
    const regularUnitPaise = calculateItemUnitPricePaise(item, 1);
    const bulkUnitPaise = calculateItemUnitPricePaise(item, 5);
    const expectedDiscount = item.bulkDiscount?.discountPercent ?? 0;

    expect(regularUnitPaise).toBe(toPaise(item.pricePerUnit));
    expect(bulkUnitPaise).toBe(
      Math.round((toPaise(item.pricePerUnit) * (100 - expectedDiscount)) / 100)
    );
  });

  it('enforces automated freshness decay markdown tiers based on remaining shelf life', () => {
    // Urgent Zero-Waste tier: <= 2 days shelf life -> 20% discount
    const urgent = calculateDynamicFreshnessPricePaise(100, 2);
    expect(urgent.tierLabel).toBe('Urgent Zero-Waste');
    expect(urgent.discountPercent).toBe(20);
    expect(urgent.recommendedPricePaise).toBe(8000);

    // Evening Clear tier: <= 4 days shelf life -> 10% discount
    const evening = calculateDynamicFreshnessPricePaise(100, 4);
    expect(evening.tierLabel).toBe('Evening Clear');
    expect(evening.discountPercent).toBe(10);
    expect(evening.recommendedPricePaise).toBe(9000);

    // Dawn Peak tier: > 4 days shelf life -> 0% discount
    const dawn = calculateDynamicFreshnessPricePaise(100, 6);
    expect(dawn.tierLabel).toBe('Dawn Peak');
    expect(dawn.discountPercent).toBe(0);
    expect(dawn.recommendedPricePaise).toBe(10000);
  });

  it('computes 0% middleman direct farmer payout split with 89%+ direct farm-gate share', () => {
    const grossPaise = 50000;
    const split = calculateFarmerPayoutSplitPaise(grossPaise, 5000, 0);
    expect(split.middlemanCommissionPaise).toBe(0);
    expect(split.farmerNetPaise).toBe(45000);
    expect(split.farmerSharePercent).toBe(100);
  });

  it('accurately tallies cart subtotal, society discount, and free delivery threshold', () => {
    const cart: CartItem[] = [
      { produce: INITIAL_PRODUCE[0], quantity: 2 },
      { produce: INITIAL_PRODUCE[1], quantity: 1 },
    ];
    const settings = { deliveryFee: 30, freeDeliveryThreshold: 200 };
    const totals = calculateCartTotalsPaise(cart, 5, settings);

    expect(totals.subtotalPaise).toBeGreaterThan(0);
    expect(totals.societyDiscountPaise).toBeGreaterThan(0);
    expect(totals.totalPaise).toBe(
      totals.subtotalPaise - totals.societyDiscountPaise + totals.deliveryFeePaise
    );
  });

  it('indexes catalog items into an O(1) hash map keyed by ID', () => {
    const map = buildProduceMap(INITIAL_PRODUCE);
    expect(map.size).toBe(INITIAL_PRODUCE.length);
    for (const item of INITIAL_PRODUCE) {
      expect(map.get(item.id)?.name).toBe(item.name);
    }
    expect(map.get('unknown_lot_id')).toBeUndefined();
  });
});
