import React, { useState, useEffect } from 'react';
import { 
  X, 
  ArrowLeft, 
  AlertCircle, 
  CheckCircle2, 
  Upload, 
  Camera, 
  RefreshCw, 
  Sparkles, 
  MapPin, 
  Home, 
  User, 
  Phone, 
  FileText,
  ShieldCheck,
  PackageCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../context/AppContext';
import { QualityComplaint } from '../types';
import { useSwipeGesture } from '../lib/useSwipeGesture';
import { useBodyScrollLock } from '../lib/useBodyScrollLock';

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

export const ComplaintModal: React.FC<ComplaintModalProps> = ({
  isOpen,
  onClose,
  preFill,
}) => {
  const { 
    currentUser, 
    currentSociety, 
    produceList, 
    orders, 
    addComplaint,
    addNotification 
  } = useApp();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [societyName, setSocietyName] = useState('');
  const [flatWing, setFlatWing] = useState('');
  const [selectedProduce, setSelectedProduce] = useState('');
  const [issueType, setIssueType] = useState<QualityComplaint['issueType']>('rotten_spoiled');
  const [affectedQty, setAffectedQty] = useState('500g');
  const [description, setDescription] = useState('');
  const [preferredAction, setPreferredAction] = useState<QualityComplaint['preferredAction']>('replacement_tomorrow');
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [orderNumber, setOrderNumber] = useState<string>('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<QualityComplaint | null>(null);
  const [formError, setFormError] = useState('');

  // Pre-fill on open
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

  // Lock body scrolling when modal is open
  useBodyScrollLock(isOpen);

  // ESC key to dismiss modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Swipe gesture to go back
  const swipeHandlers = useSwipeGesture({
    onSwipeRight: () => {
      onClose();
    },
    onSwipeDown: onClose,
  });

  if (!isOpen) return null;

  const handlePhotoUploadSim = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSamplePhoto = () => {
    // Sample damaged tomato preview for quick evaluation
    setPhotoUrl('https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&auto=format&fit=crop&q=80');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalCustomerName = customerName.trim() || currentUser.name || 'Resident';
    const finalPhone = customerPhone.trim() || currentUser.phone || '+91 98000 00000';
    const finalFlat = flatWing.trim() || currentUser.flatWing || 'Society Resident';
    const finalProduce = selectedProduce.trim() || produceList[0]?.name || 'Fresh Produce';
    const finalDescription = description.trim() || `Rotten / defective ${finalProduce} (${affectedQty}) reported for replacement.`;

    setIsSubmitting(true);
    setFormError('');

    try {
      const ticket = await addComplaint({
        customerName: finalCustomerName,
        customerPhone: finalPhone,
        societyName: societyName.trim() || currentSociety.name,
        flatWing: finalFlat,
        produceName: finalProduce,
        issueType,
        affectedQty,
        description: finalDescription,
        preferredAction,
        photoUrl: photoUrl || undefined,
        orderNumber: orderNumber || undefined,
      });

      setSubmittedTicket(ticket);
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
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
    } catch (err) {
      console.error(err);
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
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in overscroll-contain touch-none"
    >
      <div 
        {...swipeHandlers}
        className="bg-white dark:bg-[#242422] w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl border border-[#DCDCD2] dark:border-[#3D3D38] flex flex-col my-auto max-h-[92vh] overscroll-contain"
      >
        {/* Mobile drag handle */}
        <div className="w-12 h-1.5 bg-[#DCDCD2] dark:bg-[#3D3D38] rounded-full mx-auto mt-2 sm:hidden shrink-0" />

        {/* Top Header with Back Button and Close */}
        <div className="p-4 sm:p-5 border-b border-[#DCDCD2] dark:border-[#3D3D38] flex items-center justify-between bg-[#FBFBFA] dark:bg-[#20201E] shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 -ml-1.5 rounded-lg text-[#2D2D2A] dark:text-zinc-300 hover:bg-[#EAEAE0] dark:hover:bg-[#2D2D2A] transition flex items-center gap-1 text-xs font-bold"
              title="Go back"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back</span>
            </button>
            <div className="h-4 w-px bg-[#DCDCD2] dark:bg-[#3D3D38] mx-1" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#8C4E34] text-white flex items-center justify-center font-bold text-sm shadow-2xs shrink-0">
                <AlertCircle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base sm:text-lg text-[#2D2D2A] dark:text-white leading-tight">
                  Report Rotten Item / Replacement
                </h3>
                <p className="text-[11px] text-[#2D2D2A]/60 dark:text-zinc-400">
                  Zero hassle • Direct replacement or instant credit
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#EAEAE0] dark:bg-[#2D2D2A] text-[#2D2D2A] dark:text-zinc-300 flex items-center justify-center hover:bg-[#DCDCD2] transition shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0 space-y-4 overscroll-contain touch-pan-y">
          
          {submittedTicket ? (
            /* SUCCESS CONFIRMATION */
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center shadow-inner">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase tracking-widest font-extrabold text-[#8C4E34] bg-[#8C4E34]/10 px-3 py-1 rounded-full">
                  Ticket #{submittedTicket.ticketNumber} Registered
                </span>
                <h4 className="font-serif text-xl font-bold text-[#2D2D2A] dark:text-white pt-2">
                  Replacement Request Confirmed!
                </h4>
                <p className="text-xs text-[#2D2D2A]/70 dark:text-zinc-400 max-w-sm mx-auto">
                  Our local farmer cluster manager has received your report for <strong className="text-[#2D2D2A] dark:text-white">{submittedTicket.produceName}</strong> ({submittedTicket.affectedQty}).
                </p>
              </div>

              {/* Status card */}
              <div className="p-4 bg-[#F5F5F0] dark:bg-[#20201E] rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] text-left text-xs space-y-2">
                <div className="flex justify-between items-center pb-2 border-b border-[#DCDCD2] dark:border-[#3D3D38]">
                  <span className="text-zinc-500 font-medium">Resolution:</span>
                  <span className="font-bold text-[#5A5A40] dark:text-[#C5C5B5]">
                    {submittedTicket.preferredAction === 'replacement_tomorrow' 
                      ? '🌿 Fresh Harvest Replacement Batch' 
                      : '💰 Flat Bill Deduction / Credit'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 font-medium">Delivery Destination:</span>
                  <span className="font-bold text-[#2D2D2A] dark:text-white">
                    {submittedTicket.societyName}, {submittedTicket.flatWing}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-zinc-500 font-medium">Estimated Handover:</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                    Tomorrow Morning (06:30 AM - 08:30 AM)
                  </span>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#484833] text-white font-bold text-xs transition"
                >
                  Done & Back to Shopping
                </button>
              </div>
            </div>
          ) : (
            /* COMPLAINT SUBMISSION FORM */
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              
              {/* Guarantee banner */}
              <div className="p-3 bg-[#EAEAE0] dark:bg-[#2A2A26] rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#5A5A40] dark:text-[#C5C5B5] shrink-0 mt-0.5" />
                <p className="text-[11px] text-[#2D2D2A]/80 dark:text-zinc-300 leading-relaxed">
                  <strong>Zero-Risk Farm Guarantee:</strong> If any fruit or leafy vegetable delivered to your flat was overripe, spoiled, or damaged, report it here. The farmer will replace it in the next morning delivery at 0 cost.
                </p>
              </div>

              {formError && (
                <div className="p-2.5 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs rounded-xl border border-red-200 dark:border-red-800/50">
                  {formError}
                </div>
              )}

              {/* Resident Address & Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-[#5A5A40]" />
                    <span>Resident Name *</span>
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Swaroop Pawar"
                    className="w-full p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] text-xs text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-[#5A5A40]" />
                    <span>Phone Number *</span>
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g. +91 98221 00000"
                    className="w-full p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] text-xs text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                    required
                  />
                </div>
              </div>

              {/* Society & Flat No */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#5A5A40]" />
                    <span>Housing Society *</span>
                  </label>
                  <input
                    type="text"
                    value={societyName}
                    onChange={(e) => setSocietyName(e.target.value)}
                    placeholder="e.g. Greenwoods Palms Residency"
                    className="w-full p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] text-xs text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 flex items-center gap-1">
                    <Home className="w-3.5 h-3.5 text-[#5A5A40]" />
                    <span>Flat No. / Wing *</span>
                  </label>
                  <input
                    type="text"
                    value={flatWing}
                    onChange={(e) => setFlatWing(e.target.value)}
                    placeholder="e.g. B-Wing, Flat 402"
                    className="w-full p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] text-xs text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                    required
                  />
                </div>
              </div>

              {/* Produce item & Affected Qty */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300">
                    Defective / Rotten Item *
                  </label>
                  <select
                    value={selectedProduce}
                    onChange={(e) => setSelectedProduce(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] text-xs text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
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
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300">
                    Quantity Affected
                  </label>
                  <input
                    type="text"
                    value={affectedQty}
                    onChange={(e) => setAffectedQty(e.target.value)}
                    placeholder="e.g. 500g, 1 kg"
                    className="w-full p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] text-xs text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                  />
                </div>
              </div>

              {/* Issue Category */}
              <div className="space-y-1.5">
                <label className="font-bold text-[#2D2D2A] dark:text-zinc-300">
                  What is the issue?
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'rotten_spoiled', label: 'Rotten / Spoiled' },
                    { id: 'damaged_transit', label: 'Crushed / Transit' },
                    { id: 'pest_defect', label: 'Pest / Defect' },
                    { id: 'weight_shortage', label: 'Weight Shortage' },
                  ].map((issue) => (
                    <button
                      key={issue.id}
                      type="button"
                      onClick={() => setIssueType(issue.id as any)}
                      className={`p-2 rounded-xl text-center border font-semibold text-[11px] transition ${
                        issueType === issue.id
                          ? 'bg-[#8C4E34] text-white border-[#8C4E34] shadow-2xs font-bold'
                          : 'bg-[#F5F5F0] dark:bg-[#1E1E1C] border-[#DCDCD2] dark:border-[#3D3D38] text-[#2D2D2A] dark:text-zinc-300 hover:border-[#8C4E34]'
                      }`}
                    >
                      {issue.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description / Comment */}
              <div className="space-y-1">
                <label className="font-bold text-[#2D2D2A] dark:text-zinc-300">
                  Describe the condition & what needs replacement *
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Received 1 kg country tomatoes in morning delivery, 3 were overripe and cracked. Requesting replacement batch tomorrow."
                  className="w-full p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] text-xs text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                  required
                />
              </div>

              {/* Photo Upload / Sample Preview */}
              <div className="space-y-1.5">
                <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 flex items-center justify-between">
                  <span>Attach Photo of Defective Item (Optional)</span>
                  {!photoUrl && (
                    <button
                      type="button"
                      onClick={handleSamplePhoto}
                      className="text-[10px] text-[#8C4E34] hover:underline font-semibold"
                    >
                      + Use Sample Damaged Photo
                    </button>
                  )}
                </label>

                {photoUrl ? (
                  <div className="relative w-full h-28 rounded-xl overflow-hidden border border-[#DCDCD2] dark:border-[#3D3D38]">
                    <img
                      src={photoUrl}
                      alt="Damaged produce preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setPhotoUrl('')}
                      className="absolute top-2 right-2 bg-black/70 text-white rounded-full p-1 text-[10px] hover:bg-black"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center p-3 border-2 border-dashed border-[#DCDCD2] dark:border-[#3D3D38] rounded-xl hover:border-[#5A5A40] transition cursor-pointer bg-[#FBFBFA] dark:bg-[#1E1E1C]">
                    <Camera className="w-5 h-5 text-zinc-400 mb-1" />
                    <span className="text-[11px] text-zinc-500 font-medium">
                      Click to take or upload picture from camera
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUploadSim}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Preferred Resolution */}
              <div className="space-y-1.5 pt-1">
                <label className="font-bold text-[#2D2D2A] dark:text-zinc-300">
                  How would you like to resolve this?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPreferredAction('replacement_tomorrow')}
                    className={`p-2.5 rounded-xl text-left border transition flex items-center gap-2 ${
                      preferredAction === 'replacement_tomorrow'
                        ? 'border-[#5A5A40] bg-[#5A5A40]/10 dark:bg-[#5A5A40]/20'
                        : 'border-[#DCDCD2] dark:border-[#3D3D38] bg-[#FBFBFA] dark:bg-[#1E1E1C]'
                    }`}
                  >
                    <RefreshCw className={`w-4 h-4 shrink-0 ${preferredAction === 'replacement_tomorrow' ? 'text-[#5A5A40] dark:text-[#C5C5B5]' : 'text-zinc-400'}`} />
                    <div>
                      <div className="font-bold text-xs text-[#2D2D2A] dark:text-white">
                        Fresh Replacement
                      </div>
                      <div className="text-[10px] text-zinc-500">
                        Delivered tomorrow morning at 06:30 AM
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPreferredAction('refund_credit')}
                    className={`p-2.5 rounded-xl text-left border transition flex items-center gap-2 ${
                      preferredAction === 'refund_credit'
                        ? 'border-[#8C4E34] bg-[#8C4E34]/10 dark:bg-[#8C4E34]/20'
                        : 'border-[#DCDCD2] dark:border-[#3D3D38] bg-[#FBFBFA] dark:bg-[#1E1E1C]'
                    }`}
                  >
                    <PackageCheck className={`w-4 h-4 shrink-0 ${preferredAction === 'refund_credit' ? 'text-[#8C4E34]' : 'text-zinc-400'}`} />
                    <div>
                      <div className="font-bold text-xs text-[#2D2D2A] dark:text-white">
                        Instant Bill Deduction
                      </div>
                      <div className="text-[10px] text-zinc-500">
                        Deducted from flat COD or wallet credit
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-[#DCDCD2] dark:border-[#3D3D38] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-[#EAEAE0] dark:bg-[#2D2D2A] hover:bg-[#DCDCD2] text-[#2D2D2A] dark:text-zinc-300 font-bold transition flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Cancel / Back</span>
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-[#8C4E34] hover:bg-[#723F2A] text-white font-bold transition flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>Registering Ticket...</span>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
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
