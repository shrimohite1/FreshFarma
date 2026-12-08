/**
 * Integer-Paise Currency & Pricing Engine.
 * All financial math is computed in whole integer paise (1 INR = 100 paise)
 * to eliminate IEEE-754 floating-point drift and guarantee exact settlement.
 * @module utils/pricingEngine
 */

export {
  toPaise,
  fromPaise,
  formatInr,
  formatInrFromPaise,
  calculateItemUnitPricePaise,
  calculateCartTotalsPaise,
  calculateFarmerPayoutSplitPaise,
  calculateDynamicFreshnessPricePaise,
  buildProduceMap,
} from './pricing';

export type {
  CartTotalsPaise,
  FarmerPayoutSplitPaise,
  FreshnessDynamicPricing,
  FreshnessDynamicPricing as DynamicFreshnessPricing,
} from './pricing';
