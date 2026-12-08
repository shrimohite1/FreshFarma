import type {
  AppUser,
  CartItem,
  CustomerReview,
  DeliverySlot,
  HarvestLot,
  HousingSociety,
  Order,
  ProduceItem,
  QualityComplaint,
  RecurringSubscription,
} from '../types';
import { generateSecureDigits, generateSecureId } from '../utils/localFallback';
import { sanitizePII, stripHtmlAndBound } from '../utils/piiSanitizer';

/**
 * Pure entity builders for FreshFarma orders, harvest lots, complaints, reviews, and subscriptions.
 * Enforces CSPRNG identifiers, PII masking on notes/descriptions, and strict defaults.
 * @module context/entityBuilders
 */

/**
 * Builds a validated ProduceItem entity using CSPRNG lot numbers and identifiers.
 */
export function buildProduceEntity(produceData: Partial<ProduceItem>): ProduceItem {
  const safeName = stripHtmlAndBound(produceData.name || 'Fresh Harvest', 120).text;
  const safeDesc = stripHtmlAndBound(produceData.description || 'Dawn harvested fresh produce.', 500).text;
  return {
    id: produceData.id || generateSecureId('prod'),
    name: safeName,
    hindiName: stripHtmlAndBound(produceData.hindiName || '', 120).text,
    marathiName: stripHtmlAndBound(produceData.marathiName || '', 120).text,
    category: produceData.category || 'vegetables',
    description: safeDesc,
    image:
      produceData.image ||
      'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&w=600&q=80',
    pricePerUnit: produceData.pricePerUnit || 40,
    marketPrice: produceData.marketPrice || 55,
    unit: produceData.unit || 'kg',
    isOrganic: produceData.isOrganic ?? true,
    pesticideFree: produceData.pesticideFree ?? true,
    farmId: produceData.farmId || 'farm_sahyadri',
    farmName: stripHtmlAndBound(produceData.farmName || 'Narayangaon Farm', 120).text,
    farmLocation: stripHtmlAndBound(produceData.farmLocation || 'Pune', 120).text,
    harvestDate: produceData.harvestDate || 'Today 05:30 AM',
    shelfLifeDays: produceData.shelfLifeDays || 4,
    currentStockKg: produceData.currentStockKg ?? 100,
    lotNumber: produceData.lotNumber || `LOT-${generateSecureDigits(4)}`,
    nutritionalFacts: produceData.nutritionalFacts || {
      calories: '25 kcal/100g',
      vitamins: 'Vitamin C, Iron',
      fiber: '2.5g',
      waterContent: '90%',
    },
    grade: produceData.grade || 'Export Quality',
    minOrderQty: produceData.minOrderQty ?? 1,
    rating: produceData.rating ?? 4.9,
    reviewsCount: produceData.reviewsCount ?? 1,
    originDistanceKm: produceData.originDistanceKm ?? 48,
    storageTip: stripHtmlAndBound(produceData.storageTip || 'Keep in crisper drawer.', 300).text,
  };
}

/**
 * Builds a validated Order entity with CSPRNG order code, OTP, and PII-masked delivery notes.
 */
export function buildOrderEntity(
  orderData: Partial<Order>,
  currentUser: AppUser,
  currentSociety: HousingSociety,
  selectedSlot: DeliverySlot,
  cart: readonly CartItem[],
  cartSubtotal: number,
  cartTotal: number
): Order {
  const isOnline =
    orderData.paymentMethod === 'online' ||
    orderData.paymentMethod === 'upi' ||
    orderData.paymentMethod === 'card';
  const rawNotes = orderData.deliveryNotes || '';
  const sanitizedNotes = sanitizePII(rawNotes).sanitizedText;
  const customerName = stripHtmlAndBound(orderData.customerName || currentUser.name || 'Society Resident', 100).text;
  const flatWing = stripHtmlAndBound(orderData.flatWing || currentUser.flatWing || 'Flat 101', 80).text;
  const societyName = stripHtmlAndBound(orderData.societyName || currentSociety.name, 120).text;

  return {
    id: orderData.id || generateSecureId('ord'),
    orderNumber: orderData.orderNumber || `FF-2026-${generateSecureDigits(4)}`,
    customerId: orderData.customerId || currentUser.id || generateSecureId('cust'),
    customerName,
    customerPhone: stripHtmlAndBound(orderData.customerPhone || currentUser.phone || '+91 98000 00000', 25).text,
    societyId: orderData.societyId || currentSociety.id,
    societyName,
    flatWing,
    gateSelected: orderData.gateSelected || currentSociety.gateOptions[0] || 'Main Gate',
    scheduledDate: orderData.scheduledDate || new Date().toISOString().split('T')[0],
    deliverySlot: orderData.deliverySlot || selectedSlot,
    items:
      orderData.items ||
      cart.map((c) => ({
        produceId: c.produce.id,
        produceName: c.produce.name,
        quantity: c.quantity,
        unit: c.produce.unit,
        price: c.produce.pricePerUnit,
        produce: c.produce,
      })),
    subtotal: orderData.subtotal ?? cartSubtotal,
    societyDiscountAmount: orderData.societyDiscountAmount ?? 0,
    deliveryFee: orderData.deliveryFee ?? 0,
    total: orderData.total ?? cartTotal,
    paymentMethod: isOnline ? 'online' : 'cod',
    paymentStatus: isOnline ? 'paid' : 'pending',
    billSettled: orderData.billSettled ?? false,
    orderStatus: orderData.orderStatus || 'placed',
    deliveryNotes: sanitizedNotes,
    deliveryOtp: orderData.deliveryOtp || generateSecureDigits(4),
    createdAt: orderData.createdAt || new Date().toISOString(),
    statusHistory: orderData.statusHistory || [
      {
        status: 'placed',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        title: 'Order Confirmed',
        note: `Received from ${customerName} (${flatWing}) for ${societyName}`,
      },
    ],
  };
}

