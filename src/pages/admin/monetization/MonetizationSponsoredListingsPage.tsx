import React, { useState, useEffect } from 'react';
import { MonetizationNav } from '../../../components/admin/monetization/MonetizationNav';
import { monetizationService } from '../../../services/monetizationService';
import { Listing } from '../../../types/listing';
import { PromotionRecord } from '../../../types/monetization';
import { Sparkles, Sliders, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export const MonetizationSponsoredListingsPage: React.FC = () => {
  const [homepageItems, setHomepageItems] = useState<{ listing: Listing; promotion: PromotionRecord }[]>([]);
  const [searchItems, setSearchItems] = useState<{ listing: Listing; promotion: PromotionRecord }[]>([]);
  const [categoryItems, setCategoryItems] = useState<{ listing: Listing; promotion: PromotionRecord }[]>([]);

  useEffect(() => {
    setHomepageItems(monetizationService.getSponsoredListings('HOMEPAGE', 10));
    setSearchItems(monetizationService.getSponsoredListings('SEARCH_RESULTS', 10));
    setCategoryItems(monetizationService.getSponsoredListings('CATEGORY_PAGE', 10));
  }, []);

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 pb-16">
      <MonetizationNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-ocean-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-widest font-bold text-amber-400 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                Marketplace Inventory
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Sponsored Listings Placement Manager
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Inspect all active boosted listings rendered in Homepage, Search Results, and Category slots.
            </p>
          </div>

          <Link
            to="/admin/monetization/settings"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ocean-850 hover:bg-ocean-800 text-slate-200 border border-ocean-700 text-xs font-semibold"
          >
            <Sliders className="w-4 h-4" />
            <span>Configure Placement Caps</span>
          </Link>
        </div>

        {/* Homepage Placements */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white font-heading flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Homepage Promoted Row ({homepageItems.length})</span>
            </h2>
            <span className="text-xs text-slate-400">Max Cap: 3 Listings</span>
          </div>

          {homepageItems.length === 0 ? (
            <div className="p-6 rounded-2xl glass-panel border border-ocean-800 text-center text-xs text-slate-500">
              No active sponsored listings for Homepage slot.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {homepageItems.map(({ listing, promotion }) => (
                <div
                  key={listing.id}
                  className="p-4 rounded-2xl glass-panel-glow border border-amber-500/40 bg-ocean-900/40 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500 text-ocean-950">
                      SPONSORED
                    </span>
                    <span className="text-xs font-mono text-emerald-400 font-bold">
                      ₹{listing.selling_price}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white truncate">{listing.title}</h3>
                    <p className="text-[11px] text-slate-400">
                      Seller: {promotion.seller_business_name || promotion.seller_name}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-ocean-800 text-xs">
                    <span className="text-slate-400 text-[11px]">Priority: #{promotion.priority}</span>
                    <Link
                      to={`/product/${listing.id}`}
                      className="text-cyanGlow hover:underline inline-flex items-center gap-1"
                    >
                      <span>View Listing</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Search Results Placements */}
        <div className="space-y-4 pt-6 border-t border-ocean-800">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white font-heading flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyanGlow" />
              <span>Search Results Pinned Top Slot ({searchItems.length})</span>
            </h2>
            <span className="text-xs text-slate-400">Max Cap: 2 Listings</span>
          </div>

          {searchItems.length === 0 ? (
            <div className="p-6 rounded-2xl glass-panel border border-ocean-800 text-center text-xs text-slate-500">
              No active sponsored listings for Search slot.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {searchItems.map(({ listing, promotion }) => (
                <div
                  key={listing.id}
                  className="p-4 rounded-2xl glass-panel border border-ocean-750 bg-ocean-900/30 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-cyan-500 text-ocean-950">
                      BOOSTED
                    </span>
                    <span className="text-xs font-mono text-emerald-400 font-bold">
                      ₹{listing.selling_price}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white truncate">{listing.title}</h3>
                    <p className="text-[11px] text-slate-400">
                      Seller: {promotion.seller_business_name || promotion.seller_name}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-ocean-800 text-xs">
                    <span className="text-slate-400 text-[11px]">Priority: #{promotion.priority}</span>
                    <Link
                      to={`/product/${listing.id}`}
                      className="text-cyanGlow hover:underline inline-flex items-center gap-1"
                    >
                      <span>View Listing</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Category Placements */}
        <div className="space-y-4 pt-6 border-t border-ocean-800">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white font-heading flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Category Page Spotlight Slot ({categoryItems.length})</span>
            </h2>
            <span className="text-xs text-slate-400">Max Cap: 2 Listings</span>
          </div>

          {categoryItems.length === 0 ? (
            <div className="p-6 rounded-2xl glass-panel border border-ocean-800 text-center text-xs text-slate-500">
              No active sponsored listings for Category pages.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoryItems.map(({ listing, promotion }) => (
                <div
                  key={listing.id}
                  className="p-4 rounded-2xl glass-panel border border-ocean-750 bg-ocean-900/30 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-purple-500 text-ocean-950">
                      CATEGORY SPOTLIGHT
                    </span>
                    <span className="text-xs font-mono text-emerald-400 font-bold">
                      ₹{listing.selling_price}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white truncate">{listing.title}</h3>
                    <p className="text-[11px] text-slate-400">
                      Seller: {promotion.seller_business_name || promotion.seller_name}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-ocean-800 text-xs">
                    <span className="text-slate-400 text-[11px]">Priority: #{promotion.priority}</span>
                    <Link
                      to={`/product/${listing.id}`}
                      className="text-cyanGlow hover:underline inline-flex items-center gap-1"
                    >
                      <span>View Listing</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
