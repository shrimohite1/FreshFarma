import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  X, 
  ArrowLeft,
  MapPin, 
  User, 
  Phone, 
  Home, 
  CreditCard, 
  QrCode, 
  Truck, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
  FileText,
  Copy,
  Check
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Order } from '../types';
import { useSwipeGesture } from '../lib/useSwipeGesture';
import { useBodyScrollLock } from '../lib/useBodyScrollLock';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderSuccess: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onOrderSuccess,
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
    t,
  } = useApp();

  const [step, setStep] = useState<'details' | 'payment' | 'success'>('details');
  const [copiedUpi, setCopiedUpi] = useState(false);

  const handleCopyUpi = () => {
    const upi = storeSettings?.upiId || 'freshfarma.kisan@okhdfcbank';
    navigator.clipboard.writeText(upi);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleStepBack = () => {
    if (step === 'payment') {
      setStep('details');
    } else if (step === 'details') {
      onClose();
      setIsCartDrawerOpen(true);
    }
  };

  const swipeHandlers = useSwipeGesture({
    onSwipeRight: () => handleStepBack(),
  });

  // Robustly lock body scrolling across mobile and desktop
  useBodyScrollLock(isOpen);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && step !== 'success') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, step, onClose]);
  
  // Resident details (No login required - resident enters their info directly)
  const [customerName, setCustomerName] = useState(currentUser.name || '');
  const [customerPhone, setCustomerPhone] = useState(currentUser.phone || '');
  const [societyName, setSocietyName] = useState(currentSociety.name || 'Greenwoods Palms Residency');
  const [customSociety, setCustomSociety] = useState('');
  const [isCustomSociety, setIsCustomSociety] = useState(false);
  const [flatWing, setFlatWing] = useState(currentUser.flatWing || '');
  const [deliveryNotes, setDeliveryNotes] = useState('');

  // 2 payment options only: 'online' | 'cod'
  const [paymentMethod, setPaymentMethod] = useState<'online' | 'cod'>('online');
  const [onlineProvider, setOnlineProvider] = useState<'upi' | 'card'>('upi');

  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [formError, setFormError] = useState('');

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
    try {
      const finalSociety = isCustomSociety ? customSociety.trim() : societyName;
      const matchedSociety = societies.find(s => s.name.toLowerCase() === finalSociety.toLowerCase());

      const orderPayload: Partial<Order> = {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        societyName: finalSociety,
        societyId: matchedSociety?.id || `soc_${Date.now()}`,
        flatWing: flatWing.trim(),
        deliveryNotes: deliveryNotes.trim(),
        paymentMethod: paymentMethod,
        paymentStatus: paymentMethod === 'online' ? 'paid' : 'pending',
        items: cart.map(c => ({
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
      setStep('success');

      try {
        confetti({
          particleCount: 75,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#5A5A40', '#8C4E34', '#10B981', '#F59E0B'],
        });
      } catch {
        // Fallback
      }
    } catch (err) {
      console.error('Error creating order:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFinish = () => {
    if (createdOrder) {
      onOrderSuccess(createdOrder);
    }
    onClose();
  };

  return (
    <div 
      onClick={(e) => {
        if (e.target === e.currentTarget && step !== 'success') onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in overscroll-contain touch-none"
    >
      <div 
        {...swipeHandlers}
        className="bg-white dark:bg-[#242422] w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl border border-[#DCDCD2] dark:border-[#3D3D38] flex flex-col max-h-[92vh] transition-all overscroll-contain"
      >
        
        {/* Header */}
        <div className="p-3.5 sm:p-5 border-b border-[#DCDCD2] dark:border-[#3D3D38] flex items-center justify-between bg-[#FBFBFA] dark:bg-[#20201E] shrink-0 touch-none select-none">
          <div className="flex items-center gap-2 sm:gap-2.5">
            {step !== 'success' && (
              <button
                type="button"
                onClick={handleStepBack}
                className="w-8 h-8 rounded-full bg-[#EAEAE0] dark:bg-[#2D2D2A] text-[#2D2D2A] dark:text-zinc-200 flex items-center justify-center hover:bg-[#DCDCD2] transition shrink-0 active:scale-95"
                title={step === 'payment' ? 'Back to Address Details' : 'Back to Cart'}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="w-8 h-8 rounded-lg bg-[#5A5A40] text-white flex items-center justify-center font-bold text-sm shadow-2xs shrink-0">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-sm sm:text-lg text-[#2D2D2A] dark:text-white leading-tight">
                {step === 'details' && 'Resident Checkout'}
                {step === 'payment' && 'Select Payment Option'}
                {step === 'success' && 'Order Placed to Farmer'}
              </h3>
              <p className="text-[10px] sm:text-[11px] text-[#2D2D2A]/60 dark:text-zinc-400 truncate max-w-[200px] sm:max-w-none">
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
              className="w-8 h-8 rounded-full bg-[#EAEAE0] dark:bg-[#2D2D2A] text-[#2D2D2A] dark:text-zinc-300 flex items-center justify-center hover:bg-[#DCDCD2] transition shrink-0"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Form Body */}
        <div className="p-4 sm:p-6 flex-1 min-h-0 overflow-y-auto space-y-4 overscroll-contain touch-pan-y">
          
          {/* STEP 1: RESIDENT DETAILS */}
          {step === 'details' && (
            <form onSubmit={handleDetailsSubmit} className="space-y-4 text-xs">
              {formError && (
                <div className="p-2.5 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs rounded-xl border border-red-200 dark:border-red-800/50">
                  {formError}
                </div>
              )}

              {/* Full Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-[#5A5A40]" />
                    <span>Your Full Name *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Swaroop Pawar"
                    className="w-full p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] text-xs font-semibold text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-[#5A5A40]" />
                    <span>Mobile Phone Number *</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g. 98221 00987"
                    className="w-full p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] text-xs font-semibold text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                  />
                </div>
              </div>

              {/* Housing Society Selection / Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#8C4E34]" />
                    <span>Housing Society Name *</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsCustomSociety(!isCustomSociety)}
                    className="text-[11px] text-[#8C4E34] hover:underline font-semibold"
                  >
                    {isCustomSociety ? 'Pick from existing societies' : '+ Type different society'}
                  </button>
                </div>

                {!isCustomSociety ? (
                  <select
                    value={societyName}
                    onChange={(e) => setSocietyName(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] text-xs font-semibold text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                  >
                    {societies.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} ({s.locality})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    required
                    value={customSociety}
                    onChange={(e) => setCustomSociety(e.target.value)}
                    placeholder="e.g. Pride Panorama, Senapati Bapat Road"
                    className="w-full p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] text-xs font-semibold text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                  />
                )}
              </div>

              {/* Flat No / Wing */}
              <div className="space-y-1.5">
                <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 flex items-center gap-1">
                  <Home className="w-3.5 h-3.5 text-[#5A5A40]" />
                  <span>Flat No / Wing / Tower *</span>
                </label>
                <input
                  type="text"
                  required
                  value={flatWing}
                  onChange={(e) => setFlatWing(e.target.value)}
                  placeholder="e.g. Flat 604, Tower B / Wing A"
                  className="w-full p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] text-xs font-semibold text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                />
              </div>

              {/* Delivery Notes */}
              <div className="space-y-1.5">
                <label className="font-bold text-[#2D2D2A] dark:text-zinc-300 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-[#5A5A40]" />
                  <span>Delivery Instructions (Optional)</span>
                </label>
                <input
                  type="text"
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                  placeholder="e.g. Ring flat intercom 604 or leave with gate security"
                  className="w-full p-2.5 rounded-xl bg-[#F5F5F0] dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] text-xs text-[#2D2D2A] dark:text-white focus:outline-none focus:border-[#5A5A40]"
                />
              </div>

              {/* Order Cart Quick Preview */}
              <div className="p-3 bg-[#EAEAE0] dark:bg-[#2D2D2A] rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] space-y-1.5">
                <div className="flex justify-between items-center text-xs font-bold text-[#2D2D2A] dark:text-white">
                  <span>Cart Summary ({cart.length} produce types):</span>
                  <span className="font-serif text-sm">₹{cartTotal}</span>
                </div>
                <div className="text-[11px] text-[#2D2D2A]/70 dark:text-zinc-400 truncate">
                  {cart.map(c => `${c.produce.name} (${c.quantity} ${c.produce.unit})`).join(', ')}
                </div>
              </div>

              {/* Navigation Action Buttons */}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    setIsCartDrawerOpen(true);
                  }}
                  className="px-4 py-3 bg-[#EAEAE0] dark:bg-[#2D2D2A] text-[#2D2D2A] dark:text-zinc-300 font-bold text-xs rounded-xl hover:bg-[#DCDCD2] transition flex items-center gap-1.5 shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Cart</span>
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#5A5A40] hover:bg-[#484833] text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2"
                >
                  <span>Continue to Payment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: EXACT 2 PAYMENT OPTIONS (ONLINE vs COD) */}
          {step === 'payment' && (
            <div className="space-y-4 text-xs">
              <div className="p-3 bg-[#EAEAE0] dark:bg-[#2D2D2A] rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-[#2D2D2A]/60 dark:text-zinc-400 block uppercase font-bold">Delivering To</span>
                  <span className="font-bold text-[#2D2D2A] dark:text-white">{customerName} • {flatWing}</span>
                  <span className="text-[11px] text-[#8C4E34] block">{isCustomSociety ? customSociety : societyName}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-[#2D2D2A]/60 dark:text-zinc-400 block uppercase font-bold">Total Bill</span>
                  <span className="font-serif font-bold text-base text-[#5A5A40] dark:text-[#C5C5B5]">₹{cartTotal}</span>
                </div>
              </div>

              {/* 2 Primary Payment Mode Choices */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Option 1: Online Payment */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('online')}
                  className={`p-4 rounded-xl border text-left transition flex flex-col justify-between gap-3 ${
                    paymentMethod === 'online'
                      ? 'border-[#5A5A40] bg-[#EAEAE0]/80 dark:bg-[#33332E] ring-2 ring-[#5A5A40] text-[#2D2D2A] dark:text-white'
                      : 'border-[#DCDCD2] dark:border-[#3D3D38] hover:bg-[#F5F5F0] dark:hover:bg-[#2A2A26] text-[#2D2D2A]/70 dark:text-zinc-400'
                  }`}
                >
                  <div className="flex items-start justify-between w-full">
                    <div className="w-9 h-9 rounded-lg bg-[#5A5A40] text-white flex items-center justify-center font-bold">
                      <QrCode className="w-5 h-5" />
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                      Instant Paid
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#2D2D2A] dark:text-white">1. Online Payment</h4>
                    <p className="text-[11px] opacity-80 mt-0.5">UPI, GPay, PhonePe, Paytm or Card</p>
                  </div>
                </button>

                {/* Option 2: Cash on Delivery */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-4 rounded-xl border text-left transition flex flex-col justify-between gap-3 ${
                    paymentMethod === 'cod'
                      ? 'border-[#8C4E34] bg-[#8C4E34]/10 dark:bg-[#8C4E34]/20 ring-2 ring-[#8C4E34] text-[#2D2D2A] dark:text-white'
                      : 'border-[#DCDCD2] dark:border-[#3D3D38] hover:bg-[#F5F5F0] dark:hover:bg-[#2A2A26] text-[#2D2D2A]/70 dark:text-zinc-400'
                  }`}
                >
                  <div className="flex items-start justify-between w-full">
                    <div className="w-9 h-9 rounded-lg bg-[#8C4E34] text-white flex items-center justify-center font-bold">
                      <Truck className="w-5 h-5" />
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                      Pay on Delivery
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#2D2D2A] dark:text-white">2. Cash on Delivery</h4>
                    <p className="text-[11px] opacity-80 mt-0.5">Pay cash directly when produce is delivered</p>
                  </div>
                </button>
              </div>

              {/* Online Payment Details (UPI / QR) */}
              {paymentMethod === 'online' && (
                <div className="bg-[#EAEAE0] dark:bg-[#2D2D2A] p-4 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] space-y-3">
                  <div className="flex items-center justify-between text-xs border-b border-[#DCDCD2] dark:border-[#3D3D38] pb-2">
                    <span className="font-bold text-[#2D2D2A] dark:text-white">Scan & Pay via UPI:</span>
                    <span className="text-[10px] font-semibold text-[#8C4E34] bg-white dark:bg-[#1E1E1C] px-2 py-0.5 rounded-full border border-[#DCDCD2] dark:border-[#3D3D38]">
                      0% Commission Direct to Farmer
                    </span>
                  </div>

                  {/* QR Code Container */}
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-36 h-36 bg-white p-2 rounded-2xl mx-auto shadow-sm border border-[#DCDCD2] dark:border-zinc-700 flex items-center justify-center overflow-hidden">
                      {storeSettings?.paymentQrUrl ? (
                        <img 
                          src={storeSettings.paymentQrUrl} 
                          alt="Farmer Official Payment QR" 
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center p-2 text-center">
                          <QrCode className="w-24 h-24 text-[#2D2D2A]" />
                          <span className="text-[9px] font-bold text-[#707068] uppercase tracking-wider mt-1">
                            UPI QR Code
                          </span>
                        </div>
                      )}
                    </div>
                    {storeSettings?.paymentQrUrl && (
                      <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold mt-1.5 flex items-center gap-1">
                        <Check className="w-3 h-3" /> Farmer's Verified QR Code
                      </span>
                    )}
                  </div>

                  {/* UPI ID with One-Click Copy */}
                  <div className="text-center space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 bg-white dark:bg-[#1E1E1C] px-3 py-1.5 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] shadow-2xs max-w-full">
                      <span className="text-xs font-mono text-[#8C4E34] font-bold truncate">
                        {storeSettings?.upiId || 'freshfarma.kisan@okhdfcbank'}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="p-1 rounded-md text-[#707068] hover:text-[#2D2D2A] dark:hover:text-white hover:bg-[#EAEAE0] dark:hover:bg-[#33332E] transition shrink-0"
                        title="Copy UPI ID"
                      >
                        {copiedUpi ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    <div className="text-[11px] text-[#2D2D2A] dark:text-zinc-200 font-semibold">
                      Beneficiary: <span className="text-[#5A5A40] dark:text-[#C5C5B0] font-bold">{storeSettings?.upiBeneficiaryName || storeSettings?.farmerName || 'FreshFarma Farmer Collective'}</span>
                    </div>

                    <p className="text-[10px] text-[#2D2D2A]/60 dark:text-zinc-400 max-w-xs mx-auto leading-normal">
                      {storeSettings?.paymentQrNotes || 'Scan using Google Pay, PhonePe, Paytm, BHIM, or any UPI app.'}
                    </p>
                  </div>
                </div>
              )}

              {/* Cash on Delivery Details */}
              {paymentMethod === 'cod' && (
                <div className="bg-[#8C4E34]/10 dark:bg-[#8C4E34]/15 p-4 rounded-xl border border-[#8C4E34]/30 space-y-1 text-xs">
                  <div className="font-bold text-[#8C4E34] flex items-center gap-1.5">
                    <Truck className="w-4 h-4" />
                    <span>Cash on Delivery Confirmed</span>
                  </div>
                  <p className="text-[#2D2D2A]/80 dark:text-zinc-300 text-[11px] leading-relaxed">
                    You can hand over exact cash (₹{cartTotal}) or scan the farmer's personal UPI QR code upon flat delivery. The farmer will mark the bill settled in their console.
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="px-4 py-3 bg-[#EAEAE0] dark:bg-[#2D2D2A] text-[#2D2D2A] dark:text-zinc-300 font-bold text-xs rounded-xl hover:bg-[#DCDCD2] transition"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handlePlaceOrder}
                  className="flex-1 py-3 bg-[#5A5A40] hover:bg-[#484833] text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <span>Placing Order & Routing to Farmer...</span>
                  ) : (
                    <span>
                      {paymentMethod === 'online' ? `Confirm & Pay ₹${cartTotal} Online` : `Place Cash on Delivery Order (₹${cartTotal})`}
                    </span>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: SUCCESS CONFIRMATION */}
          {step === 'success' && createdOrder && (
            <div className="py-2 space-y-4 text-center">
              <div className="w-14 h-14 rounded-full bg-emerald-600 text-white mx-auto flex items-center justify-center shadow-xs">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="font-serif text-xl font-bold text-[#2D2D2A] dark:text-white">
                  Order Successfully Placed!
                </h3>
                <p className="text-xs text-[#2D2D2A]/70 dark:text-zinc-300 mt-1">
                  Order <span className="font-mono font-bold text-[#8C4E34]">#{createdOrder.orderNumber}</span> sent directly to the Farmer section.
                </p>
              </div>

              {/* Receipt Summary Card */}
              <div className="bg-[#EAEAE0] dark:bg-[#2D2D2A] p-4 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] text-xs text-left space-y-2.5">
                <div className="flex justify-between border-b border-[#DCDCD2] dark:border-[#3D3D38] pb-2 font-semibold">
                  <span>Resident:</span>
                  <span className="font-bold text-[#2D2D2A] dark:text-white">{createdOrder.customerName} ({createdOrder.customerPhone})</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-[#2D2D2A]/70 dark:text-zinc-400">Society & Flat:</span>
                  <span className="font-bold text-[#2D2D2A] dark:text-white text-right">{createdOrder.societyName} • {createdOrder.flatWing}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-[#2D2D2A]/70 dark:text-zinc-400">Payment Mode:</span>
                  <span className={`font-bold px-2 py-0.5 rounded text-[10px] uppercase ${
                    createdOrder.paymentMethod === 'online' 
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300' 
                      : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                  }`}>
                    {createdOrder.paymentMethod === 'online' ? 'Online Paid' : 'Cash on Delivery'}
                  </span>
                </div>

                <div className="border-t border-[#DCDCD2] dark:border-[#3D3D38] pt-2 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-[#2D2D2A]/60 dark:text-zinc-400 block">Ordered Produce:</span>
                  {(createdOrder.items || []).map((item, idx) => (
                    <div key={`${item.produceId || 'item'}-${idx}`} className="flex justify-between text-[11px]">
                      <span>{item.produceName} ({item.quantity} {item.unit})</span>
                      <span className="font-semibold text-[#2D2D2A] dark:text-white">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#DCDCD2] dark:border-[#3D3D38] pt-2 flex justify-between font-bold text-sm text-[#2D2D2A] dark:text-white">
                  <span>Total Amount:</span>
                  <span className="font-serif">₹{createdOrder.total}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleFinish}
                  className="w-full py-3.5 bg-[#5A5A40] hover:bg-[#484833] text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2"
                >
                  <span>Done • Return to Produce Catalog</span>
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
