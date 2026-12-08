import { GoogleGenAI } from '@google/genai';
import { Router } from 'express';
import type { Request, Response } from 'express';
import optimizeBasketHandler from '../../api/optimize-basket.ts';
import { generateLocalAiAdvice } from '../../src/utils/localFallback.ts';
import { computeAnalyticsSummary } from '../analytics.ts';
import { checkRateLimit, extractBearerToken, requireFarmerAuth, verifyToken } from '../auth.ts';
import { DEFAULT_SERVER_SETTINGS, db } from '../db.ts';
import { broadcastSSE, getActiveSseCount, registerSseClient, unregisterSseClient } from '../sse.ts';
import { validateAiAdviceRequest } from '../validators.ts';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey, httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } });
}

function handleHealth(_req: Request, res: Response): void {
  const mem = process.memoryUsage();
  res.json({
    status: 'healthy',
    service: 'FreshFarma Core Server',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    environment: process.env.NODE_ENV || 'development',
    connections: { activeSSEClients: getActiveSseCount() },
    database: {
      persistenceStatus: 'atomic_file_persisted',
      totalOrdersCount: db.orders.length,
      totalProduceCount: db.produce.length,
      societiesCount: db.societies.length,
      lastUpdated: db.lastUpdated,
    },
    memory: {
      rssMb: Math.round((mem.rss / 1024 / 1024) * 10) / 10,
      heapUsedMb: Math.round((mem.heapUsed / 1024 / 1024) * 10) / 10,
      heapTotalMb: Math.round((mem.heapTotal / 1024 / 1024) * 10) / 10,
    },
  });
}

function handleSseEvents(req: Request, res: Response): void {
  const ticket = typeof req.query.ticket === 'string' ? req.query.ticket : '';
  const isAdmin = Boolean(ticket && verifyToken(ticket, 'sse_ticket'));

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  registerSseClient(res, isAdmin);
  res.write(
    `event: connected\ndata: ${JSON.stringify({
      time: new Date().toISOString(),
      clientsCount: getActiveSseCount(),
      isAdmin,
      version: 2,
    })}\n\n`
  );
  req.on('close', () => unregisterSseClient(res));
}

function handleSync(req: Request, res: Response): void {
  const token = extractBearerToken(req);
  const isAdmin = Boolean(token && verifyToken(token, 'farmer_admin'));
  res.json({
    success: true,
    lastUpdated: db.lastUpdated,
    produce: db.produce,
    lots: db.lots,
    societies: db.societies,
    reviews: db.reviews,
    settings: db.settings,
    ...(isAdmin ? { orders: db.orders, complaints: db.complaints } : {}),
  });
}

async function handleSimulateLoad(req: Request, res: Response): Promise<void> {
  try {
    const customerCount = Math.min(1000, Math.max(10, Number(req.body?.count || 1000)));
    const concurrency = Math.min(100, Math.max(5, Number(req.body?.concurrency || 50)));
    const benchmark = await db.simulateConcurrentLoad(customerCount, concurrency);
    broadcastSSE('orders_reset', { orders: db.orders }, true);
    broadcastSSE('produce_updated', { type: 'batch_update', produce: db.produce });
    res.json({ success: true, benchmark });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Simulation failed' });
  }
}

async function handleRestore(req: Request, res: Response): Promise<void> {
  const backupData = req.body;
  if (!backupData || !Array.isArray(backupData.produce)) {
    res.status(400).json({ error: 'Invalid backup file format' });
    return;
  }
  if (Array.isArray(backupData.produce)) db.produce = backupData.produce;
  if (Array.isArray(backupData.lots)) db.lots = backupData.lots;
  if (Array.isArray(backupData.societies)) db.societies = backupData.societies;
  if (Array.isArray(backupData.orders)) db.orders = backupData.orders;
  if (Array.isArray(backupData.reviews)) db.reviews = backupData.reviews;
  if (Array.isArray(backupData.subscriptions)) db.subscriptions = backupData.subscriptions;
  if (Array.isArray(backupData.complaints)) db.complaints = backupData.complaints;
  if (backupData.settings) db.settings = { ...DEFAULT_SERVER_SETTINGS, ...backupData.settings };

  await db.flushToDisk();
  broadcastSSE('database_restored', { timestamp: new Date().toISOString() });
  res.json({ success: true, message: 'Database restored successfully from snapshot' });
}

