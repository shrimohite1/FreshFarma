import React, { useState, useMemo, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  X,
  ArrowLeft,
  MapPin,
  User,
  Phone,
  Home,
  QrCode,
  Truck,
  CheckCircle2,
  ArrowRight,
  ShoppingBag,
  FileText,
  Copy,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Order } from '../types';
import { useSwipeGesture } from '../lib/useSwipeGesture';
import { useBodyScrollLock } from '../lib/useBodyScrollLock';
import { sanitizePII, stripHtmlAndBound } from '../utils/piiSanitizer';
import { PrivacyShieldBadge } from './PrivacyShieldBadge';
import { generateSecureId } from '../utils/localFallback';
import { formatInr, formatInrFromPaise, toPaise } from '../utils/pricing';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderSuccess: (order: Order) => void;
  initialDeliveryNotes?: string;
  onClearDraftNotes?: () => void;
}

/**
 * Multi-step resident checkout modal featuring client-side PII masking on delivery
 * instructions, integer-paise totals, Online/COD modes, and accessible dialog semantics.
 */
export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onOrderSuccess,
  initialDeliveryNotes = '',
  onClearDraftNotes,
}) => {
  const {
    currentUser,
    currentSociety,
    societies,
    cart,
    cartSubtotal,
    cartTotal,
    createOrder,
    setIsCartDrawerOpen,
    storeSettings,
  } = useApp();

  const [step, setStep] = useState<'details' | 'payment' | 'success'>('details');
  const [copiedUpi, setCopiedUpi] = useState(false);

  const [customerName, setCustomerName] = useState(currentUser.name || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser.phone || '');
  const [societyName, setSocietyName] = useState(currentSociety.name || 'Greenwoods Palms Residency');
  const [customSociety, setCustomSociety] = useState('');
  const [isCustomSociety, setIsCustomSociety] = useState(false);
  const [flatWing, setFlatWing] = useState(currentUser.flatWing || '');
  const [deliveryNotes, setDeliveryNotes] = useState(initialDeliveryNotes);

  const [paymentMethod, setPaymentMethod] = useState<'online' | 'cod'>('online');
  const [isProcessing, setIsProcessing] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [formError, setFormError] = useState('');

  const notesPiiResult = useMemo(() => sanitizePII(deliveryNotes), [deliveryNotes]);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (isOpen && initialDeliveryNotes) {
      setDeliveryNotes(initialDeliveryNotes);
    }
  }, [isOpen, initialDeliveryNotes]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && step !== 'success') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, step, onClose]);

  const handleCopyUpi = () => {
    const upi = storeSettings?.upiId || 'freshfarma.kisan@okhdfcbank';
    void navigator.clipboard?.writeText(upi);
    setCopiedUpi(true);
    window.setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleStepBack = () => {
    setFormError('');
    if (step === 'payment') {
      setStep('details');
    } else if (step === 'details') {
      onClose();
      setIsCartDrawerOpen(true);
    }
  };

  const swipeHandlers = useSwipeGesture({
    onSwipeRight: handleStepBack,
  });

  if (!isOpen) return null;

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setFormError('Please enter your full name');
      return;
    }
    if (!customerPhone.trim()) {
      setFormError('Please enter your mobile phone number');
      return;
    }
    if (!flatWing.trim()) {
      setFormError('Please enter your Flat / Wing number (e.g. Flat 402, B-Wing)');
      return;
    }
    const finalSociety = isCustomSociety ? customSociety.trim() : societyName;
    if (!finalSociety) {
      setFormError('Please select or specify your housing society name');
      return;
    }

    setFormError('');
    setStep('payment');
  };

  const handlePlaceOrder = async () => {
    setIsProcessing(true);
    setFormError('');
    try {
      const finalSociety = stripHtmlAndBound(isCustomSociety ? customSociety : societyName, 120).text;
      const matchedSociety = societies.find((s) => s.name.toLowerCase() === finalSociety.toLowerCase());

      const orderPayload: Partial<Order> = {
        customerName: stripHtmlAndBound(customerName, 100).text,
        customerPhone: stripHtmlAndBound(customerPhone, 25).text,
        societyName: finalSociety,
        societyId: matchedSociety?.id || generateSecureId('soc'),
        flatWing: stripHtmlAndBound(flatWing, 80).text,
        deliveryNotes: notesPiiResult.sanitizedText,
        paymentMethod,
        paymentStatus: paymentMethod === 'online' ? 'paid' : 'pending',
        items: cart.map((c) => ({
          produceId: c.produce.id,
          produceName: c.produce.name,
          quantity: c.quantity,
          unit: c.produce.unit,
          price: c.produce.pricePerUnit,
          produce: c.produce,
        })),
        subtotal: cartSubtotal,
        deliveryFee: 0,
        total: cartTotal,
      };

      const newOrder = await createOrder(orderPayload);
      setCreatedOrder(newOrder);
      setDeliveryNotes('');
      onClearDraftNotes?.();
      setStep('success');

      try {
        void confetti({
          particleCount: 75,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#15803D', '#059669', '#D97706', '#FEF3C7'],
        });
      } catch {
        // Confetti optional
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to place order right now.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFinish = () => {
    if (createdOrder) {
      onOrderSuccess(createdOrder);
    }
    setStep('details');
    setCreatedOrder(null);
    onClose();
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && step !== 'success') onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-900/40 backdrop-blur-sm animate-in fade-in overscroll-contain touch-none"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-modal-title"
        {...swipeHandlers}
        className="ff-raised w-full max-w-lg rounded-2xl overflow-hidden flex flex-col max-h-[92vh] transition-all overscroll-contain"
      >
        <div className="p-4 sm:p-5 border-b border-stone-200/80 dark:border-emerald-950/60 flex items-center justify-between shrink-0 touch-none select-none">
          <div className="flex items-center gap-2.5">
            {step !== 'success' && (
              <button
                type="button"
                onClick={handleStepBack}
                aria-label={step === 'payment' ? 'Back to Address Details' : 'Back to Cart'}
                className="w-9 h-9 rounded-full ff-btn-surface flex items-center justify-center shrink-0 cursor-pointer ff-focus"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="w-9 h-9 rounded-xl ff-btn-green flex items-center justify-center font-bold text-sm shrink-0">
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h3 id="checkout-modal-title" className="font-display font-bold text-base sm:text-lg text-stone-900 dark:text-stone-100 leading-tight">
                {step === 'details' && 'Resident Checkout'}
                {step === 'payment' && 'Select Payment Option'}
                {step === 'success' && 'Order Placed to Farmer'}
              </h3>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate max-w-[200px] sm:max-w-none">
                {step === 'details' && 'Enter society & flat — no login needed'}
                {step === 'payment' && 'Online Payment or Cash on Delivery'}
                {step === 'success' && 'Dispatched directly into Farmer Console'}
              </p>
            </div>
          </div>

          {step !== 'success' && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close checkout dialog"
              className="w-9 h-9 rounded-full ff-btn-surface flex items-center justify-center shrink-0 cursor-pointer ff-focus"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="p-4 sm:p-6 flex-1 min-h-0 overflow-y-auto space-y-4 overscroll-contain touch-pan-y">
          {step === 'details' && (
            <form onSubmit={handleDetailsSubmit} className="space-y-4 text-xs">
              {formError && (
                <div role="alert" className="p-3 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-semibold rounded-xl">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="checkout-name" className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                    <span>Your Full Name *</span>
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Swaroop Pawar"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl ff-inset-input text-xs font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="checkout-phone" className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                    <span>Mobile Phone Number *</span>
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g. 98221 00987"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl ff-inset-input text-xs font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor={isCustomSociety ? 'checkout-custom-society' : 'checkout-society-select'}
                    className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1"
                  >
                    <MapPin className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                    <span>Housing Society Name *</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsCustomSociety(!isCustomSociety)}
                    className="text-[11px] text-amber-700 dark:text-amber-400 hover:underline font-semibold rounded cursor-pointer ff-focus"
                  >
                    {isCustomSociety ? 'Pick from existing societies' : '+ Type different society'}
                  </button>
                </div>

                {!isCustomSociety ? (
                  <select
                    id="checkout-society-select"
                    value={societyName}
                    onChange={(e) => setSocietyName(e.target.value)}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl ff-inset-input text-xs font-medium"
                  >
                    {societies.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} ({s.locality})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id="checkout-custom-society"
                    type="text"
                    required
                    value={customSociety}
                    onChange={(e) => setCustomSociety(e.target.value)}
                    placeholder="e.g. Pride Panorama, Senapati Bapat Road"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl ff-inset-input text-xs font-medium"
                  />
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="checkout-flat" className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1">
                  <Home className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  <span>Flat No / Wing / Tower *</span>
                </label>
                <input
                  id="checkout-flat"
                  type="text"
                  required
                  value={flatWing}
                  onChange={(e) => setFlatWing(e.target.value)}
                  placeholder="e.g. Flat 604, Tower B / Wing A"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl ff-inset-input text-xs font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="checkout-notes" className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  <span>Delivery Instructions (Optional)</span>
                </label>
                <input
                  id="checkout-notes"
                  type="text"
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  placeholder="e.g. Ring flat intercom 604 or leave with gate security"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl ff-inset-input text-xs"
                />
                <PrivacyShieldBadge result={notesPiiResult} contextLabel="Delivery Instructions" />
              </div>

              <div className="p-3.5 ff-raised-sm rounded-2xl space-y-1.5">
                <div className="flex justify-between items-center text-xs font-semibold text-stone-800 dark:text-stone-200 tabular-nums">
                  <span>Cart Summary ({cart.length} produce types):</span>
                  <span className="font-display font-bold text-base text-emerald-700 dark:text-emerald-400">
                    {formatInr(cartTotal)}
                  </span>
                </div>
                <div className="text-[11px] text-stone-500 truncate">
                  {cart.map((c) => `${c.produce.name} (${c.quantity} ${c.produce.unit})`).join(', ')}
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setIsCartDrawerOpen(true);
                  }}
                  className="min-h-[44px] px-5 py-2 ff-btn-surface font-semibold text-xs rounded-full flex items-center gap-1.5 shrink-0 cursor-pointer ff-focus"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Cart</span>
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] py-2 ff-btn-green font-semibold text-xs sm:text-sm rounded-full flex items-center justify-center gap-2 cursor-pointer ff-focus"
                >
                  <span>Continue to Payment</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          )}

          {step === 'payment' && (
            <div className="space-y-4 text-xs">
              {formError && (
                <div role="alert" className="p-3 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 text-amber-800 dark:text-amber-300 text-xs font-semibold rounded-xl">
                  {formError}
                </div>
              )}

              <div className="p-4 ff-raised-sm rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-stone-500 block uppercase font-bold">
                    Delivering To
                  </span>
                  <span className="font-semibold text-stone-900 dark:text-stone-100">
                    {customerName} · {flatWing}
                  </span>
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold block">
                    {isCustomSociety ? customSociety : societyName}
                  </span>
                </div>
                <div className="text-right tabular-nums">
                  <span className="text-[10px] text-stone-500 block uppercase font-bold">
                    Total Bill
                  </span>
                  <span className="font-display font-bold text-lg text-emerald-700 dark:text-emerald-400">
                    {formatInr(cartTotal)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('online')}
                  className={`p-4 rounded-2xl text-left transition flex flex-col justify-between gap-3 cursor-pointer ff-focus ${
                    paymentMethod === 'online'
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 ring-2 ring-emerald-700'
                      : 'ff-raised-sm'
                  }`}
                >
                  <div className="flex items-start justify-between w-full">
                    <div className="w-10 h-10 rounded-xl ff-btn-green flex items-center justify-center font-bold">
                      <QrCode className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200">
                      Instant Paid
                    </span>
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-stone-900 dark:text-stone-100">
                      1. Online Payment
                    </h4>
                    <p className="text-[11px] text-stone-500 mt-0.5">UPI, GPay, PhonePe, Paytm or Card</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-4 rounded-2xl text-left transition flex flex-col justify-between gap-3 cursor-pointer ff-focus ${
                    paymentMethod === 'cod'
                      ? 'bg-amber-50 dark:bg-amber-950/40 ring-2 ring-amber-600'
                      : 'ff-raised-sm'
                  }`}
                >
                  <div className="flex items-start justify-between w-full">
                    <div className="w-10 h-10 rounded-xl ff-btn-amber flex items-center justify-center font-bold">
                      <Truck className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300">
                      Pay on Delivery
                    </span>
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-stone-900 dark:text-stone-100">
                      2. Cash on Delivery
                    </h4>
                    <p className="text-[11px] text-stone-500 mt-0.5">Pay cash directly when produce is delivered</p>
                  </div>
                </button>
              </div>

              {paymentMethod === 'online' && (
                <div className="ff-raised-sm p-4 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between text-xs border-b border-stone-200/80 dark:border-emerald-950/60 pb-2">
                    <span className="font-semibold text-stone-900 dark:text-stone-100">Scan &amp; Pay via UPI:</span>
                    <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-0.5 rounded-full">
                      0% Commission Direct to Farmer
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center">
                    <div className="w-36 h-36 bg-white p-2.5 rounded-2xl mx-auto shadow-xs border border-stone-200 flex items-center justify-center overflow-hidden">
                      {storeSettings?.paymentQrUrl ? (
                        <img
                          src={storeSettings.paymentQrUrl}
                          alt="Farmer Official Payment QR Code"
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center p-2 text-center">
                          <QrCode className="w-24 h-24 text-stone-900" aria-hidden="true" />
                          <span className="text-[9px] font-bold text-stone-500 uppercase tracking-wider mt-1">
                            UPI QR Code
                          </span>
                        </div>
                      )}
                    </div>
                    {storeSettings?.paymentQrUrl && (
                      <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold mt-1.5 flex items-center gap-1">
                        <Check className="w-3 h-3" aria-hidden="true" /> Farmer&apos;s Verified QR Code
                      </span>
                    )}
                  </div>

                  <div className="text-center space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 ff-inset px-3.5 py-2 rounded-full max-w-full">
                      <span className="text-xs font-mono text-emerald-800 dark:text-emerald-300 font-semibold truncate">
                        {storeSettings?.upiId || 'freshfarma.kisan@okhdfcbank'}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        aria-label="Copy farmer UPI ID"
                        className="p-1 rounded-full text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 transition shrink-0 cursor-pointer ff-focus"
                      >
                        {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    <div className="text-[11px] text-stone-800 dark:text-stone-200 font-medium">
                      Beneficiary:{' '}
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        {storeSettings?.upiBeneficiaryName || storeSettings?.farmerName || 'FreshFarma Farmer Collective'}
                      </span>
                    </div>

                    <p className="text-[11px] text-stone-500 max-w-xs mx-auto leading-normal">
                      {storeSettings?.paymentQrNotes || 'Scan using Google Pay, PhonePe, Paytm, BHIM, or any UPI app.'}
                    </p>
                  </div>
                </div>
              )}

              {paymentMethod === 'cod' && (
                <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 p-4 rounded-2xl space-y-1 text-xs">
                  <div className="font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                    <Truck className="w-4 h-4" aria-hidden="true" />
                    <span>Cash on Delivery Confirmed</span>
                  </div>
                  <p className="text-stone-700 dark:text-stone-300 text-[11px] leading-relaxed tabular-nums">
                    You can hand over exact cash ({formatInr(cartTotal)}) or scan the farmer&apos;s personal UPI QR code upon flat delivery.
                  </p>
                </div>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="min-h-[44px] px-5 py-2 ff-btn-surface font-semibold text-xs rounded-full cursor-pointer ff-focus"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => void handlePlaceOrder()}
                  className="flex-1 min-h-[44px] py-2 ff-btn-green font-semibold text-xs sm:text-sm rounded-full flex items-center justify-center gap-2 cursor-pointer ff-focus tabular-nums"
                >
                  {isProcessing ? (
                    <span>Placing Order &amp; Routing to Farmer...</span>
                  ) : (
                    <span>
                      {paymentMethod === 'online'
                        ? `Confirm & Pay ${formatInr(cartTotal)} Online`
                        : `Place Cash on Delivery Order (${formatInr(cartTotal)})`}
                    </span>
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 'success' && createdOrder && (
            <div className="py-2 space-y-4 text-center">
              <div className="w-16 h-16 rounded-full ff-btn-green mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>

              <div>
                <h3 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
                  Order Successfully Placed!
                </h3>
                <p className="text-xs text-stone-500 mt-1 tabular-nums">
                  Order <span className="font-mono font-bold text-amber-700 dark:text-amber-400">#{createdOrder.orderNumber}</span> sent directly to the Farmer section.
                </p>
              </div>

              <div className="ff-raised-sm p-4 rounded-2xl text-xs text-left space-y-2.5">
                <div className="flex justify-between border-b border-stone-200/80 dark:border-emerald-950/60 pb-2 font-semibold">
                  <span className="text-stone-500">Resident:</span>
                  <span className="text-stone-900 dark:text-stone-100 tabular-nums">
                    {createdOrder.customerName} ({createdOrder.customerPhone})
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-stone-500">Society &amp; Flat:</span>
                  <span className="font-semibold text-stone-900 dark:text-stone-100 text-right">
                    {createdOrder.societyName} · {createdOrder.flatWing}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-stone-500">Payment Mode:</span>
                  <span
                    className={`font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase ${
                      createdOrder.paymentMethod === 'online'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    }`}
                  >
                    {createdOrder.paymentMethod === 'online' ? 'Online Paid' : 'Cash on Delivery'}
                  </span>
                </div>

                <div className="border-t border-stone-200/80 dark:border-emerald-950/60 pt-2 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-stone-500 block">
                    Ordered Produce:
                  </span>
                  {(createdOrder.items || []).map((item, idx) => (
                    <div key={`${item.produceId || 'item'}-${idx}`} className="flex justify-between text-[11px] tabular-nums">
                      <span>
                        {item.produceName} ({item.quantity} {item.unit})
                      </span>
                      <span className="font-semibold text-stone-900 dark:text-stone-100">
                        {formatInrFromPaise(toPaise(item.price || 0) * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-stone-200/80 dark:border-emerald-950/60 pt-2 flex justify-between font-bold text-sm text-stone-900 dark:text-stone-100 tabular-nums">
                  <span>Total Amount:</span>
                  <span className="font-display text-lg text-emerald-700 dark:text-emerald-400">
                    {formatInr(createdOrder.total)}
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleFinish}
                  className="w-full min-h-[46px] py-3 ff-btn-green font-semibold text-xs sm:text-sm rounded-full flex items-center justify-center gap-2 cursor-pointer ff-focus"
                >
                  <span>Done · Return to Produce Catalog</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
