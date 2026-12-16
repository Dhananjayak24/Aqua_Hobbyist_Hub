import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { realtimeService } from '../../services/realtimeService';
import { isSupabaseConfigured } from '../../lib/supabase';
import { AdminNav } from '../../components/admin/AdminNav';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  Flame,
  Store,
  Package,
  AlertTriangle,
  XCircle,
  ExternalLink,
  Clock,
  Shield,
  ArrowRight,
  RefreshCw,
  Cloud,
} from 'lucide-react';

export const AdminModerationQueuePage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'ALL' | 'SELLERS' | 'LISTINGS' | 'REPORTS'>('ALL');
  const [rejectModalItem, setRejectModalItem] = useState<{
    type: 'SELLER' | 'LISTING';
    id: string;
    name: string;
  } | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [sellers, setSellers] = useState(() => dbService.getSellers());
  const [listings, setListings] = useState(() => dbService.getListings());
  const [reports, setReports] = useState(() => dbService.getReports());
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const refreshLocal = useCallback(() => {
    setSellers(dbService.getSellers());
    setListings(dbService.getListings());
    setReports(dbService.getReports());
  }, []);

  const syncFromCloud = useCallback(async (showSyncToast = false) => {
    refreshLocal();
    if (!isSupabaseConfigured()) return;
    setIsSyncing(true);
    try {
      const res = await dbService.syncWithSupabase();
      refreshLocal();
      if (showSyncToast) {
        showToast({
          type: res.success ? 'success' : 'warning',
          title: res.success ? 'Queue Synced' : 'Partial Sync',
          message: res.success
            ? 'Fetched latest pending sellers, listings, and reports from cloud.'
            : res.error || 'Some records failed to sync.',
        });
      }
    } finally {
      setIsSyncing(false);
    }
  }, [refreshLocal, showToast]);

  useEffect(() => {
    syncFromCloud(false);

    const unsubDb = dbService.subscribe(refreshLocal);
    const unsubSellers = realtimeService.subscribeToSellerRegistrations(() => {
      syncFromCloud(false);
    });
    const unsubListings = realtimeService.subscribeToAllListings(() => {
      syncFromCloud(false);
    });

    return () => {
      unsubDb();
      unsubSellers();
      unsubListings();
    };
  }, [syncFromCloud, refreshLocal]);

  const pendingSellers = sellers.filter((s) => s.status === 'PENDING' || s.status === 'UNDER_REVIEW');
  const pendingListings = listings.filter((l) => l.status === 'PENDING_REVIEW' || l.status === 'REQUEST_CHANGES');
  const openReports = reports.filter((r) => r.status === 'OPEN' || r.status === 'INVESTIGATING');

  const totalQueueCount = pendingSellers.length + pendingListings.length + openReports.length;

  const handleQuickApproveListing = (id: string, title: string) => {
    if (!user) return;
    const ok = dbService.approveListing(id, user.id, user.name, 'Approved via Moderation Queue');
    if (ok) {
      refreshLocal();
      showToast({
        type: 'success',
        title: 'Listing Approved',
        message: `"${title}" is now published and live on the marketplace.`,
      });
    }
  };

  const handleQuickApproveSeller = (userId: string, businessName: string) => {
    if (!user) return;
    const ok = dbService.approveSeller(userId, user.id, user.name, 'Approved via Moderation Queue');
    if (ok) {
      refreshLocal();
      showToast({
        type: 'success',
        title: 'Seller Approved',
        message: `"${businessName}" is now verified and active.`,
      });
    }
  };

  const handleConfirmReject = () => {
    if (!rejectModalItem || !user || !rejectReason.trim()) {
      showToast({
        type: 'error',
        title: 'Reason Required',
        message: 'You must provide a clear rejection reason for the user.',
      });
      return;
    }

    if (rejectModalItem.type === 'SELLER') {
      dbService.rejectSeller(rejectModalItem.id, user.id, user.name, rejectReason.trim());
      showToast({
        type: 'warning',
        title: 'Seller Application Rejected',
        message: `Rejection notice sent to "${rejectModalItem.name}".`,
      });
    } else {
      dbService.rejectListing(rejectModalItem.id, user.id, user.name, rejectReason.trim());
      showToast({
        type: 'warning',
        title: 'Listing Rejected',
        message: `Rejection notice sent for "${rejectModalItem.name}".`,
      });
    }

    refreshLocal();
    setRejectModalItem(null);
    setRejectReason('');
  };

  return (
    <div className="min-h-screen bg-ocean-950 text-slate-100 flex flex-col lg:flex-row">
      <AdminNav />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-8 overflow-y-auto">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-widest font-bold text-cyanGlow bg-aqua-950/80 px-3 py-1 rounded-full border border-aqua-500/30 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 fill-current text-cyanGlow" />
                <span>Central Operations Queue</span>
              </span>
              <span className="text-xs font-bold bg-amber-950 text-amber-300 px-2.5 py-0.5 rounded-full border border-amber-500/40">
                {totalQueueCount} Actionable Items
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-2 font-heading">
              Moderation & Triage Queue
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Review new seller applications, unapproved stock batches, and incoming buyer reports
            </p>
          </div>

          {/* Quick Filter Tabs & Sync */}
          <div className="flex flex-wrap items-center gap-2 self-start">
            {isSupabaseConfigured() && (
              <span className="text-[10px] uppercase tracking-wider font-semibold text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded-full border border-emerald-500/30 flex items-center gap-1">
                <Cloud className="w-3 h-3" />
                <span>Cloud Active</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => syncFromCloud(true)}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-ocean-900 hover:bg-ocean-800 border border-ocean-700 text-slate-200 hover:text-cyanGlow text-xs font-semibold transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-cyanGlow' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Cloud'}</span>
            </button>
            <div className="flex items-center gap-1 bg-ocean-900/80 p-1 rounded-2xl border border-ocean-800">
            {[
              { key: 'ALL', label: `All (${totalQueueCount})` },
              { key: 'SELLERS', label: `Sellers (${pendingSellers.length})` },
              { key: 'LISTINGS', label: `Listings (${pendingListings.length})` },
              { key: 'REPORTS', label: `Reports (${openReports.length})` },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === tab.key
                    ? 'bg-aqua-500 text-ocean-950 font-bold shadow-glow-cyan/20'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PENDING SELLERS SECTION */}
        {/* ========================================================================= */}
        {(activeTab === 'ALL' || activeTab === 'SELLERS') && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-cyanGlow" />
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Pending Seller Verifications ({pendingSellers.length})
                </h2>
              </div>
              <Link to="/admin/sellers" className="text-xs text-cyanGlow hover:underline font-semibold">
                View All Sellers
              </Link>
            </div>

            {pendingSellers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingSellers.map((s) => {
                  const dupes = dbService.findPotentialDuplicateSellers(s);
                  return (
                    <div
                      key={s.user_id}
                      className="p-5 rounded-2xl glass-panel border border-ocean-700/80 hover:border-aqua-500/40 transition-all space-y-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={s.business_image || '/assets/aquarium services.jpg'}
                            alt={s.business_name}
                            className="w-12 h-12 rounded-xl object-cover border border-ocean-700 flex-shrink-0"
                          />
                          <div>
                            <h3 className="font-bold text-white text-sm">{s.business_name}</h3>
                            <p className="text-xs text-slate-400">
                              {s.seller_type} • {s.locality}, {s.taluk}
                            </p>
                            <p className="text-[10px] text-cyanGlow font-mono mt-0.5">
                              📞 {s.phone} | ✉️ {s.email}
                            </p>
                          </div>
                        </div>

                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-500/30">
                          {s.status}
                        </span>
                      </div>

                      {/* Duplicate warning badge if detected */}
                      {dupes.length > 0 && (
                        <div className="p-2.5 rounded-xl bg-rose-950/40 border border-rose-500/30 flex items-center justify-between text-xs text-rose-300">
                          <span className="flex items-center gap-1.5 font-semibold">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                            <span>Possible duplicate: matches {dupes[0].business_name}</span>
                          </span>
                        </div>
                      )}

                      <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed bg-ocean-900/60 p-2.5 rounded-xl">
                        {s.description || 'No business description provided.'}
                      </p>

                      <div className="flex items-center justify-between pt-2 border-t border-ocean-800">
                        <Link
                          to={`/admin/sellers/${s.user_id}`}
                          className="text-xs font-bold text-cyanGlow hover:text-white flex items-center gap-1"
                        >
                          <span>Full KYC Review</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setRejectModalItem({
                                type: 'SELLER',
                                id: s.user_id,
                                name: s.business_name,
                              })
                            }
                            className="px-3 py-1 rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-300 text-xs font-semibold border border-rose-500/30"
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickApproveSeller(s.user_id, s.business_name)}
                            className="px-3 py-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-ocean-950 text-xs font-bold shadow-sm"
                          >
                            Approve
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-6 rounded-2xl glass-panel text-center text-xs text-slate-400 border border-ocean-800">
                All caught up! No pending seller registrations waiting for review. 🐟
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* PENDING LISTINGS SECTION */}
        {/* ========================================================================= */}
        {(activeTab === 'ALL' || activeTab === 'LISTINGS') && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-cyanGlow" />
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Pending Listing Submissions ({pendingListings.length})
                </h2>
              </div>
              <Link to="/admin/listings" className="text-xs text-cyanGlow hover:underline font-semibold">
                View All Listings
              </Link>
            </div>

            {pendingListings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingListings.map((l) => (
                  <div
                    key={l.id}
                    className="p-5 rounded-2xl glass-panel border border-ocean-700/80 hover:border-aqua-500/40 transition-all space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={l.images[0] || '/assets/other ornamental fishes.jpg'}
                          alt={l.title}
                          className="w-14 h-14 rounded-xl object-cover border border-ocean-700 flex-shrink-0"
                        />
                        <div>
                          <h3 className="font-bold text-white text-sm leading-snug">{l.title}</h3>
                          <p className="text-xs text-slate-400 mt-0.5">
                            ₹{l.selling_price} • {l.stock_quantity} in stock • {l.town || l.locality}
                          </p>
                          <p className="text-[10px] text-cyanGlow font-mono mt-0.5">
                            Category: {l.category_id} | Unit: {l.unit_type}
                          </p>
                        </div>
                      </div>

                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-950 text-cyanGlow border border-cyanGlow/30">
                        {l.status}
                      </span>
                    </div>

                    {l.requires_documentation && (
                      <div className="p-2 rounded-xl bg-amber-950/40 border border-amber-500/30 text-xs text-amber-300 flex items-center gap-1.5 font-semibold">
                        <Shield className="w-3.5 h-3.5 text-amber-400" />
                        <span>Restricted Species: Documentation Attached</span>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2 border-t border-ocean-800">
                      <Link
                        to={`/admin/listings/review/${l.id}`}
                        className="text-xs font-bold text-cyanGlow hover:text-white flex items-center gap-1"
                      >
                        <span>Full Listing Review</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setRejectModalItem({
                              type: 'LISTING',
                              id: l.id,
                              name: l.title,
                            })
                          }
                          className="px-3 py-1 rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-300 text-xs font-semibold border border-rose-500/30"
                        >
                          Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickApproveListing(l.id, l.title)}
                          className="px-3 py-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-ocean-950 text-xs font-bold shadow-sm"
                        >
                          Approve
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 rounded-2xl glass-panel text-center text-xs text-slate-400 border border-ocean-800">
                No listings waiting for review right now. 🐟
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* OPEN BUYER REPORTS SECTION */}
        {/* ========================================================================= */}
        {(activeTab === 'ALL' || activeTab === 'REPORTS') && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Open Buyer Reports ({openReports.length})
                </h2>
              </div>
              <Link to="/admin/reports" className="text-xs text-cyanGlow hover:underline font-semibold">
                View All Reports
              </Link>
            </div>

            {openReports.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {openReports.map((r) => (
                  <div
                    key={r.id}
                    className="p-5 rounded-2xl glass-panel border border-amber-500/30 hover:border-amber-400/60 transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-500/40">
                          {r.reason}
                        </span>
                        <h3 className="font-bold text-white text-sm mt-1">{r.target_name}</h3>
                        <p className="text-xs text-slate-400">
                          Reported by: {r.reporter_name || 'Anonymous Buyer'} • {r.seller_name || 'Unknown Seller'}
                        </p>
                      </div>

                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-ocean-900 text-slate-300 border border-ocean-700">
                        {r.priority}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 bg-ocean-900/60 p-2.5 rounded-xl leading-relaxed">
                      "{r.description || 'No description provided.'}"
                    </p>

                    <div className="flex items-center justify-between pt-2 border-t border-ocean-800">
                      <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3" />
                        {new Date(r.created_at).toLocaleDateString()}
                      </span>

                      <Link
                        to={`/admin/reports?id=${r.id}`}
                        className="px-3 py-1 rounded-xl bg-amber-500 hover:bg-amber-400 text-ocean-950 text-xs font-bold"
                      >
                        Investigate Report
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 rounded-2xl glass-panel text-center text-xs text-slate-400 border border-ocean-800">
                No open reports right now. 🛡️
              </div>
            )}
          </div>
        )}

      </main>

      {/* Rejection Modal with Mandatory Reason */}
      {rejectModalItem && (
        <div className="fixed inset-0 z-50 bg-ocean-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full glass-panel-glow border-rose-500/50 p-6 rounded-3xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-950 text-rose-400 flex items-center justify-center border border-rose-500/40">
                <XCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">
                  Reject {rejectModalItem.type === 'SELLER' ? 'Seller Application' : 'Listing Submission'}
                </h3>
                <p className="text-xs text-slate-400">{rejectModalItem.name}</p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-300">
                Mandatory Reason (Sent to user):
              </label>
              <textarea
                rows={3}
                placeholder="e.g. Please provide a clearer photo of the fish fins and verify your farm contact number."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full p-3 rounded-xl glass-input text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-ocean-800">
              <button
                type="button"
                onClick={() => {
                  setRejectModalItem(null);
                  setRejectReason('');
                }}
                className="px-4 py-2 rounded-xl bg-ocean-900 text-slate-300 text-xs font-semibold hover:bg-ocean-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-glow-rose"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
