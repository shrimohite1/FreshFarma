import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Camera,
  RefreshCw,
  MapPin,
  Home,
  User,
  Phone,
  ShieldCheck,
  PackageCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../context/AppContext';
import type { QualityComplaint } from '../types';
import { useSwipeGesture } from '../lib/useSwipeGesture';
import { useBodyScrollLock } from '../lib/useBodyScrollLock';
import { sanitizePII, stripHtmlAndBound } from '../utils/piiSanitizer';
import { PrivacyShieldBadge } from './PrivacyShieldBadge';

interface ComplaintModalProps {
  isOpen: boolean;
  onClose: () => void;
  preFill?: {
    orderId?: string;
    orderNumber?: string;
    produceName?: string;
    customerName?: string;
    customerPhone?: string;
    societyName?: string;
    flatWing?: string;
  } | null;
}

const ISSUE_OPTIONS: ReadonlyArray<{ id: QualityComplaint['issueType']; label: string }> = [
  { id: 'rotten_spoiled', label: 'Rotten / Spoiled' },
  { id: 'damaged_transit', label: 'Crushed / Transit' },
  { id: 'pest_defect', label: 'Pest / Defect' },
  { id: 'weight_shortage', label: 'Weight Shortage' },
];

/**
 * Zero-risk produce replacement complaint modal with client-side PII firewall,
 * strict TypeScript validation, Escape dismissal, and swipe/scroll lock support.
 */
