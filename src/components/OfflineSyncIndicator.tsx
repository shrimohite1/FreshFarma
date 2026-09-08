import React from 'react';
import { Wifi, WifiOff, RefreshCw, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const OfflineSyncIndicator: React.FC = () => {
  const { isOnline, pendingSyncCount, syncPendingActions, isSyncing } = useApp();

  if (isOnline && pendingSyncCount === 0) {
    return null; // Keep the UI clean when all synced
  }

  return (
    <div className="fixed bottom-4 left-4 z-40 animate-in fade-in slide-in-from-bottom-4">
      <div
        className={`px-4 py-2.5 rounded-xl shadow-xl backdrop-blur-md border text-xs font-semibold flex items-center gap-2.5 ${
          isOnline
            ? 'bg-[#2D2D2A]/95 text-[#F5F5F0] border-[#5A5A40]'
            : 'bg-[#8C4E34]/95 text-white border-[#8C4E34]'
        }`}
      >
        {isOnline ? (
          <Wifi className="w-4 h-4 text-[#C5C5B0]" />
        ) : (
          <WifiOff className="w-4 h-4 text-[#F5F5F0] animate-pulse" />
        )}

        <div>
          <span className="font-bold">{isOnline ? 'Online' : 'Offline Mode'}</span>
          {pendingSyncCount > 0 && (
            <span className="text-[11px] font-normal opacity-90 block">
              {pendingSyncCount} action{pendingSyncCount > 1 ? 's' : ''} queued in local storage
            </span>
          )}
        </div>

        {isOnline && pendingSyncCount > 0 && (
          <button
            onClick={syncPendingActions}
            disabled={isSyncing}
            className="ml-2 px-2.5 py-1 bg-[#5A5A40] hover:bg-[#484833] text-white rounded-lg text-[10px] font-bold flex items-center gap-1 transition"
          >
            <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>
        )}
      </div>
    </div>
  );
};
