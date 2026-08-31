import React, { useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { analyticsService } from '../../services/analyticsService';
import { ProductCard } from '../../components/common/ProductCard';
import {
  CheckCircle2,
  MapPin,
  MessageCircle,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

export const SellerPublicProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const seller = useMemo(() => {
    return id ? dbService.getSellerByUserId(id) : undefined;
  }, [id]);

  const approvedListings = useMemo(() => {
    return id
      ? dbService.getApprovedPublicListings().filter((l) => l.seller_id === id)
      : [];
  }, [id]);

  const activeFeaturedPromo = useMemo(() => {
    if (!id) return null;
    return (
      dbService
        .getPromotionsBySeller(id)
        .find((p) => p.status === 'ACTIVE' && p.promotion_type === 'FEATURED_SELLER') || null
    );
  }, [id]);

  useEffect(() => {
    if (seller) {
      analyticsService.trackSellerView(seller.user_id, {
        taluk: seller.taluk,
        locality: seller.locality,
      });
    }
  }, [seller]);

  if (!seller) {
    return (
      <div className="min-h-screen bg-ocean-950 flex items-center justify-center p-4">
        <div className="glass-panel p-8 rounded-3xl border border-ocean-700 max-w-md text-center space-y-4">
          <div className="text-4xl">🏪</div>
          <h2 className="text-xl font-bold text-white">Seller Profile Not Found</h2>
          <p className="text-xs text-slate-400">
            This seller profile is either unverified, suspended, or does not exist.
          </p>
          <Link
            to="/sellers"
            className="inline-block px-5 py-2.5 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold shadow-glow-cyan"
          >
            Browse Verified Sellers
          </Link>
        </div>
      </div>
    );
  }

  const handleContactWhatsApp = () => {
    analyticsService.track('SELLER_CONTACT', {
      sellerId: seller.user_id,
      metadata: { action: 'whatsapp_click_profile' },
    });

    const phone = seller.phone || seller.whatsapp || '9845112233';
    const message = encodeURIComponent(
      `Hello ${seller.business_name}! I am contacting you from Aqua Hobbyists Hub.`
    );
    window.open(`https://wa.me/91${phone}?text=${message}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-8 px-3 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Navigation Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-400">
          <Link to="/" className="hover:text-cyanGlow">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <Link to="/sellers" className="hover:text-cyanGlow">Sellers</Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="text-slate-200 truncate">{seller.business_name}</span>
        </nav>

        {/* Seller Banner & Profile Header */}
        <div className="glass-panel rounded-3xl border border-ocean-700/80 overflow-hidden shadow-2xl">
          <div className="h-36 sm:h-52 bg-gradient-to-r from-ocean-900 via-aqua-950 to-ocean-900 relative">
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#22d3ee_1px,transparent_1px)] [background-size:16px_16px]" />
          </div>

          <div className="px-6 pb-6 pt-0 relative sm:flex items-end justify-between gap-6 -mt-16 sm:-mt-20">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 text-center sm:text-left">
              <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl overflow-hidden bg-ocean-900 border-4 border-ocean-950 shadow-2xl flex-shrink-0">
                <img
                  src={seller.business_image || '/assets/guppy.jpg'}
                  alt={seller.business_name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                  {activeFeaturedPromo && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-500/40">
                      <Sparkles className="w-3 h-3 fill-current text-amber-400" />
                      <span>Featured Breeder Spotlight</span>
                    </span>
                  )}
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-cyanGlow bg-aqua-950 px-2.5 py-0.5 rounded-full border border-aqua-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyanGlow" />
                    <span>Verified Coastal Breeder</span>
                  </div>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
                  {seller.business_name}
                </h1>
                <p className="text-xs text-slate-300 flex items-center justify-center sm:justify-start gap-1">
                  <MapPin className="w-3.5 h-3.5 text-cyanGlow" />
                  <span>{seller.locality}, {seller.taluk}, {seller.district}</span>
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-4 sm:mt-0 flex items-center justify-center sm:justify-end gap-3 flex-shrink-0">
              <button
                type="button"
                onClick={handleContactWhatsApp}
                className="px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg transition-all"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>Chat on WhatsApp</span>
              </button>
            </div>
          </div>

          {/* Details & Specs Bar */}
          <div className="px-6 py-4 bg-ocean-900/60 border-t border-ocean-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px]">Seller Type</span>
              <strong className="text-white capitalize">{seller.seller_type.replace('_', ' ')}</strong>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Service Radius</span>
              <strong className="text-white">{seller.delivery_radius || seller.service_radius || 20} km</strong>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Pickup Option</span>
              <strong className="text-white">{seller.pickup_available ? 'Pickup Available' : 'Delivery Only'}</strong>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Active Listings</span>
              <strong className="text-cyanGlow font-mono font-bold">{approvedListings.length} products</strong>
            </div>
          </div>
        </div>

        {/* About the Breeder */}
        {seller.description && (
          <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-2">
            <h2 className="text-base font-bold text-white font-heading">About {seller.business_name}</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {seller.description}
            </p>
          </div>
        )}

        {/* Products by this Seller */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
                Live Listings by {seller.business_name}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Approved stock ready for direct pickup or local delivery
              </p>
            </div>
          </div>

          {approvedListings.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {approvedListings.map((item) => (
                <ProductCard key={item.id} listing={item} />
              ))}
            </div>
          ) : (
            <div className="p-8 rounded-3xl glass-panel border border-ocean-800 text-center space-y-2 py-12">
              <p className="text-sm font-bold text-slate-300">No active listings right now</p>
              <p className="text-xs text-slate-400">
                This seller has not posted new stock this week. Check back soon.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
