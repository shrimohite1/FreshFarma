import React from 'react';
import { User, QrCode, KeyRound, Trash2, Server } from 'lucide-react';
import type { StoreSettings } from '../../types';

export type SettingsSection =
  | 'farmer_profile'
  | 'security'
  | 'payment'
  | 'data'
  | 'server_architecture'
  | 'brand'
  | 'farm'
  | 'timings'
  | 'pricing'
  | 'guarantee'
  | 'preview';

interface SettingsHubCardsProps {
  activeSection: SettingsSection;
  onSelectSection: (section: SettingsSection) => void;
  formData: StoreSettings;
  ordersCount: number;
  onQuickEraseOrders: () => void;
}

/**
 * Quick Command Hub cards providing keyboard-accessible navigation across high-priority
 * storefront, QR payment, security PIN, data management, and server engine panels.
 */
export const SettingsHubCards: React.FC<SettingsHubCardsProps> = ({
  activeSection,
  onSelectSection,
  formData,
  ordersCount,
  onQuickEraseOrders,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      <button
        type="button"
        onClick={() => onSelectSection('farmer_profile')}
        className={`ff-card-3d ff-focus p-4 text-left flex items-center justify-between gap-3 ${
          activeSection === 'farmer_profile' ? 'ring-2 ring-emerald-600' : ''
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <User className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-bold text-stone-900 dark:text-stone-100 block truncate">
              Farmer Name &amp; Phone
            </span>
            <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold block truncate">
              {formData.farmerName || 'Set Name'} • {formData.farmerPhone || 'Set Phone'}
            </span>
            <span className="text-[9px] uppercase font-bold text-stone-500 dark:text-stone-400 block tracking-wider mt-0.5">
              Seen by Customers
            </span>
          </div>
        </div>
        <span className="ff-btn-green px-3 py-1.5 rounded-lg text-[11px] font-bold shrink-0">
          Edit
        </span>
      </button>

      <button
        type="button"
        onClick={() => onSelectSection('payment')}
        className={`ff-card-3d ff-focus p-4 text-left flex items-center justify-between gap-3 ${
          activeSection === 'payment' ? 'ring-2 ring-emerald-600' : ''
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
            {formData.paymentQrUrl ? (
              <img src={formData.paymentQrUrl} alt="QR Thumbnail" className="w-9 h-9 object-contain rounded" />
            ) : (
              <QrCode className="w-6 h-6" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <span className="text-xs font-bold text-stone-900 dark:text-stone-100 block truncate">
              My Payment QR Code
            </span>
            <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold block truncate">
              {formData.paymentQrUrl ? 'QR Uploaded' : 'Upload Your QR'}
            </span>
            <span className="text-[9px] uppercase font-bold text-stone-500 dark:text-stone-400 block tracking-wider mt-0.5">
              UPI Direct Pay
            </span>
          </div>
        </div>
        <span className="ff-btn-green px-3 py-1.5 rounded-lg text-[11px] font-bold shrink-0">
          Manage
        </span>
      </button>

      <button
        type="button"
        onClick={() => onSelectSection('security')}
        className={`ff-card-3d ff-focus p-4 text-left flex items-center justify-between gap-3 ${
          activeSection === 'security' ? 'ring-2 ring-amber-600' : ''
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/60 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-bold text-stone-900 dark:text-stone-100 block truncate">
              Admin Passcode (PIN)
            </span>
            <span className="text-[11px] text-amber-700 dark:text-amber-400 font-mono font-semibold block truncate">
              Scrypt Protected
            </span>
            <span className="text-[9px] uppercase font-bold text-amber-700 dark:text-amber-400 block tracking-wider mt-0.5">
              Dashboard Access
            </span>
          </div>
        </div>
        <span className="ff-btn-amber px-3 py-1.5 rounded-lg text-[11px] font-bold shrink-0">
          Change PIN
        </span>
      </button>

      <div
        className={`ff-card-3d p-4 flex items-center justify-between gap-3 ${
          activeSection === 'data' ? 'ring-2 ring-amber-600' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectSection('data')}
          className="ff-focus flex items-center gap-3 min-w-0 flex-1 text-left rounded-xl"
        >
          <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/60 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Trash2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-bold text-stone-900 dark:text-stone-100 block truncate">
              Erase Orders Data
            </span>
            <span className="text-[11px] text-amber-700 dark:text-amber-400 font-bold block truncate tabular-nums">
              {ordersCount} active orders
            </span>
            <span className="text-[9px] uppercase font-bold text-amber-700 dark:text-amber-400 block tracking-wider mt-0.5">
              Data Reset
            </span>
          </div>
        </button>
        <button
          type="button"
          onClick={onQuickEraseOrders}
          disabled={ordersCount === 0}
          className="ff-btn-amber ff-focus px-3 py-1.5 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-bold shrink-0"
        >
          Erase
        </button>
      </div>

      <button
        type="button"
        onClick={() => onSelectSection('server_architecture')}
        className={`ff-card-3d ff-focus p-4 text-left flex items-center justify-between gap-3 ${
          activeSection === 'server_architecture' ? 'ring-2 ring-emerald-600' : ''
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Server className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-bold text-stone-900 dark:text-stone-100 block truncate">
              1,000 Load Engine
            </span>
            <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold block truncate">
              POSIX Atomic Store
            </span>
            <span className="text-[9px] uppercase font-bold text-stone-500 dark:text-stone-400 block tracking-wider mt-0.5">
              Deploy Anywhere
            </span>
          </div>
        </div>
        <span className="ff-btn-green px-3 py-1.5 rounded-lg text-[11px] font-bold shrink-0">
          Test
        </span>
      </button>
    </div>
  );
};
