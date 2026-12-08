import crypto from 'crypto';
import { Router } from 'express';
import type { Request, Response } from 'express';
import type { CustomerReview, QualityComplaint, RecurringSubscription } from '../../src/types.ts';
import { sanitizePII } from '../../src/utils/piiSanitizer.ts';
import { requireFarmerAuth } from '../auth.ts';
import { DEFAULT_SERVER_SETTINGS, db } from '../db.ts';
import { broadcastSSE } from '../sse.ts';
import {
  parseBoundedNumber,
  sanitizeText,
  validateComplaintCreate,
  validateComplaintUpdate,
  validateSettingsUpdate,
} from '../validators.ts';

function handleCreateComplaint(req: Request, res: Response): void {
  const validation = validateComplaintCreate(req.body);
  if (!validation.valid) {
    res.status(400).json({ success: false, error: validation.error });
    return;
  }
  const newComp: QualityComplaint = {
    ...(validation.data as QualityComplaint),
    id: validation.data.id || `comp_${Date.now()}_${crypto.randomUUID().slice(0, 6)}`,
    ticketNumber: `REP-${crypto.randomInt(1000, 9999)}`,
    createdAt: 'Just now',
    status: 'pending',
  };
  db.complaints.unshift(newComp);
  db.scheduleSave(50);
  broadcastSSE('complaint_created', { complaint: newComp }, true);
  res.json({ success: true, complaint: newComp });
}

function handleUpdateComplaint(req: Request, res: Response): void {
  const comp = db.complaints.find((c) => c.id === req.params.id);
  if (!comp) {
    res.status(404).json({ success: false, error: 'Complaint not found' });
    return;
  }
  const validation = validateComplaintUpdate(req.body);
  if (!validation.valid) {
    res.status(400).json({ success: false, error: validation.error });
    return;
  }
  if (validation.status) comp.status = validation.status;
  if (validation.farmerNote !== undefined) comp.farmerNote = validation.farmerNote;
  db.scheduleSave(50);
  broadcastSSE('complaint_updated', { complaint: comp }, true);
  res.json({ success: true, complaint: comp });
}

function handleUpdateSettings(req: Request, res: Response): void {
  const validation = validateSettingsUpdate(req.body);
  if (!validation.valid) {
    res.status(400).json({ success: false, error: validation.error });
    return;
  }
  db.settings = { ...db.settings, ...validation.data };
  db.scheduleSave(50);
  broadcastSSE('settings_updated', { settings: db.settings });
  res.json({ success: true, settings: db.settings });
}

function handleCreateReview(req: Request, res: Response): void {
  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
  const rawComment = sanitizeText(body.comment, 600);
  if (!rawComment) {
    res.status(400).json({ success: false, error: 'Review comment is required' });
    return;
  }

  const newReview: CustomerReview = {
    id: `rev_${Date.now()}_${crypto.randomUUID().slice(0, 6)}`,
    produceId: sanitizeText(body.produceId, 60),
    produceName: sanitizeText(body.produceName, 100, 'Produce'),
    authorName: sanitizeText(body.authorName, 80, 'Society Resident'),
    societyName: sanitizeText(body.societyName, 100, 'Greenwoods Palms'),
    rating: parseBoundedNumber(body.rating, 1, 5, 5),
    freshnessScore: parseBoundedNumber(body.freshnessScore, 1, 5, 5),
    date: 'Just now',
    comment: sanitizePII(rawComment, 600).sanitizedText,
    verifiedBuyer: true,
  };
  db.reviews.unshift(newReview);

  const prod = db.produce.find((p) => p.id === newReview.produceId);
  if (prod) {
    prod.reviewsCount += 1;
    prod.rating = Math.round(((prod.rating * (prod.reviewsCount - 1) + newReview.rating) / prod.reviewsCount) * 10) / 10;
  }
  db.scheduleSave(50);
  broadcastSSE('review_added', { review: newReview, produce: prod });
  res.json({ success: true, review: newReview });
}

