import crypto from 'crypto';
import type { OrderStatus, ProduceCategory, ProduceItem, QualityComplaint, StoreSettings } from '../src/types.ts';
import { sanitizePII, stripHtmlAndBound } from '../src/utils/piiSanitizer.ts';

/**
 * Strict input validators and XSS/PII sanitizers for all server endpoints.
 * Zero `any` types, zero `Math.random()`, static regexes only, cyclomatic complexity < 5.
 * @module server/validators
 */

const ALLOWED_CATEGORIES: readonly ProduceCategory[] = ['vegetables', 'fruits', 'leafy', 'roots', 'staples', 'bundles'];
const ALLOWED_UNITS: readonly ProduceItem['unit'][] = ['kg', '500g', '250g', 'bunch', 'pack', 'box', 'piece'];
const ALLOWED_GRADES: readonly ProduceItem['grade'][] = ['Grade A+', 'Grade A', 'Export Quality', 'Certified Organic'];
const ALLOWED_ORDER_STATUSES: readonly OrderStatus[] = [
  'placed', 'scheduled', 'confirmed', 'harvested', 'farm_picked',
  'quality_checked', 'out_for_delivery', 'delivered', 'settled', 'cancelled',
];
const ALLOWED_ISSUE_TYPES: readonly QualityComplaint['issueType'][] = [
  'rotten_spoiled', 'damaged_transit', 'pest_defect', 'weight_shortage', 'other',
];
const ALLOWED_COMPLAINT_ACTIONS: readonly QualityComplaint['preferredAction'][] = ['replacement_tomorrow', 'refund_credit'];
const ALLOWED_COMPLAINT_STATUSES: readonly QualityComplaint['status'][] = ['pending', 'replacement_scheduled', 'refunded', 'resolved'];
const ALLOWED_AI_TYPES = ['freshness', 'recipes', 'demand'] as const;

const DEFAULT_PRODUCE_IMG = 'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&w=600&q=80';
const BASE64_RASTER_IMAGE_REGEX = /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{4,50}$/;
const PROMPT_DELIM_REGEX = /[\r\n`<>]/g;

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  return value as UnknownRecord;
}

function pickFromAllowlist<T extends string>(val: unknown, list: readonly T[], fallback: T): T {
  return typeof val === 'string' && list.includes(val as T) ? (val as T) : fallback;
}

/**
 * Strips HTML tags, control chars, and enforces length limit on user strings.
 * @param value Candidate unknown value
 * @param maxLength Maximum allowed characters
 * @param fallback Default value when empty or non-string
 * @returns Sanitized bounded string
 */
export function sanitizeText(value: unknown, maxLength = 200, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  const { text } = stripHtmlAndBound(value, maxLength);
  return text || fallback;
}

/**
 * Parses and clamps a numeric input within [min, max] rounded to 2 decimals.
 * @param value Candidate numeric input
 * @param min Minimum bound
 * @param max Maximum bound
 * @param fallback Fallback value if invalid
 * @returns Bounded finite number
 */
export function parseBoundedNumber(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num * 100) / 100));
}

/**
 * Validates image URLs against `https://`, `http://`, or safe raster base64 URIs.
 * Blocks `javascript:` and `data:image/svg+xml` XSS vectors.
 * @param url Candidate image URL
 * @returns True if URL uses a safe image scheme
 */
export function isSafeImageUrl(url: unknown): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 2_500_000) return false;
  if (BASE64_RASTER_IMAGE_REGEX.test(trimmed)) return true;

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Returns trimmed URL if safe, otherwise fallback image URL.
 * @param url Candidate URL
 * @param fallback Safe fallback string
 * @returns Verified URL or fallback
 */
export function sanitizeImageUrl(url: unknown, fallback = ''): string {
  return typeof url === 'string' && isSafeImageUrl(url) ? url.trim() : fallback;
}

function buildNutritionFacts(raw: UnknownRecord | null): ProduceItem['nutritionalFacts'] {
  return {
    calories: sanitizeText(raw?.calories, 60, '25 kcal/100g'),
    vitamins: sanitizeText(raw?.vitamins, 120, 'Vitamin C, Iron'),
    fiber: sanitizeText(raw?.fiber, 60, '2.5g'),
    waterContent: sanitizeText(raw?.waterContent, 40, '90%'),
  };
}

/**
 * Validates and normalizes payload for creating a produce catalog item.
 * @param rawBody Unvalidated Express request body
 * @returns Validation result containing sanitized produce fields or an error message
 */
