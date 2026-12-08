import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  X,
  ArrowLeft,
  AlertCircle,
  Leaf,
  ShieldCheck,
  MapPin,
  Clock,
  QrCode,
  Plus,
  Minus,
  Sparkles,
  Activity,
  CheckCircle2,
  Send,
  Bot,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useSwipeGesture } from '../lib/useSwipeGesture';
import { useBodyScrollLock } from '../lib/useBodyScrollLock';
import { sanitizePII } from '../utils/piiSanitizer';
import { PrivacyShieldBadge } from './PrivacyShieldBadge';
import { generateLocalAiAdvice, validateAiAdviceResponse } from '../utils/localFallback';
import { formatInr } from '../utils/pricing';

/**
 * Produce traceability, nutrition, AI Chef/Storage Advisor, and customer reviews modal.
 * Uses AbortController request cancellation, deterministic offline AI fallback, and PII masking.
 */
export const ProduceDetailModal: React.FC = () => {
  const {
    selectedProduceDetail,
    setSelectedProduceDetail,
    addToCart,
    cart,
    updateCartQuantity,
    reviews,
    addReview,
    openComplaintModal,
    t,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'nutrition' | 'reviews' | 'ai_recipe'>('overview');
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [imgError, setImgError] = useState(false);

  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [isReviewSubmitted, setIsReviewSubmitted] = useState(false);

  const aiAbortRef = useRef<AbortController | null>(null);
  const reviewPiiResult = useMemo(() => sanitizePII(newComment), [newComment]);

  const swipeHandlers = useSwipeGesture({
    onSwipeRight: () => setSelectedProduceDetail(null),
    onSwipeDown: () => setSelectedProduceDetail(null),
  });

  useBodyScrollLock(Boolean(selectedProduceDetail));

  useEffect(() => {
    setAiAdvice(null);
    setActiveTab('overview');
    setImgError(false);
    return () => {
      aiAbortRef.current?.abort();
    };
  }, [selectedProduceDetail?.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedProduceDetail) {
        setSelectedProduceDetail(null);
      }
    };
    if (selectedProduceDetail) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProduceDetail, setSelectedProduceDetail]);

  if (!selectedProduceDetail) return null;

  const produce = selectedProduceDetail;
  const cartItem = cart.find((item) => item.produce.id === produce.id);
  const qtyInCart = cartItem?.quantity || 0;
  const itemReviews = reviews.filter((r) => r.produceId === produce.id);

  const fetchAiAdvice = async (type: 'freshness' | 'recipes') => {
    aiAbortRef.current?.abort();
    const controller = new AbortController();
    aiAbortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);

    setIsAiLoading(true);
    try {
      const sanitizedQuery = sanitizePII(
        `Best farm-to-table storage and cooking methods for ${produce.name} with nutritional facts: ${produce.nutritionalFacts.vitamins}`
      ).sanitizedText;

      const res = await fetch('/api/ai/advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, produceName: produce.name, query: sanitizedQuery }),
        signal: controller.signal,
      });
      const data: unknown = res.ok ? await res.json() : null;
      const validated = validateAiAdviceResponse(data);
      setAiAdvice(
        validated ? validated.advice : generateLocalAiAdvice(type, produce.name, sanitizedQuery).advice
      );
    } catch {
      if (!controller.signal.aborted || aiAbortRef.current === controller) {
        setAiAdvice(generateLocalAiAdvice(type, produce.name, '').advice);
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (aiAbortRef.current === controller) {
        setIsAiLoading(false);
      }
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    void addReview({
      produceId: produce.id,
      produceName: produce.name,
      rating: newRating,
      freshnessScore: newRating,
      comment: reviewPiiResult.sanitizedText,
    });
    setNewComment('');
    setIsReviewSubmitted(true);
    window.setTimeout(() => setIsReviewSubmitted(false), 3000);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setSelectedProduceDetail(null);
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-stone-900/40 backdrop-blur-sm animate-in fade-in overscroll-contain touch-none"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="produce-detail-title"
        {...swipeHandlers}
        className="ff-raised w-full max-w-3xl max-h-[92vh] rounded-2xl overflow-hidden flex flex-col transition-all overscroll-contain"
      >
        <div className="relative h-56 sm:h-72 w-full overflow-hidden bg-emerald-50 dark:bg-[#111A15] shrink-0">
          {!imgError && produce.image ? (
            <img
              src={produce.image}
              alt={`${produce.name} harvested at ${produce.farmName}`}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-emerald-800 via-emerald-700 to-amber-700 flex items-center justify-center">
              <span className="font-display font-bold text-4xl text-white/90">{produce.name.charAt(0)}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-stone-900/85 via-stone-900/35 to-transparent" />

          <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-20">
            <button
              type="button"
              onClick={() => setSelectedProduceDetail(null)}
              aria-label="Go back to catalog"
              className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-stone-900/70 hover:bg-stone-900 text-white text-xs font-semibold transition flex items-center gap-1.5 backdrop-blur-md shadow-sm cursor-pointer ff-focus"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedProduceDetail(null)}
              aria-label="Close produce details"
              className="w-9 h-9 rounded-full bg-stone-900/70 hover:bg-stone-900 text-white flex items-center justify-center transition backdrop-blur-md shadow-sm cursor-pointer ff-focus"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="absolute top-16 left-4 flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-white/95 text-emerald-800 backdrop-blur-sm flex items-center gap-1 shadow-xs">
              <ShieldCheck className="w-3 h-3 text-emerald-700" aria-hidden="true" />
              0% Chem Residue
            </span>
            <span className="px-3 py-1 rounded-full text-[11px] font-semibold ff-btn-amber flex items-center gap-1">
              <Leaf className="w-3 h-3" aria-hidden="true" />
              {produce.grade}
            </span>
          </div>

          <div className="absolute bottom-4 left-5 right-5 text-white">
            <div className="flex items-center gap-2 text-xs text-emerald-100 font-medium mb-1 flex-wrap tabular-nums">
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{produce.farmLocation}</span>
              <span aria-hidden="true">·</span>
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Harvested: {produce.harvestDate}</span>
            </div>
            <h2 id="produce-detail-title" className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {produce.name}
            </h2>
            <p className="text-xs text-emerald-100 font-mono mt-0.5">Verified Batch Lot: #{produce.lotNumber}</p>
          </div>
        </div>

        <div className="px-4 sm:px-6 pt-3.5 pb-2 shrink-0 overflow-x-auto scrollbar-none">
          <div
            role="tablist"
            aria-label="Produce details sections"
            className="ff-inset p-1 rounded-full inline-flex items-center gap-1 text-xs font-semibold min-w-max"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'overview'}
              onClick={() => setActiveTab('overview')}
              className={`min-h-[36px] px-4 py-1.5 rounded-full transition whitespace-nowrap cursor-pointer ff-focus ${
                activeTab === 'overview'
                  ? 'bg-white dark:bg-[#23332B] text-emerald-800 dark:text-emerald-200 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
            >
              Overview &amp; Traceability
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'nutrition'}
              onClick={() => setActiveTab('nutrition')}
              className={`min-h-[36px] px-4 py-1.5 rounded-full transition whitespace-nowrap cursor-pointer ff-focus ${
                activeTab === 'nutrition'
                  ? 'bg-white dark:bg-[#23332B] text-emerald-800 dark:text-emerald-200 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
            >
              Nutrition &amp; Shelf-Life
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'ai_recipe'}
              onClick={() => {
                setActiveTab('ai_recipe');
                if (!aiAdvice) void fetchAiAdvice('recipes');
              }}
              className={`min-h-[36px] px-4 py-1.5 rounded-full transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ff-focus ${
                activeTab === 'ai_recipe'
                  ? 'bg-white dark:bg-[#23332B] text-emerald-800 dark:text-emerald-200 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
              <span>AI Chef &amp; Storage</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'reviews'}
              onClick={() => setActiveTab('reviews')}
              className={`min-h-[36px] px-4 py-1.5 rounded-full transition flex items-center gap-1 whitespace-nowrap cursor-pointer ff-focus tabular-nums ${
                activeTab === 'reviews'
                  ? 'bg-white dark:bg-[#23332B] text-emerald-800 dark:text-emerald-200 shadow-xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
            >
              <span>
                {t('reviews')} ({itemReviews.length})
              </span>
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0 space-y-4 overscroll-contain touch-pan-y">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-[11px] uppercase font-bold text-stone-500 tracking-wider mb-1">
                  Produce Story &amp; Farm Origin
                </h4>
                <p className="text-sm text-stone-800 dark:text-stone-200 leading-relaxed">{produce.description}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="ff-raised-sm p-4 rounded-2xl">
                  <div className="text-[10px] uppercase font-bold text-stone-500">Farm Collective</div>
                  <div className="font-display font-bold text-sm text-stone-900 dark:text-stone-100 mt-0.5">
                    {produce.farmName}
                  </div>
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold mt-1">
                    {produce.farmLocation}
                  </div>
                </div>

                <div className="ff-raised-sm p-4 rounded-2xl">
                  <div className="text-[10px] uppercase font-bold text-stone-500">Batch Traceability</div>
                  <div className="font-display font-bold text-sm text-stone-900 dark:text-stone-100 mt-0.5 tabular-nums">
                    {produce.lotNumber}
                  </div>
                  <div className="text-[11px] text-stone-500 mt-1 flex items-center gap-1 font-medium">
                    <QrCode className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    QR Lab Certified
                  </div>
                </div>

                <div className="ff-raised-sm p-4 rounded-2xl">
                  <div className="text-[10px] uppercase font-bold text-stone-500">Peak Freshness</div>
                  <div className="font-display font-bold text-sm text-stone-900 dark:text-stone-100 mt-0.5 tabular-nums">
                    {produce.shelfLifeDays} Days
                  </div>
                  <div className="text-[11px] text-stone-500 mt-1 font-medium">Direct morning harvest</div>
                </div>
              </div>

              <div className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 p-4 rounded-2xl text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-3">
                <Leaf className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <span className="font-bold block mb-0.5">Recommended Zero-Waste Storage:</span>
                  <span>{produce.storageTip}</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'nutrition' && (
            <div className="space-y-4">
              <h4 className="text-[11px] uppercase font-bold text-stone-500 tracking-wider">
                Laboratory Nutritional Breakdown
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                <div className="ff-raised-sm p-3.5 rounded-2xl text-center">
                  <span className="text-[10px] text-stone-500 uppercase font-bold block">Energy</span>
                  <span className="font-display text-base font-bold text-stone-900 dark:text-stone-100 mt-1 block">
                    {produce.nutritionalFacts.calories}
                  </span>
                </div>

                <div className="ff-raised-sm p-3.5 rounded-2xl text-center">
                  <span className="text-[10px] text-stone-500 uppercase font-bold block">Hydration</span>
                  <span className="font-display text-base font-bold text-emerald-700 dark:text-emerald-400 mt-1 block">
                    {produce.nutritionalFacts.waterContent}
                  </span>
                </div>

                <div className="ff-raised-sm p-3.5 rounded-2xl text-center">
                  <span className="text-[10px] text-stone-500 uppercase font-bold block">Fiber</span>
                  <span className="font-display text-base font-bold text-stone-900 dark:text-stone-100 mt-1 block">
                    {produce.nutritionalFacts.fiber}
                  </span>
                </div>

                <div className="ff-raised-sm p-3.5 rounded-2xl text-center">
                  <span className="text-[10px] text-stone-500 uppercase font-bold block">Key Vitamins</span>
                  <span className="text-xs font-bold text-amber-700 dark:text-amber-400 mt-1 block truncate">
                    {produce.nutritionalFacts.vitamins.split(',')[0]}
                  </span>
                </div>
              </div>

              <div className="p-4 ff-raised-sm rounded-2xl text-xs space-y-2">
                <div className="font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  Health &amp; Bioavailability:
                </div>
                <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
                  Full micronutrient content: {produce.nutritionalFacts.vitamins}. Because this produce was harvested within the last 12 hours, enzyme and polyphenol levels are up to 40% higher compared to cold-storage supermarket stock.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'ai_recipe' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  <Bot className="w-4 h-4" aria-hidden="true" />
                  <span>Farm Freshness &amp; Recipe AI</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void fetchAiAdvice('recipes')}
                    disabled={isAiLoading}
                    className="min-h-[36px] px-3.5 py-1.5 text-xs font-semibold rounded-full ff-btn-surface cursor-pointer ff-focus"
                  >
                    Recipe Pairing
                  </button>
                  <button
                    type="button"
                    onClick={() => void fetchAiAdvice('freshness')}
                    disabled={isAiLoading}
                    className="min-h-[36px] px-3.5 py-1.5 text-xs font-semibold rounded-full ff-btn-surface cursor-pointer ff-focus"
                  >
                    Storage Science
                  </button>
                </div>
              </div>

              {isAiLoading ? (
                <div role="status" aria-live="polite" className="py-8 text-center space-y-2">
                  <div className="w-6 h-6 border-2 border-emerald-700 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-xs text-stone-500">Consulting agronomist &amp; chef intelligence...</p>
                </div>
              ) : (
                <div
                  aria-live="polite"
                  className="ff-inset p-4 rounded-2xl text-xs text-stone-800 dark:text-stone-200 whitespace-pre-line leading-relaxed"
                >
                  {aiAdvice || generateLocalAiAdvice('recipes', produce.name, produce.storageTip).advice}
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <div className="space-y-3">
                {itemReviews.length === 0 ? (
                  <p className="text-xs text-stone-500 py-4 text-center">
                    No reviews yet for this lot. Be the first neighbor to review!
                  </p>
                ) : (
                  itemReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-3.5 rounded-2xl ff-raised-sm space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-xs text-stone-900 dark:text-stone-100">
                            {rev.authorName}
                          </span>
                          <span className="text-[10px] text-stone-500">{rev.societyName}</span>
                          {rev.verifiedBuyer && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                              Verified
                            </span>
                          )}
                        </div>
                        <div className="flex items-center text-amber-500 text-xs font-bold" aria-label={`${rev.rating} out of 5 stars`}>
                          {'★'.repeat(rev.rating)}
                        </div>
                      </div>
                      <p className="text-xs text-stone-700 dark:text-stone-300">{rev.comment}</p>
                      {rev.farmerReply && (
                        <div className="text-[11px] bg-emerald-50 dark:bg-emerald-950/50 p-2.5 rounded-xl text-emerald-900 dark:text-emerald-200 mt-1 border-l-3 border-emerald-600">
                          <span className="font-bold">Farmer Response:</span> {rev.farmerReply}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleReviewSubmit} className="pt-3 border-t border-stone-200/80 dark:border-emerald-950/60 space-y-2.5">
                <h5 className="font-display text-sm font-bold text-stone-900 dark:text-stone-100">
                  Add Your Society Review
                </h5>

                <div className="flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="text-stone-500 font-medium">Overall Rating:</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          aria-label={`Rate ${star} stars`}
                          onClick={() => setNewRating(star)}
                          className={`text-lg rounded cursor-pointer ff-focus ${
                            star <= newRating ? 'text-amber-500' : 'text-stone-300 dark:text-stone-700'
                          }`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="produce-review-comment" className="sr-only">
                    Write your review comment
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="produce-review-comment"
                      type="text"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="How was the freshness, taste, and packaging?"
                      className="flex-1 min-h-[42px] px-4 py-2 text-xs rounded-xl ff-inset-input font-medium"
                    />
                    <button
                      type="submit"
                      className="min-h-[42px] px-5 py-2 ff-btn-green font-semibold text-xs rounded-full flex items-center gap-1.5 cursor-pointer ff-focus"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      Post
                    </button>
                  </div>
                  <PrivacyShieldBadge result={reviewPiiResult} contextLabel="Review Comment" />
                </div>

                {isReviewSubmitted && (
                  <p role="status" aria-live="polite" className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Review published!
                  </p>
                )}
              </form>
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5 bg-stone-50/90 dark:bg-[#111A15] border-t border-stone-200/80 dark:border-emerald-950/60 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 shrink-0">
          <div className="flex items-center justify-between sm:block tabular-nums">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-stone-900 dark:text-stone-100">
                {formatInr(produce.pricePerUnit)}
              </span>
              <span className="text-xs sm:text-sm text-stone-400 line-through">
                {formatInr(produce.marketPrice)}
              </span>
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">(Per {produce.unit})</span>
            </div>
            <span className="text-[11px] text-stone-500 font-medium">Direct from farm · 100% Fresh</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => openComplaintModal({ produceName: produce.name })}
              className="min-h-[42px] px-3.5 py-2 rounded-full ff-btn-surface text-amber-700 dark:text-amber-400 text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer ff-focus"
              title="Report rotten or spoiled produce for instant replacement"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Report Issue</span>
              <span className="sm:hidden">Report</span>
            </button>

            {qtyInCart > 0 ? (
              <div className="flex-1 sm:flex-none flex items-center justify-between sm:justify-start gap-2 ff-inset rounded-full p-1 tabular-nums">
                <button
                  type="button"
                  aria-label={`Decrease quantity for ${produce.name}`}
                  onClick={() => updateCartQuantity(produce.id, qtyInCart - 1)}
                  className="w-9 h-9 rounded-full ff-btn-surface flex items-center justify-center font-bold shrink-0 cursor-pointer ff-focus"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-bold text-sm text-stone-900 dark:text-stone-100 px-2 whitespace-nowrap">
                  {qtyInCart} {produce.unit}
                </span>
                <button
                  type="button"
                  aria-label={`Increase quantity for ${produce.name}`}
                  onClick={() => updateCartQuantity(produce.id, qtyInCart + 1)}
                  className="w-9 h-9 rounded-full ff-btn-green flex items-center justify-center font-bold shrink-0 cursor-pointer ff-focus"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => addToCart(produce, 1)}
                className="flex-1 sm:flex-none min-h-[42px] px-6 py-2.5 rounded-full ff-btn-green font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ff-focus"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t('add_to_cart')}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
