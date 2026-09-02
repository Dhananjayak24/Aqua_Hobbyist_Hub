import React, { useState, useEffect } from 'react';
import { WifiOff, Wifi } from 'lucide-react';

export const NetworkStatusBanner: React.FC = () => {
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [showReconnected, setShowReconnected] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowReconnected(true);
      const timer = setTimeout(() => setShowReconnected(false), 4000);
      return () => clearTimeout(timer);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowReconnected(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline && !showReconnected) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-50 max-w-[calc(100vw-32px)] box-border animate-in fade-in slide-in-from-bottom-2 pointer-events-none">
      {!isOnline ? (
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-rose-950/90 border border-rose-500/60 text-rose-200 text-xs shadow-2xl backdrop-blur-md">
          <WifiOff className="w-4 h-4 text-rose-400 animate-pulse flex-shrink-0" />
          <span>You are currently offline. Marketplace changes will sync when reconnected.</span>
        </div>
      ) : (
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-emerald-950/90 border border-emerald-500/60 text-emerald-200 text-xs shadow-2xl backdrop-blur-md">
          <Wifi className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>Back online! Centralized data sync restored.</span>
        </div>
      )}
    </div>
  );
};
