import { describe, it, expect } from 'vitest';
import {
  validateAiAdviceResponse,
  generateLocalAiAdvice,
  describeFreshnessMarkdown,
  generateSecureId,
  generateSecureDigits,
} from '../src/utils/localFallback.ts';
import { optimizeBasketGreedy, buildAutonomousSmartBasket } from '../src/utils/localBasketOptimizer.ts';
import { toPaise, formatInrFromPaise } from '../src/utils/pricingEngine.ts';
import { INITIAL_PRODUCE } from '../src/data/initialData.ts';

describe('Autonomous AI Fallback, Response Validator & Smart Basket Engine', () => {
  it('validates well-formed AI responses and rejects malformed or error payloads', () => {
    const valid = validateAiAdviceResponse({
      success: true,
      advice: 'Keep spinach crisp inside perforated kraft bags.',
      source: 'gemini',
      model: 'gemini-2.5-flash',
    });
    expect(valid).not.toBeNull();
    expect(valid?.source).toBe('gemini');

    expect(validateAiAdviceResponse(null)).toBeNull();
    expect(validateAiAdviceResponse({ success: false, advice: 'Rate limited' })).toBeNull();
    expect(validateAiAdviceResponse({ success: true, advice: '   ' })).toBeNull();
    expect(validateAiAdviceResponse({ success: true, advice: 'X'.repeat(7000) })).toBeNull();
  });

  it('produces deterministic local expert advice across freshness, recipes, and demand modes', () => {
    const freshness = generateLocalAiAdvice('freshness', 'Desi Spinach', 'How long does it keep?');
    expect(freshness.source).toBe('local_expert');
    expect(freshness.advice).toContain('Desi Spinach');
    expect(freshness.advice).toContain('20% zero-waste discount');

    const recipes = generateLocalAiAdvice('recipes', 'Country Tomatoes', 'Quick sabzi');
    expect(recipes.advice).toContain('Country Tomatoes');

    const demand = generateLocalAiAdvice('demand', 'Alphonso Mangoes', 'Weekend drop');
    expect(demand.advice).toContain('Weekend drop');
  });

  it('builds a budget-constrained smart zero-waste basket prioritizing urgent shelf life', () => {
    const basket = buildAutonomousSmartBasket(INITIAL_PRODUCE, 250);
    expect(basket.items.length).toBeGreaterThan(0);
    expect(basket.items.length).toBeLessThanOrEqual(6);
    expect(basket.totalPaise).toBeLessThanOrEqual(toPaise(250));
    expect(basket.totalPaise).toBeGreaterThan(0);

    const greedy = optimizeBasketGreedy(INITIAL_PRODUCE, 500);
    expect(greedy.items.length).toBeGreaterThan(0);
    expect(greedy.totalPaise).toBeLessThanOrEqual(toPaise(500));
    expect(formatInrFromPaise(greedy.totalPaise)).toContain('₹');
  });

  it('excludes zero-stock items and formats freshness markdown banners', () => {
    const depletedCatalog = INITIAL_PRODUCE.map((item) => ({ ...item, currentStockKg: 0 }));
    const emptyBasket = buildAutonomousSmartBasket(depletedCatalog, 500);
    expect(emptyBasket.items).toHaveLength(0);
    expect(emptyBasket.totalPaise).toBe(0);

    const summary = describeFreshnessMarkdown({
      name: 'Coriander',
      pricePerUnit: 30,
      shelfLifeDays: 2,
    });
    expect(summary).toContain('Urgent Zero-Waste');
    expect(summary).toContain('-20%');
  });

  it('generates CSPRNG IDs and bounded 4/5-digit numeric codes without collisions', () => {
    const idA = generateSecureId('ord');
    const idB = generateSecureId('ord');
    expect(idA.startsWith('ord_')).toBe(true);
    expect(idA).not.toBe(idB);

    const otp = generateSecureDigits(4);
    expect(otp).toMatch(/^\d{4}$/);
    expect(Number.parseInt(otp, 10)).toBeGreaterThanOrEqual(1000);

    const orderNum = generateSecureDigits(5);
    expect(orderNum).toMatch(/^\d{5}$/);
    expect(Number.parseInt(orderNum, 10)).toBeGreaterThanOrEqual(10000);
  });
});
