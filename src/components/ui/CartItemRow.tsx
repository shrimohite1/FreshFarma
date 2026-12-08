/**
 * Single cart item row with quantity stepper, lot number, and price calculation in paise.
 * @module components/ui/CartItemRow
 */
import React from 'react';
import { Plus, Minus, Trash2 } from 'lucide-react';
import type { CartItem } from '../../types';
import { formatInrFromPaise, toPaise } from '../../utils/pricing';

export interface CartItemRowProps {
  item: CartItem;
  onUpdateQty: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
}

export const CartItemRow: React.FC<CartItemRowProps> = ({ item, onUpdateQty, onRemove }) => {
  const linePaise = toPaise(item.produce.pricePerUnit) * item.quantity;
  const maxStock = item.produce.currentStockKg || 999;
  const isAtMax = item.quantity >= maxStock;

  return (
    <div className="p-3 rounded-2xl ff-raised-sm flex items-center gap-3">
      <img
        src={item.produce.image}
        alt={`${item.produce.name} from ${item.produce.farmName}`}
        width={56}
        height={56}
        className="w-14 h-14 rounded-xl object-cover bg-stone-100 dark:bg-[#111A15] shrink-0"
        referrerPolicy="no-referrer"
      />

      <div className="flex-1 min-w-0">
        <h4 className="font-display font-bold text-sm text-gray-900 dark:text-stone-100 truncate">
          {item.produce.name}
        </h4>

        <div className="flex items-center gap-2 mt-0.5 tabular-nums">
          <span className="text-[10px] text-amber-700 dark:text-amber-400 font-mono font-semibold">
            Lot #{item.produce.lotNumber}
          </span>
          <span className="text-[11px] text-gray-600 dark:text-stone-400 font-medium">
            {formatInrFromPaise(toPaise(item.produce.pricePerUnit))}/{item.produce.unit}
          </span>
        </div>

        <div className="flex items-center gap-2 mt-1 tabular-nums">
          <span className="font-display font-bold text-sm text-emerald-700 dark:text-emerald-400">
            {formatInrFromPaise(linePaise)}
          </span>
          {isAtMax && (
            <span className="text-[10px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-full">
              Max {maxStock} {item.produce.unit}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0 tabular-nums">
        <div className="flex items-center ff-inset rounded-full p-1">
          <button
            type="button"
            onClick={() => onUpdateQty(item.produce.id, item.quantity - 1)}
            className="w-7 h-7 rounded-full ff-btn-surface flex items-center justify-center font-bold shrink-0 cursor-pointer ff-focus"
            aria-label={`Decrease quantity for ${item.produce.name}`}
          >
            <Minus className="w-3 h-3" />
          </button>
          <span className="text-xs font-bold px-2 min-w-[24px] text-center text-gray-900 dark:text-stone-100">
            {item.quantity}
          </span>
          <button
            type="button"
            disabled={isAtMax}
            onClick={() => {
              if (!isAtMax) onUpdateQty(item.produce.id, item.quantity + 1);
            }}
            className={`w-7 h-7 rounded-full flex items-center justify-center font-bold shrink-0 cursor-pointer ff-focus ${
              isAtMax ? 'bg-stone-200 dark:bg-stone-800 text-stone-400 cursor-not-allowed' : 'ff-btn-green'
            }`}
            aria-label={`Increase quantity for ${item.produce.name}`}
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onRemove(item.produce.id)}
          className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition shrink-0 cursor-pointer ff-focus"
          aria-label={`Remove ${item.produce.name} from basket`}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
