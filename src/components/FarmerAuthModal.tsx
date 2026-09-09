import React, { useState, useEffect } from 'react';
import { 
  X, 
  KeyRound, 
  Fingerprint, 
  ShieldCheck, 
  Lock, 
  Unlock, 
  Tractor, 
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Delete
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { promptBiometricAuth } from '../lib/security';

interface FarmerAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const FarmerAuthModal: React.FC<FarmerAuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { t, unlockFarmerWithPasscode, unlockFarmerWithBiometrics, farmerPasscode } = useApp();
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isBioLoading, setIsBioLoading] = useState(false);
  const [bioSuccessMsg, setBioSuccessMsg] = useState<string | null>(null);

  const targetLength = farmerPasscode ? farmerPasscode.length : 4;

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setErrorMsg(null);
      setBioSuccessMsg(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleNumClick = (num: string) => {
    if (pin.length < targetLength) {
      const nextPin = pin + num;
      setPin(nextPin);
      setErrorMsg(null);

      // Auto-submit when target length reached
      if (nextPin.length === targetLength) {
        verifyPin(nextPin);
      }
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
    setErrorMsg(null);
  };

  const verifyPin = (codeToVerify: string) => {
    const success = unlockFarmerWithPasscode(codeToVerify);
    if (success) {
      setBioSuccessMsg(t('farmer_unlocked'));
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 500);
    } else {
      setErrorMsg(t('invalid_passcode'));
      setPin('');
    }
  };

  const handleBiometricUnlock = async () => {
    setIsBioLoading(true);
    setErrorMsg(null);
    try {
      const bioAuth = await promptBiometricAuth('login');
      if (bioAuth.success) {
        const granted = await unlockFarmerWithBiometrics();
        if (granted) {
          setBioSuccessMsg(t('biometric_success'));
          setTimeout(() => {
            onSuccess();
            onClose();
          }, 600);
        }
      } else {
        setErrorMsg(t('biometric_error'));
      }
    } catch {
      setErrorMsg(t('biometric_error'));
    } finally {
      setIsBioLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white dark:bg-[#242422] w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl border border-[#DCDCD2] dark:border-[#3D3D38] flex flex-col">
        
        {/* Header */}
        <div className="p-4 border-b border-[#DCDCD2] dark:border-[#3D3D38] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#5A5A40] text-white flex items-center justify-center font-bold">
              <Tractor className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-sm text-[#2D2D2A] dark:text-white">
                {t('farmer_auth_title')}
              </h3>
              <p className="text-[10px] text-[#2D2D2A]/60 dark:text-zinc-400">
                {t('farmer_locked')}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-[#EAEAE0] dark:bg-[#2D2D2A] text-[#2D2D2A] dark:text-zinc-300 flex items-center justify-center hover:bg-[#DCDCD2] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-center">
          
          <div className="space-y-1">
            <div className="w-12 h-12 rounded-xl bg-[#5A5A40]/10 dark:bg-[#5A5A40]/30 text-[#5A5A40] dark:text-[#C5C5B5] mx-auto flex items-center justify-center mb-2">
              <Lock className="w-6 h-6" />
            </div>
            <h4 className="font-serif font-bold text-base text-[#2D2D2A] dark:text-white">
              {t('passcode_label')}
            </h4>
            <p className="text-xs text-[#2D2D2A]/70 dark:text-zinc-400 max-w-xs mx-auto">
              {t('farmer_auth_subtitle')}
            </p>
          </div>

          {/* PIN Dots Display */}
          <div className="flex justify-center items-center gap-3 py-2">
            {Array.from({ length: targetLength }).map((_, index) => (
              <div
                key={index}
                className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-200 ${
                  pin.length > index
                    ? 'bg-[#5A5A40] border-[#5A5A40] scale-110'
                    : 'border-[#DCDCD2] dark:border-[#3D3D38] bg-transparent'
                }`}
              />
            ))}
          </div>

          {/* Feedback Messages */}
          {errorMsg && (
            <div className="text-[11px] text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 p-2 rounded-lg border border-red-200 dark:border-red-900/50 flex items-center justify-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {bioSuccessMsg && (
            <div className="text-[11px] text-[#5A5A40] dark:text-[#C5C5B5] bg-[#5A5A40]/10 p-2 rounded-lg border border-[#5A5A40]/20 flex items-center justify-center gap-1 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{bioSuccessMsg}</span>
            </div>
          )}

          {/* Passcode Hint Banner */}
          <div className="text-[10px] bg-[#EAEAE0] dark:bg-[#2D2D2A] text-[#8C4E34] dark:text-[#E8A58D] font-mono py-1 px-2.5 rounded-md inline-block">
            {farmerPasscode === '1234' ? t('passcode_hint') : `Passcode configured (Hint: ${farmerPasscode})`}
          </div>

          {/* Numpad */}
          <div className="grid grid-cols-3 gap-2 max-w-[240px] mx-auto pt-1">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleNumClick(digit)}
                className="h-11 rounded-xl bg-[#F5F5F0] dark:bg-[#2D2D2A] hover:bg-[#EAEAE0] dark:hover:bg-[#3D3D38] text-base font-bold text-[#2D2D2A] dark:text-white border border-[#DCDCD2] dark:border-[#3D3D38] transition active:scale-95 flex items-center justify-center"
              >
                {digit}
              </button>
            ))}
            
            {/* Biometric quick trigger */}
            <button
              type="button"
              onClick={handleBiometricUnlock}
              disabled={isBioLoading}
              title="Biometric Touch / Face ID"
              className="h-11 rounded-xl bg-[#5A5A40]/10 hover:bg-[#5A5A40]/20 text-[#5A5A40] dark:text-[#C5C5B5] border border-[#5A5A40]/30 transition active:scale-95 flex items-center justify-center"
            >
              <Fingerprint className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => handleNumClick('0')}
              className="h-11 rounded-xl bg-[#F5F5F0] dark:bg-[#2D2D2A] hover:bg-[#EAEAE0] dark:hover:bg-[#3D3D38] text-base font-bold text-[#2D2D2A] dark:text-white border border-[#DCDCD2] dark:border-[#3D3D38] transition active:scale-95 flex items-center justify-center"
            >
              0
            </button>

            <button
              type="button"
              onClick={handleDelete}
              title="Backspace"
              className="h-11 rounded-xl bg-[#F5F5F0] dark:bg-[#2D2D2A] hover:bg-[#EAEAE0] dark:hover:bg-[#3D3D38] text-[#2D2D2A] dark:text-white border border-[#DCDCD2] dark:border-[#3D3D38] transition active:scale-95 flex items-center justify-center"
            >
              <Delete className="w-4 h-4 text-[#8C4E34]" />
            </button>
          </div>

          {/* Biometric Full Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleBiometricUnlock}
              disabled={isBioLoading}
              className="w-full py-2.5 px-3 bg-[#5A5A40] hover:bg-[#484833] text-white font-bold text-xs rounded-xl shadow-2xs transition flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Fingerprint className="w-4 h-4 shrink-0" />
              <span className="truncate">{t('biometric_unlock_btn')}</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
