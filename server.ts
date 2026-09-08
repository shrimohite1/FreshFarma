import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { 
  INITIAL_PRODUCE, 
  INITIAL_LOTS, 
  INITIAL_SOCIETIES, 
  INITIAL_ORDERS, 
  INITIAL_REVIEWS,
  INITIAL_SUBSCRIPTIONS 
} from './src/data/initialData.ts';
import { 
  ProduceItem, 
  HarvestLot, 
  HousingSociety, 
  Order, 
  CustomerReview, 
  RecurringSubscription,
  AnalyticsSummary 
} from './src/types.ts';

// In-Memory Real-time State Store (synced with client & SSE)
let produceList: ProduceItem[] = [...INITIAL_PRODUCE];
let lotsList: HarvestLot[] = [...INITIAL_LOTS];
let societiesList: HousingSociety[] = [...INITIAL_SOCIETIES];
let ordersList: Order[] = [...INITIAL_ORDERS];
let reviewsList: CustomerReview[] = [...INITIAL_REVIEWS];
let subscriptionsList: RecurringSubscription[] = [...INITIAL_SUBSCRIPTIONS];

// Active SSE client connections for real-time push synchronization
const sseClients: Response[] = [];

function broadcastSSE(eventType: string, data: any) {
  const payload = `event: ${eventType}\ndata: ${JSON.stringify(data)}\n\n`;
  for (let i = sseClients.length - 1; i >= 0; i--) {
    try {
      sseClients[i].write(payload);
    } catch (err) {
      sseClients.splice(i, 1);
    }
  }
}

