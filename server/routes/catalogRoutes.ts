import crypto from 'crypto';
import { Router } from 'express';
import type { Request, Response } from 'express';
import type { HarvestLot, ProduceItem } from '../../src/types.ts';
import { requireFarmerAuth } from '../auth.ts';
import { db } from '../db.ts';
import { broadcastSSE } from '../sse.ts';
import { sanitizeText, validateProduceCreate, validateProduceUpdate } from '../validators.ts';

function handleCreateProduce(req: Request, res: Response): void {
  const validation = validateProduceCreate(req.body);
  if (!validation.valid) {
    res.status(400).json({ success: false, error: validation.error });
    return;
  }
  const newItem: ProduceItem = {
    ...(validation.data as ProduceItem),
    id: `prod_${Date.now()}_${crypto.randomUUID().slice(0, 6)}`,
    rating: 5.0,
    reviewsCount: 0,
  };
  db.produce.unshift(newItem);
  db.scheduleSave(50);
  broadcastSSE('produce_updated', { type: 'create', produce: newItem });
  res.json({ success: true, produce: newItem });
}

function handleUpdateProduce(req: Request, res: Response): void {
  const index = db.produce.findIndex((p) => p.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ success: false, error: 'Produce item not found' });
    return;
  }
  const validation = validateProduceUpdate(req.body);
  if (!validation.valid) {
    res.status(400).json({ success: false, error: validation.error });
    return;
  }
  db.produce[index] = { ...db.produce[index], ...validation.data };
  db.scheduleSave(50);
  broadcastSSE('produce_updated', { type: 'update', produce: db.produce[index] });
  res.json({ success: true, produce: db.produce[index] });
}

function handleResetProduce(_req: Request, res: Response): void {
  db.resetProduceOnly();
  broadcastSSE('produce_updated', { type: 'batch_update', produce: db.produce });
  broadcastSSE('lot_created', { lots: db.lots });
  res.json({ success: true, produce: db.produce, lots: db.lots });
}

function handleCreateLot(req: Request, res: Response): void {
  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
  const lotNumber = sanitizeText(body.lotNumber, 40, `LOT-${crypto.randomInt(1000, 9999)}`);
  const initialStockKg = Math.max(0, Math.min(100000, Number(body.initialStockKg || 0)));

  const newLot: HarvestLot = {
    id: `lot_${Date.now()}_${crypto.randomUUID().slice(0, 6)}`,
    produceId: sanitizeText(body.produceId, 60),
    produceName: sanitizeText(body.produceName, 100, 'Farm Harvest'),
    lotNumber,
    harvestDate: sanitizeText(body.harvestDate, 40, new Date().toISOString().split('T')[0]),
    harvestTime: sanitizeText(body.harvestTime, 30, '06:00 AM'),
    initialStockKg,
    remainingStockKg: initialStockKg,
    unitPrice: Math.max(1, Number(body.unitPrice || 40)),
    farmName: sanitizeText(body.farmName, 120, db.settings.farmName),
    farmLocation: sanitizeText(body.farmLocation, 140, db.settings.farmAddress),
    organicCertNo: sanitizeText(body.organicCertNo, 60) || undefined,
    qrVerificationCode: `QR-VERIFY-${lotNumber}`,
    qualityScore: Math.max(1, Math.min(100, Number(body.qualityScore || 98))),
    status: 'active',
    notes: sanitizeText(body.notes, 300) || undefined,
  };

  db.lots.unshift(newLot);
  applyLotToProduce(newLot);
  db.scheduleSave(50);
  broadcastSSE('lot_created', { lot: newLot });
  res.json({ success: true, lot: newLot });
}

function applyLotToProduce(lot: HarvestLot): void {
  const prod = db.produce.find((p) => p.id === lot.produceId);
  if (!prod) return;
  prod.currentStockKg = Math.round((prod.currentStockKg + lot.initialStockKg) * 100) / 100;
  prod.lotNumber = lot.lotNumber;
  prod.harvestDate = `Today, ${lot.harvestTime}`;
  prod.farmLocation = lot.farmLocation || prod.farmLocation;
  broadcastSSE('produce_updated', { type: 'update', produce: prod });
}

/**
 * Builds the Express router for produce catalog, harvest lots, and societies.
 */
export function createCatalogRouter(): Router {
  const router = Router();
  router.get('/api/produce', (_req, res) => res.json({ success: true, produce: db.produce }));
  router.post('/api/produce', requireFarmerAuth, handleCreateProduce);
  router.put('/api/produce/:id', requireFarmerAuth, handleUpdateProduce);
  router.post('/api/produce/reset', requireFarmerAuth, handleResetProduce);

  router.get('/api/lots', (_req, res) => res.json({ success: true, lots: db.lots }));
  router.post('/api/lots', requireFarmerAuth, handleCreateLot);

  router.get('/api/societies', (_req, res) => res.json({ success: true, societies: db.societies }));
  return router;
}
