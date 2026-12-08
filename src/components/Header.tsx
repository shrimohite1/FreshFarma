import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  MapPin,
  ShoppingCart,
  Bell,
  Moon,
  Sun,
  Globe,
  Fingerprint,
  Tractor,
  Check,
  ChevronDown,
  LogOut,
  Lock,
  Unlock,
  Store,
  AlertCircle,
  Package,
  Search,
  X,
  User as UserIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUPPORTED_LANGUAGES, LanguageCode } from '../i18n/translations';
import { calculateCartTotalsPaise, formatInrFromPaise } from '../utils/pricing';
import type { AppNotification, AppUser, HousingSociety } from '../types';

export interface HeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeTab: 'catalog' | 'orders' | 'farmer';
  setActiveTab: (tab: 'catalog' | 'orders' | 'farmer') => void;
}

export type NavbarProps = HeaderProps;

interface BrandLogoProps {
  brandName: string;
  isDefaultBrand: boolean;
  onHomeClick: () => void;
}

const BrandLogo: React.FC<BrandLogoProps> = ({ brandName, isDefaultBrand, onHomeClick }) => (
  <button
    type="button"
    className="flex items-center gap-1.5 sm:gap-2.5 cursor-pointer select-none text-left rounded-xl shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
    onClick={onHomeClick}
    aria-label={`${brandName} Marketplace Home`}
  >
    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white flex items-center justify-center shadow-xs shrink-0">
      <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true">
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
    <span className="font-display font-bold text-base sm:text-lg tracking-tight text-gray-900 dark:text-stone-100 whitespace-nowrap">
      {isDefaultBrand ? (
        <>
          Fresh<span className="text-emerald-700 dark:text-emerald-400">Farma</span>
        </>
      ) : (
        brandName
      )}
    </span>
  </button>
);

interface SocietyDropdownListProps {
  societies: HousingSociety[];
  currentSociety: HousingSociety;
  onSelect: (society: HousingSociety) => void;
}

const SocietyDropdownList: React.FC<SocietyDropdownListProps> = ({
  societies,
  currentSociety,
  onSelect,
}) => (
  <div className="max-h-64 overflow-y-auto divide-y divide-stone-100 dark:divide-emerald-950/50 mt-1">
    {societies.map((soc) => (
      <button
        key={soc.id}
        type="button"
        onClick={() => onSelect(soc)}
        className={`w-full text-left p-2.5 rounded-xl transition flex items-start justify-between gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
          soc.id === currentSociety.id
            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 font-semibold'
            : 'hover:bg-stone-50 dark:hover:bg-[#1F2D25] text-gray-800 dark:text-stone-200'
        }`}
      >
        <div>
          <div className="font-semibold text-sm flex items-center gap-1.5">
            <span>{soc.name}</span>
            {soc.id === currentSociety.id && (
              <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            )}
          </div>
          <div className="text-xs text-gray-600 dark:text-stone-400">
            {soc.locality}, {soc.city}
          </div>
        </div>
      </button>
    ))}
  </div>
);

interface SocietySelectorProps {
  societies: HousingSociety[];
  currentSociety: HousingSociety;
  isOpen: boolean;
  label: string;
  onToggle: () => void;
  onSelect: (society: HousingSociety) => void;
  isMobileChip?: boolean;
}

const SocietySelector: React.FC<SocietySelectorProps> = ({
  societies,
  currentSociety,
  isOpen,
  label,
  onToggle,
  onSelect,
  isMobileChip = false,
}) => {
  const shortCity = currentSociety.city.split('/')[0].trim();
  const desktopLabel = `${currentSociety.name} · ${shortCity}`;

  return (
    <div className="relative min-w-0">
      <button
        id={isMobileChip ? 'society-selector-mobile-btn' : 'society-selector-btn'}
        type="button"
        aria-expanded={isOpen}
        aria-label={`Select delivery housing society, current: ${desktopLabel}`}
        onClick={onToggle}
        className={
          isMobileChip
            ? 'inline-flex items-center gap-1.5 max-w-[150px] min-[400px]:max-w-[190px] truncate shrink-0 px-2.5 py-1 rounded-full bg-stone-100 dark:bg-[#111A15] border border-stone-200 dark:border-emerald-900/60 text-xs font-medium text-gray-800 dark:text-stone-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600'
            : 'hidden sm:inline-flex items-center gap-1.5 max-w-[170px] lg:max-w-[230px] xl:max-w-[280px] truncate shrink-0 px-3 py-1.5 rounded-full bg-stone-100 dark:bg-[#111A15] border border-stone-200 dark:border-emerald-900/60 text-xs font-medium text-gray-800 dark:text-stone-200 cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600'
        }
      >
        <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
        <span className="truncate lg:hidden">{currentSociety.name}</span>
        <span className="truncate hidden lg:inline">{desktopLabel}</span>
        <ChevronDown className="w-3 h-3 text-gray-500 shrink-0" aria-hidden="true" />
      </button>

      {isOpen && (
        <div className="fixed sm:absolute left-2.5 right-2.5 sm:left-0 sm:right-auto mt-2 sm:w-80 ff-raised rounded-2xl p-2 z-50 shadow-lg">
          <div className="px-3 py-2 text-[11px] font-bold text-emerald-800 dark:text-emerald-400 border-b border-stone-200/80 dark:border-emerald-950/70 uppercase tracking-wider">
            {label}
          </div>
          <SocietyDropdownList
            societies={societies}
            currentSociety={currentSociety}
            onSelect={onSelect}
          />
        </div>
      )}
    </div>
  );
};