export const ComplaintModal: React.FC<ComplaintModalProps> = ({ isOpen, onClose, preFill }) => {
  const { currentUser, currentSociety, produceList, orders, addComplaint, addNotification } = useApp();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [societyName, setSocietyName] = useState('');
  const [flatWing, setFlatWing] = useState('');
  const [selectedProduce, setSelectedProduce] = useState('');
  const [issueType, setIssueType] = useState<QualityComplaint['issueType']>('rotten_spoiled');
  const [affectedQty, setAffectedQty] = useState('500g');
  const [description, setDescription] = useState('');
  const [preferredAction, setPreferredAction] =
    useState<QualityComplaint['preferredAction']>('replacement_tomorrow');
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [orderNumber, setOrderNumber] = useState<string>('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<QualityComplaint | null>(null);
  const [formError, setFormError] = useState('');

  const descPiiResult = useMemo(() => sanitizePII(description), [description]);

  useEffect(() => {
    if (isOpen) {
      setSubmittedTicket(null);
      setFormError('');
      setCustomerName(preFill?.customerName || currentUser.name || '');
      setCustomerPhone(preFill?.customerPhone || currentUser.phone || '');
      setSocietyName(preFill?.societyName || currentSociety.name || '');
      setFlatWing(preFill?.flatWing || currentUser.flatWing || '');
      setSelectedProduce(preFill?.produceName || produceList[0]?.name || 'Country Tomatoes');
      setOrderNumber(preFill?.orderNumber || (orders[0]?.orderNumber ?? ''));
      setDescription('');
      setPhotoUrl('');
    }
  }, [isOpen, preFill, currentUser, currentSociety, produceList, orders]);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const swipeHandlers = useSwipeGesture({
    onSwipeRight: onClose,
    onSwipeDown: onClose,
  });

  if (!isOpen) return null;

  const handlePhotoUploadSim = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSamplePhoto = () => {
    setPhotoUrl('https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&auto=format&fit=crop&q=80');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalProduce = stripHtmlAndBound(selectedProduce || produceList[0]?.name || 'Fresh Produce', 120).text;
    const finalQty = stripHtmlAndBound(affectedQty || '500g', 40).text;
    const safeDescription =
      descPiiResult.sanitizedText || `Rotten / defective ${finalProduce} (${finalQty}) reported for replacement.`;

    setIsSubmitting(true);
    setFormError('');

    try {
      const ticket = await addComplaint({
        customerName: stripHtmlAndBound(customerName || currentUser.name || 'Resident', 100).text,
        customerPhone: stripHtmlAndBound(customerPhone || currentUser.phone || '+91 98000 00000', 25).text,
        societyName: stripHtmlAndBound(societyName || currentSociety.name, 120).text,
        flatWing: stripHtmlAndBound(flatWing || currentUser.flatWing || 'Society Resident', 80).text,
        produceName: finalProduce,
        issueType,
        affectedQty: finalQty,
        description: safeDescription,
        preferredAction,
        photoUrl: photoUrl || undefined,
        orderNumber: orderNumber || undefined,
      });

      setSubmittedTicket(ticket);
      void confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#15803D', '#059669', '#D97706', '#FEF3C7'],
      });
      addNotification(
        'Replacement Ticket Created',
        `Ticket #${ticket.ticketNumber} registered. ${
          preferredAction === 'replacement_tomorrow'
            ? 'Fresh replacement dispatch scheduled for tomorrow morning 06:30 AM.'
            : 'Credit applied to your flat billing ledger.'
        }`,
        'order'
      );
    } catch {
      setFormError('Unable to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-900/40 backdrop-blur-sm animate-in fade-in overscroll-contain touch-none"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="complaint-modal-title"
        {...swipeHandlers}
        className="ff-raised w-full max-w-lg rounded-2xl overflow-hidden flex flex-col my-auto max-h-[92vh] overscroll-contain"
      >
        <div className="w-12 h-1.5 bg-stone-200 dark:bg-stone-700 rounded-full mx-auto mt-2.5 sm:hidden shrink-0" />

        <div className="p-4 sm:p-5 border-b border-stone-200/80 dark:border-emerald-950/60 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              aria-label="Go back"
              className="w-9 h-9 rounded-full ff-btn-surface flex items-center justify-center shrink-0 cursor-pointer ff-focus"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="w-9 h-9 rounded-xl ff-btn-amber flex items-center justify-center font-bold text-sm shrink-0">
              <AlertCircle className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h3 id="complaint-modal-title" className="font-display font-bold text-base sm:text-lg text-stone-900 dark:text-stone-100 leading-tight">
                Report Quality Issue / Replacement
              </h3>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                Zero hassle · Direct replacement or instant credit
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close replacement modal"
            className="w-9 h-9 rounded-full ff-btn-surface flex items-center justify-center shrink-0 cursor-pointer ff-focus"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0 space-y-4 overscroll-contain touch-pan-y">
          {submittedTicket ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full ff-btn-green mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-widest font-bold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 px-3 py-1 rounded-full">
                  Ticket #{submittedTicket.ticketNumber} Registered
                </span>
                <h4 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100 pt-2">
                  Replacement Request Confirmed!
                </h4>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  Our local farmer cluster manager has received your report for{' '}
                  <strong className="text-stone-900 dark:text-stone-100">{submittedTicket.produceName}</strong> (
                  {submittedTicket.affectedQty}).
                </p>
              </div>

              <div className="p-4 ff-raised-sm rounded-2xl text-left text-xs space-y-2">
                <div className="flex justify-between items-center pb-2 border-b border-stone-200/80 dark:border-emerald-950/60">
                  <span className="text-stone-500 font-medium">Resolution:</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    {submittedTicket.preferredAction === 'replacement_tomorrow'
                      ? 'Fresh Harvest Replacement Batch'
                      : 'Flat Bill Deduction / Credit'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-stone-500 font-medium">Delivery Destination:</span>
                  <span className="font-semibold text-stone-900 dark:text-stone-100">
                    {submittedTicket.societyName}, {submittedTicket.flatWing}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-stone-500 font-medium">Estimated Handover:</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    Tomorrow Morning (06:30 AM - 08:30 AM)
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full min-h-[44px] py-2.5 rounded-full ff-btn-green font-semibold text-xs sm:text-sm cursor-pointer ff-focus"
                >
                  Done &amp; Back to Shopping
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="ff-banner p-3.5 rounded-2xl flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-[11px] text-stone-800 dark:text-stone-200 leading-relaxed">
                  <strong>Zero-Risk Farm Guarantee:</strong> If any fruit or leafy vegetable delivered to your flat was overripe, spoiled, or damaged, report it here. The farmer will replace it in the next morning delivery at zero cost.
                </p>
              </div>

              {formError && (
                <div role="alert" className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold rounded-xl">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="complaint-name" className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                    <span>Resident Name *</span>
                  </label>
                  <input
                    id="complaint-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Swaroop Pawar"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl ff-inset-input text-xs font-medium"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="complaint-phone" className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                    <span>Phone Number *</span>
                  </label>
                  <input
                    id="complaint-phone"
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g. +91 98221 00000"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl ff-inset-input text-xs font-medium"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="complaint-society" className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                    <span>Housing Society *</span>
                  </label>
                  <input
                    id="complaint-society"
                    type="text"
                    value={societyName}
                    onChange={(e) => setSocietyName(e.target.value)}
                    placeholder="e.g. Greenwoods Palms Residency"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl ff-inset-input text-xs font-medium"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="complaint-flat" className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1">
                    <Home className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                    <span>Flat No. / Wing *</span>
                  </label>
                  <input
                    id="complaint-flat"
                    type="text"
                    value={flatWing}
                    onChange={(e) => setFlatWing(e.target.value)}
                    placeholder="e.g. B-Wing, Flat 402"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl ff-inset-input text-xs font-medium"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label htmlFor="complaint-produce" className="font-semibold text-stone-800 dark:text-stone-200">
                    Defective / Spoiled Item *
                  </label>
                  <select
                    id="complaint-produce"
                    value={selectedProduce}
                    onChange={(e) => setSelectedProduce(e.target.value)}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl ff-inset-input text-xs font-medium"
                  >
                    {produceList.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name} ({p.farmName})
                      </option>
                    ))}
                    <option value="Other Produce Item">Other Produce Item</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="complaint-qty" className="font-semibold text-stone-800 dark:text-stone-200">
                    Quantity Affected
                  </label>
                  <input
                    id="complaint-qty"
                    type="text"
                    value={affectedQty}
                    onChange={(e) => setAffectedQty(e.target.value)}
                    placeholder="e.g. 500g, 1 kg"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl ff-inset-input text-xs font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="font-semibold text-stone-800 dark:text-stone-200 block">What is the issue?</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {ISSUE_OPTIONS.map((issue) => (
                    <button
                      key={issue.id}
                      type="button"
                      onClick={() => setIssueType(issue.id)}
                      className={`min-h-[38px] p-2 rounded-full text-center font-semibold text-[11px] transition cursor-pointer ff-focus ${
                        issueType === issue.id ? 'ff-btn-amber' : 'ff-btn-surface'
                      }`}
                    >
                      {issue.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="complaint-description" className="font-semibold text-stone-800 dark:text-stone-200">
                  Describe the condition &amp; what needs replacement *
                </label>
                <textarea
                  id="complaint-description"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Received 1 kg country tomatoes in morning delivery, 3 were overripe and cracked."
                  className="w-full px-3.5 py-2.5 rounded-xl ff-inset-input text-xs"
                  required
                />
                <PrivacyShieldBadge result={descPiiResult} contextLabel="Quality Report" />
              </div>

              <div className="space-y-1.5">
                <div className="font-semibold text-stone-800 dark:text-stone-200 flex items-center justify-between">
                  <span>Attach Photo of Defective Item (Optional)</span>
                  {!photoUrl && (
                    <button
                      type="button"
                      onClick={handleSamplePhoto}
                      className="text-[11px] text-amber-700 dark:text-amber-400 hover:underline font-semibold rounded cursor-pointer ff-focus"
                    >
                      + Use Sample Photo
                    </button>
                  )}
                </div>

                {photoUrl ? (
                  <div className="relative w-full h-28 rounded-2xl overflow-hidden border border-stone-200 dark:border-emerald-900">
                    <img src={photoUrl} alt="Damaged produce preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      aria-label="Remove attached photo"
                      onClick={() => setPhotoUrl('')}
                      className="absolute top-2 right-2 bg-stone-900/80 text-white rounded-full p-1.5 hover:bg-stone-900 cursor-pointer ff-focus"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center p-3.5 border-2 border-dashed border-stone-300 dark:border-emerald-900 rounded-2xl hover:border-emerald-600 transition cursor-pointer ff-inset">
                    <Camera className="w-5 h-5 text-stone-400 mb-1" aria-hidden="true" />
                    <span className="text-[11px] text-stone-500 font-medium">
                      Click to upload picture from device
                    </span>
                    <input type="file" accept="image/*" onChange={handlePhotoUploadSim} className="hidden" />
                  </label>
                )}
              </div>

              <div className="space-y-1.5 pt-1">
                <span className="font-semibold text-stone-800 dark:text-stone-200 block">
                  How would you like to resolve this?
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPreferredAction('replacement_tomorrow')}
                    className={`p-3 rounded-2xl text-left transition flex items-center gap-2.5 cursor-pointer ff-focus ${
                      preferredAction === 'replacement_tomorrow'
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 ring-2 ring-emerald-700'
                        : 'ff-raised-sm'
                    }`}
                  >
                    <RefreshCw
                      className={`w-4 h-4 shrink-0 ${
                        preferredAction === 'replacement_tomorrow' ? 'text-emerald-700' : 'text-stone-400'
                      }`}
                      aria-hidden="true"
                    />
                    <div>
                      <div className="font-semibold text-xs text-stone-900 dark:text-stone-100">Fresh Replacement</div>
                      <div className="text-[10px] text-stone-500">Delivered tomorrow at 06:30 AM</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPreferredAction('refund_credit')}
                    className={`p-3 rounded-2xl text-left transition flex items-center gap-2.5 cursor-pointer ff-focus ${
                      preferredAction === 'refund_credit'
                        ? 'bg-amber-50 dark:bg-amber-950/40 ring-2 ring-amber-600'
                        : 'ff-raised-sm'
                    }`}
                  >
                    <PackageCheck
                      className={`w-4 h-4 shrink-0 ${
                        preferredAction === 'refund_credit' ? 'text-amber-600' : 'text-stone-400'
                      }`}
                      aria-hidden="true"
                    />
                    <div>
                      <div className="font-semibold text-xs text-stone-900 dark:text-stone-100">Instant Bill Deduction</div>
                      <div className="text-[10px] text-stone-500">Deducted from flat COD or credit</div>
                    </div>
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-stone-200/80 dark:border-emerald-950/60 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[42px] px-4 py-2 rounded-full ff-btn-surface font-semibold flex items-center gap-1.5 cursor-pointer ff-focus"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Cancel</span>
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 sm:flex-none min-h-[42px] px-5 py-2 rounded-full ff-btn-amber font-semibold flex items-center justify-center gap-2 cursor-pointer ff-focus"
                >
                  {isSubmitting ? (
                    <span>Registering Ticket...</span>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Submit Replacement Request</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
