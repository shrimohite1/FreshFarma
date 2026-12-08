import React, { useState, useRef } from 'react';
import { QrCode, Upload, Trash2, AlertCircle, Check, CreditCard, FileText, Save } from 'lucide-react';
import type { StoreSettings } from '../../types';

interface PaymentQrSectionProps {
  formData: StoreSettings;
  onChange: <K extends keyof StoreSettings>(field: K, value: StoreSettings[K]) => void;
  onQuickSavePayment: (updates: Partial<StoreSettings>) => void;
}

/**
 * Payment QR image uploader and farmer UPI VPA editor with live checkout card preview.
 */
export const PaymentQrSection: React.FC<PaymentQrSectionProps> = ({
  formData,
  onChange,
  onQuickSavePayment,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [qrUploadError, setQrUploadError] = useState<string | null>(null);
  const [qrSavedSuccess, setQrSavedSuccess] = useState(false);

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
      const result = loadEvt.target?.result;
      if (typeof result === 'string' && result) {
        onChange('paymentQrUrl', result);
        onQuickSavePayment({ paymentQrUrl: result });
        setQrSavedSuccess(true);
        setTimeout(() => setQrSavedSuccess(false), 3000);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="ff-raised p-5 sm:p-6 rounded-2xl space-y-6">
      <div className="border-b border-stone-200/80 dark:border-emerald-900/40 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <QrCode className="w-4 h-4" aria-hidden="true" />
          </span>
          <h3 className="font-display font-bold text-lg text-stone-900 dark:text-stone-100">
            Payment QR Code &amp; UPI Integration
          </h3>
        </div>
        <p className="text-xs font-medium text-stone-600 dark:text-stone-400 mt-1.5">
          Add your personal or business UPI QR code (Google Pay, PhonePe, Paytm, BHIM, Bank QR) so society residents can scan and transfer money directly to your account with zero commission.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <span className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider">
            Farmer Payment QR Code Image
          </span>

          <div
            className={`border-2 border-dashed rounded-2xl p-5 text-center transition flex flex-col items-center justify-center gap-3 ${
              formData.paymentQrUrl
                ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/30'
                : 'border-stone-300 dark:border-emerald-800/60 hover:border-emerald-600 bg-stone-50 dark:bg-[#111a15]'
            }`}
          >
            <label htmlFor="settings-qr-file-input" className="sr-only">
              Upload UPI QR code image
            </label>
            <input
              id="settings-qr-file-input"
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleQrFileUpload}
              className="hidden"
            />

            {qrUploadError && (
              <div role="alert" className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{qrUploadError}</span>
              </div>
            )}
            {qrSavedSuccess && (
              <div role="status" aria-live="polite" className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Payment QR and UPI details saved to customer checkout!</span>
              </div>
            )}

            {formData.paymentQrUrl ? (
              <div className="space-y-3">
                <div className="w-36 h-36 bg-white p-2.5 rounded-xl mx-auto shadow-[var(--shadow-raised-sm)] border border-stone-200 flex items-center justify-center overflow-hidden">
                  <img
                    src={formData.paymentQrUrl}
                    alt="Farmer Custom Payment QR Code"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="ff-btn-green ff-focus px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Change QR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChange('paymentQrUrl', '');
                      onQuickSavePayment({ paymentQrUrl: '' });
                    }}
                    className="ff-btn-amber ff-focus px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
                <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold block">
                  Custom QR code loaded and active
                </span>
              </div>
            ) : (
              <div className="space-y-2 py-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 mx-auto flex items-center justify-center border border-emerald-200/80 dark:border-emerald-800/60">
                  <Upload className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="text-xs font-bold text-stone-900 dark:text-stone-100">
                  Upload your UPI QR Code image
                </p>
                <p className="text-[11px] font-medium text-stone-500 dark:text-stone-400 max-w-xs mx-auto">
                  Supports screenshot or photo of your Google Pay, PhonePe, Paytm, or BHIM QR code (PNG, JPG, WEBP).
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="ff-btn-green ff-focus min-h-[44px] px-5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 mt-2"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Select QR Image File</span>
                </button>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="settings-qr-url" className="block text-[11px] font-bold text-stone-600 dark:text-stone-400 mb-1.5">
              Or enter direct QR Image URL (Optional)
            </label>
            <input
              id="settings-qr-url"
              type="url"
              value={formData.paymentQrUrl || ''}
              onChange={(e) => onChange('paymentQrUrl', e.target.value)}
              placeholder="https://example.com/my-farm-qr.png"
              className="ff-inset-input w-full min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold text-stone-900 dark:text-stone-100"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="settings-upi-vpa" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <CreditCard className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>Farmer UPI ID (VPA) *</span>
            </label>
            <input
              id="settings-upi-vpa"
              type="text"
              required
              value={formData.upiId}
              onChange={(e) => onChange('upiId', e.target.value)}
              placeholder="e.g. freshfarma@okhdfcbank"
              className="ff-inset-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl font-mono text-sm font-semibold text-stone-900 dark:text-stone-100"
            />
            <span className="text-[10px] font-medium text-stone-500 dark:text-stone-400 mt-1 block">
              Residents can copy this UPI ID to pay from any app if they prefer manual entry.
            </span>
          </div>

          <div>
            <label htmlFor="settings-upi-beneficiary" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              Account Beneficiary Name
            </label>
            <input
              id="settings-upi-beneficiary"
              type="text"
              value={formData.upiBeneficiaryName || ''}
              onChange={(e) => onChange('upiBeneficiaryName', e.target.value)}
              placeholder="e.g. Kisanrao Patil (FreshFarma Collective)"
              className="ff-inset-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold text-stone-900 dark:text-stone-100"
            />
          </div>

          <div>
            <label htmlFor="settings-payment-notes" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>Resident Payment Instructions</span>
            </label>
            <textarea
              id="settings-payment-notes"
              rows={2}
              value={formData.paymentQrNotes || ''}
              onChange={(e) => onChange('paymentQrNotes', e.target.value)}
              placeholder="e.g. Scan using any UPI app (GPay, PhonePe, Paytm). Mention your Order ID in remark."
              className="ff-inset-input w-full px-3.5 py-2.5 rounded-xl text-xs font-medium text-stone-900 dark:text-stone-100"
            />
          </div>

          <div className="ff-inset p-4 rounded-xl space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 block">
              Customer Checkout Preview
            </span>
            <div className="ff-raised-sm p-3 rounded-xl flex items-center gap-3">
              <div className="w-16 h-16 bg-white p-1 rounded-xl border border-stone-200 flex items-center justify-center shrink-0">
                {formData.paymentQrUrl ? (
                  <img src={formData.paymentQrUrl} alt="QR Preview" className="w-full h-full object-contain" />
                ) : (
                  <QrCode className="w-12 h-12 text-stone-800" aria-hidden="true" />
                )}
              </div>
              <div className="flex-1 min-w-0 text-xs">
                <div className="font-display font-bold text-stone-900 dark:text-stone-100 truncate">
                  {formData.upiBeneficiaryName || formData.farmerName || 'Farmer Account'}
                </div>
                <div className="font-mono text-amber-700 dark:text-amber-400 text-[11px] font-semibold truncate">
                  {formData.upiId || 'your-upi-id@bank'}
                </div>
                <div className="text-[10px] font-medium text-stone-500 dark:text-stone-400 truncate mt-0.5">
                  {formData.paymentQrNotes || 'Scan via any UPI app'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-stone-200/80 dark:border-emerald-900/40 flex items-center justify-between flex-wrap gap-2">
        <span aria-live="polite" className="text-xs text-emerald-700 dark:text-emerald-400 font-bold">
          {qrSavedSuccess ? 'Payment QR & UPI Details updated live!' : ''}
        </span>
        <button
          type="button"
          onClick={() => {
            onQuickSavePayment({
              paymentQrUrl: formData.paymentQrUrl,
              upiId: formData.upiId,
              upiBeneficiaryName: formData.upiBeneficiaryName,
              paymentQrNotes: formData.paymentQrNotes,
            });
            setQrSavedSuccess(true);
            setTimeout(() => setQrSavedSuccess(false), 3000);
          }}
          className="ff-btn-green ff-focus min-h-[44px] px-5 rounded-xl text-xs font-bold flex items-center gap-1.5"
        >
          <Save className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Save Payment QR &amp; UPI Details</span>
        </button>
      </div>
    </div>
  );
};
