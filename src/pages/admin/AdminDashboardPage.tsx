import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { AdminNav } from '../../components/admin/AdminNav';
import {
  Users,
  Store,
  Clock,
  CheckCircle2,
  MapPin,
  Fish,
  Activity,
  ArrowRight,
  FileText,
  RotateCcw,
  Package,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const AdminDashboardPage: React.FC = () => {
  const { showToast } = useToast();
  const [kpis, setKpis] = useState(dbService.getAdminKpis());
  const [pendingListings, setPendingListings] = useState(
    dbService.getListings().filter((l) => l.status === 'PENDING_REVIEW')
  );
  const [recentAuditLogs, setRecentAuditLogs] = useState(dbService.getAuditLogs().slice(0, 5));

  const loadData = () => {
    setKpis(dbService.getAdminKpis());
    setPendingListings(dbService.getListings().filter((l) => l.status === 'PENDING_REVIEW'));
    setRecentAuditLogs(dbService.getAuditLogs().slice(0, 5));
  };

  useEffect(() => {
    loadData();
  }, []);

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
            <span className="text-[11px] uppercase tracking-widest font-bold text-cyanGlow bg-aqua-950/80 px-2.5 py-0.5 rounded-full border border-aqua-500/30">
              System Administration
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading mt-1">
              Platform Overview & Metrics
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Live marketplace analytics across Dakshina Kannada & Udupi
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleResetData}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-ocean-900 hover:bg-ocean-850 border border-ocean-700 text-slate-300 text-xs font-semibold transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Seed Data</span>
            </button>
            
            <Link
              to="/admin/listings"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-aqua-500 to-cyanGlow hover:from-aqua-400 hover:to-cyan-300 text-ocean-950 text-xs font-bold transition-all shadow-glow-cyan"
            >
              <span>Moderate Listings</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Real KPI Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-4">
          
          {/* Total Users */}
          <div className="p-4 rounded-2xl glass-panel border border-ocean-700/80 space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Total Users</span>
              <Users className="w-4 h-4 text-cyanGlow" />
            </div>
            <div className="text-2xl font-extrabold text-white font-mono">{kpis.totalUsers}</div>
            <p className="text-[10px] text-slate-400">{kpis.totalBuyers} Buyers • {kpis.totalSellers} Sellers</p>
          </div>

          {/* Pending Listings */}
          <Link
            to="/admin/listings"
            className="p-4 rounded-2xl glass-panel border border-amber-500/40 bg-amber-950/20 space-y-1 shadow-sm hover:border-amber-400 transition-colors"
          >
            <div className="flex items-center justify-between text-amber-400">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Pending Listings</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-extrabold text-amber-300 font-mono">{kpis.pendingListings}</div>
            <p className="text-[10px] text-amber-400/80">Requires moderation</p>
          </Link>

          {/* Approved Listings */}
          <Link
            to="/admin/listings"
            className="p-4 rounded-2xl glass-panel border border-emerald-500/40 bg-emerald-950/20 space-y-1 hover:border-emerald-400 transition-colors"
          >
            <div className="flex items-center justify-between text-emerald-400">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Live Listings</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-extrabold text-emerald-300 font-mono">{kpis.approvedListings}</div>
            <p className="text-[10px] text-emerald-400/80">Active in marketplace</p>
          </Link>

          {/* Approved Sellers */}
          <Link
            to="/admin/sellers"
            className="p-4 rounded-2xl glass-panel border border-ocean-700/80 space-y-1 hover:border-cyanGlow transition-colors"
          >
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Verified Farms</span>
              <Store className="w-4 h-4 text-cyanGlow" />
            </div>
            <div className="text-2xl font-extrabold text-white font-mono">{kpis.approvedSellers}</div>
            <p className="text-[10px] text-slate-400">{kpis.pendingSellers} Pending verification</p>
          </Link>

          {/* Total Species */}
          <div className="p-4 rounded-2xl glass-panel border border-ocean-700/80 space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Species & Morphs</span>
              <Fish className="w-4 h-4 text-cyanGlow" />
            </div>
            <div className="text-2xl font-extrabold text-white font-mono">{kpis.totalSpecies}</div>
            <p className="text-[10px] text-slate-400">{kpis.totalVarieties} Catalog Varieties</p>
          </div>

          {/* DK & Udupi Locations */}
          <div className="p-4 rounded-2xl glass-panel border border-ocean-700/80 space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-[11px] font-semibold uppercase tracking-wider">Active Locations</span>
              <MapPin className="w-4 h-4 text-aqua-400" />
            </div>
            <div className="text-2xl font-extrabold text-white font-mono">{kpis.activeLocations}</div>
            <p className="text-[10px] text-slate-400">Across DK & Udupi</p>
          </div>

        </div>

        {/* Analytics Event Box */}
        <div className="p-4 rounded-2xl bg-ocean-900/60 border border-ocean-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyanGlow/10 text-cyanGlow border border-cyanGlow/20">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Event Tracking Engine (Real-Time Client Telemetry)</h3>
              <p className="text-xs text-slate-400">
                Logged <span className="text-cyanGlow font-mono font-bold">{kpis.totalLoggedEvents}</span> behavioral events (Searches, Product Views, Wishlist Adds, Cart Updates)
              </p>
            </div>
          </div>
          <span className="text-[11px] text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded-lg border border-emerald-500/30 font-semibold">
            Active Telemetry Feed
          </span>
        </div>

        {/* Pending Listings Moderation Queue Preview */}
        {pendingListings.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-amber-400" />
                <h2 className="text-lg font-bold text-white font-heading">
                  Pending Product Listings ({pendingListings.length})
                </h2>
              </div>
              <Link
                to="/admin/listings"
                className="text-xs font-semibold text-cyanGlow hover:underline"
              >
                View all in queue
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {pendingListings.slice(0, 3).map((item) => (
                <div key={item.id} className="p-4 rounded-2xl glass-panel border border-ocean-700/80 space-y-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.images?.[0] || '/assets/other ornamental fishes.jpg'}
                      alt=""
                      className="w-12 h-12 rounded-xl object-cover border border-ocean-800"
                    />
                    <div className="space-y-0.5">
                      <span className="font-bold text-sm text-white block truncate">{item.title}</span>
                      <span className="text-xs font-mono text-cyanGlow">₹{item.selling_price}</span>
                    </div>
                  </div>
                  <Link
                    to={`/admin/listings/review/${item.id}`}
                    className="w-full py-2 rounded-xl bg-aqua-500 text-ocean-950 text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <span>Inspect Listing</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Audit Log Preview */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-cyanGlow" />
              <h2 className="text-lg font-bold text-white font-heading">Recent Moderation & System Audit History</h2>
            </div>
            <Link to="/admin/audit-logs" className="text-xs font-semibold text-cyanGlow hover:underline">
              View full audit log
            </Link>
          </div>

          <div className="glass-panel rounded-2xl border border-ocean-700/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-ocean-900/90 text-[10px] uppercase font-bold text-slate-400 border-b border-ocean-800">
                  <tr>
                    <th className="py-2.5 px-4">Action</th>
                    <th className="py-2.5 px-4">Target</th>
                    <th className="py-2.5 px-4">Admin / Operator</th>
                    <th className="py-2.5 px-4">Details</th>
                    <th className="py-2.5 px-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ocean-800/60 font-mono">
                  {recentAuditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-ocean-900/40">
                      <td className="py-2.5 px-4">
                        <span className="font-semibold text-cyanGlow text-[11px] font-sans">
                          {log.action.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 font-sans text-white">
                        {log.target_name || log.target_id}
                      </td>
                      <td className="py-2.5 px-4 font-sans text-slate-300">
                        {log.admin_name}
                      </td>
                      <td className="py-2.5 px-4 font-sans text-slate-400 truncate max-w-xs">
                        {log.reason || `Status: ${log.old_status} -> ${log.new_status}`}
                      </td>
                      <td className="py-2.5 px-4 text-[10px] text-slate-500">
                        {new Date(log.timestamp).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
