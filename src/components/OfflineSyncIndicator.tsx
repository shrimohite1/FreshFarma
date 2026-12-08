import React from 'react';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';

/**
 * Live network connectivity and offline sync queue banner with `aria-live="polite"`.
 */
export const OfflineSyncIndicator: React.FC = () => {
  const { isOnline, pendingSyncCount, syncPendingActions, isSyncing } = useApp();

  if (isOnline && pendingSyncCount === 0) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-4 left-3 sm:left-4 z-40 animate-in fade-in slide-in-from-bottom-4"
    >
      <div
        className={`px-4 py-2.5 rounded-full text-xs font-semibold flex items-center gap-2.5 ${
          isOnline
            ? 'ff-raised text-stone-900 dark:text-stone-100'
            : 'ff-btn-amber text-white'
        }`}
      >
        {isOnline ? (
          <Wifi className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
        ) : (
          <WifiOff className="w-4 h-4 text-white animate-pulse" aria-hidden="true" />
        )}

        <div>
          <span className="font-bold">{isOnline ? 'Online' : 'Offline Mode'}</span>
          {pendingSyncCount > 0 && (
            <span className="text-[11px] font-medium opacity-90 block tabular-nums">
              {pendingSyncCount} action{pendingSyncCount > 1 ? 's' : ''} queued in local storage
            </span>
          )}
        </div>

        {isOnline && pendingSyncCount > 0 && (
          <button
            type="button"
            onClick={() => void syncPendingActions()}
            disabled={isSyncing}
            className="ff-btn-green ff-focus ml-1 min-h-[32px] px-3 rounded-full text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Sync</span>
          </button>
        )}
      </div>
    </div>
  );
};
