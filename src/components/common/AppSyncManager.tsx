import React, { useEffect, useRef, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { dbService } from '../../services/dbService';
import { isSupabaseConfigured } from '../../lib/supabase';

const SYNC_COOLDOWN_MS = 3_000;
const VERSION_CHECK_COOLDOWN_MS = 30_000;
const VERSION_POLL_INTERVAL_MS = 120_000;

/**
 * Global background sync & deployment freshness manager:
 * 1. Re-syncs Supabase automatically when returning to an open tab or regaining connectivity.
 * 2. Polls /version.json (in production builds) to notify open tabs whenever a new deploy is live.
 */
export const AppSyncManager: React.FC = () => {
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const lastSyncRef = useRef<number>(0);
  const lastVersionCheckRef = useRef<number>(0);

  useEffect(() => {
    const triggerCloudSync = () => {
      if (!isSupabaseConfigured()) return;
      const now = Date.now();
      if (now - lastSyncRef.current < SYNC_COOLDOWN_MS) return;
      lastSyncRef.current = now;
      dbService.syncWithSupabase().catch(() => {});
    };

    const checkAppVersion = async (force = false) => {
      if (import.meta.env.DEV) return;
      const currentBuildId = typeof __APP_BUILD_ID__ === 'string' ? __APP_BUILD_ID__ : '';
      if (!currentBuildId) return;

      const now = Date.now();
      if (!force && now - lastVersionCheckRef.current < VERSION_CHECK_COOLDOWN_MS) return;
      lastVersionCheckRef.current = now;

      try {
        const res = await fetch(`/version.json?t=${now}`, {
          cache: 'no-store',
          headers: { 'Cache-Control': 'no-cache' },
        });
        if (!res.ok) return;
        const data = (await res.json()) as { buildId?: string };
        if (data?.buildId && data.buildId !== currentBuildId) {
          setUpdateAvailable(true);
          setDismissed(false);
        }
      } catch {
        // Ignore transient network errors when checking version manifest
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        triggerCloudSync();
        checkAppVersion();
      }
    };

    const handleFocus = () => {
      triggerCloudSync();
      checkAppVersion();
    };

    const handleOnline = () => {
      triggerCloudSync();
      checkAppVersion(true);
    };

    // Initial version check shortly after mount
    const initialTimer = window.setTimeout(() => {
      checkAppVersion(true);
    }, 5_000);

    // Periodic check for long-running open tabs
    const pollInterval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        checkAppVersion();
      }
    }, VERSION_POLL_INTERVAL_MS);

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('online', handleOnline);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(pollInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (!updateAvailable || dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-5 right-4 z-[60] max-w-sm glass-panel-glow border border-cyanGlow/50 bg-ocean-900/95 backdrop-blur-xl rounded-2xl p-3.5 shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3"
    >
      <div className="w-9 h-9 rounded-xl bg-aqua-950 border border-aqua-500/40 text-cyanGlow flex items-center justify-center flex-shrink-0">
        <RefreshCw className="w-4 h-4" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-white">New update available</p>
        <p className="text-[11px] text-slate-300 leading-snug">
          A newer version of Aqua Hobbyists Hub is live. Refresh to load the latest fixes.
        </p>
      </div>

      <div className="flex items-center gap-1.5 flex-shrink-0">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-3 py-1.5 rounded-xl bg-aqua-500 hover:bg-aqua-400 text-ocean-950 text-xs font-bold shadow-glow-cyan/40 transition-colors"
        >
          Refresh
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss update notice"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-ocean-800 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
