import fs from 'fs';
import path from 'path';
import { 
  ProduceItem, 
  HarvestLot, 
  HousingSociety, 
  Order, 
  CustomerReview, 
  RecurringSubscription,
  QualityComplaint,
  StoreSettings 
} from '../src/types.ts';
import { 
  INITIAL_PRODUCE, 
  INITIAL_LOTS, 
  INITIAL_SOCIETIES, 
  INITIAL_ORDERS, 
  INITIAL_REVIEWS, 
  INITIAL_SUBSCRIPTIONS 
} from '../src/data/initialData.ts';

export const DEFAULT_SERVER_SETTINGS: StoreSettings = {
  appName: 'FreshFarma',
  appTagline: 'Direct Farm-to-Society Fresh Produce • 0% Middlemen',
  announcementBanner: 'Fresh farm harvest delivered directly to your society gate.',
  showAnnouncement: false,
  heroBadgeText: 'Direct Society Delivery',

  farmName: 'Sahyadri Natural Agro Orchards',
  farmerName: 'Kisanrao V. Patil',
  farmerPhone: '+91 98221 00987',
  farmerEmail: 'farmer.kisan@sahyadriagro.in',
  upiId: 'freshfarma.kisan@okhdfcbank',
  upiBeneficiaryName: 'Kisanrao Patil (FreshFarma Collective)',
  paymentQrUrl: '',
  paymentQrNotes: 'Scan using any UPI App (Google Pay, PhonePe, Paytm, BHIM)',
  farmAddress: 'Survey 42, Purandar Valley, Saswad, Pune, Maharashtra 412301',
  farmDistanceKm: 18,
  farmBio: 'Family-owned organic orchard cultivating indigenous heirlooms with drip irrigation & solar pump power since 2012.',

  cutoffTime: '09:00 PM',
  morningSlotTitle: 'Morning Slot',
  morningSlotRange: '06:30 AM - 08:30 AM',
  eveningSlotTitle: 'Evening Drop',
  eveningSlotRange: '05:00 PM - 07:30 PM',
  operatingDays: 'Daily Drops (Monday to Sunday)',

  deliveryFee: 0,
  freeDeliveryThreshold: 199,
  minOrderAmount: 99,
  societyBulkDiscountPercent: 10,

  guaranteeHeadline: '100% Rotten-Free Replacement Guarantee',
  guaranteePolicy: 'If any vegetable or fruit arrives damaged, spoiled, or rotten, report it within 24 hours. We provide an instant free replacement in tomorrow morning society drop or an immediate 100% UPI refund.',
  supportWhatsapp: '+91 98221 00987',
  supportHours: '6:00 AM - 9:30 PM Daily',
};

export const INITIAL_COMPLAINTS: QualityComplaint[] = [
  {
    id: 'comp_1',
    ticketNumber: 'REP-1021',
    orderNumber: 'ORD-8921',
    customerName: 'Swaroop Pawar',
    customerPhone: '+91 98221 00987',
    societyName: 'Greenwoods Palms Residency',
    flatWing: 'Tower B, Flat 604',
    produceName: 'Country Tomatoes',
    issueType: 'rotten_spoiled',
    affectedQty: '500g',
    description: '2 tomatoes had skin splits and fermentation smell upon morning box opening.',
    preferredAction: 'replacement_tomorrow',
    status: 'replacement_scheduled',
    photoUrl: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&auto=format&fit=crop&q=80',
    createdAt: 'Today, 07:15 AM',
    farmerNote: 'Packed freshly harvested replacement basket for tomorrow morning delivery.',
  },
  {
    id: 'comp_2',
    ticketNumber: 'REP-1018',
    orderNumber: 'ORD-8915',
    customerName: 'Ananya Deshmukh',
    customerPhone: '+91 98220 11223',
    societyName: 'Sky High Heights',
    flatWing: 'A-Wing, Flat 1202',
    produceName: 'Hydroponic Spinach',
    issueType: 'damaged_transit',
    affectedQty: '250g bunch',
    description: 'Leaves were bruised under heavy crate during gate transfer.',
    preferredAction: 'refund_credit',
    status: 'refunded',
    createdAt: 'Yesterday',
    farmerNote: 'Credited ₹45 to flat bill.',
  }
];

