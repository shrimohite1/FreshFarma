/**
 * Society selection button and dropdown list.
 * Allows residents to select their delivery housing society.
 * @module components/ui/SocietySelector
 */
import React from 'react';
import { MapPin, ChevronDown, Check } from 'lucide-react';
import type { HousingSociety } from '../../types';

export interface SocietySelectorProps {
  societies: HousingSociety[];
  currentSociety: HousingSociety;
  isOpen: boolean;
  label: string;
  onToggle: () => void;
  onSelect: (society: HousingSociety) => void;
  isMobileChip?: boolean;
}

const SocietyItem: React.FC<{
  soc: HousingSociety;
  isActive: boolean;
  onSelect: (soc: HousingSociety) => void;
}> = ({ soc, isActive, onSelect }) => (
  <button
    type="button"
    onClick={() => onSelect(soc)}
    className={`w-full text-left p-2.5 rounded-xl transition flex items-start justify-between gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
      isActive
        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 font-semibold'
        : 'hover:bg-stone-50 dark:hover:bg-[#1F2D25] text-gray-800 dark:text-stone-200'
    }`}
  >
    <div>
      <div className="font-semibold text-sm flex items-center gap-1.5">
        <span>{soc.name}</span>
        {isActive && (
          <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
        )}
      </div>
      <div className="text-xs text-gray-600 dark:text-stone-400">
        {soc.locality}, {soc.city}
      </div>
    </div>
  </button>
);

export const SocietySelector: React.FC<SocietySelectorProps> = ({
  societies,
  currentSociety,
  isOpen,
  label,
  onToggle,
  onSelect,
  isMobileChip = false,
}) => {
  const shortCity = currentSociety.city.split('/')[0]?.trim() || currentSociety.city;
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
          <div className="max-h-64 overflow-y-auto divide-y divide-stone-100 dark:divide-emerald-950/50 mt-1">
            {societies.map((soc) => (
              <SocietyItem
                key={soc.id}
                soc={soc}
                isActive={soc.id === currentSociety.id}
                onSelect={onSelect}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
