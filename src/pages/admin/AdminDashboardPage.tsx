import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { realtimeService } from '../../services/realtimeService';
import { isSupabaseConfigured } from '../../lib/supabase';
import { AdminNav } from '../../components/admin/AdminNav';
import {
  Users,
  Store,
  FileText,
  RotateCcw,
  Package,
  AlertTriangle,
  Flame,
  ShieldAlert,
  Home,
  RefreshCw,
  Cloud,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const AdminDashboardPage: React.FC = () => {
  const { showToast } = useToast();
  const [kpis, setKpis] = useState(dbService.getAdminKpis());
  const [pendingListings, setPendingListings] = useState(
    dbService.getListings().filter((l) => l.status === 'PENDING_REVIEW' || l.status === 'REQUEST_CHANGES')
  );
  const [pendingSellers, setPendingSellers] = useState(
    dbService.getSellers().filter((s) => s.status === 'PENDING' || s.status === 'UNDER_REVIEW')
  );
  const [openReports, setOpenReports] = useState(
    dbService.getReports().filter((r) => r.status === 'OPEN' || r.status === 'INVESTIGATING')
  );
  const [recentAuditLogs, setRecentAuditLogs] = useState(dbService.getAuditLogs().slice(0, 6));
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const loadData = useCallback(() => {
    setKpis(dbService.getAdminKpis());
    setPendingListings(
      dbService.getListings().filter((l) => l.status === 'PENDING_REVIEW' || l.status === 'REQUEST_CHANGES')
    );
    setPendingSellers(
      dbService.getSellers().filter((s) => s.status === 'PENDING' || s.status === 'UNDER_REVIEW')
    );
    setOpenReports(
      dbService.getReports().filter((r) => r.status === 'OPEN' || r.status === 'INVESTIGATING')
    );
    setRecentAuditLogs(dbService.getAuditLogs().slice(0, 6));
  }, []);

  const syncFromCloud = useCallback(async (showSyncToast = false) => {
    loadData();
    if (!isSupabaseConfigured()) return;

    setIsSyncing(true);
    try {
      const res = await dbService.syncWithSupabase();
      loadData();
      if (showSyncToast) {
        showToast({
          type: res.success ? 'success' : 'warning',
          title: res.success ? 'Cloud Synced' : 'Partial Cloud Sync',
          message: res.success
            ? 'Fetched latest seller applications, product submissions, and reports from cloud.'
            : res.error || 'Some tables failed to sync.',
        });
      }
    } finally {
      setIsSyncing(false);
    }
  }, [loadData, showToast]);

  useEffect(() => {
    syncFromCloud(false);

    const unsubDb = dbService.subscribe(loadData);
    const unsubSellers = realtimeService.subscribeToSellerRegistrations((_row, eventType) => {
      syncFromCloud(false);
      if (eventType === 'INSERT') {
        showToast({
          type: 'info',
          title: 'New Seller Request',
          message: 'A new seller registration just arrived for admin approval.',
        });
      }
    });
    const unsubListings = realtimeService.subscribeToAllListings((_row, eventType) => {
      syncFromCloud(false);
      if (eventType === 'INSERT') {
        showToast({
          type: 'info',
          title: 'New Product Submission',
          message: 'A seller just uploaded a new product listing awaiting review.',
        });
      }
    });

    return () => {
      unsubDb();
      unsubSellers();
      unsubListings();
    };
  }, [syncFromCloud, loadData, showToast]);

  const handleResetData = () => {
    if (window.confirm('Reset database to initial seed data? All custom additions will be refreshed.')) {
      dbService.resetToSeed();
      loadData();
      showToast({
        type: 'success',
        title: 'Database Reset',
        message: 'Loaded clean seed data with DK/Udupi locations, sample sellers, and approved listings.',
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-ocean-950 text-slate-100">
      <AdminNav />

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto space-y-8">
        
        {/* Page Top Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-ocean-800/80">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] uppercase tracking-widest font-bold text-cyanGlow bg-aqua-950/80 px-2.5 py-0.5 rounded-full border border-aqua-500/30 flex items-center gap-1.5 w-fit">
                <Flame className="w-3.5 h-3.5" />
                <span>Operations Overview</span>
              </span>
              {isSupabaseConfigured() && (
                <span className="text-[10px] uppercase tracking-wider font-semibold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                  <Cloud className="w-3 h-3" />
                  <span>Cloud Active</span>
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Admin Command Center
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Live marketplace moderation, trust & safety across Dakshina Kannada & Udupi
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isSupabaseConfigured() && (
              <button
                type="button"
                onClick={() => syncFromCloud(true)}
                disabled={isSyncing}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-ocean-900 hover:bg-ocean-800 border border-ocean-700 text-slate-200 hover:text-cyanGlow text-xs font-semibold transition-all disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-cyanGlow' : ''}`} />
                <span>{isSyncing ? 'Syncing...' : 'Sync Cloud Data'}</span>
              </button>
            )}

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-ocean-900 hover:bg-ocean-800 border border-ocean-700 text-slate-200 hover:text-cyanGlow text-xs font-semibold transition-all"
            >
              <Home className="w-3.5 h-3.5 text-cyanGlow" />
              <span>Back to Marketplace</span>
            </Link>

            <button
              type="button"
              onClick={handleResetData}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-ocean-900 hover:bg-ocean-850 border border-ocean-700 text-slate-300 text-xs font-semibold transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Database</span>
            </button>
            
            <Link
              to="/admin/moderation"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 text-xs font-bold transition-all shadow-glow-cyan"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Open Moderation Queue</span>
            </Link>
          </div>
        </div>

        {/* Real KPI Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
          
          {/* Pending Moderation Queue */}
          <Link
            to="/admin/moderation"
            className="p-4 rounded-2xl glass-panel border border-cyan-500/40 hover:border-cyanGlow space-y-1 transition-all group"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-cyanGlow">Triage Queue</span>
              <Flame className="w-4 h-4 text-cyanGlow group-hover:scale-110 transition-transform" />
            </div>
            <div className="text-2xl font-extrabold text-cyanGlow font-mono">
              {pendingSellers.length + pendingListings.length + openReports.length}
            </div>
            <p className="text-[10px] text-slate-400">Items Needing Action</p>
          </Link>

          {/* Pending Sellers */}
          <Link
            to="/admin/sellers"
            className="p-4 rounded-2xl glass-panel border border-amber-500/30 hover:border-amber-400 space-y-1 transition-all group"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">Pending Sellers</span>
              <Store className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
            </div>
            <div className="text-2xl font-extrabold text-white font-mono">{kpis.pendingSellers}</div>
            <p className="text-[10px] text-slate-400">{kpis.approvedSellers} Verified Active</p>
          </Link>

          {/* Pending Listings */}
          <Link
            to="/admin/listings"
            className="p-4 rounded-2xl glass-panel border border-ocean-700/80 hover:border-aqua-500/40 space-y-1 transition-all group"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Pending Listings</span>
              <Package className="w-4 h-4 text-cyanGlow group-hover:scale-110 transition-transform" />
            </div>
            <div className="text-2xl font-extrabold text-white font-mono">{kpis.pendingListings}</div>
            <p className="text-[10px] text-slate-400">{kpis.approvedListings} Live on Marketplace</p>
          </Link>

          {/* Buyer Reports */}
          <Link
            to="/admin/reports"
            className="p-4 rounded-2xl glass-panel border border-rose-500/30 hover:border-rose-400 space-y-1 transition-all group"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-300">Open Reports</span>
              <AlertTriangle className="w-4 h-4 text-rose-400 group-hover:scale-110 transition-transform" />
            </div>
            <div className="text-2xl font-extrabold text-white font-mono">{kpis.openReports}</div>
            <p className="text-[10px] text-slate-400">{kpis.resolvedReports} Resolved</p>
          </Link>

          {/* Restricted Species */}
          <Link
            to="/admin/restricted-species"
            className="p-4 rounded-2xl glass-panel border border-ocean-700/80 hover:border-aqua-500/40 space-y-1 transition-all group"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Restricted Species</span>
              <ShieldAlert className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
            </div>
            <div className="text-2xl font-extrabold text-white font-mono">{kpis.restrictedSpecies}</div>
            <p className="text-[10px] text-slate-400">Permit Controls Active</p>
          </Link>

          {/* Total Registered Users */}
          <Link
            to="/admin/users"
            className="p-4 rounded-2xl glass-panel border border-ocean-700/80 hover:border-aqua-500/40 space-y-1 transition-all group"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold uppercase tracking-wider">User Directory</span>
              <Users className="w-4 h-4 text-cyanGlow group-hover:scale-110 transition-transform" />
            </div>
            <div className="text-2xl font-extrabold text-white font-mono">{kpis.totalUsers}</div>
            <p className="text-[10px] text-slate-400">{kpis.totalBuyers} Buyers • {kpis.totalSellers} Sellers</p>
          </Link>

        </div>

        {/* Quick Triage Panels: 2 Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Pending Sellers Card */}
          <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Store className="w-4 h-4 text-cyanGlow" />
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Pending Seller Applications ({pendingSellers.length})
                </h2>
              </div>
              <Link to="/admin/sellers" className="text-xs text-cyanGlow hover:underline font-semibold">
                View All
              </Link>
            </div>

            {pendingSellers.length > 0 ? (
              <div className="space-y-3">
                {pendingSellers.slice(0, 3).map((s) => (
                  <div
                    key={s.user_id}
                    className="p-3.5 rounded-2xl bg-ocean-900/60 border border-ocean-800 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={s.business_image || '/assets/aquarium services.jpg'}
                        alt={s.business_name}
                        className="w-10 h-10 rounded-xl object-cover border border-ocean-700"
                      />
                      <div>
                        <h4 className="font-bold text-white text-xs">{s.business_name}</h4>
                        <p className="text-[11px] text-slate-400">
                          {s.seller_type} • {s.locality}, {s.taluk}
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/admin/sellers/${s.user_id}`}
                      className="px-3 py-1 rounded-xl bg-aqua-500/20 text-cyanGlow hover:bg-aqua-500/30 text-xs font-bold border border-aqua-500/30 whitespace-nowrap"
                    >
                      Review
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-4 text-center">No pending seller applications.</p>
            )}
          </div>

          {/* Pending Listings Card */}
          <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-cyanGlow" />
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Listings Awaiting Moderation ({pendingListings.length})
                </h2>
              </div>
              <Link to="/admin/listings" className="text-xs text-cyanGlow hover:underline font-semibold">
                View All
              </Link>
            </div>

            {pendingListings.length > 0 ? (
              <div className="space-y-3">
                {pendingListings.slice(0, 3).map((l) => (
                  <div
                    key={l.id}
                    className="p-3.5 rounded-2xl bg-ocean-900/60 border border-ocean-800 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={l.images[0] || '/assets/other ornamental fishes.jpg'}
                        alt={l.title}
                        className="w-10 h-10 rounded-xl object-cover border border-ocean-700"
                      />
                      <div>
                        <h4 className="font-bold text-white text-xs truncate max-w-[200px]">
                          {l.title}
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          ₹{l.selling_price} • {l.stock_quantity} in stock
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/admin/listings/review/${l.id}`}
                      className="px-3 py-1 rounded-xl bg-aqua-500/20 text-cyanGlow hover:bg-aqua-500/30 text-xs font-bold border border-aqua-500/30 whitespace-nowrap"
                    >
                      Review
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-4 text-center">No pending listings.</p>
            )}
          </div>

        </div>

        {/* Recent Audit Trail Feed */}
        <div className="glass-panel p-6 rounded-3xl border border-ocean-700/80 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyanGlow" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                Recent Admin Operations & Audit Logs
              </h2>
            </div>
            <Link to="/admin/audit-logs" className="text-xs text-cyanGlow hover:underline font-semibold">
              Full Audit Trail
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {recentAuditLogs.map((log) => (
              <div
                key={log.id}
                className="p-3.5 rounded-2xl bg-ocean-900/60 border border-ocean-800 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>{new Date(log.created_at || log.timestamp || '').toLocaleDateString()}</span>
                  <span className="font-bold text-cyanGlow">{log.action}</span>
                </div>
                <h4 className="font-bold text-white text-xs">{log.target_name || log.target_id}</h4>
                <p className="text-slate-300 text-[11px] line-clamp-2">
                  {log.reason || 'Status updated.'}
                </p>
                <p className="text-[10px] text-slate-400 font-mono">Admin: {log.admin_name}</p>
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
};
