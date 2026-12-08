/**
 * FreshFarma geometric leaf logo and brand wordmark.
 * Pure presentation sub-component for the top header.
 * @module components/ui/HeaderLogo
 */
import React from 'react';

export interface HeaderLogoProps {
  brandName: string;
  isDefaultBrand: boolean;
  onHomeClick: () => void;
}

export const HeaderLogo: React.FC<HeaderLogoProps> = ({
  brandName,
  isDefaultBrand,
  onHomeClick,
}) => (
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
