import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Fingerprint,
  Lock,
  Tractor,
  AlertCircle,
  CheckCircle2,
  Delete,
  KeyRound,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { promptBiometricAuth } from '../lib/security';
import { useBodyScrollLock } from '../lib/useBodyScrollLock';

interface FarmerAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

/**
 * Server-verified Farmer Admin authentication modal supporting first-time PIN claim
 * and rate-limited HMAC Bearer token login with zero hardcoded DOM secrets.
 */
export const FarmerAuthModal: React.FC<FarmerAuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const {
    t,
    farmerAuthNeedsClaim,
    refreshFarmerAuthStatus,
    claimFarmerPasscode,
    unlockFarmerWithPasscode,
    unlockFarmerWithBiometrics,
  } = useApp();

  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isBioLoading, setIsBioLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setErrorMsg(null);
      setSuccessMsg(null);
      void refreshFarmerAuthStatus();
    }
  }, [isOpen, refreshFarmerAuthStatus]);

  useEffect(() => {
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [isOpen, isSubmitting, onClose]);

  const submitPin = useCallback(
    async (candidate: string) => {
      const trimmed = candidate.trim();
      if (trimmed.length < 4 || isSubmitting) {
        setErrorMsg('Enter at least 4 digits.');
        return;
      }
      setIsSubmitting(true);
      setErrorMsg(null);
      const res = farmerAuthNeedsClaim
        ? await claimFarmerPasscode(trimmed)
        : await unlockFarmerWithPasscode(trimmed);
      setIsSubmitting(false);

      if (res.ok) {
        setSuccessMsg(t('farmer_unlocked'));
        window.setTimeout(() => {
          onSuccess();
          onClose();
        }, 400);
      } else {
        setErrorMsg(res.error || t('invalid_passcode'));
        setPin('');
      }
    },
    [claimFarmerPasscode, farmerAuthNeedsClaim, isSubmitting, onClose, onSuccess, t, unlockFarmerWithPasscode]
  );

  if (!isOpen) return null;

  const handleNumClick = (num: string) => {
    if (pin.length < 8) {
      const nextPin = pin + num;
      setPin(nextPin);
      setErrorMsg(null);
      if (!farmerAuthNeedsClaim && nextPin.length === 4) {
        void submitPin(nextPin);
      }
    }
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
    setErrorMsg(null);
  };

  const handleBiometricUnlock = async () => {
    setIsBioLoading(true);
    setErrorMsg(null);
    try {
      const bioAuth = await promptBiometricAuth('login');
      if (bioAuth.success) {
        const granted = await unlockFarmerWithBiometrics();
        if (granted) {
          setSuccessMsg(t('biometric_success'));
          window.setTimeout(() => {
            onSuccess();
            onClose();
          }, 450);
          return;
        }
        setErrorMsg('Enter your Farmer Passcode to mint a verified server admin token.');
      } else {
        setErrorMsg(t('biometric_error'));
      }
    } catch {
      setErrorMsg(t('biometric_error'));
    } finally {
      setIsBioLoading(false);
    }
  };

  const dotSlots = Math.max(4, Math.min(8, Math.max(4, pin.length)));

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-in fade-in"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="farmer-auth-title"
        className="ff-raised w-full max-w-sm rounded-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        <div className="p-4 border-b border-stone-200/80 dark:border-emerald-950/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 flex items-center justify-center font-bold shadow-xs">
              <Tractor className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h3 id="farmer-auth-title" className="font-display font-bold text-base text-stone-900 dark:text-stone-100">
                {farmerAuthNeedsClaim ? 'Configure Farmer Passcode' : t('farmer_auth_title')}
              </h3>
              <p className="text-[11px] font-medium text-stone-500 dark:text-stone-400">{t('farmer_locked')}</p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close farmer security modal"
            onClick={onClose}
            className="ff-btn-surface ff-focus min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-center overflow-y-auto overscroll-contain">
          <div className="space-y-1">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 mx-auto flex items-center justify-center mb-2 shadow-xs">
              {farmerAuthNeedsClaim ? <KeyRound className="w-6 h-6" aria-hidden="true" /> : <Lock className="w-6 h-6" aria-hidden="true" />}
            </div>
            <h4 className="font-display font-bold text-lg text-stone-900 dark:text-stone-100">
              {farmerAuthNeedsClaim ? 'Set Initial Admin PIN (4–8 digits)' : t('passcode_label')}
            </h4>
            <p className="text-xs text-stone-500 dark:text-stone-400 max-w-xs mx-auto">
              {farmerAuthNeedsClaim
                ? 'No admin PIN is stored on disk yet. Choose a 4–8 digit PIN to secure the Farmer Console.'
                : 'Enter your server-verified Farmer Security Passcode.'}
            </p>
          </div>

          <div
            className="ff-inset inline-flex justify-center items-center gap-3 px-5 py-2.5 rounded-full mx-auto"
            aria-label={`Entered ${pin.length} digits`}
          >
            {Array.from({ length: dotSlots }).map((_, index) => (
              <div
                key={index}
                className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-200 ${
                  pin.length > index
                    ? 'bg-emerald-700 border-emerald-800 scale-110 shadow-xs'
                    : 'border-stone-400/60 bg-transparent'
                }`}
              />
            ))}
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 p-2.5 rounded-xl border border-amber-200 dark:border-amber-800 flex items-center justify-center gap-1.5 font-semibold"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              aria-live="polite"
              className="text-xs text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/60 p-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 flex items-center justify-center gap-1.5 font-semibold"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2.5 max-w-[248px] mx-auto pt-1 tabular-nums">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                disabled={isSubmitting}
                onClick={() => handleNumClick(digit)}
                className="ff-btn-surface ff-focus min-h-[46px] rounded-2xl text-base font-bold flex items-center justify-center cursor-pointer"
              >
                {digit}
              </button>
            ))}

            <button
              type="button"
              onClick={handleBiometricUnlock}
              disabled={isBioLoading || isSubmitting}
              aria-label="Biometric Touch or Face ID"
              title="Biometric Touch / Face ID"
              className="ff-focus min-h-[46px] rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200/80 dark:border-emerald-800/60 transition active:translate-y-0.5 flex items-center justify-center cursor-pointer"
            >
              <Fingerprint className="w-5 h-5" />
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleNumClick('0')}
              className="ff-btn-surface ff-focus min-h-[46px] rounded-2xl text-base font-bold flex items-center justify-center cursor-pointer"
            >
              0
            </button>

            <button
              type="button"
              onClick={handleDelete}
              disabled={isSubmitting}
              aria-label="Delete last digit"
              title="Backspace"
              className="ff-btn-surface ff-focus min-h-[46px] rounded-2xl flex items-center justify-center cursor-pointer"
            >
              <Delete className="w-4 h-4 text-amber-700 dark:text-amber-400" />
            </button>
          </div>

          <div className="pt-2 space-y-2.5">
            <button
              type="button"
              onClick={() => void submitPin(pin)}
              disabled={isSubmitting || pin.length < 4}
              className="ff-btn-green ff-focus w-full min-h-[44px] px-4 rounded-full font-semibold text-xs flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-50 cursor-pointer"
            >
              <KeyRound className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{farmerAuthNeedsClaim ? 'Save Passcode & Unlock' : t('passcode_unlock_btn')}</span>
            </button>

            <button
              type="button"
              onClick={handleBiometricUnlock}
              disabled={isBioLoading || isSubmitting}
              className="ff-btn-surface ff-focus w-full min-h-[42px] px-4 rounded-full font-semibold text-xs flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-50 cursor-pointer"
            >
              <Fingerprint className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span className="truncate">{t('biometric_unlock_btn')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
