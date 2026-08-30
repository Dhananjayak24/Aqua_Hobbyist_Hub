import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { dbService } from '../../services/dbService';
import { StatusBadge } from '../../components/common/StatusBadge';
import { SELLER_TYPE_LABELS } from '../../types/seller';
import {
  Store,
  Clock,
  CheckCircle2,
  XCircle,
  AlertOctagon,
  PlusCircle,
  Package,
  Layers,
  ShoppingBag,
  TrendingUp,
  User,
  ExternalLink,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const SellerDashboardPage: React.FC = () => {
  const { user, sellerProfile, refreshProfiles } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    refreshProfiles();
  }, [refreshProfiles]);

  const currentSeller = sellerProfile || (user ? dbService.getSellerByUserId(user.id) : null);
  const status = currentSeller?.status || 'PENDING';

  const handlePhase2Notice = (feature: string) => {
    showToast({
      type: 'info',
      title: `${feature} — Coming in Phase 2`,
      message: 'Full product listing creation, fish morph attributes & live inventory management will unlock in Phase 2.',
    });
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Top Welcome Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-ocean-800/80">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-widest font-bold text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                Seller Control Center
              </span>
              <StatusBadge status={status} size="sm" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Welcome, {currentSeller?.business_name || user?.name}!
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {currentSeller?.locality}, {currentSeller?.taluk} ({currentSeller?.district}) • {currentSeller && SELLER_TYPE_LABELS[currentSeller.seller_type]}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/seller/profile"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-ocean-850 hover:bg-ocean-800 border border-ocean-700 text-slate-200 text-xs font-semibold transition-colors"
            >
              <User className="w-4 h-4" />
              <span>Edit Farm Profile</span>
            </Link>

            <button
              type="button"
              onClick={() => handlePhase2Notice('Add Fish / Product Listing')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-aqua-500 hover:from-emerald-400 hover:to-aqua-400 text-ocean-950 text-xs font-bold transition-all shadow-glow-emerald"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add New Listing</span>
            </button>
          </div>
        </div>

        {/* Verification Status Banner */}
        {status === 'PENDING' && (
          <div className="p-5 rounded-3xl bg-amber-950/40 border border-amber-500/40 backdrop-blur-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-amber-950/30 animate-in fade-in">
            <div className="flex items-start gap-3.5">
              <div className="p-3 rounded-2xl bg-amber-900/60 text-amber-300 border border-amber-500/40 flex-shrink-0">
                <Clock className="w-6 h-6 animate-pulse" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-amber-200 font-heading">
                  Your Seller Application is Under Review
                </h3>
                <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                  Thank you for registering your farm/shop! Our local admin team will verify your setup in {currentSeller?.taluk || 'Dakshina Kannada'}. Once approved, your listings and contact buttons will appear publicly in the marketplace.
                </p>
              </div>
            </div>
            <span className="text-xs text-amber-300 bg-amber-950 px-3 py-1.5 rounded-xl border border-amber-500/30 font-semibold flex-shrink-0">
              Status: Pending Approval
            </span>
          </div>
        )}

        {status === 'APPROVED' && (
          <div className="p-5 rounded-3xl bg-emerald-950/40 border border-emerald-500/40 backdrop-blur-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg shadow-emerald-950/30">
            <div className="flex items-start gap-3.5">
              <div className="p-3 rounded-2xl bg-emerald-900/60 text-emerald-300 border border-emerald-500/40 flex-shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-emerald-200 font-heading">
                  Verified Local Seller Status Active
                </h3>
                <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                  Your farm is officially verified on Aqua Hobbyists Hub. Buyers can discover your profile, fish listings, and contact you directly via WhatsApp and phone.
                </p>
              </div>
            </div>
            <Link
              to="/sellers"
              className="text-xs text-emerald-300 hover:text-white bg-emerald-950 px-3 py-1.5 rounded-xl border border-emerald-500/30 font-semibold flex items-center gap-1.5 flex-shrink-0"
            >
              <span>View Public Profile</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {status === 'REJECTED' && (
          <div className="p-5 rounded-3xl bg-rose-950/60 border border-rose-500/50 backdrop-blur-xl space-y-3">
            <div className="flex items-start gap-3.5">
              <div className="p-3 rounded-2xl bg-rose-900/80 text-rose-300 border border-rose-500/50 flex-shrink-0">
                <XCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-rose-200 font-heading">
                  Seller Application Was Rejected
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  The admin has reviewed your application and requested modifications before approval.
                </p>
              </div>
            </div>

            {currentSeller?.verification_notes && (
              <div className="ml-14 p-3.5 rounded-2xl bg-ocean-950 border border-rose-500/30 text-xs text-rose-200">
                <strong className="block text-rose-400 mb-0.5">Admin Review Note:</strong>
                <span>{currentSeller.verification_notes}</span>
              </div>
            )}

            <div className="ml-14 pt-1">
              <Link
                to="/seller/profile"
                className="inline-flex items-center gap-1 text-xs font-bold text-cyanGlow hover:underline"
              >
                Update Farm Details & Resubmit →
              </Link>
            </div>
          </div>
        )}

        {status === 'SUSPENDED' && (
          <div className="p-5 rounded-3xl bg-red-950/70 border border-red-500/60 backdrop-blur-xl space-y-3">
            <div className="flex items-start gap-3.5">
              <div className="p-3 rounded-2xl bg-red-900/80 text-red-300 border border-red-500/60 flex-shrink-0">
                <AlertOctagon className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-red-200 font-heading">
                  Seller Account Suspended
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Your seller account and listings have been temporarily suspended by the administration.
                </p>
              </div>
            </div>

            {currentSeller?.verification_notes && (
              <div className="ml-14 p-3.5 rounded-2xl bg-ocean-950 border border-red-500/30 text-xs text-red-200">
                <strong className="block text-red-400 mb-0.5">Suspension Reason:</strong>
                <span>{currentSeller.verification_notes}</span>
              </div>
            )}
          </div>
        )}

        {/* Feature Grid & Navigation Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          
          {/* Card 1: My Listings */}
          <div
            onClick={() => handlePhase2Notice('My Listings')}
            className="p-6 rounded-2xl glass-panel border border-ocean-700/80 hover:border-aqua-500/40 transition-all cursor-pointer group flex flex-col justify-between space-y-4"
          >
            <div className="flex items-start justify-between">
              <div className="p-3 rounded-xl bg-ocean-900 text-cyanGlow border border-ocean-700 group-hover:scale-105 transition-transform">
                <Layers className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-500/30">
                Coming in Phase 2
              </span>
            </div>
            <div>
              <h3 className="text-base font-bold text-white group-hover:text-cyanGlow transition-colors font-heading">
                My Fish & Product Listings
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Manage your ornamental fish varieties, tank accessories & prices
              </p>
            </div>
            <div className="text-xs font-semibold text-aqua-400 pt-2 border-t border-ocean-800">
              0 Active Listings
            </div>
          </div>

          {/* Card 2: Inventory */}
          <div
            onClick={() => handlePhase2Notice('Live Inventory')}
            className="p-6 rounded-2xl glass-panel border border-ocean-700/80 hover:border-aqua-500/40 transition-all cursor-pointer group flex flex-col justify-between space-y-4"
          >
            <div className="flex items-start justify-between">
              <div className="p-3 rounded-xl bg-ocean-900 text-emerald-400 border border-ocean-700 group-hover:scale-105 transition-transform">
                <Package className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-500/30">
                Coming in Phase 2
              </span>
            </div>
            <div>
              <h3 className="text-base font-bold text-white group-hover:text-cyanGlow transition-colors font-heading">
                Breeder Inventory
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Track breeding trios, batch sizes, male/female pairs & out-of-stock tags
              </p>
            </div>
            <div className="text-xs font-semibold text-emerald-400 pt-2 border-t border-ocean-800">
              Real-time stock controls
            </div>
          </div>

          {/* Card 3: Buy Requests */}
          <div
            onClick={() => handlePhase2Notice('Buy Requests & "I Want This"')}
            className="p-6 rounded-2xl glass-panel border border-ocean-700/80 hover:border-aqua-500/40 transition-all cursor-pointer group flex flex-col justify-between space-y-4"
          >
            <div className="flex items-start justify-between">
              <div className="p-3 rounded-xl bg-ocean-900 text-indigo-400 border border-ocean-700 group-hover:scale-105 transition-transform">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-500/30">
                Coming in Phase 4
              </span>
            </div>
            <div>
              <h3 className="text-base font-bold text-white group-hover:text-cyanGlow transition-colors font-heading">
                Buyer Availability Requests
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Direct customer inquiries for specific morphs & rare breeds in your taluk
              </p>
            </div>
            <div className="text-xs font-semibold text-indigo-400 pt-2 border-t border-ocean-800">
              0 New Inquiries
            </div>
          </div>

          {/* Card 4: Analytics */}
          <div
            onClick={() => handlePhase2Notice('Seller Intelligence')}
            className="p-6 rounded-2xl glass-panel border border-ocean-700/80 hover:border-aqua-500/40 transition-all cursor-pointer group flex flex-col justify-between space-y-4"
          >
            <div className="flex items-start justify-between">
              <div className="p-3 rounded-xl bg-ocean-900 text-amber-400 border border-ocean-700 group-hover:scale-105 transition-transform">
                <TrendingUp className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-500/30">
                Coming in Phase 6
              </span>
            </div>
            <div>
              <h3 className="text-base font-bold text-white group-hover:text-cyanGlow transition-colors font-heading">
                Market Intelligence
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Local demand scoring, seasonal trends, and most searched fish in Kudla & Udupi
              </p>
            </div>
            <div className="text-xs font-semibold text-slate-400 pt-2 border-t border-ocean-800">
              Zero fake data principle
            </div>
          </div>

        </div>

        {/* Quick Profile Summary Card */}
        {currentSeller && (
          <div className="p-6 rounded-3xl glass-panel-glow border-aqua-500/30 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Store className="w-5 h-5 text-cyanGlow" />
                <h3 className="text-base font-bold text-white font-heading">
                  Your Farm & Shop Profile Details
                </h3>
              </div>
              <Link
                to="/seller/profile"
                className="text-xs font-semibold text-cyanGlow hover:underline"
              >
                Update Profile →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-ocean-950/60 border border-ocean-800 space-y-1">
                <span className="text-slate-400">Firm / Breeder Name:</span>
                <p className="font-bold text-white text-sm">{currentSeller.business_name}</p>
                <span className="text-[11px] text-cyanGlow">{SELLER_TYPE_LABELS[currentSeller.seller_type]}</span>
              </div>

              <div className="p-3.5 rounded-xl bg-ocean-950/60 border border-ocean-800 space-y-1">
                <span className="text-slate-400">Location in DK / Udupi:</span>
                <p className="font-semibold text-white">{currentSeller.locality}, {currentSeller.taluk}</p>
                <span className="text-[11px] text-slate-400">{currentSeller.address}</span>
              </div>

              <div className="p-3.5 rounded-xl bg-ocean-950/60 border border-ocean-800 space-y-1">
                <span className="text-slate-400">Direct Contact Details:</span>
                <p className="font-mono text-white">+91 {currentSeller.phone}</p>
                <p className="text-slate-400">{currentSeller.email}</p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
