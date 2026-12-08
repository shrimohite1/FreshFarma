/**
 * Accessible Quantity Stepper & Add to Basket Button.
 * @module components/ui/QuantityStepper
 */
import React from 'react';
import { Plus, Minus, Check } from 'lucide-react';

export interface QuantityStepperProps {
  produceName: string;
  qtyInCart: number;
  justAdded: boolean;
  onAdd: (e: React.MouseEvent) => void;
  onUpdateQty: (e: React.MouseEvent, nextQty: number) => void;
}

/**
 * Compact raised quantity stepper or + Add CTA button.
 */
export const QuantityStepper: React.FC<QuantityStepperProps> = ({
  produceName,
  qtyInCart,
  justAdded,
  onAdd,
  onUpdateQty,
}) => {
  if (qtyInCart > 0) {
    return (
      <div className="w-full min-h-[40px] md:min-h-[42px] bg-emerald-700 text-white rounded-xl shadow-xs flex items-center justify-between px-1 tabular-nums">
        <button
          type="button"
          onClick={(e) => onUpdateQty(e, qtyInCart - 1)}
          aria-label={`Decrease ${produceName} quantity`}
          className="min-w-[36px] min-h-[36px] rounded-lg hover:bg-emerald-800 flex items-center justify-center cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
        <span aria-live="polite" className="text-xs sm:text-sm font-bold px-1">
          {qtyInCart}
        </span>
        <button
          type="button"
          onClick={(e) => onUpdateQty(e, qtyInCart + 1)}
          aria-label={`Increase ${produceName} quantity`}
          className="min-w-[36px] min-h-[36px] rounded-lg hover:bg-emerald-800 flex items-center justify-center cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onAdd}
      aria-label={`Add ${produceName} to basket`}
      className={`w-full min-h-[40px] md:min-h-[42px] border font-semibold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-1 transition cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
        justAdded
          ? 'border-emerald-700 bg-emerald-700 text-white'
          : 'border-emerald-700 text-emerald-800 dark:text-emerald-200 bg-emerald-50/60 dark:bg-emerald-950/50 hover:bg-emerald-700 hover:text-white'
      }`}
    >
      {justAdded ? (
        <>
          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Added</span>
        </>
      ) : (
        <span>+ Add</span>
      )}
    </button>
  );
};

export default QuantityStepper;