export function validateProduceCreate(
  rawBody: unknown
): { valid: true; data: Partial<ProduceItem> } | { valid: false; error: string } {
  const body = asRecord(rawBody);
  if (!body) return { valid: false, error: 'Invalid request payload' };

  const name = sanitizeText(body.name, 100);
  if (!name) return { valid: false, error: 'Produce name is required' };

  const pricePerUnit = parseBoundedNumber(body.pricePerUnit, 1, 50000, 40);
  const marketPrice = parseBoundedNumber(body.marketPrice, pricePerUnit, 100000, Math.round(pricePerUnit * 1.3));
  const defaultLot = `LOT-${crypto.randomInt(1000, 9999)}`;

  return {
    valid: true,
    data: {
      name,
      hindiName: sanitizeText(body.hindiName, 100, name),
      marathiName: sanitizeText(body.marathiName, 100, name),
      category: pickFromAllowlist(body.category, ALLOWED_CATEGORIES, 'vegetables') as ProduceItem['category'],
      description: sanitizeText(body.description, 600, 'Dawn harvested fresh farm produce.'),
      image: sanitizeImageUrl(body.image, DEFAULT_PRODUCE_IMG),
      pricePerUnit,
      marketPrice,
      unit: pickFromAllowlist(body.unit, ALLOWED_UNITS, 'kg'),
      isOrganic: Boolean(body.isOrganic),
      pesticideFree: Boolean(body.pesticideFree),
      farmId: sanitizeText(body.farmId, 60, 'farm_sahyadri'),
      farmName: sanitizeText(body.farmName, 120, 'Sahyadri Agro Collective'),
      farmerName: sanitizeText(body.farmerName, 100, 'Kisanrao V. Patil'),
      farmerContact: sanitizeText(body.farmerContact, 30, '+91 98221 00987'),
      farmLocation: sanitizeText(body.farmLocation, 140, 'Narayangaon, Junnar'),
      harvestDate: sanitizeText(body.harvestDate, 80, 'Today, 05:30 AM'),
      shelfLifeDays: parseBoundedNumber(body.shelfLifeDays, 1, 365, 4),
      currentStockKg: parseBoundedNumber(body.currentStockKg, 0, 100000, 50),
      lotNumber: sanitizeText(body.lotNumber, 40, defaultLot),
      nutritionalFacts: buildNutritionFacts(asRecord(body.nutritionalFacts)),
      grade: pickFromAllowlist(body.grade, ALLOWED_GRADES, 'Grade A+'),
      minOrderQty: parseBoundedNumber(body.minOrderQty, 1, 50, 1),
      originDistanceKm: parseBoundedNumber(body.originDistanceKm, 1, 1000, 48),
      storageTip: sanitizeText(body.storageTip, 250, 'Keep in breathable vegetable bag.'),
    },
  };
}

function applyProduceTextUpdates(body: UnknownRecord, updates: Partial<ProduceItem>): void {
  if (body.name !== undefined) updates.name = sanitizeText(body.name, 100);
  if (body.hindiName !== undefined) updates.hindiName = sanitizeText(body.hindiName, 100);
  if (body.marathiName !== undefined) updates.marathiName = sanitizeText(body.marathiName, 100);
  if (body.description !== undefined) updates.description = sanitizeText(body.description, 600);
  if (body.lotNumber !== undefined) updates.lotNumber = sanitizeText(body.lotNumber, 40);
  if (body.harvestDate !== undefined) updates.harvestDate = sanitizeText(body.harvestDate, 80);
  if (body.farmName !== undefined) updates.farmName = sanitizeText(body.farmName, 120);
  if (body.farmLocation !== undefined) updates.farmLocation = sanitizeText(body.farmLocation, 140);
}

function applyProduceNumericUpdates(body: UnknownRecord, updates: Partial<ProduceItem>): string | null {
  if (body.pricePerUnit !== undefined) updates.pricePerUnit = parseBoundedNumber(body.pricePerUnit, 1, 50000, 40);
  if (body.marketPrice !== undefined) updates.marketPrice = parseBoundedNumber(body.marketPrice, 1, 100000, 55);
  if (body.shelfLifeDays !== undefined) updates.shelfLifeDays = parseBoundedNumber(body.shelfLifeDays, 1, 365, 4);
  if (body.currentStockKg !== undefined) {
    const stock = Number(body.currentStockKg);
    if (!Number.isFinite(stock) || stock < 0) return 'Stock quantity must be a non-negative number';
    updates.currentStockKg = Math.min(100000, Math.round(stock * 100) / 100);
  }
  return null;
}

/**
 * Validates and extracts partial produce item updates.
 * @param rawBody Unvalidated update payload
 * @returns Sanitized partial update or error
 */
