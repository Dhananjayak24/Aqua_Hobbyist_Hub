import React, { useEffect, useState } from 'react';
import { Sparkles, ArrowRight, Award } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../common/ProductCard';
import { monetizationService } from '../../services/monetizationService';
import { analyticsService } from '../../services/analyticsService';
import { Listing } from '../../types/listing';
import { PromotionRecord } from '../../types/monetization';

export const SponsoredListingsSection: React.FC = () => {
  const [sponsoredItems, setSponsoredItems] = useState<{ listing: Listing; promotion: PromotionRecord }[]>([]);

  useEffect(() => {
    const items = monetizationService.getSponsoredListings('HOMEPAGE', 4);
    setSponsoredItems(items);

    // Track impressions for loaded sponsored items
    items.forEach((item) => {
      analyticsService.trackPromotionImpression(
        item.promotion.id,
        item.listing.id,
        item.listing.seller_id,
        'HOMEPAGE_SECTION'
      );
    });
  }, []);

  if (sponsoredItems.length === 0) {
    return null;
  }

  return (
    <section className="relative px-4 sm:px-6 lg:px-8 py-6 rounded-3xl bg-gradient-to-r from-amber-950/20 via-ocean-900/40 to-amber-950/20 border border-amber-500/20 shadow-2xl">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-300 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-500/40">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-current" />
                Featured from Local Sellers
              </span>
              <span className="text-[10px] text-slate-400 bg-ocean-950 px-2 py-0.5 rounded border border-ocean-800">
                Promoted
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white font-heading mt-1.5 flex items-center gap-2">
              <span>Top Breeder Spotlights</span>
              <Award className="w-5 h-5 text-amber-400" />
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl">
              Specially showcased fish strains and equipment directly from verified coastal Karnataka hobbyists.
            </p>
          </div>

          <Link
            to="/search?sponsored=true"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 transition-colors group"
          >
            <span>Explore all featured</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {sponsoredItems.map(({ listing, promotion }) => (
            <ProductCard
              key={listing.id}
              listing={listing}
              sellerName={promotion.seller_business_name || promotion.seller_name}
              isSponsored={true}
              promotionId={promotion.id}
              sponsoredPlacement="HOMEPAGE_FEATURED_ROW"
            />
          ))}
        </div>
      </div>
    </section>
  );
};
