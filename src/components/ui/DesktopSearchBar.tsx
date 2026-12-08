/**
 * Desktop inline search bar with keyboard shortcut indicator.
 * Shown only on large screens (lg: >= 1024px).
 * @module components/ui/DesktopSearchBar
 */
import React from 'react';
import { Search, X } from 'lucide-react';

export interface DesktopSearchBarProps {
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  searchQuery: string;
  onChangeQuery: (value: string) => void;
}

export const DesktopSearchBar: React.FC<DesktopSearchBarProps> = ({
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
