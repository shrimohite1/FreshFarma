import React, { useState } from 'react';
import { 
  MapPin, 
  Clock, 
  ShoppingCart, 
  Bell, 
  Moon, 
  Sun, 
  Globe, 
  Fingerprint, 
  ShieldCheck, 
  Tractor, 
  Check, 
  Sparkles,
  Search,
  ChevronDown,
  LogOut,
  Lock,
  Unlock,
  Store,
  Boxes,
  Truck,
  Layers,
  AlertCircle,
  Package
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUPPORTED_LANGUAGES, LanguageCode } from '../i18n/translations';

interface NavbarProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeTab: 'catalog' | 'orders' | 'farmer';
  setActiveTab: (tab: 'catalog' | 'orders' | 'farmer') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  searchQuery,
  setSearchQuery,
  activeTab,
  setActiveTab,
}) => {
  const {
    t,
    language,
    setLanguage,
    isDarkMode,
    toggleDarkMode,
    currentUser,
    switchRole,
    isFarmerAuthenticated,
    setIsFarmerAuthModalOpen,
    lockFarmer,
    societies,
    currentSociety,
    setCurrentSociety,
    selectedSlot,
    setSelectedSlot,
    cart,
    setIsCartDrawerOpen,
    openComplaintModal,
    unreadNotificationCount,
    notifications,
    markNotificationsAsRead,
    clearNotifications,
    setIsAuthModalOpen,
    logout,
    storeSettings,
    customerOrders,
  } = useApp();

  const [isSocietyMenuOpen, setIsSocietyMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [isNotifMenuOpen, setIsNotifMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isAnnouncementDismissed, setIsAnnouncementDismissed] = useState(false);

  const cartItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const isFarmerActive = activeTab === 'farmer';

  const handleTabClick = (tab: 'catalog' | 'orders' | 'farmer') => {
    if (tab === 'farmer') {
      if (!isFarmerAuthenticated) {
        setIsFarmerAuthModalOpen(true);
        return;
      }
      switchRole('farmer_admin');
      setActiveTab('farmer');
    } else {
      if (currentUser.role === 'farmer_admin') {
        switchRole('resident');
      }
      setActiveTab(tab);
    }
  };

  const handleSectionSwitch = (section: 'resident' | 'farmer') => {
    if (section === 'farmer') {
      if (!isFarmerAuthenticated) {
        setIsFarmerAuthModalOpen(true);
      } else {
        switchRole('farmer_admin');
        setActiveTab('farmer');
      }
    } else {
      switchRole('resident');
      setActiveTab('catalog');
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#DCDCD2] dark:border-[#33332E] bg-white/95 dark:bg-[#242422]/95 backdrop-blur-md transition-colors">
      
      {/* Dynamic Announcement Ticker (Configured by Farmer) */}
      {storeSettings?.showAnnouncement && storeSettings?.announcementBanner && !isAnnouncementDismissed && (
        <div className="bg-[#8C4E34] text-white text-[11px] sm:text-xs py-1 px-3 sm:px-4 flex items-center justify-between border-b border-[#733F2B] transition-all">
          <div className="max-w-7xl mx-auto flex items-center justify-between w-full gap-2">
            <span className="font-semibold truncate">
              {storeSettings.announcementBanner}
            </span>
            <button
              type="button"
              onClick={() => setIsAnnouncementDismissed(true)}
              className="text-white/80 hover:text-white text-xs px-1.5 font-bold shrink-0"
              title="Dismiss announcement"
            >
              ✕
            </button>
          </div>
        </div>
      )}


      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3 sm:gap-4">
          
          {/* Logo & Section Mode Indicator */}
          <div className="flex items-center gap-3">
            <div 
              className="flex items-center gap-2 cursor-pointer select-none" 
              onClick={() => handleSectionSwitch('resident')}
            >
              <div className="w-8 h-8 rounded-lg bg-[#5A5A40] flex items-center justify-center text-white font-bold text-sm shadow-xs shrink-0 font-serif">
                {(storeSettings?.appName || 'H').charAt(0)}
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-serif font-bold text-xl tracking-tight text-[#2D2D2A] dark:text-white whitespace-nowrap">
                    {storeSettings?.appName || t('brand_name')}<span className="text-[#8C4E34]">.</span>
                  </span>
                </div>
                <span className="text-[10px] text-[#2D2D2A]/60 dark:text-zinc-400 font-medium hidden md:inline truncate max-w-[200px]">
                  {storeSettings?.appTagline || t('brand_tagline')}
                </span>
              </div>
            </div>

            {/* TWO-SECTION TOGGLE PILL (Resident vs Farmer) */}
            <div className="hidden md:flex items-center bg-[#EAEAE0] dark:bg-[#2D2D2A] p-1 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] ml-2 shrink-0">
              <button
                type="button"
                onClick={() => handleSectionSwitch('resident')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                  !isFarmerActive
                    ? 'bg-white dark:bg-[#3D3D38] text-[#2D2D2A] dark:text-white shadow-2xs'
                    : 'text-[#2D2D2A]/70 dark:text-zinc-400 hover:text-[#2D2D2A] dark:hover:text-white'
                }`}
              >
                <Store className="w-3.5 h-3.5 text-[#5A5A40] shrink-0" />
                <span>{t('resident_section')}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSectionSwitch('farmer')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                  isFarmerActive
                    ? 'bg-[#8C4E34] text-white shadow-2xs'
                    : 'text-[#8C4E34] dark:text-[#E8A58D] hover:text-[#8C4E34]'
                }`}
              >
                <Tractor className="w-3.5 h-3.5 shrink-0" />
                <span>{t('farmer_section')}</span>
                {isFarmerAuthenticated ? (
                  <Unlock className="w-3 h-3 ml-0.5 text-emerald-300 shrink-0" />
                ) : (
                  <Lock className="w-3 h-3 ml-0.5 text-amber-300 shrink-0" />
                )}
              </button>
            </div>
          </div>

          {/* Society Selector Dropdown */}
          <div className="relative hidden xl:block">
            <button
              id="society-selector-btn"
              onClick={() => setIsSocietyMenuOpen(!isSocietyMenuOpen)}
              className="flex items-center gap-2 px-3 py-1.5 text-left rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] hover:border-[#5A5A40] bg-[#EAEAE0] dark:bg-[#2D2D2A] text-[#2D2D2A] dark:text-zinc-200 transition text-xs whitespace-nowrap"
            >
              <MapPin className="w-3.5 h-3.5 text-[#8C4E34] shrink-0" />
              <div className="flex items-center gap-1 text-xs truncate max-w-[150px]">
                <span className="font-semibold truncate">{currentSociety.name}</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            </button>

            {isSocietyMenuOpen && (
              <div className="absolute left-0 mt-2 w-80 bg-white dark:bg-[#2D2D2A] rounded-2xl shadow-xl border border-[#DCDCD2] dark:border-[#3D3D38] p-2 z-50">
                <div className="px-3 py-2 text-xs font-semibold text-[#8C4E34] border-b border-[#DCDCD2] dark:border-[#3D3D38] uppercase tracking-wider text-[10px]">
                  {t('society_select')}
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-[#DCDCD2]/60 dark:divide-[#3D3D38] mt-1">
                  {societies.map((soc) => (
                    <button
                      key={soc.id}
                      onClick={() => {
                        setCurrentSociety(soc);
                        setSelectedSlot(soc.deliverySlots[0]);
                        setIsSocietyMenuOpen(false);
                      }}
                      className={`w-full text-left p-2.5 rounded-xl transition flex items-start justify-between gap-2 ${
                        soc.id === currentSociety.id
                          ? 'bg-[#EAEAE0] dark:bg-[#3D3D38] text-[#2D2D2A] dark:text-white font-bold'
                          : 'hover:bg-[#F5F5F0] dark:hover:bg-[#33332E] text-[#2D2D2A] dark:text-zinc-200'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-sm flex items-center gap-1.5">
                          {soc.name}
                          {soc.id === currentSociety.id && <Check className="w-3.5 h-3.5 text-[#5A5A40]" />}
                        </div>
                        <div className="text-xs text-[#2D2D2A]/60 dark:text-zinc-400">
                          {soc.locality}, {soc.city}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Search Bar */}
          {!isFarmerActive && (
            <div className="flex-1 max-w-sm relative hidden md:block">
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 shrink-0" />
                <input
                  id="main-produce-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('search_placeholder')}
                  className="w-full pl-9 pr-7 py-2 text-xs rounded-full bg-white dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] focus:border-[#5A5A40] text-[#2D2D2A] dark:text-[#F5F5F0] placeholder-zinc-400 focus:outline-none transition shadow-2xs"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-0.5"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Right Action Icons & Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            
            {/* Resident Navigation Tabs */}
            {!isFarmerActive ? (
              <div className="hidden lg:flex items-center gap-1 bg-[#EAEAE0] dark:bg-[#2D2D2A] p-1 rounded-xl text-xs font-semibold text-[#2D2D2A]/70 dark:text-zinc-300 border border-[#DCDCD2] dark:border-[#3D3D38]">
                <button
                  type="button"
                  onClick={() => handleTabClick('catalog')}
                  className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
                    activeTab === 'catalog'
                      ? 'bg-[#5A5A40] text-white shadow-xs font-bold'
                      : 'hover:text-[#2D2D2A] dark:hover:text-white'
                  }`}
                >
                  {t('tab_catalog')}
                </button>

                <button
                  type="button"
                  onClick={() => handleTabClick('orders')}
                  className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap ${
                    activeTab === 'orders'
                      ? 'bg-[#5A5A40] text-white shadow-xs font-bold'
                      : 'hover:text-[#2D2D2A] dark:hover:text-white'
                  }`}
                >
                  {t('tab_orders')}
                </button>
              </div>
            ) : (
              <div className="hidden lg:flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#8C4E34]/15 text-[#8C4E34] dark:text-[#E8A58D] font-bold text-xs border border-[#8C4E34]/30 whitespace-nowrap">
                  <Tractor className="w-4 h-4 shrink-0" />
                  <span>{t('sole_producer')}</span>
                </div>

                <button
                  type="button"
                  onClick={lockFarmer}
                  className="px-2.5 py-1 rounded-lg bg-[#EAEAE0] dark:bg-[#3D3D38] hover:bg-[#DCDCD2] text-[#2D2D2A] dark:text-zinc-200 text-xs font-bold transition flex items-center gap-1 border border-[#DCDCD2] dark:border-[#44443E] whitespace-nowrap shrink-0"
                >
                  <Lock className="w-3 h-3 text-[#8C4E34] shrink-0" />
                  <span>{t('lock_terminal')}</span>
                </button>
              </div>
            )}

            {/* Language Selector Dropdown */}
            <div className="relative hidden md:block">
              <button
                id="lang-dropdown-btn"
                onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                className="px-2.5 py-1.5 rounded-xl text-[#2D2D2A] dark:text-zinc-300 hover:bg-[#EAEAE0] dark:hover:bg-[#33332E] border border-[#DCDCD2] dark:border-[#3D3D38] transition flex items-center gap-1.5 text-xs font-bold whitespace-nowrap shrink-0"
                title="Change Language"
              >
                <Globe className="w-3.5 h-3.5 text-[#5A5A40] dark:text-[#C5C5B5] shrink-0" />
                <span className="text-[11px] uppercase">{language}</span>
                <ChevronDown className="w-3 h-3 text-zinc-400 shrink-0" />
              </button>

              {isLangMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#2D2D2A] rounded-2xl shadow-xl border border-[#DCDCD2] dark:border-[#3D3D38] py-1.5 z-50 animate-in fade-in zoom-in-95">
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setLanguage(lang.code as LanguageCode);
                        setIsLangMenuOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-xs flex items-center justify-between transition whitespace-nowrap ${
                        language === lang.code
                          ? 'bg-[#EAEAE0] dark:bg-[#3D3D38] text-[#2D2D2A] dark:text-white font-bold'
                          : 'text-[#2D2D2A] dark:text-zinc-300 hover:bg-[#F5F5F0] dark:hover:bg-[#33332E]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{lang.flag}</span>
                        <span>{lang.nativeName}</span>
                      </span>
                      {language === lang.code && <Check className="w-3.5 h-3.5 text-[#5A5A40] shrink-0" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Dark / Light Toggle */}
            <button
              id="theme-toggle-btn"
              onClick={toggleDarkMode}
              className="hidden sm:flex p-2 rounded-xl text-[#2D2D2A] dark:text-zinc-300 hover:bg-[#EAEAE0] dark:hover:bg-[#33332E] border border-[#DCDCD2] dark:border-[#3D3D38] transition shrink-0"
              title={isDarkMode ? t('light_mode') : t('dark_mode')}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-[#5A5A40]" />}
            </button>

            {/* Notifications Popover */}
            <div className="relative">
              <button
                id="notif-btn"
                onClick={() => {
                  setIsNotifMenuOpen(!isNotifMenuOpen);
                  if (!isNotifMenuOpen) markNotificationsAsRead();
                }}
                className="p-2 rounded-xl text-[#2D2D2A] dark:text-zinc-300 hover:bg-[#EAEAE0] dark:hover:bg-[#33332E] border border-[#DCDCD2] dark:border-[#3D3D38] transition relative shrink-0"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#8C4E34] text-white text-[9px] font-bold flex items-center justify-center animate-pulse">
                    {unreadNotificationCount}
                  </span>
                )}
              </button>

              {isNotifMenuOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#2D2D2A] rounded-2xl shadow-2xl border border-[#DCDCD2] dark:border-[#3D3D38] p-3 z-50 animate-in fade-in zoom-in-95">
                  <div className="flex items-center justify-between pb-2 border-b border-[#DCDCD2] dark:border-[#3D3D38]">
                    <div className="font-bold text-xs text-[#2D2D2A] dark:text-white flex items-center gap-1.5 whitespace-nowrap">
                      <Bell className="w-3.5 h-3.5 text-[#5A5A40] shrink-0" />
                      <span>{t('notifications')}</span>
                    </div>
                    {notifications.length > 0 && (
                      <button
                        onClick={clearNotifications}
                        className="text-[10px] text-zinc-400 hover:text-[#2D2D2A] dark:hover:text-zinc-200 whitespace-nowrap"
                      >
                        {t('clear_cart')}
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-[#DCDCD2]/60 dark:divide-[#3D3D38] mt-1">
                    {notifications.length === 0 ? (
                      <div className="py-8 text-center text-xs text-zinc-400">
                        {t('synced_now')}
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div key={notif.id} className="py-2.5 text-xs">
                          <div className="flex items-center justify-between font-semibold text-[#2D2D2A] dark:text-zinc-200">
                            <span className="truncate mr-2">{notif.title}</span>
                            <span className="text-[10px] text-zinc-400 font-normal shrink-0">{notif.timestamp}</span>
                          </div>
                          <p className="text-[#2D2D2A]/70 dark:text-zinc-400 text-[11px] mt-0.5">
                            {notif.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Farmer Terminal / Login Button */}
            {!isFarmerActive && (
              <button
                type="button"
                id="farmer-section-btn"
                onClick={() => handleSectionSwitch('farmer')}
                className="hidden sm:flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-[#8C4E34]/30 bg-[#8C4E34]/10 hover:bg-[#8C4E34]/20 text-[#8C4E34] dark:text-[#E8A58D] font-bold text-xs transition whitespace-nowrap shrink-0"
                title="Farmer & Admin Login / Terminal"
              >
                <Tractor className="w-4 h-4 shrink-0" />
                <span className="hidden md:inline">{t('farmer_section')}</span>
                <span className="md:hidden">Farmer</span>
                {isFarmerAuthenticated ? (
                  <Unlock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                )}
              </button>
            )}

            {/* Report Rotten Item Button (Resident Mode) */}
            {!isFarmerActive && (
              <button
                id="report-rotten-navbar-btn"
                onClick={() => openComplaintModal()}
                className="hidden lg:flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-[#8C4E34]/30 hover:bg-[#8C4E34]/10 text-[#8C4E34] text-xs font-bold transition whitespace-nowrap shrink-0"
                title="Report rotten item / Request replacement"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>Report Rotten</span>
              </button>
            )}

            {/* Cart Drawer Trigger (Only shown in Resident mode) */}
            {!isFarmerActive && (
              <button
                id="cart-drawer-trigger"
                onClick={() => setIsCartDrawerOpen(true)}
                className={`flex items-center gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl transition-all duration-200 active:scale-95 whitespace-nowrap shrink-0 shadow-md ${
                  cartItemsCount > 0
                    ? 'bg-[#5A5A40] hover:bg-[#484833] text-white ring-2 ring-[#8C4E34]/60'
                    : 'bg-[#5A5A40] hover:bg-[#484833] text-white ring-1 ring-[#5A5A40]/30'
                }`}
                title="Open Shopping Cart"
              >
                <div className="relative flex items-center justify-center">
                  <ShoppingCart className="w-5 h-5 sm:w-5.5 sm:h-5.5 stroke-[2.2] shrink-0" />
                  {cartItemsCount > 0 && (
                    <span className="absolute -top-2 -right-2.5 min-w-[19px] h-[19px] px-1 rounded-full bg-[#8C4E34] border-2 border-white dark:border-[#242422] text-white text-[10px] font-black flex items-center justify-center shadow-xs animate-pulse">
                      {cartItemsCount}
                    </span>
                  )}
                </div>
                <span className="font-serif font-bold text-xs sm:text-sm tracking-tight hidden xs:inline">
                  {t('cart')}
                </span>
              </button>
            )}

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                id="user-profile-btn"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 p-1 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] hover:border-[#5A5A40] bg-white dark:bg-[#2D2D2A] transition shrink-0"
              >
                {currentUser.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-7 h-7 rounded-lg object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-lg bg-[#5A5A40] text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {currentUser.name[0]}
                  </div>
                )}
                <div className="hidden xl:block text-left pr-1">
                  <span className="text-[11px] font-bold text-[#2D2D2A] dark:text-white block leading-tight truncate max-w-[80px]">
                    {currentUser.name.split(' ')[0]}
                  </span>
                  <span className="text-[9px] font-semibold text-[#8C4E34] block uppercase truncate">
                    {currentUser.role === 'farmer_admin' ? t('role_farmer') : t('role_resident')}
                  </span>
                </div>
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#2D2D2A] rounded-2xl shadow-xl border border-[#DCDCD2] dark:border-[#3D3D38] p-2.5 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-2 py-1.5 border-b border-[#DCDCD2] dark:border-[#3D3D38]">
                    <div className="font-bold text-xs text-[#2D2D2A] dark:text-white truncate">
                      {currentUser.name}
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate">{currentUser.email}</div>
                    <div className="text-[10px] text-[#5A5A40] dark:text-[#C5C5B5] font-semibold mt-0.5 flex items-center gap-1">
                      <Fingerprint className="w-3 h-3 text-[#8C4E34] shrink-0" />
                      <span>{currentUser.passkeyEnabled ? 'Biometric Passkey Active' : 'Passkey Ready'}</span>
                    </div>
                  </div>

                  {/* Role Switcher: Strictly 2 Roles */}
                  <div className="py-2">
                    <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#8C4E34] px-2 block mb-1">
                      {t('switch_role')}
                    </span>
                    <div className="grid grid-cols-2 gap-1 px-1">
                      <button
                        onClick={() => {
                          handleSectionSwitch('resident');
                          setIsUserMenuOpen(false);
                        }}
                        className={`text-[10px] font-bold py-1.5 px-2 rounded-lg text-center transition whitespace-nowrap ${
                          currentUser.role === 'resident'
                            ? 'bg-[#5A5A40] text-white'
                            : 'hover:bg-[#EAEAE0] dark:hover:bg-[#33332E] text-[#2D2D2A] dark:text-zinc-400'
                        }`}
                      >
                        {t('role_resident')}
                      </button>

                      <button
                        onClick={() => {
                          handleSectionSwitch('farmer');
                          setIsUserMenuOpen(false);
                        }}
                        className={`text-[10px] font-bold py-1.5 px-2 rounded-lg text-center transition flex items-center justify-center gap-1 whitespace-nowrap ${
                          currentUser.role === 'farmer_admin'
                            ? 'bg-[#8C4E34] text-white'
                            : 'hover:bg-[#EAEAE0] dark:hover:bg-[#33332E] text-[#8C4E34] dark:text-[#E8A58D]'
                        }`}
                      >
                        <Tractor className="w-3 h-3 shrink-0" />
                        <span>{t('role_farmer')}</span>
                      </button>
                    </div>
                  </div>

                  {/* Mobile Quick Settings: Theme & Language */}
                  <div className="md:hidden pt-2 pb-1 border-t border-[#DCDCD2] dark:border-[#3D3D38] space-y-2">
                    <div className="flex items-center justify-between px-2 text-xs">
                      <span className="text-[#707068] dark:text-zinc-400 font-medium">Theme</span>
                      <button
                        onClick={toggleDarkMode}
                        className="px-2.5 py-1 rounded-lg bg-[#EAEAE0] dark:bg-[#3D3D38] text-xs font-bold flex items-center gap-1.5"
                      >
                        {isDarkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-[#5A5A40]" />}
                        <span>{isDarkMode ? 'Light' : 'Dark'}</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between px-2 text-xs">
                      <span className="text-[#707068] dark:text-zinc-400 font-medium">Language</span>
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                        className="px-2 py-1 rounded-lg bg-[#EAEAE0] dark:bg-[#3D3D38] text-xs font-bold text-[#2D2D2A] dark:text-white border-0"
                      >
                        {SUPPORTED_LANGUAGES.map((l) => (
                          <option key={l.code} value={l.code}>{l.nativeName}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="pt-1.5 border-t border-[#DCDCD2] dark:border-[#3D3D38] flex flex-col gap-1">
                    <button
                      onClick={() => {
                        setIsAuthModalOpen(true);
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#2D2D2A] dark:text-zinc-300 hover:bg-[#EAEAE0] dark:hover:bg-[#33332E] transition flex items-center gap-2 whitespace-nowrap"
                    >
                      <Fingerprint className="w-3.5 h-3.5 text-[#8C4E34] shrink-0" />
                      <span>{t('biometric_login')}</span>
                    </button>

                    <button
                      onClick={() => {
                        logout();
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition flex items-center gap-2 whitespace-nowrap"
                    >
                      <LogOut className="w-3.5 h-3.5 shrink-0" />
                      <span>{t('logout')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Mobile Search Bar */}
        {!isFarmerActive && (
          <div className="md:hidden px-3.5 py-2 border-t border-[#DCDCD2]/60 dark:border-[#3D3D38]/60 bg-[#F5F5F0]/60 dark:bg-[#1A1A18]/60">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 shrink-0" />
              <input
                id="mobile-produce-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('search_placeholder') || 'Search fresh vegetables, fruits...'}
                className="w-full pl-9 pr-7 py-1.5 text-xs rounded-xl bg-white dark:bg-[#1E1E1C] border border-[#DCDCD2] dark:border-[#3D3D38] focus:border-[#5A5A40] text-[#2D2D2A] dark:text-[#F5F5F0] placeholder-zinc-400 focus:outline-none transition shadow-2xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-0.5"
                  title="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        )}

        {/* Mobile Navigation bar - Strict 4-Col Grid to prevent layout breakage */}
        <div className="grid grid-cols-4 gap-1 p-1.5 border-t border-[#DCDCD2] dark:border-[#3D3D38] text-xs font-semibold text-[#2D2D2A]/70 dark:text-zinc-300 lg:hidden bg-white/95 dark:bg-[#242422]/95 backdrop-blur-xs">
          {!isFarmerActive ? (
            <>
              <button
                onClick={() => handleTabClick('catalog')}
                className={`py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 transition ${
                  activeTab === 'catalog' 
                    ? 'bg-[#5A5A40] text-white font-bold shadow-xs' 
                    : 'hover:bg-[#EAEAE0] dark:hover:bg-[#33332E]'
                }`}
              >
                <Store className="w-4 h-4 shrink-0" />
                <span className="text-[10px] leading-tight truncate">{t('tab_catalog')}</span>
              </button>

              <button
                onClick={() => handleTabClick('orders')}
                className={`py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 transition ${
                  activeTab === 'orders' 
                    ? 'bg-[#5A5A40] text-white font-bold shadow-xs' 
                    : 'hover:bg-[#EAEAE0] dark:hover:bg-[#33332E]'
                }`}
              >
                <div className="relative">
                  <Package className="w-4 h-4 shrink-0" />
                  {customerOrders.length > 0 && (
                    <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white dark:ring-[#242422]" />
                  )}
                </div>
                <span className="text-[10px] leading-tight truncate">Orders</span>
              </button>

              <button
                onClick={() => openComplaintModal()}
                className="py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[#8C4E34] hover:bg-[#8C4E34]/10 transition"
                title="Report rotten produce"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span className="text-[10px] leading-tight truncate">Report</span>
              </button>

              <button
                onClick={() => handleSectionSwitch('farmer')}
                className="py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[#8C4E34] hover:bg-[#8C4E34]/10 transition font-bold"
                title="Farmer Login & Terminal"
              >
                <div className="relative">
                  <Tractor className="w-4 h-4 shrink-0" />
                  <span className={`absolute -top-1 -right-1.5 w-2 h-2 rounded-full ${isFarmerAuthenticated ? 'bg-emerald-500' : 'bg-amber-500'} ring-1 ring-white dark:ring-[#242422]`} />
                </div>
                <span className="text-[10px] leading-tight truncate">Farmer</span>
              </button>
            </>
          ) : (
            <div className="col-span-4 grid grid-cols-2 gap-2">
              <button
                onClick={() => handleSectionSwitch('resident')}
                className="py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 bg-[#5A5A40] text-white font-bold text-xs shadow-xs active:scale-95 transition"
              >
                <Store className="w-4 h-4 shrink-0" />
                <span>{t('resident_section')}</span>
              </button>

              <button
                onClick={lockFarmer}
                className="py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 bg-[#8C4E34] text-white font-bold text-xs shadow-xs active:scale-95 transition"
              >
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>{t('lock_terminal')}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