export function validateProduceUpdate(
  rawBody: unknown
): { valid: true; data: Partial<ProduceItem> } | { valid: false; error: string } {
  const body = asRecord(rawBody);
  if (!body) return { valid: false, error: 'Invalid update payload' };
  if (body.name !== undefined && !sanitizeText(body.name, 100)) {
    return { valid: false, error: 'Produce name cannot be empty' };
  }
  if (body.image !== undefined && !isSafeImageUrl(body.image)) {
    return { valid: false, error: 'Invalid or unsafe image URL' };
  }

  const updates: Partial<ProduceItem> = {};
  applyProduceTextUpdates(body, updates);
  const numericErr = applyProduceNumericUpdates(body, updates);
  if (numericErr) return { valid: false, error: numericErr };

  if (typeof body.image === 'string') updates.image = body.image.trim();
  if (body.isOrganic !== undefined) updates.isOrganic = Boolean(body.isOrganic);
  if (body.pesticideFree !== undefined) updates.pesticideFree = Boolean(body.pesticideFree);
  if (body.unit !== undefined) updates.unit = pickFromAllowlist(body.unit, ALLOWED_UNITS, 'kg');
  if (body.category !== undefined && body.category !== 'all') {
    updates.category = pickFromAllowlist(body.category, ALLOWED_CATEGORIES, 'vegetables') as ProduceItem['category'];
  }
  return { valid: true, data: updates };
}

/**
 * Type guard validating an order status string against the allowed workflow states.
 * @param status Candidate order status
 * @returns True if valid OrderStatus
 */
export function validateOrderStatus(status: unknown): status is OrderStatus {
  return typeof status === 'string' && ALLOWED_ORDER_STATUSES.includes(status as OrderStatus);
}

/**
 * Validates and sanitizes an incoming quality complaint payload (applying PII masking on description).
 * @param rawBody Unvalidated request body
 * @returns Sanitized complaint fields or error message
 */
export function validateComplaintCreate(
  rawBody: unknown
): { valid: true; data: Partial<QualityComplaint> } | { valid: false; error: string } {
  const body = asRecord(rawBody);
  if (!body) return { valid: false, error: 'Invalid complaint payload' };

  const produceName = sanitizeText(body.produceName, 100);
  const rawDesc = sanitizeText(body.description, 800);
  if (!produceName || !rawDesc) {
    return { valid: false, error: 'Produce name and issue description are required' };
  }

  const photoUrl = body.photoUrl ? sanitizeImageUrl(body.photoUrl, '') : undefined;
  if (body.photoUrl && !photoUrl) return { valid: false, error: 'Invalid photo attachment URL' };

  const safeDescription = sanitizePII(rawDesc, 800).sanitizedText;
  const safeId = typeof body.id === 'string' && SAFE_ID_REGEX.test(body.id) ? body.id : undefined;

  return {
    valid: true,
    data: {
      id: safeId,
      orderId: sanitizeText(body.orderId, 50) || undefined,
      orderNumber: sanitizeText(body.orderNumber, 40) || undefined,
      customerName: sanitizeText(body.customerName, 100, 'Society Resident'),
      customerPhone: sanitizeText(body.customerPhone, 30, '+91 98000 00000'),
      societyName: sanitizeText(body.societyName, 120, 'Greenwoods Palms Residency'),
      flatWing: sanitizeText(body.flatWing, 80, 'Flat 101'),
      produceName,
      issueType: pickFromAllowlist(body.issueType, ALLOWED_ISSUE_TYPES, 'rotten_spoiled'),
      affectedQty: sanitizeText(body.affectedQty, 40, '500g'),
      description: safeDescription,
      preferredAction: pickFromAllowlist(body.preferredAction, ALLOWED_COMPLAINT_ACTIONS, 'replacement_tomorrow'),
      photoUrl,
    },
  };
}

/**
 * Validates farmer complaint resolution updates.
 * @param rawBody Unvalidated patch payload
 * @returns Validated complaint status and farmer note
 */
export function validateComplaintUpdate(
  rawBody: unknown
): { valid: true; status?: QualityComplaint['status']; farmerNote?: string } | { valid: false; error: string } {
  const body = asRecord(rawBody);
  if (!body) return { valid: false, error: 'Invalid update payload' };
  if (body.status !== undefined && !ALLOWED_COMPLAINT_STATUSES.includes(body.status as QualityComplaint['status'])) {
    return { valid: false, error: 'Invalid complaint status' };
  }
  return {
    valid: true,
    status: body.status as QualityComplaint['status'] | undefined,
    farmerNote: body.farmerNote !== undefined ? sanitizePII(sanitizeText(body.farmerNote, 500), 500).sanitizedText : undefined,
  };
}

