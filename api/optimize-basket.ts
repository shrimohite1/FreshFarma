/**
 * Serverless / Express endpoint for autonomous smart basket optimization.
 * Hardened with PII firewall, payload size guards, schema validation, and offline greedy fallback.
 * @module api/optimize-basket
 */
import { GoogleGenAI } from '@google/genai';
import type { Request, Response } from 'express';
import { sanitizePII } from '../src/utils/piiSanitizer';
import { MAX_REQUEST_PAYLOAD_BYTES } from '../src/constants/appConfig';

export interface CatalogItemInput {
  id: string;
  name: string;
  category: string;
  pricePerUnit: number;
  shelfLifeDays: number;
  currentStockKg: number;
  rating: number;
}

/**
 * Validates request method, content-type, and payload size bounds.
 * @param req Express request
 * @returns Error string if invalid, or null if valid
 */
export function validateRequestHeaders(req: Request): string | null {
  if (req.method !== 'POST') {
    return 'METHOD_NOT_ALLOWED';
  }
  const contentType = req.headers['content-type'] || '';
  if (!contentType.includes('application/json')) {
    return 'INVALID_CONTENT_TYPE';
  }
  const payloadLength = JSON.stringify(req.body || {}).length;
  if (payloadLength > MAX_REQUEST_PAYLOAD_BYTES) {
    return 'PAYLOAD_TOO_LARGE';
  }
  return null;
}

/**
 * Validates and filters catalog produce items to safe numeric bounds.
 * @param raw Array of untrusted catalog objects
 * @returns Clean array of valid CatalogItemInput
 */
export function sanitizeCatalog(raw: unknown): CatalogItemInput[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is CatalogItemInput => {
      return (
        typeof item?.id === 'string' &&
        typeof item?.name === 'string' &&
        typeof item?.pricePerUnit === 'number' &&
        item.pricePerUnit > 0 &&
        item.id.trim().length > 0
      );
    })
    .slice(0, 50);
}

/**
 * Computes deterministic zero-waste greedy basket allocation offline.
 * @param catalog Valid produce catalog items
 * @param budgetInr Budget cap in INR
 * @returns Array of selected produce item IDs
 */
export function fallbackGreedyIds(catalog: CatalogItemInput[], budgetInr: number): string[] {
  const budgetPaise = Math.max(0, Math.round(budgetInr * 100));
  const sorted = [...catalog]
    .filter((item) => item.currentStockKg > 0 && item.pricePerUnit > 0)
    .sort((a, b) => a.shelfLifeDays - b.shelfLifeDays || b.rating - a.rating);

  const selectedIds: string[] = [];
  let runningPaise = 0;

  for (const item of sorted) {
    const itemPaise = Math.round(item.pricePerUnit * 100);
    if (runningPaise + itemPaise <= budgetPaise && selectedIds.length < 6) {
      selectedIds.push(item.id);
      runningPaise += itemPaise;
    }
  }
  return selectedIds;
}

/**
 * Instantiates the GoogleGenAI client if GEMINI_API_KEY is present.
 * @returns GoogleGenAI instance or null
 */
function getGenAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey, httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } });
}

/**
 * Generates prompt contents for Gemini optimization model.
 * @param budgetInr Rupee budget
 * @param preference Sanitized user preference
 * @param catalog Produce catalog
 * @returns Prompt string
 */
function buildOptimizationPrompt(budgetInr: number, preference: string, catalog: CatalogItemInput[]): string {
  const summary = catalog
    .filter((c) => c.currentStockKg > 0)
    .slice(0, 30)
    .map((c) => `ID: ${c.id} | Name: ${c.name} | Price: ₹${c.pricePerUnit} | ShelfLife: ${c.shelfLifeDays}d | Stock: ${c.currentStockKg}kg`)
    .join('\n');

  return [
    'You are FreshFarma Autonomous Spoilage-Shield & Smart Basket Optimizer.',
    `Budget: ₹${budgetInr} INR`,
    `User preference: ${preference || 'Balanced weekly essentials with minimal spoilage'}`,
    'Available Dawn Harvest Candidates:',
    summary,
    'Select 3 to 6 items that maximize freshness, prevent farm waste, and stay within budget.',
    'Respond ONLY with a JSON object containing "selectedIds" (array of valid string IDs) and "rationale" (1 concise sentence).',
  ].join('\n');
}

/**
 * Primary HTTP API route handler for /api/optimize-basket.
 * @param req Express request
 * @param res Express response
 */
export default async function handler(req: Request, res: Response): Promise<void> {
  const headerError = validateRequestHeaders(req);
  if (headerError === 'METHOD_NOT_ALLOWED') {
    res.status(405).json({ success: false, error: 'Method Not Allowed' });
    return;
  }
  if (headerError) {
    res.status(400).json({ success: false, error: 'Bad Request: Invalid format or size' });
    return;
  }

  const catalog = sanitizeCatalog(req.body?.catalog);
  if (catalog.length === 0) {
    res.status(400).json({ success: false, error: 'Valid catalog items required' });
    return;
  }

  const budgetInr = Math.max(50, Math.min(5000, Number(req.body?.budgetInr) || 250));
  const rawPref = typeof req.body?.preference === 'string' ? req.body.preference : '';
  const sanitizedPref = sanitizePII(rawPref, 200).sanitizedText;

  const ai = getGenAI();
  if (!ai) {
    res.json({
      success: true,
      selectedIds: fallbackGreedyIds(catalog, budgetInr),
      source: 'local_greedy',
      rationale: 'Deterministic greedy allocation (offline mode).',
    });
    return;
  }

  try {
    const prompt = buildOptimizationPrompt(budgetInr, sanitizedPref, catalog);
    const result = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });
    const parsed = JSON.parse(result.text || '{}') as { selectedIds?: string[]; rationale?: string };
    const validIds = (parsed.selectedIds || []).filter((id) => catalog.some((c) => c.id === id));
    res.json({
      success: true,
      selectedIds: validIds.length > 0 ? validIds : fallbackGreedyIds(catalog, budgetInr),
      source: validIds.length > 0 ? 'gemini' : 'local_greedy',
      model: validIds.length > 0 ? 'gemini-2.5-flash' : undefined,
      rationale: parsed.rationale || 'Freshness prioritized basket.',
    });
  } catch {
    res.json({
      success: true,
      selectedIds: fallbackGreedyIds(catalog, budgetInr),
      source: 'local_greedy',
      rationale: 'Fallback greedy algorithm applied.',
    });
  }
}
