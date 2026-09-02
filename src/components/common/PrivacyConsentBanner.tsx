import React, { useState, useEffect } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { Link } from 'react-router-dom';

const CONSENT_KEY = 'ahh_privacy_consent_accepted';

export const PrivacyConsentBanner: React.FC = () => {
  const [hasConsent, setHasConsent] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CONSENT_KEY);
      if (!stored) {
        setHasConsent(false);
      }
    } catch {
      setHasConsent(true);
    }
  }, []);

  const handleAccept = () => {
    try {
      localStorage.setItem(CONSENT_KEY, 'true');
    } catch {
      // ignore
    }
    setHasConsent(true);
  };

  if (hasConsent) return null;

  return (
    <aside
      aria-label="Privacy and cookie consent notice"
      className="fixed bottom-16 sm:bottom-6 left-3 right-3 sm:left-auto sm:right-6 sm:max-w-md z-40 max-w-[calc(100vw-24px)] box-border animate-in fade-in slide-in-from-bottom-3 pointer-events-auto"
    >
      <div className="w-full glass-panel-glow rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-ocean-700/90 shadow-2xl space-y-2.5 bg-ocean-950/95 backdrop-blur-xl box-border overflow-hidden">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 text-cyanGlow font-bold text-xs min-w-0">
            <ShieldCheck className="w-4 h-4 text-cyanGlow flex-shrink-0" />
            <span className="truncate">First-Party Privacy & Transparency</span>
          </div>
          <button
            onClick={handleAccept}
            className="text-slate-400 hover:text-white p-1 -mr-1 -mt-1 flex-shrink-0"
            aria-label="Close notice"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <p className="text-[11px] text-slate-300 leading-relaxed break-words">
          Aqua Hobbyists Kudla uses first-party cookies and coarse location data (taluk/locality) to connect local breeders and buyers across Dakshina Kannada & Udupi. We do not sell user data or use third-party trackers.
        </p>

        <div className="flex items-center justify-between gap-3 pt-1 text-xs">
          <Link
            to="/legal/privacy"
            className="text-cyanGlow hover:underline text-[11px] flex-shrink-0 font-medium"
          >
            Privacy Policy
          </Link>
          <button
            onClick={handleAccept}
            className="px-4 py-1.5 sm:py-2 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow text-ocean-950 font-bold text-[11px] shadow-glow-cyan hover:opacity-90 transition-all flex-shrink-0"
          >
            Got It
          </button>
        </div>
      </div>
    </aside>
  );
};
