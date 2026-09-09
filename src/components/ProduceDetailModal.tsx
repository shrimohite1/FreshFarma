import React, { useState, useEffect } from 'react';
import { 
  X, 
  ArrowLeft,
  AlertCircle,
  Leaf, 
  ShieldCheck, 
  MapPin, 
  Clock, 
  QrCode, 
  Star, 
  Plus, 
  Minus, 
  Sparkles, 
  ChefHat, 
  Activity, 
  MessageSquare, 
  CheckCircle2, 
  Send,
  Bot
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useSwipeGesture } from '../lib/useSwipeGesture';
import { useBodyScrollLock } from '../lib/useBodyScrollLock';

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

  // Review Form state
  const [newRating, setNewRating] = useState(5);
  const [newFreshness, setNewFreshness] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [isReviewSubmitted, setIsReviewSubmitted] = useState(false);

  const swipeHandlers = useSwipeGesture({
    onSwipeRight: () => setSelectedProduceDetail(null),
    onSwipeDown: () => setSelectedProduceDetail(null),
  });

  // Lock background scroll when produce detail modal is open
  useBodyScrollLock(Boolean(selectedProduceDetail));

  // ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedProduceDetail) {
        setSelectedProduceDetail(null);
      }
    };
    if (selectedProduceDetail) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedProduceDetail, setSelectedProduceDetail]);

  if (!selectedProduceDetail) return null;

  const produce = selectedProduceDetail;
  const cartItem = cart.find(item => item.produce.id === produce.id);
  const qtyInCart = cartItem?.quantity || 0;

  const itemReviews = reviews.filter(r => r.produceId === produce.id);

  const fetchAiAdvice = async (type: 'freshness' | 'recipes') => {
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/ai/advice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          produceName: produce.name,
          query: `Best farm-to-table storage and cooking methods for ${produce.name} with nutritional facts: ${produce.nutritionalFacts.vitamins}`,
        }),
      });
      const data = await res.json();
      setAiAdvice(data.advice || 'Fresh harvest recommendation ready.');
    } catch {
      setAiAdvice(`🌿 Storage Tip: Store ${produce.name} in breathable packaging in the crisper drawer to retain hydration for ${produce.shelfLifeDays} days.`);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    addReview({
      produceId: produce.id,
      produceName: produce.name,
      rating: newRating,
      freshnessScore: newFreshness,
      comment: newComment,
    });
    setNewComment('');
    setIsReviewSubmitted(true);
    setTimeout(() => setIsReviewSubmitted(false), 3000);
  };

  return (
    <div 
      onClick={(e) => {
        if (e.target === e.currentTarget) setSelectedProduceDetail(null);
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in overscroll-contain touch-none"
    >
      <div 
        {...swipeHandlers}
        className="bg-white dark:bg-[#242422] w-full max-w-3xl max-h-[92vh] rounded-2xl overflow-hidden shadow-2xl border border-[#E0E0D8] dark:border-[#383834] flex flex-col transition-all overscroll-contain"
      >
        
        {/* Header with Close & Back navigation */}
        <div className="relative h-56 sm:h-72 w-full overflow-hidden bg-[#F5F5F0] dark:bg-[#2D2D2A] shrink-0">
          <img
            src={produce.image}
            alt={produce.name}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1E1E1C] via-[#1E1E1C]/40 to-transparent" />

          {/* Top navigation row: Back button on left, Close on right */}
          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between z-20">
            <button
              onClick={() => setSelectedProduceDetail(null)}
              className="px-3 py-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white text-xs font-bold transition flex items-center gap-1.5 backdrop-blur-md shadow-md border border-white/20 active:scale-95"
              title="Go back to catalog"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            <button
              onClick={() => setSelectedProduceDetail(null)}
              className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition backdrop-blur-md shadow-md border border-white/20"
              title="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Badging underneath navigation */}
          <div className="absolute top-14 left-3.5 flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-bold bg-[#5A5A40]/90 text-white backdrop-blur-md flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              0% Chem Residue
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-bold bg-[#8C4E34]/90 text-white backdrop-blur-md flex items-center gap-1">
              <Leaf className="w-3 h-3" />
              {produce.grade}
            </span>
          </div>

          {/* Bottom Title Bar */}
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="flex items-center gap-2 text-xs text-[#EAEAE0] font-semibold mb-1">
              <MapPin className="w-3.5 h-3.5 text-[#C5C5B0]" />
              <span>{produce.farmLocation}</span>
              <span>•</span>
              <Clock className="w-3.5 h-3.5 text-[#C5C5B0]" />
              <span>Harvested: {produce.harvestDate}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {produce.name}
            </h2>
            <p className="text-xs text-[#C5C5B0] font-mono mt-0.5">
              Verified Batch Lot: #{produce.lotNumber}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-[#EAEAE0] dark:border-[#383834] text-xs font-semibold text-[#707068] dark:text-zinc-400 shrink-0 overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-3 border-b-2 transition whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-[#5A5A40] text-[#5A5A40] dark:text-[#F5F5F0] font-bold'
                : 'border-transparent hover:text-[#2D2D2A] dark:hover:text-zinc-200'
            }`}
          >
            Overview & Traceability
          </button>
          <button
            onClick={() => setActiveTab('nutrition')}
            className={`pb-3 border-b-2 transition whitespace-nowrap ${
              activeTab === 'nutrition'
                ? 'border-[#5A5A40] text-[#5A5A40] dark:text-[#F5F5F0] font-bold'
                : 'border-transparent hover:text-[#2D2D2A] dark:hover:text-zinc-200'
            }`}
          >
            Nutritional Facts & Shelf-Life
          </button>
          <button
            onClick={() => {
              setActiveTab('ai_recipe');
              if (!aiAdvice) fetchAiAdvice('recipes');
            }}
            className={`pb-3 border-b-2 transition flex items-center gap-1 whitespace-nowrap ${
              activeTab === 'ai_recipe'
                ? 'border-[#5A5A40] text-[#5A5A40] dark:text-[#F5F5F0] font-bold'
                : 'border-transparent hover:text-[#2D2D2A] dark:hover:text-zinc-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#8C4E34] shrink-0" />
            <span>AI Chef & Storage</span>
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`pb-3 border-b-2 transition flex items-center gap-1 whitespace-nowrap ${
              activeTab === 'reviews'
                ? 'border-[#5A5A40] text-[#5A5A40] dark:text-[#F5F5F0] font-bold'
                : 'border-transparent hover:text-[#2D2D2A] dark:hover:text-zinc-200'
            }`}
          >
            <span>{t('customer_reviews')} ({itemReviews.length})</span>
          </button>
        </div>

        {/* Scrollable Tab Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0 space-y-4 overscroll-contain touch-pan-y">
          
          {/* Tab 1: Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-xs uppercase font-bold text-[#707068] tracking-wider mb-1">
                  Produce Story & Farm Origin
                </h4>
                <p className="text-sm text-[#2D2D2A] dark:text-zinc-300 leading-relaxed">
                  {produce.description}
                </p>
              </div>

              {/* Traceability Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="bg-[#FBFBFA] dark:bg-[#2D2D2A] p-3.5 rounded-xl border border-[#E0E0D8] dark:border-[#383834]">
                  <div className="text-[10px] uppercase font-bold text-[#707068]">Farm Collective</div>
                  <div className="font-bold text-sm text-[#2D2D2A] dark:text-white mt-0.5">{produce.farmName}</div>
                  <div className="text-[11px] text-[#5A5A40] dark:text-[#C5C5B0] mt-1">{produce.farmLocation}</div>
                </div>

                <div className="bg-[#FBFBFA] dark:bg-[#2D2D2A] p-3.5 rounded-xl border border-[#E0E0D8] dark:border-[#383834]">
                  <div className="text-[10px] uppercase font-bold text-[#707068]">Batch Traceability</div>
                  <div className="font-bold text-sm text-[#2D2D2A] dark:text-white mt-0.5">{produce.lotNumber}</div>
                  <div className="text-[11px] text-[#707068] dark:text-zinc-400 mt-1 flex items-center gap-1">
                    <QrCode className="w-3.5 h-3.5 text-[#5A5A40]" />
                    QR Lab Certified
                  </div>
                </div>

                <div className="bg-[#FBFBFA] dark:bg-[#2D2D2A] p-3.5 rounded-xl border border-[#E0E0D8] dark:border-[#383834]">
                  <div className="text-[10px] uppercase font-bold text-[#707068]">Peak Freshness</div>
                  <div className="font-bold text-sm text-[#2D2D2A] dark:text-white mt-0.5">{produce.shelfLifeDays} Days</div>
                  <div className="text-[11px] text-[#707068] dark:text-zinc-400 mt-1">Direct morning harvest</div>
                </div>
              </div>

              {/* Storage Tip */}
              <div className="bg-[#5A5A40]/10 dark:bg-[#5A5A40]/20 border border-[#5A5A40]/20 p-4 rounded-xl text-xs text-[#2D2D2A] dark:text-[#EAEAE0] flex items-start gap-3">
                <Leaf className="w-5 h-5 text-[#5A5A40] dark:text-[#C5C5B0] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block mb-0.5">Recommended Zero-Waste Storage:</span>
                  <span>{produce.storageTip}</span>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Nutrition */}
          {activeTab === 'nutrition' && (
            <div className="space-y-4">
              <h4 className="text-xs uppercase font-bold text-[#707068] tracking-wider">
                Laboratory Nutritional Breakdown
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-[#FBFBFA] dark:bg-[#2D2D2A] p-3 rounded-xl border border-[#E0E0D8] dark:border-[#383834] text-center">
                  <span className="text-[10px] text-[#707068] uppercase font-bold block">Energy</span>
                  <span className="text-base font-bold text-[#2D2D2A] dark:text-white mt-1 block">
                    {produce.nutritionalFacts.calories}
                  </span>
                </div>

                <div className="bg-[#FBFBFA] dark:bg-[#2D2D2A] p-3 rounded-xl border border-[#E0E0D8] dark:border-[#383834] text-center">
                  <span className="text-[10px] text-[#707068] uppercase font-bold block">Hydration</span>
                  <span className="text-base font-bold text-[#5A5A40] dark:text-[#C5C5B0] mt-1 block">
                    {produce.nutritionalFacts.waterContent}
                  </span>
                </div>

                <div className="bg-[#FBFBFA] dark:bg-[#2D2D2A] p-3 rounded-xl border border-[#E0E0D8] dark:border-[#383834] text-center">
                  <span className="text-[10px] text-[#707068] uppercase font-bold block">Fiber</span>
                  <span className="text-base font-bold text-[#2D2D2A] dark:text-white mt-1 block">
                    {produce.nutritionalFacts.fiber}
                  </span>
                </div>

                <div className="bg-[#FBFBFA] dark:bg-[#2D2D2A] p-3 rounded-xl border border-[#E0E0D8] dark:border-[#383834] text-center">
                  <span className="text-[10px] text-[#707068] uppercase font-bold block">Key Vitamins</span>
                  <span className="text-xs font-bold text-[#2D2D2A] dark:text-white mt-1 block truncate">
                    {produce.nutritionalFacts.vitamins.split(',')[0]}
                  </span>
                </div>
              </div>

              <div className="p-4 bg-[#FBFBFA] dark:bg-[#2D2D2A] rounded-xl text-xs space-y-2 border border-[#E0E0D8] dark:border-[#383834]">
                <div className="font-bold text-[#2D2D2A] dark:text-white flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-[#5A5A40]" />
                  Health & Bioavailability:
                </div>
                <p className="text-[#707068] dark:text-zinc-300">
                  Full micronutrient content: {produce.nutritionalFacts.vitamins}. Because this produce was harvested within the last 12 hours, enzyme and polyphenol levels are up to 40% higher compared to cold-storage supermarket stock.
                </p>
              </div>
            </div>
          )}

          {/* Tab 3: AI Chef & Storage Advisor */}
          {activeTab === 'ai_recipe' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-[#5A5A40] dark:text-[#C5C5B0]">
                  <Bot className="w-4 h-4 text-[#5A5A40]" />
                  <span>Gemini Farm Freshness & Recipe AI</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => fetchAiAdvice('recipes')}
                    disabled={isAiLoading}
                    className="px-3 py-1 text-xs font-semibold rounded-lg bg-[#5A5A40]/10 text-[#5A5A40] dark:text-[#EAEAE0] hover:bg-[#5A5A40]/20 transition"
                  >
                    🥗 Recipe Pairing
                  </button>
                  <button
                    onClick={() => fetchAiAdvice('freshness')}
                    disabled={isAiLoading}
                    className="px-3 py-1 text-xs font-semibold rounded-lg bg-[#5A5A40]/10 text-[#5A5A40] dark:text-[#EAEAE0] hover:bg-[#5A5A40]/20 transition"
                  >
                    🌿 Storage Science
                  </button>
                </div>
              </div>

              {isAiLoading ? (
                <div className="py-8 text-center space-y-2">
                  <div className="w-6 h-6 border-2 border-[#5A5A40] border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-xs text-[#707068]">Consulting agronomist & chef intelligence...</p>
                </div>
              ) : (
                <div className="bg-[#FBFBFA] dark:bg-[#2D2D2A] p-4 rounded-xl border border-[#E0E0D8] dark:border-[#383834] text-xs text-[#2D2D2A] dark:text-zinc-200 whitespace-pre-line leading-relaxed font-sans">
                  {aiAdvice || `🌿 AI Tip: Slice ${produce.name} fresh for salads or lightly saute to preserve heat-sensitive Vitamin C.`}
                </div>
              )}
            </div>
          )}

          {/* Tab 4: Reviews */}
          {activeTab === 'reviews' && (
            <div className="space-y-4">
              
              {/* Reviews List */}
              <div className="space-y-3">
                {itemReviews.length === 0 ? (
                  <p className="text-xs text-[#707068] py-4 text-center">
                    No reviews yet for this lot. Be the first neighbor to review!
                  </p>
                ) : (
                  itemReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-3.5 rounded-xl bg-[#FBFBFA] dark:bg-[#2D2D2A] border border-[#E0E0D8] dark:border-[#383834] space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-[#2D2D2A] dark:text-white">
                            {rev.authorName}
                          </span>
                          <span className="text-[10px] text-[#707068]">{rev.societyName}</span>
                          {rev.verifiedBuyer && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#5A5A40]/10 text-[#5A5A40] dark:text-[#C5C5B0]">
                              Verified
                            </span>
                          )}
                        </div>
                        <div className="flex items-center text-[#8C4E34] text-xs font-bold">
                          {'★'.repeat(rev.rating)}
                        </div>
                      </div>
                      <p className="text-xs text-[#2D2D2A] dark:text-zinc-300">{rev.comment}</p>
                      {rev.farmerReply && (
                        <div className="text-[11px] bg-[#5A5A40]/10 p-2 rounded-lg text-[#2D2D2A] dark:text-[#EAEAE0] mt-1 border-l-2 border-[#5A5A40]">
                          <span className="font-bold">Farmer Response:</span> {rev.farmerReply}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Add Review Form */}
              <form onSubmit={handleReviewSubmit} className="pt-3 border-t border-[#EAEAE0] dark:border-[#383834] space-y-2.5">
                <h5 className="text-xs font-bold text-[#2D2D2A] dark:text-white">
                  Add Your Society Review
                </h5>

                <div className="flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-1">
                    <span className="text-[#707068]">Overall Rating:</span>
                    <div className="flex gap-1 cursor-pointer">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setNewRating(star)}
                          className={`text-base ${star <= newRating ? 'text-[#8C4E34]' : 'text-zinc-300 dark:text-zinc-700'}`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="How was the freshness, taste, and packaging?"
                    className="flex-1 px-3 py-2 text-xs rounded-xl bg-[#FBFBFA] dark:bg-[#2D2D2A] border border-[#E0E0D8] dark:border-[#383834] focus:outline-none focus:border-[#5A5A40] text-[#2D2D2A] dark:text-white"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#5A5A40] text-white font-bold text-xs rounded-xl hover:bg-[#484833] transition flex items-center gap-1"
                  >
                    <Send className="w-3 h-3" />
                    Post
                  </button>
                </div>

                {isReviewSubmitted && (
                  <p className="text-xs text-[#5A5A40] dark:text-[#C5C5B0] font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Review published!
                  </p>
                )}
              </form>

            </div>
          )}

        </div>

        {/* Footer with Price and Add-to-Cart */}
        <div className="p-3 sm:p-6 bg-[#F5F5F0] dark:bg-[#1E1E1C] border-t border-[#EAEAE0] dark:border-[#383834] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 shrink-0">
          <div className="flex items-center justify-between sm:block">
            <div className="flex items-baseline gap-2">
              <span className="text-xl sm:text-2xl font-black text-[#2D2D2A] dark:text-white">
                ₹{produce.pricePerUnit}
              </span>
              <span className="text-xs sm:text-sm text-[#707068] line-through">
                ₹{produce.marketPrice}
              </span>
              <span className="text-xs font-bold text-[#5A5A40] dark:text-[#C5C5B0]">
                (Per {produce.unit})
              </span>
            </div>
            <span className="text-[10px] sm:text-[11px] text-[#707068]">
              Direct from farm • 100% Fresh
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                openComplaintModal({ produceName: produce.name });
              }}
              className="px-2.5 sm:px-3 py-2 rounded-xl border border-[#8C4E34]/30 hover:bg-[#8C4E34]/10 text-[#8C4E34] text-xs font-bold transition flex items-center justify-center gap-1.5 shrink-0"
              title="Report rotten or spoiled produce for instant replacement"
            >
              <AlertCircle className="w-3.5 h-3.5 text-[#8C4E34] shrink-0" />
              <span className="hidden sm:inline">Report Rotten Item</span>
              <span className="sm:hidden">Report Rotten</span>
            </button>

            {/* Stepper or Add button */}
            {qtyInCart > 0 ? (
              <div className="flex-1 sm:flex-none flex items-center justify-between sm:justify-start gap-2 sm:gap-3 bg-[#EAEAE0] dark:bg-[#2D2D2A] border border-[#E0E0D8] dark:border-[#383834] rounded-xl p-1 sm:p-1.5">
                <button
                  type="button"
                  onClick={() => updateCartQuantity(produce.id, qtyInCart - 1)}
                  className="w-8 h-8 rounded-lg bg-white dark:bg-[#242422] text-[#2D2D2A] dark:text-zinc-200 flex items-center justify-center font-bold hover:bg-[#F5F5F0] shadow-sm shrink-0"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-bold text-sm text-[#2D2D2A] dark:text-[#F5F5F0] px-2 whitespace-nowrap">
                  {qtyInCart} {produce.unit}
                </span>
                <button
                  type="button"
                  onClick={() => updateCartQuantity(produce.id, qtyInCart + 1)}
                  className="w-8 h-8 rounded-lg bg-[#5A5A40] text-white flex items-center justify-center font-bold hover:bg-[#484833] shadow-sm shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => addToCart(produce, 1)}
                className="flex-1 sm:flex-none px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-[#5A5A40] hover:bg-[#484833] text-white font-bold text-xs sm:text-sm shadow-sm transition active:scale-95 flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="whitespace-nowrap">{t('add_to_cart')}</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
