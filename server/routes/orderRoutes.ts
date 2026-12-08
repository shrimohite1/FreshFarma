import { Router } from 'express';
import type { Request, Response } from 'express';
import { requireFarmerAuth, signToken, verifyToken } from '../auth.ts';
import { db } from '../db.ts';
import { broadcastSSE } from '../sse.ts';
import { sanitizeText, validateOrderStatus } from '../validators.ts';

const ORDER_STATUS_TITLES: Record<string, string> = {
  confirmed: 'Order Confirmed by Farmer Hub',
  farm_picked: 'Harvested & Graded at Farm',
  quality_checked: '100% Quality & Hygiene Certified',
  out_for_delivery: 'Dispatched in Eco Electric Van',
  delivered: 'Delivered at Society Gate / Doorstep',
  cancelled: 'Order Cancelled',
};

const RESIDENT_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function handlePlaceOrder(req: Request, res: Response): void {
  const idempotencyKey = (req.headers['idempotency-key'] as string | undefined) || req.body?.idempotencyKey;
  const txResult = db.executeOrderTransaction(req.body, idempotencyKey);

  if (!txResult.success || !txResult.order) {
    res.status(txResult.code === 'INSUFFICIENT_STOCK' ? 409 : 400).json({
      success: false,
      error: txResult.error,
      code: txResult.code,
      details: txResult.details,
    });
    return;
  }

  const order = txResult.order;
  const orderToken = signToken({ sub: order.customerId, role: 'resident_order', orderId: order.id }, RESIDENT_TOKEN_TTL_MS);
  const society = db.societies.find((s) => s.id === order.societyId);

  broadcastSSE('order_placed', { order }, true);
  if (society) broadcastSSE('society_updated', { society });
  broadcastSSE('produce_updated', { type: 'batch_update', produce: db.produce });
  res.json({ success: true, order, orderToken, society });
}

function handleOrderLookup(req: Request, res: Response): void {
  const rawTokens = Array.isArray(req.body?.orderTokens) ? req.body.orderTokens : [];
  const allowedOrderIds = new Set<string>();
  for (const token of rawTokens.slice(0, 100)) {
    if (typeof token !== 'string') continue;
    const payload = verifyToken(token, 'resident_order');
    if (payload?.orderId) allowedOrderIds.add(payload.orderId);
  }
  const orders = db.orders.filter((o) => allowedOrderIds.has(o.id));
  res.json({ success: true, orders });
}

function handleUpdateOrderStatus(req: Request, res: Response): void {
  const { status, note } = req.body ?? {};
  if (!validateOrderStatus(status)) {
    res.status(400).json({ success: false, error: 'Invalid order status' });
    return;
  }
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) {
    res.status(404).json({ success: false, error: 'Order not found' });
    return;
  }

  order.orderStatus = status;
  if (!order.statusHistory) order.statusHistory = [];
  order.statusHistory.push({
    status,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    title: ORDER_STATUS_TITLES[status] || `Status: ${status}`,
    note: sanitizeText(note, 250, `Updated at ${new Date().toLocaleTimeString()}`),
  });

  db.scheduleSave(50);
  broadcastSSE('order_status_changed', { order }, true);
  res.json({ success: true, order });
}

function handleSettleOrder(req: Request, res: Response): void {
  const order = db.settleOrderBill(req.params.id);
  if (!order) {
    res.status(404).json({ success: false, error: 'Order not found' });
    return;
  }
  broadcastSSE('order_status_changed', { order }, true);
  res.json({ success: true, order });
}

function handleSettleSociety(req: Request, res: Response): void {
  const societyName = sanitizeText(req.body?.societyName, 120);
  if (!societyName) {
    res.status(400).json({ success: false, error: 'Society name is required' });
    return;
  }
  const updatedOrders = db.settleSocietyOrders(societyName);
  for (const order of updatedOrders) {
    broadcastSSE('order_status_changed', { order }, true);
  }
  res.json({ success: true, settledCount: updatedOrders.length, orders: updatedOrders });
}

function handleDeleteOrder(req: Request, res: Response): void {
  const idx = db.orders.findIndex((o) => o.id === req.params.id);
  if (idx < 0) {
    res.status(404).json({ success: false, error: 'Order not found' });
    return;
  }
  db.orders.splice(idx, 1);
  db.scheduleSave(50);
  broadcastSSE('order_deleted', { orderId: req.params.id }, true);
  res.json({ success: true, orderId: req.params.id });
}

function handleResetOrders(_req: Request, res: Response): void {
  db.resetOrdersOnly();
  broadcastSSE('orders_reset', { orders: db.orders }, true);
  broadcastSSE('produce_updated', { type: 'batch_update', produce: db.produce });
  res.json({ success: true, orders: db.orders, message: 'Demo orders and produce stock restored' });
}

/**
 * Builds the Express router for resident order checkout/lookup and farmer fulfillment/settlement.
 */
export function createOrderRouter(): Router {
  const router = Router();
  router.get('/api/orders', requireFarmerAuth, (_req, res) => res.json({ success: true, orders: db.orders }));
  router.post('/api/orders', handlePlaceOrder);
  router.post('/api/orders/lookup', handleOrderLookup);
  router.post('/api/orders/reset', requireFarmerAuth, handleResetOrders);
  router.post('/api/orders/settle-society', requireFarmerAuth, handleSettleSociety);
  router.patch('/api/orders/:id/status', requireFarmerAuth, handleUpdateOrderStatus);
  router.patch('/api/orders/:id/settle', requireFarmerAuth, handleSettleOrder);
  router.delete('/api/orders/:id', requireFarmerAuth, handleDeleteOrder);
  router.delete('/api/orders', requireFarmerAuth, (_req, res) => {
    db.orders.length = 0;
    db.scheduleSave(50);
    broadcastSSE('orders_cleared', {}, true);
    res.json({ success: true, message: 'All orders erased successfully' });
  });
  return router;
}