async function handleAiAdvice(req: Request, res: Response): Promise<void> {
  const limit = checkRateLimit(`ai_advice:${String(req.ip || 'unknown')}`, 20, 60_000);
  if (!limit.allowed) {
    res.status(429).json({ success: false, error: `Rate limit reached. Retry in ${limit.retryAfterSeconds}s.` });
    return;
  }
  const { type, produceName, query } = validateAiAdviceRequest(req.body);
  const ai = getGeminiClient();
  if (!ai) {
    res.json({ success: true, ...generateLocalAiAdvice(type, produceName, query) });
    return;
  }
  try {
    const prompt = buildAgronomistPrompt(type, produceName, query);
    const response = await ai.models.generateContent({ model: 'gemini-2.5-flash', contents: prompt });
    const text = response.text?.trim();
    if (!text) {
      res.json({ success: true, ...generateLocalAiAdvice(type, produceName, query) });
      return;
    }
    res.json({ success: true, advice: text, source: 'gemini', model: 'gemini-2.5-flash' });
  } catch {
    res.json({ success: true, ...generateLocalAiAdvice(type, produceName, query) });
  }
}

function buildAgronomistPrompt(type: string, produceName: string, query: string): string {
  return [
    'You are an Agronomist and Hyperlocal Farm-to-Table Produce Advisor in India.',
    `Task Type: ${type}`,
    `Item: ${produceName}`,
    `Query: ${query}`,
    'Give concise, practical bullet points (<140 words) covering freshness retention, nutrition, and zero-waste guidance.',
  ].join('\n');
}

/**
 * Builds the Express router for health, SSE, analytics, sync, backup/restore, stress-test, and AI advice.
 */
export function createSystemRouter(): Router {
  const router = Router();
  router.get('/api/health', handleHealth);
  router.get('/healthz', handleHealth);
  router.get('/readyz', handleHealth);
  router.get('/api/events', handleSseEvents);
  router.get('/api/system/sync', handleSync);

  router.get('/api/analytics', requireFarmerAuth, (_req, res) => {
    res.json({ success: true, analytics: computeAnalyticsSummary(db.orders, db.produce, db.societies) });
  });

  router.get('/api/system/stats', (_req, res) => {
    const mem = process.memoryUsage();
    res.json({
      success: true,
      platform: process.platform,
      uptimeSeconds: Math.round(process.uptime()),
      activeSSEClients: getActiveSseCount(),
      ordersInDatabase: db.orders.length,
      produceItemsCount: db.produce.length,
      lastUpdated: db.lastUpdated,
      memory: { rssMb: Math.round((mem.rss / 1024 / 1024) * 10) / 10 },
    });
  });

  router.get('/api/system/backup', requireFarmerAuth, (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="freshfarma_backup_${Date.now()}.json"`);
    res.json(db.toSafeExportJSON());
  });

  router.post('/api/system/restore', requireFarmerAuth, handleRestore);
  router.post('/api/system/reset-all', requireFarmerAuth, (_req, res) => {
    db.resetToDefaults();
    broadcastSSE('database_restored', { timestamp: new Date().toISOString() });
    res.json({ success: true, message: 'All database tables restored to factory defaults' });
  });
  router.post('/api/system/simulate-load', requireFarmerAuth, handleSimulateLoad);
  router.post('/api/ai/advice', handleAiAdvice);
  router.post('/api/optimize-basket', optimizeBasketHandler);
  return router;
}
