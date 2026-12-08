import type { AnalyticsSummary, HousingSociety, Order, ProduceItem } from '../src/types.ts';
import { buildProduceMap, fromPaise, toPaise } from '../src/utils/pricing.ts';

/**
 * Deterministic real-time analytics aggregation engine using integer-paise math
 * and O(1) Map lookups (zero Math.random calls).
 * @module server/analytics
 */

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

function aggregateOrderSales(orders: readonly Order[], produceMap: Map<string, ProduceItem>): {
  revenuePaise: number;
  kgSold: number;
  deliveredCount: number;
  salesByProduce: Map<string, { kg: number; revenuePaise: number }>;
  revenueByDayMap: Map<string, { revenuePaise: number; orders: number }>;
} {
  let revenuePaise = 0;
  let kgSold = 0;
  let deliveredCount = 0;
  const salesByProduce = new Map<string, { kg: number; revenuePaise: number }>();
  const revenueByDayMap = new Map<string, { revenuePaise: number; orders: number }>();

  for (const order of orders) {
    const orderTotalPaise = toPaise(Number(order.total || 0));
    revenuePaise += orderTotalPaise;
    if (order.orderStatus === 'delivered' || order.billSettled) deliveredCount += 1;

    const dayKey = resolveDayLabel(order.createdAt);
    const dayAcc = revenueByDayMap.get(dayKey) || { revenuePaise: 0, orders: 0 };
    dayAcc.revenuePaise += orderTotalPaise;
    dayAcc.orders += 1;
    revenueByDayMap.set(dayKey, dayAcc);

    accumulateLineItems(order, produceMap, salesByProduce, (qty) => {
      kgSold += qty;
    });
  }

  return { revenuePaise, kgSold, deliveredCount, salesByProduce, revenueByDayMap };
}

function accumulateLineItems(
  order: Order,
  produceMap: Map<string, ProduceItem>,
  salesByProduce: Map<string, { kg: number; revenuePaise: number }>,
  addKg: (qty: number) => void
): void {
  for (const item of order.items || []) {
    const qty = Number(item.quantity || 1);
    const prodId = String(item.produceId || item.produce?.id || '');
    const unitPrice = Number(item.price || produceMap.get(prodId)?.pricePerUnit || 0);
    addKg(qty);

    if (!prodId) continue;
    const prev = salesByProduce.get(prodId) || { kg: 0, revenuePaise: 0 };
    prev.kg += qty;
    prev.revenuePaise += Math.round(toPaise(unitPrice) * qty);
    salesByProduce.set(prodId, prev);
  }
}

function resolveDayLabel(isoDate: string): string {
  const parsed = Date.parse(isoDate);
  if (Number.isNaN(parsed)) return 'Mon';
  return DAY_LABELS[new Date(parsed).getUTCDay()] ?? 'Mon';
}

function resolveUrgency(shelfLifeDays: number): 'critical' | 'warning' | 'good' {
  if (shelfLifeDays <= 3) return 'critical';
  if (shelfLifeDays <= 5) return 'warning';
  return 'good';
}

/**
 * Computes deterministic analytics metrics from live orders, produce catalog, and societies.
 * @param orders Active order records
 * @param produce Produce catalog items
 * @param societies Participating housing societies
 * @returns Full AnalyticsSummary payload
 */
export function computeAnalyticsSummary(
  orders: readonly Order[],
  produce: readonly ProduceItem[],
  societies: readonly HousingSociety[]
): AnalyticsSummary {
  const produceMap = buildProduceMap(produce);
  const agg = aggregateOrderSales(orders, produceMap);
  const totalOrders = orders.length;
  const avgOrderPaise = totalOrders > 0 ? Math.round(agg.revenuePaise / totalOrders) : 0;

  const revenueByDay = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
    const bucket = agg.revenueByDayMap.get(day);
    return { day, revenue: bucket ? fromPaise(bucket.revenuePaise) : 0, orders: bucket?.orders ?? 0 };
  });

  const produceSales = produce.slice(0, 6).map((p) => {
    const stats = agg.salesByProduce.get(p.id);
    const words = p.name.split(' ');
    return {
      name: `${words[0]} ${words[1] || ''}`.trim(),
      category: p.category,
      kgSold: stats?.kg ?? 0,
      revenue: stats ? fromPaise(stats.revenuePaise) : 0,
    };
  });

  const societyDemand = societies.map((s) => {
    const words = s.name.split(' ');
    return {
      societyName: `${words[0]} ${words[1] || ''}`.trim(),
      orders: s.ordersTodayCount,
      revenue: Math.round(s.ordersTodayCount * 195),
      residents: s.registeredResidents,
    };
  });

  const carbonSaved = societies.reduce((sum, s) => sum + s.co2SavedKg, 0);
  const fulfillmentPct = totalOrders > 0 ? Math.round((agg.deliveredCount / totalOrders) * 1000) / 10 : 100;

  return {
    totalRevenue: fromPaise(agg.revenuePaise),
    totalOrders,
    totalProduceKgSold: Math.round(agg.kgSold * 100) / 100,
    activeSocietiesCount: societies.length,
    carbonEmissionsSavedKg: Math.round(carbonSaved * 10) / 10,
    avgOrderValue: fromPaise(avgOrderPaise),
    fulfillmentRatePercent: fulfillmentPct,
    revenueByDay,
    produceSales,
    societyDemand,
    inventoryHealth: produce.slice(0, 5).map((p) => ({
      produceName: p.name,
      remainingKg: p.currentStockKg,
      shelfLifeDaysRemaining: p.shelfLifeDays,
      urgency: resolveUrgency(p.shelfLifeDays),
    })),
  };
}
