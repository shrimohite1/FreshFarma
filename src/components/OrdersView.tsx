import React, { useState, useMemo } from 'react';
import {
  MapPin,
  CheckCircle2,
  Truck,
  Clock,
  User,
  Home,
  Check,
  AlertCircle,
  Phone,
  MessageCircle,
  ShoppingBag,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatInr, formatInrFromPaise, toPaise } from '../utils/pricing';

interface OrdersViewProps {
  onBrowseCatalog?: () => void;
}

/**
 * Resident live orders view showing gate OTPs, dispatch progress, WhatsApp farmer links,
 * and one-click quality replacement escalation.
 */
export const OrdersView: React.FC<OrdersViewProps> = ({ onBrowseCatalog }) => {
  const { customerOrders, openComplaintModal, storeSettings } = useApp();
  const [filter, setFilter] = useState<'all' | 'active' | 'settled'>('all');

  const filteredOrders = useMemo(() => {
    const seen = new Set<string>();
    return customerOrders.filter((o) => {
      if (!o || !o.id || seen.has(o.id)) return false;
      seen.add(o.id);
      const isCompleted = o.billSettled || o.orderStatus === 'delivered' || o.status === 'delivered';
      if (filter === 'active') return !isCompleted;
      if (filter === 'settled') return isCompleted;
      return true;
    });
  }, [customerOrders, filter]);

  const activeOrders = useMemo(() => {
    const seen = new Set<string>();
    return customerOrders.filter((o) => {
      if (!o || !o.id || seen.has(o.id)) return false;
      seen.add(o.id);
      return !o.billSettled && o.orderStatus !== 'delivered' && o.status !== 'delivered';
    });
  }, [customerOrders]);

  const latestActiveOrder = activeOrders.length > 0 ? activeOrders[0] : null;

  return (
    <section aria-label="My resident orders" className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-stone-900 dark:text-stone-100">
            My Live Orders
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-0.5">
            Track real-time farm dispatch status and gate delivery OTPs.
          </p>
        </div>

        <div className="flex items-center gap-1 ff-inset p-1 rounded-full text-xs font-semibold self-start sm:self-auto overflow-x-auto max-w-full tabular-nums">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-full transition whitespace-nowrap cursor-pointer ff-focus ${
              filter === 'all'
                ? 'bg-white dark:bg-[#23332B] text-emerald-800 dark:text-emerald-200 shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
            }`}
          >
            All ({customerOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('active')}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-full transition whitespace-nowrap cursor-pointer ff-focus ${
              filter === 'active'
                ? 'bg-white dark:bg-[#23332B] text-emerald-800 dark:text-emerald-200 shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
            }`}
          >
            In-Transit ({activeOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('settled')}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-full transition whitespace-nowrap cursor-pointer ff-focus ${
              filter === 'settled'
                ? 'bg-white dark:bg-[#23332B] text-emerald-800 dark:text-emerald-200 shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
            }`}
          >
            Completed ({customerOrders.length - activeOrders.length})
          </button>
        </div>
      </div>

      {latestActiveOrder && (
        <div className="ff-banner p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200/80 dark:border-emerald-950/60 pb-3.5">
            <div className="flex items-center gap-3">
              <span className="relative flex h-3 w-3" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-600 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-700" />
              </span>
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-amber-700 dark:text-amber-400">
                  LIVE DISPATCH IN PROGRESS
                </span>
                <h2 className="font-display font-bold text-lg sm:text-xl text-stone-900 dark:text-stone-100 tabular-nums">
                  Order #{latestActiveOrder.orderNumber}
                </h2>
              </div>
            </div>

            <div className="ff-raised-sm px-4 py-2 rounded-2xl flex items-center gap-3 self-start sm:self-auto">
              <div className="text-left">
                <span className="text-[9px] uppercase tracking-wider text-stone-500 font-bold block">
                  Gate Delivery OTP
                </span>
                <span className="font-mono font-bold text-base text-emerald-700 dark:text-emerald-400 tracking-widest block tabular-nums">
                  {latestActiveOrder.deliveryOtp || '8421'}
                </span>
              </div>
              <div className="text-[10px] text-stone-500 leading-tight max-w-[110px] hidden sm:block">
                Share with farmer at society gate
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
            <div className="p-3 rounded-2xl ff-raised-sm">
              <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold text-xs">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>1. Harvested</span>
              </div>
              <p className="text-[10px] text-stone-500 mt-1">Sunrise at {storeSettings.appName} Farm</p>
            </div>

            <div className="p-3 rounded-2xl ff-raised-sm">
              <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold text-xs">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>2. Packed in Crate</span>
              </div>
              <p className="text-[10px] text-stone-500 mt-1">Grade A+ Organic Checked</p>
            </div>

            <div className="p-3 rounded-2xl ff-btn-green">
              <div className="flex items-center gap-1.5 font-semibold text-xs">
                <Truck className="w-3.5 h-3.5 animate-pulse shrink-0" aria-hidden="true" />
                <span>3. EV Van En Route</span>
              </div>
              <p className="text-[10px] text-emerald-100 mt-1 tabular-nums">
                Slot: {latestActiveOrder.deliverySlot?.timeRange || storeSettings.morningSlotRange}
              </p>
            </div>

            <div className="p-3 rounded-2xl ff-inset opacity-85">
              <div className="flex items-center gap-1.5 text-stone-500 font-semibold text-xs">
                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>4. Gate Handover</span>
              </div>
              <p className="text-[10px] text-stone-500 mt-1">{latestActiveOrder.societyName}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
            <div className="flex items-center gap-2 text-stone-800 dark:text-stone-200 tabular-nums">
              <span className="font-semibold">Direct Farmer:</span>
              <span>{storeSettings.farmerName}</span>
              <span className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                ({storeSettings.farmerPhone})
              </span>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`https://wa.me/${storeSettings.farmerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                  `Hello ${storeSettings.farmerName}, inquiring regarding my live Order #${latestActiveOrder.orderNumber} for ${latestActiveOrder.societyName} (${latestActiveOrder.flatWing}).`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[38px] px-4 py-2 rounded-full ff-btn-green font-semibold flex items-center gap-1.5 ff-focus"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>WhatsApp Farmer</span>
              </a>
              <a
                href={`tel:${storeSettings.farmerPhone}`}
                className="min-h-[38px] px-4 py-2 rounded-full ff-btn-surface font-semibold flex items-center gap-1.5 ff-focus"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span>Call</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {filteredOrders.length === 0 ? (
        <div className="ff-raised rounded-2xl p-10 sm:p-14 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-700 dark:text-emerald-400 mx-auto">
            <ShoppingBag className="w-8 h-8" aria-hidden="true" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="font-display font-bold text-xl text-stone-900 dark:text-stone-100">
              No orders found for your resident account
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">
              When you place an order from the morning harvest catalog, your private dispatch status, gate delivery OTP, and payment receipt will appear here.
            </p>
          </div>
          {onBrowseCatalog && (
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="min-h-[42px] inline-flex items-center gap-2 px-6 py-2 ff-btn-green font-semibold text-xs sm:text-sm rounded-full cursor-pointer ff-focus"
            >
              <span>Explore Morning Harvest</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredOrders.map((order, oIdx) => {
            const isOnline = order.paymentMethod === 'online' || order.paymentMethod === 'upi';
            const isSettled = order.billSettled || order.paymentStatus === 'settled';

            return (
              <article
                key={`cust-order-${order.id || oIdx}-${oIdx}`}
                className="ff-card-3d p-5 flex flex-col justify-between gap-3.5 text-xs"
              >
                <div className="flex items-start justify-between border-b border-stone-200/80 dark:border-emerald-950/60 pb-3">
                  <div>
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="font-mono font-bold text-xs text-amber-700 dark:text-amber-400">
                        #{order.orderNumber}
                      </span>
                      <span className="text-[11px] text-stone-500">
                        {order.createdAt
                          ? new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                          : 'Today'}
                      </span>
                    </div>

                    <div className="font-display font-bold text-base text-stone-900 dark:text-stone-100 mt-1 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                      <span>{order.customerName}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-semibold mt-0.5">
                      <Home className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{order.flatWing}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-stone-500 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                      <span>{order.societyName}</span>
                    </div>
                  </div>

                  <div className="text-right flex flex-col items-end gap-1.5 tabular-nums">
                    {isSettled ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                        <Check className="w-3 h-3" aria-hidden="true" />
                        <span>Bill Settled</span>
                      </span>
                    ) : isOnline ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                        Online Paid
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" aria-hidden="true" />
                        <span>Cash on Delivery</span>
                      </span>
                    )}

                    <span className="font-display font-bold text-xl text-stone-900 dark:text-stone-100">
                      {formatInr(order.total)}
                    </span>

                    <span className="text-[10px] font-mono text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-full font-bold">
                      OTP: {order.deliveryOtp || '8421'}
                    </span>
                  </div>
                </div>

                <div className="space-y-1 py-1">
                  <span className="text-[10px] uppercase font-bold text-stone-500 block">
                    Ordered Farm Produce:
                  </span>
                  <div className="space-y-1">
                    {(order.items || []).map((item, idx) => (
                      <div key={`${item.produceId || 'item'}-${idx}`} className="flex justify-between items-center text-[11px] tabular-nums">
                        <span className="text-stone-800 dark:text-stone-200 font-medium">
                          · {item.produceName || item.produce?.name || 'Produce Item'} ({item.quantity}{' '}
                          {item.unit || item.produce?.unit || 'unit'})
                        </span>
                        <span className="font-mono font-semibold text-stone-900 dark:text-stone-100">
                          {formatInrFromPaise(toPaise(item.price || item.produce?.pricePerUnit || 0) * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {order.deliveryNotes && (
                  <div className="p-2.5 ff-inset rounded-xl text-[11px] text-stone-700 dark:text-stone-300">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">Note: </span>
                    {order.deliveryNotes}
                  </div>
                )}

                <div className="pt-2.5 border-t border-stone-200/80 dark:border-emerald-950/60 flex items-center justify-between">
                  <span className="text-[11px] text-stone-500">Issue with delivered item?</span>
                  <button
                    type="button"
                    onClick={() =>
                      openComplaintModal({
                        orderId: order.id,
                        orderNumber: order.orderNumber,
                        customerName: order.customerName,
                        societyName: order.societyName,
                        flatWing: order.flatWing,
                        produceName: order.items?.[0]?.produceName || order.items?.[0]?.produce?.name,
                      })
                    }
                    className="text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-amber-700 dark:hover:text-amber-400 underline underline-offset-4 transition cursor-pointer rounded px-1 py-0.5 ff-focus"
                  >
                    Report Quality Issue
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
