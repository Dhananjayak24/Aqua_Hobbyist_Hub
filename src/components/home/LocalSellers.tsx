import React from 'react';
import { Link } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { SELLER_TYPE_LABELS } from '../../types/seller';
import { StatusBadge } from '../common/StatusBadge';
import { MapPin, MessageSquare, ExternalLink, CheckCircle2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const LocalSellers: React.FC = () => {
  // Only Approved sellers are shown publicly
  const approvedSellers = dbService.getApprovedSellers();
  const { showToast } = useToast();

  const handleContactClick = (businessName: string) => {
    showToast({
      type: 'info',
      title: `${businessName}`,
      message: 'Direct WhatsApp chatting and verified breeder contact numbers will unlock in Phase 2.',
    });
  };

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-ocean-800/60">
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-10 gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest font-bold text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-500/30">
            Verified Community Partners
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mt-2.5 font-heading">
            Local Fish Breeders & Aquarium Stores
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Admin-verified ornamental fish farms, aquatic plant nurseries, and retail stores in DK & Udupi
          </p>
        </div>

        <Link
          to="/sellers"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-cyanGlow hover:text-white transition-colors"
        >
          <span>View All Verified Sellers ({approvedSellers.length})</span>
          <ExternalLink className="w-4 h-4" />
        </Link>
      </div>

      {approvedSellers.length === 0 ? (
        <div className="text-center py-12 glass-panel rounded-2xl p-8 max-w-lg mx-auto">
          <p className="text-slate-400 text-sm">No approved sellers yet.</p>
          <Link
            to="/signup?role=seller"
            className="inline-block mt-4 text-xs font-bold text-cyanGlow hover:underline"
          >
            Be the first seller in Dakshina Kannada & Udupi →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {approvedSellers.map((seller) => (
            <div
              key={seller.user_id}
              className="group rounded-2xl glass-panel border border-ocean-700/80 hover:border-emerald-500/40 overflow-hidden transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-950/20 flex flex-col justify-between"
            >
              {/* Header Image / Cover */}
              <div className="relative h-44 w-full bg-ocean-900 overflow-hidden">
                <img
                  src={seller.business_image || 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=600&auto=format&fit=crop&q=80'}
                  alt={seller.business_name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ocean-950 via-ocean-950/40 to-transparent" />

                <div className="absolute top-3 right-3">
                  <StatusBadge status={seller.status} size="sm" />
                </div>

                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-ocean-950/90 text-cyanGlow border border-cyanGlow/30 backdrop-blur-md">
                    {SELLER_TYPE_LABELS[seller.seller_type]}
                  </span>
                  {seller.years_of_experience && (
                    <span className="text-[10px] text-slate-300 bg-ocean-900/80 px-2 py-0.5 rounded backdrop-blur-md">
                      {seller.years_of_experience}+ yrs exp
                    </span>
                  )}
                </div>
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-lg font-bold text-white group-hover:text-cyanGlow transition-colors font-heading">
                      {seller.business_name}
                    </h3>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-300">
                    <MapPin className="w-3.5 h-3.5 text-cyanGlow flex-shrink-0" />
                    <span>{seller.locality}, {seller.taluk} ({seller.district})</span>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed pt-1">
                    {seller.description}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-2 text-[11px] text-slate-300">
                    {seller.pickup_available && (
                      <span className="bg-ocean-800/80 px-2 py-0.5 rounded border border-ocean-700">
                        ✓ Farm / Store Pickup
                      </span>
                    )}
                    {seller.delivery_available && (
                      <span className="bg-ocean-800/80 px-2 py-0.5 rounded border border-ocean-700">
                        ✓ Delivery ({seller.delivery_radius || 15}km)
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer Action */}
                <div className="pt-3 border-t border-ocean-800/60 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleContactClick(seller.business_name)}
                    className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-ocean-850 hover:bg-ocean-800 border border-ocean-700 hover:border-aqua-500/40 text-slate-200 text-xs font-semibold transition-all"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Contact Seller</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
