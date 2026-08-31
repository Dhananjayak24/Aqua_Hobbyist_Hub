import React, { useState, useEffect } from 'react';
import { MonetizationNav } from '../../../components/admin/monetization/MonetizationNav';
import { dbService } from '../../../services/dbService';
import { MonetizationSettings } from '../../../types/monetization';
import { ShieldCheck, CheckCircle2, Save } from 'lucide-react';
import { Link } from 'react-router-dom';

export const MonetizationAdsPage: React.FC = () => {
  const [settings, setSettings] = useState<MonetizationSettings | null>(null);
  const [publisherId, setPublisherId] = useState<string>('');
  const [adsEnabled, setAdsEnabled] = useState<boolean>(false);
  const [autoAdsEnabled, setAutoAdsEnabled] = useState<boolean>(false);
  const [homepageSlotId, setHomepageSlotId] = useState<string>('');
  const [categorySlotId, setCategorySlotId] = useState<string>('');
  const [searchSlotId, setSearchSlotId] = useState<string>('');
  const [productSlotId, setProductSlotId] = useState<string>('');
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  useEffect(() => {
    const s = dbService.getMonetizationSettings();
    setSettings(s);
    setPublisherId(s.adsense_publisher_id || '');
    setAdsEnabled(s.ads_enabled);
    setAutoAdsEnabled(s.adsense_auto_ads_enabled);
    setHomepageSlotId(s.adsense_ad_slots.homepage_banner_slot_id || '');
    setCategorySlotId(s.adsense_ad_slots.category_sidebar_slot_id || '');
    setSearchSlotId(s.adsense_ad_slots.search_bottom_slot_id || '');
    setProductSlotId(s.adsense_ad_slots.product_detail_slot_id || '');
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    const newStatus =
      adsEnabled && publisherId.trim()
        ? 'ACTIVE'
        : publisherId.trim()
        ? 'CONFIGURED'
        : 'NOT_CONFIGURED';

    const updated = dbService.saveMonetizationSettings(
      {
        ...settings,
        ads_enabled: adsEnabled,
        adsense_publisher_id: publisherId.trim(),
        adsense_auto_ads_enabled: autoAdsEnabled,
        adsense_status: newStatus,
        adsense_ad_slots: {
          homepage_banner_slot_id: homepageSlotId.trim(),
          category_sidebar_slot_id: categorySlotId.trim(),
          search_bottom_slot_id: searchSlotId.trim(),
          product_detail_slot_id: productSlotId.trim(),
        },
      },
      'Admin'
    );

    setSettings(updated);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 4000);
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 pb-16">
      <MonetizationNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-ocean-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-widest font-bold text-cyanGlow bg-ocean-900 px-2.5 py-0.5 rounded-full border border-cyan-500/30">
                Display Advertising
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Google AdSense Integration
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Safely configure Google AdSense publisher code and discrete banner ad slots across the platform.
            </p>
          </div>
        </div>

        {saveSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-950/90 border border-emerald-500 text-emerald-200 text-xs flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <span>AdSense configuration updated successfully!</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Settings Form */}
          <div className="lg:col-span-2 space-y-6">
            <form onSubmit={handleSave} className="p-6 rounded-3xl glass-panel border border-ocean-800 space-y-5">
              <h2 className="text-base font-bold text-white font-heading">
                Publisher Credentials & Controls
              </h2>

              {/* Master Ads Toggle */}
              <div className="p-4 rounded-2xl bg-ocean-950 border border-ocean-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white text-sm">Display Ads on Marketplace</span>
                  <p className="text-xs text-slate-400 mt-0.5">
                    When disabled, no advertising scripts or placeholders render to public buyers.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={adsEnabled}
                  onChange={(e) => setAdsEnabled(e.target.checked)}
                  className="w-5 h-5 accent-cyan-500 cursor-pointer"
                />
              </div>

              {/* Publisher ID */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Google AdSense Publisher ID
                </label>
                <input
                  type="text"
                  placeholder="ca-pub-1234567890123456"
                  value={publisherId}
                  onChange={(e) => setPublisherId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ocean-950 border border-ocean-700 text-white font-mono text-xs placeholder-slate-600 focus:outline-none focus:border-cyanGlow"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Obtained from your approved Google AdSense console under Account &rarr; Settings.
                </p>
              </div>

              {/* Specific Ad Slots */}
              <div className="space-y-3 pt-3 border-t border-ocean-800">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Ad Unit Slot IDs (Responsive Display Units)
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Homepage Banner Slot ID</label>
                    <input
                      type="text"
                      placeholder="e.g. 9876543210"
                      value={homepageSlotId}
                      onChange={(e) => setHomepageSlotId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white font-mono text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Search Results Bottom Slot ID</label>
                    <input
                      type="text"
                      placeholder="e.g. 8765432109"
                      value={searchSlotId}
                      onChange={(e) => setSearchSlotId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white font-mono text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Category Browse Slot ID</label>
                    <input
                      type="text"
                      placeholder="e.g. 7654321098"
                      value={categorySlotId}
                      onChange={(e) => setCategorySlotId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white font-mono text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Product Detail Slot ID</label>
                    <input
                      type="text"
                      placeholder="e.g. 6543210987"
                      value={productSlotId}
                      onChange={(e) => setProductSlotId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white font-mono text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-ocean-800 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all shadow-md"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Configuration</span>
                </button>
              </div>
            </form>
          </div>

          {/* Guidelines & Live Status Box */}
          <div className="space-y-5">
            <div className="p-5 rounded-3xl glass-panel border border-ocean-800 space-y-4 text-xs">
              <h3 className="font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-cyanGlow" />
                <span>AdSense Policy & Quality Guards</span>
              </h3>

              <ul className="space-y-2 text-slate-300 text-[11px] leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Zero CLS Guarantee:</strong> Slots reserve explicit height so content does not jump when ads load.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>No Fake Ads:</strong> When unconfigured or disabled, slots render nothing rather than deceptive filler images.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span><strong>Clear Labeling:</strong> AdSense containers explicitly carry standard "Advertisement" disclaimer tags.</span>
                </li>
              </ul>

              <div className="pt-3 border-t border-ocean-800">
                <Link
                  to="/legal/advertising-disclosure"
                  className="text-cyanGlow hover:underline inline-flex items-center gap-1"
                >
                  <span>Public Advertising Disclosure &rarr;</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
