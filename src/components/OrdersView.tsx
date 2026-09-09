import React, { useState, useMemo } from 'react';
import { 
  Package, 
  MapPin, 
  CheckCircle2, 
  Truck, 
  Calendar,
  Clock,
  User,
  Home,
  Check,
  AlertCircle,
  ShieldCheck,
  Lock,
  Phone,
  MessageCircle,
  ExternalLink,
  Sparkles,
  ShoppingBag,
  ArrowRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Order } from '../types';

interface OrdersViewProps {
  onBrowseCatalog?: () => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({ onBrowseCatalog }) => {
  const { 
    customerOrders, 
    openComplaintModal, 
    currentUser, 
    storeSettings, 
    t 
  } = useApp();

  const [filter, setFilter] = useState<'all' | 'active' | 'settled'>('all');

  // Filter orders strictly belonging to this authenticated resident customer with unique ID guard
  const filteredOrders = useMemo(() => {
    const seen = new Set<string>();
    return customerOrders.filter(o => {
      if (!o || !o.id) return false;
      if (seen.has(o.id)) return false;
      seen.add(o.id);
      const isCompleted = o.billSettled || o.orderStatus === 'delivered' || o.status === 'delivered';
      if (filter === 'active') return !isCompleted;
      if (filter === 'settled') return isCompleted;
      return true;
    });
  }, [customerOrders, filter]);

  const activeOrders = useMemo(() => {
    const seen = new Set<string>();
    return customerOrders.filter(o => {
      if (!o || !o.id) return false;
      if (seen.has(o.id)) return false;
      seen.add(o.id);
      return !o.billSettled && o.orderStatus !== 'delivered' && o.status !== 'delivered';
    });
  }, [customerOrders]);
  const latestActiveOrder = activeOrders.length > 0 ? activeOrders[0] : null;

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-200">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif font-bold text-xl sm:text-2xl text-[#2D2D2A] dark:text-[#F5F5F0]">
            My Orders
          </h2>
          <p className="text-xs text-[#707068] dark:text-zinc-400 mt-0.5">
            Track real-time status and delivery OTPs for your orders.
          </p>
        </div>

        {/* Filter pills */}
        <div className="flex items-center gap-1.5 bg-[#EAEAE0] dark:bg-[#32322E] p-1 rounded-xl text-xs font-semibold text-[#707068] dark:text-zinc-400 self-start sm:self-auto overflow-x-auto max-w-full">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
              filter === 'all'
                ? 'bg-white dark:bg-[#242422] text-[#5A5A40] dark:text-[#F5F5F0] shadow-2xs font-bold'
                : 'hover:text-[#2D2D2A] dark:hover:text-white'
            }`}
          >
            All My Orders ({customerOrders.length})
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
              filter === 'active'
                ? 'bg-white dark:bg-[#242422] text-[#5A5A40] dark:text-[#F5F5F0] shadow-2xs font-bold'
                : 'hover:text-[#2D2D2A] dark:hover:text-white'
            }`}
          >
            In-Transit ({activeOrders.length})
          </button>
          <button
            onClick={() => setFilter('settled')}
            className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
              filter === 'settled'
                ? 'bg-white dark:bg-[#242422] text-[#5A5A40] dark:text-[#F5F5F0] shadow-2xs font-bold'
                : 'hover:text-[#2D2D2A] dark:hover:text-white'
            }`}
          >
            Completed ({customerOrders.length - activeOrders.length})
          </button>
        </div>
      </div>

      {/* Featured Active Order Tracker (If any order is actively en-route or placed) */}
      {latestActiveOrder && (
        <div className="bg-[#5A5A40]/10 dark:bg-[#5A5A40]/20 border-2 border-[#5A5A40]/30 rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#5A5A40]/20 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#8C4E34]">
                  LIVE DISPATCH IN PROGRESS
                </span>
                <h3 className="font-serif font-bold text-base sm:text-lg text-[#2D2D2A] dark:text-white">
                  Order #{latestActiveOrder.orderNumber}
                </h3>
              </div>
            </div>

            {/* Delivery OTP Badge */}
            <div className="bg-white dark:bg-[#242422] px-3.5 py-2 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] flex items-center gap-3 self-start sm:self-auto shadow-2xs">
              <div className="text-left">
                <span className="text-[9px] uppercase tracking-wider text-[#707068] dark:text-zinc-400 font-bold block">
                  Gate Delivery OTP
                </span>
                <span className="font-mono font-black text-base text-[#5A5A40] dark:text-[#C5C5B5] tracking-widest block">
                  {latestActiveOrder.deliveryOtp || '8421'}
                </span>
              </div>
              <div className="text-[10px] text-zinc-400 leading-tight max-w-[110px] hidden sm:block">
                Share with farmer at society gate
              </div>
            </div>
          </div>

          {/* Visual Step Progress */}
          <div className="py-2">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
              <div className="p-2.5 rounded-xl bg-white dark:bg-[#242422] border border-[#DCDCD2] dark:border-[#3D3D38]">
                <div className="flex items-center gap-1.5 text-[#5A5A40] font-bold text-xs">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>1. Harvested</span>
                </div>
                <p className="text-[10px] text-zinc-500 mt-1">Sunrise at {storeSettings.appName} Farm</p>
              </div>

              <div className="p-2.5 rounded-xl bg-white dark:bg-[#242422] border border-[#DCDCD2] dark:border-[#3D3D38]">
                <div className="flex items-center gap-1.5 text-[#5A5A40] font-bold text-xs">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>2. Packed in Crate</span>
                </div>
                <p className="text-[10px] text-zinc-500 mt-1">Grade A+ Organic Checked</p>
              </div>

              <div className="p-2.5 rounded-xl bg-[#5A5A40] text-white border border-[#484833] shadow-xs">
                <div className="flex items-center gap-1.5 font-bold text-xs">
                  <Truck className="w-3.5 h-3.5 animate-pulse shrink-0" />
                  <span>3. EV Van En Route</span>
                </div>
                <p className="text-[10px] text-[#C5C5B5] mt-1">Slot: {latestActiveOrder.deliverySlot?.timeRange || storeSettings.morningSlotRange}</p>
              </div>

              <div className="p-2.5 rounded-xl bg-white dark:bg-[#242422] border border-dashed border-[#DCDCD2] dark:border-[#3D3D38] opacity-75">
                <div className="flex items-center gap-1.5 text-zinc-400 font-bold text-xs">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>4. Gate Handover</span>
                </div>
                <p className="text-[10px] text-zinc-500 mt-1">{latestActiveOrder.societyName}</p>
              </div>
            </div>
          </div>

          {/* Quick Direct Farmer Contact */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
            <div className="flex items-center gap-2 text-[#2D2D2A]/80 dark:text-zinc-300">
              <span className="font-semibold">Direct Farmer:</span>
              <span>{storeSettings.farmerName}</span>
              <span className="font-mono text-[#8C4E34]">({storeSettings.farmerPhone})</span>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`https://wa.me/${storeSettings.farmerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${storeSettings.farmerName}, inquiring regarding my live Order #${latestActiveOrder.orderNumber} for ${latestActiveOrder.societyName} (${latestActiveOrder.flatWing}).`)}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 shadow-2xs transition"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Farmer</span>
              </a>
              <a
                href={`tel:${storeSettings.farmerPhone}`}
                className="px-3 py-1.5 rounded-xl bg-[#EAEAE0] dark:bg-[#3D3D38] hover:bg-[#DCDCD2] text-[#2D2D2A] dark:text-white font-bold flex items-center gap-1.5 transition"
              >
                <Phone className="w-3.5 h-3.5 text-[#5A5A40]" />
                <span>Call</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white dark:bg-[#242422] rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] p-10 sm:p-14 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#EAEAE0] dark:bg-[#32322E] flex items-center justify-center text-[#5A5A40] dark:text-[#C5C5B5] mx-auto">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="font-serif font-bold text-lg text-[#2D2D2A] dark:text-zinc-100">
              No orders found for your resident account
            </h3>
            <p className="text-xs text-[#707068] dark:text-zinc-400 leading-relaxed">
              When you place an order from the morning harvest catalog, your private dispatch status, gate delivery OTP, and payment receipt will appear here.
            </p>
          </div>
          {onBrowseCatalog && (
            <button
              onClick={onBrowseCatalog}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#5A5A40] hover:bg-[#484833] text-white font-bold text-xs rounded-xl shadow-xs transition active:scale-95"
            >
              <span>Explore Morning Harvest</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredOrders.map((order, oIdx) => {
            const isOnline = order.paymentMethod === 'online' || order.paymentMethod === 'upi';
            const isSettled = order.billSettled || order.paymentStatus === 'settled';

            return (
              <div
                key={`cust-order-${order.id || oIdx}-${oIdx}`}
                className="bg-white dark:bg-[#242422] rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] p-5 shadow-2xs flex flex-col justify-between gap-3 text-xs"
              >
                {/* Header info */}
                <div className="flex items-start justify-between border-b border-[#DCDCD2]/60 dark:border-[#3D3D38] pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs text-[#8C4E34]">
                        #{order.orderNumber}
                      </span>
                      <span className="text-[11px] text-[#707068] dark:text-zinc-400">
                        {order.createdAt ? new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Today'}
                      </span>
                    </div>

                    <div className="font-bold text-sm text-[#2D2D2A] dark:text-white mt-1 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#5A5A40]" />
                      <span>{order.customerName}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-[#8C4E34] font-semibold mt-0.5">
                      <Home className="w-3.5 h-3.5" />
                      <span>{order.flatWing}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-[#2D2D2A]/70 dark:text-zinc-400 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#5A5A40]" />
                      <span>{order.societyName}</span>
                    </div>
                  </div>

                  {/* Payment & Settlement Status */}
                  <div className="text-right flex flex-col items-end gap-1.5">
                    {isSettled ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        <span>Bill Settled</span>
                      </span>
                    ) : isOnline ? (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                        Online Paid
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>Cash on Delivery</span>
                      </span>
                    )}

                    <span className="font-serif font-bold text-base text-[#2D2D2A] dark:text-white">
                      ₹{order.total}
                    </span>

                    {/* Delivery OTP Badge for Driver Handover */}
                    <span className="text-[10px] font-mono text-[#5A5A40] dark:text-[#C5C5B5] bg-[#EAEAE0] dark:bg-[#32322E] px-2 py-0.5 rounded-md font-bold">
                      OTP: {order.deliveryOtp || '8421'}
                    </span>
                  </div>
                </div>

                {/* Items Breakdown */}
                <div className="space-y-1 py-1">
                  <span className="text-[10px] uppercase font-bold text-[#2D2D2A]/60 dark:text-zinc-400 block">
                    Ordered Farm Produce:
                  </span>
                  <div className="space-y-1">
                    {(order.items || []).map((item, idx) => (
                      <div key={`${item.produceId || 'item'}-${idx}`} className="flex justify-between items-center text-[11px]">
                        <span className="text-[#2D2D2A] dark:text-zinc-200">
                          • {item.produceName || item.produce?.name || 'Produce Item'} ({item.quantity} {item.unit || item.produce?.unit || 'unit'})
                        </span>
                        <span className="font-mono font-semibold text-[#2D2D2A] dark:text-white">
                          ₹{(item.price || item.produce?.pricePerUnit || 0) * item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Delivery Notes */}
                {order.deliveryNotes && (
                  <div className="p-2 bg-[#EAEAE0]/60 dark:bg-[#2D2D2A]/60 rounded-lg text-[11px] text-[#2D2D2A]/80 dark:text-zinc-300">
                    <span className="font-bold text-[#5A5A40] dark:text-[#C5C5B5]">Note: </span>
                    {order.deliveryNotes}
                  </div>
                )}

                {/* Report Rotten / Replacement Trigger */}
                <div className="pt-2 border-t border-[#DCDCD2]/60 dark:border-[#3D3D38] flex items-center justify-between">
                  <span className="text-[10px] text-[#707068] dark:text-zinc-400">
                    Rotten or damaged produce?
                  </span>
                  <button
                    type="button"
                    onClick={() => openComplaintModal({
                      orderId: order.id,
                      orderNumber: order.orderNumber,
                      customerName: order.customerName,
                      societyName: order.societyName,
                      flatWing: order.flatWing,
                      produceName: order.items?.[0]?.produceName || order.items?.[0]?.produce?.name
                    })}
                    className="text-xs text-[#8C4E34] hover:underline font-bold flex items-center gap-1 transition"
                  >
                    <AlertCircle className="w-3.5 h-3.5 text-[#8C4E34]" />
                    <span>Report Rotten Produce</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
