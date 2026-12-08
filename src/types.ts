export type ProduceCategory = 'all' | 'vegetables' | 'fruits' | 'leafy' | 'roots' | 'staples' | 'bundles';

export type UserRole = 'resident' | 'farmer_admin';

export interface ProduceItem {
  id: string;
  name: string;
  hindiName: string;
  marathiName: string;
  category: 'vegetables' | 'fruits' | 'leafy' | 'roots' | 'staples' | 'bundles';
  description: string;
  image: string;
  pricePerUnit: number;
  marketPrice: number;
  unit: 'kg' | '500g' | '250g' | 'bunch' | 'pack' | 'box' | 'piece';
  isOrganic: boolean;
  pesticideFree: boolean;
  farmId: string;
  farmName: string;
  farmerName?: string;
  farmerContact?: string;
  farmLocation: string;
  harvestDate: string;
  shelfLifeDays: number;
  currentStockKg: number;
  lotNumber: string;
  nutritionalFacts: {
    calories: string;
    vitamins: string;
    fiber: string;
    waterContent: string;
  };
  grade: 'Grade A+' | 'Grade A' | 'Export Quality' | 'Certified Organic';
  minOrderQty: number;
  bulkDiscount?: {
    minQty: number;
    discountPercent: number;
  };
  rating: number;
  reviewsCount: number;
  originDistanceKm: number;
  storageTip: string;
}

export interface HarvestLot {
  id: string;
  produceId: string;
  produceName: string;
  lotNumber: string;
  harvestDate: string;
  harvestTime: string;
  initialStockKg: number;
  remainingStockKg: number;
  unitPrice: number;
  farmName: string;
  farmLocation: string;
  organicCertNo?: string;
  qrVerificationCode: string;
  qualityScore: number; // 1-100
  status: 'harvested' | 'quality_approved' | 'active' | 'depleted';
  notes?: string;
}

export interface DeliverySlot {
  id: string;
  label: string;
  timeRange: string;
  cutoffTime: string;
  isAvailable: boolean;
  ecoScoreBonus: string;
}

export interface HousingSociety {
  id: string;
  name: string;
  locality: string;
  city: string;
  pinCode: string;
  registeredResidents: number;
  ordersTodayCount: number;
  targetTierOrders: number;
  currentDiscountPercent: number;
  unlockedNextTier: boolean;
  deliverySlots: DeliverySlot[];
  gateOptions: string[];
  societyCoordinatorName: string;
  societyCoordinatorContact: string;
  co2SavedKg: number;
}

export interface CartItem {
  produce: ProduceItem;
  quantity: number;
}

export type OrderStatus = 
  | 'placed'
  | 'scheduled'
  | 'confirmed'
  | 'harvested'
  | 'farm_picked'
  | 'quality_checked'
  | 'out_for_delivery'
  | 'delivered'
  | 'settled'
  | 'cancelled';

export interface OrderStatusUpdate {
  status: OrderStatus;
  timestamp: string;
  title: string;
  note: string;
  location?: string;
}

export interface OrderLineItem {
  produceId?: string;
  produceName?: string;
  quantity: number;
  unit?: string;
  price?: number;
  produce?: ProduceItem;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  societyId: string;
  societyName: string;
  flatWing: string;
  gateSelected?: string;
  scheduledDate: string;
  deliverySlot?: DeliverySlot;
  items: OrderLineItem[];
  subtotal: number;
  societyDiscountAmount?: number;
  deliveryFee: number;
  total: number;
  paymentMethod: 'online' | 'cod' | 'upi' | 'card' | string;
  paymentStatus: 'pending' | 'paid' | 'settled' | 'refunded';
  billSettled?: boolean;
  billSettledAt?: string;
  orderStatus: OrderStatus;
  status?: OrderStatus;
  deliveryOtp?: string;
  deliveryNotes?: string;
  encryptedDeliveryNotes?: string;
  createdAt: string;
  statusHistory?: OrderStatusUpdate[];
  driverName?: string;
  driverPhone?: string;
  driverEtaMinutes?: number;
  driverLat?: number;
  driverLng?: number;
}