// Server-side Gemini AI Client
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // SSE real-time connection
  app.get('/api/events', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    sseClients.push(res);

    // Send initial handshake
    res.write(`event: connected\ndata: ${JSON.stringify({ time: new Date().toISOString() })}\n\n`);

    req.on('close', () => {
      const idx = sseClients.indexOf(res);
      if (idx !== -1) sseClients.splice(idx, 1);
    });
  });

  // Produce endpoints
  app.get('/api/produce', (req: Request, res: Response) => {
    res.json({ success: true, produce: produceList });
  });

  app.post('/api/produce', (req: Request, res: Response) => {
    const newItem: ProduceItem = {
      ...req.body,
      id: req.body.id || `prod_${Date.now()}`,
      rating: req.body.rating || 5.0,
      reviewsCount: req.body.reviewsCount || 0,
    };
    produceList.unshift(newItem);
    broadcastSSE('produce_updated', { type: 'create', produce: newItem });
    res.json({ success: true, produce: newItem });
  });

  app.put('/api/produce/:id', (req: Request, res: Response) => {
    const { id } = req.params;
    const index = produceList.findIndex(p => p.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Produce not found' });
    }
    produceList[index] = { ...produceList[index], ...req.body };
    broadcastSSE('produce_updated', { type: 'update', produce: produceList[index] });
    res.json({ success: true, produce: produceList[index] });
  });

  // Lots endpoints
  app.get('/api/lots', (req: Request, res: Response) => {
    res.json({ success: true, lots: lotsList });
  });

  app.post('/api/lots', (req: Request, res: Response) => {
    const newLot: HarvestLot = {
      ...req.body,
      id: req.body.id || `lot_${Date.now()}`,
      qualityScore: req.body.qualityScore || 98,
      status: req.body.status || 'active',
      qrVerificationCode: `QR-VERIFY-${req.body.lotNumber || Date.now()}`,
    };
    lotsList.unshift(newLot);

    // Also update corresponding produce item stock and lot number
    const prod = produceList.find(p => p.id === newLot.produceId);
    if (prod) {
      prod.currentStockKg += Number(newLot.initialStockKg || 0);
      prod.lotNumber = newLot.lotNumber;
      prod.harvestDate = `Today, ${newLot.harvestTime || '06:00 AM'}`;
      prod.farmLocation = newLot.farmLocation || prod.farmLocation;
      broadcastSSE('produce_updated', { type: 'update', produce: prod });
    }

    broadcastSSE('lot_created', { lot: newLot });
    res.json({ success: true, lot: newLot });
  });

  // Societies endpoints
  app.get('/api/societies', (req: Request, res: Response) => {
    res.json({ success: true, societies: societiesList });
  });

  // Orders endpoints
  app.get('/api/orders', (req: Request, res: Response) => {
    res.json({ success: true, orders: ordersList });
  });

  app.post('/api/orders', (req: Request, res: Response) => {
    const newOrder: Order = {
      ...req.body,
      id: req.body.id || `ord_${Date.now()}`,
      orderNumber: `FF-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      orderStatus: 'placed',
      deliveryOtp: String(Math.floor(1000 + Math.random() * 9000)),
      statusHistory: [
        {
          status: 'placed',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          title: 'Order Placed & Scheduled',
          note: `Delivery scheduled for ${req.body.deliverySlot?.label || 'Same-Day Society Drop'}`,
        },
      ],
      driverName: 'Tukaram Shinde (Eco EV)',
      driverPhone: '+91 98900 12345',
      driverEtaMinutes: 25,
      driverLat: 18.5204,
      driverLng: 73.8567,
    };

    // Deduct stock for ordered items
    for (const item of newOrder.items) {
      const prod = produceList.find(p => p.id === item.produce.id);
      if (prod) {
        prod.currentStockKg = Math.max(0, prod.currentStockKg - (item.quantity || 1));
      }
    }

    // Update society pool count
    const soc = societiesList.find(s => s.id === newOrder.societyId);
    if (soc) {
      soc.ordersTodayCount += 1;
      soc.co2SavedKg = Math.round((soc.co2SavedKg + 3.2) * 10) / 10;
      if (soc.ordersTodayCount >= soc.targetTierOrders) {
        soc.currentDiscountPercent = Math.min(15, soc.currentDiscountPercent + 5);
        soc.unlockedNextTier = true;
      }
      broadcastSSE('society_updated', { society: soc });
    }

    ordersList.unshift(newOrder);

    // Broadcast push notification & order update
    broadcastSSE('order_placed', { order: newOrder });
    broadcastSSE('notification', {
      title: `New Order: ${newOrder.orderNumber}`,
      message: `${newOrder.customerName} placed an order for ${newOrder.societyName}`,
      type: 'order',
      orderId: newOrder.id,
    });

    res.json({ success: true, order: newOrder, society: soc });
  });

  // Update order status (Dispatch, Quality check, Out for delivery, Delivered)
  app.patch('/api/orders/:id/status', (req: Request, res: Response) => {
    const { id } = req.params;
    const { status, note } = req.body;

    const order = ordersList.find(o => o.id === id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    order.orderStatus = status;
    const titles: Record<string, string> = {
      confirmed: 'Order Confirmed by Farmer Hub',
      farm_picked: 'Harvested & Graded at Farm',
      quality_checked: '100% Quality & Hygiene Certified',
      out_for_delivery: 'Dispatched in Eco Electric Van',
      delivered: 'Delivered at Society Gate / Doorstep',
      cancelled: 'Order Cancelled',
    };

    order.statusHistory.push({
      status,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      title: titles[status] || `Status: ${status}`,
      note: note || `Updated at ${new Date().toLocaleTimeString()}`,
    });

    broadcastSSE('order_status_changed', { order });
    broadcastSSE('notification', {
      title: `Order ${order.orderNumber} Update`,
      message: `${titles[status] || status} for ${order.societyName}`,
      type: 'order',
      orderId: order.id,
    });

    res.json({ success: true, order });
  });

  // Reviews endpoints
  app.get('/api/reviews', (req: Request, res: Response) => {
    res.json({ success: true, reviews: reviewsList });
  });

  app.post('/api/reviews', (req: Request, res: Response) => {
    const newReview: CustomerReview = {
      ...req.body,
      id: req.body.id || `rev_${Date.now()}`,
      date: 'Just now',
      verifiedBuyer: true,
    };
    reviewsList.unshift(newReview);

    // Recalculate produce rating
    const prod = produceList.find(p => p.id === newReview.produceId);
    if (prod) {
      prod.reviewsCount += 1;
      prod.rating = Math.round(((prod.rating * (prod.reviewsCount - 1) + newReview.rating) / prod.reviewsCount) * 10) / 10;
    }

    broadcastSSE('review_added', { review: newReview, produce: prod });
    res.json({ success: true, review: newReview });
  });

  // Subscriptions endpoints
  app.get('/api/subscriptions', (req: Request, res: Response) => {
    res.json({ success: true, subscriptions: subscriptionsList });
  });

  app.post('/api/subscriptions', (req: Request, res: Response) => {
    const newSub: RecurringSubscription = {
      ...req.body,
      id: req.body.id || `sub_${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      status: 'active',
    };
    subscriptionsList.unshift(newSub);
    res.json({ success: true, subscription: newSub });
  });

  // Real-time Analytics summary endpoint
  app.get('/api/analytics', (req: Request, res: Response) => {
    const totalRevenue = ordersList.reduce((sum, o) => sum + (o.total || 0), 0);
    const totalOrders = ordersList.length;
    const totalProduceKgSold = ordersList.reduce((sum, o) => {
      return sum + o.items.reduce((iSum, itm) => iSum + (itm.quantity || 1), 0);
    }, 0);

    const revenueByDay = [
      { day: 'Mon', revenue: 4200, orders: 18 },
      { day: 'Tue', revenue: 5100, orders: 24 },
      { day: 'Wed', revenue: 4800, orders: 21 },
      { day: 'Thu', revenue: 6300, orders: 29 },
      { day: 'Fri', revenue: 7400, orders: 35 },
      { day: 'Sat', revenue: 9800, orders: 48 },
      { day: 'Sun', revenue: 11200, orders: 56 },
    ];

    const produceSales = produceList.slice(0, 6).map(p => ({
      name: p.name.split(' ')[0] + ' ' + (p.name.split(' ')[1] || ''),
      category: p.category,
      kgSold: Math.floor(Math.random() * 120) + 40,
      revenue: Math.floor(Math.random() * 5000) + 1500,
    }));

    const societyDemand = societiesList.map(s => ({
      societyName: s.name.split(' ')[0] + ' ' + (s.name.split(' ')[1] || ''),
      orders: s.ordersTodayCount + 12,
      revenue: (s.ordersTodayCount + 12) * 195,
      residents: s.registeredResidents,
    }));

    const inventoryHealth = produceList.slice(0, 5).map(p => ({
      produceName: p.name,
      remainingKg: p.currentStockKg,
      shelfLifeDaysRemaining: p.shelfLifeDays,
      urgency: (p.shelfLifeDays <= 3 ? 'critical' : p.shelfLifeDays <= 5 ? 'warning' : 'good') as 'critical' | 'warning' | 'good',
    }));

    const analytics: AnalyticsSummary = {
      totalRevenue,
      totalOrders,
      totalProduceKgSold,
      activeSocietiesCount: societiesList.length,
      carbonEmissionsSavedKg: 162.7,
      avgOrderValue: totalOrders ? Math.round(totalRevenue / totalOrders) : 185,
      fulfillmentRatePercent: 98.4,
      revenueByDay,
      produceSales,
      societyDemand,
      inventoryHealth,
    };

    res.json({ success: true, analytics });
  });

  // AI Freshness & Demand Insights (Gemini API)
  app.post('/api/ai/advice', async (req: Request, res: Response) => {
    try {
      const { type, query, produceName } = req.body;
      const ai = getGeminiClient();

      if (!ai) {
        // Fallback intelligent response when API key is not configured
        const fallbackTips: Record<string, string> = {
          freshness: `🌿 Freshness Optimization for ${produceName || 'Produce'}:\n- Harvest in the pre-dawn hours (5:00 AM - 6:30 AM) to preserve maximum hydration.\n- Hydroponic greens should be packed in micro-perforated bio-bags.\n- For root vegetables like carrots, trim the green tops to prevent moisture loss from the taproot.\n- Keep ethylene-producing fruits (like bananas and ripe mangoes) separated from leafy spinach.`,
          recipes: `🥗 Farm-to-Table Recipe Idea:\n- Quick Farm Crisp Salad: Toss freshly sliced hydroponic spinach, vine-ripened tomatoes, and English cucumbers with lemon juice, cold-pressed mustard oil, rock salt, and toasted sesame seeds.\n- Rich in Vitamin C, Iron, and natural antioxidants. Ready in under 7 minutes!`,
          demand: `📊 Local Housing Society Demand Forecast:\n- Weekend Demand Surge expected (+35%) for leafy greens and salad bundles for Saturday/Sunday morning drops.\n- Recommend increasing Harvest Lot LOT-SPN-2026 by 40kg and preparing 25 additional Society Immunity Bundles.\n- Suggest running a 10% Society Flash Deal on Alphonso Mango boxes to accelerate stock rotation.`,
        };

        return res.json({ 
          success: true, 
          advice: fallbackTips[type] || fallbackTips.freshness,
          source: 'local_expert'
        });
      }

      const prompt = `You are an expert Agronomist and Hyperlocal Farm-to-Table Produce Advisor for housing society residents and farmers in India/urban communities.
Task Type: ${type}
User Query / Item: ${query || produceName || 'Fresh produce storage and seasonal demand'}

Provide concise, highly practical, and bulleted expert guidance on:
1. Harvest freshness retention & post-harvest shelf life tips.
2. Direct nutritional value & quick farm-to-table culinary pairing.
3. Sustainable zero-waste recommendations.
Keep response clear, friendly, structured, and under 150 words.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
      });

      res.json({ 
        success: true, 
        advice: response.text || 'Fresh harvest advice generated successfully.',
        source: 'gemini'
      });
    } catch (err: any) {
      console.error('Gemini API advice error:', err);
      res.json({
        success: true,
        advice: `🌿 Fresh Harvest Tip: Keep produce in breathable cotton mesh bags in the lower crisper drawer. Consume leafy greens within 48 hours of morning harvest for maximum enzymatic nutrition.`,
        source: 'fallback'
      });
    }
  });

  // Vite Middleware for Dev vs Production static serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FarmFresh Full-Stack Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
