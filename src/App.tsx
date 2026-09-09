import React, { useState } from 'react';
import { AppContextProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { ProduceCatalog } from './components/ProduceCatalog';
import { ProduceDetailModal } from './components/ProduceDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrdersView } from './components/OrdersView';
import { FarmerDashboard } from './components/FarmerDashboard';
import { AuthModal } from './components/AuthModal';
import { FarmerAuthModal } from './components/FarmerAuthModal';
import { ComplaintModal } from './components/ComplaintModal';
import { OfflineSyncIndicator } from './components/OfflineSyncIndicator';
import { Order } from './types';
import { 
  ShieldCheck, 
  Truck, 
  QrCode,
  MapPin,
  Clock
} from 'lucide-react';

const MainAppContent: React.FC = () => {
  const {
    currentSociety,
    currentUser,
    t,
    isFarmerAuthModalOpen,
    setIsFarmerAuthModalOpen,
    isComplaintModalOpen,
    setIsComplaintModalOpen,
    complaintPreFill,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'catalog' | 'orders' | 'farmer'>('catalog');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const handleOrderSuccess = (_order: Order) => {
    setActiveTab('orders');
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#F5F5F0] dark:bg-[#1A1A18] text-[#2D2D2A] dark:text-[#F5F5F0] flex flex-col font-sans transition-colors duration-200 selection:bg-[#5A5A40] selection:text-white">
      
      {/* Top Navigation Bar */}
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 min-w-0 max-w-full overflow-x-hidden">
        
        {/* Tab 1: Produce Catalog View */}
        {activeTab === 'catalog' && (
          <ProduceCatalog 
            searchQuery={searchQuery} 
            setSearchQuery={setSearchQuery} 
          />
        )}

        {/* Tab 2: Orders View */}
        {activeTab === 'orders' && (
          <OrdersView onBrowseCatalog={() => setActiveTab('catalog')} />
        )}

        {/* Tab 3: Farmer Dashboard */}
        {activeTab === 'farmer' && (
          <FarmerDashboard />
        )}

      </main>

      {/* Modals & Overlays */}
      <ProduceDetailModal />
      <CartDrawer onProceedToCheckout={() => setIsCheckoutOpen(true)} />
      
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderSuccess={handleOrderSuccess}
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

      {/* Footer */}
      <footer className="w-full border-t border-[#DCDCD2] dark:border-[#33332E] bg-white dark:bg-[#242422] py-8 mt-12 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Brand story */}
            <div className="space-y-2 md:col-span-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#5A5A40] text-white flex items-center justify-center font-bold text-sm">
                  F
                </div>
                <span className="font-serif font-bold text-lg tracking-tight text-[#2D2D2A] dark:text-white">
                  Fresh<span className="text-[#8C4E34]">Farma</span>
                </span>
                <span className="text-[10px] bg-[#EAEAE0] dark:bg-[#33332E] text-[#5A5A40] dark:text-[#C5C5B5] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  Direct Society Drops
                </span>
              </div>
              <p className="text-xs text-[#2D2D2A]/70 dark:text-zinc-400 max-w-lg leading-relaxed">
                Direct farm-to-resident produce delivery for housing societies. Real-time batch consolidation by society and flat with instant bill settlement for farmers.
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#5A5A40] dark:text-[#B5B59E] font-semibold pt-1">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#8C4E34]" /> 100% Direct from Farm
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-[#5A5A40]" /> Clustered Society Batching
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <QrCode className="w-3.5 h-3.5 text-[#5A5A40]" /> Online & COD Payment
                </span>
              </div>
            </div>

            {/* Quick Links */}
            <div className="space-y-2 text-xs">
              <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#8C4E34]">
                Quick Navigation
              </h4>
              <ul className="space-y-1.5 text-[#2D2D2A]/70 dark:text-zinc-400 font-medium">
                <li className="hover:text-[#5A5A40] dark:hover:text-white cursor-pointer transition" onClick={() => setActiveTab('catalog')}>
                  • Morning Harvest Produce Catalog
                </li>
                <li className="hover:text-[#5A5A40] dark:hover:text-white cursor-pointer transition" onClick={() => setActiveTab('orders')}>
                  • Resident Orders & Status
                </li>
                <li className="hover:text-[#5A5A40] dark:hover:text-white cursor-pointer transition" onClick={() => setActiveTab('farmer')}>
                  • Farmer Society Clusters & Settlement Console
                </li>
              </ul>
            </div>

          </div>

          <div className="pt-4 border-t border-[#DCDCD2] dark:border-[#33332E] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#2D2D2A]/50 dark:text-zinc-500">
            <div>
              &copy; {new Date().getFullYear()} Harvester — Direct Farm Produce Network
            </div>
            <div className="flex items-center gap-3 uppercase tracking-wider text-[10px]">
              <span>Society Batching</span>
              <span>•</span>
              <span>Online & COD</span>
              <span>•</span>
              <span className="text-[#8C4E34] font-bold">Zero Middlemen</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
};

export function App() {
  return (
    <AppContextProvider>
      <MainAppContent />
    </AppContextProvider>
  );
}

export default App;
