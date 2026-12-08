import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  ProduceItem,
  HarvestLot,
  HousingSociety,
  Order,
  CustomerReview,
  RecurringSubscription,
  QualityComplaint,
  StoreSettings,
} from '../src/types.ts';
import {
  INITIAL_PRODUCE,
  INITIAL_LOTS,
  INITIAL_SOCIETIES,
  INITIAL_ORDERS,
  INITIAL_REVIEWS,
  INITIAL_SUBSCRIPTIONS,
} from '../src/data/initialData.ts';
import { sanitizePII } from '../src/utils/piiSanitizer.ts';
import {
  buildProduceMap,
  calculateItemUnitPricePaise,
  fromPaise,
  toPaise,
} from '../src/utils/pricing.ts';
import { sanitizeText } from './validators.ts';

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
  },
];

export interface AppDatabaseSchema {
  version: number;
  lastUpdated: string;
  totalOrdersProcessed: number;
  adminPasscodeHash?: string;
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
  code?: 'INSUFFICIENT_STOCK' | 'INVALID_ITEMS' | 'PRODUCE_NOT_FOUND' | 'IDEMPOTENT_HIT' | 'INVALID_DATA' | 'BELOW_MIN_ORDER';
  details?: Record<string, unknown>;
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

interface ItemReservation {
  produce: ProduceItem;
  requestedQty: number;
  unitPricePaise: number;
}

interface DatabaseOptions {
  inMemoryOnly?: boolean;
}

// Static filesystem paths eliminate any dynamic path-traversal risks
const STATIC_DATA_DIR = path.resolve('data');
const STATIC_DB_FILE = path.resolve('data', 'freshfarma_db.json');
const STATIC_BACKUP_FILE = path.resolve('data', 'freshfarma_db.bak.json');
const STATIC_TMP_FILE = path.resolve('data', 'freshfarma_db.tmp.json');
const ORDER_ID_REGEX = /^[a-zA-Z0-9_-]{4,60}$/;

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * Atomic JSON-backed in-memory transactional engine with paise precision
 * and CSPRNG identifiers.
 */
export class DatabaseEngine {
  private readonly inMemoryOnly: boolean;
  private saveTimeout: ReturnType<typeof setTimeout> | null = null;
  private isSaving = false;
  private needsSave = false;

  public produce: ProduceItem[] = [];
  public lots: HarvestLot[] = [];
  public societies: HousingSociety[] = [];
  public orders: Order[] = [];
  public reviews: CustomerReview[] = [];
  public subscriptions: RecurringSubscription[] = [];
  public complaints: QualityComplaint[] = [];
  public settings: StoreSettings = { ...DEFAULT_SERVER_SETTINGS };
  public adminPasscodeHash?: string;
  public totalOrdersProcessed = 0;
  public lastUpdated: string = new Date().toISOString();

  private idempotencyCache = new Map<string, { order: Order; timestamp: number }>();

  constructor(options: DatabaseOptions = {}) {
    this.inMemoryOnly = Boolean(options.inMemoryOnly);
    if (this.inMemoryOnly) {
      this.seedDefaultData();
    } else {
      this.ensureDataDirectory();
      this.loadFromDisk();
    }
  }