interface DesktopSearchBarProps {
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  searchQuery: string;
  onChangeQuery: (value: string) => void;
}

const DesktopSearchBar: React.FC<DesktopSearchBarProps> = ({
  searchInputRef,
  searchQuery,
  onChangeQuery,
}) => (
  <div className="relative w-full flex items-center">
    <label htmlFor="header-search-desktop" className="sr-only">
      Search fresh vegetables, fruits, or leafy greens
    </label>
    <Search
      className="w-4 h-4 text-gray-500 dark:text-stone-400 absolute left-3 pointer-events-none shrink-0"
      aria-hidden="true"
    />
    <input
      ref={searchInputRef}
      id="header-search-desktop"
      type="search"
      aria-label="Search fresh produce by name or farm origin"
      value={searchQuery}
      onChange={(e) => onChangeQuery(e.target.value)}
      placeholder="Search tomatoes, palak, Alphonso..."
      className="w-full h-10 pl-9 pr-10 rounded-xl border border-stone-200 dark:border-emerald-950/70 bg-stone-50 dark:bg-[#111A15] text-sm text-gray-900 dark:text-stone-100 placeholder:text-gray-500 dark:placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
    />
    {searchQuery ? (
      <button
        type="button"
        onClick={() => onChangeQuery('')}
        aria-label="Clear search input"
        className="absolute right-2.5 w-6 h-6 rounded-full bg-stone-200/80 dark:bg-emerald-950/80 hover:bg-stone-300 dark:hover:bg-emerald-900 text-gray-700 dark:text-stone-300 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
      >
        <X className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    ) : (
      <kbd
        aria-hidden="true"
        className="absolute right-3 px-1.5 py-0.5 rounded border border-stone-200 dark:border-emerald-900 bg-white dark:bg-[#17221C] text-[10px] font-semibold text-gray-600 dark:text-stone-400 pointer-events-none"
      >
        /
      </kbd>
    )}
  </div>
);

interface ModeSwitcherProps {
  isFarmerActive: boolean;
  isFarmerAuthenticated: boolean;
  onSwitch: (section: 'resident' | 'farmer') => void;
  isMobile?: boolean;
}

const ModeSwitcher: React.FC<ModeSwitcherProps> = ({
  isFarmerActive,
  isFarmerAuthenticated,
  onSwitch,
  isMobile = false,
}) => (
  <div
    role="group"
    aria-label="Workspace mode"
    className={`flex items-center ff-inset shrink-0 whitespace-nowrap ${
      isMobile ? 'p-0.5 rounded-lg' : 'p-0.5 sm:p-1 rounded-xl'
    }`}
  >
    <button
      type="button"
      onClick={() => onSwitch('resident')}
      aria-pressed={!isFarmerActive}
      className={`flex items-center gap-1.5 font-semibold transition whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
        isMobile ? 'min-h-[28px] px-2.5 py-0.5 rounded-md text-[11px]' : 'min-h-[32px] sm:min-h-[34px] px-3 py-1 rounded-lg text-xs'
      } ${
        !isFarmerActive
          ? 'bg-white dark:bg-[#23332B] text-emerald-800 dark:text-emerald-200 shadow-xs'
          : 'text-gray-600 dark:text-stone-400 hover:text-gray-900 dark:hover:text-stone-100'
      }`}
    >
      <Store className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
      <span>Marketplace</span>
    </button>
    <button
      type="button"
      onClick={() => onSwitch('farmer')}
      aria-pressed={isFarmerActive}
      className={`flex items-center gap-1.5 font-semibold transition whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
        isMobile ? 'min-h-[28px] px-2.5 py-0.5 rounded-md text-[11px]' : 'min-h-[32px] sm:min-h-[34px] px-3 py-1 rounded-lg text-xs'
      } ${
        isFarmerActive
          ? 'bg-white dark:bg-[#23332B] text-amber-700 dark:text-amber-300 shadow-xs'
          : 'text-gray-600 dark:text-stone-400 hover:text-amber-700 dark:hover:text-amber-300'
      }`}
    >
      <Tractor className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
      <span>Farmer &amp; Admin</span>
      {isFarmerAuthenticated ? (
        <Unlock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-emerald-600 shrink-0" aria-hidden="true" />
      ) : (
        <Lock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-600 shrink-0" aria-hidden="true" />
      )}
    </button>
  </div>
);