function handleCreateSubscription(req: Request, res: Response): void {
  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
  const newSub: RecurringSubscription = {
    id: `sub_${Date.now()}_${crypto.randomUUID().slice(0, 6)}`,
    userId: sanitizeText(body.userId, 60, 'resident'),
    userName: sanitizeText(body.userName, 80, 'Society Resident'),
    societyId: sanitizeText(body.societyId, 60, 'soc_1'),
    societyName: sanitizeText(body.societyName, 120, 'Greenwoods Palms Residency'),
    flatWing: sanitizeText(body.flatWing, 80, 'Flat 101'),
    basketTitle: sanitizeText(body.basketTitle, 100, 'Custom Fresh Basket'),
    frequency: body.frequency === 'daily' || body.frequency === 'alternate_days' || body.frequency === 'weekly' ? body.frequency : 'twice_weekly',
    selectedDays: Array.isArray(body.selectedDays) ? body.selectedDays.map((d) => sanitizeText(d, 10)).slice(0, 7) : ['Mon', 'Thu'],
    preferredSlotId: sanitizeText(body.preferredSlotId, 40, 'slot_morning'),
    items: Array.isArray(body.items) ? (body.items as RecurringSubscription['items']) : [],
    totalPerDrop: parseBoundedNumber(body.totalPerDrop, 0, 50000, 0),
    nextDeliveryDate: sanitizeText(body.nextDeliveryDate, 40, 'Tomorrow Morning'),
    status: 'active',
    createdAt: new Date().toISOString().split('T')[0],
  };
  db.subscriptions.unshift(newSub);
  db.scheduleSave(50);
  res.json({ success: true, subscription: newSub });
}

function handleToggleSubscription(req: Request, res: Response): void {
  const sub = db.subscriptions.find((s) => s.id === req.params.id);
  if (!sub) {
    res.status(404).json({ success: false, error: 'Subscription not found' });
    return;
  }
  sub.status = sub.status === 'active' ? 'paused' : 'active';
  db.scheduleSave(50);
  res.json({ success: true, subscription: sub });
}

function handleDeleteSubscription(req: Request, res: Response): void {
  const idx = db.subscriptions.findIndex((s) => s.id === req.params.id);
  if (idx < 0) {
    res.status(404).json({ success: false, error: 'Subscription not found' });
    return;
  }
  db.subscriptions.splice(idx, 1);
  db.scheduleSave(50);
  res.json({ success: true, subscriptionId: req.params.id });
}

/**
 * Builds the Express router for complaints, store settings, reviews, and subscriptions.
 */
export function createCommunityRouter(): Router {
  const router = Router();
  router.get('/api/complaints', requireFarmerAuth, (_req, res) => res.json({ success: true, complaints: db.complaints }));
  router.post('/api/complaints', handleCreateComplaint);
  router.patch('/api/complaints/:id', requireFarmerAuth, handleUpdateComplaint);
  router.delete('/api/complaints', requireFarmerAuth, (_req, res) => {
    db.complaints.length = 0;
    db.scheduleSave(50);
    broadcastSSE('complaints_cleared', {}, true);
    res.json({ success: true, message: 'All complaints erased' });
  });

  router.get('/api/settings', (_req, res) => res.json({ success: true, settings: db.settings }));
  router.put('/api/settings', requireFarmerAuth, handleUpdateSettings);
  router.post('/api/settings/reset', requireFarmerAuth, (_req, res) => {
    db.settings = { ...DEFAULT_SERVER_SETTINGS };
    db.scheduleSave(50);
    broadcastSSE('settings_updated', { settings: db.settings });
    res.json({ success: true, settings: db.settings });
  });

  router.get('/api/reviews', (_req, res) => res.json({ success: true, reviews: db.reviews }));
  router.post('/api/reviews', handleCreateReview);

  router.get('/api/subscriptions', requireFarmerAuth, (_req, res) => res.json({ success: true, subscriptions: db.subscriptions }));
  router.post('/api/subscriptions', handleCreateSubscription);
  router.patch('/api/subscriptions/:id/toggle', handleToggleSubscription);
  router.delete('/api/subscriptions/:id', handleDeleteSubscription);
  return router;
}
