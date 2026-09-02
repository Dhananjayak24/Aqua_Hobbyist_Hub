import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Store, Users, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const WhyJoinSection: React.FC = () => {
  const { isAuthenticated, role } = useAuth();

  const buyerPerks = [
    'Direct contact with local Dakshina Kannada & Udupi breeders',
    'Healthy, acclimatized fish adapted to local coastal water parameters',
    'Zero middlemen markups, buy directly at breeder prices',
    'Discover rare morphs, show guppies, bettas & wild types nearby',
  ];

  const sellerPerks = [
    '100% Free listing with zero commission and zero platform fees',
    'Reach passionate hobbyists in Mangalore, Udupi & nearby towns',
    'Direct WhatsApp & phone leads without third-party delay',
    'Verified breeder badge & customizable farm profile',
  ];

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-ocean-800/60">
      <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
        <span className="text-xs uppercase tracking-widest font-bold text-cyanGlow bg-aqua-950/80 px-3 py-1 rounded-full border border-aqua-500/30">
          Why Aqua Hobbyists Hub?
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-heading">
          Built for the Coastal Aquarium Community
        </h2>
        <p className="text-slate-300 text-sm leading-relaxed">
          Connecting fish keepers, breeders, and aquarium artisans from Mangalore to Manipal, Bantwal to Puttur.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Buyer Box */}
        <div className="p-8 rounded-3xl glass-panel-glow border-aqua-500/30 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-aqua-500/20 text-cyanGlow border border-aqua-500/40">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white font-heading">For Fish Hobbyists & Buyers</h3>
                <p className="text-xs text-slate-400">Discover healthy fish & tanks right in your neighborhood</p>
              </div>
            </div>

            <ul className="space-y-3 pt-2">
              {buyerPerks.map((perk) => (
                <li key={perk} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-cyanGlow flex-shrink-0 mt-0.5" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          </div>

          <Link
            to={
              isAuthenticated
                ? role === 'BUYER'
                  ? '/account'
                  : role === 'ADMIN'
                  ? '/search'
                  : '/search'
                : '/signup?role=buyer'
            }
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-ocean-800 hover:bg-ocean-750 border border-aqua-500/30 text-white font-bold text-sm transition-all"
          >
            <span>
              {isAuthenticated && role === 'BUYER'
                ? 'My Buyer Account & Orders'
                : isAuthenticated
                ? 'Explore Marketplace'
                : 'Join as Hobbyist / Buyer'}
            </span>
            <ArrowRight className="w-4 h-4 text-cyanGlow" />
          </Link>
        </div>

        {/* Seller Box */}
        <div className="p-8 rounded-3xl glass-panel-glow border-emerald-500/30 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                <Store className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white font-heading">For Breeders, Farms & Shops</h3>
                <p className="text-xs text-slate-400">Expand your local customer base with zero fees</p>
              </div>
            </div>

            <ul className="space-y-3 pt-2">
              {sellerPerks.map((perk) => (
                <li key={perk} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          </div>

          <Link
            to={
              isAuthenticated
                ? role === 'SELLER'
                  ? '/seller/dashboard'
                  : role === 'ADMIN'
                  ? '/admin/sellers'
                  : '/signup?role=seller'
                : '/signup?role=seller'
            }
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-gradient-to-r from-emerald-500 to-aqua-500 hover:from-emerald-400 hover:to-aqua-400 text-ocean-950 font-bold text-sm transition-all shadow-glow-emerald"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              {isAuthenticated && role === 'SELLER'
                ? 'Open Seller Dashboard'
                : isAuthenticated && role === 'ADMIN'
                ? 'Manage Sellers & Verifications'
                : 'Register as a Seller (100% Free)'}
            </span>
          </Link>
        </div>

      </div>
    </section>
  );
};
