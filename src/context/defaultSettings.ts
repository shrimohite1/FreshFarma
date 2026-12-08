import type { StoreSettings } from '../types';

/**
 * Default FreshFarma storefront configuration, localStorage keys, and audio notification chime.
 * @module context/defaultSettings
 */

export const STORAGE_KEYS = {
  LANG: 'farmfresh_lang',
  THEME: 'farmfresh_theme',
  CART: 'farmfresh_cart',
  ORDERS: 'farmfresh_orders',
  MY_ORDER_IDS: 'farmfresh_my_order_ids',
  MY_ORDER_TOKENS: 'farmfresh_my_order_tokens',
  COMPLAINTS: 'farmfresh_complaints',
  OFFLINE_QUEUE: 'farmfresh_offline_queue',
  STORE_SETTINGS: 'farmfresh_store_settings',
} as const;

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  appName: 'FreshFarma',
  appTagline: 'Direct Farm-to-Society Fresh Produce • 0% Middlemen',
  announcementBanner: 'Fresh farm harvest delivered directly to your society gate.',
  showAnnouncement: false,
  heroBadgeText: 'Direct Society Delivery',

  farmName: 'Sahyadri Natural Agro Orchards',
  farmerName: 'Kisanrao V. Patil',
  farmerPhone: '+91 98221 00987',
  farmerEmail: 'farmer.kisan@sahyadriagro.in',
  upiId: 'freshfarma.kisan@okhdfcbank',
  upiBeneficiaryName: 'Kisanrao Patil (FreshFarma Collective)',
  paymentQrUrl: '',
  paymentQrNotes: 'Scan using any UPI App (Google Pay, PhonePe, Paytm, BHIM)',
  farmAddress: 'Survey 42, Purandar Valley, Saswad, Pune, Maharashtra 412301',
  farmDistanceKm: 18,
  farmBio:
    'Family-owned organic orchard cultivating indigenous heirlooms with drip irrigation & solar pump power since 2012.',

  cutoffTime: '09:00 PM',
  morningSlotTitle: 'Morning Slot',
  morningSlotRange: '06:30 AM - 08:30 AM',
  eveningSlotTitle: 'Evening Drop',
  eveningSlotRange: '05:00 PM - 07:30 PM',
  operatingDays: 'Daily Drops (Monday to Sunday)',

  deliveryFee: 0,
  freeDeliveryThreshold: 199,
  minOrderAmount: 99,
  societyBulkDiscountPercent: 10,

  guaranteeHeadline: '100% Rotten-Free Replacement Guarantee',
  guaranteePolicy:
    'If any vegetable or fruit arrives damaged, spoiled, or rotten, report it within 24 hours. We provide an instant free replacement in tomorrow morning society drop or an immediate 100% UPI refund.',
  supportWhatsapp: '+91 98221 00987',
  supportHours: '6:00 AM - 9:30 PM Daily',
};

interface WebkitWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

/**
 * Plays a gentle synthesized two-tone Web Audio chime for new notifications.
 * Silently ignores browser autoplay restrictions when audio context is blocked.
 */
export function playNotificationChime(): void {
  try {
    const win = window as WebkitWindow;
    const AudioCtx = window.AudioContext || win.webkitAudioContext;
    if (!AudioCtx) return;
    const audioCtx = new AudioCtx();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.35);
  } catch {
    // AudioContext blocked until user interaction
  }
}