/**
 * Builds a validated HarvestLot entity.
 */
export function buildHarvestLotEntity(lotData: Partial<HarvestLot>): HarvestLot {
  const lotNumber = lotData.lotNumber || `LOT-${generateSecureDigits(4)}`;
  return {
    id: lotData.id || generateSecureId('lot'),
    produceId: lotData.produceId || 'prod_1',
    produceName: stripHtmlAndBound(lotData.produceName || 'Fresh Produce', 120).text,
    lotNumber,
    harvestDate: lotData.harvestDate || new Date().toISOString().split('T')[0],
    harvestTime: lotData.harvestTime || '06:00 AM',
    initialStockKg: lotData.initialStockKg || 50,
    remainingStockKg: lotData.remainingStockKg ?? lotData.initialStockKg ?? 50,
    unitPrice: lotData.unitPrice || 40,
    farmName: stripHtmlAndBound(lotData.farmName || 'Sahyadri Agro Collective', 120).text,
    farmLocation: stripHtmlAndBound(lotData.farmLocation || 'Narayangaon Farm, Junnar', 120).text,
    qualityScore: lotData.qualityScore ?? 98,
    status: lotData.status || 'active',
    qrVerificationCode: lotData.qrVerificationCode || `QR-VERIFY-${lotNumber}`,
  };
}

/**
 * Builds a validated QualityComplaint ticket with local PII masking on description.
 */
export function buildComplaintEntity(
  complaintData: Partial<QualityComplaint>,
  currentUser: AppUser,
  currentSociety: HousingSociety
): QualityComplaint {
  const safeDescription = sanitizePII(complaintData.description || 'Defective item').sanitizedText;
  const action = complaintData.preferredAction || 'replacement_tomorrow';
  return {
    id: complaintData.id || generateSecureId('comp'),
    ticketNumber: complaintData.ticketNumber || `REP-${generateSecureDigits(4)}`,
    orderId: complaintData.orderId,
    orderNumber: complaintData.orderNumber,
    customerName: stripHtmlAndBound(complaintData.customerName || currentUser.name, 100).text,
    customerPhone: stripHtmlAndBound(complaintData.customerPhone || currentUser.phone, 25).text,
    societyName: stripHtmlAndBound(complaintData.societyName || currentSociety.name, 120).text,
    flatWing: stripHtmlAndBound(complaintData.flatWing || currentUser.flatWing, 80).text,
    produceName: stripHtmlAndBound(complaintData.produceName || 'Fresh Item', 120).text,
    issueType: complaintData.issueType || 'rotten_spoiled',
    affectedQty: stripHtmlAndBound(complaintData.affectedQty || '500g', 40).text,
    description: safeDescription,
    preferredAction: action,
    status: action === 'replacement_tomorrow' ? 'replacement_scheduled' : 'pending',
    photoUrl: complaintData.photoUrl,
    createdAt: complaintData.createdAt || 'Just now',
  };
}

/**
 * Builds a validated CustomerReview entity with PII masking on comment text.
 */
export function buildReviewEntity(
  reviewData: Partial<CustomerReview>,
  currentUser: AppUser,
  currentSociety: HousingSociety
): CustomerReview {
  const safeComment = sanitizePII(reviewData.comment || 'Crisp and very fresh produce!').sanitizedText;
  return {
    id: reviewData.id || generateSecureId('rev'),
    produceId: reviewData.produceId || 'prod_1',
    produceName: stripHtmlAndBound(reviewData.produceName || 'Fresh Item', 120).text,
    authorName: stripHtmlAndBound(reviewData.authorName || currentUser.name, 100).text,
    societyName: stripHtmlAndBound(
      reviewData.societyName || `${currentSociety.name} (${currentUser.flatWing})`,
      150
    ).text,
    rating: reviewData.rating || 5,
    freshnessScore: reviewData.freshnessScore || 5,
    date: reviewData.date || 'Just now',
    comment: safeComment,
    verifiedBuyer: reviewData.verifiedBuyer ?? true,
  };
}

/**
 * Builds a validated RecurringSubscription entity.
 */
export function buildSubscriptionEntity(
  subData: Partial<RecurringSubscription>,
  currentUser: AppUser,
  currentSociety: HousingSociety,
  selectedSlot: DeliverySlot
): RecurringSubscription {
  return {
    id: subData.id || generateSecureId('sub'),
    userId: subData.userId || currentUser.id,
    userName: stripHtmlAndBound(subData.userName || currentUser.name, 100).text,
    societyId: subData.societyId || currentSociety.id,
    societyName: stripHtmlAndBound(subData.societyName || currentSociety.name, 120).text,
    flatWing: stripHtmlAndBound(subData.flatWing || currentUser.flatWing || 'Flat 604', 80).text,
    basketTitle: stripHtmlAndBound(subData.basketTitle || 'Weekly Society Fresh Basket', 120).text,
    frequency: subData.frequency || 'twice_weekly',
    selectedDays: subData.selectedDays || ['Mon', 'Thu'],
    preferredSlotId: subData.preferredSlotId || selectedSlot.id,
    items: subData.items || [],
    totalPerDrop: subData.totalPerDrop || 150,
    nextDeliveryDate: subData.nextDeliveryDate || 'Upcoming Thursday',
    status: subData.status || 'active',
    createdAt: subData.createdAt || new Date().toISOString().split('T')[0],
  };
}
