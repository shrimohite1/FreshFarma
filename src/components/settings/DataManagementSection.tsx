import React, { useState } from 'react';
import { Database, Trash2, RotateCcw, AlertCircle, Package, ShieldCheck } from 'lucide-react';
import type { Order, ProduceItem, QualityComplaint, StoreSettings } from '../../types';

interface ConfirmRequest {
  title: string;
  message: string;
  confirmLabel: string;
  confirmVariant: 'danger' | 'warning' | 'primary';
  onConfirm: () => void | Promise<void>;
}

interface DataManagementSectionProps {
  orders: Order[];
  complaints: QualityComplaint[];
  produceList: ProduceItem[];
  storeSettings: StoreSettings;
  eraseAllOrders: () => Promise<void>;
  resetDemoOrders: () => Promise<void>;
  eraseAllComplaints: () => Promise<void>;
  resetProduceInventory: () => Promise<void>;
  eraseAllAppData: () => Promise<void>;
  onRequestConfirm: (req: ConfirmRequest) => void;
}

/**
 * Administrative database maintenance panel for clearing orders/complaints,
 * restoring demo fixtures, resetting harvest stock, or factory-resetting app state.
 */
export const DataManagementSection: React.FC<DataManagementSectionProps> = ({
  orders,
  complaints,
  produceList,
  storeSettings,
  eraseAllOrders,
  resetDemoOrders,
  eraseAllComplaints,
  resetProduceInventory,
  eraseAllAppData,
  onRequestConfirm,
}) => {
  const [dataOpFeedback, setDataOpFeedback] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setDataOpFeedback(msg);
    setTimeout(() => setDataOpFeedback(null), 3500);
  };

  const pendingSettlementCount = orders.filter((o) => !o.billSettled).length;
  const activeComplaintsCount = complaints.filter((c) => c.status === 'pending').length;

  return (
    <div className="ff-raised p-5 sm:p-6 rounded-2xl space-y-6">
      <div className="border-b border-stone-200/80 dark:border-emerald-900/40 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-lg text-amber-700 dark:text-amber-400 flex items-center gap-2">
            <Database className="w-5 h-5" aria-hidden="true" />
            <span>Database &amp; Storage Operations (Admin Controls)</span>
          </h3>
          <p className="text-xs font-medium text-stone-600 dark:text-stone-400 mt-1">
            Erase customer orders, wipe complaint records, reset harvest stocks, or restore clean demo fixtures.
          </p>
        </div>

        {dataOpFeedback && (
          <div
            role="status"
            aria-live="polite"
            className="px-4 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold"
          >
            {dataOpFeedback}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="ff-inset p-3.5 rounded-xl">
          <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">Total Orders</div>
          <div className="text-2xl font-bold font-display text-stone-900 dark:text-stone-100 mt-0.5 tabular-nums">{orders.length}</div>
          <span className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold tabular-nums">{pendingSettlementCount} Pending Bills</span>
        </div>
        <div className="ff-inset p-3.5 rounded-xl">
          <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">Quality Reports</div>
          <div className="text-2xl font-bold font-display text-stone-900 dark:text-stone-100 mt-0.5 tabular-nums">{complaints.length}</div>
          <span className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold tabular-nums">{activeComplaintsCount} Active</span>
        </div>
        <div className="ff-inset p-3.5 rounded-xl">
          <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">Produce Lots</div>
          <div className="text-2xl font-bold font-display text-stone-900 dark:text-stone-100 mt-0.5 tabular-nums">{produceList.length}</div>
          <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">Active Catalog</span>
        </div>
        <div className="ff-inset p-3.5 rounded-xl">
          <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">Storefront Status</div>
          <div className="text-2xl font-bold font-display text-emerald-700 dark:text-emerald-400 mt-0.5">Live</div>
          <span className="text-[10px] text-stone-500 dark:text-stone-400 font-semibold truncate block">{storeSettings.farmerName}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="ff-raised-sm p-4 rounded-2xl bg-amber-50/40 dark:bg-amber-950/20 space-y-3 flex flex-col justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold text-sm">
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Erase All Customer &amp; Society Orders</span>
            </div>
            <p className="text-xs font-medium text-stone-600 dark:text-stone-400 leading-relaxed tabular-nums">
              Permanently delete all customer orders ({orders.length} in system). Clears active deliveries, pending society bills, and tracking history across database and cache.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() =>
                onRequestConfirm({
                  title: 'Erase All Customer & Society Orders?',
                  message: `Permanently erase all ${orders.length} orders from the system? This action will immediately clear customer order histories, active society deliveries, and pending bills.`,
                  confirmLabel: `Yes, Erase All ${orders.length} Orders`,
                  confirmVariant: 'danger',
                  onConfirm: async () => {
                    await eraseAllOrders();
                    showFeedback('All orders erased successfully!');
                  },
                })
              }
              disabled={orders.length === 0}
              className="ff-btn-amber ff-focus min-h-[42px] px-4 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed font-bold text-xs flex items-center gap-1.5 tabular-nums"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Erase All Orders ({orders.length})</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onRequestConfirm({
                  title: 'Restore Sample Demo Orders?',
                  message: 'Populate sample resident orders for testing and walkthrough demonstrations?',
                  confirmLabel: 'Restore Demo Orders',
                  confirmVariant: 'primary',
                  onConfirm: async () => {
                    await resetDemoOrders();
                    showFeedback('Demo orders restored!');
                  },
                })
              }
              className="ff-btn-surface ff-focus min-h-[42px] px-4 rounded-xl font-bold text-xs flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>Restore Sample Demo Orders</span>
            </button>
          </div>
        </div>

        <div className="ff-raised-sm p-4 rounded-2xl bg-amber-50/40 dark:bg-amber-950/20 space-y-3 flex flex-col justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold text-sm">
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
              <span>Clear Quality &amp; Freshness Complaints</span>
            </div>
            <p className="text-xs font-medium text-stone-600 dark:text-stone-400 leading-relaxed tabular-nums">
              Clear all resident quality photos and replacement complaints ({complaints.length} reports logged). Use this after settling replacements.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() =>
                onRequestConfirm({
                  title: 'Clear All Quality Complaints?',
                  message: `Clear all ${complaints.length} quality reports and replacement claims?`,
                  confirmLabel: 'Clear All Complaints',
                  confirmVariant: 'warning',
                  onConfirm: async () => {
                    await eraseAllComplaints();
                    showFeedback('All complaints cleared!');
                  },
                })
              }
              disabled={complaints.length === 0}
              className="ff-btn-amber ff-focus min-h-[42px] px-4 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed font-bold text-xs flex items-center gap-1.5 tabular-nums"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear All Complaints ({complaints.length})</span>
            </button>
          </div>
        </div>

        <div className="ff-raised-sm p-4 rounded-2xl bg-emerald-50/40 dark:bg-emerald-950/20 space-y-3 flex flex-col justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-sm">
              <Package className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>Reset Produce Catalog &amp; Morning Harvest Lots</span>
            </div>
            <p className="text-xs font-medium text-stone-600 dark:text-stone-400 leading-relaxed">
              Reset all produce items, stock levels, lot numbers, and freshness counters back to default morning harvest levels.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() =>
                onRequestConfirm({
                  title: 'Reset Produce Catalog?',
                  message: 'Reset all produce items, stock kilogram levels, and harvest lots to default morning harvest values?',
                  confirmLabel: 'Reset Harvest Catalog',
                  confirmVariant: 'warning',
                  onConfirm: async () => {
                    await resetProduceInventory();
                    showFeedback('Produce inventory reset to defaults!');
                  },
                })
              }
              className="ff-btn-green ff-focus min-h-[42px] px-4 rounded-xl font-bold text-xs flex items-center gap-1.5 tabular-nums"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Harvest Inventory ({produceList.length} items)</span>
            </button>
          </div>
        </div>

        <div className="ff-raised-sm p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/30 space-y-3 flex flex-col justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-sm">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Complete Factory Reset (Wipe Everything)</span>
            </div>
            <p className="text-xs font-medium text-stone-700 dark:text-stone-300 leading-relaxed">
              Purge all orders, complaints, cart items, notifications, custom store branding, and offline caches. Restores the application to pristine factory defaults.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() =>
                onRequestConfirm({
                  title: 'Confirm Full Factory Reset?',
                  message: 'WARNING: Are you sure you want to perform a FULL FACTORY RESET? This will permanently wipe all orders, complaints, carts, and custom settings.',
                  confirmLabel: 'Yes, Factory Reset Everything',
                  confirmVariant: 'danger',
                  onConfirm: async () => {
                    await eraseAllAppData();
                    showFeedback('Full factory reset complete! Everything restored to clean defaults.');
                  },
                })
              }
              className="ff-btn-amber ff-focus min-h-[44px] px-5 rounded-xl font-bold text-xs flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Factory Reset All Application Data</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