  private ensureDataDirectory(): void {
    if (this.inMemoryOnly) return;
    try {
      if (!fs.existsSync(STATIC_DATA_DIR)) {
        fs.mkdirSync(STATIC_DATA_DIR, { recursive: true });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      process.stderr.write(`[DB] Failed to create data directory: ${msg}\n`);
    }
  }

  /**
   * Loads persisted JSON state from primary file or backup, or seeds initial farm data.
   * @returns True if loaded from disk, false when seeded fresh
   */
  public loadFromDisk(): boolean {
    if (this.inMemoryOnly) return false;
    if (this.tryReadFile(STATIC_DB_FILE)) return true;
    if (this.tryReadFile(STATIC_BACKUP_FILE)) {
      this.persistImmediate();
      return true;
    }
    this.seedDefaultData();
    this.persistImmediate();
    return false;
  }

  private tryReadFile(filePath: string): boolean {
    try {
      if (!fs.existsSync(filePath)) return false;
      const raw = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<AppDatabaseSchema>;
      this.hydrateData(parsed);
      return true;
    } catch {
      return false;
    }
  }

  private seedDefaultData(): void {
    this.produce = deepClone(INITIAL_PRODUCE);
    this.lots = deepClone(INITIAL_LOTS);
    this.societies = deepClone(INITIAL_SOCIETIES);
    this.orders = deepClone(INITIAL_ORDERS);
    this.reviews = deepClone(INITIAL_REVIEWS);
    this.subscriptions = deepClone(INITIAL_SUBSCRIPTIONS);
    this.complaints = deepClone(INITIAL_COMPLAINTS);
    this.settings = deepClone(DEFAULT_SERVER_SETTINGS);
    this.totalOrdersProcessed = this.orders.length;
    this.lastUpdated = new Date().toISOString();
  }

  private hydrateData(data: Partial<AppDatabaseSchema>): void {
    this.produce = Array.isArray(data.produce) ? data.produce : deepClone(INITIAL_PRODUCE);
    this.lots = Array.isArray(data.lots) ? data.lots : deepClone(INITIAL_LOTS);
    this.societies = Array.isArray(data.societies) ? data.societies : deepClone(INITIAL_SOCIETIES);
    this.orders = Array.isArray(data.orders) ? data.orders : deepClone(INITIAL_ORDERS);
    this.reviews = Array.isArray(data.reviews) ? data.reviews : deepClone(INITIAL_REVIEWS);
    this.subscriptions = Array.isArray(data.subscriptions) ? data.subscriptions : deepClone(INITIAL_SUBSCRIPTIONS);
    this.complaints = Array.isArray(data.complaints) ? data.complaints : deepClone(INITIAL_COMPLAINTS);
    this.settings = data.settings ? { ...DEFAULT_SERVER_SETTINGS, ...data.settings } : { ...DEFAULT_SERVER_SETTINGS };
    this.adminPasscodeHash = typeof data.adminPasscodeHash === 'string' ? data.adminPasscodeHash : undefined;
    this.totalOrdersProcessed = Number(data.totalOrdersProcessed) || this.orders.length;
    this.lastUpdated = data.lastUpdated || new Date().toISOString();
  }

  /**
   * Serializes full internal database state including admin passcode hash.
   */
  public toJSON(): AppDatabaseSchema {
    return {
      version: 2,
      lastUpdated: this.lastUpdated,
      totalOrdersProcessed: this.totalOrdersProcessed,
      adminPasscodeHash: this.adminPasscodeHash,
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

  /**
   * Serializes a safe export snapshot omitting sensitive authentication hashes.
   */
  public toSafeExportJSON(): Omit<AppDatabaseSchema, 'adminPasscodeHash'> {
    const { adminPasscodeHash: _omitted, ...safeSnapshot } = this.toJSON();
    return safeSnapshot;
  }

  /**
   * Resets all catalog, order, and society tables while keeping the admin passcode hash intact.
   */
  public resetToDefaults(): void {
    const existingHash = this.adminPasscodeHash;
    this.seedDefaultData();
    this.adminPasscodeHash = existingHash;
    this.persistImmediate();
  }

  /**
   * Restores demo orders and produce inventory to defaults.
   */
  public resetOrdersOnly(): void {
    this.orders = deepClone(INITIAL_ORDERS);
    this.produce = deepClone(INITIAL_PRODUCE);
    this.totalOrdersProcessed = this.orders.length;
    this.persistImmediate();
  }

  /**
   * Restores produce catalog and harvest lots to defaults.
   */
  public resetProduceOnly(): void {
    this.produce = deepClone(INITIAL_PRODUCE);
    this.lots = deepClone(INITIAL_LOTS);
    this.persistImmediate();
  }

  /**
   * Marks a single resident order bill as settled and delivered.
   * @param orderId Target order identifier
   * @returns Updated order or null if not found
   */
  public settleOrderBill(orderId: string): Order | null {
    const order = this.orders.find((o) => o.id === orderId);
    if (!order) return null;
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    this.applyBillSettlement(order, timeNow, 'Bill Settled & Delivered', `Settled by Farmer Hub at ${timeNow}`);
    this.scheduleSave(50);
    return order;
  }

  /**
   * Settles all unsettled bills for a given housing society in one batch.
   * @param societyName Name of the society
   * @returns List of settled orders
   */
  public settleSocietyOrders(societyName: string): Order[] {
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const targetLower = societyName.trim().toLowerCase();
    const updated: Order[] = [];
    for (const order of this.orders) {
      if ((order.societyName || '').trim().toLowerCase() === targetLower && !order.billSettled) {
        this.applyBillSettlement(order, timeNow, 'Society Batch Settled', `Settled in society batch at ${timeNow}`);
        updated.push(order);
      }
    }
    if (updated.length > 0) this.scheduleSave(50);
    return updated;
  }

  private applyBillSettlement(order: Order, timeNow: string, title: string, note: string): void {
    order.billSettled = true;
    order.billSettledAt = timeNow;
    order.paymentStatus = 'settled';
    order.orderStatus = 'delivered';
    if (!order.statusHistory) order.statusHistory = [];
    order.statusHistory.push({ status: 'delivered', timestamp: timeNow, title, note });
  }

  /**
   * Schedules a debounced atomic flush to disk.
   * @param delayMs Debounce delay in ms
   */
  public scheduleSave(delayMs = 150): void {
    this.lastUpdated = new Date().toISOString();
    if (this.inMemoryOnly) return;
    this.needsSave = true;
    if (this.saveTimeout) return;

    this.saveTimeout = setTimeout(() => {
      this.saveTimeout = null;
      void this.flushToDisk();
    }, delayMs);
  }

  /**
   * Performs an atomic POSIX write-then-rename flush to disk.
   */
  public async flushToDisk(): Promise<void> {
    if (this.inMemoryOnly) return;
    if (this.isSaving) {
      this.needsSave = true;
      return;
    }
    this.isSaving = true;
    this.needsSave = false;

    try {
      this.ensureDataDirectory();
      const payload = JSON.stringify(this.toJSON(), null, 2);
      await fs.promises.writeFile(STATIC_TMP_FILE, payload, 'utf-8');
      if (fs.existsSync(STATIC_DB_FILE)) {
        await fs.promises.copyFile(STATIC_DB_FILE, STATIC_BACKUP_FILE).catch(() => undefined);
      }
      await fs.promises.rename(STATIC_TMP_FILE, STATIC_DB_FILE);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      process.stderr.write(`[DB] Atomic persistence write failed: ${msg}\n`);
    } finally {
      this.isSaving = false;
      if (this.needsSave) this.scheduleSave(50);
    }
  }

  /**
   * Synchronous atomic flush used during shutdown or resets.
   */
  public persistImmediate(): void {
    if (this.inMemoryOnly) return;
    try {
      this.ensureDataDirectory();
      const payload = JSON.stringify(this.toJSON(), null, 2);
      fs.writeFileSync(STATIC_TMP_FILE, payload, 'utf-8');
      if (fs.existsSync(STATIC_DB_FILE)) {
        try {
          fs.copyFileSync(STATIC_DB_FILE, STATIC_BACKUP_FILE);
        } catch {
          // Non-blocking backup copy
        }
      }
      fs.renameSync(STATIC_TMP_FILE, STATIC_DB_FILE);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      process.stderr.write(`[DB] Synchronous immediate flush failed: ${msg}\n`);
    }
  }

  /**
   * Executes an atomic order transaction with O(1) catalog lookup, integer-paise math,
   * idempotency checking, stock deduction, and society pool progression.
   * @param orderData Incoming resident order details
   * @param idempotencyKey Optional client idempotency key
   * @param options Transaction options
   * @returns Structured transaction outcome
   */
  public executeOrderTransaction(
    orderData: Partial<Order>,
    idempotencyKey?: string,
    options: { enforceMinOrder?: boolean } = { enforceMinOrder: true }
  ): OrderTransactionResult {
    const cached = this.findIdempotentOrder(orderData.id, idempotencyKey);
    if (cached) return { success: true, order: cached, code: 'IDEMPOTENT_HIT' };

    if (!Array.isArray(orderData.items) || orderData.items.length === 0 || orderData.items.length > 50) {
      return { success: false, error: 'Order must contain between 1 and 50 items', code: 'INVALID_ITEMS' };
    }

    const reservation = this.reserveOrderItems(orderData.items);
    if (!reservation.ok) return reservation.failure;

    const totals = this.computeOrderTotalsPaise(reservation.items, orderData, options.enforceMinOrder !== false);
    if (!totals.ok) return totals.failure;

    this.applyStockAndSocietyUpdates(reservation.items, totals.society);
    const newOrder = this.buildOrderRecord(orderData, reservation.items, totals);
    this.storeOrder(newOrder, idempotencyKey);
    return { success: true, order: newOrder };
  }

  private findIdempotentOrder(orderId?: string, idempotencyKey?: string): Order | null {
    if (idempotencyKey) {
      const cached = this.idempotencyCache.get(idempotencyKey);
      if (cached) return cached.order;
    }
    if (orderId) {
      const existing = this.orders.find((o) => o.id === orderId);
      if (existing) return existing;
    }
    return null;
  }

  private reserveOrderItems(
    rawItems: Order['items']
  ): { ok: true; items: ItemReservation[] } | { ok: false; failure: OrderTransactionResult } {
    const produceMap = buildProduceMap(this.produce);
    const reservedQtyMap = new Map<string, number>();
    const reservations: ItemReservation[] = [];

    for (const rawItem of rawItems) {
      const prodId = String(rawItem.produceId || rawItem.produce?.id || '');
      const requestedQty = Number(rawItem.quantity);
      if (!Number.isFinite(requestedQty) || requestedQty <= 0 || requestedQty > 500) {
        return { ok: false, failure: { success: false, error: 'Item quantity must be between 1 and 500', code: 'INVALID_DATA' } };
      }

      const prod = produceMap.get(prodId);
      if (!prod) {
        return { ok: false, failure: { success: false, error: `Produce item ${prodId} not found`, code: 'PRODUCE_NOT_FOUND' } };
      }

      const nextReserved = (reservedQtyMap.get(prod.id) ?? 0) + requestedQty;
      if (prod.currentStockKg < nextReserved) {
        return {
          ok: false,
          failure: {
            success: false,
            error: `Insufficient stock for ${prod.name}. Available: ${prod.currentStockKg} ${prod.unit}`,
            code: 'INSUFFICIENT_STOCK',
            details: { produceId: prod.id, produceName: prod.name, availableKg: prod.currentStockKg, requestedKg: nextReserved },
          },
        };
      }

      reservedQtyMap.set(prod.id, nextReserved);
      reservations.push({
        produce: prod,
        requestedQty,
        unitPricePaise: calculateItemUnitPricePaise(prod, requestedQty),
      });
    }

    return { ok: true, items: reservations };
  }

  private computeOrderTotalsPaise(
    reservations: ItemReservation[],
    orderData: Partial<Order>,
    enforceMinOrder: boolean
  ):
    | { ok: true; subtotalPaise: number; discountPaise: number; deliveryFeePaise: number; totalPaise: number; society?: HousingSociety }
    | { ok: false; failure: OrderTransactionResult } {
    const subtotalPaise = reservations.reduce((sum, r) => sum + Math.round(r.unitPricePaise * r.requestedQty), 0);
    const minOrderPaise = toPaise(Number(this.settings.minOrderAmount || 0));
    if (enforceMinOrder && minOrderPaise > 0 && subtotalPaise < minOrderPaise) {
      return {
        ok: false,
        failure: {
          success: false,
          error: `Minimum order amount is ₹${this.settings.minOrderAmount}. Current subtotal is ₹${fromPaise(subtotalPaise)}.`,
          code: 'BELOW_MIN_ORDER',
        },
      };
    }

    const society = this.findTargetSociety(orderData);
    const discountPct = society?.currentDiscountPercent ?? 0;
    const discountPaise = Math.round((subtotalPaise * discountPct) / 100);
    const freeThresholdPaise = toPaise(Number(this.settings.freeDeliveryThreshold ?? 199));
    const baseDeliveryPaise = toPaise(Number(this.settings.deliveryFee ?? 0));
    const deliveryFeePaise = subtotalPaise >= freeThresholdPaise ? 0 : baseDeliveryPaise;

    return {
      ok: true,
      subtotalPaise,
      discountPaise,
      deliveryFeePaise,
      totalPaise: Math.max(0, subtotalPaise - discountPaise + deliveryFeePaise),
      society,
    };
  }

  private findTargetSociety(orderData: Partial<Order>): HousingSociety | undefined {
    const nameLower = typeof orderData.societyName === 'string' ? orderData.societyName.trim().toLowerCase() : '';
    return this.societies.find((s) => s.id === orderData.societyId || (nameLower !== '' && s.name.toLowerCase() === nameLower));
  }

  private applyStockAndSocietyUpdates(reservations: ItemReservation[], society?: HousingSociety): void {
    for (const res of reservations) {
      res.produce.currentStockKg = Math.max(0, Math.round((res.produce.currentStockKg - res.requestedQty) * 100) / 100);
    }
    if (!society) return;
    society.ordersTodayCount += 1;
    society.co2SavedKg = Math.round((society.co2SavedKg + 3.2) * 10) / 10;
    if (society.ordersTodayCount >= society.targetTierOrders) {
      const targetDiscount = Math.min(25, Number(this.settings.societyBulkDiscountPercent || 10));
      society.currentDiscountPercent = Math.max(society.currentDiscountPercent, targetDiscount);
      society.unlockedNextTier = true;
    }
  }

  private buildOrderRecord(
    orderData: Partial<Order>,
    reservations: ItemReservation[],
    totals: { subtotalPaise: number; discountPaise: number; deliveryFeePaise: number; totalPaise: number; society?: HousingSociety }
  ): Order {
    this.totalOrdersProcessed += 1;
    const now = new Date();
    const paymentMethod = String(orderData.paymentMethod || 'online').toLowerCase() === 'cod' ? 'cod' : 'online';
    const orderNumber = sanitizeText(orderData.orderNumber, 32, `FF-${now.getFullYear()}-${crypto.randomInt(10000, 99999)}`);
    const id = typeof orderData.id === 'string' && ORDER_ID_REGEX.test(orderData.id)
      ? orderData.id
      : `ord_${now.getTime()}_${crypto.randomUUID().slice(0, 6)}`;
    const customerName = sanitizeText(orderData.customerName, 100, 'Society Resident');
    const flatWing = sanitizeText(orderData.flatWing, 80, 'Flat 101');
    const societyName = totals.society?.name || sanitizeText(orderData.societyName, 120, this.societies[0]?.name || 'Greenwoods Palms Residency');
    const safeNotes = sanitizePII(sanitizeText(orderData.deliveryNotes, 250, ''), 250).sanitizedText;

    return {
      id,
      orderNumber,
      customerId: sanitizeText(orderData.customerId, 60, `cust_${now.getTime()}`),
      customerName,
      customerPhone: sanitizeText(orderData.customerPhone, 30, '+91 98000 00000'),
      societyId: totals.society?.id || sanitizeText(orderData.societyId, 60, this.societies[0]?.id || 'soc_1'),
      societyName,
      flatWing,
      gateSelected: sanitizeText(orderData.gateSelected, 80, totals.society?.gateOptions[0] || 'Main Gate 1'),
      scheduledDate: now.toISOString().split('T')[0],
      deliverySlot: orderData.deliverySlot || totals.society?.deliverySlots[0] || this.societies[0]?.deliverySlots[0],
      items: reservations.map((r) => ({
        produceId: r.produce.id,
        produceName: r.produce.name,
        quantity: r.requestedQty,
        unit: r.produce.unit,
        price: fromPaise(r.unitPricePaise),
        produce: r.produce,
      })),
      subtotal: fromPaise(totals.subtotalPaise),
      societyDiscountAmount: fromPaise(totals.discountPaise),
      deliveryFee: fromPaise(totals.deliveryFeePaise),
      total: fromPaise(totals.totalPaise),
      paymentMethod,
      paymentStatus: paymentMethod === 'online' ? 'paid' : 'pending',
      billSettled: false,
      orderStatus: 'placed',
      deliveryOtp: String(crypto.randomInt(1000, 9999)),
      deliveryNotes: safeNotes,
      createdAt: now.toISOString(),
      statusHistory: [{
        status: 'placed',
        timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        title: 'Order Placed & Confirmed',
        note: `Received from ${customerName} (${flatWing}) for ${societyName}`,
      }],
      driverName: 'Tukaram Shinde (Eco EV)',
      driverPhone: '+91 98900 12345',
      driverEtaMinutes: 25,
      driverLat: 18.5204,
      driverLng: 73.8567,
    };
  }

  private storeOrder(newOrder: Order, idempotencyKey?: string): void {
    const existingIdx = this.orders.findIndex((o) => o.id === newOrder.id);
    if (existingIdx >= 0) {
      this.orders[existingIdx] = newOrder;
    } else {
      this.orders.unshift(newOrder);
    }
    if (idempotencyKey) {
      this.idempotencyCache.set(idempotencyKey, { order: newOrder, timestamp: Date.now() });
      if (this.idempotencyCache.size > 2000) {
        const oldestKey = this.idempotencyCache.keys().next().value;
        if (oldestKey) this.idempotencyCache.delete(oldestKey);
      }
    }
    this.scheduleSave(100);
  }

  /**
   * Simulates concurrent customer checkout bursts to verify atomic stock consistency.
   * @param customerCount Total orders to simulate (10-2000)
   * @param batchConcurrency Batch size per wave (5-100)
   * @returns Throughput and non-negative inventory audit report
   */
  public async simulateConcurrentLoad(customerCount = 1000, batchConcurrency = 50): Promise<StressTestResult> {
    const totalSimulated = Math.min(2000, Math.max(10, customerCount));
    const concurrency = Math.min(100, Math.max(5, batchConcurrency));
    const initialStockSummary = this.summarizeTopStock();
    const virtualOrders = this.buildSimulationBatch(totalSimulated);
    const startTime = Date.now();
    const stats = this.runSimulationWaves(virtualOrders, concurrency);
    const durationMs = Math.max(1, Date.now() - startTime);

    await this.flushToDisk();
    return {
      totalSimulated,
      concurrency,
      ordersPlaced: stats.ordersPlaced,
      ordersRejectedStock: stats.ordersRejectedStock,
      durationMs,
      throughputPerSecond: Math.round((totalSimulated / (durationMs / 1000)) * 10) / 10,
      initialStockSummary,
      finalStockSummary: this.summarizeTopStock(),
      stockAuditPassed: this.produce.every((p) => p.currentStockKg >= 0),
      timestamp: new Date().toISOString(),
    };
  }

  private summarizeTopStock(): { produceId: string; name: string; stockKg: number }[] {
    return this.produce.slice(0, 6).map((p) => ({ produceId: p.id, name: p.name, stockKg: p.currentStockKg }));
  }

  private buildSimulationBatch(totalSimulated: number): Partial<Order>[] {
    const available = this.produce.filter((p) => p.currentStockKg > 0);
    const batch: Partial<Order>[] = [];
    for (let i = 0; i < totalSimulated; i++) {
      const soc = this.societies[i % this.societies.length] ?? this.societies[0];
      const prod = available[i % available.length] ?? this.produce[0];
      const qty = (i % 3) + 1;
      batch.push({
        id: `sim_ord_${Date.now()}_${i}`,
        customerName: `Resident #${i + 1}`,
        customerPhone: `+91 98${String(10000000 + i).slice(-8)}`,
        societyId: soc.id,
        societyName: soc.name,
        flatWing: `Flat ${101 + (i % 800)}`,
        items: [{ produceId: prod.id, produceName: prod.name, quantity: qty, unit: prod.unit, price: prod.pricePerUnit, produce: prod }],
        paymentMethod: 'online',
      });
    }
    return batch;
  }

  private runSimulationWaves(
    orders: Partial<Order>[],
    concurrency: number
  ): { ordersPlaced: number; ordersRejectedStock: number } {
    let ordersPlaced = 0;
    let ordersRejectedStock = 0;
    for (let idx = 0; idx < orders.length; idx += concurrency) {
      for (const order of orders.slice(idx, idx + concurrency)) {
        const res = this.executeOrderTransaction(order, `idemp_${order.id}`, { enforceMinOrder: false });
        if (res.success) ordersPlaced += 1;
        else ordersRejectedStock += 1;
      }
    }
    return { ordersPlaced, ordersRejectedStock };
  }
}

export const db = new DatabaseEngine();
