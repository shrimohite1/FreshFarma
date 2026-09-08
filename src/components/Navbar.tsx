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
  Layers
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
    unreadNotificationCount,
    notifications,
    markNotificationsAsRead,
    clearNotifications,
    setIsAuthModalOpen,
    logout,
  } = useApp();

  const [isSocietyMenuOpen, setIsSocietyMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [isNotifMenuOpen, setIsNotifMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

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
      {/* Top Bar: Same-Day Harvest Guarantee & Society Details */}
      <div className="bg-[#2D2D2A] text-[#F5F5F0] text-xs py-1.5 px-4 border-b border-[#3D3D38]">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-2">
          
          <div className="flex items-center gap-2 font-medium">
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#8C4E34] text-white tracking-wide uppercase whitespace-nowrap shrink-0">
              ⚡ {t('same_day_delivery')}
            </span>
            <span className="text-[#5A5A40] hidden sm:inline">•</span>
            <span className="text-[#F5F5F0]/90 flex items-center gap-1 font-semibold text-xs truncate max-w-[200px] sm:max-w-none">
              <MapPin className="w-3 h-3 text-[#8C4E34] shrink-0" />
              <span className="truncate">{currentSociety?.name || 'Housing Society'}</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-xs">
            <div className="flex items-center gap-1.5 text-[#F5F5F0] font-semibold bg-[#5A5A40]/60 px-2.5 py-0.5 rounded-full border border-[#5A5A40] whitespace-nowrap">
              <Clock className="w-3 h-3 text-[#C5C5B5] shrink-0" />
              <span>{selectedSlot?.label || 'Morning Fresh'}: {selectedSlot?.timeRange || '06:30 AM - 08:30 AM'}</span>
            </div>

            <div className="hidden lg:flex items-center gap-1 text-[#F5F5F0]/70 text-[11px] whitespace-nowrap">
              <ShieldCheck className="w-3 h-3 text-[#8C4E34] shrink-0" />
              <span>{t('zero_middlemen')}</span>
            </div>
          </div>

        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3 sm:gap-4">
          
          {/* Logo & Section Mode Indicator */}
          <div className="flex items-center gap-3">
            <div 
              className="flex items-center gap-2 cursor-pointer select-none" 
              onClick={() => handleSectionSwitch('resident')}
            >
              <div className="w-8 h-8 rounded-lg bg-[#5A5A40] flex items-center justify-center text-white font-bold text-sm shadow-xs shrink-0">
                H
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-serif font-bold text-xl tracking-tight text-[#2D2D2A] dark:text-white whitespace-nowrap">
                    {t('brand_name')}<span className="text-[#8C4E34]">.</span>
                  </span>
                </div>
                <span className="text-[10px] text-[#2D2D2A]/60 dark:text-zinc-400 font-medium hidden md:inline truncate max-w-[170px]">
                  {t('brand_tagline')}
                </span>
              </div>
            </div>

            {/* TWO-SECTION TOGGLE PILL (Resident vs Farmer) */}
            <div className="hidden sm:flex items-center bg-[#EAEAE0] dark:bg-[#2D2D2A] p-1 rounded-xl border border-[#DCDCD2] dark:border-[#3D3D38] ml-2">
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
            <div className="relative">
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
              className="p-2 rounded-xl text-[#2D2D2A] dark:text-zinc-300 hover:bg-[#EAEAE0] dark:hover:bg-[#33332E] border border-[#DCDCD2] dark:border-[#3D3D38] transition shrink-0"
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

            {/* Cart Drawer Trigger (Only shown in Resident mode) */}
            {!isFarmerActive && (
              <button
                id="cart-drawer-trigger"
                onClick={() => setIsCartDrawerOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#5A5A40] hover:bg-[#484833] text-white font-bold text-xs shadow-xs transition active:scale-95 whitespace-nowrap shrink-0"
              >
                <ShoppingCart className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">{t('cart')}</span>
                {cartItemsCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-[#8C4E34] text-white text-[10px] font-extrabold shrink-0">
                    {cartItemsCount}
                  </span>
                )}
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

        {/* Mobile Navigation bar */}
        <div className="flex lg:hidden items-center justify-around py-2 border-t border-[#DCDCD2] dark:border-[#3D3D38] text-xs font-semibold text-[#2D2D2A]/70 dark:text-zinc-300">
          {!isFarmerActive ? (
            <>
              <button
                onClick={() => handleTabClick('catalog')}
                className={`px-3 py-1 rounded-lg whitespace-nowrap ${activeTab === 'catalog' ? 'bg-[#5A5A40] text-white font-bold' : ''}`}
              >
                {t('tab_catalog')}
              </button>
              <button
                onClick={() => handleTabClick('orders')}
                className={`px-3 py-1 rounded-lg whitespace-nowrap ${activeTab === 'orders' ? 'bg-[#5A5A40] text-white font-bold' : ''}`}
              >
                {t('tab_orders')}
              </button>
              <button
                onClick={() => handleSectionSwitch('farmer')}
                className="px-3 py-1 rounded-lg flex items-center gap-1 text-[#8C4E34] font-bold whitespace-nowrap"
              >
                <Tractor className="w-3.5 h-3.5 shrink-0" />
                <span>{t('farmer_section')}</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => handleSectionSwitch('resident')}
                className="px-3 py-1 rounded-lg flex items-center gap-1 bg-[#5A5A40] text-white font-bold whitespace-nowrap"
              >
                <Store className="w-3.5 h-3.5 shrink-0" />
                <span>{t('resident_section')}</span>
              </button>

              <button
                onClick={lockFarmer}
                className="px-3 py-1 rounded-lg flex items-center gap-1 bg-[#8C4E34] text-white font-bold whitespace-nowrap"
              >
                <Lock className="w-3 h-3 shrink-0" />
                <span>{t('lock_terminal')}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
