import React, { useState } from 'react';
import { KeyRound, AlertCircle, Check, ShieldCheck } from 'lucide-react';
import type { FarmerAuthResult } from '../../context/AppContext';

interface SecurityPasscodeSectionProps {
  onChangePasscode: (currentPasscode: string, newPasscode: string) => Promise<FarmerAuthResult>;
}

/**
 * Allows rotating the farmer admin passcode securely against the server scrypt verifier
 * without ever exposing existing credentials in DOM or client storage.
 */
export const SecurityPasscodeSection: React.FC<SecurityPasscodeSectionProps> = ({
  onChangePasscode,
}) => {
  const [currentPasscodeInput, setCurrentPasscodeInput] = useState('');
  const [newPasscodeInput, setNewPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [showPasscodeText, setShowPasscodeText] = useState(false);
  const [passcodeSuccess, setPasscodeSuccess] = useState<string | null>(null);
  const [passcodeError, setPasscodeError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSavePasscode = async () => {
    setPasscodeError(null);
    setPasscodeSuccess(null);

    if (!currentPasscodeInput) {
      setPasscodeError('Please enter your current passcode.');
      return;
    }
    if (newPasscodeInput.length < 4) {
      setPasscodeError('New passcode must be at least 4 characters long.');
      return;
    }
    if (newPasscodeInput !== confirmPasscodeInput) {
      setPasscodeError('New passcode and confirmation do not match.');
      return;
    }

    setIsSubmitting(true);
    const result = await onChangePasscode(currentPasscodeInput, newPasscodeInput);
    setIsSubmitting(false);

    if (result.ok) {
      setPasscodeSuccess('Passcode rotated securely on server! Keep your new PIN private.');
      setCurrentPasscodeInput('');
      setNewPasscodeInput('');
      setConfirmPasscodeInput('');
      setTimeout(() => setPasscodeSuccess(null), 4000);
    } else {
      setPasscodeError(result.error || 'Failed to verify current passcode or update PIN.');
    }
  };

  return (
    <div className="ff-raised p-5 sm:p-6 rounded-2xl space-y-6">
      <div className="border-b border-stone-200/80 dark:border-emerald-900/40 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/60 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
            <KeyRound className="w-4 h-4" aria-hidden="true" />
          </span>
          <h3 className="font-display font-bold text-lg text-stone-900 dark:text-stone-100">
            Admin Passcode &amp; Terminal Security
          </h3>
        </div>
        <p className="text-xs font-medium text-stone-600 dark:text-stone-400 mt-1.5">
          Rotate the secret PIN used to authenticate into the Farmer Terminal. Passcodes are salted and hashed server-side using scrypt and never stored in plain text.
        </p>
      </div>

      <div className="max-w-md space-y-4">
        <div className="ff-inset p-3.5 rounded-xl flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <div>
              <span className="text-[10px] font-bold text-stone-500 dark:text-stone-400 block uppercase tracking-wider">
                Authentication Mode
              </span>
              <span className="text-xs font-bold text-stone-900 dark:text-stone-100">
                Server-Side Scrypt + Bearer Session
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowPasscodeText((prev) => !prev)}
            className="ff-btn-surface ff-focus text-xs font-bold text-amber-700 dark:text-amber-400 px-3 py-1.5 rounded-lg"
          >
            {showPasscodeText ? 'Hide Input' : 'Show Input'}
          </button>
        </div>

        <div>
          <label htmlFor="settings-current-pin" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
            Current Secret Passcode *
          </label>
          <input
            id="settings-current-pin"
            type={showPasscodeText ? 'text' : 'password'}
            value={currentPasscodeInput}
            onChange={(e) => {
              setCurrentPasscodeInput(e.target.value);
              setPasscodeError(null);
            }}
            placeholder="Enter current passcode"
            autoComplete="current-password"
            className="ff-inset-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl font-mono text-sm tracking-widest font-bold text-stone-900 dark:text-stone-100"
            maxLength={32}
          />
        </div>

        <div>
          <label htmlFor="settings-new-pin" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
            New Secret Passcode (PIN) *
          </label>
          <input
            id="settings-new-pin"
            type={showPasscodeText ? 'text' : 'password'}
            value={newPasscodeInput}
            onChange={(e) => {
              setNewPasscodeInput(e.target.value);
              setPasscodeError(null);
            }}
            placeholder="Enter new 4-16 character passcode"
            autoComplete="new-password"
            className="ff-inset-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl font-mono text-sm tracking-widest font-bold text-stone-900 dark:text-stone-100"
            maxLength={32}
          />
          <span className="text-[10px] font-medium text-stone-500 dark:text-stone-400 mt-1 block">
            Minimum 4 characters.
          </span>
        </div>

        <div>
          <label htmlFor="settings-confirm-pin" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
            Confirm New Passcode *
          </label>
          <input
            id="settings-confirm-pin"
            type={showPasscodeText ? 'text' : 'password'}
            value={confirmPasscodeInput}
            onChange={(e) => {
              setConfirmPasscodeInput(e.target.value);
              setPasscodeError(null);
            }}
            placeholder="Re-enter new passcode"
            autoComplete="new-password"
            className="ff-inset-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl font-mono text-sm tracking-widest font-bold text-stone-900 dark:text-stone-100"
            maxLength={32}
          />
        </div>

        {passcodeError && (
          <div role="alert" className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{passcodeError}</span>
          </div>
        )}

        {passcodeSuccess && (
          <div role="status" aria-live="polite" className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{passcodeSuccess}</span>
          </div>
        )}

        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => void handleSavePasscode()}
          className="ff-btn-amber ff-focus min-h-[44px] px-6 rounded-xl font-bold text-xs flex items-center gap-2 disabled:opacity-50"
        >
          <KeyRound className="w-4 h-4" aria-hidden="true" />
          <span>{isSubmitting ? 'Updating Passcode...' : 'Save New Secret Passcode'}</span>
        </button>
      </div>
    </div>
  );
};
