import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { dbService } from '../../services/dbService';
import { StatusBadge } from '../../components/common/StatusBadge';
import { SELLER_TYPE_LABELS } from '../../types/seller';
import { Listing } from '../../types/listing';
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertOctagon,
  PlusCircle,
  User,
  ExternalLink,
  Flame,
  HelpCircle,
  Layers,
  Share2,
  Copy,
  Check,
  MessageCircle,
  X,
  Sparkles,
} from 'lucide-react';

import { realtimeService } from '../../services/realtimeService';
import { isSupabaseConfigured } from '../../lib/supabase';

export const SellerDashboardPage: React.FC = () => {
  const { user, sellerProfile, refreshProfiles } = useAuth();
  const { showToast } = useToast();

  const [sellerListings, setSellerListings] = useState<Listing[]>([]);
  const [, setSyncTick] = useState<number>(0);
  const [isBrochureModalOpen, setIsBrochureModalOpen] = useState<boolean>(false);
  const [copiedBrochureLink, setCopiedBrochureLink] = useState<boolean>(false);

  const userId = user?.id;

  useEffect(() => {
    refreshProfiles();
    if (userId) {
      setSellerListings(dbService.getListingsBySeller(userId));
    }

    const unsubDb = dbService.subscribe(() => {
      refreshProfiles();
      if (userId) {
        setSellerListings(dbService.getListingsBySeller(userId));
      }
      setSyncTick((t) => t + 1);
    });

    if (userId && isSupabaseConfigured()) {
      dbService.syncWithSupabase().then(() => {
        refreshProfiles();
        setSellerListings(dbService.getListingsBySeller(userId));
        setSyncTick((t) => t + 1);
      }).catch(() => {});

      const unsubProfile = realtimeService.subscribeToSellerProfileStatus(userId, () => {
        dbService.syncWithSupabase().then(() => {
          refreshProfiles();
          setSyncTick((t) => t + 1);
        }).catch(() => {});
      });

      const unsubListings = realtimeService.subscribeToListingUpdates(userId, () => {
        dbService.syncWithSupabase().then(() => {
          setSellerListings(dbService.getListingsBySeller(userId));
          setSyncTick((t) => t + 1);
        }).catch(() => {});
      });

      return () => {
        unsubDb();
        unsubProfile();
        unsubListings();
      };
    }

    return () => {
      unsubDb();
    };
  }, [userId, refreshProfiles]);

  const currentSeller = sellerProfile || (userId ? dbService.getSellerByUserId(userId) : null);
  const status = currentSeller?.status || 'PENDING';

  useEffect(() => {
    if (userId) {
      setSellerListings(dbService.getListingsBySeller(userId));
    }
  }, [userId]);

  const approvedListings = sellerListings.filter((l) => l.status === 'APPROVED');
  const pendingReviewListings = sellerListings.filter((l) => l.status === 'PENDING_REVIEW');
  const changesRequestedListings = sellerListings.filter((l) => l.status === 'REQUEST_CHANGES');
  const rejectedListings = sellerListings.filter((l) => l.status === 'REJECTED');
  const suspendedListings = sellerListings.filter((l) => l.status === 'SUSPENDED');

  const moderationItemsCount =
    pendingReviewListings.length +
    changesRequestedListings.length +
    rejectedListings.length +
    suspendedListings.length;

  const brochurePath = user ? `/brochure/${user.id}` : '/brochure';
  const brochureUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${brochurePath}` : brochurePath;

  const handleCopyBrochureLink = async () => {
    try {
      await navigator.clipboard.writeText(brochureUrl);
      setCopiedBrochureLink(true);
      showToast({
        type: 'success',
        title: 'Brochure Link Copied!',
        message: 'Share this link with customers on WhatsApp, Instagram, or SMS.',
      });
      setTimeout(() => setCopiedBrochureLink(false), 2500);
    } catch {
      showToast({
        type: 'info',
        title: 'Copy Brochure Link',
        message: brochureUrl,
      });
    }
  };

  const handleShareBrochureWhatsApp = () => {
    const shopName = currentSeller?.business_name || user?.name || 'Our Aquarium Shop';
    const loc = currentSeller ? `${currentSeller.locality}, ${currentSeller.taluk}` : 'Coastal Karnataka';
    const message = encodeURIComponent(
      `🐠 *${shopName}* (${loc})\nBrowse our live ornamental fish & aquarium stock brochure with latest prices (${approvedListings.length} live items):\n${brochureUrl}\n\n_Powered by Aqua Hobbyists Hub_`
    );
    window.open(`https://wa.me/?text=${message}`, '_blank', 'noopener,noreferrer');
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
              {currentSeller?.locality}, {currentSeller?.taluk} ({currentSeller?.district}) •{' '}
              {currentSeller && SELLER_TYPE_LABELS[currentSeller.seller_type]}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Link
              to="/seller/profile"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-ocean-850 hover:bg-ocean-800 border border-ocean-700 text-slate-200 text-xs font-semibold transition-colors"
            >
              <User className="w-4 h-4" />
              <span>Edit Farm Profile</span>
            </Link>

            {status !== 'SUSPENDED' && (
              <>
                <button
                  type="button"
                  onClick={() => setIsBrochureModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-300 text-xs font-bold transition-all shadow-md"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share Brochure</span>
                </button>

                <Link
                  to="/seller/listings/bulk"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-aqua-950/90 hover:bg-aqua-900 border border-aqua-500/50 text-cyanGlow text-xs font-bold transition-all shadow-md"
                >
                  <Layers className="w-4 h-4" />
                  <span>Quick Bulk Add</span>
                </Link>

                <Link
                  to="/seller/listings/new"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-aqua-500 hover:from-emerald-400 hover:to-aqua-400 text-ocean-950 text-xs font-bold transition-all shadow-glow-emerald"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add New Listing</span>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SELLER VERIFICATION STATUS BANNERS */}
        {/* ========================================================================= */}
        
        {/* Suspended Notice */}
        {status === 'SUSPENDED' && (
          <div className="p-6 rounded-3xl bg-rose-950/80 border border-rose-500/60 backdrop-blur-xl space-y-3 animate-in fade-in">
            <div className="flex items-start gap-3.5">
              <div className="p-3 rounded-2xl bg-rose-900 text-rose-300 border border-rose-500/50 flex-shrink-0">
                <AlertOctagon className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-rose-200 font-heading">
                  Seller Account Suspended
                </h3>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Your seller account and listings are temporarily hidden from the public marketplace by admin moderation.
                </p>
              </div>
            </div>

            <div className="ml-14 p-3.5 rounded-2xl bg-ocean-950/80 border border-rose-500/40 text-xs text-rose-200 space-y-1">
              <span className="font-bold text-rose-300">
                Admin Reason ({currentSeller?.suspension_type || 'PERMANENT'}):
              </span>
              <p>{currentSeller?.suspension_reason || currentSeller?.verification_notes || 'Violation of marketplace safety policy.'}</p>
              {currentSeller?.suspension_end && (
                <p className="text-[11px] text-slate-400 pt-0.5">Suspension End Date: {currentSeller.suspension_end}</p>
              )}
            </div>
          </div>
        )}

        {/* Pending Notice */}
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
                  Thank you for registering your farm/shop! Our local admin team will verify your setup in {currentSeller?.taluk || 'Dakshina Kannada'}. Once approved, your listings will appear publicly on the marketplace.
                </p>
              </div>
            </div>
            <span className="text-xs text-amber-300 bg-amber-950 px-3 py-1.5 rounded-xl border border-amber-500/30 font-semibold flex-shrink-0">
              Status: Pending Approval
            </span>
          </div>
        )}

        {/* Under Review / Info Requested */}
        {status === 'UNDER_REVIEW' && (
          <div className="p-5 rounded-3xl bg-cyan-950/40 border border-cyanGlow/40 backdrop-blur-xl space-y-3">
            <div className="flex items-start gap-3.5">
              <div className="p-3 rounded-2xl bg-cyan-900/60 text-cyanGlow border border-cyanGlow/40 flex-shrink-0">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-cyanGlow font-heading">
                  Action Required: Additional Verification Information Requested
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  The admin has reviewed your profile and requested the following details before approval:
                </p>
              </div>
            </div>

            {currentSeller?.info_request_note && (
              <div className="ml-14 p-3.5 rounded-2xl bg-ocean-950 border border-cyanGlow/30 text-xs text-slate-200">
                <strong>Admin Feedback:</strong> {currentSeller.info_request_note}
              </div>
            )}

            <div className="ml-14 pt-1">
              <Link
                to="/seller/profile"
                className="inline-flex items-center gap-1 text-xs font-bold text-cyanGlow hover:underline"
              >
                Update Profile Information →
              </Link>
            </div>
          </div>
        )}

        {/* Rejected Notice */}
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

            {currentSeller?.rejection_reason && (
              <div className="ml-14 p-3.5 rounded-2xl bg-ocean-950 border border-rose-500/30 text-xs text-rose-200">
                <strong className="block text-rose-400 mb-0.5">Admin Review Note:</strong>
                <span>{currentSeller.rejection_reason}</span>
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

        {/* Approved Active Status Banner */}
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
                  Your farm is officially verified on Aqua Hobbyists Hub. Approved listings are live across Dakshina Kannada & Udupi.
                </p>
              </div>
            </div>
            <Link
              to="/seller/listings"
              className="text-xs text-emerald-300 hover:text-white bg-emerald-950 px-3 py-1.5 rounded-xl border border-emerald-500/30 font-semibold flex items-center gap-1.5 flex-shrink-0"
            >
              <span>Manage Inventory</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* ========================================================================= */}
        {/* STATS OVERVIEW CARDS */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Link
            to="/seller/requests"
            className="p-4 rounded-2xl glass-panel border border-aqua-500/40 hover:border-cyanGlow transition-all space-y-1 bg-aqua-950/20 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-cyanGlow text-xs font-bold">Purchase Requests</span>
              <span className="text-lg">🐟</span>
            </div>
            <div className="text-2xl font-bold font-mono text-white group-hover:text-cyanGlow">
              {user ? dbService.getPurchaseRequests({ sellerId: user.id }).length : 0}
            </div>
            <span className="text-[10px] text-slate-400 block">
              {user ? dbService.getPurchaseRequests({ sellerId: user.id, status: 'REQUESTED' }).length : 0} pending review
            </span>
          </Link>

          <Link
            to="/seller/demand"
            className="p-4 rounded-2xl glass-panel border border-ocean-700 hover:border-cyanGlow transition-all space-y-1 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-slate-300 text-xs font-semibold">Demand Radar</span>
              <span className="text-lg">📡</span>
            </div>
            <div className="text-2xl font-bold font-mono text-cyanGlow">
              {dbService.getDemandRequests({ status: 'OPEN' }).length}
            </div>
            <span className="text-[10px] text-slate-400 block">Unmet buyer requests</span>
          </Link>

          <Link
            to="/seller/listings?tab=APPROVED"
            className="p-4 rounded-2xl glass-panel border border-emerald-500/30 hover:border-emerald-400 transition-all space-y-1 group block"
          >
            <div className="flex items-center justify-between">
              <span className="text-emerald-300 text-xs font-semibold">Active & Live</span>
              <ExternalLink className="w-3.5 h-3.5 text-emerald-500/70 group-hover:text-emerald-300 transition-colors" />
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400 group-hover:text-emerald-300">
              {approvedListings.length}
            </div>
            <span className="text-[10px] text-slate-400 block">
              Out of {sellerListings.length} total • Click to view
            </span>
          </Link>

          <Link
            to={
              pendingReviewListings.length > 0
                ? '/seller/listings?tab=PENDING_REVIEW'
                : changesRequestedListings.length + rejectedListings.length > 0
                ? '/seller/listings?tab=REJECTED'
                : '/seller/listings?tab=ALL'
            }
            className="p-4 rounded-2xl glass-panel border border-amber-500/30 hover:border-amber-400 transition-all space-y-1 group block"
          >
            <div className="flex items-center justify-between">
              <span className="text-amber-300 text-xs font-semibold">In Moderation</span>
              <ExternalLink className="w-3.5 h-3.5 text-amber-500/70 group-hover:text-amber-300 transition-colors" />
            </div>
            <div className="text-2xl font-bold font-mono text-amber-400 group-hover:text-amber-300">
              {moderationItemsCount}
            </div>
            <span className="text-[10px] text-slate-400 block">
              Pending review • Click to view
            </span>
          </Link>
        </div>

        {/* Phase 4 & Phase 8 Quick Links Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/seller/requests"
            className="glass-panel-glow border-aqua-500/30 p-4 rounded-2xl flex items-center justify-between group hover:border-cyanGlow transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-aqua-950 border border-aqua-500/30 text-cyanGlow flex items-center justify-center text-lg group-hover:scale-105 transition-transform">
                🐟
              </div>
              <div>
                <h3 className="text-xs font-bold text-white group-hover:text-cyanGlow transition-colors">
                  Inquiry Inbox
                </h3>
                <p className="text-[11px] text-slate-400">
                  Buyer purchase requests
                </p>
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyanGlow transition-colors" />
          </Link>

          <Link
            to="/seller/demand"
            className="glass-panel p-4 rounded-2xl border border-ocean-700 hover:border-cyanGlow transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-ocean-900 border border-ocean-700 text-emerald-400 flex items-center justify-center text-lg group-hover:scale-105 transition-transform">
                📡
              </div>
              <div>
                <h3 className="text-xs font-bold text-white group-hover:text-cyanGlow transition-colors">
                  Demand Radar
                </h3>
                <p className="text-[11px] text-slate-400">
                  Unmet species requests
                </p>
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyanGlow transition-colors" />
          </Link>

          <Link
            to="/seller/promotions"
            className="glass-panel p-4 rounded-2xl border border-amber-500/40 hover:border-amber-400 bg-amber-950/20 transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-950 border border-amber-500/40 text-amber-400 flex items-center justify-center text-lg group-hover:scale-105 transition-transform">
                ✨
              </div>
              <div>
                <h3 className="text-xs font-bold text-amber-300 group-hover:text-amber-200 transition-colors">
                  Promote Listings
                </h3>
                <p className="text-[11px] text-slate-400">
                  Boost & homepage spotlights
                </p>
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-amber-500 group-hover:text-amber-300 transition-colors" />
          </Link>

          <Link
            to="/seller/insights"
            className="glass-panel p-4 rounded-2xl border border-purple-500/40 hover:border-purple-400 bg-purple-950/20 transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-950 border border-purple-500/40 text-purple-400 flex items-center justify-center text-lg group-hover:scale-105 transition-transform">
                📊
              </div>
              <div>
                <h3 className="text-xs font-bold text-purple-300 group-hover:text-purple-200 transition-colors">
                  Breeder Insights
                </h3>
                <p className="text-[11px] text-slate-400">
                  Views, clicks & inquiries
                </p>
              </div>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-purple-500 group-hover:text-purple-300 transition-colors" />
          </Link>
        </div>

        {/* ========================================================================= */}
        {/* DEDICATED SELLER MODERATION CENTER */}
        {/* ========================================================================= */}
        {moderationItemsCount > 0 && (
          <div className="glass-panel p-6 rounded-3xl border border-amber-500/40 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-400" />
                <h2 className="text-base font-bold text-white font-heading">
                  Moderation Center — Action Required ({moderationItemsCount})
                </h2>
              </div>
            </div>

            <div className="space-y-3">
              {/* Changes Requested Listings */}
              {changesRequestedListings.map((l) => (
                <div
                  key={l.id}
                  className="p-4 rounded-2xl bg-amber-950/30 border border-amber-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={l.images[0] || '/assets/other ornamental fishes.jpg'}
                      alt={l.title}
                      className="w-14 h-14 rounded-xl object-cover border border-ocean-700 flex-shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-white text-sm">{l.title}</h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-500/40">
                          Changes Requested
                        </span>
                      </div>
                      <p className="text-xs text-amber-200">
                        <strong>Admin Feedback:</strong> {l.change_request_notes || l.admin_notes || 'Please update listing details.'}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/seller/listings/new?edit=${l.id}`}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-ocean-950 text-xs font-bold whitespace-nowrap shadow-sm"
                  >
                    Edit & Resubmit
                  </Link>
                </div>
              ))}

              {/* Rejected Listings */}
              {rejectedListings.map((l) => (
                <div
                  key={l.id}
                  className="p-4 rounded-2xl bg-red-950/30 border border-red-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={l.images[0] || '/assets/other ornamental fishes.jpg'}
                      alt={l.title}
                      className="w-14 h-14 rounded-xl object-cover border border-ocean-700 flex-shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-white text-sm">{l.title}</h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-950 text-red-300 border border-red-500/40">
                          Rejected
                        </span>
                      </div>
                      <p className="text-xs text-red-200">
                        <strong>Rejection Reason:</strong> {l.rejection_reason || l.admin_notes || 'Listing rejected.'}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/seller/listings/new?edit=${l.id}`}
                    className="px-4 py-2 rounded-xl bg-ocean-900 hover:bg-ocean-800 text-cyanGlow text-xs font-bold whitespace-nowrap border border-ocean-700"
                  >
                    Correct & Resubmit
                  </Link>
                </div>
              ))}

              {/* Pending Review Listings */}
              {pendingReviewListings.map((l) => (
                <div
                  key={l.id}
                  className="p-4 rounded-2xl bg-cyan-950/20 border border-cyanGlow/30 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={l.images[0] || '/assets/other ornamental fishes.jpg'}
                      alt={l.title}
                      className="w-14 h-14 rounded-xl object-cover border border-ocean-700 flex-shrink-0"
                    />
                    <div>
                      <h4 className="font-bold text-white text-sm">{l.title}</h4>
                      <p className="text-xs text-cyanGlow">
                        Awaiting Admin Review • Submitted on {new Date(l.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs text-slate-400 font-mono">In Queue</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Share Digital Brochure Modal */}
      {isBrochureModalOpen && (
        <div className="fixed inset-0 z-50 bg-ocean-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
          <div className="max-w-md w-full rounded-3xl glass-panel-glow border border-aqua-500/40 bg-ocean-900 p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-ocean-800">
              <div>
                <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-emerald-300 bg-emerald-950/90 px-2.5 py-0.5 rounded-full border border-emerald-500/40">
                  <Sparkles className="w-3 h-3" />
                  <span>Free Digital Stock Brochure</span>
                </span>
                <h3 className="text-lg font-extrabold text-white font-heading mt-1.5">
                  Share Your Live Catalog Link
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Send this link to customers — it always shows your latest approved items, photos, and prices automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsBrochureModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-ocean-800"
                aria-label="Close brochure modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Live Status Summary */}
            <div className="p-3.5 rounded-2xl bg-ocean-950/80 border border-ocean-800 text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white truncate">
                  {currentSeller?.business_name || user?.name}
                </span>
                <span className="font-mono font-bold text-emerald-400 flex-shrink-0">
                  {approvedListings.length} Live Item{approvedListings.length === 1 ? '' : 's'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {currentSeller?.locality}, {currentSeller?.taluk} • Aqua Hobbyists Hub Branded Brochure
              </p>
            </div>

            {status !== 'APPROVED' && (
              <div className="p-3 rounded-xl bg-amber-950/50 border border-amber-500/40 text-[11px] text-amber-200">
                Your seller account is currently <strong>{status}</strong>. Once approved by admin, customers opening this link will see your live brochure.
              </div>
            )}

            {status === 'APPROVED' && approvedListings.length === 0 && (
              <div className="p-3 rounded-xl bg-amber-950/50 border border-amber-500/40 text-[11px] text-amber-200">
                You have <strong>0 approved listings</strong> live right now. Add items via Quick Bulk Add so customers see your products on this link.
              </div>
            )}

            {/* Copyable Link Box */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-300 block">
                Your Permanent Brochure Link (Free)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={brochureUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  className="flex-1 min-w-0 px-3 py-2.5 rounded-xl glass-input text-xs font-mono text-cyanGlow"
                />
                <button
                  type="button"
                  onClick={handleCopyBrochureLink}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-aqua-500 hover:bg-aqua-400 text-ocean-950 text-xs font-bold flex-shrink-0 transition-colors"
                >
                  {copiedBrochureLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedBrochureLink ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-ocean-800">
              <button
                type="button"
                onClick={handleShareBrochureWhatsApp}
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg transition-all active:scale-95"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>Share on WhatsApp</span>
              </button>

              <a
                href={brochurePath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-ocean-800 hover:bg-ocean-700 border border-ocean-600 text-slate-100 text-xs font-bold transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-cyanGlow" />
                <span>Preview Brochure</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
