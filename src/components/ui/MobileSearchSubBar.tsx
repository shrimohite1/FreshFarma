/**
 * Mobile and Tablet Search Sub-Bar (viewports < 1024px).
 * @module components/ui/MobileSearchSubBar
 */
import React from 'react';
import { Search, X } from 'lucide-react';

export interface MobileSearchSubBarProps {
  inputId: string;
  searchQuery: string;
  onChangeQuery: (value: string) => void;
  onClearQuery: () => void;
}

/**
 * Dedicated full-width search input for screens below 1024px with clear button.
 */
export const MobileSearchSubBar: React.FC<MobileSearchSubBarProps> = ({
  inputId,
  searchQuery,
  onChangeQuery,
  onClearQuery,
}) => (
  <div className="relative w-full flex items-center">
    <label htmlFor={inputId} className="sr-only">
      Search fresh vegetables, fruits, or leafy greens
    </label>
    <Search
      className="w-4 h-4 text-gray-500 dark:text-stone-400 absolute left-3 pointer-events-none shrink-0"
      aria-hidden="true"
    />
    <input
      id={inputId}
      type="search"
      aria-label="Search fresh produce"
      value={searchQuery}
      onChange={(e) => onChangeQuery(e.target.value)}
      placeholder="Search fresh vegetables, fruits, herbs..."
      className="w-full h-10 pl-9 pr-10 rounded-xl border border-stone-200 dark:border-emerald-950/70 bg-stone-50 dark:bg-[#111A15] text-sm text-gray-900 dark:text-stone-100 placeholder:text-gray-500 dark:placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
    />
    {searchQuery ? (
      <button
        type="button"
        onClick={onClearQuery}
        aria-label="Clear mobile search query"
        className="absolute right-2.5 w-6 h-6 rounded-full bg-stone-200/80 dark:bg-emerald-950/80 hover:bg-stone-300 dark:hover:bg-emerald-900 text-gray-700 dark:text-stone-300 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
      >
        <X className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    ) : null}
  </div>
);

export default MobileSearchSubBar;
