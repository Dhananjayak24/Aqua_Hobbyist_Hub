import React, { useState, useEffect } from 'react';
import { MonetizationNav } from '../../../components/admin/monetization/MonetizationNav';
import { dbService } from '../../../services/dbService';
import { monetizationService } from '../../../services/monetizationService';
import { SellerProfile } from '../../../types/seller';
import { PromotionRecord } from '../../../types/monetization';
import { Users, Sparkles, MapPin, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export const MonetizationFeaturedSellersPage: React.FC = () => {
  const [featuredList, setFeaturedList] = useState<
    { seller: SellerProfile; promotion?: PromotionRecord; isSponsored: boolean }[]
  >([]);
  const [allSellers, setAllSellers] = useState<SellerProfile[]>([]);

  const loadData = () => {
    setFeaturedList(monetizationService.getFeaturedSellers(10));
    setAllSellers(dbService.getApprovedSellers());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleGrantFeatured = (seller: SellerProfile) => {
    // Admin direct grant for 14 days
    dbService.createPromotionRequest({
      seller_id: seller.user_id,
      promotion_type: 'FEATURED_SELLER',
      placement: 'HOMEPAGE',
      duration_days: 14,
      requested_amount_inr: 0,
      seller_note: 'Direct Admin Editorial Grant',
    });

    const requests = dbService.getPromotions();
    const newest = requests[0];
    if (newest) {
      dbService.approvePromotion(
        newest.id,
        0,
        true,
        'Direct Admin Editorial Spotlight Grant',
        'Admin'
      );
    }

    loadData();
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 pb-16">
      <MonetizationNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-ocean-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-widest font-bold text-amber-400 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                Breeder Spotlight
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Featured Coastal Breeders Management
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Curate top verified breeders rendered on the Homepage Showcase carousel.
            </p>
          </div>
        </div>

        {/* Current Active Featured Sellers */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white font-heading flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Currently Featured on Homepage ({featuredList.length})</span>
            </h2>
            <span className="text-xs text-slate-400">Max Cap: 5 Sellers</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredList.map(({ seller, promotion, isSponsored }) => (
              <div
                key={seller.user_id}
                className="p-5 rounded-2xl glass-panel-glow border border-amber-500/40 bg-ocean-900/40 space-y-3"
              >
                <div className="flex items-center justify-between">
                  {isSponsored ? (
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500 text-ocean-950">
                      PAID CAMPAIGN
                    </span>
                  ) : (
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-cyan-600 text-white">
                      EDITORIAL GRANT
                    </span>
                  )}
                  <span className="text-xs text-slate-400">{seller.taluk}</span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white">{seller.business_name}</h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-cyanGlow" />
                    <span>{seller.locality}, {seller.taluk}</span>
                  </p>
                </div>

                <div className="flex flex-wrap gap-1">
                  <span className="text-[10px] px-2 py-0.5 rounded bg-ocean-900 text-slate-300 border border-ocean-750 capitalize">
                    {seller.seller_type.replace('_', ' ')}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950/60 text-cyanGlow border border-cyan-500/20">
                    {seller.delivery_radius || 20}km Radius
                  </span>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-ocean-850 text-xs">
                  <Link
                    to={`/seller/${seller.user_id}`}
                    className="text-cyanGlow hover:underline inline-flex items-center gap-1"
                  >
                    <span>View Public Page</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                  {promotion && (
                    <span className="text-[10px] text-slate-400">
                      Ends: {promotion.end_at ? new Date(promotion.end_at).toLocaleDateString() : 'Active'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* All Approved Sellers Roster with Grant Action */}
        <div className="space-y-4 pt-6 border-t border-ocean-800">
          <h2 className="text-base font-bold text-slate-300 font-heading flex items-center gap-2">
            <Users className="w-4 h-4 text-cyanGlow" />
            <span>Verified Local Sellers Roster ({allSellers.length})</span>
          </h2>

          <div className="rounded-2xl glass-panel border border-ocean-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-ocean-900/80 text-slate-300 uppercase tracking-wider font-semibold text-[10px] border-b border-ocean-800">
                  <tr>
                    <th className="p-3.5">Farm / Business Name</th>
                    <th className="p-3.5">Breeder Type</th>
                    <th className="p-3.5">Taluk & District</th>
                    <th className="p-3.5">Contact</th>
                    <th className="p-3.5 text-right">Quick Admin Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ocean-850">
                  {allSellers.map((s) => (
                    <tr key={s.user_id} className="hover:bg-ocean-900/40 transition-colors">
                      <td className="p-3.5 font-bold text-white">{s.business_name}</td>
                      <td className="p-3.5 text-slate-300">{s.seller_type}</td>
                      <td className="p-3.5 text-slate-300">{s.taluk}, {s.district}</td>
                      <td className="p-3.5 font-mono text-slate-400">{s.phone}</td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => handleGrantFeatured(s)}
                          className="px-3 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Grant Featured Spotlight</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
