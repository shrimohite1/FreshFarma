import React, { useState } from 'react';
import { AppContextProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { ProduceCatalog } from './components/ProduceCatalog';
import { ProduceDetailModal } from './components/ProduceDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { MobileCartBar } from './components/MobileCartBar';
import { CheckoutModal } from './components/CheckoutModal';
import { OrdersView } from './components/OrdersView';
import { FarmerDashboard } from './components/FarmerDashboard';
import { AuthModal } from './components/AuthModal';
import { FarmerAuthModal } from './components/FarmerAuthModal';
import { ComplaintModal } from './components/ComplaintModal';
import { OfflineSyncIndicator } from './components/OfflineSyncIndicator';
import type { Order } from './types';
import { ShieldCheck, Truck, QrCode } from 'lucide-react';

const MainAppContent: React.FC = () => {
  const {
    storeSettings,
    isFarmerAuthModalOpen,
    setIsFarmerAuthModalOpen,
    isComplaintModalOpen,
    setIsComplaintModalOpen,
    complaintPreFill,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'catalog' | 'orders' | 'farmer'>('catalog');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [draftDeliveryNotes, setDraftDeliveryNotes] = useState('');

  const handleOrderSuccess = (_order: Order) => {
    setDraftDeliveryNotes('');
    setActiveTab('orders');
  };

  const brandName = storeSettings?.appName || 'FreshFarma';
  const isDefaultBrand = brandName === 'FreshFarma';

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#F5F7F6] dark:bg-[#0F1713] text-stone-900 dark:text-stone-100 flex flex-col font-sans transition-colors duration-200 selection:bg-emerald-700 selection:text-white">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-full focus:bg-emerald-700 focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 max-w-7xl w-full mx-auto px-0 sm:px-6 lg:px-8 pt-3 sm:pt-6 pb-24 md:pb-10 space-y-5 min-w-0 focus:outline-none"
      >
        {activeTab === 'catalog' && (
          <ProduceCatalog
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onOpenOrders={() => setActiveTab('orders')}
          />
        )}

        {activeTab === 'orders' && (
          <div className="px-2.5 sm:px-0">
            <OrdersView onBrowseCatalog={() => setActiveTab('catalog')} />
          </div>
        )}

        {activeTab === 'farmer' && (
          <div className="px-2.5 sm:px-0">
            <FarmerDashboard />
          </div>
        )}
      </main>

      <MobileCartBar isVisible={activeTab !== 'farmer'} />

      <ProduceDetailModal />
      <CartDrawer
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
        draftDeliveryNotes={draftDeliveryNotes}
        onChangeDraftDeliveryNotes={setDraftDeliveryNotes}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderSuccess={handleOrderSuccess}
        initialDeliveryNotes={draftDeliveryNotes}
        onClearDraftNotes={() => setDraftDeliveryNotes('')}
      />

      <AuthModal />
      <FarmerAuthModal
        isOpen={isFarmerAuthModalOpen}
        onClose={() => setIsFarmerAuthModalOpen(false)}
        onSuccess={() => setActiveTab('farmer')}
      />
      <ComplaintModal
        isOpen={isComplaintModalOpen}
        onClose={() => setIsComplaintModalOpen(false)}
        preFill={complaintPreFill}
      />
      <OfflineSyncIndicator />

      <footer className="max-w-7xl w-full mx-auto px-2.5 sm:px-6 lg:px-8 pb-24 md:pb-8 pt-2">
        <div className="bg-white dark:bg-[#17221C] rounded-2xl border border-stone-200/90 dark:border-emerald-950/70 shadow-[0_2px_10px_-3px_rgba(16,24,40,0.08),0_1px_3px_-2px_rgba(16,24,40,0.04)] p-5 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3 md:col-span-2">
              <div className="flex items-center gap-2.5 flex-wrap">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white flex items-center justify-center shadow-xs shrink-0">
                  <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
                    <path
                      d="M19.5 4.5C12.5 4.5 6.5 8.5 5 16C8.5 17 12.5 16.5 16 13.5C18.5 11.3 19.5 7.8 19.5 4.5Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M4.5 19.5C6.8 16.2 10 13.2 14.5 10.5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <span className="font-display font-bold text-xl tracking-tight text-stone-900 dark:text-stone-100">
                  {isDefaultBrand ? (
                    <>
                      Fresh<span className="text-emerald-700 dark:text-emerald-400">Farma</span>
                    </>
                  ) : (
                    brandName
                  )}
                </span>
                <span className="text-[11px] bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60 px-2.5 py-0.5 rounded-full font-semibold tracking-tight">
                  Direct Society Drops
                </span>
              </div>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-lg leading-relaxed">
                Direct farm-to-resident produce delivery for housing societies. Real-time batch consolidation by society and flat with instant bill settlement for farmers.
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-stone-700 dark:text-stone-300 font-medium pt-0.5">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  100% Direct from Farm
                </span>
                <span className="text-stone-300 dark:text-stone-700" aria-hidden="true">·</span>
                <span className="flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  Clustered Society Batching
                </span>
                <span className="text-stone-300 dark:text-stone-700" aria-hidden="true">·</span>
                <span className="flex items-center gap-1.5">
                  <QrCode className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  Online &amp; COD Payment
                </span>
              </div>
            </div>

            <nav aria-label="Footer navigation" className="space-y-2 text-xs">
              <h4 className="font-display text-[11px] uppercase tracking-[0.14em] font-bold text-emerald-800 dark:text-emerald-400">
                Quick Navigation
              </h4>
              <ul className="space-y-1 text-stone-600 dark:text-stone-400 font-medium">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('catalog')}
                    className="min-h-[34px] hover:text-emerald-700 dark:hover:text-emerald-300 transition text-left rounded-lg px-1 ff-focus cursor-pointer"
                  >
                    Morning Harvest Produce Catalog
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="min-h-[34px] hover:text-emerald-700 dark:hover:text-emerald-300 transition text-left rounded-lg px-1 ff-focus cursor-pointer"
                  >
                    Resident Orders &amp; Status
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('farmer')}
                    className="min-h-[34px] hover:text-emerald-700 dark:hover:text-emerald-300 transition text-left rounded-lg px-1 ff-focus cursor-pointer"
                  >
                    Farmer Society Clusters &amp; Settlement Console
                  </button>
                </li>
              </ul>
            </nav>
          </div>

          <div className="pt-4 border-t border-stone-200/80 dark:border-emerald-950/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
            <div>
              &copy; {new Date().getFullYear()} {brandName} — Direct Farm Produce Network
            </div>
            <div className="flex items-center gap-3 uppercase tracking-wider text-[10px] font-semibold">
              <span>Society Batching</span>
              <span aria-hidden="true">·</span>
              <span>Online &amp; COD</span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-700 dark:text-amber-400 font-bold">Zero Middlemen</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

/**
 * Root FreshFarma application component wrapping MainAppContent with AppContextProvider.
 */
export function App(): React.ReactElement {
  return (
    <AppContextProvider>
      <MainAppContent />
    </AppContextProvider>
  );
}

export default App;