interface CartTriggerButtonProps {
  isFarmerActive: boolean;
  cartItemsCount: number;
  totalPaise: number;
  onOpenCart: () => void;
  onLockFarmer: () => void;
  lockLabel: string;
}

const CartTriggerButton: React.FC<CartTriggerButtonProps> = ({
  isFarmerActive,
  cartItemsCount,
  totalPaise,
  onOpenCart,
  onLockFarmer,
  lockLabel,
}) => {
  if (isFarmerActive) {
    return (
      <button
        type="button"
        onClick={onLockFarmer}
        aria-label="Lock farmer terminal"
        className="shrink-0 whitespace-nowrap px-3 sm:px-3.5 py-2 rounded-xl ff-btn-surface text-xs sm:text-sm font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
      >
        <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">{lockLabel}</span>
        <span className="sm:hidden">Lock</span>
      </button>
    );
  }

  return (
    <button
      id="cart-drawer-trigger"
      type="button"
      aria-label={`Open shopping cart, ${cartItemsCount} items, total ${formatInrFromPaise(totalPaise)}`}
      onClick={onOpenCart}
      className="shrink-0 whitespace-nowrap bg-emerald-700 hover:bg-emerald-800 text-white px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold tabular-nums shadow-xs flex items-center gap-1.5 cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1"
    >
      <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
      <span className="sm:hidden">Cart · {cartItemsCount}</span>
      <span className="hidden sm:inline">
        Cart ({cartItemsCount} · {formatInrFromPaise(totalPaise)})
      </span>
    </button>
  );
};

interface NotificationsPopoverProps {
  notifications: AppNotification[];
  unreadCount: number;
  isOpen: boolean;
  titleLabel: string;
  clearLabel: string;
  emptyLabel: string;
  onToggle: () => void;
  onClear: () => void;
}

const NotificationsPopover: React.FC<NotificationsPopoverProps> = ({
  notifications,
  unreadCount,
  isOpen,
  titleLabel,
  clearLabel,
  emptyLabel,
  onToggle,
  onClear,
}) => (
  <div className="relative shrink-0">
    <button
      type="button"
      aria-expanded={isOpen}
      aria-label={`Notifications (${unreadCount} unread)`}
      onClick={onToggle}
      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full ff-btn-surface flex items-center justify-center relative shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
      title="Notifications"
    >
      <Bell className="w-4 h-4 text-gray-700 dark:text-stone-200" aria-hidden="true" />
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full ff-btn-amber text-[10px] font-bold flex items-center justify-center tabular-nums">
          {unreadCount}
        </span>
      )}
    </button>

    {isOpen && (
      <div className="fixed sm:absolute right-2.5 left-2.5 sm:left-auto sm:right-0 mt-2 sm:w-96 ff-raised rounded-2xl p-3.5 z-50 shadow-lg">
        <div className="flex items-center justify-between pb-2.5 border-b border-stone-200/80 dark:border-emerald-950/60">
          <div className="font-semibold text-xs text-gray-900 dark:text-stone-100 flex items-center gap-1.5">
            <Bell className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{titleLabel}</span>
          </div>
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 hover:underline rounded cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              {clearLabel}
            </button>
          )}
        </div>

        <div className="max-h-72 overflow-y-auto divide-y divide-stone-100 dark:divide-emerald-950/50 mt-1">
          {notifications.length === 0 ? (
            <div className="py-8 text-center text-xs text-gray-600 dark:text-stone-400">
              {emptyLabel}
            </div>
          ) : (
            notifications.map((notif) => (
              <div key={notif.id} className="py-2.5 text-xs">
                <div className="flex items-center justify-between font-semibold text-gray-900 dark:text-stone-100">
                  <span className="truncate mr-2">{notif.title}</span>
                  <span className="text-[10px] text-gray-500 font-normal shrink-0 tabular-nums">
                    {notif.timestamp}
                  </span>
                </div>
                <p className="text-gray-600 dark:text-stone-400 text-[11px] mt-0.5">{notif.message}</p>
              </div>
            ))
          )}
        </div>
      </div>
    )}
  </div>
);