export interface RecurringSubscription {
  id: string;
  userId: string;
  userName: string;
  societyId: string;
  societyName: string;
  flatWing: string;
  basketTitle: string;
  frequency: 'daily' | 'alternate_days' | 'twice_weekly' | 'weekly';
  selectedDays: string[]; // e.g. ['Mon', 'Thu']
  preferredSlotId: string;
  deliverySlot?: DeliverySlot;
  items: { produceId: string; produceName: string; quantity: number; unit: string; price: number }[];
  totalPerDrop: number;
  nextDeliveryDate: string;
  status: 'active' | 'paused';
  createdAt: string;
}

export interface CustomerReview {
  id: string;
  produceId: string;
  produceName: string;
  authorName: string;
  societyName: string;
  rating: number;
  freshnessScore: number; // 1-5
  date: string;
  comment: string;
  verifiedBuyer: boolean;
  farmerReply?: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  societyId: string;
  societyName: string;
  flatWing: string;
  passkeyEnabled: boolean;
  biometricRegistered: boolean;
  walletBalance: number;
  authProvider: 'google' | 'github' | 'apple' | 'passkey' | 'credentials';
  avatar?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'deal' | 'harvest' | 'system' | 'security';
  timestamp: string;
  read: boolean;
  orderId?: string;
  linkText?: string;
}

export interface AnalyticsSummary {
  totalRevenue: number;
  totalOrders: number;
  totalProduceKgSold: number;
  activeSocietiesCount: number;
  carbonEmissionsSavedKg: number;
  avgOrderValue: number;
  fulfillmentRatePercent: number;
  revenueByDay: { day: string; revenue: number; orders: number }[];
  produceSales: { name: string; category: string; kgSold: number; revenue: number }[];
  societyDemand: { societyName: string; orders: number; revenue: number; residents: number }[];
  inventoryHealth: { 
    produceName: string; 
    remainingKg: number; 
    shelfLifeDaysRemaining: number; 
    urgency: 'critical' | 'warning' | 'good' 
  }[];
}

export interface QualityComplaint {
  id: string;
  ticketNumber: string;
  orderId?: string;
  orderNumber?: string;
  customerName: string;
  customerPhone: string;
  societyName: string;
  flatWing: string;
  produceName: string;
  issueType: 'rotten_spoiled' | 'damaged_transit' | 'pest_defect' | 'weight_shortage' | 'other';
  affectedQty: string;
  description: string;
  preferredAction: 'replacement_tomorrow' | 'refund_credit';
  status: 'pending' | 'replacement_scheduled' | 'refunded' | 'resolved';
  photoUrl?: string;
  createdAt: string;
  farmerNote?: string;
}

export interface OfflineAction {
  id: string;
  type: 'CREATE_ORDER' | 'UPDATE_LOT' | 'ADD_REVIEW' | 'UPDATE_STATUS';
  payload: Record<string, unknown>;
  timestamp: number;
}

export interface StoreSettings {
  // App & Brand Identity
  appName: string;
  appTagline: string;
  announcementBanner: string;
  showAnnouncement: boolean;
  heroBadgeText: string;

  // Farmer & Farm Details
  farmName: string;
  farmerName: string;
  farmerPhone: string;
  farmerEmail: string;
  upiId: string;
  upiBeneficiaryName?: string;
  paymentQrUrl?: string;
  paymentQrNotes?: string;
  farmAddress: string;
  farmDistanceKm: number;
  farmBio: string;

  // Schedule, Timings & Slots
  cutoffTime: string;
  morningSlotTitle: string;
  morningSlotRange: string;
  eveningSlotTitle: string;
  eveningSlotRange: string;
  operatingDays: string;

  // Pricing & Society Delivery Rules
  deliveryFee: number;
  freeDeliveryThreshold: number;
  minOrderAmount: number;
  societyBulkDiscountPercent: number;

  // Guarantee & Rotten Replacement Policy
  guaranteeHeadline: string;
  guaranteePolicy: string;
  supportWhatsapp: string;
  supportHours: string;
}