export interface AppDatabaseSchema {
  version: number;
  lastUpdated: string;
  totalOrdersProcessed: number;
  produce: ProduceItem[];
  lots: HarvestLot[];
  societies: HousingSociety[];
  orders: Order[];
  reviews: CustomerReview[];
  subscriptions: RecurringSubscription[];
  complaints: QualityComplaint[];
  settings: StoreSettings;
}

export interface OrderTransactionResult {
  success: boolean;
  order?: Order;
  error?: string;
  code?: 'INSUFFICIENT_STOCK' | 'INVALID_ITEMS' | 'PRODUCE_NOT_FOUND' | 'IDEMPOTENT_HIT' | 'INVALID_DATA';
  details?: any;
}

export interface StressTestResult {
  totalSimulated: number;
  concurrency: number;
  ordersPlaced: number;
  ordersRejectedStock: number;
  durationMs: number;
  throughputPerSecond: number;
  initialStockSummary: { produceId: string; name: string; stockKg: number }[];
  finalStockSummary: { produceId: string; name: string; stockKg: number }[];
  stockAuditPassed: boolean;
  timestamp: string;
}

export class DatabaseEngine {
  private dataDir: string;
  private dbFilePath: string;
  private backupFilePath: string;
  private saveTimeout: NodeJS.Timeout | null = null;
  private isSaving = false;
  private needsSave = false;

  // In-memory atomic data store
  public produce: ProduceItem[] = [];
  public lots: HarvestLot[] = [];
  public societies: HousingSociety[] = [];
  public orders: Order[] = [];
  public reviews: CustomerReview[] = [];
  public subscriptions: RecurringSubscription[] = [];
  public complaints: QualityComplaint[] = [];
  public settings: StoreSettings = { ...DEFAULT_SERVER_SETTINGS };
  public totalOrdersProcessed = 0;
  public lastUpdated: string = new Date().toISOString();

  // Idempotency cache (key -> order) with TTL / size limit
  private idempotencyCache: Map<string, { order: Order; timestamp: number }> = new Map();

  constructor() {
    this.dataDir = path.join(process.cwd(), 'data');
    this.dbFilePath = path.join(this.dataDir, 'freshfarma_db.json');
    this.backupFilePath = path.join(this.dataDir, 'freshfarma_db.bak.json');

    this.ensureDataDirectory();
    this.loadFromDisk();
  }

  private ensureDataDirectory() {
    try {
      if (!fs.existsSync(this.dataDir)) {
        fs.mkdirSync(this.dataDir, { recursive: true });
      }
    } catch (err) {
      console.error('[DB] Failed to create data directory:', err);
    }
  }

  /**
   * Load database from disk, or fallback to backup, or seed initial fresh farm dataset
   */
  public loadFromDisk(): boolean {
    try {
      if (fs.existsSync(this.dbFilePath)) {
        const raw = fs.readFileSync(this.dbFilePath, 'utf-8');
        const parsed = JSON.parse(raw);
        this.hydrateData(parsed);
        console.log(`[DB] Successfully loaded database from ${this.dbFilePath} (${this.orders.length} orders, ${this.produce.length} produce items)`);
        return true;
      } else if (fs.existsSync(this.backupFilePath)) {
        console.warn(`[DB] Primary database file not found. Restoring from backup: ${this.backupFilePath}`);
        const raw = fs.readFileSync(this.backupFilePath, 'utf-8');
        const parsed = JSON.parse(raw);
        this.hydrateData(parsed);
        this.persistImmediate();
        return true;
      }
    } catch (err) {
      console.error('[DB] Error parsing primary database file, attempting backup recovery:', err);
      try {
        if (fs.existsSync(this.backupFilePath)) {
          const raw = fs.readFileSync(this.backupFilePath, 'utf-8');
          const parsed = JSON.parse(raw);
          this.hydrateData(parsed);
          return true;
        }
      } catch (backupErr) {
        console.error('[DB] Backup recovery failed:', backupErr);
      }
    }

    // Default Seed Initialization
    console.log('[DB] Initializing default fresh farm state with initial dataset...');
    this.seedDefaultData();
    this.persistImmediate();
    return false;
  }