interface UserAccountMenuProps {
  currentUser: AppUser;
  activeTab: 'catalog' | 'orders' | 'farmer';
  customerOrdersCount: number;
  isOpen: boolean;
  isDarkMode: boolean;
  language: LanguageCode;
  biometricLabel: string;
  logoutLabel: string;
  onToggle: () => void;
  onSwitchResident: () => void;
  onOpenOrders: () => void;
  onOpenComplaint: () => void;
  onToggleDarkMode: () => void;
  onChangeLanguage: (lang: LanguageCode) => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

const UserAccountMenu: React.FC<UserAccountMenuProps> = ({
  currentUser,
  activeTab,
  customerOrdersCount,
  isOpen,
  isDarkMode,
  language,
  biometricLabel,
  logoutLabel,
  onToggle,
  onSwitchResident,
  onOpenOrders,
  onOpenComplaint,
  onToggleDarkMode,
  onChangeLanguage,
  onOpenAuth,
  onLogout,
}) => (
  <div className="relative shrink-0">
    <button
      type="button"
      aria-expanded={isOpen}
      aria-label="Account, live orders, language, and theme menu"
      onClick={onToggle}
      className="h-9 sm:h-10 flex items-center gap-1 p-1 pr-1.5 rounded-full ff-btn-surface shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
    >
      {currentUser.avatar ? (
        <img
          src={currentUser.avatar}
          alt={`${currentUser.name} profile`}
          width={32}
          height={32}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover"
          referrerPolicy="no-referrer"
        />
      ) : (
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full ff-btn-green flex items-center justify-center font-display font-bold text-xs shrink-0">
          {currentUser.name[0] || <UserIcon className="w-3.5 h-3.5" aria-hidden="true" />}
        </div>
      )}
      <ChevronDown className="w-3.5 h-3.5 text-gray-500 shrink-0" aria-hidden="true" />
    </button>

    {isOpen && (
      <div className="fixed sm:absolute right-2.5 sm:right-0 mt-2 w-72 ff-raised rounded-2xl p-3 z-50 space-y-2.5 shadow-lg">
        <div className="px-2 pb-2.5 border-b border-stone-200/80 dark:border-emerald-950/60">
          <div className="font-semibold text-xs text-gray-900 dark:text-stone-100 truncate">
            {currentUser.name}
          </div>
          <div className="text-[11px] text-gray-600 dark:text-stone-400 truncate">
            {currentUser.email}
          </div>
          <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium mt-1 flex items-center gap-1">
            <Fingerprint className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>{currentUser.passkeyEnabled ? 'Biometric Passkey Active' : 'Passkey Ready'}</span>
          </div>
        </div>

        <div className="space-y-1">
          <button
            type="button"
            onClick={onSwitchResident}
            className="min-h-[36px] w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-medium text-gray-700 dark:text-stone-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <span className="flex items-center gap-2">
              <Store className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>Marketplace Catalog</span>
            </span>
            {activeTab === 'catalog' && <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={onOpenOrders}
            className="min-h-[36px] w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-medium text-gray-700 dark:text-stone-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <span className="flex items-center gap-2">
              <Package className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>My Live Orders</span>
            </span>
            {customerOrdersCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold tabular-nums">
                {customerOrdersCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenComplaint}
            className="min-h-[36px] w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-medium text-gray-700 dark:text-stone-200 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <AlertCircle className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
            <span>Report Quality Issue</span>
          </button>
        </div>

        <div className="pt-2 border-t border-stone-200/80 dark:border-emerald-950/60 space-y-2 px-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-600 dark:text-stone-400 font-medium flex items-center gap-1.5">
              {isDarkMode ? (
                <Sun className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              )}
              <span>Appearance</span>
            </span>
            <button
              id="theme-toggle-btn"
              type="button"
              onClick={onToggleDarkMode}
              className="min-h-[32px] px-3 py-1 rounded-full ff-btn-surface text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              {isDarkMode ? 'Light' : 'Dark'}
            </button>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label
              htmlFor="user-menu-lang-select"
              className="text-gray-600 dark:text-stone-400 font-medium flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>Language</span>
            </label>
            <select
              id="user-menu-lang-select"
              aria-label="Language"
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
              className="min-h-[32px] px-2.5 py-1 rounded-full ff-inset-input text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="pt-2 border-t border-stone-200/80 dark:border-emerald-950/60 flex flex-col gap-1">
          <button
            type="button"
            onClick={onOpenAuth}
            className="min-h-[36px] w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-medium text-gray-700 dark:text-stone-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <Fingerprint className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <span>{biometricLabel}</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="min-h-[36px] w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{logoutLabel}</span>
          </button>
        </div>
      </div>
    )}
  </div>
);

/**
 * Two-tier responsive header:
 * Tier 1: 64px (h-16) main bar with logo, location selector, desktop-only search (lg:),
 * segmented switcher (md:), cart button, bell & profile menu.
 * Tier 2: Sub-bar for mobile & tablet (lg:hidden) with full-width search input and compact mode switcher.
 */
export const Header: React.FC<HeaderProps> = ({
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
  const [isNotifMenuOpen, setIsNotifMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isAnnouncementDismissed, setIsAnnouncementDismissed] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSocietyMenuOpen(false);
        setIsNotifMenuOpen(false);
        setIsUserMenuOpen(false);
        if (document.activeElement === searchInputRef.current) {
          searchInputRef.current?.blur();
        }
        return;
      }

      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
          return;
        }
        e.preventDefault();
        if (activeTab !== 'catalog') {
          if (currentUser.role === 'farmer_admin') switchRole('resident');
          setActiveTab('catalog');
        }
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, currentUser.role, setActiveTab, switchRole]);

