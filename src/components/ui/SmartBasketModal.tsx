/**
 * Autonomous Smart Basket planner modal with preset chips, budget slider,
 * local PII shielding preview, and one-click cart application.
 * @module components/ui/SmartBasketModal
 */
import React, { useState, useEffect, useMemo } from 'react';
import { X, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import type { ProduceItem } from '../../types';
import { SMART_PRESETS, type SmartBasketPresetId } from '../../constants/catalogMeta';
import { buildAutonomousSmartBasket } from '../../utils/localFallback';
import { formatInrFromPaise, toPaise } from '../../utils/pricing';
import { sanitizePII } from '../../utils/piiSanitizer';
import { PrivacyShieldBadge } from '../PrivacyShieldBadge';

export interface SmartBasketModalProps {
  isOpen: boolean;
  onClose: () => void;
  produceList: readonly ProduceItem[];
  onApplyBasket: (items: Array<{ produce: ProduceItem; quantity: number }>) => void;
}

export const SmartBasketModal: React.FC<SmartBasketModalProps> = ({
  isOpen,
  onClose,
  produceList,
  onApplyBasket,
}) => {
  const [budgetInr, setBudgetInr] = useState<number>(500);
  const [selectedPreset, setSelectedPreset] = useState<SmartBasketPresetId>('weekly_veg');
  const [preferenceText, setPreferenceText] = useState<string>('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const piiResult = useMemo(() => sanitizePII(preferenceText), [preferenceText]);

  const recommendation = useMemo(() => {
    const filtered = produceList.filter((item) => item.currentStockKg > 0);
    return buildAutonomousSmartBasket(filtered, budgetInr);
  }, [produceList, budgetInr]);

  if (!isOpen) return null;

  const handleApply = () => {
    if (recommendation.items.length === 0) return;
    onApplyBasket(recommendation.items);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="smart-basket-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="w-full max-w-lg bg-white dark:bg-[#17221C] rounded-2xl border border-stone-200/90 dark:border-emerald-950/70 shadow-xl overflow-hidden p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 dark:border-emerald-950/60 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2 id="smart-basket-modal-title" className="font-display font-bold text-base text-gray-900 dark:text-stone-100">
                Autonomous Smart Basket Planner
              </h2>
              <p className="text-xs text-gray-500 dark:text-stone-400">
                AI + Greedy $O(N \log N)$ budget allocation
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Smart Basket planner"
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-stone-100 dark:hover:bg-emerald-950 text-gray-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-700 dark:text-stone-300">
            Select Harvest Preset
          </label>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Smart basket presets">
            {SMART_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setSelectedPreset(preset.id);
                  setBudgetInr(preset.budgetInr);
                }}
                className={`p-2.5 rounded-xl border text-left text-xs transition cursor-pointer ${
                  selectedPreset === preset.id
                    ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-200 font-bold'
                    : 'border-stone-200 dark:border-emerald-950 bg-stone-50 dark:bg-[#111A15] text-gray-700 dark:text-stone-300'
                }`}
              >
                <div className="truncate">{preset.label}</div>
                <div className="text-[10px] text-gray-500 dark:text-stone-400 truncate mt-0.5">
                  ₹{preset.budgetInr}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <label htmlFor="smart-budget-slider" className="font-bold text-gray-700 dark:text-stone-300">
              Target Household Budget: <span className="text-emerald-700 dark:text-emerald-400 font-bold">₹{budgetInr}</span>
            </label>
            <span className="text-gray-500 text-[11px] tabular-nums">Max ₹1500</span>
          </div>
          <input
            id="smart-budget-slider"
            type="range"
            min={150}
            max={1500}
            step={50}
            value={budgetInr}
            onChange={(e) => setBudgetInr(Number(e.target.value))}
            className="w-full accent-emerald-600 cursor-pointer"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="smart-pref-input" className="text-xs font-bold text-gray-700 dark:text-stone-300 flex items-center justify-between">
            <span>Special Diet / Preference</span>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> PII Masked
            </span>
          </label>
          <input
            id="smart-pref-input"
            type="text"
            maxLength={200}
            value={preferenceText}
            onChange={(e) => setPreferenceText(e.target.value)}
            placeholder="e.g. Extra salad greens, no bitter gourd"
            className="w-full px-3 py-2 rounded-xl text-xs bg-stone-50 dark:bg-[#111A15] border border-stone-200 dark:border-emerald-950 text-gray-900 dark:text-stone-100"
          />
          {piiResult.wasModified && (
            <div className="text-[10px] text-gray-600 dark:text-stone-400">
              Shielded: <span className="font-mono text-emerald-700">{piiResult.sanitizedText}</span>
            </div>
          )}
          <PrivacyShieldBadge result={piiResult} contextLabel="Client PII Guard" />
        </div>

        <div className="p-3 rounded-xl bg-stone-50 dark:bg-[#111A15] border border-stone-200/80 dark:border-emerald-950/60 flex items-center justify-between text-xs tabular-nums">
          <div>
            <div className="font-bold text-gray-900 dark:text-stone-100">
              {recommendation.items.length} Fresh Items Selected
            </div>
            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
              Save {formatInrFromPaise(recommendation.savingsPaise)} vs. traditional retail
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm font-bold text-gray-900 dark:text-stone-100">
              {formatInrFromPaise(recommendation.totalPaise || toPaise(budgetInr))}
            </div>
            <div className="text-[10px] text-gray-500">89% Direct to Farmer</div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleApply}
          disabled={recommendation.items.length === 0}
          className="w-full min-h-[44px] py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition"
        >
          <span>Add Smart Basket to Cart</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
