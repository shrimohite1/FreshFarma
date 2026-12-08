import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Pencil, Check, Image as ImageIcon, Camera, X } from 'lucide-react';
import type { ProduceItem } from '../../types';
import { buildProduceMap } from '../../utils/pricing';
import { generateSecureDigits } from '../../utils/localFallback';
import { stripHtmlAndBound } from '../../utils/piiSanitizer';

export interface AddEditProduceModalProps {
  isOpen: boolean;
  onClose: () => void;
  produceList: ProduceItem[];
  initialMode: 'update_existing' | 'create_new';
  initialProduceId?: string;
  onCreateProduce: (item: Partial<ProduceItem>) => Promise<void>;
  onUpdateProduce: (id: string, updates: Partial<ProduceItem>) => Promise<void>;
}

const PRODUCE_PRESETS = [
  { label: 'Tomatoes', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80' },
  { label: 'Palak / Spinach', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=600&q=80' },
  { label: 'Potatoes / Batata', image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80' },
  { label: 'Red Onions / Kanda', image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=600&q=80' },
  { label: 'Fresh Coriander', image: 'https://images.unsplash.com/photo-1588879461614-22b62be8fd49?auto=format&fit=crop&w=600&q=80' },
  { label: 'Methi Leaves', image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80' },
  { label: 'Green Capsicum', image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=600&q=80' },
  { label: 'Crisp Cucumber', image: 'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?auto=format&fit=crop&w=600&q=80' },
  { label: 'Fresh Carrots', image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=600&q=80' },
  { label: 'Alphonso Mangoes', image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=600&q=80' },
  { label: 'Kinnaur Apples', image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80' },
  { label: 'Green Chillies', image: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=600&q=80' },
] as const;

const DEFAULT_IMG = PRODUCE_PRESETS[0].image;

/**
 * Accessible modal for creating or updating harvest batches without horizontal overflow
 * or background scroll leakage. Uses CSPRNG lot numbers and strict HTML stripping.
 */
export const AddEditProduceModal: React.FC<AddEditProduceModalProps> = ({
  isOpen,
  onClose,
  produceList,
  initialMode,
  initialProduceId,
  onCreateProduce,
  onUpdateProduce,
}) => {
  const produceMap = useMemo(() => buildProduceMap(produceList), [produceList]);

  const [harvestMode, setHarvestMode] = useState<'update_existing' | 'create_new'>(initialMode);
  const [selectedProduceId, setSelectedProduceId] = useState(initialProduceId || '');
  const [quantityMode, setQuantityMode] = useState<'manual_total' | 'add_harvest'>('manual_total');
  const [imageTab, setImageTab] = useState<'presets' | 'upload' | 'url'>('presets');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<ProduceItem['category']>('vegetables');
  const [newFarmName, setNewFarmName] = useState('Sahyadri Farmer Collective');
  const [newFarmLocation, setNewFarmLocation] = useState('Narayangaon, Junnar');
  const [newStockKg, setNewStockKg] = useState('150');
  const [newPrice, setNewPrice] = useState('45');
  const [newMarketPrice, setNewMarketPrice] = useState('60');
  const [newUnit, setNewUnit] = useState<ProduceItem['unit']>('kg');
  const [newShelfLife, setNewShelfLife] = useState('4');
  const [newIsOrganic, setNewIsOrganic] = useState(true);
  const [newPesticideFree, setNewPesticideFree] = useState(true);
  const [newImage, setNewImage] = useState<string>(DEFAULT_IMG);

  const populateFromProduce = (prod: ProduceItem) => {
    setSelectedProduceId(prod.id);
    setNewName(prod.name);
    setNewCategory(prod.category);
    setNewFarmName(prod.farmName || 'Sahyadri Farmer Collective');
    setNewFarmLocation(prod.farmLocation || 'Narayangaon, Junnar');
    setNewStockKg(String(prod.currentStockKg));
    setNewPrice(String(prod.pricePerUnit));
    setNewMarketPrice(String(prod.marketPrice));
    setNewUnit(prod.unit || 'kg');
    setNewShelfLife(String(prod.shelfLifeDays || 4));
    setNewIsOrganic(prod.isOrganic);
    setNewPesticideFree(prod.pesticideFree);
    setNewImage(prod.image);
  };

  useEffect(() => {
    if (!isOpen) return;
    setQuantityMode('manual_total');
    if (initialMode === 'update_existing' && produceList.length > 0) {
      setHarvestMode('update_existing');
      const target =
        (initialProduceId ? produceMap.get(initialProduceId) : undefined) || produceList[0];
      if (target) populateFromProduce(target);
    } else {
      setHarvestMode('create_new');
      setSelectedProduceId('');
      setNewName('');
      setNewStockKg('100');
      setNewPrice('40');
      setNewMarketPrice('55');
      setNewImage(DEFAULT_IMG);
    }
  }, [isOpen, initialMode, initialProduceId, produceList, produceMap]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSelectExisting = (prodId: string) => {
    const prod = produceMap.get(prodId);
    if (prod) populateFromProduce(prod);
  };

  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setNewImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = stripHtmlAndBound(newName, 160).text;
    if (!cleanedName) return;

    const lotNumber = `LOT-${generateSecureDigits(4)}`;
    const parsedPrice = Math.max(1, Number(newPrice) || 40);
    const parsedMarket = Math.max(parsedPrice, Number(newMarketPrice) || 55);
    const parsedShelf = Math.max(1, Number(newShelfLife) || 3);

    if (harvestMode === 'update_existing' && selectedProduceId) {
      const existing = produceMap.get(selectedProduceId);
      const stockVal = Number(newStockKg) || 0;
      const finalStock =
        quantityMode === 'add_harvest'
          ? Math.max(0, (existing ? existing.currentStockKg : 0) + stockVal)
          : Math.max(0, stockVal);

      await onUpdateProduce(selectedProduceId, {
        name: cleanedName,
        hindiName: cleanedName,
        marathiName: cleanedName,
        image: newImage.trim() || DEFAULT_IMG,
        currentStockKg: finalStock,
        pricePerUnit: parsedPrice,
        marketPrice: parsedMarket,
        unit: newUnit,
        category: newCategory,
        shelfLifeDays: parsedShelf,
        isOrganic: newIsOrganic,
        pesticideFree: newPesticideFree,
        lotNumber,
        harvestDate: 'Today, 05:30 AM (Sunrise Harvest)',
        farmName: stripHtmlAndBound(newFarmName, 120).text,
        farmLocation: stripHtmlAndBound(newFarmLocation, 140).text,
      });
      onClose();
      return;
    }

    await onCreateProduce({
      name: cleanedName,
      hindiName: cleanedName,
      marathiName: cleanedName,
      category: newCategory,
      farmName: stripHtmlAndBound(newFarmName, 120).text,
      farmerName: 'Kisan Balasaheb Shinde',
      farmerContact: '+91 98221 54321',
      farmLocation: stripHtmlAndBound(newFarmLocation, 140).text,
      originDistanceKm: 48,
      harvestDate: 'Today, 05:30 AM (Sunrise Harvest)',
      lotNumber,
      pricePerUnit: parsedPrice,
      marketPrice: parsedMarket,
      unit: newUnit,
      currentStockKg: Math.max(0, Number(newStockKg) || 100),
      shelfLifeDays: parsedShelf,
      isOrganic: newIsOrganic,
      pesticideFree: newPesticideFree,
      rating: 4.9,
      reviewsCount: 1,
      image: newImage.trim() || DEFAULT_IMG,
      description: `Freshly harvested ${cleanedName} directly from local collective. Zero middlemen, 100% farm fresh.`,
      nutritionalFacts: {
        calories: '28 kcal/100g',
        vitamins: 'Vitamin A, Vitamin C, Iron',
        fiber: '2.4g',
        waterContent: '92%',
      },
      storageTip: 'Keep in breathable vegetable bag.',
      grade: 'Grade A+',
      minOrderQty: 1,
    });
    onClose();
  };

  const currentProd = selectedProduceId ? produceMap.get(selectedProduceId) : undefined;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-edit-lot-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-900/40 backdrop-blur-sm overflow-y-auto overflow-x-hidden overscroll-contain"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="ff-raised w-full max-w-lg rounded-2xl overflow-hidden max-h-[92vh] flex flex-col my-auto min-w-0 max-w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 sm:p-5 border-b border-stone-200/80 dark:border-emerald-950/60 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl ff-btn-green flex items-center justify-center shrink-0">
              {harvestMode === 'update_existing' ? (
                <Pencil className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Plus className="w-4 h-4" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <h3 id="add-edit-lot-title" className="font-display font-bold text-base sm:text-lg text-stone-900 dark:text-stone-100 truncate">
                {harvestMode === 'update_existing' ? 'Harvest & Edit Product Details' : 'Add New Produce Lot'}
              </h3>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                {harvestMode === 'update_existing'
                  ? 'Update name, image, stock quantity, or replenish morning harvest'
                  : 'Add a new farm item to the society catalog'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close harvest lot modal"
            className="ff-btn-surface ff-focus min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center shrink-0 ml-2 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="px-4 sm:px-5 pt-3.5 pb-2 shrink-0 min-w-0 max-w-full">
          <div className="ff-inset p-1 rounded-full flex gap-1 min-w-0 max-w-full">
            <button
              type="button"
              onClick={() => {
                setHarvestMode('update_existing');
                if (produceList.length > 0) {
                  const targetId = selectedProduceId || produceList[0].id;
                  handleSelectExisting(targetId);
                }
              }}
              className={`flex-1 min-w-0 min-h-[38px] px-3 text-center text-xs font-semibold rounded-full transition flex items-center justify-center gap-1.5 cursor-pointer ff-focus tabular-nums ${
                harvestMode === 'update_existing'
                  ? 'bg-white dark:bg-[#23332B] text-emerald-800 dark:text-emerald-200 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
            >
              <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Edit Existing ({produceList.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setHarvestMode('create_new');
                setSelectedProduceId('');
                setNewName('');
                setNewStockKg('100');
                setNewPrice('40');
                setNewMarketPrice('55');
                setNewImage(DEFAULT_IMG);
              }}
              className={`flex-1 min-w-0 min-h-[38px] px-3 text-center text-xs font-semibold rounded-full transition flex items-center justify-center gap-1.5 cursor-pointer ff-focus ${
                harvestMode === 'create_new'
                  ? 'bg-white dark:bg-[#23332B] text-emerald-800 dark:text-emerald-200 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
            >
              <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">+ Create New</span>
            </button>
          </div>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="p-4 sm:p-5 overflow-y-auto overflow-x-hidden overscroll-contain space-y-4 text-xs w-full max-w-full min-w-0">
          {harvestMode === 'update_existing' && (
            <div className="w-full min-w-0 bg-emerald-50/70 dark:bg-emerald-950/40 p-3.5 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/60 space-y-1.5">
              <label htmlFor="lot-select-produce" className="font-semibold text-stone-800 dark:text-stone-200 block">
                Select Produce to Edit / Harvest *
              </label>
              <select
                id="lot-select-produce"
                value={selectedProduceId}
                onChange={(e) => handleSelectExisting(e.target.value)}
                className="ff-inset-input w-full min-w-0 min-h-[42px] px-3.5 py-2 rounded-xl font-medium text-xs"
              >
                {produceList.map((prod) => (
                  <option key={prod.id} value={prod.id}>
                    {prod.name} — Current Stock: {prod.currentStockKg} {prod.unit} (₹{prod.pricePerUnit}/{prod.unit})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="w-full min-w-0">
            <div className="flex justify-between items-center mb-1.5">
              <label htmlFor="lot-produce-name" className="font-semibold text-stone-800 dark:text-stone-200">
                Produce Name (Shown to Customers) *
              </label>
              {harvestMode === 'update_existing' && (
                <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
                  Editable anytime
                </span>
              )}
            </div>
            <input
              id="lot-produce-name"
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Sweet Country Tomatoes"
              className="ff-inset-input w-full min-w-0 min-h-[42px] px-3.5 py-2 rounded-xl font-medium"
            />
          </div>

          <div className="ff-raised-sm w-full min-w-0 p-3.5 rounded-2xl space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-semibold text-stone-800 dark:text-stone-200 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                <span>Product Image &amp; Photo</span>
              </span>
              <span className="text-[10px] text-stone-500 dark:text-stone-400">
                Tap a preset, upload file, or paste URL
              </span>
            </div>

            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <img
                  src={newImage || DEFAULT_IMG}
                  alt="Selected produce preview"
                  width={64}
                  height={64}
                  className="w-16 h-16 rounded-xl object-cover border-2 border-emerald-600 bg-stone-100 dark:bg-[#111A15]"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute -bottom-1.5 -right-1 bg-emerald-700 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                  Active
                </span>
              </div>

              <div className="flex-1 min-w-0 space-y-2">
                <div className="ff-inset flex gap-1 p-1 rounded-full">
                  {(['presets', 'upload', 'url'] as const).map((tabKey) => (
                    <button
                      key={tabKey}
                      type="button"
                      onClick={() => setImageTab(tabKey)}
                      className={`flex-1 py-1.5 px-2 rounded-full text-[11px] font-semibold transition text-center capitalize cursor-pointer ff-focus ${
                        imageTab === tabKey
                          ? 'bg-white dark:bg-[#23332B] text-emerald-800 dark:text-emerald-200 shadow-xs'
                          : 'text-stone-500 dark:text-stone-400 hover:text-stone-900'
                      }`}
                    >
                      {tabKey === 'url' ? 'URL' : tabKey}
                    </button>
                  ))}
                </div>

                {imageTab === 'upload' && (
                  <label className="flex items-center justify-center gap-1.5 py-2.5 px-3 border border-dashed border-emerald-600 rounded-xl cursor-pointer hover:bg-emerald-50/50 transition text-center">
                    <Camera className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-200">
                      Choose Photo from Device
                    </span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageFileUpload} />
                  </label>
                )}

                {imageTab === 'url' && (
                  <input
                    type="url"
                    aria-label="Produce image URL"
                    value={newImage}
                    onChange={(e) => setNewImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="ff-inset-input w-full min-w-0 px-3 py-2 rounded-xl text-[11px] font-mono"
                  />
                )}
              </div>
            </div>

            {imageTab === 'presets' && (
              <div className="pt-1 min-w-0 max-w-full">
                <span className="text-[10px] text-stone-500 dark:text-stone-400 font-semibold block mb-1.5">
                  Quick Pick Popular Farm Items:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1.5 max-h-36 overflow-y-auto overflow-x-hidden pr-1 min-w-0 max-w-full">
                  {PRODUCE_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setNewImage(preset.image)}
                      className={`flex items-center gap-1.5 p-1.5 rounded-xl border text-left transition min-w-0 max-w-full cursor-pointer ff-focus ${
                        newImage === preset.image
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 font-semibold text-emerald-800 dark:text-emerald-200'
                          : 'border-stone-200/80 dark:border-emerald-950/60 hover:bg-stone-50 dark:hover:bg-[#1F2D25] text-stone-800 dark:text-stone-200'
                      }`}
                    >
                      <img
                        src={preset.image}
                        alt={preset.label}
                        className="w-6 h-6 rounded-md object-cover shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <span className="text-[10px] truncate leading-tight flex-1 min-w-0">
                        {preset.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="ff-raised-sm w-full min-w-0 p-3.5 rounded-2xl space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-1.5">
              <label htmlFor="lot-stock-input" className="font-semibold text-stone-800 dark:text-stone-200">
                Stock Quantity ({newUnit}) *
              </label>
              {harvestMode === 'update_existing' && (
                <div className="flex gap-1.5 flex-wrap shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuantityMode('manual_total')}
                    className={`px-3 py-1 rounded-full text-[10px] font-semibold transition whitespace-nowrap cursor-pointer ff-focus ${
                      quantityMode === 'manual_total' ? 'ff-btn-green' : 'ff-btn-surface'
                    }`}
                  >
                    Set Exact Total
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuantityMode('add_harvest')}
                    className={`px-3 py-1 rounded-full text-[10px] font-semibold transition whitespace-nowrap cursor-pointer ff-focus ${
                      quantityMode === 'add_harvest' ? 'ff-btn-green' : 'ff-btn-surface'
                    }`}
                  >
                    + Add To Stock
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 min-w-0">
              <input
                id="lot-stock-input"
                type="number"
                required
                min="0"
                value={newStockKg}
                onChange={(e) => setNewStockKg(e.target.value)}
                placeholder="Enter quantity"
                className="ff-inset-input flex-1 min-w-0 min-h-[42px] px-3.5 py-2 rounded-xl font-semibold text-sm tabular-nums"
              />
              <span className="font-semibold text-xs text-emerald-800 dark:text-emerald-200 px-3 py-2 bg-emerald-50 dark:bg-emerald-950/60 rounded-full shrink-0">
                {newUnit}
              </span>
            </div>

            {harvestMode === 'update_existing' && quantityMode === 'add_harvest' && currentProd && (
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold tabular-nums">
                Current stock: {currentProd.currentStockKg} {newUnit}. Adding {newStockKg || 0} will make new total:{' '}
                {currentProd.currentStockKg + (Number(newStockKg) || 0)} {newUnit}.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-1.5 pt-1 min-w-0 max-w-full tabular-nums">
              <span className="text-[10px] text-stone-500 font-bold mr-1 shrink-0">Quick:</span>
              {[10, 25, 50, 100].map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => setNewStockKg(String((Number(newStockKg) || 0) + step))}
                  className="ff-btn-surface ff-focus px-3 py-1.5 rounded-full font-semibold text-[11px] shrink-0 cursor-pointer"
                >
                  +{step}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setNewStockKg('0')}
                className="ff-focus px-3 py-1.5 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200/80 rounded-full font-semibold text-[11px] sm:ml-auto shrink-0 cursor-pointer"
              >
                Clear (0)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full min-w-0 tabular-nums">
            <div className="min-w-0">
              <label htmlFor="lot-farmer-price" className="font-semibold text-stone-800 dark:text-stone-200 block mb-1">
                Farmer Price (₹) *
              </label>
              <input
                id="lot-farmer-price"
                type="number"
                required
                min="1"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="ff-inset-input w-full min-w-0 min-h-[42px] px-3.5 py-2 rounded-xl font-semibold"
              />
            </div>

            <div className="min-w-0">
              <label htmlFor="lot-market-price" className="font-semibold text-stone-800 dark:text-stone-200 block mb-1">
                Market Price (₹)
              </label>
              <input
                id="lot-market-price"
                type="number"
                min="1"
                value={newMarketPrice}
                onChange={(e) => setNewMarketPrice(e.target.value)}
                className="ff-inset-input w-full min-w-0 min-h-[42px] px-3.5 py-2 rounded-xl font-semibold"
              />
            </div>

            <div className="min-w-0">
              <label htmlFor="lot-unit" className="font-semibold text-stone-800 dark:text-stone-200 block mb-1">
                Unit
              </label>
              <select
                id="lot-unit"
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value as ProduceItem['unit'])}
                className="ff-inset-input w-full min-w-0 min-h-[42px] px-3.5 py-2 rounded-xl font-semibold"
              >
                <option value="kg">kg</option>
                <option value="500g">500g</option>
                <option value="250g">250g</option>
                <option value="bunch">bunch</option>
                <option value="box">box</option>
                <option value="pack">pack</option>
                <option value="piece">piece</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full min-w-0">
            <div className="min-w-0">
              <label htmlFor="lot-category" className="font-semibold text-stone-800 dark:text-stone-200 block mb-1">
                Category
              </label>
              <select
                id="lot-category"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as ProduceItem['category'])}
                className="ff-inset-input w-full min-w-0 min-h-[42px] px-3.5 py-2 rounded-xl font-semibold"
              >
                <option value="vegetables">Fresh Vegetables</option>
                <option value="fruits">Crisp Fruits</option>
                <option value="leafy">Leafy Greens</option>
                <option value="roots">Roots &amp; Tubers</option>
                <option value="staples">Daily Staples</option>
                <option value="bundles">Farm Bundles</option>
              </select>
            </div>

            <div className="min-w-0">
              <label htmlFor="lot-shelf-life" className="font-semibold text-stone-800 dark:text-stone-200 block mb-1">
                Shelf Life (Days)
              </label>
              <input
                id="lot-shelf-life"
                type="number"
                min="1"
                value={newShelfLife}
                onChange={(e) => setNewShelfLife(e.target.value)}
                className="ff-inset-input w-full min-w-0 min-h-[42px] px-3.5 py-2 rounded-xl font-semibold tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1 min-w-0 max-w-full">
            <label className="flex items-center gap-2 cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={newIsOrganic}
                onChange={(e) => setNewIsOrganic(e.target.checked)}
                className="w-4 h-4 rounded accent-emerald-700"
              />
              <span className="font-semibold text-xs text-stone-800 dark:text-stone-200 whitespace-nowrap">
                100% Organic Certified
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={newPesticideFree}
                onChange={(e) => setNewPesticideFree(e.target.checked)}
                className="w-4 h-4 rounded accent-emerald-700"
              />
              <span className="font-semibold text-xs text-stone-800 dark:text-stone-200 whitespace-nowrap">
                Pesticide Free
              </span>
            </label>
          </div>

          <div className="pt-3 border-t border-stone-200/80 dark:border-emerald-950/60 flex flex-wrap sm:flex-nowrap justify-end gap-2.5 min-w-0 max-w-full">
            <button
              type="button"
              onClick={onClose}
              className="ff-btn-surface ff-focus w-full sm:w-auto min-h-[42px] px-5 rounded-full font-semibold text-center cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="ff-btn-green ff-focus w-full sm:w-auto min-h-[42px] px-5 rounded-full font-semibold flex items-center justify-center gap-1.5 min-w-0 cursor-pointer"
            >
              {harvestMode === 'update_existing' ? (
                <>
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">Save Changes &amp; Update Stock</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">Publish New Produce Lot</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
