import React, { useState, useEffect } from 'react';
import { MonetizationNav } from '../../../components/admin/monetization/MonetizationNav';
import { dbService } from '../../../services/dbService';
import { MonetizationSettings, PromotionPackage } from '../../../types/monetization';
import { Save, CheckCircle2 } from 'lucide-react';

export const MonetizationSettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<MonetizationSettings | null>(null);
  const [packages, setPackages] = useState<PromotionPackage[]>([]);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Form states
  const [sponsoredEnabled, setSponsoredEnabled] = useState<boolean>(true);
  const [promotionsEnabled, setPromotionsEnabled] = useState<boolean>(true);
  const [manualPaymentsEnabled, setManualPaymentsEnabled] = useState<boolean>(true);
  const [maxHomepage, setMaxHomepage] = useState<number>(3);
  const [maxSearch, setMaxSearch] = useState<number>(2);
  const [maxFeaturedSellers, setMaxFeaturedSellers] = useState<number>(5);
  const [maxPerSeller, setMaxPerSeller] = useState<number>(3);
  const [minSample, setMinSample] = useState<number>(100);

  useEffect(() => {
    const s = dbService.getMonetizationSettings();
    setSettings(s);
    setSponsoredEnabled(s.sponsored_listings_enabled);
    setPromotionsEnabled(s.seller_promotions_enabled);
    setManualPaymentsEnabled(s.manual_payments_enabled);
    setMaxHomepage(s.max_homepage_sponsored_listings);
    setMaxSearch(s.max_search_sponsored_listings);
    setMaxFeaturedSellers(s.max_featured_sellers);
    setMaxPerSeller(s.max_active_promotions_per_seller);
    setMinSample(s.min_sample_impressions_threshold);
    setPackages(dbService.getPromotionPackages());
  }, []);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    const updated = dbService.saveMonetizationSettings(
      {
        ...settings,
        sponsored_listings_enabled: sponsoredEnabled,
        seller_promotions_enabled: promotionsEnabled,
        manual_payments_enabled: manualPaymentsEnabled,
        max_homepage_sponsored_listings: maxHomepage,
        max_search_sponsored_listings: maxSearch,
        max_featured_sellers: maxFeaturedSellers,
        max_active_promotions_per_seller: maxPerSeller,
        min_sample_impressions_threshold: minSample,
      },
      'Admin'
    );

    setSettings(updated);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 4000);
  };

  const handleTogglePackage = (pkgId: string) => {
    const updated = packages.map((p) => (p.id === pkgId ? { ...p, is_active: !p.is_active } : p));
    setPackages(updated);
    dbService.savePromotionPackages(updated);
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 pb-16">
      <MonetizationNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-ocean-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-widest font-bold text-slate-400 bg-ocean-900 px-2.5 py-0.5 rounded-full border border-ocean-700">
                System Controls
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Monetization Settings, Caps & Pricing
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Control platform feature flags, placement limits, and available seller promotion packages.
            </p>
          </div>
        </div>

        {saveSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-950/90 border border-emerald-500 text-emerald-200 text-xs flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <span>Monetization settings saved successfully!</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Global Feature Flags & Placement Caps */}
          <form onSubmit={handleSaveSettings} className="p-6 rounded-3xl glass-panel border border-ocean-800 space-y-5 text-xs">
            <h2 className="text-base font-bold text-white font-heading">
              Platform Feature Flags & Guardrails
            </h2>

            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-ocean-950 border border-ocean-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white">Enable Sponsored Listings</span>
                  <p className="text-[11px] text-slate-400">Allow promoted cards to render on Homepage & Search</p>
                </div>
                <input
                  type="checkbox"
                  checked={sponsoredEnabled}
                  onChange={(e) => setSponsoredEnabled(e.target.checked)}
                  className="w-4 h-4 accent-amber-500 cursor-pointer"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-ocean-950 border border-ocean-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white">Enable Seller Promotions Self-Serve</span>
                  <p className="text-[11px] text-slate-400">Allow sellers to request visibility packages from dashboard</p>
                </div>
                <input
                  type="checkbox"
                  checked={promotionsEnabled}
                  onChange={(e) => setPromotionsEnabled(e.target.checked)}
                  className="w-4 h-4 accent-amber-500 cursor-pointer"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-ocean-950 border border-ocean-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white">Enable Offline Manual Payments</span>
                  <p className="text-[11px] text-slate-400">Support UPI / Cash pilot confirmations without gateway dependency</p>
                </div>
                <input
                  type="checkbox"
                  checked={manualPaymentsEnabled}
                  onChange={(e) => setManualPaymentsEnabled(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
              </div>
            </div>

            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider pt-3 border-t border-ocean-800">
              Placement Slot Caps
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Max Homepage Sponsored</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={maxHomepage}
                  onChange={(e) => setMaxHomepage(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Max Search Sponsored</label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={maxSearch}
                  onChange={(e) => setMaxSearch(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Max Featured Sellers</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={maxFeaturedSellers}
                  onChange={(e) => setMaxFeaturedSellers(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Max Active per Seller</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={maxPerSeller}
                  onChange={(e) => setMaxPerSeller(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-ocean-950 border border-ocean-700 text-white font-mono"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-ocean-800 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all"
              >
                <Save className="w-4 h-4" />
                <span>Save System Settings</span>
              </button>
            </div>
          </form>

          {/* Promotion Packages Pricing Catalog */}
          <div className="p-6 rounded-3xl glass-panel border border-ocean-800 space-y-4 text-xs">
            <h2 className="text-base font-bold text-white font-heading">
              Promotion Packages Catalog ({packages.length})
            </h2>
            <p className="text-slate-400 text-[11px]">
              Available visibility tiers that sellers can choose from when submitting promotion requests.
            </p>

            <div className="space-y-3">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="p-4 rounded-2xl bg-ocean-950/80 border border-ocean-800 space-y-2 flex items-center justify-between"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{pkg.name}</span>
                      <span className="text-[10px] font-mono text-amber-400 font-bold">
                        ₹{pkg.base_price_inr} ({pkg.duration_days}d)
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">{pkg.description}</p>
                    <span className="text-[10px] text-cyanGlow">Placement: {pkg.placement}</span>
                  </div>

                  <button
                    onClick={() => handleTogglePackage(pkg.id)}
                    className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-colors ${
                      pkg.is_active
                        ? 'bg-emerald-950/80 text-emerald-400 border-emerald-500/30 hover:bg-emerald-900'
                        : 'bg-ocean-900 text-slate-500 border-ocean-800 hover:bg-ocean-850'
                    }`}
                  >
                    {pkg.is_active ? 'Active' : 'Disabled'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
