import React, { useState, useEffect } from 'react';
import { AlertTriangle, Trash2, X, Check, Loader2 } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: 'danger' | 'warning' | 'primary';
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}

/**
 * Accessible confirmation dialog supporting Escape dismissal and async action feedback.
 */
export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Yes, Proceed',
  cancelLabel = 'Cancel',
  confirmVariant = 'danger',
  onConfirm,
  onClose,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isProcessing) {
        onClose();
      }
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [isOpen, isProcessing, onClose]);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    try {
      setIsProcessing(true);
      await onConfirm();
    } finally {
      setIsProcessing(false);
      onClose();
    }
  };

  const buttonStyles: Record<string, string> = {
    danger: 'ff-btn-amber',
    warning: 'ff-btn-amber',
    primary: 'ff-btn-green',
  };

  const isPrimary = confirmVariant === 'primary';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !isProcessing) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        className="ff-raised rounded-2xl max-w-md w-full p-5 sm:p-6 space-y-4 animate-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center shadow-xs ${
                isPrimary
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                  : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400'
              }`}
            >
              {confirmVariant === 'danger' ? (
                <Trash2 className="w-5 h-5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h3
                id="confirm-modal-title"
                className="font-display font-bold text-lg text-stone-900 dark:text-stone-100 leading-tight"
              >
                {title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close confirmation dialog"
            onClick={onClose}
            disabled={isProcessing}
            className="ff-btn-surface ff-focus min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed">{message}</p>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-stone-200/80 dark:border-emerald-950/60">
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            className="ff-btn-surface ff-focus min-h-[42px] px-5 rounded-full text-xs font-semibold cursor-pointer"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={isProcessing}
            className={`ff-focus min-h-[42px] px-5 rounded-full text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 cursor-pointer ${
              buttonStyles[confirmVariant] || buttonStyles.primary
            }`}
          >
            {isProcessing ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Check className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