  const cartItemsCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const totalPaise = useMemo(
    () =>
      calculateCartTotalsPaise(
        cart,
        currentSociety?.currentDiscountPercent ?? 0,
        storeSettings
      ).totalPaise,
    [cart, currentSociety?.currentDiscountPercent, storeSettings]
  );

  const isFarmerActive = activeTab === 'farmer';
  const brandName = storeSettings?.appName || t('brand_name') || 'FreshFarma';
  const isDefaultBrand = brandName === 'FreshFarma';

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (activeTab !== 'catalog' && value.trim()) {
      if (currentUser.role === 'farmer_admin') switchRole('resident');
      setActiveTab('catalog');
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

  const handleOpenOrders = () => {
    if (currentUser.role === 'farmer_admin') switchRole('resident');
    setActiveTab('orders');
    setIsUserMenuOpen(false);
  };

  const toggleNotifs = () => {
    const next = !isNotifMenuOpen;
    setIsNotifMenuOpen(next);
    setIsSocietyMenuOpen(false);
    setIsUserMenuOpen(false);
    if (next) markNotificationsAsRead();
  };

  const toggleUserMenu = () => {
    setIsUserMenuOpen((prev) => !prev);
    setIsSocietyMenuOpen(false);
    setIsNotifMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#17221C]/95 backdrop-blur-md border-b border-stone-200 dark:border-emerald-950/70 shadow-xs transition-colors">
      {storeSettings?.showAnnouncement &&
        storeSettings?.announcementBanner &&
        !isAnnouncementDismissed && (
          <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-amber-700 text-white px-3 py-1 text-[11px] sm:text-xs">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
              <span className="font-semibold truncate">{storeSettings.announcementBanner}</span>
              <button
                type="button"
                onClick={() => setIsAnnouncementDismissed(true)}
                className="text-white/90 hover:text-white px-1 py-0.5 font-bold shrink-0 rounded cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                aria-label="Dismiss announcement"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

      {/* Main Bar: 64px (h-16) clean flex row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left Cluster */}
        <div className="flex items-center gap-2.5 shrink-0">
          <BrandLogo
            brandName={brandName}
            isDefaultBrand={isDefaultBrand}
            onHomeClick={() => handleSectionSwitch('resident')}
          />
          <SocietySelector
            societies={societies}
            currentSociety={currentSociety}
            isOpen={isSocietyMenuOpen}
            label={t('society_select')}
            onToggle={() => {
              setIsSocietyMenuOpen((prev) => !prev);
              setIsNotifMenuOpen(false);
              setIsUserMenuOpen(false);
            }}
            onSelect={(soc) => {
              setCurrentSociety(soc);
              setSelectedSlot(soc.deliverySlots[0]);
              setIsSocietyMenuOpen(false);
            }}
          />
        </div>

        {/* Center Search Bar (Desktop Only >= 1024px) */}
        <div className="hidden lg:flex flex-1 min-w-[240px] max-w-md mx-2">
          <DesktopSearchBar
            searchInputRef={searchInputRef}
            searchQuery={searchQuery}
            onChangeQuery={handleSearchChange}
          />
        </div>

        {/* Right Action Cluster */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:inline-flex shrink-0 whitespace-nowrap">
            <ModeSwitcher
              isFarmerActive={isFarmerActive}
              isFarmerAuthenticated={isFarmerAuthenticated}
              onSwitch={handleSectionSwitch}
            />
          </div>

          <CartTriggerButton
            isFarmerActive={isFarmerActive}
            cartItemsCount={cartItemsCount}
            totalPaise={totalPaise}
            onOpenCart={() => setIsCartDrawerOpen(true)}
            onLockFarmer={lockFarmer}
            lockLabel={t('lock_terminal')}
          />

          <NotificationsPopover
            notifications={notifications}
            unreadCount={unreadNotificationCount}
            isOpen={isNotifMenuOpen}
            titleLabel={t('notifications')}
            clearLabel={t('clear_cart')}
            emptyLabel={t('synced_now')}
            onToggle={toggleNotifs}
            onClear={clearNotifications}
          />

          <UserAccountMenu
            currentUser={currentUser}
            activeTab={activeTab}
            customerOrdersCount={customerOrders.length}
            isOpen={isUserMenuOpen}
            isDarkMode={isDarkMode}
            language={language}
            biometricLabel={t('biometric_login')}
            logoutLabel={t('logout')}
            onToggle={toggleUserMenu}
            onSwitchResident={() => {
              handleSectionSwitch('resident');
              setIsUserMenuOpen(false);
            }}
            onOpenOrders={handleOpenOrders}
            onOpenComplaint={() => {
              openComplaintModal();
              setIsUserMenuOpen(false);
            }}
            onToggleDarkMode={toggleDarkMode}
            onChangeLanguage={setLanguage}
            onOpenAuth={() => {
              setIsAuthModalOpen(true);
              setIsUserMenuOpen(false);
            }}
            onLogout={() => {
              logout();
              setIsUserMenuOpen(false);
            }}
          />
        </div>
      </div>

      {/* Sub-Bar for Mobile & Tablet (lg:hidden) */}
      <div className="lg:hidden border-t border-stone-100 dark:border-emerald-950/60 px-4 py-2 bg-white dark:bg-[#17221C] space-y-2">
        <div className="relative w-full flex items-center">
          <label htmlFor="header-search-mobile" className="sr-only">
            Search fresh vegetables, fruits, or leafy greens
          </label>
          <Search
            className="w-4 h-4 text-gray-500 dark:text-stone-400 absolute left-3 pointer-events-none shrink-0"
            aria-hidden="true"
          />
          <input
            id="header-search-mobile"
            type="search"
            aria-label="Search fresh produce"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search fresh vegetables, fruits, herbs..."
            className="w-full h-10 pl-9 pr-10 rounded-xl border border-stone-200 dark:border-emerald-950/70 bg-stone-50 dark:bg-[#111A15] text-sm text-gray-900 dark:text-stone-100 placeholder:text-gray-500 dark:placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              aria-label="Clear mobile search query"
              className="absolute right-2.5 w-6 h-6 rounded-full bg-stone-200/80 dark:bg-emerald-950/80 hover:bg-stone-300 dark:hover:bg-emerald-900 text-gray-700 dark:text-stone-300 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 md:hidden">
          <ModeSwitcher
            isFarmerActive={isFarmerActive}
            isFarmerAuthenticated={isFarmerAuthenticated}
            onSwitch={handleSectionSwitch}
            isMobile
          />
          <div className="sm:hidden shrink-0">
            <SocietySelector
              societies={societies}
              currentSociety={currentSociety}
              isOpen={isSocietyMenuOpen}
              label={t('society_select')}
              onToggle={() => {
                setIsSocietyMenuOpen((prev) => !prev);
                setIsNotifMenuOpen(false);
                setIsUserMenuOpen(false);
              }}
              onSelect={(soc) => {
                setCurrentSociety(soc);
                setSelectedSlot(soc.deliverySlots[0]);
                setIsSocietyMenuOpen(false);
              }}
              isMobileChip
            />
          </div>
        </div>
      </div>
    </header>
  );
};

export const Navbar = Header;
export default Header;
