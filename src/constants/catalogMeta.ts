/**
 * Static catalog metadata, categories, smart presets, and lookup maps.
 * Centralizes UI constants for zero-repetition and high cohesion.
 * @module constants/catalogMeta
 */
import React from 'react';
import {
  Sparkles,
  Carrot,
  Apple,
  Leaf,
  PackageOpen,
} from 'lucide-react';
import type { ProduceCategory } from '../types';

export type SortOption = 'freshest' | 'price_asc' | 'price_desc' | 'rating';
export type SmartBasketPresetId = 'weekly_veg' | 'high_protein' | 'zero_waste';

export interface CategoryTabMeta {
  id: ProduceCategory;
  shortLabel: string;
  labelKey: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface SmartPresetMeta {
  id: SmartBasketPresetId;
  label: string;
  subtitle: string;
  budgetInr: number;
}

/**
 * 6 Primary produce categories with assigned Lucide icons.
 */
export const CATEGORY_TABS: ReadonlyArray<CategoryTabMeta> = [
  { id: 'all', shortLabel: 'All Produce', labelKey: 'all', icon: Sparkles },
  { id: 'vegetables', shortLabel: 'Fresh Vegetables', labelKey: 'vegetables', icon: Carrot },
  { id: 'fruits', shortLabel: 'Crisp Fruits', labelKey: 'fruits', icon: Apple },
  { id: 'leafy', shortLabel: 'Leafy Greens', labelKey: 'leafy', icon: Leaf },
  { id: 'roots', shortLabel: 'Roots & Tubers', labelKey: 'roots', icon: Carrot },
  { id: 'bundles', shortLabel: 'Farm Bundles', labelKey: 'bundles', icon: PackageOpen },
];

/**
 * 3 One-click autonomous smart basket presets.
 */
export const SMART_PRESETS: ReadonlyArray<SmartPresetMeta> = [
  { id: 'weekly_veg', label: 'Weekly Veg Box ₹800', subtitle: 'Balanced society staples', budgetInr: 800 },
  { id: 'high_protein', label: 'High-Protein Farm Pack', subtitle: 'Leafy & root power', budgetInr: 450 },
  { id: 'zero_waste', label: 'Zero-Waste Flash Rescue', subtitle: 'Urgent same-day harvest', budgetInr: 250 },
];

/**
 * Default fallback budget for smart basket recommendations.
 */
export const DEFAULT_SMART_BASKET_BUDGET_INR = 250;

/**
 * Direct farm-to-consumer guaranteed minimum farmer share.
 */
export const MIN_DIRECT_FARMER_SHARE_PERCENT = 89;
