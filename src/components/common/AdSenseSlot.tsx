import React from 'react';
import { dbService } from '../../services/dbService';
import { useAuth } from '../../context/AuthContext';
import { Sparkles, ShieldCheck } from 'lucide-react';

interface AdSenseSlotProps {
  slotType: 'HOMEPAGE_BANNER' | 'CATEGORY_SIDEBAR' | 'SEARCH_BOTTOM' | 'PRODUCT_DETAIL';
  className?: string;
}

export const AdSenseSlot: React.FC<AdSenseSlotProps> = ({ slotType, className = '' }) => {
  const settings = dbService.getMonetizationSettings();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  // If ads are disabled platform-wide and not an admin previewing, render nothing
  if (!settings.ads_enabled && !isAdmin) {
    return null;
  }

  const slotId =
    slotType === 'HOMEPAGE_BANNER'
      ? settings.adsense_ad_slots.homepage_banner_slot_id
      : slotType === 'CATEGORY_SIDEBAR'
      ? settings.adsense_ad_slots.category_sidebar_slot_id
      : slotType === 'SEARCH_BOTTOM'
      ? settings.adsense_ad_slots.search_bottom_slot_id
      : settings.adsense_ad_slots.product_detail_slot_id;

  const isConfigured = Boolean(settings.adsense_publisher_id && slotId);

  // If live and configured, render the real responsive Google AdSense container
  if (settings.ads_enabled && isConfigured) {
    return (
      <div className={`my-4 flex flex-col items-center justify-center overflow-hidden ${className}`}>
        <span className="text-[9px] uppercase tracking-wider text-slate-500 font-mono mb-1">
          Advertisement
        </span>
        <div className="w-full max-w-4xl min-h-[90px] bg-ocean-950/60 rounded-xl border border-ocean-800 flex items-center justify-center p-2 text-center text-xs text-slate-400">
          <ins
            className="adsbygoogle"
            style={{ display: 'block', width: '100%', minHeight: '90px' }}
            data-ad-client={settings.adsense_publisher_id}
            data-ad-slot={slotId}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        </div>
      </div>
    );
  }

  // If Admin is viewing but ads are inactive or unconfigured, display an unobtrusive indicator
  if (isAdmin) {
    return (
      <div
        className={`my-3 p-3 rounded-xl border border-dashed border-ocean-700 bg-ocean-950/50 text-slate-400 text-xs flex items-center justify-between gap-3 ${className}`}
      >
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>
            <strong>AdSense Slot ({slotType})</strong>:{' '}
            {settings.ads_enabled ? 'Enabled' : 'Disabled (Hidden from Buyers)'}
            {!isConfigured && ' • Needs Publisher ID / Slot ID'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-cyanGlow">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Admin Preview</span>
        </div>
      </div>
    );
  }

  return null;
};