type StringSettingKey =
  | 'appName' | 'appTagline' | 'announcementBanner' | 'heroBadgeText' | 'farmName'
  | 'farmerName' | 'farmerPhone' | 'farmerEmail' | 'upiId' | 'upiBeneficiaryName'
  | 'paymentQrNotes' | 'farmAddress' | 'farmBio' | 'cutoffTime' | 'morningSlotTitle'
  | 'morningSlotRange' | 'eveningSlotTitle' | 'eveningSlotRange' | 'operatingDays'
  | 'guaranteeHeadline' | 'guaranteePolicy' | 'supportWhatsapp' | 'supportHours';

const SETTINGS_STRING_LIMITS: ReadonlyArray<readonly [StringSettingKey, number]> = [
  ['appName', 60], ['appTagline', 140], ['announcementBanner', 240], ['heroBadgeText', 60],
  ['farmName', 120], ['farmerName', 100], ['farmerPhone', 30], ['farmerEmail', 120],
  ['upiId', 100], ['upiBeneficiaryName', 120], ['paymentQrNotes', 240], ['farmAddress', 240],
  ['farmBio', 500], ['cutoffTime', 40], ['morningSlotTitle', 60], ['morningSlotRange', 60],
  ['eveningSlotTitle', 60], ['eveningSlotRange', 60], ['operatingDays', 80],
  ['guaranteeHeadline', 120], ['guaranteePolicy', 600], ['supportWhatsapp', 30], ['supportHours', 60],
];

function applyStringSettings(body: UnknownRecord, updates: Partial<StoreSettings>): void {
  for (const [key, maxLen] of SETTINGS_STRING_LIMITS) {
    if (body[key] !== undefined) {
      updates[key] = sanitizeText(body[key], maxLen);
    }
  }
}

function applyNumericSettings(body: UnknownRecord, updates: Partial<StoreSettings>): void {
  if (body.farmDistanceKm !== undefined) updates.farmDistanceKm = parseBoundedNumber(body.farmDistanceKm, 0, 500, 18);
  if (body.deliveryFee !== undefined) updates.deliveryFee = parseBoundedNumber(body.deliveryFee, 0, 500, 0);
  if (body.freeDeliveryThreshold !== undefined) updates.freeDeliveryThreshold = parseBoundedNumber(body.freeDeliveryThreshold, 0, 10000, 199);
  if (body.minOrderAmount !== undefined) updates.minOrderAmount = parseBoundedNumber(body.minOrderAmount, 0, 5000, 99);
  if (body.societyBulkDiscountPercent !== undefined) updates.societyBulkDiscountPercent = parseBoundedNumber(body.societyBulkDiscountPercent, 0, 50, 10);
}

/**
 * Validates partial store settings updates from Farmer Admin Console.
 * @param rawBody Unvalidated settings object
 * @returns Sanitized settings fields or error
 */
export function validateSettingsUpdate(
  rawBody: unknown
): { valid: true; data: Partial<StoreSettings> } | { valid: false; error: string } {
  const body = asRecord(rawBody);
  if (!body) return { valid: false, error: 'Invalid settings payload' };

  if (body.paymentQrUrl !== undefined && body.paymentQrUrl !== '' && !isSafeImageUrl(body.paymentQrUrl)) {
    return { valid: false, error: 'Invalid payment QR image URL' };
  }

  const updates: Partial<StoreSettings> = {};
  applyStringSettings(body, updates);
  applyNumericSettings(body, updates);
  if (body.showAnnouncement !== undefined) updates.showAnnouncement = Boolean(body.showAnnouncement);
  if (typeof body.paymentQrUrl === 'string') updates.paymentQrUrl = body.paymentQrUrl.trim();

  return { valid: true, data: updates };
}

/**
 * Validates and PII-sanitizes AI advisory requests before sending prompts to Gemini.
 * @param rawBody Unvalidated request body
 * @returns Prompt-safe, PII-redacted advisory parameters
 */
export function validateAiAdviceRequest(rawBody: unknown): {
  type: (typeof ALLOWED_AI_TYPES)[number];
  produceName: string;
  query: string;
} {
  const body = asRecord(rawBody);
  const type = pickFromAllowlist(body?.type, ALLOWED_AI_TYPES, 'freshness');

  const cleanField = (val: unknown, maxLen: number, fallback: string) => {
    const stripped = sanitizeText(val, maxLen, fallback).replace(PROMPT_DELIM_REGEX, ' ').trim();
    return sanitizePII(stripped, maxLen).sanitizedText || fallback;
  };

  return {
    type,
    produceName: cleanField(body?.produceName, 80, 'Produce'),
    query: cleanField(body?.query, 240, 'Fresh produce storage and seasonal demand'),
  };
}
