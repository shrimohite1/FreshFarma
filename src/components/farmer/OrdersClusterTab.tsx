import React, { useState, useMemo } from 'react';
import {
  Package,
  Filter,
  Check,
  CheckCircle2,
  MapPin,
  User,
  Phone,
  Home,
  Search,
  CheckCheck,
  AlertCircle,
  Trash2,
  RotateCcw,
} from 'lucide-react';
import type { HousingSociety, Order, OrderStatus } from '../../types';
import { formatInrFromPaise, toPaise } from '../../utils/pricing';
import { useDebounce } from '../../utils/useDebounce';

interface ConfirmRequest {
  title: string;
  message: string;
  confirmLabel: string;
  confirmVariant: 'danger' | 'warning' | 'primary';
  onConfirm: () => void | Promise<void>;
}

interface OrdersClusterTabProps {
  orders: Order[];
  societies: HousingSociety[];
  settleSocietyOrders: (societyName: string) => Promise<void>;
  settleOrderBill: (orderId: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  eraseAllOrders: () => Promise<void>;
  resetDemoOrders: () => Promise<void>;
  onRequestConfirm: (req: ConfirmRequest) => void;
}

function deduplicateAndFilterOrders(
  orders: readonly Order[],
  societyFilter: string,
  debouncedQuery: string
): Order[] {
  const seen = new Set<string>();
  const q = debouncedQuery.trim().toLowerCase();
  const targetSociety = societyFilter.toLowerCase();

  return orders.filter((order) => {
    if (!order || !order.id || seen.has(order.id)) return false;
    seen.add(order.id);

    const matchesSociety =
      societyFilter === 'all' || order.societyName.toLowerCase() === targetSociety;
    if (!matchesSociety) return false;
    if (!q) return true;

    return (
      order.customerName.toLowerCase().includes(q) ||
      order.flatWing.toLowerCase().includes(q) ||
      order.societyName.toLowerCase().includes(q) ||
      order.orderNumber.toLowerCase().includes(q) ||
      order.items.some((item) => (item.produceName || '').toLowerCase().includes(q))
    );
  });
}

function groupOrdersBySociety(orders: readonly Order[]): Map<string, Order[]> {
  const groups = new Map<string, Order[]>();
  for (const order of orders) {
    const society = order.societyName || 'General Delivery';
    const existing = groups.get(society);
    if (existing) {
      existing.push(order);
    } else {
      groups.set(society, [order]);
    }
  }
  return groups;
}

/**
 * Displays society-clustered orders with debounced search, O(1) society grouping,
 * integer-paise settlement totals, and bulk/individual bill actions.
 */
export const OrdersClusterTab: React.FC<OrdersClusterTabProps> = ({
  orders,
  societies,
  settleSocietyOrders,
  settleOrderBill,
  updateOrderStatus,
  deleteOrder,
  eraseAllOrders,
  resetDemoOrders,
  onRequestConfirm,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [societyFilter, setSocietyFilter] = useState('all');
  const debouncedQuery = useDebounce(searchQuery, 250);

  const filteredOrders = useMemo(
    () => deduplicateAndFilterOrders(orders, societyFilter, debouncedQuery),
    [orders, societyFilter, debouncedQuery]
  );

  const societyGroups = useMemo(
    () => groupOrdersBySociety(filteredOrders),
    [filteredOrders]
  );

  const societyEntries = useMemo(() => Array.from(societyGroups.entries()), [societyGroups]);

  return (
    <div className="space-y-6">
      <div className="ff-raised flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-4 rounded-2xl">
        <div className="relative flex-1">
          <label htmlFor="farmer-orders-search" className="sr-only">
            Search orders by customer, flat, produce, or society
          </label>
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" aria-hidden="true" />
          <input
            id="farmer-orders-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, flat no, produce, or society..."
            className="ff-inset-input w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl text-xs font-medium"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <label htmlFor="farmer-society-filter" className="sr-only">
              Filter by housing society
            </label>
            <select
              id="farmer-society-filter"
              value={societyFilter}
              onChange={(e) => setSocietyFilter(e.target.value)}
              className="ff-btn-surface ff-focus min-h-[42px] px-4 rounded-full text-xs font-semibold cursor-pointer tabular-nums"
            >
              <option value="all">All Housing Societies ({orders.length} orders)</option>
              {societies.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {orders.length > 0 ? (
            <button
              type="button"
              onClick={() =>
                onRequestConfirm({
                  title: 'Erase All Orders?',
                  message: `Permanently erase all ${orders.length} orders from the system? This action will immediately clear customer order histories and active deliveries.`,
                  confirmLabel: 'Yes, Erase All Orders',
                  confirmVariant: 'danger',
                  onConfirm: async () => {
                    await eraseAllOrders();
                  },
                })
              }
              className="ff-btn-amber ff-focus min-h-[42px] px-4 rounded-full text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer tabular-nums"
              title="Erase all orders from database and storage"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Erase All Orders ({orders.length})</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void resetDemoOrders()}
              className="ff-btn-surface ff-focus min-h-[42px] px-4 rounded-full text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer"
              title="Restore sample demo orders"
            >
              <RotateCcw className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>Load Demo Orders</span>
            </button>
          )}
        </div>
      </div>

      {societyEntries.length === 0 ? (
        <div className="ff-raised p-10 rounded-2xl text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-950/60 mx-auto flex items-center justify-center text-emerald-700 dark:text-emerald-400">
            <Package className="w-6 h-6" aria-hidden="true" />
          </div>
          <h4 className="font-display font-bold text-lg text-stone-900 dark:text-stone-100">
            No orders match your filter criteria
          </h4>
          <p className="text-xs text-stone-500 dark:text-stone-400 max-w-sm mx-auto">
            Residents can add items from the Morning Harvest Catalog and checkout to send orders directly here.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {societyEntries.map(([societyName, societyOrders]) => {
            const societyTotalPaise = societyOrders.reduce((sum, o) => sum + toPaise(o.total), 0);
            const pendingCount = societyOrders.filter((o) => !o.billSettled).length;
            const allSettled = pendingCount === 0;
            const formattedSocietyTotal = formatInrFromPaise(societyTotalPaise);

            return (
              <section
                key={societyName}
                aria-label={`${societyName} order cluster`}
                className="ff-raised rounded-2xl overflow-hidden"
              >
                <div className="bg-emerald-50/70 dark:bg-emerald-950/40 p-4 sm:p-5 border-b border-stone-200/80 dark:border-emerald-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl ff-btn-green flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display font-bold text-lg text-stone-900 dark:text-stone-100">
                          {societyName}
                        </h3>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white dark:bg-[#17221C] text-emerald-800 dark:text-emerald-200 border border-stone-200/80 dark:border-emerald-900 tabular-nums">
                          {societyOrders.length} {societyOrders.length === 1 ? 'Resident Order' : 'Resident Orders'}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5 tabular-nums">
                        Combined Batch Delivery Area · Total Society Volume:{' '}
                        <span className="font-bold text-amber-700 dark:text-amber-400">{formattedSocietyTotal}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {!allSettled ? (
                      <button
                        type="button"
                        onClick={() => void settleSocietyOrders(societyName)}
                        className="ff-btn-green ff-focus min-h-[42px] px-4 rounded-full font-semibold text-xs flex items-center gap-1.5 cursor-pointer tabular-nums"
                      >
                        <CheckCheck className="w-4 h-4" aria-hidden="true" />
                        <span>Settle All {pendingCount} Society Bills ({formattedSocietyTotal})</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5 px-4 min-h-[38px] bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200/80 dark:border-emerald-800/60 rounded-full font-semibold text-xs">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>All Society Bills Settled</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {societyOrders.map((order) => {
                    const isOnline = order.paymentMethod === 'online' || order.paymentMethod === 'upi';
                    const isSettled = Boolean(order.billSettled) || order.paymentStatus === 'settled';
                    const orderTotalLabel = formatInrFromPaise(toPaise(order.total));

                    return (
                      <article
                        key={order.id}
                        className={`p-4 rounded-2xl transition flex flex-col justify-between gap-3 text-xs ${
                          isSettled
                            ? 'ff-raised-sm opacity-90'
                            : 'ff-raised'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 border-b border-stone-200/80 dark:border-emerald-950/60 pb-3">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                              <span className="font-display font-bold text-base text-stone-900 dark:text-stone-100">
                                {order.customerName}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400 mt-0.5">
                              <Home className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{order.flatWing}</span>
                            </div>

                            {order.customerPhone && (
                              <a
                                href={`tel:${order.customerPhone}`}
                                className="flex items-center gap-1 text-[11px] font-medium text-stone-500 dark:text-stone-400 hover:text-emerald-700 mt-0.5 tabular-nums"
                              >
                                <Phone className="w-3 h-3" aria-hidden="true" />
                                <span>{order.customerPhone}</span>
                              </a>
                            )}
                          </div>

                          <div className="text-right flex flex-col items-end gap-1.5 tabular-nums">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-[11px] font-bold text-amber-700 dark:text-amber-400">
                                #{order.orderNumber}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onRequestConfirm({
                                    title: `Delete Order #${order.orderNumber}?`,
                                    message: `Permanently delete order #${order.orderNumber} for ${order.customerName}? This will remove it from the system records.`,
                                    confirmLabel: 'Delete Order',
                                    confirmVariant: 'danger',
                                    onConfirm: () => deleteOrder(order.id),
                                  })
                                }
                                aria-label={`Delete order ${order.orderNumber}`}
                                title="Delete this order"
                                className="ff-focus min-w-[32px] min-h-[32px] rounded-full text-stone-400 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/40 flex items-center justify-center transition cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>

                            {isSettled ? (
                              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 flex items-center gap-1">
                                <Check className="w-3 h-3" aria-hidden="true" />
                                <span>Settled {order.billSettledAt ? `(${order.billSettledAt})` : ''}</span>
                              </span>
                            ) : isOnline ? (
                              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200">
                                Online Paid
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" aria-hidden="true" />
                                <span>COD · Collect {orderTotalLabel}</span>
                              </span>
                            )}
                          </div>
                        </div>

                        {order.deliveryNotes && (
                          <div className="ff-inset p-2.5 rounded-xl text-[11px] text-stone-700 dark:text-stone-300">
                            <span className="font-semibold text-emerald-700 dark:text-emerald-400">Note: </span>
                            {order.deliveryNotes}
                          </div>
                        )}

                        <div className="space-y-1.5 py-1">
                          <span className="text-[10px] uppercase font-bold text-stone-500 dark:text-stone-400 block">
                            Items Ordered:
                          </span>
                          <div className="divide-y divide-stone-100 dark:divide-emerald-950/50">
                            {(order.items || []).map((item, idx) => {
                              const linePaise =
                                toPaise(item.price ?? item.produce?.pricePerUnit ?? 0) * item.quantity;
                              return (
                                <div key={`${item.produceId || 'item'}-${idx}`} className="flex justify-between items-center py-1.5 text-xs tabular-nums">
                                  <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
                                    <span className="font-medium text-stone-900 dark:text-stone-100">
                                      {item.produceName || item.produce?.name || 'Produce Item'}
                                    </span>
                                    <span className="text-[11px] text-stone-500 dark:text-stone-400">
                                      ({item.quantity} {item.unit || item.produce?.unit || 'unit'})
                                    </span>
                                  </div>
                                  <span className="font-display font-bold text-stone-900 dark:text-stone-100">
                                    {formatInrFromPaise(linePaise)}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-stone-200/80 dark:border-emerald-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 tabular-nums">
                          <div>
                            <span className="text-[10px] uppercase text-stone-500 dark:text-stone-400 font-bold block">
                              Order Total
                            </span>
                            <span className="font-display font-bold text-lg text-stone-900 dark:text-stone-100">
                              {orderTotalLabel}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {!isSettled ? (
                              <button
                                type="button"
                                onClick={() => void settleOrderBill(order.id)}
                                className={`ff-focus min-h-[40px] px-4 rounded-full font-semibold text-xs flex items-center gap-1.5 cursor-pointer ${
                                  order.paymentMethod === 'cod' ? 'ff-btn-amber' : 'ff-btn-green'
                                }`}
                              >
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>
                                  {order.paymentMethod === 'cod'
                                    ? `Collect Cash & Settle (${orderTotalLabel})`
                                    : `Settle Bill (${orderTotalLabel})`}
                                </span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => void updateOrderStatus(order.id, 'placed')}
                                className="ff-btn-surface ff-focus min-h-[38px] px-3.5 rounded-full text-[11px] font-semibold cursor-pointer"
                              >
                                Mark Unsettled
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
