/**
 * Autonomous Smart Basket & Spoilage-Shield Client Service.
 * Connects to the server-side Gemini optimization pipeline with strict JSON schema validation,
 * seamlessly falling back to the deterministic local greedy optimizer offline or when rate limited.
 * @module services/freshFarmaAgent
 */
import type { ProduceItem } from '../types';
import { optimizeBasketGreedy, type SmartBasketRecommendation } from '../utils/localBasketOptimizer';
import { sanitizePII } from '../utils/piiSanitizer';

export interface SmartBasketOptimizationRequest {
  budgetInr: number;
  preference?: string;
  familySize?: number;
}

export interface SmartBasketOptimizationResult extends SmartBasketRecommendation {
  source: 'gemini' | 'local_greedy';
  model?: string;
  rationale?: string;
}

/**
 * Requests an autonomous basket recommendation from server-side Gemini,
 * falling back to local greedy optimization if offline or unconfigured.
 */
export async function requestAutonomousSmartBasket(
  produceList: readonly ProduceItem[],
  params: SmartBasketOptimizationRequest
): Promise<SmartBasketOptimizationResult> {
  const sanitizedPref = params.preference ? sanitizePII(params.preference).sanitizedText : undefined;

  try {
    const response = await fetch('/api/optimize-basket', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        budgetInr: params.budgetInr,
        preference: sanitizedPref,
        familySize: params.familySize,
        catalog: produceList.map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          pricePerUnit: p.pricePerUnit,
          shelfLifeDays: p.shelfLifeDays,
          currentStockKg: p.currentStockKg,
          rating: p.rating,
        })),
      }),
    });

    if (response.ok) {
      const data = (await response.json()) as {
        success: boolean;
        selectedIds?: string[];
        rationale?: string;
        model?: string;
      };

      if (data.success && Array.isArray(data.selectedIds)) {
        const itemMap = new Map<string, ProduceItem>();
        for (const p of produceList) itemMap.set(p.id, p);

        const items: Array<{ produce: ProduceItem; quantity: number }> = [];
        let totalPaise = 0;
        let marketPaise = 0;

        for (const id of data.selectedIds) {
          const item = itemMap.get(id);
          if (item && item.currentStockKg > 0) {
            items.push({ produce: item, quantity: 1 });
            totalPaise += Math.round(item.pricePerUnit * 100);
            marketPaise += Math.round(item.marketPrice * 100);
          }
        }

        if (items.length > 0) {
          return {
            items,
            totalPaise,
            savingsPaise: Math.max(0, marketPaise - totalPaise),
            source: 'gemini',
            model: data.model,
            rationale: data.rationale,
          };
        }
      }
    }
  } catch {
    // Network / server failure fallback
  }

  const local = optimizeBasketGreedy(produceList, params.budgetInr);
  return {
    ...local,
    source: 'local_greedy',
    rationale: 'Optimized offline prioritizing urgent shelf life and direct farmer share.',
  };
}
