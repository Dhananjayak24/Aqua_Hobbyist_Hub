import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { dbService } from '../../services/dbService';
import { realtimeService } from '../../services/realtimeService';
import { isSupabaseConfigured } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';
import { AdminNav } from '../../components/admin/AdminNav';
import { UNIT_TYPE_LABELS } from '../../types/listing';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Search,
  ArrowRight,
  RefreshCw,
  Cloud,
} from 'lucide-react';

export const AdminListingsPage: React.FC = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<string>('PENDING_REVIEW');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [listings, setListings] = useState(() => dbService.getListings());
  const [sellers, setSellers] = useState(() => dbService.getSellers());
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  const refreshLocal = useCallback(() => {
    setListings(dbService.getListings());
    setSellers(dbService.getSellers());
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
          title: res.success ? 'Cloud Synced' : 'Partial Cloud Sync',
          message: res.success
            ? 'Latest seller product submissions fetched from cloud.'
            : res.error || 'Some tables failed to sync.',
        });
      }
    } finally {
      setIsSyncing(false);
    }
  }, [refreshLocal, showToast]);

  useEffect(() => {
    syncFromCloud(false);

    const unsubDb = dbService.subscribe(refreshLocal);
    const unsubListings = realtimeService.subscribeToAllListings((_row, eventType) => {
      syncFromCloud(false);
      if (eventType === 'INSERT') {
        showToast({
          type: 'info',
          title: 'New Listing Submitted',
          message: 'A seller just uploaded a new product awaiting approval.',
        });
      }
    });

    return () => {
      unsubDb();
      unsubListings();
    };
  }, [syncFromCloud, refreshLocal, showToast]);

  const sellerMap = useMemo(() => new Map(sellers.map((s) => [s.user_id, s])), [sellers]);

  const filtered = useMemo(() => {
    return listings.filter((item) => {
      if (activeTab !== 'ALL' && item.status !== activeTab) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const seller = sellerMap.get(item.seller_id);
        const text = `${item.title} ${seller?.business_name || ''} ${item.locality || ''} ${item.taluk || ''}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [listings, activeTab, searchQuery, sellerMap]);

  const counts = useMemo(() => {
    return {
      pending: listings.filter((l) => l.status === 'PENDING_REVIEW').length,
      approved: listings.filter((l) => l.status === 'APPROVED').length,
      rejected: listings.filter((l) => l.status === 'REJECTED' || l.status === 'REQUEST_CHANGES').length,
      suspended: listings.filter((l) => l.status === 'SUSPENDED').length,
      all: listings.length,
    };
  }, [listings]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-ocean-950 text-slate-100">
      <AdminNav />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto space-y-6">
        
        {/* Header summary */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-ocean-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
              Listing Moderation Queue
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Review, verify species safety, and approve stock submissions from local breeders
            </p>
          </div>

          <div className="flex items-center gap-2">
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
            <span className="text-xs font-mono font-bold text-cyanGlow px-3 py-1.5 rounded-xl bg-ocean-900 border border-ocean-700">
              {counts.pending} Pending Review
            </span>
          </div>
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {[
            { id: 'PENDING_REVIEW', label: 'Pending Review', count: counts.pending },
            { id: 'APPROVED', label: 'Approved & Live', count: counts.approved },
            { id: 'REQUEST_CHANGES', label: 'Changes Requested', count: listings.filter(l => l.status === 'REQUEST_CHANGES').length },
            { id: 'REJECTED', label: 'Rejected', count: listings.filter(l => l.status === 'REJECTED').length },
            { id: 'SUSPENDED', label: 'Suspended', count: counts.suspended },
            { id: 'ALL', label: 'All Listings', count: counts.all },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 border ${
                activeTab === tab.id
                  ? 'bg-aqua-500 text-ocean-950 border-aqua-400 shadow-glow-cyan/40'
                  : 'bg-ocean-900/80 hover:bg-ocean-850 text-slate-400 hover:text-white border-ocean-800'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                activeTab === tab.id ? 'bg-ocean-950 text-cyanGlow' : 'bg-ocean-800 text-slate-400'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title, breeder name, or taluk..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl glass-input"
          />
        </div>

        {/* Listings Table */}
        {filtered.length > 0 ? (
          <div className="glass-panel rounded-3xl border border-ocean-700/80 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-ocean-900/90 text-[10px] uppercase font-bold text-slate-400 border-b border-ocean-800">
                  <tr>
                    <th className="py-3 px-4">Product Info</th>
                    <th className="py-3 px-4">Breeder / Seller</th>
                    <th className="py-3 px-4">Pricing & Stock</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ocean-800/60">
                  {filtered.map((item) => {
                    const seller = sellerMap.get(item.seller_id);
                    return (
                      <tr key={item.id} className="hover:bg-ocean-900/40 transition-colors">
                        {/* Product info */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.images?.[0] || '/assets/other ornamental fishes.jpg'}
                              alt=""
                              className="w-12 h-12 rounded-xl object-cover bg-ocean-900 border border-ocean-800 flex-shrink-0"
                            />
                            <div className="space-y-0.5">
                              <span className="font-bold text-white block">{item.title}</span>
                              <span className="text-[10px] text-slate-400">
                                {UNIT_TYPE_LABELS[item.unit_type] || item.unit_type}
                                {item.strain && ` • ${item.strain}`}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Breeder */}
                        <td className="py-3.5 px-4">
                          <div className="space-y-0.5">
                            <span className="font-semibold text-white block">
                              {seller?.business_name || 'Unknown Seller'}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              📍 {item.locality || item.taluk}, {item.district}
                            </span>
                            {seller?.status === 'APPROVED' ? (
                              <span className="text-[9px] text-cyanGlow font-semibold flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Verified Farm</span>
                              </span>
                            ) : (
                              <span className="text-[9px] text-amber-400 font-semibold">
                                Seller Pending Verification
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Pricing & Stock */}
                        <td className="py-3.5 px-4 font-mono">
                          <span className="font-bold text-white block">
                            ₹{item.selling_price.toLocaleString('en-IN')}
                          </span>
                          <span className="text-[10px] text-slate-400 font-sans">
                            Stock: <strong>{item.stock_quantity}</strong> units
                          </span>
                        </td>

                        {/* Status */}
                        <td className="py-3.5 px-4">
                          {item.status === 'APPROVED' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Approved</span>
                            </span>
                          )}
                          {item.status === 'PENDING_REVIEW' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800 animate-pulse">
                              <Clock className="w-3 h-3" />
                              <span>Needs Review</span>
                            </span>
                          )}
                          {item.status === 'REQUEST_CHANGES' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-800">
                              <span>Changes Requested</span>
                            </span>
                          )}
                          {item.status === 'REJECTED' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-950 text-rose-300 border border-rose-800">
                              <AlertCircle className="w-3 h-3" />
                              <span>Rejected</span>
                            </span>
                          )}
                          {item.status === 'SUSPENDED' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-900 text-slate-400 border border-slate-700">
                              <span>Suspended</span>
                            </span>
                          )}
                        </td>

                        {/* Moderation Link */}
                        <td className="py-3.5 px-4 text-right">
                          <Link
                            to={`/admin/listings/review/${item.id}`}
                            className="px-3 py-1.5 rounded-xl bg-aqua-500 hover:bg-aqua-400 text-ocean-950 font-bold text-xs shadow-sm inline-flex items-center gap-1"
                          >
                            <span>Inspect & Moderate</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="p-12 rounded-3xl glass-panel border border-ocean-700/80 text-center space-y-2 py-16">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <h3 className="text-base font-bold text-white">Queue is clear!</h3>
            <p className="text-xs text-slate-400">
              No listings currently match the active filter.
            </p>
          </div>
        )}
      </main>
    </div>
  );
};