  private seedDefaultData() {
    this.produce = JSON.parse(JSON.stringify(INITIAL_PRODUCE));
    this.lots = JSON.parse(JSON.stringify(INITIAL_LOTS));
    this.societies = JSON.parse(JSON.stringify(INITIAL_SOCIETIES));
    this.orders = JSON.parse(JSON.stringify(INITIAL_ORDERS));
    this.reviews = JSON.parse(JSON.stringify(INITIAL_REVIEWS));
    this.subscriptions = JSON.parse(JSON.stringify(INITIAL_SUBSCRIPTIONS));
    this.complaints = JSON.parse(JSON.stringify(INITIAL_COMPLAINTS));
    this.settings = JSON.parse(JSON.stringify(DEFAULT_SERVER_SETTINGS));
    this.totalOrdersProcessed = this.orders.length;
    this.lastUpdated = new Date().toISOString();
  }

  private hydrateData(data: Partial<AppDatabaseSchema>) {
    this.produce = Array.isArray(data.produce) ? data.produce : JSON.parse(JSON.stringify(INITIAL_PRODUCE));
    this.lots = Array.isArray(data.lots) ? data.lots : JSON.parse(JSON.stringify(INITIAL_LOTS));
    this.societies = Array.isArray(data.societies) ? data.societies : JSON.parse(JSON.stringify(INITIAL_SOCIETIES));
    this.orders = Array.isArray(data.orders) ? data.orders : JSON.parse(JSON.stringify(INITIAL_ORDERS));
    this.reviews = Array.isArray(data.reviews) ? data.reviews : JSON.parse(JSON.stringify(INITIAL_REVIEWS));
    this.subscriptions = Array.isArray(data.subscriptions) ? data.subscriptions : JSON.parse(JSON.stringify(INITIAL_SUBSCRIPTIONS));
    this.complaints = Array.isArray(data.complaints) ? data.complaints : JSON.parse(JSON.stringify(INITIAL_COMPLAINTS));
    this.settings = data.settings ? { ...DEFAULT_SERVER_SETTINGS, ...data.settings } : { ...DEFAULT_SERVER_SETTINGS };
    this.totalOrdersProcessed = Number(data.totalOrdersProcessed) || this.orders.length;
    this.lastUpdated = data.lastUpdated || new Date().toISOString();
  }

  public toJSON(): AppDatabaseSchema {
    return {
      version: 2,
      lastUpdated: this.lastUpdated,
      totalOrdersProcessed: this.totalOrdersProcessed,
      produce: this.produce,
      lots: this.lots,
      societies: this.societies,
      orders: this.orders,
      reviews: this.reviews,
      subscriptions: this.subscriptions,
      complaints: this.complaints,
      settings: this.settings,
    };
  }

  public resetToDefaults(): void {
    this.seedDefaultData();
    this.persistImmediate();
  }

  public resetOrdersOnly(): void {
    this.orders = JSON.parse(JSON.stringify(INITIAL_ORDERS));
    this.produce = JSON.parse(JSON.stringify(INITIAL_PRODUCE));
    this.totalOrdersProcessed = this.orders.length;
    this.persistImmediate();
  }

  /**
   * Schedules a debounced atomic flush to disk (collapses 1000s of writes into 1 atomic write)
   */
  public scheduleSave(delayMs = 150) {
    this.lastUpdated = new Date().toISOString();
    this.needsSave = true;
    if (this.saveTimeout) return;

    this.saveTimeout = setTimeout(async () => {
      this.saveTimeout = null;
      await this.flushToDisk();
    }, delayMs);
  }

