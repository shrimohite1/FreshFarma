import React, { useState } from 'react';
import { Plus, Pencil, Table as TableIcon, LayoutGrid, Sparkles } from 'lucide-react';
import type { ProduceItem } from '../../types';
import {
  calculateDynamicFreshnessPricePaise,
  formatInrFromPaise,
  toPaise,
} from '../../utils/pricing';

interface InventoryTabProps {
  produceList: ProduceItem[];
  updateProduceStock: (id: string, newStock: number) => Promise<void>;
  onOpenAddLot: () => void;
  onOpenEditProduce: (item: ProduceItem) => void;
}

/**
 * Displays live harvest batch stock in responsive Table or Card Grid view,
 * with quick stock adjustments and autonomous freshness-markdown recommendations.
 */
export const InventoryTab: React.FC<InventoryTabProps> = ({
  produceList,
  updateProduceStock,
  onOpenAddLot,
  onOpenEditProduce,
}) => {
  const [batchViewMode, setBatchViewMode] = useState<'table' | 'cards'>('table');

  return (
    <div className="space-y-4 max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg text-stone-900 dark:text-stone-100">
            Live Farm Stock &amp; Harvest Batches
          </h2>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            Adjust pricing, replenish harvested weights, or mark items depleted in real time.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap self-start sm:self-center">
          <div
            role="group"
            aria-label="Inventory view layout"
            className="ff-inset flex items-center p-1 rounded-full"
          >
            <button
              type="button"
              onClick={() => setBatchViewMode('table')}
              aria-pressed={batchViewMode === 'table'}
              className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ff-focus ${
                batchViewMode === 'table'
                  ? 'bg-white dark:bg-[#23332B] text-emerald-800 dark:text-emerald-200 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
              title="Batch Management Table"
            >
              <TableIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Table View</span>
            </button>
            <button
              type="button"
              onClick={() => setBatchViewMode('cards')}
              aria-pressed={batchViewMode === 'cards'}
              className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ff-focus ${
                batchViewMode === 'cards'
                  ? 'bg-white dark:bg-[#23332B] text-emerald-800 dark:text-emerald-200 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
              title="Card Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cards View</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenAddLot}
            className="ff-btn-green ff-focus min-h-[42px] px-4 rounded-full font-semibold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Harvest Batch</span>
          </button>
        </div>
      </div>

      {batchViewMode === 'table' ? (
        <div className="ff-raised w-full max-w-full min-w-0 rounded-2xl overflow-hidden">
          <div className="md:hidden px-3.5 py-2 bg-stone-50 dark:bg-[#111A15] border-b border-stone-200/80 dark:border-emerald-950/60 flex items-center justify-between text-[11px] text-emerald-800 dark:text-emerald-200 font-semibold">
            <span className="flex items-center gap-1.5">
              <span>Swipe horizontally to view all batch columns</span>
            </span>
            <span className="text-[10px] px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/60 rounded-full font-mono font-bold tabular-nums">
              6 cols
            </span>
          </div>

          <div className="w-full max-w-full min-w-0 overflow-x-auto overscroll-x-contain touch-pan-x">
            <table className="w-full min-w-[720px] max-w-full text-left text-xs table-auto divide-y divide-stone-100 dark:divide-emerald-950/60">
              <thead className="bg-stone-50 dark:bg-[#111A15] font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider text-[11px]">
                <tr>
                  <th scope="col" className="w-[230px] min-w-[210px] max-w-[250px] p-4 whitespace-nowrap">Produce &amp; Batch</th>
                  <th scope="col" className="w-[160px] min-w-[140px] max-w-[180px] p-4 whitespace-nowrap">Farm Location</th>
                  <th scope="col" className="w-[140px] min-w-[120px] max-w-[150px] p-4 whitespace-nowrap">Stock Left</th>
                  <th scope="col" className="w-[140px] min-w-[120px] max-w-[160px] p-4 whitespace-nowrap">Price / Unit</th>
                  <th scope="col" className="w-[180px] min-w-[160px] max-w-[200px] p-4 whitespace-nowrap">Stock Quick Adjust</th>
                  <th scope="col" className="w-[100px] min-w-[90px] max-w-[110px] p-4 whitespace-nowrap text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-emerald-950/50">
                {produceList.map((item) => {
                  const freshnessPricing = calculateDynamicFreshnessPricePaise(
                    item.pricePerUnit,
                    item.shelfLifeDays
                  );
                  return (
                    <tr key={item.id} className="hover:bg-emerald-50/40 dark:hover:bg-emerald-950/25 transition">
                      <td className="w-[230px] min-w-[210px] max-w-[250px] p-3.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.image}
                            alt={`${item.name} harvest lot ${item.lotNumber}`}
                            width={44}
                            height={44}
                            className="w-11 h-11 rounded-xl object-cover bg-stone-100 dark:bg-[#111A15] shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="font-display font-bold text-stone-900 dark:text-stone-100 text-sm truncate">
                              {item.name}
                            </div>
                            <div className="text-[11px] font-mono text-amber-700 dark:text-amber-400 font-semibold tabular-nums">
                              #{item.lotNumber}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="w-[160px] min-w-[140px] max-w-[180px] p-3.5">
                        <div className="text-stone-900 dark:text-stone-100 font-semibold truncate">
                          {item.farmName}
                        </div>
                        <div className="text-[10px] text-stone-500 dark:text-stone-400 truncate">
                          {item.farmLocation || 'Direct Farm Harvest · Sole Producer'}
                        </div>
                      </td>

                      <td className="w-[140px] min-w-[120px] max-w-[150px] p-3.5 whitespace-nowrap tabular-nums">
                        <div className="font-display font-bold text-sm text-stone-900 dark:text-stone-100">
                          {item.currentStockKg} {item.unit}
                        </div>
                        <div className="bg-stone-100 dark:bg-[#111A15] w-24 h-2 rounded-full overflow-hidden mt-1.5">
                          <div
                            className="h-full rounded-full bg-emerald-600"
                            style={{
                              width: `${Math.min(100, (item.currentStockKg / 200) * 100)}%`,
                            }}
                          />
                        </div>
                      </td>

                      <td className="w-[140px] min-w-[120px] max-w-[160px] p-3.5 whitespace-nowrap tabular-nums">
                        <div className="font-display font-bold text-sm text-stone-900 dark:text-stone-100">
                          {formatInrFromPaise(toPaise(item.pricePerUnit))}{' '}
                          <span className="font-sans text-[10px] font-medium text-stone-500 dark:text-stone-400">
                            /{item.unit}
                          </span>
                        </div>
                        <div className="text-[10px] text-stone-400 line-through">
                          Market: {formatInrFromPaise(toPaise(item.marketPrice))}
                        </div>
                        {freshnessPricing.discountPercent > 0 && (
                          <div className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold flex items-center gap-0.5 mt-0.5">
                            <Sparkles className="w-2.5 h-2.5" aria-hidden="true" />
                            <span>
                              AI Suggest: {formatInrFromPaise(freshnessPricing.recommendedPricePaise)} (-{freshnessPricing.discountPercent}%)
                            </span>
                          </div>
                        )}
                      </td>

                      <td className="w-[180px] min-w-[160px] max-w-[200px] p-3.5 whitespace-nowrap tabular-nums">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void updateProduceStock(item.id, Math.max(0, item.currentStockKg - 10))}
                            className="ff-btn-surface ff-focus px-2.5 py-1.5 rounded-full font-semibold text-xs cursor-pointer"
                            aria-label={`Reduce ${item.name} stock by 10`}
                          >
                            -10
                          </button>
                          <button
                            type="button"
                            onClick={() => void updateProduceStock(item.id, item.currentStockKg + 25)}
                            className="ff-btn-green ff-focus px-2.5 py-1.5 rounded-full font-semibold text-xs cursor-pointer"
                            aria-label={`Add 25 to ${item.name} stock`}
                          >
                            +25
                          </button>
                          <button
                            type="button"
                            onClick={() => void updateProduceStock(item.id, 0)}
                            className="ff-focus px-2.5 py-1.5 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60 hover:brightness-95 rounded-full font-semibold text-[11px] transition cursor-pointer"
                            aria-label={`Mark ${item.name} out of stock`}
                          >
                            0 kg
                          </button>
                        </div>
                      </td>

                      <td className="w-[100px] min-w-[90px] max-w-[110px] p-3.5 whitespace-nowrap text-right">
                        <button
                          type="button"
                          onClick={() => onOpenEditProduce(item)}
                          className="ff-btn-surface ff-focus px-3 py-1.5 rounded-full font-semibold text-xs text-emerald-800 dark:text-emerald-300 inline-flex items-center gap-1.5 cursor-pointer"
                          title="Edit product name, image, price and stock"
                        >
                          <Pencil className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {produceList.map((item) => (
            <article
              key={item.id}
              className="ff-card-3d p-4 space-y-3"
            >
              <div className="flex items-start gap-3">
                <img
                  src={item.image}
                  alt={item.name}
                  width={56}
                  height={56}
                  className="w-14 h-14 rounded-xl object-cover bg-stone-100 dark:bg-[#111A15] shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-display font-bold text-base text-stone-900 dark:text-stone-100 truncate">
                      {item.name}
                    </h4>
                    <span className="text-[10px] font-mono text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-0.5 rounded-full font-bold shrink-0 tabular-nums">
                      #{item.lotNumber}
                    </span>
                  </div>
                  <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 truncate mt-0.5">
                    {item.farmName} · Sole Producer
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 text-xs border-t border-stone-200/80 dark:border-emerald-950/60 tabular-nums">
                <div>
                  <span className="text-[10px] uppercase font-bold text-stone-500 dark:text-stone-400 block">
                    Price / Unit
                  </span>
                  <span className="font-display font-bold text-base text-stone-900 dark:text-stone-100">
                    {formatInrFromPaise(toPaise(item.pricePerUnit))}{' '}
                    <span className="font-sans text-[10px] font-medium text-stone-500">/{item.unit}</span>
                  </span>
                  <span className="text-[10px] text-stone-400 line-through block">
                    Mkt: {formatInrFromPaise(toPaise(item.marketPrice))}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-stone-500 dark:text-stone-400 block">
                    Stock Left
                  </span>
                  <span className="font-display font-bold text-base text-emerald-800 dark:text-emerald-200">
                    {item.currentStockKg} {item.unit}
                  </span>
                  <div className="bg-stone-100 dark:bg-[#111A15] w-full h-2 rounded-full overflow-hidden mt-1">
                    <div
                      className="h-full rounded-full bg-emerald-600"
                      style={{
                        width: `${Math.min(100, (item.currentStockKg / 200) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-stone-200/80 dark:border-emerald-950/60">
                <button
                  type="button"
                  onClick={() => onOpenEditProduce(item)}
                  className="ff-btn-surface ff-focus w-full min-h-[40px] px-3 rounded-full font-semibold text-xs text-emerald-800 dark:text-emerald-200 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  <span>Edit Product, Image &amp; Stock</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-200/80 dark:border-emerald-950/60 tabular-nums">
                <span className="text-[10px] font-bold text-stone-500 uppercase">Quick Stock:</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void updateProduceStock(item.id, Math.max(0, item.currentStockKg - 10))}
                    className="ff-btn-surface ff-focus px-3 py-1.5 rounded-full font-semibold text-xs cursor-pointer"
                  >
                    -10
                  </button>
                  <button
                    type="button"
                    onClick={() => void updateProduceStock(item.id, item.currentStockKg + 25)}
                    className="ff-btn-green ff-focus px-3 py-1.5 rounded-full font-semibold text-xs cursor-pointer"
                  >
                    +25
                  </button>
                  <button
                    type="button"
                    onClick={() => void updateProduceStock(item.id, 0)}
                    className="ff-focus px-3 py-1.5 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200/80 rounded-full font-semibold text-xs transition cursor-pointer"
                  >
                    0 kg
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
