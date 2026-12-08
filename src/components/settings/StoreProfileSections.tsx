import React from 'react';
import {
  User,
  Phone,
  Store,
  Mail,
  Save,
  Sparkles,
  Megaphone,
  MapPin,
  CreditCard,
  Clock,
  DollarSign,
  ShieldCheck,
  Sunrise,
  Sunset,
  Sprout,
} from 'lucide-react';
import type { StoreSettings } from '../../types';
import type { SettingsSection } from './SettingsHubCards';

interface StoreProfileSectionsProps {
  activeSection: SettingsSection;
  formData: StoreSettings;
  onChange: <K extends keyof StoreSettings>(field: K, value: StoreSettings[K]) => void;
  onQuickSaveProfile: (updates: Partial<StoreSettings>) => void;
}

const INPUT_CLASS =
  'ff-inset-input w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-semibold text-stone-900 dark:text-stone-100';

const TEXTAREA_CLASS =
  'ff-inset-input w-full px-3.5 py-2.5 rounded-xl text-xs font-medium text-stone-900 dark:text-stone-100';

/**
 * Renders storefront configuration panels (Farmer Identity, Branding, Farm Origin,
 * Delivery Timings, Pricing Rules, Guarantee Policy, and Live Storefront Preview).
 */
export const StoreProfileSections: React.FC<StoreProfileSectionsProps> = ({
  activeSection,
  formData,
  onChange,
  onQuickSaveProfile,
}) => {
  if (activeSection === 'farmer_profile') {
    return (
      <div className="ff-raised p-5 sm:p-6 rounded-2xl space-y-5">
        <div className="border-b border-stone-200/80 dark:border-emerald-900/40 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-lg text-stone-900 dark:text-stone-100 flex items-center gap-2 flex-wrap">
              <User className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>Farmer Name &amp; Mobile Number</span>
              <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300">
                Seen by Customers
              </span>
            </h3>
            <p className="text-xs font-medium text-stone-600 dark:text-stone-400 mt-1">
              Update the farmer name and direct mobile number displayed to housing society customers on produce catalog cards, checkout receipts, and order delivery status.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onQuickSaveProfile({
                farmerName: formData.farmerName,
                farmerPhone: formData.farmerPhone,
                farmName: formData.farmName,
                farmerEmail: formData.farmerEmail,
              })
            }
            className="ff-btn-green ff-focus min-h-[44px] px-4 rounded-xl font-bold text-xs flex items-center gap-1.5 self-start sm:self-auto shrink-0"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Save Farmer Contact Info</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-farmer-name" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              Farmer Name (Seen by Customers) *
            </label>
            <input
              id="prof-farmer-name"
              type="text"
              value={formData.farmerName}
              onChange={(e) => onChange('farmerName', e.target.value)}
              className={INPUT_CLASS}
              placeholder="e.g. Kisan Balasaheb Shinde"
              required
            />
          </div>

          <div>
            <label htmlFor="prof-farmer-phone" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              Farmer Mobile Number *
            </label>
            <input
              id="prof-farmer-phone"
              type="text"
              value={formData.farmerPhone}
              onChange={(e) => onChange('farmerPhone', e.target.value)}
              className={`${INPUT_CLASS} font-mono tabular-nums`}
              placeholder="e.g. +91 98221 00987"
              required
            />
          </div>

          <div>
            <label htmlFor="prof-farm-name" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              Farm / Producer Collective Name
            </label>
            <input
              id="prof-farm-name"
              type="text"
              value={formData.farmName}
              onChange={(e) => onChange('farmName', e.target.value)}
              className={INPUT_CLASS}
              placeholder="e.g. Narayangaon Agro Collective"
            />
          </div>

          <div>
            <label htmlFor="prof-farmer-email" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              Farmer Official Email (Optional)
            </label>
            <input
              id="prof-farmer-email"
              type="email"
              value={formData.farmerEmail || ''}
              onChange={(e) => onChange('farmerEmail', e.target.value)}
              className={INPUT_CLASS}
              placeholder="e.g. kisan@freshfarma.in"
            />
          </div>
        </div>

        <div className="ff-inset p-4 rounded-2xl space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <span>Live Customer Preview: How Customers See Your Info</span>
            </span>
            <span className="text-[10px] uppercase font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 px-2.5 py-0.5 rounded-lg">
              Real-Time Output
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="ff-raised-sm p-3.5 rounded-xl space-y-1">
              <span className="text-[10px] uppercase font-bold text-stone-500 dark:text-stone-400 tracking-wider block">
                In Produce Details &amp; Origin Modal
              </span>
              <div className="font-display font-bold text-stone-900 dark:text-stone-100 text-base flex items-center gap-1.5">
                <Sprout className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <span>{formData.farmerName || 'Kisan Balasaheb Shinde'}</span>
              </div>
              <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                {formData.farmName || 'Narayangaon Collective'}
              </div>
              <div className="text-[11px] font-mono text-amber-700 dark:text-amber-400 font-semibold flex items-center gap-1 mt-1 tabular-nums">
                <Phone className="w-3 h-3" aria-hidden="true" />
                <span>{formData.farmerPhone || '+91 98221 00987'}</span>
              </div>
            </div>

            <div className="ff-raised-sm p-3.5 rounded-xl space-y-1">
              <span className="text-[10px] uppercase font-bold text-stone-500 dark:text-stone-400 tracking-wider block">
                In Resident Order Tracking &amp; Receipts
              </span>
              <div className="text-xs text-stone-800 dark:text-stone-200">
                Direct Farmer: <span className="font-bold">{formData.farmerName || 'Kisan Balasaheb Shinde'}</span>
              </div>
              <div className="text-xs text-emerald-700 dark:text-emerald-400">
                Direct Contact: <span className="font-semibold tabular-nums">{formData.farmerPhone || '+91 98221 00987'}</span>
              </div>
              <div className="text-[11px] text-stone-500 dark:text-stone-400">
                Payment UPI: {formData.upiId || 'freshfarma.kisan@okhdfcbank'}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === 'brand') {
    return (
      <div className="ff-raised p-5 sm:p-6 rounded-2xl space-y-5">
        <div className="border-b border-stone-200/80 dark:border-emerald-900/40 pb-3">
          <h3 className="font-display font-bold text-lg text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Store className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <span>Application Name &amp; Visual Identity</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="brand-app-name" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              App Name (Brand Name) *
            </label>
            <input
              id="brand-app-name"
              type="text"
              value={formData.appName}
              onChange={(e) => onChange('appName', e.target.value)}
              className={INPUT_CLASS}
              required
            />
          </div>
          <div>
            <label htmlFor="brand-tagline" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              Brand Tagline *
            </label>
            <input
              id="brand-tagline"
              type="text"
              value={formData.appTagline}
              onChange={(e) => onChange('appTagline', e.target.value)}
              className={INPUT_CLASS}
              required
            />
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-stone-200/80 dark:border-emerald-900/40">
          <div className="flex items-center justify-between">
            <label htmlFor="brand-announcement" className="text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider flex items-center gap-1.5">
              <Megaphone className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <span>Top Announcement Banner</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.showAnnouncement}
                onChange={(e) => onChange('showAnnouncement', e.target.checked)}
                className="w-4 h-4 rounded accent-emerald-700 cursor-pointer"
              />
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                {formData.showAnnouncement ? 'Active & Visible' : 'Hidden'}
              </span>
            </label>
          </div>
          <textarea
            id="brand-announcement"
            rows={2}
            value={formData.announcementBanner}
            onChange={(e) => onChange('announcementBanner', e.target.value)}
            className={TEXTAREA_CLASS}
          />
        </div>

        <div>
          <label htmlFor="brand-hero-badge" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
            Top Hero Badge Text
          </label>
          <input
            id="brand-hero-badge"
            type="text"
            value={formData.heroBadgeText}
            onChange={(e) => onChange('heroBadgeText', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>
    );
  }

  if (activeSection === 'farm') {
    return (
      <div className="ff-raised p-5 sm:p-6 rounded-2xl space-y-5">
        <div className="border-b border-stone-200/80 dark:border-emerald-900/40 pb-3">
          <h3 className="font-display font-bold text-lg text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <span>Farm Origin, Farmer Identity &amp; Address</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="farm-name" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              Farm Name *
            </label>
            <input
              id="farm-name"
              type="text"
              value={formData.farmName}
              onChange={(e) => onChange('farmName', e.target.value)}
              className={INPUT_CLASS}
              required
            />
          </div>
          <div>
            <label htmlFor="farm-farmer-name" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              Farmer Name *
            </label>
            <input
              id="farm-farmer-name"
              type="text"
              value={formData.farmerName}
              onChange={(e) => onChange('farmerName', e.target.value)}
              className={INPUT_CLASS}
              required
            />
          </div>
          <div>
            <label htmlFor="farm-farmer-phone" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              Farmer Phone *
            </label>
            <input
              id="farm-farmer-phone"
              type="text"
              value={formData.farmerPhone}
              onChange={(e) => onChange('farmerPhone', e.target.value)}
              className={`${INPUT_CLASS} font-mono tabular-nums`}
              required
            />
          </div>
          <div>
            <label htmlFor="farm-upi-id" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <CreditCard className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <span>Farmer Direct UPI ID *</span>
            </label>
            <input
              id="farm-upi-id"
              type="text"
              value={formData.upiId}
              onChange={(e) => onChange('upiId', e.target.value)}
              className={`${INPUT_CLASS} font-mono`}
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="farm-address" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
            Physical Farm Address &amp; Origin Description *
          </label>
          <textarea
            id="farm-address"
            rows={2}
            value={formData.farmAddress}
            onChange={(e) => onChange('farmAddress', e.target.value)}
            className={TEXTAREA_CLASS}
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="farm-distance" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              Average Distance to Societies (km)
            </label>
            <input
              id="farm-distance"
              type="number"
              value={formData.farmDistanceKm}
              onChange={(e) => onChange('farmDistanceKm', Number(e.target.value))}
              className={`${INPUT_CLASS} tabular-nums`}
              min={1}
              max={500}
            />
          </div>
          <div>
            <label htmlFor="farm-email" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>Farmer Official Email</span>
            </label>
            <input
              id="farm-email"
              type="email"
              value={formData.farmerEmail}
              onChange={(e) => onChange('farmerEmail', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label htmlFor="farm-bio" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
            Farm Story &amp; Agricultural Philosophy
          </label>
          <textarea
            id="farm-bio"
            rows={3}
            value={formData.farmBio}
            onChange={(e) => onChange('farmBio', e.target.value)}
            className={TEXTAREA_CLASS}
          />
        </div>
      </div>
    );
  }

  if (activeSection === 'timings') {
    return (
      <div className="ff-raised p-5 sm:p-6 rounded-2xl space-y-5">
        <div className="border-b border-stone-200/80 dark:border-emerald-900/40 pb-3">
          <h3 className="font-display font-bold text-lg text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <span>Operating Schedule, Cutoff &amp; Delivery Slot Timings</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="time-cutoff" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              Daily Order Cutoff Time *
            </label>
            <input
              id="time-cutoff"
              type="text"
              value={formData.cutoffTime}
              onChange={(e) => onChange('cutoffTime', e.target.value)}
              className={INPUT_CLASS}
              required
            />
          </div>
          <div>
            <label htmlFor="time-days" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              Operating Days Text *
            </label>
            <input
              id="time-days"
              type="text"
              value={formData.operatingDays}
              onChange={(e) => onChange('operatingDays', e.target.value)}
              className={INPUT_CLASS}
              required
            />
          </div>
        </div>

        <div className="ff-raised-sm p-4 rounded-xl space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <Sunrise className="w-4 h-4" aria-hidden="true" />
            <span>Morning Delivery Slot Configuration</span>
          </span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label htmlFor="slot-morn-title" className="block text-[11px] font-bold text-stone-600 dark:text-stone-400 mb-1">
                Slot Title
              </label>
              <input
                id="slot-morn-title"
                type="text"
                value={formData.morningSlotTitle}
                onChange={(e) => onChange('morningSlotTitle', e.target.value)}
                className="ff-inset-input w-full min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold text-stone-900 dark:text-stone-100"
              />
            </div>
            <div>
              <label htmlFor="slot-morn-range" className="block text-[11px] font-bold text-stone-600 dark:text-stone-400 mb-1">
                Time Window (Range)
              </label>
              <input
                id="slot-morn-range"
                type="text"
                value={formData.morningSlotRange}
                onChange={(e) => onChange('morningSlotRange', e.target.value)}
                className="ff-inset-input w-full min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold text-stone-900 dark:text-stone-100 tabular-nums"
              />
            </div>
          </div>
        </div>

        <div className="ff-raised-sm p-4 rounded-xl space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
            <Sunset className="w-4 h-4" aria-hidden="true" />
            <span>Evening Delivery Slot Configuration</span>
          </span>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label htmlFor="slot-eve-title" className="block text-[11px] font-bold text-stone-600 dark:text-stone-400 mb-1">
                Slot Title
              </label>
              <input
                id="slot-eve-title"
                type="text"
                value={formData.eveningSlotTitle}
                onChange={(e) => onChange('eveningSlotTitle', e.target.value)}
                className="ff-inset-input w-full min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold text-stone-900 dark:text-stone-100"
              />
            </div>
            <div>
              <label htmlFor="slot-eve-range" className="block text-[11px] font-bold text-stone-600 dark:text-stone-400 mb-1">
                Time Window (Range)
              </label>
              <input
                id="slot-eve-range"
                type="text"
                value={formData.eveningSlotRange}
                onChange={(e) => onChange('eveningSlotRange', e.target.value)}
                className="ff-inset-input w-full min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold text-stone-900 dark:text-stone-100 tabular-nums"
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === 'pricing') {
    return (
      <div className="ff-raised p-5 sm:p-6 rounded-2xl space-y-5">
        <div className="border-b border-stone-200/80 dark:border-emerald-900/40 pb-3">
          <h3 className="font-display font-bold text-lg text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <span>Pricing, Delivery Fees &amp; Society Pool Savings</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="price-delivery-fee" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              Standard Delivery Fee (₹)
            </label>
            <input
              id="price-delivery-fee"
              type="number"
              value={formData.deliveryFee}
              onChange={(e) => onChange('deliveryFee', Number(e.target.value))}
              className={`${INPUT_CLASS} tabular-nums`}
              min={0}
              max={200}
            />
          </div>

          <div>
            <label htmlFor="price-free-threshold" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              Free Delivery Threshold (₹) *
            </label>
            <input
              id="price-free-threshold"
              type="number"
              value={formData.freeDeliveryThreshold}
              onChange={(e) => onChange('freeDeliveryThreshold', Number(e.target.value))}
              className={`${INPUT_CLASS} tabular-nums`}
              min={0}
              max={2000}
              required
            />
          </div>

          <div>
            <label htmlFor="price-min-order" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              Minimum Order Amount (₹)
            </label>
            <input
              id="price-min-order"
              type="number"
              value={formData.minOrderAmount}
              onChange={(e) => onChange('minOrderAmount', Number(e.target.value))}
              className={`${INPUT_CLASS} tabular-nums`}
              min={0}
              max={1000}
            />
          </div>

          <div>
            <label htmlFor="price-society-discount" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              Society Tier Target Discount (%)
            </label>
            <input
              id="price-society-discount"
              type="number"
              value={formData.societyBulkDiscountPercent}
              onChange={(e) => onChange('societyBulkDiscountPercent', Number(e.target.value))}
              className={`${INPUT_CLASS} tabular-nums`}
              min={0}
              max={50}
            />
          </div>
        </div>
      </div>
    );
  }

  if (activeSection === 'guarantee') {
    return (
      <div className="ff-raised p-5 sm:p-6 rounded-2xl space-y-5">
        <div className="border-b border-stone-200/80 dark:border-emerald-900/40 pb-3">
          <h3 className="font-display font-bold text-lg text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <span>Freshness Replacement Guarantee &amp; Resident Support</span>
          </h3>
        </div>

        <div>
          <label htmlFor="guar-headline" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
            Guarantee Headline *
          </label>
          <input
            id="guar-headline"
            type="text"
            value={formData.guaranteeHeadline}
            onChange={(e) => onChange('guaranteeHeadline', e.target.value)}
            className={INPUT_CLASS}
            required
          />
        </div>

        <div>
          <label htmlFor="guar-policy" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
            Damaged &amp; Quality Issue Policy Statement *
          </label>
          <textarea
            id="guar-policy"
            rows={3}
            value={formData.guaranteePolicy}
            onChange={(e) => onChange('guaranteePolicy', e.target.value)}
            className={TEXTAREA_CLASS}
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="guar-whatsapp" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              Resident Support Helpline / WhatsApp
            </label>
            <input
              id="guar-whatsapp"
              type="text"
              value={formData.supportWhatsapp}
              onChange={(e) => onChange('supportWhatsapp', e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="guar-hours" className="block text-xs font-bold text-stone-700 dark:text-stone-200 uppercase tracking-wider mb-1.5">
              Support Operational Hours
            </label>
            <input
              id="guar-hours"
              type="text"
              value={formData.supportHours}
              onChange={(e) => onChange('supportHours', e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="ff-banner p-4 flex items-center gap-3">
        <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
        <p className="text-xs font-semibold text-stone-800 dark:text-stone-100">
          This is a live preview of how your updated settings, app name, farm address, and guarantee statement appear to society residents right now.
        </p>
      </div>

      <div className="ff-raised rounded-2xl overflow-hidden">
        {formData.showAnnouncement && (
          <div className="bg-emerald-50 dark:bg-emerald-950/60 text-stone-900 dark:text-stone-100 text-[11px] font-semibold py-2 px-4 flex items-center justify-between border-b border-stone-200/80 dark:border-emerald-900/40">
            <span className="truncate">{formData.announcementBanner}</span>
            <span className="text-[10px] bg-amber-600 text-white px-2.5 py-0.5 rounded-lg font-bold uppercase shrink-0 ml-2">
              {formData.heroBadgeText}
            </span>
          </div>
        )}

        <div className="p-4 sm:p-5 flex items-center justify-between border-b border-stone-200/80 dark:border-emerald-900/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white flex items-center justify-center font-display font-bold text-lg shadow-[var(--shadow-btn-emerald)]">
              {formData.appName.charAt(0) || 'F'}
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-stone-900 dark:text-stone-100 flex items-center gap-0.5">
                <span>{formData.appName}</span>
                <span className="text-amber-600 dark:text-amber-400">.</span>
              </h3>
              <p className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
                {formData.appTagline}
              </p>
            </div>
          </div>

          <div className="text-right text-xs tabular-nums">
            <span className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400 block">
              Cutoff: {formData.cutoffTime}
            </span>
            <span className="font-bold text-emerald-700 dark:text-emerald-400 text-[11px]">
              Drop: {formData.morningSlotRange}
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4 bg-stone-50 dark:bg-[#111a15]">
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
              Verified Producer &amp; Farm Origin
            </span>
            <div className="font-display text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
              <Sprout className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>{formData.farmName}</span>
            </div>
            <div className="text-xs font-medium text-stone-600 dark:text-stone-400 flex items-start gap-1">
              <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span className="tabular-nums">
                {formData.farmAddress} ({formData.farmDistanceKm} km from societies)
              </span>
            </div>
            <div className="text-xs text-stone-800 dark:text-stone-200 font-semibold">
              Farmer: {formData.farmerName} • UPI:{' '}
              <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">{formData.upiId}</span>
            </div>
          </div>

          <div className="ff-raised-sm space-y-1.5 p-4 rounded-xl">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{formData.guaranteeHeadline}</span>
            </span>
            <p className="text-xs font-medium text-stone-700 dark:text-stone-300 leading-relaxed">
              &ldquo;{formData.guaranteePolicy}&rdquo;
            </p>
            <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold pt-1 tabular-nums">
              Free Delivery Threshold: Orders ₹{formData.freeDeliveryThreshold}+ | Standard Delivery: ₹{formData.deliveryFee}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
