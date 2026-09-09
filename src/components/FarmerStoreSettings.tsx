import React, { useState, useRef } from 'react';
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
  Truck, 
  Phone, 
  Mail, 
  CreditCard, 
  FileText, 
  Sparkles,
  Megaphone,
  Calendar,
  Building,
  QrCode,
  Upload,
  Trash2,
  Copy,
  Database,
  Package,
  KeyRound,
  Lock,
  Unlock,
  Settings,
  User,
  Server,
  Zap
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StoreSettings } from '../types';
import { ConfirmModal } from './ConfirmModal';
import { ServerArchitectureBenchmark } from './ServerArchitectureBenchmark';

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
    farmerPasscode,
    changeFarmerPasscode,
  } = useApp();

  // Local editing state so farmer can review before saving
  const [formData, setFormData] = useState<StoreSettings>({ ...storeSettings });
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [dataOpFeedback, setDataOpFeedback] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<'farmer_profile' | 'security' | 'payment' | 'data' | 'server_architecture' | 'brand' | 'farm' | 'timings' | 'pricing' | 'guarantee' | 'preview'>('farmer_profile');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Modal State for confirmations (replaces window.confirm)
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

  // Passcode editing state
  const [newPasscodeInput, setNewPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [showPasscodeText, setShowPasscodeText] = useState(false);
  const [passcodeSuccess, setPasscodeSuccess] = useState<string | null>(null);
  const [passcodeError, setPasscodeError] = useState<string | null>(null);

  // QR upload state & feedback
  const [qrUploadError, setQrUploadError] = useState<string | null>(null);
  const [qrSavedSuccess, setQrSavedSuccess] = useState(false);

  const handleChange = <K extends keyof StoreSettings>(field: K, value: StoreSettings[K]) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleQrFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setQrUploadError('Please upload a valid image file (PNG, JPG, or WEBP).');
      setTimeout(() => setQrUploadError(null), 3000);
      return;
    }
    const reader = new FileReader();
    reader.onload = (loadEvt) => {
      const result = loadEvt.target?.result as string;
      if (result) {
        handleChange('paymentQrUrl', result);
        // Automatically sync to app context
        updateStoreSettings({ paymentQrUrl: result });
        setQrSavedSuccess(true);
        setTimeout(() => setQrSavedSuccess(false), 3000);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateStoreSettings(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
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
        setTimeout(() => {
          setFormData({ ...storeSettings });
        }, 50);
      },
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Header with Save Bar */}
      <div className="bg-white dark:bg-[#242422] p-4 sm:p-6 rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-[#5A5A40]/10 dark:bg-[#5A5A40]/20 text-[#5A5A40] dark:text-[#C5C5B5]">
              <SlidersHorizontal className="w-5 h-5" />
            </span>
            <h2 className="font-serif font-bold text-lg sm:text-xl text-[#2D2D2A] dark:text-white">
              App & Storefront Customizer
            </h2>
          </div>
          <p className="text-xs text-[#2D2D2A]/70 dark:text-zinc-400 mt-1 max-w-xl">
            Update your app name, branding, announcement banner, farm location, delivery cutoff times, pricing rules, and quality guarantees in real-time.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] hover:bg-[#EAEAE0] dark:hover:bg-[#33332E] text-[#2D2D2A] dark:text-zinc-300 text-xs font-bold transition flex items-center gap-1.5"
            title="Restore default store values"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className={`px-4 py-2 rounded-xl font-bold text-xs transition flex items-center gap-1.5 shadow-sm ${
              savedSuccess
                ? 'bg-emerald-600 text-white'
                : 'bg-[#5A5A40] hover:bg-[#484833] text-white active:scale-95'
            }`}
          >
            {savedSuccess ? (
              <>
                <Check className="w-4 h-4 text-white" />
                <span>Saved Live!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save All Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Quick Command Hub: High-priority cards for Farmer Profile, QR, Passcode, Erase, and Server Concurrency */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
        {/* Hub Card 1: Farmer Name & Mobile (Seen by Customers) */}
        <div 
          onClick={() => setActiveSection('farmer_profile')}
          className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between gap-3 ${
            activeSection === 'farmer_profile'
              ? 'border-[#5A5A40] bg-[#5A5A40]/10 dark:bg-[#5A5A40]/20 shadow-xs ring-1 ring-[#5A5A40]'
              : 'border-[#DCDCD2] dark:border-[#3D3D38] bg-white dark:bg-[#242422] hover:border-[#5A5A40]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#5A5A40]/15 text-[#5A5A40] dark:text-[#C5C5B5] flex items-center justify-center shrink-0 border border-[#5A5A40]/30">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-[#2D2D2A] dark:text-white truncate">
                  Farmer Name & Phone
                </span>
              </div>
              <span className="text-[11px] text-[#5A5A40] dark:text-[#C5C5B5] font-semibold block truncate">
                {formData.farmerName || 'Set Name'} • {formData.farmerPhone || 'Set Phone'}
              </span>
              <span className="text-[9px] uppercase font-bold text-emerald-700 dark:text-emerald-400 block tracking-wider mt-0.5">
                Seen by Customers
              </span>
            </div>
          </div>
          <button
            type="button"
            className="px-2.5 py-1 rounded-lg bg-[#5A5A40] text-white text-[11px] font-bold shrink-0 hover:bg-[#484833] transition shadow-2xs"
          >
            Edit
          </button>
        </div>

        {/* Hub Card 2: Payment QR */}
        <div 
          onClick={() => setActiveSection('payment')}
          className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between gap-3 ${
            activeSection === 'payment'
              ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/30 shadow-xs ring-1 ring-emerald-600'
              : 'border-[#DCDCD2] dark:border-[#3D3D38] bg-white dark:bg-[#242422] hover:border-emerald-500'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 flex items-center justify-center shrink-0 border border-emerald-300 dark:border-emerald-800">
              {formData.paymentQrUrl ? (
                <img src={formData.paymentQrUrl} alt="QR Thumbnail" className="w-9 h-9 object-contain rounded" />
              ) : (
                <QrCode className="w-6 h-6" />
              )}
            </div>
            <div className="min-w-0">
              <span className="text-xs font-bold text-[#2D2D2A] dark:text-white block truncate">
                My Payment QR Code
              </span>
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold block truncate">
                {formData.paymentQrUrl ? '✓ QR Uploaded' : 'Upload Your QR'}
              </span>
              <span className="text-[9px] uppercase font-bold text-emerald-700 dark:text-emerald-400 block tracking-wider mt-0.5">
                UPI Direct Pay
              </span>
            </div>
          </div>
          <button
            type="button"
            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold shrink-0 hover:bg-emerald-700 transition"
          >
            Manage
          </button>
        </div>

        {/* Hub Card 3: Passcode & Security */}
        <div 
          onClick={() => setActiveSection('security')}
          className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between gap-3 ${
            activeSection === 'security'
              ? 'border-[#8C4E34] bg-[#8C4E34]/10 shadow-xs ring-1 ring-[#8C4E34]'
              : 'border-[#DCDCD2] dark:border-[#3D3D38] bg-white dark:bg-[#242422] hover:border-[#8C4E34]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#8C4E34]/15 text-[#8C4E34] dark:text-[#E8A58D] flex items-center justify-center shrink-0 border border-[#8C4E34]/30">
              <KeyRound className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-bold text-[#2D2D2A] dark:text-white block truncate">
                Admin Passcode (PIN)
              </span>
              <span className="text-[11px] text-[#8C4E34] dark:text-[#E8A58D] font-mono font-bold block truncate">
                Active: ••••
              </span>
              <span className="text-[9px] uppercase font-bold text-[#8C4E34] block tracking-wider mt-0.5">
                Dashboard Access
              </span>
            </div>
          </div>
          <button
            type="button"
            className="px-2.5 py-1 rounded-lg bg-[#8C4E34] text-white text-[11px] font-bold shrink-0 hover:bg-[#783e27] transition"
          >
            Change PIN
          </button>
        </div>

        {/* Hub Card 4: Erase Orders */}
        <div 
          onClick={() => setActiveSection('data')}
          className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between gap-3 ${
            activeSection === 'data'
              ? 'border-red-600 bg-red-50/70 dark:bg-red-950/30 shadow-xs ring-1 ring-red-600'
              : 'border-[#DCDCD2] dark:border-[#3D3D38] bg-white dark:bg-[#242422] hover:border-red-500'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 flex items-center justify-center shrink-0 border border-red-200 dark:border-red-800">
              <Trash2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-bold text-[#2D2D2A] dark:text-white block truncate">
                Erase Orders Data
              </span>
              <span className="text-[11px] text-red-600 dark:text-red-400 font-bold block truncate">
                {orders.length} active orders
              </span>
              <span className="text-[9px] uppercase font-bold text-red-600 dark:text-red-400 block tracking-wider mt-0.5">
                Data Reset
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setConfirmModal({
                isOpen: true,
                title: 'Erase All Orders?',
                message: `Permanently erase all ${orders.length} orders from the system? This action will immediately clear customer order histories and active deliveries.`,
                confirmLabel: 'Yes, Erase All Orders',
                confirmVariant: 'danger',
                onConfirm: async () => {
                  await eraseAllOrders();
                  setDataOpFeedback('All orders erased successfully!');
                  setTimeout(() => setDataOpFeedback(null), 3500);
                },
              });
            }}
            disabled={orders.length === 0}
            className="px-2.5 py-1 rounded-lg bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed text-white text-[11px] font-bold shrink-0 hover:bg-red-700 transition"
          >
            Erase
          </button>
        </div>

        {/* Hub Card 5: Server Architecture & 1,000 Load Benchmark */}
        <div 
          onClick={() => setActiveSection('server_architecture')}
          className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between gap-3 ${
            activeSection === 'server_architecture'
              ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/20 shadow-xs ring-1 ring-blue-600'
              : 'border-[#DCDCD2] dark:border-[#3D3D38] bg-white dark:bg-[#242422] hover:border-blue-600'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-blue-600/15 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0 border border-blue-600/30">
              <Server className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-[#2D2D2A] dark:text-white truncate">
                  ⚡ 1,000 Load Engine
                </span>
              </div>
              <span className="text-[11px] text-blue-700 dark:text-blue-300 font-bold block truncate">
                POSIX Atomic Store
              </span>
              <span className="text-[9px] uppercase font-bold text-emerald-600 dark:text-emerald-400 block tracking-wider mt-0.5">
                Deploy Anywhere
              </span>
            </div>
          </div>
          <button
            type="button"
            className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-bold shrink-0 hover:bg-blue-700 transition"
          >
            Test
          </button>
        </div>
      </div>

      {/* Navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-0.5 text-xs w-full max-w-full flex-wrap sm:flex-nowrap">
        <button
          type="button"
          onClick={() => setActiveSection('farmer_profile')}
          className={`px-3 py-2 rounded-xl font-bold whitespace-nowrap transition flex items-center gap-1.5 border ${
            activeSection === 'farmer_profile'
              ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-2xs'
              : 'bg-white dark:bg-[#242422] text-[#5A5A40] dark:text-[#C5C5B5] border-[#5A5A40]/30 hover:border-[#5A5A40]'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>👤 Farmer Name & Mobile (Seen by Customers)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('payment')}
          className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition flex items-center gap-2 border-2 shadow-xs shrink-0 ${
            activeSection === 'payment'
              ? 'bg-emerald-700 text-white border-emerald-800 shadow-md ring-2 ring-emerald-500/30'
              : 'bg-emerald-50 hover:bg-emerald-100/90 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/70 text-emerald-900 dark:text-emerald-200 border-emerald-600/50 dark:border-emerald-500/60'
          }`}
        >
          <QrCode className={`w-4 h-4 shrink-0 ${activeSection === 'payment' ? 'text-white' : 'text-emerald-700 dark:text-emerald-300'}`} />
          <span>📱 Payment QR Code & UPI</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('security')}
          className={`px-3 py-2 rounded-xl font-bold whitespace-nowrap transition flex items-center gap-1.5 border ${
            activeSection === 'security'
              ? 'bg-[#8C4E34] text-white border-[#8C4E34] shadow-2xs'
              : 'bg-white dark:bg-[#242422] text-[#8C4E34] dark:text-[#E8A58D] border-[#8C4E34]/30 hover:border-[#8C4E34]'
          }`}
        >
          <KeyRound className="w-3.5 h-3.5" />
          <span>🔐 Change Passcode (PIN)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('server_architecture')}
          className={`px-3 py-2 rounded-xl font-bold whitespace-nowrap transition flex items-center gap-1.5 border ${
            activeSection === 'server_architecture'
              ? 'bg-blue-700 text-white border-blue-700 shadow-2xs'
              : 'bg-white dark:bg-[#242422] text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-900/50 hover:border-blue-500'
          }`}
        >
          <Server className="w-3.5 h-3.5" />
          <span>⚡ Server & 1,000 Concurrency Engine</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('data')}
          className={`px-3 py-2 rounded-xl font-bold whitespace-nowrap transition flex items-center gap-1.5 border ${
            activeSection === 'data'
              ? 'bg-red-700 text-white border-red-700 shadow-2xs'
              : 'bg-white dark:bg-[#242422] text-red-700 dark:text-red-400 border-red-200 dark:border-red-900/50 hover:border-red-500'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>🗑️ Erase Orders & Reset Data ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('brand')}
          className={`px-3 py-2 rounded-xl font-bold whitespace-nowrap transition flex items-center gap-1.5 border ${
            activeSection === 'brand'
              ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-2xs'
              : 'bg-white dark:bg-[#242422] text-[#2D2D2A] dark:text-zinc-300 border-[#DCDCD2] dark:border-[#3D3D38] hover:border-[#5A5A40]'
          }`}
        >
          <Store className="w-3.5 h-3.5" />
          <span>1. App Name & Branding</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('farm')}
          className={`px-3 py-2 rounded-xl font-bold whitespace-nowrap transition flex items-center gap-1.5 border ${
            activeSection === 'farm'
              ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-2xs'
              : 'bg-white dark:bg-[#242422] text-[#2D2D2A] dark:text-zinc-300 border-[#DCDCD2] dark:border-[#3D3D38] hover:border-[#5A5A40]'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>2. Farm Profile & Address</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('timings')}
          className={`px-3 py-2 rounded-xl font-bold whitespace-nowrap transition flex items-center gap-1.5 border ${
            activeSection === 'timings'
              ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-2xs'
              : 'bg-white dark:bg-[#242422] text-[#2D2D2A] dark:text-zinc-300 border-[#DCDCD2] dark:border-[#3D3D38] hover:border-[#5A5A40]'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>3. Delivery Slots & Timings</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('pricing')}
          className={`px-3 py-2 rounded-xl font-bold whitespace-nowrap transition flex items-center gap-1.5 border ${
            activeSection === 'pricing'
              ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-2xs'
              : 'bg-white dark:bg-[#242422] text-[#2D2D2A] dark:text-zinc-300 border-[#DCDCD2] dark:border-[#3D3D38] hover:border-[#5A5A40]'
          }`}
        >
          <DollarSign className="w-3.5 h-3.5" />
          <span>4. Pricing & Delivery Fees</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('guarantee')}
          className={`px-3 py-2 rounded-xl font-bold whitespace-nowrap transition flex items-center gap-1.5 border ${
            activeSection === 'guarantee'
              ? 'bg-[#5A5A40] text-white border-[#5A5A40] shadow-2xs'
              : 'bg-white dark:bg-[#242422] text-[#2D2D2A] dark:text-zinc-300 border-[#DCDCD2] dark:border-[#3D3D38] hover:border-[#5A5A40]'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>5. Rotten Policy & Guarantee</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('preview')}
          className={`px-3 py-2 rounded-xl font-bold whitespace-nowrap transition flex items-center gap-1.5 border ${
            activeSection === 'preview'
              ? 'bg-[#8C4E34] text-white border-[#8C4E34] shadow-2xs'
              : 'bg-white dark:bg-[#242422] text-[#8C4E34] dark:text-[#E8A58D] border-[#8C4E34]/30 hover:border-[#8C4E34]'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>👁️ Live Store Preview</span>
        </button>
      </div>

      {/* Main Edit Form */}
      <form onSubmit={handleSave} className="space-y-6">

        {/* SECTION: FARMER IDENTITY & MOBILE (SEEN BY CUSTOMERS) */}
        {activeSection === 'farmer_profile' && (
          <div className="bg-white dark:bg-[#242422] p-5 sm:p-6 rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] space-y-5 shadow-2xs">
            <div className="border-b border-[#DCDCD2] dark:border-[#3D3D38] pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-serif font-bold text-base text-[#2D2D2A] dark:text-white flex items-center gap-2">
                  <User className="w-4 h-4 text-[#5A5A40]" />
                  Farmer Name & Mobile Number
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                    Seen by Customers
                  </span>
                </h3>
                <p className="text-xs text-[#2D2D2A]/60 dark:text-zinc-400 mt-0.5">
                  Update the farmer name and direct mobile number displayed to housing society customers on produce catalog cards, checkout receipts, and order delivery status.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  updateStoreSettings({
                    farmerName: formData.farmerName,
                    farmerPhone: formData.farmerPhone,
                    farmName: formData.farmName,
                    farmerEmail: formData.farmerEmail,
                  });
                  setSavedSuccess(true);
                  setTimeout(() => setSavedSuccess(false), 3000);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#5A5A40] text-white font-bold text-xs hover:bg-[#484833] transition flex items-center gap-1.5 self-start sm:self-auto shrink-0 shadow-2xs"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Farmer Contact Info</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#5A5A40]" />
                    Farmer Name (Seen by Customers) *
                  </span>
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold lowercase">
                    shown on catalog & receipts
                  </span>
                </label>
                <input
                  type="text"
                  value={formData.farmerName}
                  onChange={(e) => handleChange('farmerName', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40] font-semibold"
                  placeholder="e.g. Kisan Balasaheb Shinde"
                  required
                />
                <span className="text-[11px] text-[#2D2D2A]/60 dark:text-zinc-400 mt-1 block">
                  Residents will see this as their verified local grower in the society store.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#8C4E34]" />
                    Farmer Mobile Number *
                  </span>
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold lowercase">
                    phone calls & WhatsApp
                  </span>
                </label>
                <input
                  type="text"
                  value={formData.farmerPhone}
                  onChange={(e) => handleChange('farmerPhone', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40] font-mono font-semibold"
                  placeholder="e.g. +91 98221 00987"
                  required
                />
                <span className="text-[11px] text-[#2D2D2A]/60 dark:text-zinc-400 mt-1 block">
                  Used by customers to call or WhatsApp you directly about morning gate deliveries.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-[#5A5A40]" />
                  Farm / Producer Collective Name
                </label>
                <input
                  type="text"
                  value={formData.farmName}
                  onChange={(e) => handleChange('farmName', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40]"
                  placeholder="e.g. Narayangaon Agro Collective"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#5A5A40]" />
                  Farmer Official Email (Optional)
                </label>
                <input
                  type="email"
                  value={formData.farmerEmail || ''}
                  onChange={(e) => handleChange('farmerEmail', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40]"
                  placeholder="e.g. kisan@freshfarma.in"
                />
              </div>
            </div>

            {/* Live Customer Preview Card */}
            <div className="p-4 bg-[#F5F5F0] dark:bg-[#1A1A18] rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#2D2D2A] dark:text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#8C4E34]" />
                  Live Customer Preview: How Customers See Your Info
                </span>
                <span className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
                  Real-Time Output
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {/* Preview 1: Produce Details / Origin */}
                <div className="bg-white dark:bg-[#242422] p-3 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] space-y-1">
                  <span className="text-[10px] uppercase font-bold text-[#707068] tracking-wider block">
                    In Produce Details & Origin Modal
                  </span>
                  <div className="font-bold text-[#2D2D2A] dark:text-white text-sm">
                    🚜 {formData.farmerName || 'Kisan Balasaheb Shinde'}
                  </div>
                  <div className="text-[11px] text-[#5A5A40] dark:text-[#C5C5B0]">
                    {formData.farmName || 'Narayangaon Collective'}
                  </div>
                  <div className="text-[11px] font-mono text-[#8C4E34] font-semibold flex items-center gap-1 mt-1">
                    <Phone className="w-3 h-3" />
                    {formData.farmerPhone || '+91 98221 00987'}
                  </div>
                </div>

                {/* Preview 2: Customer Order Receipt & Tracking */}
                <div className="bg-white dark:bg-[#242422] p-3 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] space-y-1">
                  <span className="text-[10px] uppercase font-bold text-[#707068] tracking-wider block">
                    In Resident Order Tracking & Receipts
                  </span>
                  <div className="text-[11px] text-[#2D2D2A] dark:text-zinc-200">
                    Direct Farmer: <span className="font-bold">{formData.farmerName || 'Kisan Balasaheb Shinde'}</span>
                  </div>
                  <div className="text-[11px] text-[#5A5A40] dark:text-[#C5C5B0]">
                    Direct Contact: <span className="font-semibold">{formData.farmerPhone || '+91 98221 00987'}</span>
                  </div>
                  <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                    Payment UPI: {formData.upiId || 'freshfarma.kisan@okhdfcbank'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 1: BRANDING & APP IDENTITY */}
        {activeSection === 'brand' && (
          <div className="bg-white dark:bg-[#242422] p-5 sm:p-6 rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] space-y-5 shadow-2xs">
            <div className="border-b border-[#DCDCD2] dark:border-[#3D3D38] pb-3">
              <h3 className="font-serif font-bold text-base text-[#2D2D2A] dark:text-white flex items-center gap-2">
                <Store className="w-4 h-4 text-[#5A5A40]" />
                Application Name & Visual Identity
              </h3>
              <p className="text-xs text-[#2D2D2A]/60 dark:text-zinc-400 mt-0.5">
                Customize how your store appears to society residents in headers, badges, and titles.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  App Name (Brand Name) *
                </label>
                <input
                  type="text"
                  value={formData.appName}
                  onChange={(e) => handleChange('appName', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40]"
                  placeholder="e.g. Harvester or FarmFresh Direct"
                  required
                />
                <span className="text-[11px] text-[#2D2D2A]/50 dark:text-zinc-500 mt-1 block">
                  Displayed as the primary logo & app title across all screens.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  Brand Tagline *
                </label>
                <input
                  type="text"
                  value={formData.appTagline}
                  onChange={(e) => handleChange('appTagline', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40]"
                  placeholder="e.g. Direct Farm-to-Society Harvest Drops"
                  required
                />
                <span className="text-[11px] text-[#2D2D2A]/50 dark:text-zinc-500 mt-1 block">
                  Shown beneath the brand name on desktop and in footer.
                </span>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#DCDCD2] dark:border-[#3D3D38]">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Megaphone className="w-3.5 h-3.5 text-[#8C4E34]" />
                  Top Announcement Banner (Resident Alert Bar)
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.showAnnouncement}
                    onChange={(e) => handleChange('showAnnouncement', e.target.checked)}
                    className="w-4 h-4 rounded text-[#5A5A40] accent-[#5A5A40] cursor-pointer"
                  />
                  <span className="text-xs font-semibold text-[#5A5A40] dark:text-[#C5C5B5]">
                    {formData.showAnnouncement ? 'Active & Visible' : 'Hidden'}
                  </span>
                </label>
              </div>

              <textarea
                rows={2}
                value={formData.announcementBanner}
                onChange={(e) => handleChange('announcementBanner', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-xs focus:outline-none focus:border-[#5A5A40]"
                placeholder="e.g. ⚡ Morning Harvest Alert: Fresh produce harvested fresh at 5:00 AM! Order before 9:00 PM for tomorrow morning delivery."
              />
              <span className="text-[11px] text-[#2D2D2A]/50 dark:text-zinc-500 block">
                Residents see this announcement prominently pinned at the top of the store.
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                Top Hero Badge Text
              </label>
              <input
                type="text"
                value={formData.heroBadgeText}
                onChange={(e) => handleChange('heroBadgeText', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40]"
                placeholder="e.g. Same-Day Society Drops Active"
              />
              <span className="text-[11px] text-[#2D2D2A]/50 dark:text-zinc-500 mt-1 block">
                Pill badge in header notifying residents that batch consolidation is open.
              </span>
            </div>
          </div>
        )}

        {/* SECTION 2: FARM & CONTACT DETAILS */}
        {activeSection === 'farm' && (
          <div className="bg-white dark:bg-[#242422] p-5 sm:p-6 rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] space-y-5 shadow-2xs">
            <div className="border-b border-[#DCDCD2] dark:border-[#3D3D38] pb-3">
              <h3 className="font-serif font-bold text-base text-[#2D2D2A] dark:text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#8C4E34]" />
                Farm Origin, Farmer Identity & Address
              </h3>
              <p className="text-xs text-[#2D2D2A]/60 dark:text-zinc-400 mt-0.5">
                Provide your farm location, contact number, story, and UPI ID for customer direct payments.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  Farm Name *
                </label>
                <input
                  type="text"
                  value={formData.farmName}
                  onChange={(e) => handleChange('farmName', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40]"
                  placeholder="e.g. Sahyadri Natural Agro Orchards"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#5A5A40]" />
                    Farmer Name (Seen by Customers) *
                  </span>
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold lowercase">
                    shown to residents
                  </span>
                </label>
                <input
                  type="text"
                  value={formData.farmerName}
                  onChange={(e) => handleChange('farmerName', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40] font-semibold"
                  placeholder="e.g. Kisanrao V. Patil"
                  required
                />
                <span className="text-[11px] text-[#2D2D2A]/60 dark:text-zinc-400 mt-1 block">
                  Displayed on produce cards and order delivery status.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#5A5A40]" />
                    Farmer Phone / Mobile (Seen by Customers) *
                  </span>
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold lowercase">
                    calls & WhatsApp
                  </span>
                </label>
                <input
                  type="text"
                  value={formData.farmerPhone}
                  onChange={(e) => handleChange('farmerPhone', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40] font-mono font-semibold"
                  placeholder="e.g. +91 98221 00987"
                  required
                />
                <span className="text-[11px] text-[#2D2D2A]/60 dark:text-zinc-400 mt-1 block">
                  Direct phone line for society residents to contact for morning deliveries.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5 text-[#8C4E34]" />
                  Farmer Direct UPI ID (for QR & Online Payments) *
                </label>
                <input
                  type="text"
                  value={formData.upiId}
                  onChange={(e) => handleChange('upiId', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40] font-mono"
                  placeholder="e.g. sahyadrifarm@okhdfcbank"
                  required
                />
                <span className="text-[11px] text-[#2D2D2A]/50 dark:text-zinc-500 mt-1 block">
                  Residents scan and pay directly to this UPI address on delivery.
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                Physical Farm Address & Origin Description *
              </label>
              <textarea
                rows={2}
                value={formData.farmAddress}
                onChange={(e) => handleChange('farmAddress', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-xs focus:outline-none focus:border-[#5A5A40]"
                placeholder="e.g. Survey 42, Purandar Valley, Saswad, Pune, Maharashtra 412301"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  Average Distance to Societies (km)
                </label>
                <input
                  type="number"
                  value={formData.farmDistanceKm}
                  onChange={(e) => handleChange('farmDistanceKm', Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40]"
                  min={1}
                  max={500}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-[#5A5A40]" />
                  Farmer Official Email
                </label>
                <input
                  type="email"
                  value={formData.farmerEmail}
                  onChange={(e) => handleChange('farmerEmail', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40]"
                  placeholder="farmer@sahyadriagro.in"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                Farm Story & Agricultural Philosophy
              </label>
              <textarea
                rows={3}
                value={formData.farmBio}
                onChange={(e) => handleChange('farmBio', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-xs focus:outline-none focus:border-[#5A5A40]"
                placeholder="Family-owned organic orchard cultivating indigenous heirlooms with drip irrigation & solar pump power since 2012."
              />
            </div>
          </div>
        )}

        {/* SECTION 3: DELIVERY SLOTS & TIMINGS */}
        {activeSection === 'timings' && (
          <div className="bg-white dark:bg-[#242422] p-5 sm:p-6 rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] space-y-5 shadow-2xs">
            <div className="border-b border-[#DCDCD2] dark:border-[#3D3D38] pb-3">
              <h3 className="font-serif font-bold text-base text-[#2D2D2A] dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#5A5A40]" />
                Operating Schedule, Cutoff & Delivery Slot Timings
              </h3>
              <p className="text-xs text-[#2D2D2A]/60 dark:text-zinc-400 mt-0.5">
                Set when orders lock every night and when harvest delivery arrives at the housing society gate.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  Daily Order Cutoff Time *
                </label>
                <input
                  type="text"
                  value={formData.cutoffTime}
                  onChange={(e) => handleChange('cutoffTime', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40]"
                  placeholder="e.g. 09:00 PM"
                  required
                />
                <span className="text-[11px] text-[#2D2D2A]/50 dark:text-zinc-500 mt-1 block">
                  Orders placed before this time are harvested at dawn and delivered next morning.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  Operating Days Text *
                </label>
                <input
                  type="text"
                  value={formData.operatingDays}
                  onChange={(e) => handleChange('operatingDays', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40]"
                  placeholder="e.g. Daily Drops (Monday to Sunday)"
                  required
                />
              </div>
            </div>

            {/* Morning Slot Settings */}
            <div className="p-4 rounded-xl bg-[#F5F5F0] dark:bg-[#1A1A18] border border-[#DCDCD2] dark:border-[#3D3D38] space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5A5A40] dark:text-[#C5C5B5] block">
                🌅 Morning Delivery Slot Configuration
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#2D2D2A]/70 dark:text-zinc-400 mb-1">
                    Slot Title
                  </label>
                  <input
                    type="text"
                    value={formData.morningSlotTitle}
                    onChange={(e) => handleChange('morningSlotTitle', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DCDCD2] dark:border-[#3D3D38] bg-white dark:bg-[#242422] text-[#2D2D2A] dark:text-white text-xs"
                    placeholder="e.g. Sunrise Society Drop"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#2D2D2A]/70 dark:text-zinc-400 mb-1">
                    Time Window (Range)
                  </label>
                  <input
                    type="text"
                    value={formData.morningSlotRange}
                    onChange={(e) => handleChange('morningSlotRange', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DCDCD2] dark:border-[#3D3D38] bg-white dark:bg-[#242422] text-[#2D2D2A] dark:text-white text-xs"
                    placeholder="e.g. 06:30 AM - 08:30 AM"
                  />
                </div>
              </div>
            </div>

            {/* Evening Slot Settings */}
            <div className="p-4 rounded-xl bg-[#F5F5F0] dark:bg-[#1A1A18] border border-[#DCDCD2] dark:border-[#3D3D38] space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#8C4E34] dark:text-[#E8A58D] block">
                🌆 Evening Delivery Slot Configuration
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#2D2D2A]/70 dark:text-zinc-400 mb-1">
                    Slot Title
                  </label>
                  <input
                    type="text"
                    value={formData.eveningSlotTitle}
                    onChange={(e) => handleChange('eveningSlotTitle', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DCDCD2] dark:border-[#3D3D38] bg-white dark:bg-[#242422] text-[#2D2D2A] dark:text-white text-xs"
                    placeholder="e.g. Evening Fresh Drop"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#2D2D2A]/70 dark:text-zinc-400 mb-1">
                    Time Window (Range)
                  </label>
                  <input
                    type="text"
                    value={formData.eveningSlotRange}
                    onChange={(e) => handleChange('eveningSlotRange', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DCDCD2] dark:border-[#3D3D38] bg-white dark:bg-[#242422] text-[#2D2D2A] dark:text-white text-xs"
                    placeholder="e.g. 05:00 PM - 07:30 PM"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 4: PRICING & DELIVERY RULES */}
        {activeSection === 'pricing' && (
          <div className="bg-white dark:bg-[#242422] p-5 sm:p-6 rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] space-y-5 shadow-2xs">
            <div className="border-b border-[#DCDCD2] dark:border-[#3D3D38] pb-3">
              <h3 className="font-serif font-bold text-base text-[#2D2D2A] dark:text-white flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-[#5A5A40]" />
                Pricing, Delivery Fees & Society Pool Savings
              </h3>
              <p className="text-xs text-[#2D2D2A]/60 dark:text-zinc-400 mt-0.5">
                Set minimum basket sizes, delivery charges, and thresholds for 100% free delivery.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  Standard Delivery Fee (₹)
                </label>
                <input
                  type="number"
                  value={formData.deliveryFee}
                  onChange={(e) => handleChange('deliveryFee', Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40]"
                  min={0}
                  max={200}
                />
                <span className="text-[11px] text-[#2D2D2A]/50 dark:text-zinc-500 mt-1 block">
                  Charged if resident order subtotal is below the free delivery threshold. (Set 0 for free delivery).
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  Free Delivery Threshold (₹) *
                </label>
                <input
                  type="number"
                  value={formData.freeDeliveryThreshold}
                  onChange={(e) => handleChange('freeDeliveryThreshold', Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40]"
                  min={0}
                  max={2000}
                  required
                />
                <span className="text-[11px] text-[#2D2D2A]/50 dark:text-zinc-500 mt-1 block">
                  Orders equal or above this amount receive 100% free delivery automatically.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  Minimum Order Amount (₹)
                </label>
                <input
                  type="number"
                  value={formData.minOrderAmount}
                  onChange={(e) => handleChange('minOrderAmount', Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40]"
                  min={0}
                  max={1000}
                />
                <span className="text-[11px] text-[#2D2D2A]/50 dark:text-zinc-500 mt-1 block">
                  Smallest permitted basket value for checkout.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  Society Tier Target Discount (%)
                </label>
                <input
                  type="number"
                  value={formData.societyBulkDiscountPercent}
                  onChange={(e) => handleChange('societyBulkDiscountPercent', Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40]"
                  min={0}
                  max={50}
                />
                <span className="text-[11px] text-[#2D2D2A]/50 dark:text-zinc-500 mt-1 block">
                  Discount applied when a housing society reaches its daily order cluster target.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 5: ROTTEN POLICY & GUARANTEE */}
        {activeSection === 'guarantee' && (
          <div className="bg-white dark:bg-[#242422] p-5 sm:p-6 rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] space-y-5 shadow-2xs">
            <div className="border-b border-[#DCDCD2] dark:border-[#3D3D38] pb-3">
              <h3 className="font-serif font-bold text-base text-[#2D2D2A] dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#8C4E34]" />
                Rotten Item Replacement Guarantee & Resident Support
              </h3>
              <p className="text-xs text-[#2D2D2A]/60 dark:text-zinc-400 mt-0.5">
                Build trust with society residents by clearly defining your 100% replacement and refund promises.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                Guarantee Headline *
              </label>
              <input
                type="text"
                value={formData.guaranteeHeadline}
                onChange={(e) => handleChange('guaranteeHeadline', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40]"
                placeholder="e.g. 100% Rotten-Free Replacement Guarantee"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                Rotten & Damaged Produce Policy Statement *
              </label>
              <textarea
                rows={3}
                value={formData.guaranteePolicy}
                onChange={(e) => handleChange('guaranteePolicy', e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-xs focus:outline-none focus:border-[#5A5A40]"
                placeholder="If any vegetable or fruit arrives damaged, spoiled, or rotten, report it within 24 hours. We provide an instant free replacement in tomorrow morning society drop or an immediate 100% UPI refund."
                required
              />
              <span className="text-[11px] text-[#2D2D2A]/50 dark:text-zinc-500 mt-1 block">
                Shown to residents inside the Rotten Item Complaint modal and in product details.
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-[#5A5A40]" />
                  Resident Support Helpline / WhatsApp
                </label>
                <input
                  type="text"
                  value={formData.supportWhatsapp}
                  onChange={(e) => handleChange('supportWhatsapp', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40]"
                  placeholder="+91 98221 00987"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#5A5A40]" />
                  Support Operational Hours
                </label>
                <input
                  type="text"
                  value={formData.supportHours}
                  onChange={(e) => handleChange('supportHours', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40]"
                  placeholder="6:00 AM - 9:30 PM Daily"
                />
              </div>
            </div>
          </div>
        )}

        {/* SECTION 6: PAYMENT QR CODE & UPI CONFIGURATION */}
        {activeSection === 'payment' && (
          <div className="bg-white dark:bg-[#242422] p-5 sm:p-6 rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] shadow-2xs space-y-6">
            <div className="border-b border-[#DCDCD2] dark:border-[#3D3D38] pb-4">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-[#5A5A40]/10 dark:bg-[#5A5A40]/20 text-[#5A5A40] dark:text-[#C5C5B5]">
                  <QrCode className="w-4 h-4" />
                </span>
                <h3 className="font-serif font-bold text-base sm:text-lg text-[#2D2D2A] dark:text-white">
                  Payment QR Code & UPI Integration
                </h3>
              </div>
              <p className="text-xs text-[#2D2D2A]/70 dark:text-zinc-400 mt-1">
                Add your personal or business UPI QR code (Google Pay, PhonePe, Paytm, BHIM, Bank QR) so society residents can scan and transfer money directly to your account with zero commission.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column: QR Code Image Management */}
              <div className="space-y-4">
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider">
                  Farmer Payment QR Code Image
                </label>

                {/* Upload or Drop Box */}
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition flex flex-col items-center justify-center gap-3 ${
                    formData.paymentQrUrl 
                      ? 'border-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/20' 
                      : 'border-[#DCDCD2] dark:border-[#3D3D38] hover:border-[#5A5A40] bg-[#F5F5F0]/60 dark:bg-[#1E1E1C]'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleQrFileUpload}
                    className="hidden"
                  />

                  {/* Error & Success for QR */}
                  {qrUploadError && (
                    <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs font-medium flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{qrUploadError}</span>
                    </div>
                  )}
                  {qrSavedSuccess && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-xs font-medium flex items-center gap-2">
                      <Check className="w-4 h-4 shrink-0" />
                      <span>Payment QR and UPI details saved to customer checkout!</span>
                    </div>
                  )}

                  {formData.paymentQrUrl ? (
                    <div className="space-y-3">
                      <div className="w-36 h-36 bg-white p-2 rounded-xl mx-auto shadow-md border border-[#DCDCD2] dark:border-zinc-700 flex items-center justify-center overflow-hidden">
                        <img 
                          src={formData.paymentQrUrl} 
                          alt="Farmer Custom Payment QR Code" 
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            fileInputRef.current?.click();
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#5A5A40] text-white text-xs font-bold hover:bg-[#484833] transition flex items-center gap-1.5"
                        >
                          <Upload className="w-3 h-3" />
                          <span>Change QR</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleChange('paymentQrUrl', '');
                            updateStoreSettings({ paymentQrUrl: '' });
                          }}
                          className="px-3 py-1.5 rounded-lg bg-rose-600/10 text-rose-600 hover:bg-rose-600 hover:text-white text-xs font-bold transition flex items-center gap-1.5 border border-rose-200 dark:border-rose-900"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Remove</span>
                        </button>
                      </div>
                      <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold block">
                        ✓ Custom QR code loaded and active
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-2 py-4">
                      <div className="w-12 h-12 rounded-full bg-[#5A5A40]/10 dark:bg-[#5A5A40]/20 text-[#5A5A40] dark:text-[#C5C5B5] mx-auto flex items-center justify-center">
                        <Upload className="w-6 h-6" />
                      </div>
                      <p className="text-xs font-bold text-[#2D2D2A] dark:text-zinc-200">
                        Click or drag to upload your UPI QR Code
                      </p>
                      <p className="text-[11px] text-[#2D2D2A]/60 dark:text-zinc-400 max-w-xs mx-auto">
                        Supports screenshot or photo of your Google Pay, PhonePe, Paytm, or BHIM QR code (PNG, JPG, WEBP).
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          fileInputRef.current?.click();
                        }}
                        className="px-4 py-2 rounded-xl bg-[#5A5A40] text-white text-xs font-bold hover:bg-[#484833] transition shadow-xs inline-flex items-center gap-1.5 mt-2"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Select QR Image File</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Alternative: Image URL */}
                <div>
                  <label className="block text-[11px] font-semibold text-[#2D2D2A]/70 dark:text-zinc-400 mb-1">
                    Or enter direct QR Image URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={formData.paymentQrUrl || ''}
                    onChange={(e) => handleChange('paymentQrUrl', e.target.value)}
                    placeholder="https://example.com/my-farm-qr.png"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-xs focus:outline-none focus:border-[#5A5A40]"
                  />
                </div>
              </div>

              {/* Right Column: UPI Credentials & Notes */}
              <div className="space-y-4">
                {/* Farmer UPI ID */}
                <div>
                  <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <CreditCard className="w-3.5 h-3.5 text-[#5A5A40]" />
                    <span>Farmer UPI ID (VPA) *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.upiId}
                    onChange={(e) => handleChange('upiId', e.target.value)}
                    placeholder="e.g. freshfarma@okhdfcbank"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white font-mono text-sm font-bold focus:outline-none focus:border-[#5A5A40]"
                  />
                  <span className="text-[10px] text-[#2D2D2A]/60 dark:text-zinc-400 mt-1 block">
                    Residents can copy this UPI ID to pay from any app if they prefer manual entry.
                  </span>
                </div>

                {/* Beneficiary Name */}
                <div>
                  <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                    Account Beneficiary Name
                  </label>
                  <input
                    type="text"
                    value={formData.upiBeneficiaryName || ''}
                    onChange={(e) => handleChange('upiBeneficiaryName', e.target.value)}
                    placeholder="e.g. Kisanrao Patil (FreshFarma Collective)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-sm focus:outline-none focus:border-[#5A5A40]"
                  />
                </div>

                {/* Payment Instructions / Notes */}
                <div>
                  <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-[#5A5A40]" />
                    <span>Resident Payment Instructions</span>
                  </label>
                  <textarea
                    rows={2}
                    value={formData.paymentQrNotes || ''}
                    onChange={(e) => handleChange('paymentQrNotes', e.target.value)}
                    placeholder="e.g. Scan using any UPI app (GPay, PhonePe, Paytm). Mention your Order ID in remark."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white text-xs focus:outline-none focus:border-[#5A5A40]"
                  />
                </div>

                {/* Live Checkout Appearance Preview */}
                <div className="p-4 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C4E34] block">
                    Customer Checkout Preview
                  </span>
                  <div className="bg-white dark:bg-[#242422] p-3 rounded-lg border border-[#DCDCD2] dark:border-[#3D3D38] flex items-center gap-3">
                    <div className="w-16 h-16 bg-white p-1 rounded-lg border border-zinc-200 dark:border-zinc-700 flex items-center justify-center shrink-0">
                      {formData.paymentQrUrl ? (
                        <img src={formData.paymentQrUrl} alt="QR Preview" className="w-full h-full object-contain" />
                      ) : (
                        <QrCode className="w-12 h-12 text-[#2D2D2A]" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 text-xs">
                      <div className="font-bold text-[#2D2D2A] dark:text-white truncate">
                        {formData.upiBeneficiaryName || formData.farmerName || 'Farmer Account'}
                      </div>
                      <div className="font-mono text-[#8C4E34] text-[11px] font-bold truncate">
                        {formData.upiId || 'your-upi-id@bank'}
                      </div>
                      <div className="text-[10px] text-[#2D2D2A]/60 dark:text-zinc-400 truncate mt-0.5">
                        {formData.paymentQrNotes || 'Scan via any UPI app'}
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Direct Save Bar inside QR Section */}
            <div className="pt-4 border-t border-[#DCDCD2] dark:border-[#3D3D38] flex items-center justify-between">
              <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                {qrSavedSuccess ? '✓ Payment QR & UPI Details updated live!' : ''}
              </span>
              <button
                type="button"
                onClick={() => {
                  updateStoreSettings({
                    paymentQrUrl: formData.paymentQrUrl,
                    upiId: formData.upiId,
                    upiBeneficiaryName: formData.upiBeneficiaryName,
                    paymentQrNotes: formData.paymentQrNotes,
                  });
                  setQrSavedSuccess(true);
                  setTimeout(() => setQrSavedSuccess(false), 3000);
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm active:scale-95"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Payment QR & UPI Details</span>
              </button>
            </div>

          </div>
        )}

        {/* SECTION: ADMIN PASSCODE & SECURITY */}
        {activeSection === 'security' && (
          <div className="bg-white dark:bg-[#242422] p-5 sm:p-6 rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] shadow-2xs space-y-6">
            <div className="border-b border-[#DCDCD2] dark:border-[#3D3D38] pb-4">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-[#8C4E34]/10 dark:bg-[#8C4E34]/20 text-[#8C4E34] dark:text-[#E8A58D]">
                  <KeyRound className="w-4 h-4" />
                </span>
                <h3 className="font-serif font-bold text-base sm:text-lg text-[#2D2D2A] dark:text-white">
                  Admin Passcode & Terminal Security
                </h3>
              </div>
              <p className="text-xs text-[#2D2D2A]/70 dark:text-zinc-400 mt-1">
                Manage the secret PIN required to access the Farmer Terminal, set harvest pricing, dispatch morning drops, and erase order logs.
              </p>
            </div>

            <div className="max-w-md space-y-4">
              {/* Current Passcode Display */}
              <div className="p-3.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#2D2D2A]/60 dark:text-zinc-400 block uppercase tracking-wider">
                    Current Secret Passcode
                  </span>
                  <span className="font-mono text-base font-bold text-[#2D2D2A] dark:text-white tracking-widest">
                    {showPasscodeText ? farmerPasscode : '••••'.repeat(Math.max(1, Math.floor(farmerPasscode.length / 2)))}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPasscodeText(!showPasscodeText)}
                  className="text-xs font-bold text-[#8C4E34] hover:underline px-2.5 py-1 rounded-lg border border-[#8C4E34]/30 hover:bg-[#8C4E34]/10 transition"
                >
                  {showPasscodeText ? 'Hide PIN' : 'Reveal PIN'}
                </button>
              </div>

              {/* New Passcode */}
              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  New Secret Passcode (PIN)
                </label>
                <input
                  type={showPasscodeText ? 'text' : 'password'}
                  value={newPasscodeInput}
                  onChange={(e) => {
                    setNewPasscodeInput(e.target.value);
                    setPasscodeError(null);
                  }}
                  placeholder="Enter new 4-8 digit passcode"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white font-mono text-sm tracking-widest font-bold focus:outline-none focus:border-[#8C4E34]"
                  maxLength={8}
                />
                <span className="text-[10px] text-[#2D2D2A]/60 dark:text-zinc-400 mt-1 block">
                  Minimum 4 digits (e.g. 1234, 5678, 9988).
                </span>
              </div>

              {/* Confirm Passcode */}
              <div>
                <label className="block text-xs font-bold text-[#2D2D2A] dark:text-zinc-300 uppercase tracking-wider mb-1.5">
                  Confirm New Passcode
                </label>
                <input
                  type={showPasscodeText ? 'text' : 'password'}
                  value={confirmPasscodeInput}
                  onChange={(e) => {
                    setConfirmPasscodeInput(e.target.value);
                    setPasscodeError(null);
                  }}
                  placeholder="Re-enter new passcode"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#F5F5F0]/50 dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-white font-mono text-sm tracking-widest font-bold focus:outline-none focus:border-[#8C4E34]"
                  maxLength={8}
                />
              </div>

              {/* Error & Success Messages */}
              {passcodeError && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{passcodeError}</span>
                </div>
              )}

              {passcodeSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-xs font-medium flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{passcodeSuccess}</span>
                </div>
              )}

              {/* Action Button */}
              <button
                type="button"
                onClick={() => {
                  if (!newPasscodeInput || newPasscodeInput.length < 4) {
                    setPasscodeError('Passcode must be at least 4 characters long.');
                    return;
                  }
                  if (newPasscodeInput !== confirmPasscodeInput) {
                    setPasscodeError('New passcode and confirmation do not match.');
                    return;
                  }
                  const success = changeFarmerPasscode(newPasscodeInput);
                  if (success) {
                    setPasscodeSuccess(`Passcode successfully changed to ${newPasscodeInput}! Keep it safe.`);
                    setNewPasscodeInput('');
                    setConfirmPasscodeInput('');
                    setTimeout(() => setPasscodeSuccess(null), 4000);
                  } else {
                    setPasscodeError('Failed to update passcode.');
                  }
                }}
                className="px-5 py-2.5 rounded-xl bg-[#8C4E34] hover:bg-[#783e27] text-white font-bold text-xs transition flex items-center gap-2 shadow-sm active:scale-95"
              >
                <KeyRound className="w-4 h-4" />
                <span>Save New Secret Passcode</span>
              </button>
            </div>
          </div>
        )}

        {/* SECTION 7: LIVE STOREFRONT PREVIEW */}
        {activeSection === 'preview' && (
          <div className="space-y-4">
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 p-4 rounded-xl flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-amber-600 shrink-0" />
              <p className="text-xs text-amber-800 dark:text-amber-300">
                This is a live preview of how your updated settings, app name, farm address, and guarantee statement appear to society residents right now.
              </p>
            </div>

            {/* Mock Header simulation */}
            <div className="rounded-2xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-white dark:bg-[#242422] overflow-hidden shadow-md">
              {/* Mock Top announcement */}
              {formData.showAnnouncement && (
                <div className="bg-[#2D2D2A] text-white text-[11px] py-1.5 px-4 flex items-center justify-between border-b border-[#3D3D38]">
                  <span className="truncate">{formData.announcementBanner}</span>
                  <span className="text-[10px] bg-[#8C4E34] px-2 py-0.5 rounded font-bold uppercase shrink-0 ml-2">
                    {formData.heroBadgeText}
                  </span>
                </div>
              )}

              {/* Mock Brand Header */}
              <div className="p-4 sm:p-5 flex items-center justify-between border-b border-[#DCDCD2] dark:border-[#3D3D38]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#5A5A40] text-white flex items-center justify-center font-serif font-bold text-base shadow-xs">
                    {formData.appName.charAt(0) || 'H'}
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-lg text-[#2D2D2A] dark:text-white flex items-center gap-1">
                      {formData.appName}
                      <span className="text-[#8C4E34]">.</span>
                    </h3>
                    <p className="text-[11px] text-[#2D2D2A]/60 dark:text-zinc-400">
                      {formData.appTagline}
                    </p>
                  </div>
                </div>

                <div className="text-right text-xs">
                  <span className="text-[10px] font-bold uppercase text-[#8C4E34] block">
                    Cutoff: {formData.cutoffTime}
                  </span>
                  <span className="font-bold text-[#5A5A40] dark:text-[#C5C5B5] text-[11px]">
                    Drop: {formData.morningSlotRange}
                  </span>
                </div>
              </div>

              {/* Mock Farm Story & Address Card */}
              <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#F5F5F0]/60 dark:bg-[#1E1E1C]">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#5A5A40] dark:text-[#C5C5B5] block">
                    Verified Producer & Farm Origin
                  </span>
                  <div className="text-sm font-bold text-[#2D2D2A] dark:text-white">
                    🚜 {formData.farmName}
                  </div>
                  <div className="text-xs text-[#2D2D2A]/70 dark:text-zinc-400 flex items-start gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#8C4E34] shrink-0 mt-0.5" />
                    <span>{formData.farmAddress} ({formData.farmDistanceKm} km from societies)</span>
                  </div>
                  <div className="text-xs text-[#2D2D2A]/80 dark:text-zinc-300 font-medium">
                    Farmer: {formData.farmerName} • UPI: <span className="font-mono font-bold text-[#5A5A40] dark:text-[#C5C5B5]">{formData.upiId}</span>
                  </div>
                </div>

                <div className="space-y-1.5 p-3 rounded-xl bg-white dark:bg-[#242422] border border-[#DCDCD2] dark:border-[#3D3D38]">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C4E34] dark:text-[#E8A58D] flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {formData.guaranteeHeadline}
                  </span>
                  <p className="text-xs text-[#2D2D2A]/75 dark:text-zinc-300 leading-relaxed">
                    "{formData.guaranteePolicy}"
                  </p>
                  <div className="text-[11px] text-[#5A5A40] dark:text-[#C5C5B5] font-semibold pt-1">
                    Free Delivery Threshold: Orders ₹{formData.freeDeliveryThreshold}+ | Standard Delivery: ₹{formData.deliveryFee}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 7: DATA MANAGEMENT & ERASE OPERATIONS */}
        {activeSection === 'data' && (
          <div className="bg-white dark:bg-[#242422] p-5 sm:p-6 rounded-2xl border border-red-200 dark:border-red-900/40 space-y-6 shadow-2xs">
            <div className="border-b border-[#DCDCD2] dark:border-[#3D3D38] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-serif font-bold text-base sm:text-lg text-red-700 dark:text-red-400 flex items-center gap-2">
                  <Database className="w-5 h-5" />
                  Database & Storage Operations (Admin Controls)
                </h3>
                <p className="text-xs text-[#2D2D2A]/60 dark:text-zinc-400 mt-0.5">
                  Erase customer orders, wipe complaint records, reset harvest stocks, or restore clean demo fixtures.
                </p>
              </div>

              {dataOpFeedback && (
                <div className="px-3 py-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold border border-emerald-300 dark:border-emerald-800 animate-in fade-in">
                  ✓ {dataOpFeedback}
                </div>
              )}
            </div>

            {/* Current Storage Snapshot Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38]">
                <div className="text-[10px] font-bold uppercase text-[#2D2D2A]/60 dark:text-zinc-400">Total Orders</div>
                <div className="text-xl font-bold font-serif text-[#2D2D2A] dark:text-white mt-0.5">{orders.length}</div>
                <span className="text-[10px] text-[#8C4E34] font-semibold">{orders.filter(o => !o.billSettled).length} Pending Bills</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38]">
                <div className="text-[10px] font-bold uppercase text-[#2D2D2A]/60 dark:text-zinc-400">Rotten Complaints</div>
                <div className="text-xl font-bold font-serif text-[#2D2D2A] dark:text-white mt-0.5">{complaints.length}</div>
                <span className="text-[10px] text-amber-600 font-semibold">{complaints.filter(c => c.status === 'reported').length} Active</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38]">
                <div className="text-[10px] font-bold uppercase text-[#2D2D2A]/60 dark:text-zinc-400">Produce Lots</div>
                <div className="text-xl font-bold font-serif text-[#2D2D2A] dark:text-white mt-0.5">{produceList.length}</div>
                <span className="text-[10px] text-[#5A5A40] dark:text-[#C5C5B5] font-semibold">Active Catalog</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38]">
                <div className="text-[10px] font-bold uppercase text-[#2D2D2A]/60 dark:text-zinc-400">Storefront Status</div>
                <div className="text-xl font-bold font-serif text-emerald-600 dark:text-emerald-400 mt-0.5">Live</div>
                <span className="text-[10px] text-zinc-500 font-semibold">{storeSettings.farmerName}</span>
              </div>
            </div>

            {/* Action Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* CARD 1: Orders Reset & Erase */}
              <div className="p-4 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/40 dark:bg-red-950/20 space-y-3 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-red-800 dark:text-red-300 font-bold text-sm">
                    <Trash2 className="w-4 h-4 text-red-600" />
                    <span>Erase All Customer & Society Orders</span>
                  </div>
                  <p className="text-xs text-[#2D2D2A]/70 dark:text-zinc-400 leading-relaxed">
                    Permanently delete all customer orders ({orders.length} in system). Clears active deliveries, pending society bills, and tracking history across database and cache.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmModal({
                        isOpen: true,
                        title: 'Erase All Customer & Society Orders?',
                        message: `Permanently erase all ${orders.length} orders from the system? This action will immediately clear customer order histories, active society deliveries, and pending bills.`,
                        confirmLabel: `Yes, Erase All ${orders.length} Orders`,
                        confirmVariant: 'danger',
                        onConfirm: async () => {
                          await eraseAllOrders();
                          setDataOpFeedback('All orders erased successfully!');
                          setTimeout(() => setDataOpFeedback(null), 3500);
                        },
                      });
                    }}
                    disabled={orders.length === 0}
                    className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs transition flex items-center gap-1.5 shadow-xs active:scale-95"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Erase All Orders ({orders.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setConfirmModal({
                        isOpen: true,
                        title: 'Restore Sample Demo Orders?',
                        message: 'Populate sample resident orders for testing and walkthrough demonstrations?',
                        confirmLabel: 'Restore Demo Orders',
                        confirmVariant: 'primary',
                        onConfirm: async () => {
                          await resetDemoOrders();
                          setDataOpFeedback('Demo orders restored!');
                          setTimeout(() => setDataOpFeedback(null), 3500);
                        },
                      });
                    }}
                    className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#2D2D2A] border border-[#DCDCD2] dark:border-[#3D3D38] hover:bg-[#EAEAE0] dark:hover:bg-[#33332E] text-[#2D2D2A] dark:text-zinc-200 font-bold text-xs transition flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore Sample Demo Orders</span>
                  </button>
                </div>
              </div>

              {/* CARD 2: Complaints & Rotten Reports */}
              <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 space-y-3 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-sm">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span>Clear Rotten Produce & Quality Complaints</span>
                  </div>
                  <p className="text-xs text-[#2D2D2A]/70 dark:text-zinc-400 leading-relaxed">
                    Clear all resident rotten produce photos and replacement complaints ({complaints.length} reports logged). Use this after settling replacements.
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmModal({
                        isOpen: true,
                        title: 'Clear All Rotten Complaints?',
                        message: `Clear all ${complaints.length} quality reports and rotten produce claims?`,
                        confirmLabel: 'Clear All Complaints',
                        confirmVariant: 'warning',
                        onConfirm: async () => {
                          await eraseAllComplaints();
                          setDataOpFeedback('All complaints cleared!');
                          setTimeout(() => setDataOpFeedback(null), 3500);
                        },
                      });
                    }}
                    disabled={complaints.length === 0}
                    className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs transition flex items-center gap-1.5 shadow-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All Complaints ({complaints.length})</span>
                  </button>
                </div>
              </div>

              {/* CARD 3: Produce Catalog & Harvest Stock */}
              <div className="p-4 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] bg-[#FBFBFA] dark:bg-[#1E1E1C] space-y-3 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[#5A5A40] dark:text-[#C5C5B5] font-bold text-sm">
                    <Package className="w-4 h-4" />
                    <span>Reset Produce Catalog & Morning Harvest Lots</span>
                  </div>
                  <p className="text-xs text-[#2D2D2A]/70 dark:text-zinc-400 leading-relaxed">
                    Reset all produce items, stock levels, lot numbers, and freshness counters back to default morning harvest levels.
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmModal({
                        isOpen: true,
                        title: 'Reset Produce Catalog?',
                        message: 'Reset all produce items, stock kilogram levels, and harvest lots to default morning harvest values?',
                        confirmLabel: 'Reset Harvest Catalog',
                        confirmVariant: 'warning',
                        onConfirm: async () => {
                          await resetProduceInventory();
                          setDataOpFeedback('Produce inventory reset to defaults!');
                          setTimeout(() => setDataOpFeedback(null), 3500);
                        },
                      });
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#5A5A40] hover:bg-[#484833] text-white font-bold text-xs transition flex items-center gap-1.5 shadow-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Harvest Inventory ({produceList.length} items)</span>
                  </button>
                </div>
              </div>

              {/* CARD 4: Complete Factory Reset */}
              <div className="p-4 rounded-xl border border-red-300 dark:border-red-900 bg-red-100/50 dark:bg-red-950/40 space-y-3 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-red-900 dark:text-red-200 font-bold text-sm">
                    <ShieldCheck className="w-4 h-4 text-red-700" />
                    <span>Complete Factory Reset (Wipe Everything)</span>
                  </div>
                  <p className="text-xs text-[#2D2D2A]/80 dark:text-zinc-300 leading-relaxed">
                    Purge all orders, complaints, cart items, notifications, custom store branding, and offline caches. Restores the application to pristine factory defaults.
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmModal({
                        isOpen: true,
                        title: 'Confirm Full Factory Reset?',
                        message: 'WARNING: Are you sure you want to perform a FULL FACTORY RESET? This will permanently wipe all orders, complaints, carts, and custom settings.',
                        confirmLabel: 'Yes, Factory Reset Everything',
                        confirmVariant: 'danger',
                        onConfirm: async () => {
                          await eraseAllAppData();
                          setDataOpFeedback('Full factory reset complete! Everything restored to clean defaults.');
                          setTimeout(() => setDataOpFeedback(null), 4000);
                        },
                      });
                    }}
                    className="px-4 py-2.5 rounded-xl bg-red-700 hover:bg-red-800 text-white font-bold text-xs transition flex items-center gap-1.5 shadow-sm active:scale-95"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Factory Reset All Application Data</span>
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* SECTION: SERVER ARCHITECTURE & 1,000 CONCURRENT LOAD BENCHMARK */}
        {activeSection === 'server_architecture' && (
          <ServerArchitectureBenchmark />
        )}

        {/* Bottom Save Action Bar */}
        {activeSection !== 'server_architecture' && activeSection !== 'preview' && (
          <div className="flex items-center justify-between p-4 rounded-xl bg-[#EAEAE0] dark:bg-[#2D2D2A] border border-[#DCDCD2] dark:border-[#3D3D38]">
            <div className="flex items-center gap-2 text-xs text-[#2D2D2A]/70 dark:text-zinc-400">
              <AlertCircle className="w-4 h-4 text-[#5A5A40]" />
              <span>Changes persist immediately to resident store on save.</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#2D2D2A] dark:text-zinc-300 hover:bg-[#DCDCD2] dark:hover:bg-[#3D3D38] transition"
              >
                Reset
              </button>
              <button
                type="submit"
                className={`px-5 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-1.5 shadow-sm ${
                  savedSuccess
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#5A5A40] hover:bg-[#484833] text-white active:scale-95'
                }`}
              >
                {savedSuccess ? (
                  <>
                    <Check className="w-4 h-4 text-white" />
                    <span>Saved Live!</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save All Settings</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

      </form>

      {/* Reusable Confirm Modal replacing window.confirm */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmLabel={confirmModal.confirmLabel}
        confirmVariant={confirmModal.confirmVariant}
        onConfirm={confirmModal.onConfirm}
        onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
      />

    </div>
  );
};