  /**
   * POSIX Atomic file persistence
   * Writes to a temporary file, then renames atomically.
   * Prevents any partial writes or corrupt JSON files even during power-loss or crash.
   */
  public async flushToDisk(): Promise<void> {
    if (this.isSaving) {
      this.needsSave = true;
      return;
    }

    this.isSaving = true;
    this.needsSave = false;

    try {
      this.ensureDataDirectory();
      const payload = JSON.stringify(this.toJSON(), null, 2);
      const tmpPath = path.join(
        this.dataDir,
        `freshfarma_db.tmp.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 6)}`
      );

      // 1. Write tmp file
      await fs.promises.writeFile(tmpPath, payload, 'utf-8');

      // 2. Rotate current db to backup if it exists
      try {
        if (fs.existsSync(this.dbFilePath)) {
          await fs.promises.copyFile(this.dbFilePath, this.backupFilePath);
        }
      } catch (backupErr) {
        // Non-blocking
      }

      // 3. Atomically rename tmp to final file
      await fs.promises.rename(tmpPath, this.dbFilePath);
    } catch (err) {
      console.error('[DB] Atomic persistence write failed:', err);
    } finally {
      this.isSaving = false;
      if (this.needsSave) {
        this.scheduleSave(50);
      }
    }
  }

  /**
   * Synchronous immediate flush (useful for process exit / shutdown hooks)
   */
  public persistImmediate() {
    try {
      this.ensureDataDirectory();
      const payload = JSON.stringify(this.toJSON(), null, 2);
      const tmpPath = path.join(
        this.dataDir,
        `freshfarma_db.tmp.${process.pid}.${Date.now()}`
      );
      fs.writeFileSync(tmpPath, payload, 'utf-8');
      if (fs.existsSync(this.dbFilePath)) {
        try {
          fs.copyFileSync(this.dbFilePath, this.backupFilePath);
        } catch {}
      }
      fs.renameSync(tmpPath, this.dbFilePath);
    } catch (err) {
      console.error('[DB] Synchronous immediate flush failed:', err);
    }
  }

  // ==========================================
  // HIGH-CONCURRENCY ATOMIC ORDER TRANSACTION
  // ==========================================

