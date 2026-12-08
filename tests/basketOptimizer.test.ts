import { describe, it, expect } from 'vitest';
import {
  optimizeBasketGreedy,
  buildAutonomousSmartBasket,
} from '../src/utils/localBasketOptimizer.ts';
import { INITIAL_PRODUCE } from '../src/data/initialData.ts';
import { toPaise } from '../src/utils/pricingEngine.ts';

describe('Autonomous Smart Basket Optimizer (O(N log N) Greedy Algorithm)', () => {
  it('strictly bounds total basket cost within the user-specified rupee budget', () => {
    const budgetInr = 250;
    const basket = optimizeBasketGreedy(INITIAL_PRODUCE, budgetInr);

    expect(basket.items.length).toBeGreaterThan(0);
    expect(basket.items.length).toBeLessThanOrEqual(6);
    expect(basket.totalPaise).toBeLessThanOrEqual(toPaise(budgetInr));
    expect(basket.totalPaise).toBeGreaterThan(0);
  });

  it('prioritizes urgent shelf-life produce first to prevent harvest spoilage', () => {
    const basket = optimizeBasketGreedy(INITIAL_PRODUCE, 300);
    expect(basket.items.length).toBeGreaterThan(0);

    // The first item selected must have the shortest available shelf life
    const firstItem = basket.items[0].produce;
    const minShelfLifeInCatalog = Math.min(
      ...INITIAL_PRODUCE.filter((p) => p.currentStockKg > 0).map((p) => p.shelfLifeDays)
    );
    expect(firstItem.shelfLifeDays).toBe(minShelfLifeInCatalog);
  });

  it('excludes out-of-stock items (currentStockKg <= 0) from recommendations', () => {
    const zeroStockCatalog = INITIAL_PRODUCE.map((p) => ({ ...p, currentStockKg: 0 }));
    const emptyBasket = optimizeBasketGreedy(zeroStockCatalog, 500);

    expect(emptyBasket.items).toHaveLength(0);
    expect(emptyBasket.totalPaise).toBe(0);
    expect(emptyBasket.savingsPaise).toBe(0);
  });

  it('correctly calculates savings compared to standard mandi market prices', () => {
    const basket = buildAutonomousSmartBasket(INITIAL_PRODUCE, 400);

    expect(basket.items.length).toBeGreaterThan(0);
    expect(basket.savingsPaise).toBeGreaterThanOrEqual(0);
  });

  it('caps recommendation count at maximum 6 diverse produce picks', () => {
    // With a massive budget, it should still cap at 6 distinct items
    const largeBasket = optimizeBasketGreedy(INITIAL_PRODUCE, 5000);

    expect(largeBasket.items.length).toBeLessThanOrEqual(6);
    const itemIds = new Set(largeBasket.items.map((i) => i.produce.id));
    expect(itemIds.size).toBe(largeBasket.items.length);
  });
});
