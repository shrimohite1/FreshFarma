import React, { useState, useMemo } from 'react';
import {
  Tractor,
  Plus,
  Package,
  TrendingUp,
  Truck,
  DollarSign,
  Lock,
  Boxes,
  MapPin,
  Clock,
  AlertCircle,
  Trash2,
  Settings,
  Phone,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ProduceItem } from '../types';
import { FarmerStoreSettings } from './FarmerStoreSettings';
import { ConfirmModal } from './ConfirmModal';
import { useBodyScrollLock } from '../lib/useBodyScrollLock';
import { formatInrFromPaise, toPaise } from '../utils/pricing';
import { OrdersClusterTab } from './farmer/OrdersClusterTab';
import { InventoryTab } from './farmer/InventoryTab';
import { ComplaintsTab } from './farmer/ComplaintsTab';
import { AnalyticsTab } from './farmer/AnalyticsTab';
import { AddEditProduceModal } from './farmer/AddEditProduceModal';

/**
 * Farmer & Direct Producer Console orchestrating society order settlement,
 * harvest lot inventory, quality complaints, revenue analytics, and storefront settings.
 */
export const FarmerDashboard: React.FC = () => {
  const {
    produceList,
    orders,
    addProduceLot,
    updateProduceStock,
    updateProduceItem,
    updateOrderStatus,
    deleteOrder,
    eraseAllOrders,
    resetDemoOrders,
    settleOrderBill,
    settleSocietyOrders,
    societies,
    lockFarmer,
    complaints,
    updateComplaintStatus,
    farmerDashboardTab: activeTab,
    setFarmerDashboardTab: setActiveTab,
    storeSettings,
  } = useApp();

  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    confirmVariant?: 'danger' | 'warning' | 'primary';
    onConfirm: () => void | Promise<void>;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const [lotModalState, setLotModalState] = useState<{
    isOpen: boolean;
    mode: 'update_existing' | 'create_new';
    produceId?: string;
  }>({ isOpen: false, mode: 'update_existing' });

  useBodyScrollLock(lotModalState.isOpen || confirmModal.isOpen);

  const kpis = useMemo(() => {
    const societySet = new Set<string>();
    let totalRevenuePaise = 0;
    let pendingBillsCount = 0;

    for (const order of orders) {
      totalRevenuePaise += toPaise(order.total);
      if (!order.billSettled) pendingBillsCount += 1;
      if (order.societyName) societySet.add(order.societyName);
    }

    let totalStockKg = 0;
    for (const item of produceList) {
      totalStockKg += item.currentStockKg;
    }

    const pendingComplaintsCount = complaints.filter((c) => c.status === 'pending').length;

    return {
      totalRevenueLabel: formatInrFromPaise(totalRevenuePaise),
      pendingBillsCount,
      uniqueSocietiesCount: societySet.size,
      totalStockKg,
      pendingComplaintsCount,
    };
  }, [orders, produceList, complaints]);

  const handleOpenAddLotModal = () => {
    setLotModalState({
      isOpen: true,
      mode: produceList.length > 0 ? 'update_existing' : 'create_new',
      produceId: produceList[0]?.id,
    });
  };

  const handleOpenEditProduce = (item: ProduceItem) => {
    setLotModalState({
      isOpen: true,
      mode: 'update_existing',
      produceId: item.id,
    });
  };

  return (
    <div className="space-y-6 w-full max-w-full overflow-x-hidden">
      <div className="ff-banner p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 max-w-full">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl ff-btn-amber flex items-center justify-center shrink-0">
            <Tractor className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display font-bold text-xl sm:text-2xl text-stone-900 dark:text-stone-100 truncate">
                Farmer &amp; Direct Producer Console
              </h1>
              <span className="px-3 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200/80 dark:border-emerald-800/60 shrink-0">
                Live Console
              </span>
            </div>
            <p className="text-xs font-medium text-stone-600 dark:text-stone-400 mt-1 flex items-center gap-1.5 flex-wrap">
              <span className="font-semibold text-stone-900 dark:text-stone-100">
                {storeSettings?.farmerName || 'Kisan Balasaheb Shinde'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{storeSettings?.farmName || 'Narayangaon Collective'}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                <Phone className="w-3 h-3" aria-hidden="true" />
                {storeSettings?.farmerPhone || '+91 98221 00987'}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`ff-focus min-h-[42px] px-4 rounded-full font-semibold text-xs flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'settings' ? 'ff-btn-amber' : 'ff-btn-surface'
            }`}
            title="Open Admin Settings, UPI QR Code, Passcode & Data Hub"
          >
            <Settings className={`w-4 h-4 shrink-0 ${activeTab === 'settings' ? 'text-white' : 'text-amber-600'}`} aria-hidden="true" />
            <span>Admin Settings &amp; QR</span>
          </button>

          {orders.length > 0 && (
            <button
              type="button"
              onClick={() =>
                setConfirmModal({
                  isOpen: true,
                  title: 'Erase All Orders?',
                  message: `Permanently erase all ${orders.length} orders from the system? This will clear all customer order records immediately.`,
                  confirmLabel: 'Yes, Erase All Orders',
                  confirmVariant: 'danger',
                  onConfirm: async () => {
                    await eraseAllOrders();
                  },
                })
              }
              className="ff-btn-amber ff-focus min-h-[42px] px-4 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer tabular-nums"
              title="Quickly erase all customer orders"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Erase All ({orders.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleOpenAddLotModal}
            className="ff-btn-green ff-focus min-h-[42px] px-4 rounded-full font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Fresh Harvest Lot</span>
          </button>

          <button
            type="button"
            onClick={lockFarmer}
            className="ff-btn-surface ff-focus min-h-[42px] px-4 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            title="Lock Console"
          >
            <Lock className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
            <span>Lock</span>
          </button>
        </div>
      </div>

      <section aria-label="Producer Console Key Metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="ff-raised p-4 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Orders</span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <Truck className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="font-display font-bold text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 tabular-nums">
            {orders.length}
          </div>
          <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold tabular-nums">
            {kpis.uniqueSocietiesCount} Societies Serviced
          </span>
        </div>

        <div className="ff-raised p-4 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Revenue</span>
            <span className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="font-display font-bold text-2xl sm:text-3xl text-amber-700 dark:text-amber-400 tabular-nums">
            {kpis.totalRevenueLabel}
          </div>
          <span className="text-xs text-stone-500 dark:text-stone-400 font-medium">
            100% direct to farmer
          </span>
        </div>

        <div className="ff-raised p-4 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Pending Bills</span>
            <span className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Clock className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="font-display font-bold text-2xl sm:text-3xl text-amber-700 dark:text-amber-400 tabular-nums">
            {kpis.pendingBillsCount}
          </div>
          <span className="text-xs text-stone-500 dark:text-stone-400 font-medium">
            Orders to be settled
          </span>
        </div>

        <div className="ff-raised p-4 sm:p-5 rounded-2xl">
          <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active Stock</span>
            <span className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <Boxes className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="font-display font-bold text-2xl sm:text-3xl text-stone-900 dark:text-stone-100 tabular-nums">
            {kpis.totalStockKg} kg
          </div>
          <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold tabular-nums">
            {produceList.length} Farm Items Available
          </span>
        </div>
      </section>

      <div
        role="tablist"
        aria-label="Farmer Console Sections"
        className="ff-inset flex items-center gap-1.5 p-1.5 rounded-full text-xs overflow-x-auto scrollbar-none tabular-nums"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'society_orders'}
          onClick={() => setActiveTab('society_orders')}
          className={`min-h-[40px] px-4 rounded-full transition font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ff-focus ${
            activeTab === 'society_orders'
              ? 'bg-white dark:bg-[#23332B] text-emerald-800 dark:text-emerald-200 shadow-xs'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
          }`}
        >
          <MapPin className="w-4 h-4" aria-hidden="true" />
          <span>Society Orders &amp; Bill Settlement ({orders.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'inventory'}
          onClick={() => setActiveTab('inventory')}
          className={`min-h-[40px] px-4 rounded-full transition font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ff-focus ${
            activeTab === 'inventory'
              ? 'bg-white dark:bg-[#23332B] text-emerald-800 dark:text-emerald-200 shadow-xs'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
          }`}
        >
          <Package className="w-4 h-4" aria-hidden="true" />
          <span>Harvest Lots &amp; Stock ({produceList.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'complaints'}
          onClick={() => setActiveTab('complaints')}
          className={`min-h-[40px] px-4 rounded-full transition font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ff-focus ${
            activeTab === 'complaints'
              ? 'bg-white dark:bg-[#23332B] text-amber-700 dark:text-amber-300 shadow-xs'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
          }`}
        >
          <AlertCircle className="w-4 h-4 text-amber-600" aria-hidden="true" />
          <span>Quality Reports ({complaints.length})</span>
          {kpis.pendingComplaintsCount > 0 && (
            <span className="px-2 py-0.5 text-[10px] rounded-full ff-btn-amber font-bold">
              {kpis.pendingComplaintsCount}
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'analytics'}
          onClick={() => setActiveTab('analytics')}
          className={`min-h-[40px] px-4 rounded-full transition font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ff-focus ${
            activeTab === 'analytics'
              ? 'bg-white dark:bg-[#23332B] text-emerald-800 dark:text-emerald-200 shadow-xs'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
          }`}
        >
          <TrendingUp className="w-4 h-4" aria-hidden="true" />
          <span>Revenue &amp; Analytics</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'settings'}
          onClick={() => setActiveTab('settings')}
          className={`min-h-[40px] px-4 rounded-full transition font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ff-focus ${
            activeTab === 'settings'
              ? 'bg-white dark:bg-[#23332B] text-amber-700 dark:text-amber-300 shadow-xs'
              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
          }`}
        >
          <Settings className="w-4 h-4" aria-hidden="true" />
          <span>Admin Settings &amp; QR</span>
          <span className="px-2 py-0.5 rounded-full text-[9px] bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 font-bold uppercase tracking-wider">
            Reset
          </span>
        </button>
      </div>

      {activeTab === 'society_orders' && (
        <OrdersClusterTab
          orders={orders}
          societies={societies}
          settleSocietyOrders={settleSocietyOrders}
          settleOrderBill={settleOrderBill}
          updateOrderStatus={updateOrderStatus}
          deleteOrder={deleteOrder}
          eraseAllOrders={eraseAllOrders}
          resetDemoOrders={resetDemoOrders}
          onRequestConfirm={(req) => setConfirmModal({ isOpen: true, ...req })}
        />
      )}

      {activeTab === 'inventory' && (
        <InventoryTab
          produceList={produceList}
          updateProduceStock={updateProduceStock}
          onOpenAddLot={handleOpenAddLotModal}
          onOpenEditProduce={handleOpenEditProduce}
        />
      )}

      {activeTab === 'complaints' && (
        <ComplaintsTab
          complaints={complaints}
          updateComplaintStatus={updateComplaintStatus}
        />
      )}

      {activeTab === 'analytics' && (
        <AnalyticsTab orders={orders} produceList={produceList} />
      )}

      {activeTab === 'settings' && <FarmerStoreSettings />}

      <AddEditProduceModal
        isOpen={lotModalState.isOpen}
        onClose={() => setLotModalState((prev) => ({ ...prev, isOpen: false }))}
        produceList={produceList}
        initialMode={lotModalState.mode}
        initialProduceId={lotModalState.produceId}
        onCreateProduce={addProduceLot}
        onUpdateProduce={updateProduceItem}
      />

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmLabel={confirmModal.confirmLabel}
        confirmVariant={confirmModal.confirmVariant}
        onConfirm={confirmModal.onConfirm}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
};
