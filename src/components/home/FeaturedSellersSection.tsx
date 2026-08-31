import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, MapPin, Sparkles, MessageCircle, ExternalLink } from 'lucide-react';
import { monetizationService } from '../../services/monetizationService';
import { analyticsService } from '../../services/analyticsService';
import { SellerProfile } from '../../types/seller';
import { PromotionRecord } from '../../types/monetization';

export const FeaturedSellersSection: React.FC = () => {
  const [featuredSellers, setFeaturedSellers] = useState<
    { seller: SellerProfile; promotion?: PromotionRecord; isSponsored: boolean }[]
  >([]);

  useEffect(() => {
    const sellers = monetizationService.getFeaturedSellers(4);
    setFeaturedSellers(sellers);

    sellers.forEach((item) => {
      if (item.promotion) {
        analyticsService.trackPromotionImpression(
          item.promotion.id,
          undefined,
          item.seller.user_id,
          'HOMEPAGE_FEATURED_SELLERS'
        );
      }
    });
  }, []);

  if (featuredSellers.length === 0) return null;

  return (
    <section className="px-4 sm:px-6 lg:px-8 py-6 rounded-3xl bg-ocean-900/30 border border-ocean-800/80 shadow-xl">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-cyanGlow bg-ocean-950 px-2.5 py-0.5 rounded-full border border-cyan-500/30">
                <Award className="w-3.5 h-3.5 text-cyanGlow" />
                Featured Coastal Breeders
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white font-heading mt-1.5">
              Meet Kudla's Passionate Hobbyists & Farms
            </h2>
            <p className="text-xs text-slate-300">
              Connect directly with verified ornamental fish breeders and aquascaping specialists in Dakshina Kannada & Udupi.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredSellers.map(({ seller, promotion, isSponsored }) => {
            const handleSellerClick = () => {
              if (isSponsored && promotion) {
                analyticsService.trackPromotionClick(
                  promotion.id,
                  undefined,
                  seller.user_id,
                  'HOMEPAGE_FEATURED_SELLERS'
                );
              }
            };

            const handleWhatsAppClick = (e: React.MouseEvent) => {
              e.stopPropagation();
              if (isSponsored && promotion) {
                analyticsService.trackPromotionContactClick(
                  promotion.id,
                  undefined,
                  seller.user_id,
                  'WHATSAPP'
                );
              }
              const phone = seller.phone.replace(/[^0-9]/g, '');
              const msg = encodeURIComponent(
                `Hello ${seller.business_name}, I saw your breeder profile on Aqua Hobbyists Kudla!`
              );
              window.open(`https://wa.me/91${phone}?text=${msg}`, '_blank');
            };

            return (
              <div
                key={seller.user_id}
                onClick={handleSellerClick}
                className={`relative rounded-2xl glass-panel p-5 flex flex-col justify-between space-y-4 border transition-all duration-300 transform hover:-translate-y-1 ${
                  isSponsored
                    ? 'border-amber-500/40 bg-ocean-950/80 shadow-glow-amber/10'
                    : 'border-ocean-700/80 hover:border-cyanGlow/50'
                }`}
              >
                {/* Header Badge */}
                <div className="flex items-center justify-between gap-2">
                  {isSponsored ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      <Sparkles className="w-3 h-3 fill-current" />
                      Featured Breeder
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/30">
                      <CheckCircle2 className="w-3 h-3" />
                      Verified
                    </span>
                  )}
                  <span className="text-[11px] text-slate-400 font-mono">
                    {seller.taluk}
                  </span>
                </div>

                {/* Seller Info */}
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-white group-hover:text-cyanGlow transition-colors">
                    {seller.business_name}
                  </h3>
                  <div className="flex items-center gap-1 text-xs text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-cyanGlow flex-shrink-0" />
                    <span className="truncate">{seller.locality}, {seller.taluk}</span>
                  </div>
                  {seller.description && (
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed pt-1">
                      {seller.description}
                    </p>
                  )}
                </div>

                {/* Seller Type Tag */}
                <div className="flex flex-wrap gap-1">
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-ocean-900 text-slate-300 border border-ocean-750 capitalize">
                    {seller.seller_type.replace('_', ' ')}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-cyan-950/60 text-cyanGlow border border-cyan-500/20">
                    {seller.delivery_radius || 20}km Radius
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex items-center gap-2 border-t border-ocean-800/80">
                  <Link
                    to={`/seller/${seller.user_id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-ocean-800 hover:bg-ocean-750 text-slate-200 text-xs font-semibold transition-colors border border-ocean-700"
                  >
                    <span>View Farm</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>

                  <button
                    onClick={handleWhatsAppClick}
                    type="button"
                    title="Chat on WhatsApp"
                    className="p-2 rounded-xl bg-emerald-950/90 hover:bg-emerald-900 text-emerald-400 border border-emerald-500/40 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
