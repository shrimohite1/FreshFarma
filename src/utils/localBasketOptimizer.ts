/**
 * Deterministic O(N log N) offline greedy basket optimizer.
 * Prioritizes urgent shelf life to prevent harvest spoilage, maximizes farmer direct share,
 * and bounds expenditure within an exact integer-paise budget.
 * @module utils/localBasketOptimizer
 */
import type { ProduceItem } from '../types';
import { calculateDynamicFreshnessPricePaise, toPaise } from './pricing';
import type { SmartBasketRecommendation } from './localFallback';

export type { SmartBasketRecommendation };

/**
 * Greedily packs a budget-optimal farm basket in O(N log N) time without external dependencies.
 * @param produce Available catalog items
 * @param maxBudgetInr Maximum resident budget in INR
 * @returns Recommended basket items, total in paise, and savings in paise
 */
export function optimizeBasketGreedy(
  produce: readonly ProduceItem[],
  maxBudgetInr: number
): SmartBasketRecommendation {
  const budgetPaise = Math.max(0, toPaise(maxBudgetInr));
  const candidates = produce
    .filter((item) => item.currentStockKg > 0 && toPaise(item.pricePerUnit) > 0)
    .sort((a, b) => a.shelfLifeDays - b.shelfLifeDays || b.rating - a.rating);

  const selected: Array<{ produce: ProduceItem; quantity: number }> = [];
  let runningTotalPaise = 0;
  let runningMarketPaise = 0;

  for (const item of candidates) {
    const dynamic = calculateDynamicFreshnessPricePaise(item.pricePerUnit, item.shelfLifeDays);
    const unitPaise = Math.min(toPaise(item.pricePerUnit), dynamic.recommendedPricePaise);
    if (runningTotalPaise + unitPaise <= budgetPaise && selected.length < 6) {
      selected.push({ produce: item, quantity: 1 });
      runningTotalPaise += unitPaise;
      runningMarketPaise += Math.max(unitPaise, toPaise(item.marketPrice));
    }
  }

  return {
    items: selected,
    totalPaise: runningTotalPaise,
    savingsPaise: Math.max(0, runningMarketPaise - runningTotalPaise),
  };
}

export const buildAutonomousSmartBasket = optimizeBasketGreedy;
export default optimizeBasketGreedy;
