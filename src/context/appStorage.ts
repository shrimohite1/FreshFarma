import type { Order, StoreSettings } from '../types';
import { DEFAULT_STORE_SETTINGS, STORAGE_KEYS } from './defaultSettings';

/**
 * Safe browser storage persistence helpers and O(N) order collection utilities.
 * @module context/appStorage
 */

/**
 * Safely parses JSON from localStorage with a typed fallback.
 * @param key Storage key name
 * @param fallback Default value when missing or malformed
 * @returns Parsed value or fallback
 */
export function readStorageJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Safely writes JSON data to localStorage without throwing on quota errors.
 * @param key Storage key name
 * @param value Serializable value
 */
export function writeStorageJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota or private mode restriction ignored
  }
}

/**
 * Removes one or more keys from localStorage safely.
 * @param keys Keys to clear
 */
export function removeStorageKeys(keys: readonly string[]): void {
  for (const key of keys) {
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage access errors
    }
  }
}

/**
 * Deduplicates an array of orders by order ID while preserving the first occurrence.
 * Runs in O(N) time using a Set.
 * @param orderList Input list of orders
 * @returns Deduplicated array of valid orders
 */
export function deduplicateOrders(orderList: readonly Order[]): Order[] {
  const seen = new Set<string>();
  const result: Order[] = [];
  for (const order of orderList) {
    if (!order || !order.id || seen.has(order.id)) continue;
    seen.add(order.id);
    result.push(order);
  }
  return result;
}

/**
 * Upserts a single order into an immutable copy of an order array.
 * @param orderList Existing order array
 * @param order Incoming order update
 * @returns New array with order updated or prepended
 */
export function upsertOrderInList(orderList: readonly Order[], order: Order): Order[] {
  const index = orderList.findIndex((o) => o.id === order.id);
  if (index >= 0) {
    const next = [...orderList];
    next[index] = { ...next[index], ...order };
    return next;
  }
  return [order, ...orderList];
}

/**
 * Loads normalized storefront settings from localStorage merged onto factory defaults.
 * @returns Merged StoreSettings object
 */
export function loadNormalizedStoreSettings(): StoreSettings {
  const parsed = readStorageJson<Partial<StoreSettings> | null>(STORAGE_KEYS.STORE_SETTINGS, null);
  if (!parsed) return DEFAULT_STORE_SETTINGS;

  const normalized: Partial<StoreSettings> = { ...parsed };
  if (normalized.appName === 'Harvester' || normalized.appName === 'FarmFresh' || !normalized.appName) {
    normalized.appName = 'FreshFarma';
  }
  if (
    normalized.heroBadgeText &&
    (normalized.heroBadgeText.includes('Same-Day') || normalized.heroBadgeText.includes('same day'))
  ) {
    normalized.heroBadgeText = 'Direct Society Delivery';
  }
  if (normalized.morningSlotTitle && normalized.morningSlotTitle.includes('Morning Fresh')) {
    normalized.morningSlotTitle = 'Morning Slot';
  }
  return { ...DEFAULT_STORE_SETTINGS, ...normalized };
}
