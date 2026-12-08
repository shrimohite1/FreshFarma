import React, { useState, useEffect } from 'react';
import {
  Store,
  MapPin,
  Clock,
  DollarSign,
  ShieldCheck,
  Save,
  RotateCcw,
  Check,
  AlertCircle,
  Eye,
  SlidersHorizontal,
  QrCode,
  Database,
  KeyRound,
  User,
  Server,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { StoreSettings } from '../types';
import { ConfirmModal } from './ConfirmModal';
import { ServerArchitectureBenchmark } from './ServerArchitectureBenchmark';
import { SettingsHubCards, type SettingsSection } from './settings/SettingsHubCards';
import { StoreProfileSections } from './settings/StoreProfileSections';
import { PaymentQrSection } from './settings/PaymentQrSection';
import { SecurityPasscodeSection } from './settings/SecurityPasscodeSection';
import { DataManagementSection } from './settings/DataManagementSection';

interface NavTabMeta {
  id: SettingsSection;
  label: string;
  icon: React.ReactNode;
  variant: 'green' | 'amber';
}

const SECTION_TABS: readonly NavTabMeta[] = [
  { id: 'farmer_profile', label: 'Farmer Name & Mobile', icon: <User className="w-3.5 h-3.5" aria-hidden="true" />, variant: 'green' },
  { id: 'payment', label: 'Payment QR Code & UPI', icon: <QrCode className="w-4 h-4 shrink-0" aria-hidden="true" />, variant: 'green' },
  { id: 'security', label: 'Change Passcode (PIN)', icon: <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />, variant: 'amber' },
  { id: 'server_architecture', label: 'Server & 1,000 Concurrency Engine', icon: <Server className="w-3.5 h-3.5" aria-hidden="true" />, variant: 'green' },
  { id: 'data', label: 'Erase Orders & Reset Data', icon: <Database className="w-3.5 h-3.5" aria-hidden="true" />, variant: 'amber' },
  { id: 'brand', label: '1. App Name & Branding', icon: <Store className="w-3.5 h-3.5" aria-hidden="true" />, variant: 'green' },
  { id: 'farm', label: '2. Farm Profile & Address', icon: <MapPin className="w-3.5 h-3.5" aria-hidden="true" />, variant: 'green' },
  { id: 'timings', label: '3. Delivery Slots & Timings', icon: <Clock className="w-3.5 h-3.5" aria-hidden="true" />, variant: 'green' },
  { id: 'pricing', label: '4. Pricing & Delivery Fees', icon: <DollarSign className="w-3.5 h-3.5" aria-hidden="true" />, variant: 'green' },
  { id: 'guarantee', label: '5. Freshness Policy & Guarantee', icon: <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />, variant: 'amber' },
  { id: 'preview', label: 'Live Store Preview', icon: <Eye className="w-3.5 h-3.5" aria-hidden="true" />, variant: 'amber' },
];

const TAB_CLASSES: Record<NavTabMeta['variant'], { active: string; inactive: string }> = {
  green: {
    active: 'ff-btn-green',
    inactive: 'ff-btn-surface text-stone-800 dark:text-stone-100',
  },
  amber: {
    active: 'ff-btn-amber',
    inactive: 'ff-btn-surface text-amber-700 dark:text-amber-400',
  },
};

/**
 * Modular Admin & Storefront Customizer orchestrating farmer identity,
 * UPI QR integration, server-hashed PIN rotation, database resets, and live preview.
 */
export const FarmerStoreSettings: React.FC = () => {
  const {
    storeSettings,
    updateStoreSettings,
    resetStoreSettings,
    orders,
    complaints,
    produceList,
    eraseAllOrders,
    resetDemoOrders,
    eraseAllComplaints,
    resetProduceInventory,
    eraseAllAppData,
    changeFarmerPasscode,
  } = useApp();

  const [formData, setFormData] = useState<StoreSettings>({ ...storeSettings });
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [activeSection, setActiveSection] = useState<SettingsSection>('farmer_profile');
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

  useEffect(() => {
    setFormData({ ...storeSettings });
  }, [storeSettings]);

  const handleChange = <K extends keyof StoreSettings>(field: K, value: StoreSettings[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const triggerSavedBanner = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateStoreSettings(formData);
    triggerSavedBanner();
  };

  const handleReset = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Reset Storefront Settings?',
      message: 'Restore all storefront settings, app names, timings, and delivery fees to default factory values?',
      confirmLabel: 'Yes, Reset to Defaults',
      confirmVariant: 'warning',
      onConfirm: () => {
        resetStoreSettings();
      },
    });
  };

  const isProfileSection =
    activeSection === 'farmer_profile' ||
    activeSection === 'brand' ||
    activeSection === 'farm' ||
    activeSection === 'timings' ||
    activeSection === 'pricing' ||
    activeSection === 'guarantee' ||
    activeSection === 'preview';

  return (
    <div className="space-y-6">
      <div className="ff-raised p-5 sm:p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />
            </span>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-stone-900 dark:text-stone-100">
              App &amp; Storefront Customizer
            </h2>
          </div>
          <p className="text-xs font-medium text-stone-600 dark:text-stone-400 mt-1.5 max-w-xl">
            Update your app name, branding, announcement banner, farm location, delivery cutoff times, pricing rules, and quality guarantees in real-time.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={handleReset}
            className="ff-btn-surface ff-focus min-h-[44px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5"
            title="Restore default store values"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={() => {
              updateStoreSettings(formData);
              triggerSavedBanner();
            }}
            className="ff-btn-green ff-focus min-h-[44px] px-5 rounded-xl font-bold text-xs flex items-center gap-1.5"
          >
            {savedSuccess ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Saved Live!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>Save All Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      <SettingsHubCards
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        formData={formData}
        ordersCount={orders.length}
        onQuickEraseOrders={() =>
          setConfirmModal({
            isOpen: true,
            title: 'Erase All Orders?',
            message: `Permanently erase all ${orders.length} orders from the system? This action will immediately clear customer order histories and active deliveries.`,
            confirmLabel: 'Yes, Erase All Orders',
            confirmVariant: 'danger',
            onConfirm: async () => {
              await eraseAllOrders();
            },
          })
        }
      />

      <div
        role="tablist"
        aria-label="Storefront Customizer Sections"
        className="flex items-center gap-2 overflow-x-auto pb-2 pt-0.5 text-xs w-full max-w-full flex-wrap sm:flex-nowrap scrollbar-none"
      >
        {SECTION_TABS.map((tab) => {
          const isActive = activeSection === tab.id;
          const styleSet = TAB_CLASSES[tab.variant];
          const labelText =
            tab.id === 'data' ? `${tab.label} (${orders.length})` : tab.label;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveSection(tab.id)}
              className={`ff-focus min-h-[40px] px-4 rounded-xl font-bold whitespace-nowrap transition flex items-center gap-1.5 shrink-0 ${
                isActive ? styleSet.active : styleSet.inactive
              }`}
            >
              {tab.icon}
              <span>{labelText}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {isProfileSection && (
          <StoreProfileSections
            activeSection={activeSection}
            formData={formData}
            onChange={handleChange}
            onQuickSaveProfile={(updates) => {
              updateStoreSettings(updates);
              triggerSavedBanner();
            }}
          />
        )}

        {activeSection === 'payment' && (
          <PaymentQrSection
            formData={formData}
            onChange={handleChange}
            onQuickSavePayment={(updates) => updateStoreSettings(updates)}
          />
        )}

        {activeSection === 'security' && (
          <SecurityPasscodeSection onChangePasscode={changeFarmerPasscode} />
        )}

        {activeSection === 'data' && (
          <DataManagementSection
            orders={orders}
            complaints={complaints}
            produceList={produceList}
            storeSettings={storeSettings}
            eraseAllOrders={eraseAllOrders}
            resetDemoOrders={resetDemoOrders}
            eraseAllComplaints={eraseAllComplaints}
            resetProduceInventory={resetProduceInventory}
            eraseAllAppData={eraseAllAppData}
            onRequestConfirm={(req) => setConfirmModal({ isOpen: true, ...req })}
          />
        )}

        {activeSection === 'server_architecture' && <ServerArchitectureBenchmark />}

        {activeSection !== 'server_architecture' && activeSection !== 'preview' && (
          <div className="ff-banner flex flex-wrap items-center justify-between gap-3 p-4 sm:px-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-stone-800 dark:text-stone-100">
              <AlertCircle className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>Changes persist immediately to resident store on save.</span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleReset}
                className="ff-btn-surface ff-focus min-h-[44px] px-4 rounded-xl text-xs font-bold"
              >
                Reset
              </button>
              <button
                type="submit"
                className="ff-btn-green ff-focus min-h-[44px] px-5 rounded-xl font-bold text-xs flex items-center gap-1.5"
              >
                {savedSuccess ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Saved Live!</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" aria-hidden="true" />
                    <span>Save All Settings</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </form>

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
