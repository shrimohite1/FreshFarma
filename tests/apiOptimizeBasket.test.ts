import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Request, Response } from 'express';
import handler, { fallbackGreedyIds, sanitizeCatalog } from '../api/optimize-basket';

function createMockResponse() {
  const res: Partial<Response> = {};
  res.statusCode = 200;
  res.status = vi.fn().mockImplementation((code: number) => {
    res.statusCode = code;
    return res;
  });
  res.json = vi.fn().mockImplementation((payload: unknown) => {
    (res as unknown as { data: unknown }).data = payload;
    return res;
  });
  return res as Response & { statusCode: number; data: unknown };
}

const sampleCatalog = [
  {
    id: 'prod-1',
    name: 'Desi Organic Tomatoes',
    category: 'vegetables',
    pricePerUnit: 35,
    shelfLifeDays: 2,
    currentStockKg: 50,
    rating: 4.8,
  },
  {
    id: 'prod-2',
    name: 'Hydroponic Spinach',
    category: 'leafy',
    pricePerUnit: 40,
    shelfLifeDays: 1,
    currentStockKg: 20,
    rating: 4.9,
  },
  {
    id: 'prod-3',
    name: 'Alphonso Mangoes',
    category: 'fruits',
    pricePerUnit: 180,
    shelfLifeDays: 5,
    currentStockKg: 10,
    rating: 5.0,
  },
];

describe('API Route /api/optimize-basket', () => {
  beforeEach(() => {
    delete process.env.GEMINI_API_KEY;
  });

  it('rejects non-POST HTTP methods with 405 Method Not Allowed', async () => {
    const req = {
      method: 'GET',
      headers: { 'content-type': 'application/json' },
      body: {},
    } as unknown as Request;
    const res = createMockResponse();

    await handler(req, res);
    expect(res.statusCode).toBe(405);
    expect(res.data).toEqual({ success: false, error: 'Method Not Allowed' });
  });

  it('rejects requests with missing or non-json Content-Type header with 400', async () => {
    const req = {
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: { catalog: sampleCatalog },
    } as unknown as Request;
    const res = createMockResponse();

    await handler(req, res);
    expect(res.statusCode).toBe(400);
    expect(res.data).toHaveProperty('error');
  });

  it('rejects oversized JSON request payloads exceeding 8 KB with 400', async () => {
    const hugePreference = 'X'.repeat(9000);
    const req = {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: { catalog: sampleCatalog, preference: hugePreference },
    } as unknown as Request;
    const res = createMockResponse();

    await handler(req, res);
    expect(res.statusCode).toBe(400);
  });

  it('rejects empty or malformed catalog arrays with 400', async () => {
    const req = {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: { catalog: [], budgetInr: 300 },
    } as unknown as Request;
    const res = createMockResponse();

    await handler(req, res);
    expect(res.statusCode).toBe(400);
    expect(res.data).toEqual({ success: false, error: 'Valid catalog items required' });
  });

  it('returns 200 with local greedy fallback when GEMINI_API_KEY is not configured', async () => {
    const req = {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: {
        catalog: sampleCatalog,
        budgetInr: 100,
        preference: 'Please call +91 98221 54321 for delivery',
      },
    } as unknown as Request;
    const res = createMockResponse();

    await handler(req, res);
    expect(res.statusCode).toBe(200);
    const body = res.data as { success: boolean; source: string; selectedIds: string[] };
    expect(body.success).toBe(true);
    expect(body.source).toBe('local_greedy');
    expect(body.selectedIds.length).toBeGreaterThan(0);
    expect(body.selectedIds).toContain('prod-2'); // lowest shelf life picked first
  });

  it('computes deterministic greedy allocation under budget correctly', () => {
    const ids = fallbackGreedyIds(sampleCatalog, 80);
    expect(ids).toContain('prod-2'); // 40
    expect(ids).toContain('prod-1'); // 35 (40 + 35 = 75 <= 80)
    expect(ids).not.toContain('prod-3'); // 180 > 80
  });

  it('sanitizes and strips invalid catalog items', () => {
    const invalid = [
      { id: 'ok', name: 'Carrot', pricePerUnit: 25 },
      { id: '', name: 'Empty ID', pricePerUnit: 10 },
      { id: 'free', name: 'Free item', pricePerUnit: 0 },
      null,
      undefined,
    ];
    const cleaned = sanitizeCatalog(invalid);
    expect(cleaned.length).toBe(1);
    expect(cleaned[0].id).toBe('ok');
  });
});
