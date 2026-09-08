import React, { useState } from 'react';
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
  QrCode
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Order } from '../types';

export const OrdersView: React.FC = () => {
  const { orders, t } = useApp();
  const [filter, setFilter] = useState<'all' | 'pending' | 'settled'>('all');

  const filteredOrders = orders.filter(o => {
    if (filter === 'pending') return !o.billSettled;
    if (filter === 'settled') return o.billSettled;
    return true;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif font-bold text-xl sm:text-2xl text-[#2D2D2A] dark:text-[#F5F5F0]">
            Direct Resident Orders & Society Drops
          </h2>
          <p className="text-xs text-[#707068] dark:text-zinc-400 mt-0.5">
            View orders placed across housing societies, bill settlements, and delivery destinations.
          </p>
        </div>

        {/* Filter pills */}
        <div className="flex items-center gap-1.5 bg-[#EAEAE0] dark:bg-[#32322E] p-1 rounded-xl text-xs font-semibold text-[#707068] dark:text-zinc-400">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg transition ${
              filter === 'all'
                ? 'bg-white dark:bg-[#242422] text-[#5A5A40] dark:text-[#F5F5F0] shadow-2xs font-bold'
                : 'hover:text-[#2D2D2A] dark:hover:text-white'
            }`}
          >
            All Orders ({orders.length})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-3 py-1.5 rounded-lg transition ${
              filter === 'pending'
                ? 'bg-white dark:bg-[#242422] text-[#5A5A40] dark:text-[#F5F5F0] shadow-2xs font-bold'
                : 'hover:text-[#2D2D2A] dark:hover:text-white'
            }`}
          >
            Pending ({orders.filter(o => !o.billSettled).length})
          </button>
          <button
            onClick={() => setFilter('settled')}
            className={`px-3 py-1.5 rounded-lg transition ${
              filter === 'settled'
                ? 'bg-white dark:bg-[#242422] text-[#5A5A40] dark:text-[#F5F5F0] shadow-2xs font-bold'
                : 'hover:text-[#2D2D2A] dark:hover:text-white'
            }`}
          >
            Settled ({orders.filter(o => o.billSettled).length})
          </button>
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white dark:bg-[#242422] rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] p-12 text-center space-y-3">
          <Package className="w-12 h-12 text-[#707068] dark:text-zinc-600 mx-auto" />
          <h3 className="font-serif font-bold text-base text-[#2D2D2A] dark:text-zinc-200">
            No orders found in this filter
          </h3>
          <p className="text-xs text-[#707068] dark:text-zinc-400 max-w-sm mx-auto">
            Place an order from the Morning Harvest catalog to see it appear here and in the Farmer Section.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredOrders.map((order) => {
            const isOnline = order.paymentMethod === 'online' || order.paymentMethod === 'upi';
            const isSettled = order.billSettled || order.paymentStatus === 'settled';

            return (
              <div
                key={order.id}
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
                  </div>
                </div>

                {/* Items Breakdown */}
                <div className="space-y-1 py-1">
                  <span className="text-[10px] uppercase font-bold text-[#2D2D2A]/60 dark:text-zinc-400 block">
                    Ordered Produce:
                  </span>
                  <div className="space-y-1">
                    {(order.items || []).map((item, idx) => (
                      <div key={item.produceId || idx} className="flex justify-between items-center text-[11px]">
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
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