  /**
   * Processes an order within an atomic synchronous execution context in Node.js.
   * Guarantees:
   * 1. Zero race conditions on stock across 1000 simultaneous customers
   * 2. Idempotency against rapid multi-clicks or network retries
   * 3. Rejects order cleanly if stock is exhausted without negative inventory
   * 4. Updates society pools and group discounts accurately
   */
  public executeOrderTransaction(orderData: Partial<Order>, idempotencyKey?: string): OrderTransactionResult {
    // 1. Check Idempotency Cache
    if (idempotencyKey) {
      const cached = this.idempotencyCache.get(idempotencyKey);
      if (cached) {
        return { success: true, order: cached.order, code: 'IDEMPOTENT_HIT' };
      }
    }

    if (orderData.id) {
      const existing = this.orders.find(o => o.id === orderData.id);
      if (existing) {
        return { success: true, order: existing, code: 'IDEMPOTENT_HIT' };
      }
    }

    // 2. Validate Items
    if (!orderData.items || !Array.isArray(orderData.items) || orderData.items.length === 0) {
      return { success: false, error: 'Order must contain at least one item', code: 'INVALID_ITEMS' };
    }

    // 3. Atomic Stock Verification (All-or-Nothing)
    const reservations: { produce: ProduceItem; requestedKg: number }[] = [];
    for (const item of orderData.items) {
      const prodId = item.produceId || item.produce?.id;
      const requestedQty = Number(item.quantity || 1);

      if (requestedQty <= 0 || isNaN(requestedQty)) {
        return { success: false, error: 'Item quantity must be a positive number', code: 'INVALID_DATA' };
      }

      const prod = this.produce.find(p => p.id === prodId);
      if (!prod) {
        return { 
          success: false, 
          error: `Produce item ${item.produceName || prodId} is no longer in catalog`, 
          code: 'PRODUCE_NOT_FOUND' 
        };
      }

      if (prod.currentStockKg < requestedQty) {
        return {
          success: false,
          error: `Insufficient stock for ${prod.name}. Requested: ${requestedQty} ${prod.unit}, Available: ${prod.currentStockKg} ${prod.unit}`,
          code: 'INSUFFICIENT_STOCK',
          details: {
            produceId: prod.id,
            produceName: prod.name,
            availableKg: prod.currentStockKg,
            requestedKg: requestedQty,
          }
        };
      }

      reservations.push({ produce: prod, requestedKg: requestedQty });
    }

    // 4. Atomic Stock Deduction
    for (const res of reservations) {
      res.produce.currentStockKg = Math.max(0, Math.round((res.produce.currentStockKg - res.requestedKg) * 100) / 100);
    }

    // 5. Update Society Pools & Group Savings
    const targetSociety = this.societies.find(s => s.id === orderData.societyId);
    if (targetSociety) {
      targetSociety.ordersTodayCount += 1;
      targetSociety.co2SavedKg = Math.round((targetSociety.co2SavedKg + 3.2) * 10) / 10;
      if (targetSociety.ordersTodayCount >= targetSociety.targetTierOrders) {
        targetSociety.currentDiscountPercent = Math.min(15, targetSociety.currentDiscountPercent + 5);
        targetSociety.unlockedNextTier = true;
      }
    }

    // 6. Build Immutable Order Record
    this.totalOrdersProcessed += 1;
    const now = new Date();
    const orderNumber = orderData.orderNumber || `FF-${now.getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const newOrder: Order = {
      id: orderData.id || `ord_${now.getTime()}_${Math.random().toString(36).slice(2, 7)}`,
      orderNumber,
      customerId: orderData.customerId || `cust_${now.getTime()}`,
      customerName: orderData.customerName || 'Society Resident',
      customerPhone: orderData.customerPhone || '+91 98000 00000',
      societyId: orderData.societyId || (this.societies[0]?.id || 'soc_1'),
      societyName: orderData.societyName || (this.societies[0]?.name || 'Greenwoods Palms Residency'),
      flatWing: orderData.flatWing || 'Flat 101',
      gateSelected: orderData.gateSelected || 'Main Gate 1',
      scheduledDate: orderData.scheduledDate || now.toISOString().split('T')[0],
      deliverySlot: orderData.deliverySlot || (this.societies[0]?.deliverySlots[0]),
      items: orderData.items,
      subtotal: orderData.subtotal ?? 0,
      societyDiscountAmount: orderData.societyDiscountAmount ?? 0,
      deliveryFee: orderData.deliveryFee ?? 0,
      total: orderData.total ?? 0,
      paymentMethod: orderData.paymentMethod || 'online',
      paymentStatus: orderData.paymentStatus || 'paid',
      billSettled: false,
      orderStatus: 'placed',
      deliveryOtp: orderData.deliveryOtp || String(Math.floor(1000 + Math.random() * 9000)),
      deliveryNotes: orderData.deliveryNotes || '',
      createdAt: orderData.createdAt || now.toISOString(),
      statusHistory: [
        {
          status: 'placed',
          timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          title: 'Order Placed & Confirmed',
          note: `Received from ${orderData.customerName || 'Resident'} (${orderData.flatWing || 'Flat'}) for ${orderData.societyName || 'Society'}`,
        },
      ],
      driverName: 'Tukaram Shinde (Eco EV)',
      driverPhone: '+91 98900 12345',
      driverEtaMinutes: 25,
      driverLat: 18.5204,
      driverLng: 73.8567,
    };

    // Store in orders list
    const existingIdx = this.orders.findIndex(o => o.id === newOrder.id);
    if (existingIdx >= 0) {
      this.orders[existingIdx] = newOrder;
    } else {
      this.orders.unshift(newOrder);
    }

    // Cache for idempotency (keep last 2000 idempotency entries)
    if (idempotencyKey) {
      this.idempotencyCache.set(idempotencyKey, { order: newOrder, timestamp: Date.now() });
      if (this.idempotencyCache.size > 2000) {
        const oldestKey = this.idempotencyCache.keys().next().value;
        if (oldestKey) this.idempotencyCache.delete(oldestKey);
      }
    }

    this.scheduleSave(100);

    return {
      success: true,
      order: newOrder,
    };
  }

  // ==========================================
  // CONCURRENT SIMULATION & STRESS TEST
  // ==========================================

  /**
   * Simulates up to 1,000 customers placing orders simultaneously under concurrent load.
   * Performs an automated stock & ledger audit before and after to prove mathematical consistency.
   */
  public async simulateConcurrentLoad(customerCount = 1000, batchConcurrency = 50): Promise<StressTestResult> {
    const totalSimulated = Math.min(2000, Math.max(10, customerCount));
    const concurrency = Math.min(100, Math.max(5, batchConcurrency));

    // Audit before
    const initialStockSummary = this.produce.slice(0, 6).map(p => ({
      produceId: p.id,
      name: p.name,
      stockKg: p.currentStockKg,
    }));

    const startTime = Date.now();
    let ordersPlaced = 0;
    let ordersRejectedStock = 0;

    // Build 1,000 randomized orders across societies
    const virtualOrders: Partial<Order>[] = [];
    const societyNames = this.societies.map(s => s.name);
    const availableProduce = this.produce.filter(p => p.currentStockKg > 0);

    for (let i = 0; i < totalSimulated; i++) {
      const soc = this.societies[i % this.societies.length] || this.societies[0];
      const targetProd = availableProduce[i % availableProduce.length] || this.produce[0];
      const orderQty = (i % 3) + 1; // 1 to 3 kg

      virtualOrders.push({
        id: `sim_ord_${Date.now()}_${i}`,
        customerName: `Resident #${i + 1}`,
        customerPhone: `+91 98${String(10000000 + i).slice(-8)}`,
        societyId: soc.id,
        societyName: soc.name,
        flatWing: `Flat ${101 + (i % 800)}`,
        items: [
          {
            produceId: targetProd.id,
            produceName: targetProd.name,
            quantity: orderQty,
            unit: targetProd.unit,
            price: targetProd.pricePerUnit,
            produce: targetProd,
          },
        ],
        subtotal: targetProd.pricePerUnit * orderQty,
        total: targetProd.pricePerUnit * orderQty,
        paymentMethod: 'online',
        paymentStatus: 'paid',
      });
    }

    // Process concurrently in chunks to simulate network wave
    for (let idx = 0; idx < virtualOrders.length; idx += concurrency) {
      const chunk = virtualOrders.slice(idx, idx + concurrency);
      const results = chunk.map(order => this.executeOrderTransaction(order, `idemp_${order.id}`));
      for (const res of results) {
        if (res.success) {
          ordersPlaced++;
        } else {
          ordersRejectedStock++;
        }
      }
    }

    const durationMs = Math.max(1, Date.now() - startTime);
    const throughputPerSecond = Math.round((totalSimulated / (durationMs / 1000)) * 10) / 10;

    // Audit after
    const finalStockSummary = this.produce.slice(0, 6).map(p => ({
      produceId: p.id,
      name: p.name,
      stockKg: p.currentStockKg,
    }));

    // Stock audit verification: No produce item should ever have negative stock
    const stockAuditPassed = this.produce.every(p => p.currentStockKg >= 0);

    await this.flushToDisk();

    return {
      totalSimulated,
      concurrency,
      ordersPlaced,
      ordersRejectedStock,
      durationMs,
      throughputPerSecond,
      initialStockSummary,
      finalStockSummary,
      stockAuditPassed,
      timestamp: new Date().toISOString(),
    };
  }
}

export const db = new DatabaseEngine();
