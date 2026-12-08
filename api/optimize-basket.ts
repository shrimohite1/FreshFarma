import { GoogleGenAI } from '@google/genai';
import type { Request, Response } from 'express';

interface CatalogItemInput {
  id: string;
  name: string;
  category: string;
  pricePerUnit: number;
  shelfLifeDays: number;
  currentStockKg: number;
  rating: number;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey, httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } });
}

function fallbackGreedyIds(catalog: CatalogItemInput[], budgetInr: number): string[] {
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
 * Serverless / Express endpoint for autonomous smart basket optimization.
 * Uses server-side @google/genai with strict JSON schema and greedy fallback.
 */
export default async function handler(req: Request, res: Response): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ success: false, error: 'Method Not Allowed' });
    return;
  }

  const budgetInr = Math.max(50, Math.min(5000, Number(req.body?.budgetInr || 250)));
  const rawCatalog = Array.isArray(req.body?.catalog) ? (req.body.catalog as CatalogItemInput[]) : [];
  const preference = typeof req.body?.preference === 'string' ? req.body.preference.slice(0, 200) : '';

  if (rawCatalog.length === 0) {
    res.status(400).json({ success: false, error: 'Catalog items required' });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    const selectedIds = fallbackGreedyIds(rawCatalog, budgetInr);
    res.json({
      success: true,
      selectedIds,
      source: 'local_greedy',
      rationale: 'Computed via deterministic zero-waste greedy algorithm (offline mode).',
    });
    return;
  }

  try {
    const candidateSummary = rawCatalog
      .filter((c) => c.currentStockKg > 0)
      .slice(0, 30)
      .map((c) => `ID: ${c.id} | Name: ${c.name} | Price: ₹${c.pricePerUnit} | ShelfLife: ${c.shelfLifeDays}d | Stock: ${c.currentStockKg}kg`)
      .join('\n');

    const prompt = [
      'You are the FreshFarma Autonomous Spoilage-Shield & Smart Basket Optimizer.',
      `Budget: ₹${budgetInr} INR`,
      `User preference: ${preference || 'Balanced weekly essentials with minimal spoilage'}`,
      'Available Dawn Harvest Candidates:',
      candidateSummary,
      'Select 3 to 6 items that maximize freshness, prevent farm waste, and stay within budget.',
      'Respond ONLY with a JSON object containing "selectedIds" (array of valid string IDs) and "rationale" (1 concise sentence).',
    ].join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}') as { selectedIds?: string[]; rationale?: string };
    const validIds = Array.isArray(parsed.selectedIds)
      ? parsed.selectedIds.filter((id) => rawCatalog.some((c) => c.id === id))
      : [];

    if (validIds.length === 0) {
      const selectedIds = fallbackGreedyIds(rawCatalog, budgetInr);
      res.json({
        success: true,
        selectedIds,
        source: 'local_greedy',
        rationale: 'Greedy fallback applied after AI response validation.',
      });
      return;
    }

    res.json({
      success: true,
      selectedIds: validIds,
      source: 'gemini',
      model: 'gemini-2.5-flash',
      rationale: typeof parsed.rationale === 'string' ? parsed.rationale : 'AI optimized basket.',
    });
  } catch {
    const selectedIds = fallbackGreedyIds(rawCatalog, budgetInr);
    res.json({
      success: true,
      selectedIds,
      source: 'local_greedy',
      rationale: 'Deterministic greedy fallback applied.',
    });
  }
}
